# 🏡 SevaGap – Nandurbar District Development Gap Analysis Platform

A **data-driven analytics and decision-support platform** designed to analyze public infrastructure and essential service gaps across Nandurbar district, Maharashtra. SevaGap combines government datasets, data analytics, geospatial analysis, machine learning, and backend development to provide insights into education, healthcare, drinking water, sanitation, and transportation.

The project covers all **6 talukas and 955 villages** of Nandurbar district.

---

## 🚀 Key Highlights

- 📊 End-to-end data analytics pipeline, from data collection to insights
- 🏫 School infrastructure and education gap analysis
- 🏥 Healthcare facility distribution and location analysis
- 💧 Drinking water coverage analysis
- 🚻 Household sanitation coverage analysis
- 🛣️ Transportation and road-network analysis
- 🧠 K-Means clustering for school infrastructure analysis
- 📍 Village-level and taluka-level data analysis
- 🌐 FastAPI backend with REST API endpoints
- 🤝 Collaborative frontend development

---

## 📄 Business Problem

Information about public infrastructure and essential services is often distributed across different government datasets and sources.

This creates challenges in understanding the availability and distribution of services at the village level.

Some major challenges include:

- Difficulty combining datasets from multiple sources.
- Limited visibility into village-level infrastructure conditions.
- Uneven distribution of education and healthcare facilities.
- Challenges in analyzing drinking water and sanitation coverage.
- Difficulty understanding road connectivity and transportation infrastructure.
- Lack of an integrated platform for exploring multiple development indicators.

SevaGap addresses these challenges by collecting, processing, analyzing, and integrating relevant datasets into a centralized platform.

---

## 🎯 Project Objectives

The main objective is to develop a data-driven platform that helps explore infrastructure conditions and development indicators across Nandurbar district.

The project focuses on:

- Analyzing school infrastructure and educational facilities.
- Understanding healthcare facility distribution and location information.
- Measuring household drinking water coverage.
- Analyzing sanitation and household toilet coverage.
- Studying road connectivity and transportation infrastructure.
- Identifying infrastructure patterns through machine learning.
- Providing structured information through backend APIs.

---

## 🔍 Data Analytics Workflow

### 1️⃣ Data Collection

Collected and inspected datasets from government and publicly available sources.

Major data sources include:

- UDISE+ school-level datasets.
- Local Government Directory (LGD) village information.
- Healthcare facility directory.
- Drinking water coverage datasets.
- Sanitation and household toilet coverage reports.
- OpenStreetMap road-network data.

### 2️⃣ Data Cleaning & Preparation

Prepared raw datasets for analysis through:

- Dataset inspection and data quality checks.
- Handling missing and inconsistent values.
- Standardizing column names and data formats.
- Removing duplicate and irrelevant records where appropriate.
- Filtering datasets for Nandurbar district.
- Mapping villages and talukas using administrative codes.
- Healthcare location validation and classification.
- Matching school records with village information.
- Preparing cleaned datasets for analysis and backend integration.

### 3️⃣ Exploratory Data Analysis (EDA)

Performed analysis across different public infrastructure indicators.

**Education**
- School distribution across talukas.
- Availability of school infrastructure.
- Village-wise education information.
- Identification of infrastructure gaps.

**Healthcare**
- Healthcare facility distribution.
- Availability of geographical coordinates.
- Location classification and verification.
- Road-proximity analysis.

**Drinking Water**
- Total habitations and household coverage.
- Household Functional Tap Connection (FHTC) analysis.
- District-level water coverage indicators.

**Sanitation**
- Phase I and Phase II household toilet coverage.
- Taluka-wise sanitation statistics.
- Household coverage analysis.

**Transportation**
- Road-network distribution.
- Road categories and surface types.
- Total road-network length.
- Geospatial road-network analysis.

### 4️⃣ Geospatial Analysis

Used geographical and administrative information to understand the spatial distribution of public infrastructure.

Key activities:

- Village-level location mapping.
- Healthcare facility coordinate analysis.
- Road-network analysis using OpenStreetMap.
- Healthcare facility proximity to nearby roads.
- Healthcare location verification and classification.
- Village-to-school data matching.

### 5️⃣ Machine Learning – K-Means Clustering

Implemented an unsupervised machine learning approach to identify patterns in school infrastructure.

**Features used:**

- Road availability.
- Ramp availability.
- Library availability.
- Playground availability.
- Internet availability.
- Electricity availability.

**Model Configuration:**

- Algorithm: K-Means Clustering.
- Number of clusters: 3.
- Evaluation: Silhouette Score.
- Stability evaluation: Adjusted Rand Index (ARI).

**Model Evaluation Results:**

| Metric | Result |
|---|---:|
| Number of Clusters | 3 |
| Silhouette Score | 0.3196 |
| ARI Stability | 0.9426 |

The clustering analysis groups schools based on infrastructure characteristics and helps identify different infrastructure conditions.

### 6️⃣ Backend Development

Developed the backend independently using **Python and FastAPI**.

The backend integrates processed datasets and analytical results through REST API endpoints.

**Major backend modules:**

