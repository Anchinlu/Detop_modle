// BieuCam/Library.js
const EmotionLibrary = {
    idle: {
        scaleY: 1.0,
        // Giảm từ 0.5 xuống 0.2 hoặc 0.3 cho thanh thoát
        glow: "rgba(255, 255, 255, 0.25)",
        speed: 0.6,          // Chỉnh từ 0.3 lên 0.6 (Di chuyển mắt chậm lại gấp đôi)
        lookDuration: 5000   // Ép nhìn đứng yên trong 5 giây (5000ms)
    },
    cool: {
        scaleY: 0.65,
        // Giảm độ đậm của màu xanh Cyan
        glow: "rgba(0, 255, 255, 0.45)",
        speed: 0.4,
        lookDuration: 4000   // Nhìn ngầu trong 4 giây
    },
    happy: {
        scaleY: 1.1,
        glow: "rgba(255, 255, 255, 0.5)",
        speed: 0.4,
        lookDuration: 4500
    },
    sad: {
        scaleY: 0.5,
        glow: "rgba(200, 200, 200, 0.15)",
        speed: 0.5,
        lookDuration: 6000
    },
    thinking: {
        scaleY: 0.85,
        glow: "rgba(255, 255, 180, 0.3)",
        speed: 0.3,
        lookDuration: 5500
    },
    // THÊM BIỂU CẢM BUỒN NGỦ VÀO ĐÂY
    sleepy: {
        scaleY: 0.1,                    
        glow: "rgba(255, 230, 150, 0.2)", 
        speed: 0.8,                      
        lookDuration: 7000               
    },
};