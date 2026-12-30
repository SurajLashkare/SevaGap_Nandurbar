
from app.data.data_loader import load_csv

files = [
    "Nandurbar_Education_Facility_Summary_By_Taluka.csv",
    "Nandurbar_Education_Facility_Gap_By_Taluka.csv",
    "Nandurbar_Village_Education_Summary.csv",
    "Nandurbar_Village_Education_Clusters_AUDITED.csv",
    "Nandurbar_Village_Education_ML_Features_AUDITED.csv"
]

print("SEVAGAP EDUCATION DATA AUDIT")
print("=" * 80)

for filename in files:

    print("\n\nFILE:", filename)
    print("-" * 80)

    try:
        df = load_csv(filename)

        print("Dataset shape:", df.shape)

        print("\nColumn names:")
        for column in df.columns:
            print("-", column)

        print("\nFirst 3 records:")
        print(df.head(3).to_string(index=False))

    except Exception as error:
        print("ERROR:", error)


print("\n\nEDUCATION SCHOOL COUNT COMPARISON")
print("=" * 80)

# Load the three relevant datasets
facility = load_csv(
    "Nandurbar_Education_Facility_Summary_By_Taluka.csv"
)

integrated = load_csv(
    "SevaGap_Nandurbar_Master_Feature_Set_6_Talukas_AUDITED.csv"
)

cleaned = load_csv(
    "Nandurbar_Education_Cleaned.csv"
)

print("\n1. Facility Summary by Taluka")
print(
    facility[
        ["taluka_name", "total_schools"]
    ].to_string(index=False)
)

print("\nFacility Summary Total:")
print(facility["total_schools"].sum())

print("\n2. Audited Integrated Dataset")
print(
    integrated[
        ["taluka", "total_schools"]
    ].to_string(index=False)
)

print("\nIntegrated Dataset Total:")
print(integrated["total_schools"].sum())

print("\n3. Cleaned Education Dataset")

print("Total school records:", len(cleaned))

print("\nSchool records by taluka:")
print(
    cleaned.groupby("taluka_name").size()
)

print("\nTotal unique talukas:", cleaned["taluka_name"].nunique())
