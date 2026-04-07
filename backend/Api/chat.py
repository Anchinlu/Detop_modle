# backend/Api/chat.py
from fastapi import APIRouter, Request
import core  # Import core để tác động vào is_silent_mode và process_command

router = APIRouter(prefix="/api")

@router.post("/chat")
async def chat_command(request: Request):
    """Tiếp nhận lệnh bằng văn bản từ Frontend"""
    data = await request.json()
    message = data.get("message", "")
    
    if message:
        # Thực hiện lệnh (Hàm này trong core.py sẽ tự biết check is_silent_mode)
        core.process_command(message)
        return {"status": "ok", "received": message}
    
    return {"status": "error", "message": "No message received"}

@router.post("/toggle_mic")
async def toggle_mic(request: Request):
    """Chuyển đổi giữa chế độ Nghe (Mic) và Im lặng (Chat)"""
    data = await request.json()
    is_active = data.get("active", True)
    
    # Cập nhật cờ chế độ im lặng trong core
    core.is_silent_mode = not is_active
    
    status_msg = "Mic ON" if is_active else "Silent Mode ON"
    print(f"[Yuki System]: {status_msg}")
    
    return {"status": "ok", "silent_mode": core.is_silent_mode}