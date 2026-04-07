import subprocess

def open_chrome():
    # Lệnh mở Chrome mặc định trên Windows
    subprocess.Popen("start chrome", shell=True)
    return "Đã mở trình duyệt Chrome cho sếp."