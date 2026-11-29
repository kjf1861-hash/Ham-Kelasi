// core/app.js

document.addEventListener('DOMContentLoaded', async () => {
    try {
        // ۱. لود کردن اسکریپت نسخه
        await loadScript('./core/version.js');
        
        // ۲. لود کردن اسکریپت دیتابیس
        await loadScript('./core/db.js');
        
        // ۳. لود کردن اسکریپت به‌روزرسانی
        await loadScript('./core/updater.js');
        
        // ۴. دریافت اطلاعات نسخه
        if (typeof fetchVersionInfo === 'function') {
            await fetchVersionInfo();
        }
        
        // ۵. راه‌اندازی اولیه دیتابیس
        if (typeof initDB === 'function') {
            await initDB();
        }
        
        // ۶. راه‌اندازی برنامه
        initApp();

        // ۷. بررسی اولیه به‌روزرسانی (بعد از ۳ ثانیه از باز شدن اپ)
        setTimeout(() => {
            if (typeof checkForUpdates === 'function') {
                checkForUpdates();
            }
        }, 3000);

    } catch (error) {
        console.error('خطا در راه‌اندازی هسته برنامه:', error);
    }
});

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
            navigator.serviceWorker.register('./sw.js')
                .then(registration => {
                    console.log('[هم‌کلاسی] سرویس‌ورکر با موفقیت ثبت شد.');
                })
                .catch(error => {
                    console.error('[هم‌کلاسی] خطا در ثبت سرویس‌ورکر:', error);
                });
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
                <p>دیتابیس محلی و حالت آفلاین فعال است.</p>
                <p>اولین ماژول را ایجاد کنید تا اینجا نمایش داده شود.</p>
            `;
        }
    }, 1000);
}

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