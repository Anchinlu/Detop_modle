/**
 * YUKI EMOTIONS ENGINE - Eyes Only Edition
 * Bản fix lỗi đứng hình & tối ưu liếc mắt
 */
const YukiFace = {
    init() {
        this.leftEye = document.getElementById('leftEye');
        this.rightEye = document.getElementById('rightEye');
        
        // Kiểm tra xem mắt có tồn tại không trước khi chạy
        if (!this.leftEye || !this.rightEye) {
            console.error("Yuki: Không tìm thấy ID leftEye hoặc rightEye trong HTML!");
            return;
        }

        this.eyeFocus = { left: 1, right: 1 }; 
        this.eyePos = 0; 

        // Khởi động các phản xạ
        this.startBlinking();
        this.startAmbientLooking(); 
        console.log("Yuki: Đôi mắt đã sẵn sàng!");
    },

    look(direction) {
        if (!this.leftEye) return;

        const transition = "transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
        this.leftEye.style.transition = transition;
        this.rightEye.style.transition = transition;

        if (direction === 'left') {
            this.eyeFocus.left = 1.3;
            this.eyeFocus.right = 0.7;
            this.eyePos = -8; // Liếc trái 8px
        } else if (direction === 'right') {
            this.eyeFocus.left = 0.7;
            this.eyeFocus.right = 1.3;
            this.eyePos = 8; // Liếc phải 8px
        } else {
            this.eyeFocus.left = 1;
            this.eyeFocus.right = 1;
            this.eyePos = 0;
        }
        this._applyEyeTransforms();
    },

    startAmbientLooking() {
        const randomLook = () => {
            if (!this.leftEye) return;
            const directions = ['left', 'right', 'straight', 'straight', 'straight'];
            const pick = directions[Math.floor(Math.random() * directions.length)];
            this.look(pick);

            if (pick !== 'straight') {
                setTimeout(() => this.look('straight'), 1500);
            }
            setTimeout(randomLook, Math.random() * 6000 + 4000);
        };
        randomLook();
    },

    startBlinking() {
        const blink = () => {
            if (!this.leftEye) return;
            const eyes = [this.leftEye, this.rightEye];
            
            eyes.forEach(e => {
                e.style.transformOrigin = "center center";
                e.style.transition = "transform 0.08s ease-in";
            });

            eyes.forEach((e, index) => {
                const baseScale = (index === 0) ? this.eyeFocus.left : this.eyeFocus.right;
                e.style.transform = `translateX(${this.eyePos}px) scale(${baseScale}, 0.05)`;
            });

            setTimeout(() => {
                this._applyEyeTransforms();
            }, 80);

            setTimeout(blink, Math.random() * 5000 + 3000);
        };
        blink();
    },

    _applyEyeTransforms() {
        if (!this.leftEye) return;
        this.leftEye.style.transform = `translateX(${this.eyePos}px) scale(${this.eyeFocus.left}, 1)`;
        this.rightEye.style.transform = `translateX(${this.eyePos}px) scale(${this.eyeFocus.right}, 1)`;
    },

    setExpression(mood) {
        if (!this.leftEye) return;
        let filter = "drop-shadow(0 0 6px rgba(255, 255, 255, 0.8))";
        if (mood === 'sad') filter = "drop-shadow(0 0 4px rgba(200, 200, 200, 0.5))";
        if (mood === 'happy') filter = "drop-shadow(0 0 12px rgba(255, 255, 255, 1))";
        
        this.leftEye.style.filter = filter;
        this.rightEye.style.filter = filter;
    }
};

window.addEventListener('DOMContentLoaded', () => {
    YukiFace.init();
});