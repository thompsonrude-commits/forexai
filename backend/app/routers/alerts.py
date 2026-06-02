from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from pydantic import BaseModel
from typing import Optional
from app.database import get_db
from app import models, auth

router = APIRouter(prefix="/api/alerts", tags=["alerts"])

class CreateAlertRequest(BaseModel):
    symbol: str
    alert_type: str  # price_above | price_below | signal_buy | signal_sell
    threshold: Optional[float] = None

@router.get("/")
async def get_alerts(db: AsyncSession = Depends(get_db)):
    # Return empty alerts when no auth
    return {"alerts": []}

@router.post("/")
async def create_alert(req: CreateAlertRequest, db: AsyncSession = Depends(get_db)):
    valid_types = ["price_above", "price_below", "signal_buy", "signal_sell"]
    if req.alert_type not in valid_types:
        raise HTTPException(status_code=400, detail=f"alert_type must be one of {valid_types}")
    # No-op when no auth
    return {"message": "Alert created (no persistence without auth)", "id": 0}

@router.delete("/{alert_id}")
async def delete_alert(alert_id: int, db: AsyncSession = Depends(get_db)):
    # No-op when no auth
    return {"message": "Alert deleted (no persistence without auth)"}
