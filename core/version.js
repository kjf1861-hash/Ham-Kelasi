// core/version.js

// یک شیء سراسری برای نگهداری اطلاعات نسخه
window.AppVersion = {
    current: "1.0.0",
    releaseDate: "",
    notes: "",
    isReady: false
};

/**
 * دریافت اطلاعات نسخه از فایل version.json
 * از پارامتر timestamp استفاده می‌کنیم تا مرورگر نسخه کش شده قدیمی را نخواند.
 */
async function fetchVersionInfo() {
    try {
        const response = await fetch(`./core/version.json?t=${new Date().getTime()}`);
        if (!response.ok) throw new Error('خطا در خواندن فایل نسخه');
        
        const data = await response.json();
        
        window.AppVersion.current = data.version;
        window.AppVersion.releaseDate = data.releaseDate;
        window.AppVersion.notes = data.notes;
        window.AppVersion.isReady = true;
        
        console.log(`[هم‌کلاسی] نسخه فعلی: ${data.version} | تاریخ: ${data.releaseDate}`);
        return true;
    } catch (error) {
        console.error('[هم‌کلاسی] خطا در دریافت اطلاعات نسخه:', error);
        return false;
    }
}