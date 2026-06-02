from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from pydantic import BaseModel
from app.database import get_db
from app import models, auth

router = APIRouter(prefix="/api/watchlist", tags=["watchlist"])

class AddSymbolRequest(BaseModel):
    symbol: str

@router.get("/")
async def get_watchlist(db: AsyncSession = Depends(get_db)):
    # Return empty watchlist when no auth
    return {"watchlist": []}

@router.post("/")
async def add_to_watchlist(req: AddSymbolRequest, db: AsyncSession = Depends(get_db)):
    # No-op when no auth
    return {"message": "Added (no persistence without auth)", "symbol": req.symbol.upper()}

@router.delete("/{symbol:path}")
async def remove_from_watchlist(symbol: str, db: AsyncSession = Depends(get_db)):
    # No-op when no auth
    return {"message": "Removed (no persistence without auth)", "symbol": symbol.upper()}
