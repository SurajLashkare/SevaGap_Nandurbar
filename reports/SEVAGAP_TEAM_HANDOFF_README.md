# SevaGap (Nandurbar District) – Backend & Frontend Data Handoff Guide

- **District:** Nandurbar, Maharashtra (LGD Code: 486)
- **Scope:** 6 Talukas (`Akkalkuwa`, `Akrani`, `Nandurbar`, `Nawapur`, `Shahada`, `Taloda`), 955 Villages
- **Generated On:** 2026-11-24 22:59:02

## 1. Primary Files to Use
- `reports/SevaGap_Backend_Frontend_Handoff_Bundle.json` — Single structured JSON containing 6-taluka summary/index, 955 village records, 4-facility healthcare road proximity, road category lengths, and scope notes.
- `data/processed/Nandurbar_Six_Taluka_Relative_Gap_Index.csv` — Ranked 6-taluka table with min-max normalized scores (`mean_measured_gap_index_0_to_1`) and education/sanitation fields.
- `data/processed/Nandurbar_Village_Education_Summary.csv` — All 955 villages with `villagecode`, `taluka_name`, `matched_school_count`, and `has_matched_school_record`.
- `data/processed/Nandurbar_Healthcare_Road_Proximity.csv` — Road distance metrics for the 4 mapped healthcare facilities.
- `data/processed/Nandurbar_Road_Length_Summary_By_Category.csv` — District-level road lengths across highway categories.
- `reports/SevaGap_Backend_Frontend_Schema_Dictionary.csv` — Column names, data types, null counts, and sample values across core tables.

## 2. Important Data Caveats (Surface in API / UI Notes)
- **Matched school count = 0:** Means no school record in `Nandurbar_Education_Cleaned.csv` matched that `villagecode` (202 urban school records lack a `villagecode`). It does not independently prove absence of a school or nearby access.
- **Sanitation numbers:** Reflect reported administrative coverage at block/taluka level, not verified daily household toilet usage.
- **Healthcare coordinates:** Only 4 of 16 validated healthcare records have valid coordinates; road-proximity metrics apply strictly to those 4 facilities.
- **Drinking water:** Currently available at district level (3,009 habitations; 361,645 households), without taluka or village breakdown.
- **Road geometries & boundaries:** 7,434 OSM road lines (2,501.46 km) are not split by taluka because official administrative boundary polygons and village coordinates are not yet available.
- **Relative Gap Index:** Min-max normalized strictly within the 6 Nandurbar talukas across 4 measured school/village-match indicators (`0` = lowest in set, `1` = highest in set).