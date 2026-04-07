# backend/core.py
import os
import json
import random
import threading
import time
import re
import unicodedata
import pygame
import importlib
import sys
import speech_recognition as sr
from gtts import gTTS

# --- 1. KHỞI TẠO ĐƯỜNG DẪN & TRẠNG THÁI ---
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
BRAIN_DIR = os.path.join(BASE_DIR, "brain")
APPS_DIR = os.path.join(BASE_DIR, "apps")

ai_status = {
    "text": "Yuki đang chờ...", 
    "state": "idle", 
    "expression": "happy", 
    "look": "straight"
}

is_silent_mode = False 
ALL_APP_COMMANDS = []
DYNAMIC_ACTION_MAP = {}
APPS_LOCK = threading.Lock()

# Nạp dữ liệu tri thức
with open(os.path.join(BRAIN_DIR, "smalltalk.json"), "r", encoding="utf-8") as f:
    smalltalk_data = json.load(f)

with open(os.path.join(BRAIN_DIR, "responses.json"), "r", encoding="utf-8") as f:
    responses_data = json.load(f)

# --- 2. CÁC HÀM TIỆN ÍCH ---
def _normalize_text(text: str) -> str:
    text = text.lower().strip()
    text = unicodedata.normalize("NFD", text)
    text = "".join(ch for ch in text if unicodedata.category(ch) != "Mn")
    text = re.sub(r"\s+", " ", text)
    return text

# --- 3. QUẢN LÝ APP (PLUG & PLAY) ---
def load_yuki_apps():
    global ALL_APP_COMMANDS, DYNAMIC_ACTION_MAP
    with APPS_LOCK:
        ALL_APP_COMMANDS = []
        DYNAMIC_ACTION_MAP = {}
        importlib.invalidate_caches()

        if not os.path.exists(APPS_DIR):
            os.makedirs(APPS_DIR)
            return

        for app_name in os.listdir(APPS_DIR):
            if app_name == "__pycache__": continue
            app_path = os.path.join(APPS_DIR, app_name)
            
            if os.path.isdir(app_path):
                # Nạp config.json
                config_file = os.path.join(app_path, "config.json")
                if os.path.exists(config_file):
                    with open(config_file, "r", encoding="utf-8") as f:
                        config_data = json.load(f)
                        if "commands" in config_data:
                            for cmd in config_data["commands"]:
                                cmd["_action_words_norm"] = [_normalize_text(w) for w in cmd.get("action_words", [])]
                                cmd["_target_words_norm"] = [_normalize_text(w) for w in cmd.get("target_words", [])]
                                ALL_APP_COMMANDS.append(cmd)

                # Nạp logic.py
                logic_file = os.path.join(app_path, "logic.py")
                if os.path.exists(logic_file):
                    try:
                        module_path = f"apps.{app_name}.logic"
                        module = importlib.import_module(module_path)
                        importlib.reload(module)
                        for cmd in config_data.get("commands", []):
                            func_name = cmd.get("function")
                            intent_name = cmd.get("intent")
                            if func_name and hasattr(module, func_name):
                                DYNAMIC_ACTION_MAP[intent_name] = getattr(module, func_name)
                    except Exception as e:
                        print(f"[Lỗi nạp App {app_name}]: {e}")

# --- 4. HÀNH ĐỘNG NÓI & NGHE ---
def yuki_speak(text, expression="happy", force_sound=False):
    global ai_status
    ai_status["state"] = "speaking"
    ai_status["text"] = text  # <-- Đây là nội dung quan trọng nhất
    ai_status["expression"] = expression
    
    if not is_silent_mode or force_sound:
        try:
            if not pygame.mixer.get_init(): pygame.mixer.init()
            tts = gTTS(text=text, lang='vi')
            tts.save("yuki_voice.mp3")
            pygame.mixer.music.load("yuki_voice.mp3")
            pygame.mixer.music.play()
            while pygame.mixer.music.get_busy(): pygame.time.Clock().tick(10)
            pygame.mixer.music.unload()
        except: pass
    
    # SAU KHI NÓI XONG: Chỉ đổi trạng thái, KHÔNG đổi text để bong bóng còn hiển thị
    ai_status["state"] = "listening"

def yuki_listening_loop():
    recognizer = sr.Recognizer()
    with sr.Microphone() as source:
        recognizer.adjust_for_ambient_noise(source, duration=1)
        while True:
            # Chỉ nghe khi KHÔNG ở chế độ im lặng
            if not is_silent_mode:
                try:
                    audio = recognizer.listen(source, timeout=5, phrase_time_limit=5)
                    text = recognizer.recognize_google(audio, language="vi-VN")
                    process_command(text)
                except: pass
            else:
                time.sleep(1) # Nghỉ ngơi khi đang Silent Mode

# --- 5. BỘ NÃO PHÂN TÍCH ---
def process_command(user_text):
    raw_text = user_text
    user_text = _normalize_text(user_text)
    print(f"[Yuki nhận]: {raw_text}")
    
    with APPS_LOCK:
        commands = list(ALL_APP_COMMANDS)
        action_map = dict(DYNAMIC_ACTION_MAP)

    for item in commands:
        action_words = item.get("_action_words_norm", [])
        target_words = item.get("_target_words_norm", [])
        if any(act in user_text for act in action_words) and any(tgt in user_text for tgt in target_words):
            intent_name = item["intent"]
            ai_status["expression"] = item.get("expression", "happy")
            ai_status["look"] = item.get("look", "straight")
            
            replies = responses_data.get(intent_name, ["Vâng sếp."])
            
            if intent_name in action_map:
                # 1. Thực hiện hành động (mở WPS, etc.)
                result = action_map[intent_name]()
                
                # 2. Phải có phản hồi bằng lời nói/văn bản
                if result: 
                    yuki_speak(result) # Nói kết quả trả về từ app
                else:
                    # Nếu app không trả về chữ, thì lấy câu trả lời ngẫu nhiên trong responses.json
                    yuki_speak(random.choice(replies)) 
            else:
                yuki_speak(random.choice(replies))
            return

    for item in smalltalk_data["smalltalk"]:
        keywords = [_normalize_text(k) for k in item.get("keywords", [])]
        if any(key in user_text for key in keywords):
            intent_name = item["intent"]
            replies = responses_data.get(intent_name, ["Dạ."])
            yuki_speak(random.choice(replies), item.get("expression", "happy"))
            return

    unknown_replies = responses_data.get("unknown", ["Dạ sếp, Yuki chưa hiểu ạ."])
    yuki_speak(random.choice(unknown_replies), "sad")