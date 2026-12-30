
import json
from pathlib import Path

from fastapi import APIRouter
from app.data.data_loader import load_csv

router = APIRouter()


@router.get("/summary")
def dashboard_summary():

    try:
        # ------------------------------------------------
        # 1. Load required CSV datasets
        # ------------------------------------------------

        # Audited integrated six-taluka dataset
        df = load_csv(
            "SevaGap_Nandurbar_Master_Feature_Set_6_Talukas_AUDITED.csv"
        )

        # Village master dataset
        villages = load_csv(
            "Nandurbar_Village_Master.csv"
        )

        # Education summary dataset
        education = load_csv(
            "Nandurbar_Education_Facility_Summary_By_Taluka.csv"
        )

        # Drinking water dataset
        water = load_csv(
            "SevaGap_Water_FHTC_District_Cleaned.csv"
        )

        # Transportation category summary
        roads = load_csv(
            "Nandurbar_Road_Length_Summary_By_Category.csv"
        )

        # ------------------------------------------------
        # 2. Geographical overview
        # ------------------------------------------------

        total_talukas = int(
            df["taluka"].nunique()
        )

        total_villages = int(
            len(villages)
        )

        # ------------------------------------------------
        # 3. Education summary
        # ------------------------------------------------

        total_schools = int(
            df["total_schools"].sum()
        )

        talukas_covered = int(
            education["taluka_name"].nunique()
        )

        # ------------------------------------------------
        # 4. Drinking water summary
        # ------------------------------------------------

        # Filter only Nandurbar district
        nandurbar_water = water[
            water["district"]
            .astype(str)
            .str.strip()
            .str.casefold() == "nandurbar"
        ]

        # Verify exactly one Nandurbar record exists
        if len(nandurbar_water) != 1:
            raise ValueError(
                "Expected exactly one Nandurbar record "
                "in the drinking water dataset."
            )

        water_record = nandurbar_water.iloc[0]

        total_habitations = int(
            water_record["total_habitations"]
        )

        # Household columns
        household_columns = [
            "coverage_0_households",
            "coverage_0_25_households",
            "coverage_25_50_households",
            "coverage_50_75_households",
            "coverage_75_100_households",
            "coverage_100_households"
        ]

        # Connection columns
        connection_columns = [
            "coverage_0_connections",
            "coverage_0_25_connections",
            "coverage_25_50_connections",
            "coverage_50_75_connections",
            "coverage_75_100_connections",
            "coverage_100_connections"
        ]

        total_households = int(
            water_record[household_columns].sum()
        )

        total_connections = int(
            water_record[connection_columns].sum()
        )

        # Calculate household tap connection coverage
        water_coverage_pct = (
            round(
                (total_connections / total_households) * 100,
                2
            )
            if total_households > 0 else None
        )

        # ------------------------------------------------
        # 5. Transportation summary
        # ------------------------------------------------

        # Locate original road GeoJSON file
        project_root = Path(__file__).resolve().parents[3]

        geojson_path = (
            project_root
            / "data"
            / "processed"
            / "Nandurbar_Road_Network.geojson"
        )

        if not geojson_path.exists():
            raise FileNotFoundError(
                f"Road GeoJSON file not found: {geojson_path}"
            )

        # Read original GeoJSON
        with open(
            geojson_path,
            "r",
            encoding="utf-8"
        ) as file:

            road_geojson = json.load(file)

        road_features = road_geojson.get("features", [])

        if not road_features:
            raise ValueError(
                "No road features found in the GeoJSON file."
            )

        # Calculate total road length from original metres
        total_road_m = sum(
            float(feature["properties"]["length_m"])
            for feature in road_features
        )

        total_road_km = total_road_m / 1000

        # Number of road categories
        road_categories = int(
            roads["road_class"].nunique()
        )

        # ------------------------------------------------
        # 6. Return dashboard response
        # ------------------------------------------------

        return {

            "project": "SevaGap - Nandurbar District",

            "geographical_overview": {
                "total_talukas": total_talukas,
                "total_villages": total_villages
            },

            "education": {
                "total_schools": total_schools,
                "talukas_covered": talukas_covered
            },

            "drinking_water": {
                "total_habitations": total_habitations,
                "total_households": total_households,
                "total_connections": total_connections,
                "household_tap_connection_coverage_pct": water_coverage_pct
            },

            "transportation": {
                "total_road_length_km": round(total_road_km, 2),
                "road_categories": road_categories
            }

        }

    except Exception as error:

        return {
            "error": str(error)
        }
