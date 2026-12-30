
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


def load_sanitation_data():
    """
    Load audited sanitation data for all six Nandurbar talukas.
    """
    sanitation = load_csv(
        "Nandurbar_Sanitation_Summary_By_Taluka.csv"
    )

    if sanitation["Block_Name"].duplicated().any():
        raise ValueError(
            "Duplicate taluka records found in sanitation dataset."
        )

    if len(sanitation) != 6:
        raise ValueError(
            "Expected exactly six taluka records in sanitation dataset."
        )

    return sanitation


# ------------------------------------------------
# 1. Sanitation Summary
# ------------------------------------------------

@router.get("/summary")
def sanitation_summary():

    try:
        sanitation = load_sanitation_data()

        total_talukas = int(
            sanitation["Block_Name"].nunique()
        )

        total_phase1_households = int(
            sanitation["Total_Households_Phase_I"].sum()
        )

        total_phase1_coverage = int(
            sanitation["Total_Coverage_Phase_I"].sum()
        )

        total_phase2_households = int(
            sanitation["Total_Households_Phase_II"].sum()
        )

        total_phase2_coverage = int(
            sanitation["IHHL_Reported_Phase_II"].sum()
        )

        total_self_funded = int(
            sanitation["Self_Funded_IHHL"].sum()
        )

        total_combined_households = int(
            sanitation[
                "Total_Households_Including_Self_Funded"
            ].sum()
        )

        total_uncovered = int(
            sanitation["Phase_I_Uncovered_Households"].sum()
        )

        phase1_coverage_pct = (
            round(
                total_phase1_coverage
                / total_phase1_households * 100,
                2
            )
            if total_phase1_households else 0
        )

        phase2_coverage_pct = (
            round(
                total_phase2_coverage
                / total_phase2_households * 100,
                2
            )
            if total_phase2_households else 0
        )

        return {
            "district": "Nandurbar",

            "total_talukas": total_talukas,

            "phase_1": {
                "total_households": total_phase1_households,
                "covered_households": total_phase1_coverage,
                "uncovered_households": total_uncovered,
                "coverage_percentage": phase1_coverage_pct
            },

            "phase_2": {
                "total_households": total_phase2_households,
                "reported_ihhl": total_phase2_coverage,
                "coverage_percentage": phase2_coverage_pct
            },

            "additional_information": {
                "self_funded_ihhl": total_self_funded,
                "combined_total_households":
                    total_combined_households
            }
        }

    except Exception as error:
        return {"error": str(error)}


# ------------------------------------------------
# 2. Sanitation Taluka-wise Statistics
# ------------------------------------------------

@router.get("/talukas")
def sanitation_by_taluka(
    search: str | None = Query(default=None)
):

    try:
        sanitation = load_sanitation_data()

        filtered = sanitation.copy()

        if search and search.strip():

            filtered = filtered[
                filtered["Block_Name"]
                .astype(str)
                .str.contains(
                    search.strip(),
                    case=False,
                    regex=False,
                    na=False
                )
            ]

        return {
            "total_talukas": len(filtered),
            "data": dataframe_to_records(filtered)
        }

    except Exception as error:
        return {"error": str(error)}


# ------------------------------------------------
# 3. Sanitation Coverage Analysis
# ------------------------------------------------

@router.get("/coverage")
def sanitation_coverage():

    try:
        sanitation = load_sanitation_data()

        display_columns = [
            "Block_Name",
            "Total_Households_Phase_I",
            "Total_Coverage_Phase_I",
            "Phase_I_Coverage_Percentage",
            "Phase_I_Uncovered_Households",
            "Total_Households_Phase_II",
            "IHHL_Reported_Phase_II",
            "Self_Funded_IHHL",
            "Total_Households_Including_Self_Funded",
            "Coverage_Including_Self_Funded",
            "Combined_Total_Difference",
            "Phase_II_Coverage_Percentage"
        ]

        result = sanitation[display_columns].copy()

        return {
            "district": "Nandurbar",
            "total_talukas": len(result),
            "data": dataframe_to_records(result)
        }

    except Exception as error:
        return {"error": str(error)}
