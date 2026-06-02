from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    ALPHA_VANTAGE_API_KEY: str = "demo"
    SECRET_KEY: str = "changeme-use-a-real-secret-in-production"
    DATABASE_URL: str = "sqlite+aiosqlite:///./forex.db"
    ENVIRONMENT: str = "development"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    class Config:
        env_file = ".env"

settings = Settings()
