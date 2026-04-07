const YukiFace = {
    init() {
        this.leftEye = document.getElementById('leftEye');
        this.rightEye = document.getElementById('rightEye');
        if (!this.leftEye || !this.rightEye) return;

        this.currentMood = 'idle';
        this.eyeScale = { left: 1, right: 1 }; 
        this.eyePos = { left: 0, right: 0 }; 
        this.isLocked = false; 
        this.lookTimeout = null;

        this._updateStyles();
        this.startBlinking();
        this.startAmbientLooking();
    },

    // THÊM HÀM NÀY - ĐÂY LÀ DÂY THẦN KINH KẾT NỐI VỚI RENDERER
    setMood(moodName) {
        // Kiểm tra xem mood có tồn tại trong Library không
        if (typeof EmotionLibrary === 'undefined' || !EmotionLibrary[moodName]) {
            console.warn(`Yuki: Không tìm thấy biểu cảm '${moodName}'`);
            return;
        }

        if (this.currentMood === moodName) return; // Không đổi nếu giống cũ

        this.currentMood = moodName;
        // Gọi updateStyles để áp dụng màu Glow và scaleY mới ngay lập tức
        this._updateStyles();

        // KIỂM TRA ĐỂ CHẠY HIỆU ỨNG ĐẶC BIỆT
        if (moodName === 'sleepy') {
            if (typeof YukiEffects !== 'undefined') YukiEffects.startSleepyLoop();
        } else {
            if (typeof YukiEffects !== 'undefined') YukiEffects.stopSleepyLoop();
        }
    },

    async look(direction, duration = null) {
        if (!this.leftEye || !this.rightEye) return;

        if (this.lookTimeout) {
            clearTimeout(this.lookTimeout);
            this.lookTimeout = null;
        }

        if (duration) this.isLocked = true;
    
        const transition = `transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)`;
        this.leftEye.style.transition = transition;
        this.rightEye.style.transition = transition;

        if (direction === 'left') {
            this.eyeScale = { left: 1.05, right: 0.90 };
            this.eyePos = { left: -12, right: -7 }; 
        } else if (direction === 'right') {
            this.eyeScale = { left: 0.90, right: 1.05 };
            this.eyePos = { left: 7, right: 12 };
        } else {
            this.eyeScale = { left: 1, right: 1 };
            this.eyePos = { left: 0, right: 0 };
            this.isLocked = false; 
        }

        this._applyTransforms();

        if (duration && direction !== 'straight') {
            this.lookTimeout = setTimeout(() => {
                this.isLocked = false;
                this.look('straight'); 
            }, duration);
        }
    },

    _applyTransforms() {
        if (!this.leftEye || !this.rightEye) return;
        const config = EmotionLibrary[this.currentMood] || EmotionLibrary.idle;
        
        this.leftEye.style.transform = `
            translateX(${this.eyePos.left}px) 
            scale(${this.eyeScale.left}, ${config.scaleY * this.eyeScale.left})
        `;
        
        this.rightEye.style.transform = `
            translateX(${this.eyePos.right}px) 
            scale(${this.eyeScale.right}, ${config.scaleY * this.eyeScale.right})
        `;
    },

    startBlinking() {
        const blink = () => {
            if (!this.leftEye) return;
            const eyes = [this.leftEye, this.rightEye];
            eyes.forEach((e, i) => {
                e.style.transition = "transform 0.1s ease-in";
                const scaleX = (i === 0) ? this.eyeScale.left : this.eyeScale.right;
                const posX = (i === 0) ? this.eyePos.left : this.eyePos.right;
                e.style.transform = `translateX(${posX}px) scale(${scaleX}, 0.05)`;
            });

            setTimeout(() => {
                if (!this.leftEye) return;
                eyes.forEach(e => e.style.transition = "transform 0.15s ease-out");
                this._applyTransforms();
            }, 100);
            setTimeout(blink, Math.random() * 5000 + 4000);
        };
        blink();
    },

    _updateStyles() {
        if (!this.leftEye || !this.rightEye) return;
        const config = EmotionLibrary[this.currentMood] || EmotionLibrary.idle;
        this.leftEye.style.filter = `drop-shadow(0 0 6px ${config.glow})`;
        this.rightEye.style.filter = `drop-shadow(0 0 6px ${config.glow})`;
        this._applyTransforms();
    },

    startAmbientLooking() {
        const randomAction = () => {
            if (this.isLocked) {
                setTimeout(randomAction, 2000);
                return;
            }
            const dirs = ['left', 'right', 'straight', 'straight'];
            const pick = dirs[Math.floor(Math.random() * dirs.length)];
            this.look(pick, pick !== 'straight' ? 5000 : null);
            setTimeout(randomAction, Math.random() * 8000 + 7000);
        };
        randomAction();
    }
};

YukiFace.init();