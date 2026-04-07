# backend/Api/logs.py
import os
from fastapi import APIRouter, Request

router = APIRouter(prefix="/api")
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

@router.post("/log")
async def save_frontend_log(request: Request):
    """Nhận log từ Frontend và ghi vào file"""
    try:
        data = await request.json()
        log_line = f"[{data.get('time', 'no-time')}] [{data.get('level', 'no-level')}] {data.get('message', 'no-message')}\n"
        
        log_path = os.path.join(BASE_DIR, "yuki_logs.txt")
        with open(log_path, "a", encoding="utf-8") as f:
            f.write(log_line)
        return {"status": "ok"}
    except Exception:
        return {"status": "error"}