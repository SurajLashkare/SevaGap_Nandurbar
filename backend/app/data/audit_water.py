
from app.data.data_loader import load_csv

water = load_csv("SevaGap_Water_FHTC_District_Cleaned.csv")

print("WATER DATA AUDIT")
print("=" * 60)

print("\nDataset shape:", water.shape)

print("\nComplete water dataset:")
print(water.to_string(index=False))

print("\nColumn data types:")
print(water.dtypes)

print("\nMissing values:")
print(water.isnull().sum())
