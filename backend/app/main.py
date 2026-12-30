from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Router imports
from app.routes.areas import router as areas_router
from app.routes.auth import router as auth_router
from app.routes.complaints import router as complaints_router
from app.routes.predictions import router as predictions_router
from app.routes.ai_chatbot import router as ai_chatbot_router
from app.routes.notifications import router as notifications_router
from app.routes.route_optimization import router as route_optimization_router
from app.routes.ai_reports import router as ai_reports_router


app = FastAPI(
    title="WasteWise AI API",
    description="Smart Waste Collection Prediction System",
    version="1.0.0"
)


# =====================================
# CORS CONFIGURATION
# =====================================

ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "https://wastewise-ai-frontend-ul19.onrender.com",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
    max_age=600,
)


# =====================================
# REGISTER API ROUTERS
# =====================================

app.include_router(auth_router)
app.include_router(complaints_router)
app.include_router(areas_router)
app.include_router(predictions_router)
app.include_router(ai_chatbot_router)
app.include_router(notifications_router)
app.include_router(route_optimization_router)
app.include_router(ai_reports_router)


# =====================================
# HOME ROUTE
# =====================================

@app.get("/")
def home():
    return {
        "message": "Welcome to WasteWise AI Backend!",
        "status": "Running Successfully"
    }


# =====================================
# DASHBOARD ROUTE
# =====================================

@app.get("/api/dashboard")
def dashboard():
    return {
        "total_waste": 12450,
        "active_areas": 24,
        "pending_complaints": 18,
        "active_collections": 12
    }


# =====================================
# HEALTH CHECK
# =====================================

@app.get("/api/health")
def health():
    return {
        "status": "healthy"
    }