- Education summary and taluka-wise statistics.
- Village-level education information.
- School infrastructure gap analysis.
- Machine learning cluster information.
- Healthcare facility information.
- Healthcare road-proximity analysis.
- Drinking water coverage and distribution.
- Sanitation coverage analysis.
- Transportation road categories and surface distribution.
- Road-network GeoJSON data.

API documentation and endpoint testing were performed using FastAPI Swagger UI.

---

## 🌐 Web Application

SevaGap provides a centralized interface for exploring development indicators across Nandurbar district.

**Major Modules:**

| Module | Functionality |
|---|---|
| 🏫 Education | School infrastructure and education gaps |
| 🏥 Healthcare | Healthcare facilities and location analysis |
| 💧 Drinking Water | Household water coverage |
| 🚻 Sanitation | Household toilet coverage |
| 🛣️ Transportation | Road-network and connectivity analysis |

The frontend was developed collaboratively by the project team, while I independently handled data collection, data cleaning, data analytics, geospatial analysis, machine learning, and backend development.

---

## 📸 Application Screenshots

### 1. Main Dashboard

![SevaGap Main Dashboard](images/dashboard.png)

### 2. Education Analytics

![Education Analytics](images/education.png)

### 3. Healthcare Analysis

![Healthcare Analysis](images/healthcare.png)

### 4. Drinking Water Analysis

![Drinking Water Analysis](images/water.png)

### 5. Sanitation Analysis

![Sanitation Analysis](images/sanitation.png)

### 6. Transportation Analysis

![Transportation Analysis](images/transportation.png)

### 7. Backend – FastAPI Swagger Documentation

![FastAPI Backend Documentation](images/backend-api.png)

---

## 🛠️ Tech Stack

**Programming & Data Analytics**
- Python
- Pandas
- NumPy
- Matplotlib
- Seaborn
- Jupyter Notebook

**Machine Learning**
- Scikit-learn
- K-Means Clustering

**Backend Development**
- FastAPI
- Uvicorn
- REST APIs

**Geospatial Analysis**
- OpenStreetMap
- Geographic coordinates
- Road-network data

**Frontend**
- React
- JavaScript
- HTML
- CSS

**Development Tools**
- Git
- GitHub
- VS Code
- Swagger UI

---

## 📊 Project Scope & Dataset Overview

| Indicator | Coverage |
|---|---:|
| District | Nandurbar, Maharashtra |
| Talukas | 6 |
| Villages | 955 |
| Schools | 2,099 |
| Healthcare Facilities | 16 |
| Road-Network Segments | 7,434 |
| Total Road-Network Length | 2,501.46 km |

---

## 📂 Project Structure

```text
SevaGap_Nandurbar/
│
├── backend/
│   └── app/
│       ├── data/
│       ├── routes/
│       └── main.py
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── data/
│   ├── raw/
│   └── processed/
│
├── notebooks/
│
├── reports/
│
├── visualizations/
│
├── documentation/
│
├── images/
│   ├── dashboard.png
│   ├── education.png
│   ├── healthcare.png
│   ├── water.png
│   ├── sanitation.png
│   ├── transportation.png
│   └── backend-api.png
│
├── .gitignore
└── README.md
```

---

## 👨‍💻 My Contribution

**Suraj Lashkare – Data Analytics, Machine Learning & Backend Development**

I independently handled the complete data and backend development workflow, starting from data collection and continuing through data preparation, analysis, machine learning, and API development.

**My individual responsibilities:**

- Collected and inspected datasets from multiple government and public sources.
- Cleaned, transformed, and prepared datasets for analysis.
- Performed exploratory data analysis across all project modules.
- Conducted village-level and taluka-level data analysis.
- Performed geospatial analysis and healthcare location validation.
- Implemented K-Means clustering for school infrastructure analysis.
- Evaluated the clustering model using Silhouette Score and ARI.
- Developed the FastAPI backend and REST API endpoints.
- Integrated processed datasets and analytical results into the backend.
- Tested backend functionality and API responses.

**Team Contribution:**

The frontend development was carried out by the other project team members.

**Project Team:**

- Suraj Lashkare
- Govind Rathod
- Saurav Verma
- Lalit Kumawat

---

## 🎯 Project Outcome

SevaGap brings multiple public-service datasets together into one integrated platform to explore infrastructure conditions and development indicators across Nandurbar district.

The project demonstrates practical implementation of:

- End-to-end data analytics.
- Real-world data collection and cleaning.
- Data integration and exploratory analysis.
- Geospatial analysis.
- Unsupervised machine learning.
- Python backend development.
- REST API development.
- Collaborative software development.

---

## 👨‍💻 Author

**Suraj Lashkare**

Aspiring Data Analyst | Python | SQL | Power BI | Machine Learning

🔗 LinkedIn: [Suraj Lashkare](https://www.linkedin.com/in/suraj-lashkare-2605a52aa/)

🔗 GitHub: [SurajLashkare](https://github.com/SurajLashkare)

🔗 Project Repository: [SevaGap_Nandurbar](https://github.com/SurajLashkare/SevaGap_Nandurbar)