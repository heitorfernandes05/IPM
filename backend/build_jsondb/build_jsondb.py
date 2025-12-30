import sys
import json
import pandas as pd
import numpy as np
from pathlib import Path

ALLOWED_COLUMNS = {
    "host_name",
    "host_id",
    "id",
    "neighbourhood",
    "neighbourhood_cleansed",
    "neighbourhood_group_cleansed",
    "property_type",
    "room_type",
    "price",
    "license",
    "minimum_nights",
    "lagitude",  # keep typo just in case the dataset uses it
    "latitude",
    "longitude",
    "estimated_occupancy_l365d",
    "availability_365",
    "reviews_per_month",
    "calculated_host_listings_count",
}

def load_csv(path):
    df = pd.read_csv(path)
    # Keep only the fields required by the frontend
    keep_cols = [col for col in df.columns if col in ALLOWED_COLUMNS]
    df = df[keep_cols]
    df = df.replace([pd.NA, pd.NaT, np.nan, np.inf, -np.inf], None)
    df = df.astype(object)
    df = df.where(pd.notnull(df), None)
    return df.to_dict(orient="records")

def load_json(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)

def collect_data(base_dir):
    """Build nested dict: country -> city -> quarter -> file contents."""
    data = {}
    base_dir = Path(base_dir).resolve()

    for path in base_dir.rglob("*"):
        if not path.is_file():
            continue

        ext = path.suffix.lower()
        if ext not in {".csv", ".json"}:
            continue

        rel_parts = path.relative_to(base_dir).parts
        if len(rel_parts) < 4:
            print(f"Skipping file {path} (expected at least country/city/quarter/filename)")
            continue

        country, city, quarter = rel_parts[0], rel_parts[1], rel_parts[2]
        filename_stem = Path(rel_parts[-1]).stem

        try:
            if ext == ".csv":
                content = load_csv(path)
            else:
                content = load_json(path)
        except Exception as exc:
            print(f"Skipping file {path}: {exc}")
            continue

        quarter_bucket = (
            data.setdefault(country, {})
            .setdefault(city, {})
            .setdefault(quarter, {})
        )
        quarter_bucket[filename_stem] = content

    return data

def main():
    base_dir = Path(sys.argv[1].strip()).resolve()
    output_path = base_dir.parent / "db.json"

    db_data = collect_data(base_dir)

    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(db_data, f, indent=2, ensure_ascii=False)

if __name__ == "__main__":
    main()
