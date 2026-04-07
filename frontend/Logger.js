/**
 * YUKI FRONTEND LOGGER - Bản "Hộp đen"
 * Tự động gửi lỗi về Backend để ghi vào file txt
 */
const YukiLog = {
    init() {
        // 1. Bắt lỗi cú pháp, runtime toàn cục
        window.onerror = (msg, url, line, col, error) => {
            const errorMessage = `Hệ thống: ${msg} | Tại: ${line}:${col} của file ${url.split('/').pop()}`;
            // Dùng hàm error() đã được nâng cấp của chính nó để xử lý
            this.error(errorMessage);
            return false; // false để cho phép các error handler khác (nếu có) chạy
        };

        // 2. Bắt lỗi xử lý Async/Await bị hỏng
        window.onunhandledrejection = (event) => {
            this.error(`Promise: Lỗi xử lý ngầm - ${event.reason}`);
        };

        this.info("Hệ thống Logger đã khởi động và kết nối với Backend.");
    },

    async sendToBackend(level, message) {
        // Đảm bảo message luôn là string để JSON không bị lỗi
        let finalMessage = message;
        if (typeof finalMessage !== 'string') {
            // Cố gắng chuyển object lỗi thành string có nghĩa
            finalMessage = finalMessage.message || JSON.stringify(finalMessage);
        }

        const logData = {
            time: new Date().toLocaleString('vi-VN'),
            level: level,
            message: finalMessage
        };

        try {
            await fetch('http://localhost:8000/api/log', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(logData)
            });
        } catch (e) {
            console.error(`[YUKI-LOG-FAIL] Không thể gửi log về backend:`, logData);
        }
    },

    // Các hàm ghi log được nâng cấp: vừa ghi ra console, vừa gửi về backend
    info(msg) {
        console.log(`%c[YUKI-INFO]`, 'color: #00ffa2; font-weight: bold;', msg);
        this.sendToBackend('INFO', msg);
    },

    warn(msg) {
        console.warn(`[YUKI-WARN]`, msg);
        this.sendToBackend('WARN', msg);
    },

    error(msg) {
        console.error(`%c[YUKI-ERROR]`, 'color: #ff4d4d; font-weight: bold;', msg);
        this.sendToBackend('ERROR', msg);
    }
};

YukiLog.init();