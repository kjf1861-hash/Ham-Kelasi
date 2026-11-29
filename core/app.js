// core/app.js

document.addEventListener('DOMContentLoaded', async () => {
    try {
        // ۱. لود کردن اسکریپت نسخه
        await loadScript('./core/version.js');
        
        // ۲. لود کردن اسکریپت دیتابیس
        await loadScript('./core/db.js');
        
        // ۳. دریافت اطلاعات نسخه
        if (typeof fetchVersionInfo === 'function') {
            await fetchVersionInfo();
        }
        
        // ۴. راه‌اندازی اولیه دیتابیس
        if (typeof initDB === 'function') {
            await initDB();
        }
        
        // ۵. سپس برنامه را راه‌اندازی می‌کنیم
        initApp();

    } catch (error) {
        console.error('خطا در راه‌اندازی هسته برنامه:', error);
    }
});

// تابع کمکی برای لود پویای اسکریپت‌ها
function loadScript(src) {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = resolve;
        script.onerror = () => reject(new Error(`خطا در لود: ${src}`));
        document.body.appendChild(script);
    });
}

function initApp() {
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            // ثبت سرویس ورکر (در گام بعدی)
        });
    }

    const menuToggle = document.getElementById('menu-toggle');
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            console.log('Menu clicked. Sidebar will open here.');
        });
    }

    setTimeout(() => {
        const loadingState = document.getElementById('loading-state');
        if(loadingState) {
            const ver = window.AppVersion ? window.AppVersion.current : "نامشخص";
            loadingState.innerHTML = `
                <h2 style="color: var(--color-indigo);">سیستم آماده است</h2>
                <p>نسخه فعلی برنامه: ${ver}</p>
                <p>دیتابیس محلی (IndexedDB) متصل شد.</p>
                <p>اولین ماژول را ایجاد کنید تا اینجا نمایش داده شود.</p>
            `;
        }
    }, 1000);
}

/**
 * تابع مرکزی برای بارگذاری ماژول‌ها
 * @param {string} moduleName - نام پوشه ماژول
 */
async function loadModule(moduleName) {
    const container = document.getElementById('app-container');
    if (!container) return;

    try {
        const response = await fetch(`./modules/${moduleName}/${moduleName}.html`);
        if (!response.ok) throw new Error('ماژول یافت نشد');
        
        const htmlContent = await response.text();
        container.innerHTML = htmlContent;

        const cssId = `css-${moduleName}`;
        if (!document.getElementById(cssId)) {
            const link = document.createElement('link');
            link.id = cssId;
            link.rel = 'stylesheet';
            link.href = `./modules/${moduleName}/${moduleName}.css`;
            document.head.appendChild(link);
        }

        const jsId = `js-${moduleName}`;
        const oldScript = document.getElementById(jsId);
        if (oldScript) oldScript.remove();

        const script = document.createElement('script');
        script.id = jsId;
        script.src = `./modules/${moduleName}/${moduleName}.js`;
        document.body.appendChild(script);

    } catch (error) {
        console.error('خطا در بارگذاری ماژول:', error);
        container.innerHTML = `
            <div style="text-align: center; color: var(--color-red); margin-top: 2rem;">
                <p>متأسفانه در بارگذاری این بخش خطایی رخ داد.</p>
            </div>
        `;
    }
}

window.loadModule = loadModule;