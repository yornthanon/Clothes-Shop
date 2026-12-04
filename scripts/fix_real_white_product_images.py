#!/usr/bin/env python3
"""Download real product photos, cut onto white backgrounds, assign to all DB products."""

from __future__ import annotations

import concurrent.futures
import hashlib
import io
import subprocess
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image
from rembg import new_session, remove

ROOT = Path(__file__).resolve().parents[1]
IMG_DIR = ROOT / "user-frontend" / "public" / "products"
POOL_DIR = IMG_DIR / "_pool"
WHITE_DIR = IMG_DIR / "_pool_white"
SIZE = 1000
UA = "Mozilla/5.0 (compatible; VANNA-ProductSeeder/1.0)"
SESSION = None

# Studio / product-forward Unsplash stills (avoid busy lifestyle scenes that break rembg).
SOURCES = {
    "shoes": [
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1575537302964-96cd47c06b1b?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1605348532760-6753d2c43329?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1604671801908-6f0c6a092c05?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1600269452121-4f2416e55c28?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1582588678413-dbf45f4823e9?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1595950653106-6c9ebd192d5c?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1617606002806-94e279a44def?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1605408499391-6368c628ef42?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1612902376491-7a80a7aa9121?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=1200&q=80",
    ],
    "clothing": [
        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1622445275463-afa2ab489c7f?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1554568218-0f1715e72254?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1611312449408-fcece27cdbb7?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1571945153237-4929e783af4a?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1586790170083-2f9ceadc573d?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1618354692191-2b5e9e4c1d0e?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1627225924765-552d49cf47ad?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1578932750294-f5075e85f44a?auto=format&fit=crop&w=1200&q=80",
    ],
    "accessories": [
        "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1622560480654-d96214fdc887?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1556306535-0f09a537f0a3?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1548036328-c0826f758404?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1511556820780-d912e42b4980?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1575428652377-a2d80e2277fc?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1492707892479-7bc8d5a4ee93?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1618354691438-25bc04584c23?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=1200&q=80",
    ],
}


def fetch(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=45) as resp:
        return resp.read()


def download_raw(category: str, index: int, url: str, force: bool = False) -> Path | None:
    out = POOL_DIR / category / f"{index:02d}.jpg"
    out.parent.mkdir(parents=True, exist_ok=True)
    if not force and out.exists() and out.stat().st_size > 8_000:
        return out
    try:
        data = fetch(url)
        Image.open(io.BytesIO(data)).convert("RGB").save(out, "JPEG", quality=90)
        print(f"dl {category}/{out.name}", flush=True)
        return out
    except Exception as exc:  # noqa: BLE001
        print(f"FAIL dl {category}/{index}: {exc}", flush=True)
        return None


def get_session():
    global SESSION
    if SESSION is None:
        SESSION = new_session("u2netp")
    return SESSION


def quality_ok(path: Path) -> bool:
    if not path.exists() or path.stat().st_size < 22_000:
        return False
    arr = np.asarray(Image.open(path).convert("RGB").resize((160, 160)), dtype=np.float32)
    white = float(((arr[:, :, 0] > 245) & (arr[:, :, 1] > 245) & (arr[:, :, 2] > 245)).mean())
    var = float(arr.mean(axis=2).var())
    mean = float(arr.mean())
    # Reject near-blank cutouts and overly dark leftovers.
    return white <= 0.93 and var >= 250 and 140 <= mean <= 245


def already_studio_white(img: Image.Image) -> bool:
    arr = np.asarray(img.convert("RGB").resize((160, 160)), dtype=np.float32)
    white = float(((arr[:, :, 0] > 245) & (arr[:, :, 1] > 245) & (arr[:, :, 2] > 245)).mean())
    return white >= 0.35


