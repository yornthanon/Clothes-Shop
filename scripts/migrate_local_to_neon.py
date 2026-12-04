"""Copy VANNA catalog (and related tables) from local PostgreSQL to Neon.

Requires env NEON_DATABASE_URL, e.g.:
  postgresql://neondb_owner:PASSWORD@ep-xxxx.neon.tech/neondb?sslmode=require
"""

from __future__ import annotations

import os
import sys
from urllib.parse import unquote, urlparse

import psycopg2
import psycopg2.extras

LOCAL = {
    "host": "127.0.0.1",
    "port": 5433,
    "dbname": "vanna",
    "user": "vanna",
    "password": "vanna",
}


def neon_connect_kwargs() -> dict:
    url = os.environ.get("NEON_DATABASE_URL") or os.environ.get("DATABASE_URL")
    if not url:
        print("Set NEON_DATABASE_URL (or DATABASE_URL) to your Neon JDBC/Postgres URL.", file=sys.stderr)
        sys.exit(1)
    # Accept jdbc:postgresql://... from Spring-style URLs
    if url.startswith("jdbc:"):
        url = url[len("jdbc:") :]
    parsed = urlparse(url)
    if not parsed.hostname or not parsed.path:
        print("Invalid NEON_DATABASE_URL.", file=sys.stderr)
        sys.exit(1)
    return {
        "host": parsed.hostname,
        "port": parsed.port or 5432,
        "dbname": parsed.path.lstrip("/"),
        "user": unquote(parsed.username or ""),
        "password": unquote(parsed.password or ""),
        "sslmode": "require",
    }

# Child tables first for truncate, reverse for insert.
TABLES = [
    "categories",
    "users",
    "products",
    "product_variants",
    "carts",
    "cart_items",
    "orders",
    "order_items",
]


def table_exists(cur, name: str) -> bool:
    cur.execute(
        """
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = %s
        """,
        (name,),
    )
    return cur.fetchone() is not None


def column_list(cur, table: str) -> list[str]:
    cur.execute(
        """
        SELECT column_name
        FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = %s
        ORDER BY ordinal_position
        """,
        (table,),
    )
    return [row[0] for row in cur.fetchall()]


def reset_sequences(cur, tables: list[str]) -> None:
    for table in tables:
        cur.execute(
            """
            SELECT column_name, column_default
            FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = %s
              AND column_default LIKE 'nextval%%'
            """,
            (table,),
        )
        for column, default in cur.fetchall():
            # nextval('products_id_seq'::regclass)
            seq = default.split("'")[1]
            cur.execute(f'SELECT COALESCE(MAX("{column}"), 1) FROM "{table}"')
            max_id = cur.fetchone()[0]
            cur.execute("SELECT setval(%s, %s, true)", (seq, max_id))
            print(f"  sequence {seq} -> {max_id}")


def main() -> int:
    print("Connecting to local PostgreSQL...")
    src = psycopg2.connect(**LOCAL)
    print("Connecting to Neon...")
    dst = psycopg2.connect(**neon_connect_kwargs())
    src.autocommit = False
    dst.autocommit = False

    src_cur = src.cursor()
    dst_cur = dst.cursor()

    available = [t for t in TABLES if table_exists(src_cur, t)]
    print("Local tables:")
    for table in available:
        src_cur.execute(f'SELECT COUNT(*) FROM "{table}"')
        print(f"  {table}: {src_cur.fetchone()[0]}")

    missing_on_neon = [t for t in available if not table_exists(dst_cur, t)]
    if missing_on_neon:
        print("ERROR: tables missing on Neon (start the Railway API once so Hibernate creates schema):")
        for table in missing_on_neon:
            print(f"  - {table}")
        return 1

    print("Truncating Neon tables...")
    dst_cur.execute(
        "TRUNCATE TABLE "
        + ", ".join(f'"{t}"' for t in reversed(available))
        + " RESTART IDENTITY CASCADE"
    )

    print("Copying rows...")
    for table in available:
        cols = column_list(src_cur, table)
        neon_cols = column_list(dst_cur, table)
        # Keep intersection in local column order for safety.
        cols = [c for c in cols if c in set(neon_cols)]
        col_sql = ", ".join(f'"{c}"' for c in cols)
        placeholders = ", ".join(["%s"] * len(cols))

        src_cur.execute(f'SELECT {col_sql} FROM "{table}"')
        rows = src_cur.fetchall()
        if not rows:
            print(f"  {table}: 0 rows")
            continue

        psycopg2.extras.execute_batch(
            dst_cur,
            f'INSERT INTO "{table}" ({col_sql}) VALUES ({placeholders})',
            rows,
            page_size=500,
        )
        print(f"  {table}: {len(rows)} rows")

    print("Resetting sequences on Neon...")
    reset_sequences(dst_cur, available)

    dst.commit()
    src.close()
    dst.close()
    print("Done. Neon now has the local catalog data.")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"FAILED: {exc}", file=sys.stderr)
        raise
