# backend/Api/__init__.py
from fastapi import FastAPI
from .status_api import router as status_router
from .chat import router as chat_router
from .logs import router as logs_router

def include_api_routes(app: FastAPI):
    # Đăng ký tất cả các router vào ứng dụng chính
    app.include_router(status_router)
    app.include_router(chat_router)
    app.include_router(logs_router)