def center_on_white(rgb: Image.Image) -> Image.Image:
    rgb = rgb.convert("RGB")
    rgb.thumbnail((SIZE - 120, SIZE - 120), Image.Resampling.LANCZOS)
    out = Image.new("RGB", (SIZE, SIZE), (255, 255, 255))
    out.paste(rgb, ((SIZE - rgb.width) // 2, (SIZE - rgb.height) // 2))
    arr = np.asarray(out).copy()
    mask = (arr[:, :, 0] >= 245) & (arr[:, :, 1] >= 245) & (arr[:, :, 2] >= 245)
    arr[mask] = 255
    return Image.fromarray(arr)


def cut_to_white(src: Path, dest: Path, force: bool = False) -> bool:
    if not force and dest.exists() and quality_ok(dest):
        return True
    try:
        img = Image.open(src).convert("RGBA")
        if already_studio_white(img):
            # Keep product as-is when source is already a light/studio shot.
            out = center_on_white(img.convert("RGB"))
        else:
            cut = remove(img, session=get_session())
            canvas = Image.new("RGBA", cut.size, (255, 255, 255, 255))
            canvas.alpha_composite(cut)
            out = center_on_white(canvas.convert("RGB"))
        dest.parent.mkdir(parents=True, exist_ok=True)
        out.save(dest, "JPEG", quality=90, optimize=True)
        ok = quality_ok(dest)
        print(f"white {dest.parent.name}/{dest.name} ok={ok}", flush=True)
        return ok
    except Exception as exc:  # noqa: BLE001
        print(f"FAIL white {src.name}: {exc}", flush=True)
        return False


def db_products() -> list[tuple[str, str]]:
    cmd = [
        "docker", "exec", "vanna-postgres", "psql", "-U", "vanna", "-d", "vanna",
        "-t", "-A", "-F", "|",
        "-c",
        "SELECT p.slug, c.slug FROM products p JOIN categories c ON c.id = p.category_id ORDER BY p.id;",
    ]
    rows = []
    for line in subprocess.check_output(cmd, text=True).splitlines():
        line = line.strip()
        if "|" in line:
            slug, cat = line.split("|", 1)
            rows.append((slug, cat))
    return rows


def main() -> None:
    IMG_DIR.mkdir(parents=True, exist_ok=True)
    POOL_DIR.mkdir(parents=True, exist_ok=True)
    WHITE_DIR.mkdir(parents=True, exist_ok=True)

    # Drop known-bad cached cutouts so they are rebuilt with new sources/filters.
    for stale in [
        WHITE_DIR / "shoes" / "03.jpg",
        WHITE_DIR / "clothing" / "06.jpg",
        WHITE_DIR / "clothing" / "08.jpg",
        WHITE_DIR / "clothing" / "18.jpg",
        WHITE_DIR / "accessories" / "12.jpg",
        POOL_DIR / "shoes" / "03.jpg",
        POOL_DIR / "clothing" / "06.jpg",
        POOL_DIR / "accessories" / "12.jpg",
    ]:
        stale.unlink(missing_ok=True)

    print("1/3 download real product photos...", flush=True)
    jobs = [(c, i, u) for c, urls in SOURCES.items() for i, u in enumerate(urls, 1)]
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
        list(ex.map(lambda t: download_raw(*t), jobs))

    print("2/3 cut subjects onto pure white...", flush=True)
    white_pool: dict[str, list[Path]] = {k: [] for k in SOURCES}
    for category, urls in SOURCES.items():
        for i in range(1, len(urls) + 1):
            src = POOL_DIR / category / f"{i:02d}.jpg"
            if not src.exists():
                continue
            dest = WHITE_DIR / category / f"{i:02d}.jpg"
            force = not quality_ok(dest) if dest.exists() else False
            if cut_to_white(src, dest, force=force):
                white_pool[category].append(dest)
            else:
                dest.unlink(missing_ok=True)
                print(f"reject {category}/{i:02d}.jpg", flush=True)
        print(f"{category}: {len(white_pool[category])} usable", flush=True)
        if not white_pool[category]:
            raise SystemExit(f"No white images for {category}")

    print("3/3 assign to all products...", flush=True)
    products = db_products()
    if not products:
        raise SystemExit("No products in database")

    tmp_dir = IMG_DIR / "_tmp_assign"
    if tmp_dir.exists():
        for p in tmp_dir.glob("*.jpg"):
            p.unlink()
    else:
        tmp_dir.mkdir(parents=True, exist_ok=True)

    for idx, (slug, category) in enumerate(products, start=1):
        photos = white_pool.get(category) or white_pool["shoes"]
        pick = photos[int(hashlib.md5(slug.encode()).hexdigest(), 16) % len(photos)]
        Image.open(pick).convert("RGB").save(tmp_dir / f"{slug}.jpg", "JPEG", quality=90, optimize=True)
        if idx % 250 == 0 or idx == len(products):
            print(f"prepared {idx}/{len(products)}", flush=True)

    for old in IMG_DIR.glob("vanna-*.jpg"):
        old.unlink(missing_ok=True)

    moved = 0
    for src in tmp_dir.glob("*.jpg"):
        src.replace(IMG_DIR / src.name)
        moved += 1
    tmp_dir.rmdir()
    print(f"installed {moved} white-background product images", flush=True)


if __name__ == "__main__":
    main()
