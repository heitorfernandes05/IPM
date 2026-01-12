import sys
import json
import math
import re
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

ALL_YEAR_KEY = "ALL YEAR"
AVERAGE_FIELDS = {
    "price",
    "minimum_nights",
    "availability_365",
    "estimated_occupancy_l365d",
    "reviews_per_month",
}

# Price normalization factors by country (convert to euros-ish scale).
# Example: Japan prices are in JPY, divide by 185; Brazil in BRL, divide by 6.
PRICE_DIVISORS = {
    "japan": 185,
    "brazil": 6,
}

def to_number(value):
    if value is None:
        return None
    if isinstance(value, (int, float, np.integer, np.floating)):
        if not np.isfinite(value):
            return None
        return float(value)
    if isinstance(value, str):
        raw = value.strip()
        if not raw:
            return None
        # Remove currency symbols and spaces
        raw = re.sub(r"[^0-9,.-]", "", raw)
        if raw in {"", "-", ".", "-."}:
            return None

        # Handle thousands separators vs decimal separators
        # If both ',' and '.' appear, treat ',' as thousands and remove them.
        if "," in raw and "." in raw:
            raw = raw.replace(",", "")
        else:
            # If only comma appears, treat it as decimal separator.
            raw = raw.replace(",", ".")

        try:
            return float(raw)
        except ValueError:
            return None
    return None

def build_all_year_listings(city_quarters):
    listings_by_id = {}
    for quarter, files in city_quarters.items():
        if quarter == ALL_YEAR_KEY:
            continue
        rows = files.get("listings")
        if not isinstance(rows, list):
            continue
        for row in rows:
            listing_id = row.get("id")
            if listing_id is None:
                continue
            entry = listings_by_id.setdefault(listing_id, {"base": row, "rows": []})
            entry["rows"].append(row)

    all_year = []
    for listing_id, payload in listings_by_id.items():
        base = dict(payload["base"])
        rows = payload["rows"]
        for field in AVERAGE_FIELDS:
            values = []
            for row in rows:
                val = to_number(row.get(field))
                if val is None or not math.isfinite(val):
                    continue
                values.append(val)
            base[field] = sum(values) / len(values) if values else None
        all_year.append(base)
    return all_year

def add_all_year(data):
    for _country, cities in data.items():
        for _city, quarters in cities.items():
            all_year_listings = build_all_year_listings(quarters)
            quarters.setdefault(ALL_YEAR_KEY, {})["listings"] = all_year_listings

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

        # Normalize price for specific countries when needed.
        divisor = PRICE_DIVISORS.get(country.lower())
        if divisor:
            for row in content:
                if not isinstance(row, dict):
                    continue
                price_val = to_number(row.get("price"))
                if price_val is None:
                    continue
                row["price"] = round(price_val / divisor, 2)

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
    add_all_year(db_data)

    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(db_data, f, indent=2, ensure_ascii=False)

if __name__ == "__main__":
    main()
