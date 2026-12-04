"""Load backend/.env.production and run migrate_images_to_cloudinary.py."""

from __future__ import annotations

import os
import runpy
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ENV_PATH = ROOT / "backend" / ".env.production"


def load_env(path: Path) -> None:
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip())


def ensure_database_url() -> None:
    if os.environ.get("DATABASE_URL") or os.environ.get("NEON_DATABASE_URL"):
        return
    jdbc = os.environ.get("SPRING_DATASOURCE_URL", "").replace("jdbc:", "")
    user = os.environ.get("SPRING_DATASOURCE_USERNAME", "")
    password = os.environ.get("SPRING_DATASOURCE_PASSWORD", "")
    if not (jdbc and user and password):
        return
    rest = jdbc.split("://", 1)[1]
    os.environ["DATABASE_URL"] = f"postgresql://{user}:{password}@{rest}"


def main() -> int:
    if not ENV_PATH.is_file():
        print(f"Missing {ENV_PATH}", file=sys.stderr)
        return 1
    load_env(ENV_PATH)
    ensure_database_url()
    print("CLOUDINARY set:", bool(os.environ.get("CLOUDINARY_URL")), flush=True)
    print("DATABASE_URL set:", bool(os.environ.get("DATABASE_URL")), flush=True)
    runpy.run_path(str(Path(__file__).with_name("migrate_images_to_cloudinary.py")), run_name="__main__")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
