const { ipcRenderer, shell } = require('electron');

const micBtn = document.getElementById('micBtn');
const menuBtn = document.getElementById('menu-btn');
const dropdown = document.getElementById('dropdown-menu');
const openSettings = document.getElementById('open-settings');
const backBtn = document.getElementById('back-btn');
const toolbarContainer = document.querySelector('.toolbar-container');

let isDragging = false;
let offsetX = 0;
let offsetY = 0;

const dragHandle = document.querySelector('.toolbar');

if (toolbarContainer) {
    // Tắt "xuyên thấu" khi chuột vào toolbar để có thể click các nút
    toolbarContainer.addEventListener('mouseenter', () => {
        ipcRenderer.send('set-ignore-mouse-events', false);
        window.electronAPI.send('set-ignore-mouse-events', false);
    });

    // Bật lại "xuyên thấu" khi chuột rời toolbar để dùng được app bên dưới
    toolbarContainer.addEventListener('mouseleave', () => {
        if (isDragging) return;
        // Nếu Menu ba chấm đang mở thì KHÔNG bật xuyên thấu (để sếp còn click menu)
        if (!dropdown || !dropdown.classList.contains('show')) {
            ipcRenderer.send('set-ignore-mouse-events', true, { forward: true });
            window.electronAPI.send('set-ignore-mouse-events', true, { forward: true });
        }
    });
}

if (dragHandle && toolbarContainer) {
    dragHandle.addEventListener('mousedown', (e) => {
        const target = e.target;
        if (target instanceof Element) {
            // Không kéo khi click vào các nút điều khiển
            if (
                target.closest('#menu-btn') ||
                target.closest('#micBtn') ||
                target.closest('#dropdown-menu') ||
                target.closest('.menu-item')
            ) {
                return;
            }
        }

        isDragging = true;
        
        // Tính khoảng cách từ chuột đến mép của toolbar
        const rect = toolbarContainer.getBoundingClientRect();
        offsetX = e.clientX - rect.left;
        offsetY = e.clientY - rect.top;
        
        // Chặn click xuyên thấu khi đang kéo
        ipcRenderer.send('set-ignore-mouse-events', false);
        window.electronAPI.send('set-ignore-mouse-events', false);
        
        dragHandle.style.cursor = 'grabbing';
        e.preventDefault();
        e.stopPropagation();
    });

    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;

        const x = e.clientX - offsetX;
        const y = e.clientY - offsetY;

        // Cập nhật vị trí của toolbar
        toolbarContainer.style.left = `${x}px`;
        toolbarContainer.style.top = `${y}px`;
        toolbarContainer.style.bottom = 'auto';
        toolbarContainer.style.transform = 'none';
    });

    window.addEventListener('mouseup', (e) => {
        if (!isDragging) return;

        isDragging = false;
        dragHandle.style.cursor = 'grab';
        
        // Nếu buông chuột ngoài toolbar và menu đang đóng, bật lại xuyên thấu
        const isMenuOpen = dropdown && dropdown.classList.contains('show');
        const rect = toolbarContainer.getBoundingClientRect();
        const isPointerInside =
            e.clientX >= rect.left && e.clientX <= rect.right &&
            e.clientY >= rect.top && e.clientY <= rect.bottom;

        if (!isMenuOpen && !isPointerInside) {
            ipcRenderer.send('set-ignore-mouse-events', true, { forward: true });
            window.electronAPI.send('set-ignore-mouse-events', true, { forward: true });
        }
    });
}

document.addEventListener('contextmenu', (e) => e.preventDefault());

let lastExpression = "";
let lastLook = ""; // THÊM BIẾN NÀY ĐỂ CHẶN SPAM
let lastStatusText = "";
let isDisconnected = false; // "Cờ" để theo dõi trạng thái kết nối

