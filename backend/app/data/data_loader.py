
from pathlib import Path
import pandas as pd

# Locate the main SevaGap project directory
PROJECT_ROOT = Path(__file__).resolve().parents[3]

# Location of processed datasets
DATA_FOLDER = PROJECT_ROOT / "data" / "processed"


def load_csv(filename):
    """
    Load a CSV file from the processed data folder.
    Original datasets are only read, never modified.
    """

    file_path = DATA_FOLDER / filename

    if not file_path.exists():
        raise FileNotFoundError(
            f"Dataset not found: {file_path}"
        )

    try:
        df = pd.read_csv(file_path, encoding="utf-8-sig")
        return df

    except Exception as error:
        raise RuntimeError(
            f"Could not read {filename}: {error}"
        )


def get_dataset_info(filename):
    """
    Return basic information about a dataset.
    """

    df = load_csv(filename)

    return {
        "filename": filename,
        "total_records": len(df),
        "total_columns": len(df.columns),
        "columns": df.columns.tolist()
    }


if __name__ == "__main__":

    print("SEVAGAP DATA LOADER TEST")
    print("=" * 50)

    test_file = "Nandurbar_Village_Master.csv"

    try:
        info = get_dataset_info(test_file)

        print("Dataset loaded successfully!")
        print("Filename:", info["filename"])
        print("Records:", info["total_records"])
        print("Columns:", info["total_columns"])

    except Exception as error:
        print("ERROR:", error)
