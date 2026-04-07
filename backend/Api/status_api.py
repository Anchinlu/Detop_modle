# backend/Api/status_api.py
from fastapi import APIRouter
from core import ai_status

router = APIRouter()

@router.get("/api/status")
async def get_status():
    return ai_status