```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.dashboard import router as dashboard_router
from app.routes.education import router as education_router
from app.routes.healthcare import router as healthcare_router
from app.routes.water import router as water_router
from app.routes.sanitation import router as sanitation_router
from app.routes.transportation import router as transportation_router


app = FastAPI(
    title="SevaGap API",
    description=(
        "Backend API for public service accessibility "
        "analysis in Nandurbar district."
    ),
    version="1.0.0"
)


# ------------------------------------------------
# CORS Configuration
# ------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
        "https://sevagap-nandurbar-1.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ------------------------------------------------
# Home
# ------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to SevaGap API",
        "project": "SevaGap - Nandurbar District",
        "status": "Running successfully"
    }


# ------------------------------------------------
# Health Check
# ------------------------------------------------

@app.get("/health")
def health_check():
    return {"status": "healthy"}


# ------------------------------------------------
# Dashboard Router
# ------------------------------------------------

app.include_router(
    dashboard_router,
    prefix="/api/dashboard",
    tags=["Dashboard"]
)


# ------------------------------------------------
# Education Router
# ------------------------------------------------

app.include_router(
    education_router,
    prefix="/api/education",
    tags=["Education"]
)


# ------------------------------------------------
# Healthcare Router
# ------------------------------------------------

app.include_router(
    healthcare_router,
    prefix="/api/healthcare",
    tags=["Healthcare"]
)


# ------------------------------------------------
# Drinking Water Router
# ------------------------------------------------

app.include_router(
    water_router,
    prefix="/api/water",
    tags=["Drinking Water"]
)


# ------------------------------------------------
# Sanitation Router
# ------------------------------------------------

app.include_router(
    sanitation_router,
    prefix="/api/sanitation",
    tags=["Sanitation"]
)


# ------------------------------------------------
# Transportation Router
# ------------------------------------------------

app.include_router(
    transportation_router,
    prefix="/api/transportation",
    tags=["Transportation"]
)
```
