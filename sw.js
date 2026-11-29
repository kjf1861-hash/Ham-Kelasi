// sw.js

// نام کش بر اساس نسخه برنامه
const CACHE_NAME = 'hamkelasi-cache-v1.0.0';

// لیست فایل‌های حیاتی که باید در اولین بارگذاری ذخیره شوند
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './styles.css',
    './manifest.json',
    './shared/shared.css',
    './core/app.js',
    './core/db.js',
    './core/version.js',
    './core/updater.js',      // <-- اضافه شد
    './core/shared.js',       // <-- اضافه شد
    './assets/fonts/Vazirmatn-Regular.woff2',
    './assets/fonts/Vazirmatn-Medium.woff2',
    './assets/fonts/Vazirmatn-Bold.woff2',
    './assets/images/icons/favicon-32x32.png',
    './assets/images/icons/icon-192.png',
    './assets/images/icons/icon-512.png'
];

// ۱. رویداد نصب (Install)
self.addEventListener('install', (event) => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('[Service Worker] در حال ذخیره فایل‌های پایه...');
            return cache.addAll(ASSETS_TO_CACHE);
        })
    );
});

// ۲. رویداد فعال‌سازی (Activate)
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
        }).then(() => self.clients.claim())
    );
});

// ۳. رویداد دریافت (Fetch)
self.addEventListener('fetch', (event) => {
    // استثنا: version.json هرگز کش نشود
    if (event.request.url.includes('version.json')) {
        event.respondWith(
            fetch(event.request).catch(() => caches.match(event.request))
        );
        return;
    }

    event.respondWith(
        caches.match(event.request).then((cachedResponse) => {
            // اگر در کش بود، فوراً برگردان
            if (cachedResponse) {
                return cachedResponse;
            }
            
            // اگر در کش نبود، از شبکه بگیر و سپس در کش ذخیره کن
            return fetch(event.request).then((networkResponse) => {
                // فقط پاسخ‌های معتبر را کش کن
                if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
                    return networkResponse;
                }
                
                // کلون از پاسخ بگیر (چون یک بار مصرف می‌شود)
                const responseToCache = networkResponse.clone();
                caches.open(CACHE_NAME).then((cache) => {
                    cache.put(event.request, responseToCache);
                });
                
                return networkResponse;
            }).catch(() => {
                // اگر آفلاین بود و فایل در کش نبود، برای صفحات، صفحه اصلی را نشان بده
                if (event.request.mode === 'navigate') {
                    return caches.match('./index.html');
                }
            });
        })
    );
});