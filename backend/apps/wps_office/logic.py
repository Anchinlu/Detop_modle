import os
import subprocess
import shutil
import glob
import time

# Tự động lấy đường dẫn ảnh trong thư mục templates của App này
TEMPLATE_DIR = os.path.join(os.path.dirname(__file__), "templates")

def _first_existing_path(paths):
    for p in paths:
        if p and os.path.exists(p): return p
    return None

def smart_click(image_name, timeout=10):
    """
    Hàm thị giác thông minh: Đợi ảnh xuất hiện trong 'timeout' giây.
    Nếu thấy thì click ngay và trả về True.
    """
    try:
        import pyautogui  # type: ignore
    except: return False

    image_path = os.path.join(TEMPLATE_DIR, image_name)
    if not os.path.exists(image_path):
        print(f"[Lỗi]: Không thấy ảnh {image_path}")
        return False

    start_time = time.time()
    print(f"[Yuki]: Đang tìm {image_name}...")

    while time.time() - start_time < timeout:
        try:
            # 1. Thêm grayscale=True để bỏ qua màu sắc, chỉ quét hình khối
            # 2. Confidence 0.7 để linh hoạt hơn nếu giao diện thay đổi nhẹ
            loc = pyautogui.locateCenterOnScreen(image_path, confidence=0.7, grayscale=True)
            
            if loc:
                # Click xong là di chuyển chuột ra chỗ khác ngay (Góc 0,0)
                pyautogui.click(loc.x, loc.y)
                pyautogui.moveTo(10, 10) 
                print(f"[Yuki]: Đã bấm {image_name}")
                return True
        except:
            pass
        
        # Nghỉ một chút giữa các lần quét để không làm nóng CPU máy HP của sếp
        time.sleep(0.5) 

    print(f"[Lỗi]: Không thấy {image_name}. Sếp kiểm tra xem WPS có bị cửa sổ nào đè lên không?")
    return False

def open_wps_only():
    """Hàm chỉ mở ứng dụng WPS Office thông thường"""
    user_profile = os.environ.get('USERPROFILE', '')
    
    # Danh sách các nơi WPS thường "trốn"
    wps_candidate_dirs = [
        os.path.join(user_profile, 'AppData', 'Local', 'Kingsoft', 'WPS Office'),
        r"C:\Program Files\Kingsoft\WPS Office",
        r"C:\Program Files (x86)\Kingsoft\WPS Office",
    ]

    wps_dir = _first_existing_path(wps_candidate_dirs)
    
    # Nếu tìm thấy đường dẫn cài đặt, tìm file exe để chạy
    if wps_dir:
        # Tìm file khởi động kso hoặc wps.exe
        exes = [
            os.path.join(wps_dir, "ksolaunch.exe"),
            os.path.join(wps_dir, "office6", "wps.exe")
        ]
        exe_to_run = _first_existing_path(exes)
        if exe_to_run:
            subprocess.Popen([exe_to_run], shell=False)
            return "Yuki đã mở WPS Office cho Sếp rồi nhé."

    # Phương án dự phòng (Fallback) nếu không tìm thấy đường dẫn cụ thể
    subprocess.Popen("start wps", shell=True)
    return "Đang khởi chạy WPS Office."

def open_blank_doc():
    open_wps_only()
    
    # Đợi app mở hẳn rồi ép nó lên phía trước (Click đại vào một vị trí an toàn)
    time.sleep(3)
    
    # Bước này quan trọng: Đảm bảo app đang ở trạng thái nhìn thấy được
    # Sếp có thể chụp thêm 1 cái ảnh nhỏ xíu của logo WPS ở góc để Yuki click "Active" nó
    
    if smart_click("btn_new.png", timeout=20): # Tăng timeout lên 20s cho chắc
        if smart_click("btn_writer.png", timeout=7):
            if smart_click("btn_blank.png", timeout=7):
                return "Xong rồi sếp ơi, trang trắng đã mở!"
    
    return "Yuki không tìm thấy nút. Sếp xem có cửa sổ nào đang đè lên WPS không?"
