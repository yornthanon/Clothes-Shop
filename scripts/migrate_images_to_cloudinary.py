"""Convert local product images to AVIF, upload to Cloudinary, rewrite DB image_url.

Requires:
  CLOUDINARY_URL=cloudinary://API_KEY:API_SECRET@CLOUD_NAME

Optional:
  NEON_DATABASE_URL or DATABASE_URL — also update Neon after local
"""

from __future__ import annotations

import io
import os
import sys
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from urllib.parse import unquote, urlparse

import cloudinary
import cloudinary.uploader
import psycopg2
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
IMG_DIR = ROOT / "user-frontend" / "public" / "products"
FOLDER = "media"
AVIF_QUALITY = 55
UPLOAD_WORKERS = 6

LOCAL_DB = {
    "host": "127.0.0.1",
    "port": 5433,
    "dbname": "vanna",
    "user": "vanna",
    "password": "vanna",
}


def configure_cloudinary() -> str:
    url = os.environ.get("CLOUDINARY_URL", "").strip()
    if not url:
        print("Set CLOUDINARY_URL first.", file=sys.stderr)
        sys.exit(1)
    cloudinary.config(cloudinary_url=url)
    cloud = cloudinary.config().cloud_name
    if not cloud:
        print("Invalid CLOUDINARY_URL (missing cloud name).", file=sys.stderr)
        sys.exit(1)
    return cloud


def neon_kwargs() -> dict | None:
    url = os.environ.get("NEON_DATABASE_URL") or os.environ.get("DATABASE_URL")
    if not url:
        return None
    if url.startswith("jdbc:"):
        url = url[len("jdbc:") :]
    parsed = urlparse(url)
    return {
        "host": parsed.hostname,
        "port": parsed.port or 5432,
        "dbname": parsed.path.lstrip("/"),
        "user": unquote(parsed.username or ""),
        "password": unquote(parsed.password or ""),
        "sslmode": "require",
    }


def category_of(name: str) -> str:
    stem = Path(name).stem
    parts = stem.split("-")
    return parts[1] if len(parts) >= 2 else "misc"


def product_key(image_url: str | None) -> str:
    """Normalize DB image_url to local basename stem (vanna-shoes-0001)."""
    if not image_url:
        return ""
    name = image_url.rstrip("/").rsplit("/", 1)[-1]
    # strip querystring / version quirks
    name = name.split("?", 1)[0]
    return Path(name).stem


def to_avif_bytes(path: Path) -> bytes:
    with Image.open(path) as img:
        rgb = img.convert("RGB")
        buf = io.BytesIO()
        rgb.save(buf, format="AVIF", quality=AVIF_QUALITY)
        return buf.getvalue()


def upload_one(path: Path) -> tuple[str, str, int, int]:
    original = path.stat().st_size
    avif = to_avif_bytes(path)
    public_id = f"{FOLDER}/{path.stem}"
    result = cloudinary.uploader.upload(
        avif,
        public_id=public_id,
        format="avif",
        overwrite=True,
        resource_type="image",
        invalidate=True,
        filename=f"{path.stem}.avif",
    )
    return path.name, result["secure_url"], original, len(avif)


def upload_local_files() -> dict[str, str]:
    """Map original local filename -> Cloudinary AVIF secure_url."""
    files = sorted(
        p
        for p in IMG_DIR.iterdir()
        if p.is_file() and p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp", ".avif"}
    )
    print(
        f"Converting {len(files)} images to AVIF (q={AVIF_QUALITY}) and uploading to '{FOLDER}'...",
        flush=True,
    )
    mapping: dict[str, str] = {}
    saved = 0
    total_src = 0
    total_dst = 0
    done = 0
    with ThreadPoolExecutor(max_workers=UPLOAD_WORKERS) as pool:
        futures = {pool.submit(upload_one, path): path for path in files}
        for fut in as_completed(futures):
            name, url, src_size, dst_size = fut.result()
            mapping[name] = url
            # also index by stem for DB rematch after prior Cloudinary URLs
            mapping[Path(name).stem] = url
            done += 1
            total_src += src_size
            total_dst += dst_size
            if done == 1 or done % 10 == 0 or done == len(files):
                print(f"  [{done}/{len(files)}] {name} ({src_size // 1024}KB -> {dst_size // 1024}KB)", flush=True)
    if total_src:
        saved = 100.0 * (1.0 - (total_dst / total_src))
        print(
            f"Size: {total_src // 1024}KB -> {total_dst // 1024}KB ({saved:.1f}% smaller)",
            flush=True,
        )
    return mapping


