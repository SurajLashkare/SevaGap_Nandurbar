
import json
from pathlib import Path

from fastapi import APIRouter, Query
from app.data.data_loader import load_csv

router = APIRouter()


def dataframe_to_records(df):
    """
    Convert DataFrame into JSON-compatible records.
    Replace missing values with None.
    """
    clean_df = df.astype(object).where(df.notna(), None)
    return clean_df.to_dict(orient="records")


def get_project_root():
    return Path(__file__).resolve().parents[3]


def load_road_network():
    """
    Load the original road network GeoJSON.
    Original dataset is only read, never modified.
    """
    geojson_path = (
        get_project_root()
        / "data"
        / "processed"
        / "Nandurbar_Road_Network.geojson"
    )

    if not geojson_path.exists():
        raise FileNotFoundError(
            f"Road network file not found: {geojson_path}"
        )

    with open(geojson_path, "r", encoding="utf-8") as file:
        geojson = json.load(file)

    if not isinstance(geojson.get("features"), list):
        raise ValueError("Invalid road network GeoJSON structure.")

    return geojson


# ------------------------------------------------
# 1. Transportation Summary
# ------------------------------------------------

@router.get("/summary")
def transportation_summary():

    try:
        roads = load_csv(
            "Nandurbar_Road_Length_Summary_By_Category.csv"
        )

        surfaces = load_csv(
            "Nandurbar_Road_Surface_Summary.csv"
        )

        geojson = load_road_network()
        features = geojson["features"]

        total_segments = len(features)

        total_road_length_m = sum(
            float(feature["properties"]["length_m"])
            for feature in features
        )

        total_road_length_km = total_road_length_m / 1000

        return {
            "district": "Nandurbar",
            "total_road_segments": total_segments,
            "total_road_length_km": round(
                total_road_length_km, 2
            ),
            "road_categories": int(
                roads["road_class"].nunique()
            ),
            "surface_categories": int(
                surfaces["Surface_Category"].nunique()
            ),
            "geojson_geometry_type": (
                features[0]["geometry"]["type"]
                if features else None
            )
        }

    except Exception as error:
        return {"error": str(error)}


# ------------------------------------------------
# 2. Road Category Statistics
# ------------------------------------------------

@router.get("/road-categories")
def road_category_statistics():

    try:
        roads = load_csv(
            "Nandurbar_Road_Length_Summary_By_Category.csv"
        )

        total_segments = int(
            roads["Road_Segment_Count"].sum()
        )

        total_length_km = round(
            float(roads["Total_Length_KM"].sum()), 2
        )

        return {
            "district": "Nandurbar",
            "total_categories": len(roads),
            "total_segments": total_segments,
            "total_length_km": total_length_km,
            "data": dataframe_to_records(roads)
        }

    except Exception as error:
        return {"error": str(error)}


# ------------------------------------------------
# 3. Road Surface Distribution
# ------------------------------------------------

@router.get("/surface-distribution")
def road_surface_distribution():

    try:
        surfaces = load_csv(
            "Nandurbar_Road_Surface_Summary.csv"
        )

        total_segments = int(
            surfaces["Road_Segment_Count"].sum()
        )

        return {
            "district": "Nandurbar",
            "total_surface_categories": len(surfaces),
            "total_segments": total_segments,
            "data": dataframe_to_records(surfaces)
        }

    except Exception as error:
        return {"error": str(error)}


# ------------------------------------------------
# 4. Road Network GeoJSON
# ------------------------------------------------

@router.get("/network")
def road_network(
    road_class: str | None = Query(default=None),
    limit: int = Query(default=1000, ge=1, le=10000),
    skip: int = Query(default=0, ge=0)
):

    try:
        geojson = load_road_network()

        features = geojson["features"]

        if road_class and road_class.strip():

            features = [
                feature
                for feature in features
                if str(
                    feature.get("properties", {}).get("road_class", "")
                ).strip().casefold()
                == road_class.strip().casefold()
            ]

        total_records = len(features)

        paginated_features = features[skip:skip + limit]

        return {
            "type": "FeatureCollection",
            "district": "Nandurbar",
            "total_records": total_records,
            "skip": skip,
            "limit": limit,
            "returned_records": len(paginated_features),
            "features": paginated_features
        }

    except Exception as error:
        return {"error": str(error)}
