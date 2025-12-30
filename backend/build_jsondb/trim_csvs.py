import sys
from pathlib import Path
import pandas as pd


def trim_csvs(base_dir: Path, limit: int = 2000):
    base_dir = base_dir.resolve()
    if not base_dir.exists():
        raise SystemExit(f"Base dir not found: {base_dir}")

    for csv_path in base_dir.rglob("*.csv"):
        try:
            df = pd.read_csv(csv_path, nrows=limit)
            df.to_csv(csv_path, index=False)
            print(f"Trimmed {csv_path} to {len(df)} rows")
        except Exception as exc:
            print(f"Skipping {csv_path}: {exc}")


def main():
    base = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("db")
    trim_csvs(base)


if __name__ == "__main__":
    main()
