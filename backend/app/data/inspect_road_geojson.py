
from pathlib import Path
import json

# Locate project folder
PROJECT_ROOT = Path(__file__).resolve().parents[3]

geojson_path = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "Nandurbar_Road_Network.geojson"
)

print("ROAD GEOJSON INSPECTION")
print("=" * 60)

if not geojson_path.exists():
    print("GeoJSON file not found:", geojson_path)

else:
    with open(geojson_path, "r", encoding="utf-8") as file:
        data = json.load(file)

    features = data.get("features", [])

    print("Total road features:", len(features))

    if features:
        properties = features[0].get("properties", {})

        print("\nAvailable property names:")
        for key in properties.keys():
            print("-", key)

        print("\nFirst road feature properties:")
        print(json.dumps(properties, indent=4))

        print("\nPossible length-related properties:")

        for key in properties.keys():
            if "length" in key.lower() or "km" in key.lower():
                print(key, "=", properties[key])