def build_product_urls(cur, file_to_url: dict[str, str]) -> dict[int, str]:
    by_cat: dict[str, list[str]] = defaultdict(list)
    seen_urls: set[str] = set()
    for name, url in file_to_url.items():
        # Prefer original filenames for category pools; skip stem-only keys.
        if not name.lower().endswith((".jpg", ".jpeg", ".png", ".webp", ".avif")):
            continue
        if url in seen_urls:
            continue
        by_cat[category_of(name)].append(url)
        seen_urls.add(url)
    for urls in by_cat.values():
        urls.sort()

    cur.execute("SELECT id, image_url FROM products ORDER BY id")
    rows = cur.fetchall()
    counters: dict[str, int] = defaultdict(int)
    updates: dict[int, str] = {}
    for product_id, image_url in rows:
        key = product_key(image_url)
        if key and key in file_to_url:
            updates[product_id] = file_to_url[key]
            continue
        # Fall back to basename with extension
        filename = (image_url or "").rsplit("/", 1)[-1].split("?", 1)[0]
        if filename in file_to_url:
            updates[product_id] = file_to_url[filename]
            continue
        cat = category_of(filename or key or "shoes")
        pool = by_cat.get(cat) or by_cat.get("shoes") or next(iter(by_cat.values()))
        idx = counters[cat] % len(pool)
        counters[cat] += 1
        updates[product_id] = pool[idx]
    return updates


def apply_updates(conn, updates: dict[int, str], label: str) -> None:
    cur = conn.cursor()
    for product_id, url in updates.items():
        cur.execute("UPDATE products SET image_url = %s WHERE id = %s", (url, product_id))
    conn.commit()
    cur.execute(
        "SELECT COUNT(*) FROM products WHERE image_url LIKE %s",
        ("%res.cloudinary.com%",),
    )
    cloudinary_count = cur.fetchone()[0]
    cur.execute(
        "SELECT COUNT(*) FROM products WHERE image_url ILIKE %s",
        ("%.avif%",),
    )
    avif_count = cur.fetchone()[0]
    print(
        f"{label}: updated {len(updates)} products; cloudinary={cloudinary_count}, avif={avif_count}",
        flush=True,
    )
    cur.execute("SELECT image_url FROM products ORDER BY id LIMIT 3")
    for (url,) in cur.fetchall():
        print(f"  sample: {url}", flush=True)


def main() -> int:
    cloud = configure_cloudinary()
    print(f"Cloudinary cloud: {cloud}", flush=True)
    if not IMG_DIR.is_dir():
        print(f"Missing image dir: {IMG_DIR}", file=sys.stderr)
        return 1

    file_to_url = upload_local_files()
    if not file_to_url:
        print("No local product images found.", file=sys.stderr)
        return 1

    fallback = sorted(
        (k, v) for k, v in file_to_url.items() if k.lower().endswith((".jpg", ".jpeg", ".png", ".webp", ".avif"))
    )[0][1]
    out = ROOT / "scripts" / ".cloudinary_product_fallback.txt"
    out.write_text(fallback + "\n", encoding="utf-8")
    print(f"Fallback URL saved: {fallback}", flush=True)

    print("Connecting to local PostgreSQL...", flush=True)
    local = psycopg2.connect(**LOCAL_DB)
    updates = build_product_urls(local.cursor(), file_to_url)
    apply_updates(local, updates, "Local")
    local.close()

    neon = neon_kwargs()
    if neon:
        print("Connecting to Neon...", flush=True)
        remote = psycopg2.connect(**neon)
        apply_updates(remote, updates, "Neon")
        remote.close()
    else:
        print("NEON_DATABASE_URL / DATABASE_URL not set — skipped Neon update.", flush=True)

    print("Done.", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