// Đồng bộ trạng thái và cảm xúc với backend
setInterval(async () => {
    try {
        const response = await fetch('http://localhost:8000/api/status');
        if (!response.ok) throw new Error("Backend trả lỗi"); 
        
        const data = await response.json();

        if (isDisconnected) {
            isDisconnected = false;
            
            if (typeof YukiChat !== 'undefined') {
                // 1. Xóa sạch trạng thái lỗi cũ
                YukiChat.clearError();
                
                // 2. Ép Yuki hiện bong bóng chào sếp (tham số true ở cuối)
                setTimeout(() => {
                    YukiChat.say("Ya đã phục hồi", true);
                }, 300);
            }
            // Reset bộ nhớ để nhận diện được các thay đổi tiếp theo
            lastExpression = ""; 
            lastStatusText = ""; 
        }

        if (data.text && data.text !== lastStatusText) {
            lastStatusText = data.text;
            if (typeof YukiChat !== 'undefined') {
                YukiChat.say(data.text);
            }
        }
        // ... (Giữ nguyên logic Face/Look bên dưới) ...
        if (typeof YukiFace !== 'undefined' && YukiFace.leftEye) {
            // 1. Cảm xúc
            if (data.expression && data.expression !== lastExpression) {
                lastExpression = data.expression;
                YukiFace.setMood(data.expression);
            }
            // 2. Hướng nhìn
            if (data.look && data.look !== lastLook && !YukiFace.isLocked) {
                lastLook = data.look;
                const holdTime = (data.look !== 'straight') ? 4000 : null;
                YukiFace.look(data.look, holdTime);
                if (data.look === 'straight') {
                    setTimeout(() => { lastLook = ""; }, 1000);
                }
            }
        }
    } catch (e) {
        // --- TRƯỜNG HỢP: MẤT KẾT NỐI (SERVER SẬP) ---
        if (!isDisconnected) {
            isDisconnected = true;
            if (typeof YukiFace !== 'undefined') {
                YukiFace.setMood('sleepy'); 
                YukiFace.look('straight'); 
            }
            // HIỂN THỊ LỖI TRÊN BONG BÓNG
            if (typeof YukiChat !== 'undefined') {
                // Ép hiện bong bóng kể cả đang ở chế độ Mic hay Chat
                // Sếp có thể dùng hàm say() nhưng nhớ bỏ check isSilent cho lỗi này
                YukiChat.forceSay("Sếp ơi lỗi hệ thống");
            }
            console.warn("Yuki: Mất kết nối não bộ.");
        }
    }
}, 500);

function setMenuOpen(isOpen) {
    const dropdown = document.getElementById('dropdown-menu');
    const chatInput = document.getElementById('chat-input-plugin');

    if (!dropdown || !chatInput) return;

    if (isOpen) {
        // Mở menu + Thu nhỏ chat
        dropdown.classList.add('show');
        chatInput.classList.add('shrink');

        ipcRenderer.send('set-ignore-mouse-events', false);
        window.electronAPI.send('set-ignore-mouse-events', false);
    } else {
        // Đóng menu + Trả lại chat
        dropdown.classList.remove('show');
        chatInput.classList.remove('shrink');

        // Trả lại trạng thái xuyên thấu nếu cần
        ipcRenderer.send('set-ignore-mouse-events', true, { forward: true });
        window.electronAPI.send('set-ignore-mouse-events', true, { forward: true });
    }
}

if (menuBtn && dropdown) {
    menuBtn.onclick = (e) => {
        e.stopPropagation();
        const isOpen = dropdown.classList.contains('show');
        setMenuOpen(!isOpen);
    };

    // Đóng menu khi click ra ngoài
    document.addEventListener('pointerdown', (e) => {
        if (!dropdown.classList.contains('show')) return;
        if (!menuBtn.contains(e.target) && !dropdown.contains(e.target)) {
            setMenuOpen(false);
        }
    });
}

if (openSettings) {
    openSettings.onclick = (e) => {
        e.preventDefault();
        setMenuOpen(false);
        const url = 'http://127.0.0.1:8000/settings';
        shell.openExternal(url); 
        window.electronAPI.openExternal(url); 
    };
}
