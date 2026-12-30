
from app.data.data_loader import load_csv

roads = load_csv(
    "Nandurbar_Road_Length_Summary_By_Category.csv"
)

print("TRANSPORTATION DATA AUDIT")
print("=" * 60)

print("\nDataset shape:")
print(roads.shape)

print("\nComplete road summary:")
print(roads.to_string(index=False))

print("\nColumn data types:")
print(roads.dtypes)

print("\nTotal road length from CSV:")
print(roads["Total_Length_KM"].sum())

print("\nTotal road segments:")
print(roads["Road_Segment_Count"].sum())
