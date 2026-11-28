// core/app.js

document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    // ثبت سرویس ورکر برای قابلیت آفلاین (در آینده sw.js را می‌سازیم)
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            // navigator.serviceWorker.register('./sw.js')
            //     .then(reg => console.log('Service Worker registered'))
            //     .catch(err => console.log('Service Worker registration failed', err));
        });
    }

    // تنظیم دکمه منو
    const menuToggle = document.getElementById('menu-toggle');
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            // در آینده منوی کشویی (Sidebar) را اینجا باز می‌کنیم
            console.log('Menu clicked. Sidebar will open here.');
        });
    }

    // نمایش پیام اولیه (چون هنوز ماژولی نساخته‌ایم)
    setTimeout(() => {
        const loadingState = document.getElementById('loading-state');
        if(loadingState) {
            loadingState.innerHTML = `
                <h2 style="color: var(--color-indigo);">سیستم آماده است</h2>
                <p>اولین ماژول را ایجاد کنید تا اینجا نمایش داده شود.</p>
            `;
        }
    }, 1000);
}

/**
 * تابع مرکزی برای بارگذاری ماژول‌ها
 * @param {string} moduleName - نام پوشه ماژول (مثلاً 'class' یا 'student')
 */
async function loadModule(moduleName) {
    const container = document.getElementById('app-container');
    if (!container) return;

    try {
        // ۱. لود کردن فایل HTML ماژول
        const response = await fetch(`./modules/${moduleName}/${moduleName}.html`);
        if (!response.ok) throw new Error('ماژول یافت نشد');
        
        const htmlContent = await response.text();
        container.innerHTML = htmlContent;

        // ۲. لود کردن فایل CSS اختصاصی ماژول (اگر قبلاً لود نشده باشد)
        const cssId = `css-${moduleName}`;
        if (!document.getElementById(cssId)) {
            const link = document.createElement('link');
            link.id = cssId;
            link.rel = 'stylesheet';
            link.href = `./modules/${moduleName}/${moduleName}.css`;
            document.head.appendChild(link);
        }

        // ۳. لود کردن فایل JS اختصاصی ماژول
        const jsId = `js-${moduleName}`;
        const oldScript = document.getElementById(jsId);
        if (oldScript) oldScript.remove(); // حذف اسکریپت قبلی برای جلوگیری از تداخل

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

// در دسترس قرار دادن تابع برای استفاده در دکمه‌ها یا منوهای آینده
window.loadModule = loadModule;