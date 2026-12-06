
import csv
import hashlib
import json
from pathlib import Path

INPUT_FILE = Path("data/raw/nrcan_2026.csv")
OUTPUT_FILE = Path("data/processed/nrcan_2026.json")

# Column order for the 2026 NRCan fuel dataset.
FIELDS = [
    "model_year",
    "make",
    "model",
    "vehicle_class",
    "engine_size_l",
    "cylinders",
    "transmission",
    "fuel_type",
    "city_l_100km",
    "highway_l_100km",
    "combined_l_100km",
    "combined_mpg",
    "co2_g_km",
    "co2_rating",
    "smog_rating",
]


def text(value):
    return value.strip() or None


def number(value):
    value = value.strip()
    return float(value) if value else None


def integer(value):
    value = value.strip()
    return int(value) if value else None


def normalize(row):
    if len(row) != len(FIELDS):
        raise ValueError(
            f"Expected {len(FIELDS)} columns, "
            f"received {len(row)}"
        )

    data = dict(zip(FIELDS, row))

    # Create a stable identifier from the source
    # configuration, including engine and transmission.
    normalized_values = [
        (value or "").strip()
        for value in row
    ]

    signature = "|".join(normalized_values)

    identifier = hashlib.sha256(
        signature.encode("utf-8")
    ).hexdigest()[:20]

    return {
        "id": f"nrcan-{identifier}",
        "year": integer(data["model_year"]),
        "make": text(data["make"]),
        "model": text(data["model"]),
        "vehicleClass": text(data["vehicle_class"]),
        "engineSizeL": number(data["engine_size_l"]),
        "cylinders": integer(data["cylinders"]),
        "transmission": text(data["transmission"]),
        "fuelType": text(data["fuel_type"]),
        "cityL100km": number(data["city_l_100km"]),
        "highwayL100km": number(
            data["highway_l_100km"]
        ),
        "combinedL100km": number(
            data["combined_l_100km"]
        ),
        "combinedMPG": integer(data["combined_mpg"]),
        "co2GKm": integer(data["co2_g_km"]),
        "co2Rating": integer(data["co2_rating"]),
        "smogRating": integer(data["smog_rating"]),
        "source": "Natural Resources Canada",
    }


def main():
    if not INPUT_FILE.exists():
        raise FileNotFoundError(INPUT_FILE)

    vehicles = {}

    with INPUT_FILE.open(
        encoding="utf-8-sig",
        newline="",
    ) as file:
        reader = csv.reader(file)

        first_row = next(reader, None)

        if first_row is None:
            raise ValueError("CSV file is empty")

        # The file may contain a header row.
        # Only skip it when the first cell is a label,
        # not an actual model year.
        if first_row[0].strip().isdigit():
            rows = [first_row]
            rows.extend(reader)
        else:
            rows = reader

        for line_number, row in enumerate(rows, 1):
            if not row or not any(row):
                continue

            vehicle = normalize(row)

            if vehicle["year"] != 2026:
                raise ValueError(
                    f"Unexpected model year on row "
                    f"{line_number}"
                )

            if not vehicle["make"] or not vehicle["model"]:
                raise ValueError(
                    f"Missing vehicle identity on row "
                    f"{line_number}"
                )

            vehicles[vehicle["id"]] = vehicle

    if not vehicles:
        raise ValueError("No valid vehicles imported")

    OUTPUT_FILE.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    ordered = sorted(
        vehicles.values(),
        key=lambda item: (
            item["make"],
            item["model"],
            item["id"],
        ),
    )

    OUTPUT_FILE.write_text(
        json.dumps(
            ordered,
            indent=2,
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )

    makes = {
        vehicle["make"]
        for vehicle in ordered
    }

    print("REVORA — CANADIAN VEHICLE IMPORT")
    print("--------------------------------")
    print(f"Imported configurations: {len(ordered):,}")
    print(f"Unique manufacturers: {len(makes)}")
    print(f"Saved to: {OUTPUT_FILE}")

    print("\nFIRST THREE CONFIGURATIONS:")

    for vehicle in ordered[:3]:
        print(
            vehicle["year"],
            vehicle["make"],
            vehicle["model"],
            vehicle["transmission"],
            vehicle["combinedL100km"],
        )


if __name__ == "__main__":
    main()
