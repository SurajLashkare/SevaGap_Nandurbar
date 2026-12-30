
from fastapi import APIRouter
from app.data.data_loader import load_csv

router = APIRouter()


def get_nandurbar_water_data():
    """
    Load the audited district-level drinking water dataset
    and return only the Nandurbar record.
    """
    water = load_csv(
        "SevaGap_Water_FHTC_District_Cleaned.csv"
    )

    nandurbar = water[
        water["district"]
        .astype(str)
        .str.strip()
        .str.casefold()
        == "nandurbar"
    ]

    if len(nandurbar) != 1:
        raise ValueError(
            "Expected exactly one Nandurbar record "
            "in the drinking water dataset."
        )

    return nandurbar.iloc[0]


# ------------------------------------------------
# 1. Drinking Water Summary
# ------------------------------------------------

@router.get("/summary")
def water_summary():

    try:
        record = get_nandurbar_water_data()

        coverage_categories = [
            "coverage_0",
            "coverage_0_25",
            "coverage_25_50",
            "coverage_50_75",
            "coverage_75_100",
            "coverage_100"
        ]

        total_households = sum(
            int(record[f"{category}_households"])
            for category in coverage_categories
        )

        total_connections = sum(
            int(record[f"{category}_connections"])
            for category in coverage_categories
        )

        coverage_pct = (
            round(
                total_connections / total_households * 100,
                2
            )
            if total_households > 0 else 0
        )

        total_habitations = int(record["total_habitations"])

        categorized_habitations = sum(
            int(record[f"{category}_habitations"])
            for category in coverage_categories
        )

        return {
            "district": "Nandurbar",

            "total_habitations": total_habitations,

            "non_pws_habitations": int(
                record["non_pws_habitations"]
            ),

            "categorized_habitations":
                categorized_habitations,

            "total_households": total_households,

            "total_tap_connections": total_connections,

            "household_tap_connection_coverage_pct":
                coverage_pct,

            "habitations_not_in_coverage_categories":
                total_habitations - categorized_habitations
        }

    except Exception as error:
        return {"error": str(error)}


# ------------------------------------------------
# 2. Drinking Water Coverage Distribution
# ------------------------------------------------

@router.get("/coverage-distribution")
def water_coverage_distribution():

    try:
        record = get_nandurbar_water_data()

        coverage_categories = [
            {
                "category": "0%",
                "column_prefix": "coverage_0"
            },
            {
                "category": "0-25%",
                "column_prefix": "coverage_0_25"
            },
            {
                "category": "25-50%",
                "column_prefix": "coverage_25_50"
            },
            {
                "category": "50-75%",
                "column_prefix": "coverage_50_75"
            },
            {
                "category": "75-100%",
                "column_prefix": "coverage_75_100"
            },
            {
                "category": "100%",
                "column_prefix": "coverage_100"
            }
        ]

        distribution = []

        for item in coverage_categories:

            prefix = item["column_prefix"]

            distribution.append({
                "coverage_category": item["category"],

                "habitations": int(
                    record[f"{prefix}_habitations"]
                ),

                "households": int(
                    record[f"{prefix}_households"]
                ),

                "tap_connections": int(
                    record[f"{prefix}_connections"]
                )
            })

        return {
            "district": "Nandurbar",
            "total_categories": len(distribution),
            "data": distribution
        }

    except Exception as error:
        return {"error": str(error)}
