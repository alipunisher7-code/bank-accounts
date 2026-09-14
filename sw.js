const CACHE_NAME = 'bank-accounts-v2';

// لیست فایل‌های ضروری برای اجرای کامل آفلاین
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// ۱. مرحله نصب: کش کردن فایل‌های اصلی
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// ۲. مرحله فعال‌سازی: پاکسازی کش‌های نسخه قبلی
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// ۳. پاسخ‌دهی به درخواست‌ها: ابتدا جستجو در کش، سپس شبکه و پشتیبانی کامل آفلاین
self.addEventListener('fetch', (event) => {
  // فقط درخواست‌های http/https هندل شوند
  if (!event.request.url.startsWith('http')) return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).catch(() => {
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      });
    })
  );
});