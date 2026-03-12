// ฟังก์ชันสำหรับจัดการ URL และ Protocol (แนะนำให้ export ไว้เผื่อใช้ที่อื่น)
export const getUrls = (rawUrl) => {
    if (!rawUrl) return { BASE_URL: '', WS_URL: '' };

    try {
        const url = new URL(rawUrl);
        let wsUrl = '';

        // เช็ก Protocol แบบชัดเจน
        if (url.protocol === 'https:') {
            // ถ้าเป็น https ให้เปลี่ยนเป็น wss://
            wsUrl = rawUrl.replace('https://', 'wss://');
        } else {
            // ถ้าเป็น http หรือ protocol อื่นๆ ให้เป็น ws://
            wsUrl = rawUrl.replace('http://', 'ws://');
        }

        return {
            BASE_URL: rawUrl,
            WS_URL: wsUrl
        };
    } catch (e) {
        // กรณีค่าที่ส่งมาไม่ใช่ URL (เช่น ยังเป็นค่า Placeholder)
        return { BASE_URL: rawUrl, WS_URL: rawUrl };
    }
};


const API_BASE_URL =
    (window._env_ && window._env_.VITE_SERVER_API) ||
    import.meta.env.VITE_SERVER_API ||
    ''

const AI_BASE_URL =
    (window._env_ && window._env_.VITE_SERVER_AI) ||
    import.meta.env.VITE_SERVER_AI ||
    ''

// ดึงค่าจาก Environment Variables ที่ Docker จะไปไล่แก้ให้
const apiSettings = getUrls(API_BASE_URL);
const aiSettings = getUrls(AI_BASE_URL);

// --- Export ค่าเพื่อนำไปใช้งาน ---
export const API_URL = apiSettings.BASE_URL;
export const API_WS = apiSettings.WS_URL;

export const AI_URL = aiSettings.BASE_URL;
export const AI_WS = aiSettings.WS_URL;

// ตรวจสอบค่าใน Console (เฉพาะช่วง Dev)
if (import.meta.env.DEV) {
    console.log('API Config:', apiSettings);
    console.log('AI Config:', aiSettings);
}