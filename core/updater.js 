// core/updater.js

/**
 * بررسی وجود نسخه جدید در سرور
 */
async function checkForUpdates() {
    // اگر اطلاعات نسخه هنوز لود نشده، کاری نکن
    if (!window.AppVersion || !window.AppVersion.isReady) return;

    try {
        // دریافت نسخه آنلاین بدون کش
        const response = await fetch(`./core/version.json?t=${new Date().getTime()}`);
        if (!response.ok) return;

        const data = await response.json();

        // مقایسه نسخه آنلاین با نسخه فعلی برنامه
        if (data.version !== window.AppVersion.current) {
            showUpdateBanner(data.version);
        }
    } catch (error) {
        console.warn('[Updater] خطا در بررسی بروزرسانی:', error);
    }
}

/**
 * نمایش بنر به‌روزرسانی به کاربر
 * @param {string} newVersion - شماره نسخه جدید
 */
function showUpdateBanner(newVersion) {
    // جلوگیری از نمایش چندباره بنر
    if (document.getElementById('update-banner')) return;

    const banner = document.createElement('div');
    banner.id = 'update-banner';
    banner.className = 'update-banner';

    banner.innerHTML = `
        <span>نسخه جدید (${newVersion}) در دسترس است.</span>
        <button id="btn-reload">به‌روزرسانی</button>
    `;

    document.body.appendChild(banner);

    // انیمیشن ورود
    setTimeout(() => banner.classList.add('show'), 100);

    // دکمه به‌روزرسانی
    document.getElementById('btn-reload').addEventListener('click', async () => {
        // به سرویس‌ورکر می‌گوییم که نسخه جدید را دریافت کند
        if ('serviceWorker' in navigator) {
            const regs = await navigator.serviceWorker.getRegistrations();
            for (let reg of regs) {
                await reg.update();
            }
        }
        // رفرش صفحه برای اعمال تغییرات
        window.location.reload();
    });
}

// بررسی خودکار نسخه جدید هر ۵ دقیقه یکبار
setInterval(checkForUpdates, 5 * 60 * 1000);