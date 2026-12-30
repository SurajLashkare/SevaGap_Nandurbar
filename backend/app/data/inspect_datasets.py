
from pathlib import Path
import pandas as pd

# Locate the main SevaGap project folder
PROJECT_ROOT = Path(__file__).resolve().parents[3]

# Processed data folder
DATA_FOLDER = PROJECT_ROOT / "data" / "processed"

print("=" * 60)
print("SEVAGAP DATASET INSPECTION")
print("=" * 60)

print(f"\nProject folder: {PROJECT_ROOT}")
print(f"Processed data folder: {DATA_FOLDER}")

if not DATA_FOLDER.exists():
    print("\nERROR: Processed data folder not found.")
else:
    csv_files = sorted(DATA_FOLDER.glob("*.csv"))

    print(f"\nTotal CSV files found: {len(csv_files)}")

    for file in csv_files:
        try:
            df = pd.read_csv(file, nrows=0, encoding="utf-8-sig")

            print("\n" + "-" * 60)
            print(f"File: {file.name}")
            print(f"Columns ({len(df.columns)}):")

            for column in df.columns:
                print(f"  - {column}")

        except Exception as e:
            print(f"\nCould not inspect {file.name}: {e}")

print("\nDATASET INSPECTION COMPLETED")
