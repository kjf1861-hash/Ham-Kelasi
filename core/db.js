// core/db.js

// نام دیتابیس و نسخه آن
const DB_NAME = 'HamKelasi_DB';
const DB_VERSION = 1;

// لیست جدول‌هایی که در ابتدا نیاز داریم
const STORES = {
    CLASSES: 'classes',
    STUDENTS: 'students',
    SUBJECTS: 'subjects',
    EXAMS: 'exams',
    REPORTS: 'reports',
    SETTINGS: 'settings'
};

let dbInstance = null;

/**
 * راه‌اندازی اولیه دیتابیس
 */
function initDB() {
    return new Promise((resolve, reject) => {
        if (dbInstance) {
            resolve(dbInstance);
            return;
        }

        const request = indexedDB.open(DB_NAME, DB_VERSION);

        // اگر دیتابیس وجود نداشته باشد یا نسخه آن ارتقا یابد، اینجا جدول‌ها ساخته می‌شوند
        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            
            // ساخت جدول کلاس‌ها
            if (!db.objectStoreNames.contains(STORES.CLASSES)) {
                db.createObjectStore(STORES.CLASSES, { keyPath: 'id', autoIncrement: true });
            }
            // ساخت جدول دانش‌آموزان
            if (!db.objectStoreNames.contains(STORES.STUDENTS)) {
                db.createObjectStore(STORES.STUDENTS, { keyPath: 'id', autoIncrement: true });
            }
            // ساخت جدول دروس
            if (!db.objectStoreNames.contains(STORES.SUBJECTS)) {
                db.createObjectStore(STORES.SUBJECTS, { keyPath: 'id', autoIncrement: true });
            }
            // ساخت جدول آزمون‌ها
            if (!db.objectStoreNames.contains(STORES.EXAMS)) {
                db.createObjectStore(STORES.EXAMS, { keyPath: 'id', autoIncrement: true });
            }
            // ساخت جدول گزارش‌ها و نمرات
            if (!db.objectStoreNames.contains(STORES.REPORTS)) {
                db.createObjectStore(STORES.REPORTS, { keyPath: 'id', autoIncrement: true });
            }
            // ساخت جدول تنظیمات (برای ذخیره تنظیمات کلی اپ)
            if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
                db.createObjectStore(STORES.SETTINGS, { keyPath: 'key' });
            }
        };

        request.onsuccess = (event) => {
            dbInstance = event.target.result;
            console.log('[هم‌کلاسی] دیتابیس با موفقیت متصل شد.');
            resolve(dbInstance);
        };

        request.onerror = (event) => {
            console.error('[هم‌کلاسی] خطا در باز کردن دیتابیس:', event.target.error);
            reject(event.target.error);
        };
    });
}

/**
 * توابع واسط (Wrapper) برای عملیات دیتابیس
 * این توابع به صورت Promise هستند تا استفاده از آن‌ها در ماژول‌ها راحت باشد.
 */
const AppDB = {
    // ۱. ذخیره یک آیتم جدید
    async add(storeName, data) {
        const db = await initDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(storeName, 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.add(data);
            
            request.onsuccess = () => resolve(request.result); // شناسه (ID) رکورد جدید را برمی‌گرداند
            request.onerror = () => reject(request.error);
        });
    },

    // ۲. دریافت تمام آیتم‌های یک جدول
    async getAll(storeName) {
        const db = await initDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(storeName, 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    // ۳. دریافت یک آیتم خاص با شناسه
    async getById(storeName, id) {
        const db = await initDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(storeName, 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.get(id);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    // ۴. به‌روزرسانی یک آیتم
    async update(storeName, data) {
        const db = await initDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(storeName, 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.put(data);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    // ۵. حذف یک آیتم با شناسه
    async delete(storeName, id) {
        const db = await initDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(storeName, 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.delete(id);
            
            request.onsuccess = () => resolve(true);
            request.onerror = () => reject(request.error);
        });
    }
};

// در دسترس قرار دادن دیتابیس و توابع برای استفاده در کل برنامه
window.AppDB = AppDB;
window.DB_STORES = STORES;