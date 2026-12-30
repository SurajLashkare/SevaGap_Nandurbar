
from fastapi import APIRouter, Query
from app.data.data_loader import load_csv

router = APIRouter()


# ------------------------------------------------
# Helper: Convert DataFrame to JSON-safe records
# ------------------------------------------------

def dataframe_to_records(df):
    clean_df = df.astype(object).where(df.notna(), None)
    return clean_df.to_dict(orient="records")


# ------------------------------------------------
# 1. Overall Education Summary
# GET /api/education/summary
# ------------------------------------------------

@router.get("/summary")
def education_summary():

    try:
        schools = load_csv(
            "Nandurbar_Education_Cleaned.csv"
        )

        villages = load_csv(
            "Nandurbar_Village_Education_Summary.csv"
        )

        clusters = load_csv(
            "Nandurbar_Village_Education_Clusters_AUDITED.csv"
        )

        total_schools = len(schools)

        total_villages = len(villages)

        villages_with_schools = int(
            villages["has_matched_school_record"]
            .fillna(False)
            .sum()
        )

        villages_without_schools = (
            total_villages - villages_with_schools
        )

        classified_villages = int(
            (clusters["cluster_status"] == "Classified").sum()
        )

        unclassified_villages = (
            len(clusters) - classified_villages
        )

        return {
            "total_schools": total_schools,
            "total_talukas": int(
                schools["taluka_name"].nunique()
            ),
            "total_villages": total_villages,
            "villages_with_matched_school_records": villages_with_schools,
            "villages_without_matched_school_records": villages_without_schools,
            "classified_villages": classified_villages,
            "unclassified_villages": unclassified_villages
        }

    except Exception as error:
        return {"error": str(error)}


# ------------------------------------------------
# 2. Taluka-wise Education Statistics
# GET /api/education/talukas
# ------------------------------------------------

@router.get("/talukas")
def education_by_taluka():

    try:
        facility = load_csv(
            "Nandurbar_Education_Facility_Summary_By_Taluka.csv"
        )

        gaps = load_csv(
            "Nandurbar_Education_Facility_Gap_By_Taluka.csv"
        )

        if facility["taluka_name"].duplicated().any():
            raise ValueError(
                "Duplicate taluka records in facility summary."
            )

        if gaps["taluka_name"].duplicated().any():
            raise ValueError(
                "Duplicate taluka records in facility gap summary."
            )

        result = facility.merge(
            gaps,
            on="taluka_name",
            how="outer",
            suffixes=("_facility", "_gap"),
            validate="one_to_one",
            indicator=True
        )

        if not (result["_merge"] == "both").all():
            raise ValueError(
                "Taluka records do not match between education datasets."
            )

        result = result.drop(columns=["_merge"])

        return {
            "total_talukas": len(result),
            "data": dataframe_to_records(result)
        }

    except Exception as error:
        return {"error": str(error)}


# ------------------------------------------------
# 3. Village-level Education Information
# GET /api/education/villages
# ------------------------------------------------

@router.get("/villages")
def education_villages(
    taluka: str = Query(default=None),
    search: str = Query(default=None),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=500)
):

    try:
        villages = load_csv(
            "Nandurbar_Village_Education_Summary.csv"
        )

        filtered = villages.copy()

        # Filter by taluka
        if taluka:
            filtered = filtered[
                filtered["taluka_name"]
                .astype(str)
                .str.strip()
                .str.casefold() == taluka.strip().casefold()
            ]

        # Search by village name
        if search:
            filtered = filtered[
                filtered["villagenameenglish"]
                .astype(str)
                .str.contains(
                    search.strip(),
                    case=False,
                    na=False,
                    regex=False
                )
            ]

        total_records = len(filtered)

        paginated = filtered.iloc[
            skip:skip + limit
        ]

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
# 4. Education Facility Gaps
# GET /api/education/facility-gaps
# ------------------------------------------------

@router.get("/facility-gaps")
def education_facility_gaps():

    try:
        gaps = load_csv(
            "Nandurbar_Education_Facility_Gap_By_Taluka.csv"
        )

        return {
            "total_talukas": len(gaps),
            "data": dataframe_to_records(gaps)
        }

    except Exception as error:
        return {"error": str(error)}


# ------------------------------------------------
# 5. Education ML Cluster Summary
# GET /api/education/clusters/summary
# ------------------------------------------------

@router.get("/clusters/summary")
def education_cluster_summary():

    try:
        clusters = load_csv(
            "Nandurbar_Village_Education_Clusters_AUDITED.csv"
        )

        status_counts = (
            clusters["cluster_status"]
            .fillna("Unknown")
            .value_counts()
            .to_dict()
        )

        classified = clusters[
            clusters["cluster_status"] == "Classified"
        ]

        cluster_counts = (
            classified.groupby(
                ["cluster_id", "cluster_name"],
                dropna=False
            )
            .size()
            .reset_index(name="village_count")
        )

        return {
            "total_villages": len(clusters),
            "classification_status": status_counts,
            "clusters": dataframe_to_records(cluster_counts)
        }

    except Exception as error:
        return {"error": str(error)}


# ------------------------------------------------
# 6. Village-level ML Cluster Information
# GET /api/education/clusters/villages
# ------------------------------------------------

@router.get("/clusters/villages")
def education_cluster_villages(
    taluka: str = Query(default=None),
    cluster_id: int = Query(default=None),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=500)
):

    try:
        clusters = load_csv(
            "Nandurbar_Village_Education_Clusters_AUDITED.csv"
        )

        filtered = clusters.copy()

        # Filter by taluka
        if taluka:
            filtered = filtered[
                filtered["taluka_name"]
                .astype(str)
                .str.strip()
                .str.casefold() == taluka.strip().casefold()
            ]

        # Filter by cluster ID
        if cluster_id is not None:
            filtered = filtered[
                clusters["cluster_id"] == cluster_id
            ]

            # Apply taluka filter again if supplied
            if taluka:
                filtered = filtered[
                    filtered["taluka_name"]
                    .astype(str)
                    .str.strip()
                    .str.casefold() == taluka.strip().casefold()
                ]

        total_records = len(filtered)

        paginated = filtered.iloc[
            skip:skip + limit
        ]

        return {
            "total_records": total_records,
            "skip": skip,
            "limit": limit,
            "returned_records": len(paginated),
            "data": dataframe_to_records(paginated)
        }

    except Exception as error:
        return {"error": str(error)}
