import os
import json
import re

from fastapi import APIRouter, Request
from fastapi.responses import FileResponse
from pydantic import BaseModel


router = APIRouter()


class AppRequest(BaseModel):
    app_id: str
    display_name: str
    action_words: list[str]
    target_words: list[str]
    app_type: str
    url_or_path: str


def _sanitize_app_id(app_id: str) -> str:
    cleaned = (app_id or "").strip().lower()
    cleaned = re.sub(r"\s+", "_", cleaned)
    cleaned = re.sub(r"[^a-z0-9_]", "_", cleaned)
    cleaned = re.sub(r"_+", "_", cleaned).strip("_")
    if not cleaned:
        raise ValueError("app_id rỗng")
    if cleaned[0].isdigit():
        cleaned = f"app_{cleaned}"
    if not re.match(r"^[a-z_][a-z0-9_]*$", cleaned):
        raise ValueError("app_id không hợp lệ (chỉ dùng a-z, 0-9, _)")
    return cleaned


@router.get("/api/status")
async def get_status(request: Request):
    # Trạng thái toàn cục được main.py gắn vào app.state.ai_status
    return request.app.state.ai_status


@router.get("/settings")
async def get_settings_page(request: Request):
    frontend_dir = request.app.state.frontend_dir
    return FileResponse(os.path.join(frontend_dir, "settings.html"))


@router.get("/api/apps")
async def list_apps(request: Request):
    apps_dir = request.app.state.apps_dir
    if not os.path.exists(apps_dir):
        return []
    return [
        d
        for d in os.listdir(apps_dir)
        if os.path.isdir(os.path.join(apps_dir, d)) and d != "__pycache__"
    ]


# Backward-compat: endpoint cũ frontend có thể đang gọi
@router.get("/api/list-apps")
async def list_apps_compat(request: Request):
    return await list_apps(request)


@router.post("/api/create-app")
async def create_new_app(req: AppRequest, request: Request):
    app_id = _sanitize_app_id(req.app_id)

    apps_dir = request.app.state.apps_dir
    app_dir = os.path.abspath(os.path.join(apps_dir, app_id))
    apps_root_abs = os.path.abspath(apps_dir)
    if not app_dir.startswith(apps_root_abs + os.sep):
        return {"message": "app_id không hợp lệ (path traversal)."}

    try:
        os.makedirs(os.path.join(app_dir, "templates"), exist_ok=True)

        init_file = os.path.join(app_dir, "__init__.py")
        if not os.path.exists(init_file):
            with open(init_file, "w", encoding="utf-8") as f:
                f.write("")

        config = {
            "commands": [
                {
                    "intent": f"open_{app_id}",
                    "action_words": [
                        str(w).strip()
                        for w in (req.action_words or [])
                        if str(w).strip()
                    ],
                    "target_words": [
                        str(w).strip()
                        for w in (req.target_words or [])
                        if str(w).strip()
                    ],
                    "expression": "happy",
                    "function": "open_app",
                }
            ]
        }
        with open(os.path.join(app_dir, "config.json"), "w", encoding="utf-8") as f:
            json.dump(config, f, indent=2, ensure_ascii=False)

        display_name = (req.display_name or app_id).strip()
        raw_url_or_path = (req.url_or_path or "").strip().replace('"', "")

        if (req.app_type or "").strip().lower() == "web":
            code = (
                "import webbrowser\n\n"
                "def open_app():\n"
                f"    webbrowser.open({json.dumps(raw_url_or_path)})\n"
                f"    return {json.dumps(f'Đã mở {display_name} cho bạn.')}\n"
            )
        else:
            code = (
                "import os\n\n"
                "import subprocess\n\n"
                "def open_app():\n"
                f"    path = {json.dumps(raw_url_or_path)}\n"
                "    path = (path or '').strip().replace('\"', '')\n"
                "    path = os.path.expandvars(path)\n"
                "    if path and os.path.exists(path):\n"
                "        os.startfile(path)\n"
                f"        return {json.dumps(f'Yuki đã bật {display_name} rồi nhé.')}\n"
                "    if not path:\n"
                f"        subprocess.Popen('start \"\" \"{app_id}\"', shell=True)\n"
                f"        return {json.dumps(f'Đang tìm và khởi chạy {display_name}.')}\n"
                f"    return {json.dumps('Yuki không tìm thấy file ứng dụng, sếp kiểm tra lại đường dẫn trong apps nhé.')}\n"
            )

        with open(os.path.join(app_dir, "logic.py"), "w", encoding="utf-8") as f:
            f.write(code)

        # Hot-reload apps ngay
        request.app.state.load_yuki_apps()

        return {"message": f"Dạy xong! Yuki đã biết cách mở {display_name}", "app_id": app_id}
    except Exception as e:
        return {"message": f"Lỗi rồi sếp ơi: {str(e)}"}
