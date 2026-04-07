import os
import subprocess

def open_app():
    path = r"C:\Users\lctan\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Ứng dụng Chrome\YouTube.lnk"
    
    if os.path.exists(path):
        os.startfile(path)
        return "Yuki đã bật ứng dụng YouTube."
    else:
        
        return f"Yuki không tìm thấy file tại: {path}. Sếp kiểm tra lại đường dẫn nhé!"