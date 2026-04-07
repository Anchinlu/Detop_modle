// frontend/BieuCam/Plugins/ChatSystem.js

const YukiChat = {
    isSilent: false,
    // ĐỊNH NGHĨA 2 ICON
    ICONS: {
        MIC: `<svg viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/><path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>`,
        CHAT: `<svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-5H6V7h12v2z"/></svg>`
    },

    init() {
        this.bubble = document.getElementById('yuki-bubble');
        this.textEl = document.getElementById('yuki-text');
        this.inputContainer = document.getElementById('chat-input-plugin');
        this.inputField = document.getElementById('chat-field');
        this.micBtn = document.getElementById('micBtn');
        
        this.setupListeners();
    },

    setupListeners() {
        this.micBtn.onclick = () => this.toggleSilentMode();
        this.inputField.onkeypress = (e) => {
            if (e.key === 'Enter') this.sendMsg();
        };
    },

    toggleSilentMode() {
        this.isSilent = !this.isSilent;
        
        if (this.isSilent) {
            this.inputContainer.classList.add('active');
            this.inputField.focus();
            // ĐỔI SANG ICON TIN NHẮN
            this.micBtn.innerHTML = this.ICONS.CHAT;
            this.micBtn.classList.add('silent-active'); 
        } else {
            this.inputContainer.classList.remove('active');
            // QUAY VỀ ICON MIC
            this.micBtn.innerHTML = this.ICONS.MIC;
            this.micBtn.classList.remove('silent-active');
        }

        fetch('http://localhost:8000/api/toggle_mic', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ active: !this.isSilent })
        });
    },

    // Thêm tham số 'force' để ép hiện bong bóng bất kể đang ở chế độ nào
    say(text, force = false) {
        // Nếu không ép buộc VÀ cũng không ở chế độ Im lặng thì thoát
        if (!force && !this.isSilent) return; 
        
        // Không hiện nếu text trống hoặc text chờ mặc định
        if (!text || text === "Yuki đang chờ...") return;

        if (this.hideTimer) clearTimeout(this.hideTimer);
        
        // Reset nội dung và hiển thị
        this.textEl.innerText = "";
        this.bubble.classList.add('show');

        let i = 0;
        const typing = setInterval(() => {
            if (i < text.length) {
                this.textEl.innerText += text.charAt(i);
                i++;
            } else {
                clearInterval(typing);
                // Tự ẩn sau 5 giây
                this.hideTimer = setTimeout(() => this.bubble.classList.remove('show'), 5000);
            }
        }, 30);
    },

    // HÀM MỚI: Reset lại giao diện bong bóng về trạng thái bình thường
    clearError() {
        if (this.hideTimer) clearTimeout(this.hideTimer);
        // Dọn sạch màu đỏ và hiệu ứng rung
        this.bubble.style.borderColor = "#1f2937"; 
        this.textEl.style.color = "#ffffff";
        this.bubble.classList.remove('error-shake', 'show');
        this.textEl.innerText = "";
    },

    forceSay(text) {
        if (this.hideTimer) clearTimeout(this.hideTimer);
        this.textEl.innerText = text;
        this.bubble.classList.add('show');
        this.bubble.style.borderColor = "#000000"; 
        this.textEl.style.color = "#ffffff";
        // Thêm rung lắc cho sếp chú ý
        this.bubble.classList.add('error-shake');
    },

    async sendMsg() {
        const msg = this.inputField.value.trim();
        if (!msg) return;

        this.inputField.value = "";
        
        await fetch('http://localhost:8000/api/chat', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ message: msg })
        });
    }
};

document.addEventListener('DOMContentLoaded', () => YukiChat.init());