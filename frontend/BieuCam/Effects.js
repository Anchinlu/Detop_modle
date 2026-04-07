// BieuCam/Effects.js
const YukiEffects = {
    container: null,
    zzzInterval: null,

    init() {
        this.container = document.getElementById('effect-container');
    },

    // Hàm tạo ra 3-5 chữ Z bay lên
    spawnZzz() {
        if (!this.container) return;

        const count = Math.floor(Math.random() * 3) + 3; // Tạo từ 3 đến 5 chữ
        
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                const z = document.createElement('span');
                z.className = 'zzz-text';
                z.innerText = 'Z';
                
                // Kích thước ngẫu nhiên một chút cho tự nhiên
                const size = 14 + (i * 6); 
                z.style.fontSize = `${size}px`;
                
                // Tọa độ này sếp chỉnh sao cho nó mọc ra từ phía trên mắt phải của Yuki
                z.style.left = "95px"; 
                z.style.top = "15px";

                this.container.appendChild(z);

                // Tự xóa sau khi diễn xong animation để tránh nặng máy
                setTimeout(() => z.remove(), 3000);
            }, i * 600); // Mỗi chữ Z cách nhau 0.6s để tạo hiệu ứng nối đuôi
        }
    },

    startSleepyLoop() {
        if (this.zzzInterval) return;
        
        // Chạy lần đầu luôn
        this.spawnZzz();
        
        // Cứ mỗi 5 giây thì "ngáy" một lần như sếp muốn
        this.zzzInterval = setInterval(() => {
            if (typeof YukiFace !== 'undefined' && YukiFace.currentMood === 'sleepy') {
                this.spawnZzz();
            } else {
                this.stopSleepyLoop();
            }
        }, 5000);
    },

    stopSleepyLoop() {
        if (this.zzzInterval) {
            clearInterval(this.zzzInterval);
            this.zzzInterval = null;
        }
    }
};

// Khởi tạo
document.addEventListener('DOMContentLoaded', () => YukiEffects.init());