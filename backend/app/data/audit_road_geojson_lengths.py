
import json
from pathlib import Path
import pandas as pd

# Locate the GeoJSON file
PROJECT_ROOT = Path(__file__).resolve().parents[3]

geojson_path = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "Nandurbar_Road_Network.geojson"
)

print("ROAD GEOJSON LENGTH AUDIT")
print("=" * 60)

with open(geojson_path, "r", encoding="utf-8") as file:
    geojson = json.load(file)

features = geojson["features"]

# Extract road properties
records = [
    feature["properties"]
    for feature in features
]

roads = pd.DataFrame(records)

# Calculate totals using both length fields
total_length_m = roads["length_m"].sum()
total_length_km_from_m = total_length_m / 1000

total_stored_km = roads["length_km"].sum()

print("\nTotal road segments:", len(roads))

print("\nLength calculated from metres:")
print(f"{total_length_m:,.0f} metres")
print(f"{total_length_km_from_m:,.3f} km")

print("\nSum of stored length_km values:")
print(f"{total_stored_km:,.3f} km")

print("\nDifference:")
print(
    f"{abs(total_length_km_from_m - total_stored_km):.3f} km"
)

# Compare by road category
print("\nROAD CATEGORY COMPARISON")
print("-" * 80)

comparison = (
    roads.groupby("road_class")
    .agg(
        Segment_Count=("segment_id", "count"),
        Length_From_Metres=("length_m", lambda x: x.sum() / 1000),
        Stored_Length_KM=("length_km", "sum")
    )
    .reset_index()
)

print(comparison.to_string(index=False))
