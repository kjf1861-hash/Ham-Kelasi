// sw.js

// نام کش بر اساس نسخه برنامه
const CACHE_NAME = 'hamkelasi-cache-v1.0.0';

// لیست فایل‌هایی که باید در اولین بارگذاری ذخیره شوند (App Shell)
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './styles.css',
    './manifest.json',
    './shared/shared.css',
    './core/app.js',
    './core/db.js',
    './core/version.js',
    './assets/fonts/Vazirmatn-Regular.woff2',
    './assets/fonts/Vazirmatn-Medium.woff2',
    './assets/fonts/Vazirmatn-Bold.woff2',
    './assets/images/icons/favicon-32x32.png',
    './assets/images/icons/icon-192.png',
    './assets/images/icons/icon-512.png'
];

// ۱. رویداد نصب (Install): ذخیره فایل‌ها در حافظه کش
self.addEventListener('install', (event) => {
    // مرورگر را مجبور می‌کنیم بلافاصله نسخه جدید را فعال کند
    self.skipWaiting();
    
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('[Service Worker] در حال ذخیره فایل‌های پایه...');
            return cache.addAll(ASSETS_TO_CACHE);
        })
    );
});

// ۲. رویداد فعال‌سازی (Activate): پاک کردن کش‌های قدیمی
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('[Service Worker] حذف کش قدیمی:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim()) // کنترل فوری تمام تب‌های باز شده
    );
});

// ۳. رویداد دریافت (Fetch): مدیریت درخواست‌ها
self.addEventListener('fetch', (event) => {
    // استثنا: فایل version.json هرگز کش نشود تا همیشه نسخه جدید خوانده شود
    if (event.request.url.includes('version.json')) {
        event.respondWith(
            fetch(event.request).catch(() => {
                // اگر آفلاین بودیم، حداقل نسخه کش شده را برگردان
                return caches.match(event.request);
            })
        );
        return;
    }

    // استراتژی اول کش، سپس شبکه (Cache-First) برای سایر فایل‌ها
    event.respondWith(
        caches.match(event.request).then((cachedResponse) => {
            if (cachedResponse) {
                return cachedResponse; // اگر در کش بود، سریع برگردان
            }
            
            // اگر در کش نبود، از شبکه بگیر
            return fetch(event.request).then((networkResponse) => {
                return networkResponse;
            }).catch(() => {
                // اگر آفلاین بود و فایل در کش نبود، برای صفحات HTML، صفحه اصلی را نشان بده
                if (event.request.mode === 'navigate') {
                    return caches.match('./index.html');
                }
            });
        })
    );
});