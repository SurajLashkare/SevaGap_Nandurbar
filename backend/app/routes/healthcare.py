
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


# ------------------------------------------------
# 1. Healthcare Summary
# ------------------------------------------------

@router.get("/summary")
def healthcare_summary():

    try:
        facilities = load_csv(
            "Nandurbar_Healthcare_Validated_PUBLIC.csv"
        )

        locations = load_csv(
            "Nandurbar_Healthcare_Location_Classified_PUBLIC.csv"
        )

        road_data = load_csv(
            "Nandurbar_Healthcare_Road_Proximity_AUDITED.csv"
        )

        total_facilities = len(facilities)

        coordinate_flags = (
            locations["has_coordinates"]
            .astype(str)
            .str.strip()
            .str.casefold()
        )

        facilities_with_coordinates = int(
            coordinate_flags.eq("true").sum()
        )

        facilities_without_coordinates = (
            total_facilities - facilities_with_coordinates
        )

        coordinate_availability_pct = (
            round(
                facilities_with_coordinates / total_facilities * 100,
                2
            )
            if total_facilities else 0
        )

        coordinate_missing_pct = (
            round(
                facilities_without_coordinates / total_facilities * 100,
                2
            )
            if total_facilities else 0
        )

        provisional_locations = (
            locations["provisional_location"]
            .fillna("Unknown")
            .astype(str)
            .str.strip()
        )

        needs_location_verification = int(
            provisional_locations.str.casefold()
            .eq("needs verification").sum()
        )

        review_status = (
            road_data["classification_review_status"]
            .fillna("")
            .astype(str)
            .str.strip()
        )

        reviewed_location_matches = int(
            review_status.str.startswith("MATCH", na=False).sum()
        )

        records_needing_verification = int(
            review_status.str.contains(
                "NEEDS VERIFICATION",
                case=False,
                na=False
            ).sum()
        )

        return {
            "district": "Nandurbar",
            "total_facilities": total_facilities,

            "coordinate_information": {
                "facilities_with_coordinates":
                    facilities_with_coordinates,
                "facilities_without_coordinates":
                    facilities_without_coordinates,
                "coordinate_availability_pct":
                    coordinate_availability_pct,
                "coordinate_missing_pct":
                    coordinate_missing_pct
            },

            "location_information": {
                "facilities_needing_location_verification":
                    needs_location_verification
            },

            "road_proximity_information": {
                "total_audited_records": len(road_data),
                "reviewed_location_matches":
                    reviewed_location_matches,
                "records_needing_verification":
                    records_needing_verification
            }
        }

    except Exception as error:
        return {"error": str(error)}


# ------------------------------------------------
# 2. Healthcare Facility Listing
# ------------------------------------------------

@router.get("/facilities")
def healthcare_facilities(
    search: str | None = Query(default=None),
    location: str | None = Query(default=None),
    has_coordinates: bool | None = Query(default=None),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=100)
):

    try:
        facilities = load_csv(
            "Nandurbar_Healthcare_Location_Classified_PUBLIC.csv"
        )

        filtered = facilities.copy()

        # Search by hospital name or address
        if search and search.strip():

            searchable_columns = [
                "Hospital_Name",
                "Location",
                "Address_Original_First_Line"
            ]

            searchable_data = (
                filtered[searchable_columns]
                .fillna("")
                .astype(str)
                .agg(" ".join, axis=1)
            )

            search_mask = searchable_data.str.contains(
                search.strip(),
                case=False,
                regex=False
            )

            filtered = filtered[search_mask]

        # Filter by provisional location
        if location and location.strip():

            filtered = filtered[
                filtered["provisional_location"]
                .astype(str)
                .str.strip()
                .str.casefold()
                == location.strip().casefold()
            ]

        # Filter by coordinate availability
        if has_coordinates is not None:

            coordinate_flags = (
                filtered["has_coordinates"]
                .astype(str)
                .str.strip()
                .str.casefold()
            )

            filtered = filtered[
                coordinate_flags.eq(str(has_coordinates).casefold())
            ]

        # Select useful frontend fields
        display_columns = [
            "Sr_No",
            "Hospital_Name",
            "Location",
            "Address_Original_First_Line",
            "Pincode",
            "provisional_location",
            "latitude",
            "longitude",
            "has_coordinates",
            "coordinate_review_flag"
        ]

        result = filtered[display_columns].copy()

        # Pagination
        total_records = len(result)

        paginated = result.iloc[skip:skip + limit]

        return {
            "total_records": total_records,
            "skip": skip,
            "limit": limit,
            "returned_records": len(paginated),
            "data": dataframe_to_records(paginated)
        }

    except Exception as error:
        return {"error": str(error)}


# ------------------------------------------------
# 3. Healthcare Road Proximity
# ------------------------------------------------

@router.get("/road-proximity")
def healthcare_road_proximity(
    location: str | None = Query(default=None)
):

    try:
        road_data = load_csv(
            "Nandurbar_Healthcare_Road_Proximity_AUDITED.csv"
        )

        filtered = road_data.copy()

        # Filter by audited location
        if location and location.strip():

            filtered = filtered[
                filtered["audited_provisional_location"]
                .astype(str)
                .str.strip()
                .str.casefold()
                == location.strip().casefold()
            ]

        # Select useful frontend fields
        display_columns = [
            "Hospital_Name",
            "provisional_location",
            "audited_provisional_location",
            "Pincode",
            "latitude",
            "longitude",
            "approx_nearest_road_km",
            "nearest_road_class",
            "source_address_reviewed",
            "classification_review_status"
        ]

        result = filtered[display_columns].copy()

        return {
            "total_records": len(result),
            "data": dataframe_to_records(result)
        }

    except Exception as error:
        return {"error": str(error)}
