import os
import subprocess
import datetime

def get_time():
    days = ["Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy", "Chủ nhật"]
    now = datetime.datetime.now()
    day_name = days[now.weekday()]
    return f"dạ thưa sếp Hôm nay là {day_name}, ngày {now.day} tháng {now.month}."

def open_vscode():
    subprocess.Popen("code", shell=True)
    return "em Đã mở VS Code rồi sếp ạ ."

def open_explorer():
    subprocess.Popen("explorer =", shell=True)
    return "em Đã mở This PC rồi sếp ạ."