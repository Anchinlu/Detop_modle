# main.py
import os
import sys
import threading
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

# Import từ các module chúng ta vừa tách
import core
from Api import include_api_routes

app = FastAPI()

# --- 1. CẤU HÌNH HỆ THỐNG ---
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.abspath(os.path.join(BASE_DIR, "..", "frontend"))

app.add_middleware(
    CORSMiddleware, 
    allow_origins=["*"], 
    allow_credentials=True, 
    allow_methods=["*"], 
    allow_headers=["*"]
)

# Thêm đường dẫn vào sys.path để import các app động
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

# --- 2. KẾT NỐI API & FRONTEND ---
# Đăng ký tất cả các Router từ thư mục Api/
include_api_routes(app)

# Mount thư mục frontend để truy cập HTML/CSS/JS
app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")

# --- 3. KHỞI CHẠY HỆ THỐNG LÕI ---
@app.on_event("startup")
async def startup_event():
    print("[Yuki System]: Đang khởi động bộ não...")
    # Nạp các App kỹ năng (WPS, v.v.)
    core.load_yuki_apps()
    
    # Khởi chạy vòng lặp lắng nghe (Mic)
    threading.Thread(target=core.yuki_listening_loop, daemon=True).start()
    print("[Yuki System]: Hệ thống đã sẵn sàng phục vụ sếp!")

# Chạy trang chủ mặc định (Tùy chọn)
@app.get("/")
async def read_index():
    from fastapi.responses import FileResponse
    return FileResponse(os.path.join(FRONTEND_DIR, "index.html"))