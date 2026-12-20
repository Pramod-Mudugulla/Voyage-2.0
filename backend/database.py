"""Lightweight SQLite persistence layer (stdlib sqlite3, WAL mode, JSON documents)."""

import sqlite3
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path

from config import get_settings

SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    profile_pic_url TEXT NOT NULL,
    tier TEXT NOT NULL DEFAULT 'Explorer',
    role TEXT NOT NULL DEFAULT 'traveler',
    plans_generated INTEGER NOT NULL DEFAULT 0,
    last_reset_month TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS trips (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    data_json TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_trips_user_updated ON trips (user_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS settings (
    user_id TEXT PRIMARY KEY,
    default_currency TEXT NOT NULL DEFAULT 'USD',
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS packages (
    id TEXT PRIMARY KEY,
    host_id TEXT NOT NULL,
    published INTEGER NOT NULL DEFAULT 0,
    data_json TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (host_id) REFERENCES users (id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_packages_host ON packages (host_id);
CREATE INDEX IF NOT EXISTS idx_packages_published ON packages (published);

CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    package_id TEXT NOT NULL,
    host_id TEXT NOT NULL,
    traveler_id TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    data_json TEXT NOT NULL,
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_bookings_host ON bookings (host_id);
CREATE INDEX IF NOT EXISTS idx_bookings_traveler ON bookings (traveler_id);
"""


def init_db() -> None:
    db_path = Path(get_settings().voyage_db_path)
    db_path.parent.mkdir(parents=True, exist_ok=True)
    with get_db() as conn:
        conn.executescript(SCHEMA_SQL)


@contextmanager
def get_db() -> Iterator[sqlite3.Connection]:
    conn = sqlite3.connect(get_settings().voyage_db_path, timeout=10)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA foreign_keys=ON;")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
