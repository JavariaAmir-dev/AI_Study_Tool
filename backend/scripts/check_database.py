from pathlib import Path
import sys

from sqlalchemy import text

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.config import settings
from app.database import engine, safe_database_target


def main():
    print(f"Database target: {safe_database_target(settings.database_url)}", flush=True)
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))
    print("Database connection check passed", flush=True)


if __name__ == "__main__":
    main()
