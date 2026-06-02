from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.database import init_db
from app.routers import auth, forex, watchlist, alerts

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield

app = FastAPI(
    title="Forex Forecast API",
    description="Real-time forex analysis, technical indicators, and AI-powered price forecasting",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "https://*.vercel.app",
        "https://*.onrender.com",
        # Add your custom domain here if you have one
    ],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(forex.router)
app.include_router(watchlist.router)
app.include_router(alerts.router)

@app.get("/")
async def root():
    return {"message": "Forex Forecast API is running", "docs": "/docs"}

@app.get("/health")
async def health():
    return {"status": "ok"}
