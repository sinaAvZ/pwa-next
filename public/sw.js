// ========================================
// SERVICE WORKER - PWA Demo
// ========================================
// این فایل service worker برای فعال کردن قابلیت‌های PWA است
// Service Worker یک اسکریپت است که در پس‌زمینه مرورگر اجرا می‌شود
// و حتی وقتی صفحه وب بسته است، فعال باقی می‌ماند

// نام‌های Cache برای مدیریت حافظه موقت
const CACHE_NAME = "pwa-demo-v1"; // نام کلی cache
const STATIC_CACHE = "static-v1"; // Cache برای فایل‌های استاتیک (صفحات، CSS، JS)
const DYNAMIC_CACHE = "dynamic-v1"; // Cache برای محتوای پویا (API responses)

// لیست فایل‌هایی که باید cache شوند
// این فایل‌ها برای کار کردن آفلاین ضروری هستند
const STATIC_FILES = [
  "/", // صفحه اصلی
  "/manifest.webmanifest", // فایل manifest برای PWA
  "/favicon/favicon-96x96.png", // آیکون کوچک
  "/favicon/web-app-manifest-192x192.png", // آیکون متوسط
  "/favicon/web-app-manifest-512x512.png", // آیکون بزرگ
  "/offline.html", // صفحه آفلاین
];

// ========================================
// نصب Service Worker
// ========================================
// این رویداد وقتی اتفاق می‌افتد که service worker برای اولین بار نصب می‌شود
self.addEventListener("install", (event) => {
  console.log("Service Worker installing...");

  // event.waitUntil می‌گوید: منتظر بمان تا این کار تمام شود
  event.waitUntil(
    caches
      .open(STATIC_CACHE) // Cache استاتیک را باز کن
      .then((cache) => {
        console.log("Caching static files");
        // تمام فایل‌های STATIC_FILES را در cache قرار بده
        return cache.addAll(STATIC_FILES);
      })
      .then(() => self.skipWaiting()) // بدون منتظر ماندن، فوراً فعال شو
  );
});

// ========================================
// فعال‌سازی Service Worker
// ========================================
// این رویداد وقتی اتفاق می‌افتد که service worker فعال می‌شود
self.addEventListener("activate", (event) => {
  console.log("Service Worker activating...");

  event.waitUntil(
    caches
      .keys() // تمام cache های موجود را بگیر
      .then((cacheNames) => {
        return Promise.all(
          // برای هر cache که قدیمی است
          cacheNames.map((cacheName) => {
            // اگر cache قدیمی است و با نسخه جدید متفاوت است
            if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
              console.log("Deleting old cache:", cacheName);
              return caches.delete(cacheName); // حذف کن
            }
          })
        );
      })
      .then(() => self.clients.claim()) // فوراً کنترل را به دست بگیر
  );
});

// ========================================
// مدیریت درخواست‌های شبکه (Fetch)
// ========================================
// این رویداد برای هر درخواست HTTP که از صفحه فرستاده می‌شود اتفاق می‌افتد
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // فقط درخواست‌های GET را مدیریت کن (POST, PUT و غیره را نادیده بگیر)
  if (request.method !== "GET") {
    return;
  }

  // درخواست‌های غیر-HTTP را نادیده بگیر (مثل chrome-extension://)
  if (!url.protocol.startsWith("http")) {
    return;
  }

  // به درخواست پاسخ بده
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      // اگر نسخه cache شده موجود است، آن را برگردان
      if (cachedResponse) {
        return cachedResponse;
      }

      // در غیر این صورت از شبکه دریافت کن
      return fetch(request)
        .then((response) => {
          // اگر پاسخ موفقیت‌آمیز نیست، آن را cache نکن
          if (!response || response.status !== 200 || response.type !== "basic") {
            return response;
          }

          // پاسخ را clone کن (چون هر response فقط یکبار قابل استفاده است)
          const responseToCache = response.clone();

          // در cache پویا قرار بده
          caches.open(DYNAMIC_CACHE).then((cache) => {
            cache.put(request, responseToCache);
          });

          return response;
        })
        .catch(() => {
          // اگر شبکه قطع است و کاربر دارد یک صفحه را باز می‌کند
          if (request.mode === "navigate") {
            return caches.match("/offline.html"); // صفحه آفلاین را نشان بده
          }
        });
    })
  );
});

// ========================================
// Background Sync - همگام‌سازی پس‌زمینه
// ========================================
// این رویداد زمانی اتفاق می‌افتد که اتصال اینترنت برمی‌گردد
// و داده‌های pending باید به سرور ارسال شوند
self.addEventListener("sync", (event) => {
  console.log("Background sync triggered:", event.tag);

  // اگر تگ sync ماست
  if (event.tag === "background-sync") {
    event.waitUntil(doBackgroundSync()); // همگام‌سازی را انجام بده
  }
});

// تابع برای انجام همگام‌سازی
async function doBackgroundSync() {
  try {
    // داده‌های pending را از IndexedDB بگیر
    const pendingData = await getPendingData();

    if (pendingData.length > 0) {
      // داده‌ها را به سرور بفرست
      const response = await fetch("/api/sync", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(pendingData),
      });

      if (response.ok) {
        // داده‌های ارسال شده را پاک کن
        await clearPendingData();
        console.log("Background sync completed successfully");
      }
    }
  } catch (error) {
    console.error("Background sync failed:", error);
  }
}

// ========================================
// Push Notifications - اعلان‌های فشاری
// ========================================
// این رویداد زمانی اتفاق می‌افتد که سرور یک push notification می‌فرستد
self.addEventListener("push", (event) => {
  console.log("Push notification received");

  // اطلاعات پیش‌فرض برای notification
  let data = {
    title: "PWA Demo",
    body: "You have a new notification!",
    icon: "/favicon/web-app-manifest-192x192.png",
    badge: "/favicon/favicon-96x96.png",
    url: "/",
  };

  // اگر سرور داده‌ای فرستاده، آن را اضافه کن
  if (event.data) {
    data = { ...data, ...event.data.json() };
  }

  // تنظیمات نمایش notification
  const options = {
    body: data.body,
    icon: data.icon,
    badge: data.badge,
    vibrate: [100, 50, 100], // ارتعاش دستگاه
    data: {
      url: data.url,
      dateOfArrival: Date.now(),
      primaryKey: "1",
    },
    // دکمه‌های اکشن در notification
    actions: [
      {
        action: "open",
        title: "Open App",
        icon: "/favicon/favicon-96x96.png",
      },
      {
        action: "close",
        title: "Close",
        icon: "/favicon/favicon-96x96.png",
      },
    ],
  };

  // notification را نمایش بده
  event.waitUntil(self.registration.showNotification(data.title, options));
});

// ========================================
// کلیک روی Notification
// ========================================
// این رویداد زمانی اتفاق می‌افتد که کاربر روی notification کلیک می‌کند
self.addEventListener("notificationclick", (event) => {
  console.log("Notification clicked:", event.action);

  // notification را ببند
  event.notification.close();

  // اگر کاربر روی دکمه "بستن" کلیک کرد، کاری نکن
  if (event.action === "close") {
    return;
  }

  // سعی کن پنجره اپلیکیشن را باز کن یا focus کن
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      // اگر اپلیکیشن از قبل باز است، آن را focus کن
      for (const client of clientList) {
        if (client.url === event.notification.data.url && "focus" in client) {
          return client.focus();
        }
      }

      // در غیر این صورت، یک پنجره جدید باز کن
      if (clients.openWindow) {
        return clients.openWindow(event.notification.data.url || "/");
      }
    })
  );
});

// ========================================
// ارسال پیام به Service Worker
// ========================================
// این رویداد برای ارتباط بین صفحه اصلی و service worker استفاده می‌شود
self.addEventListener("message", (event) => {
  // اگر پیام "SKIP_WAITING" است، فوراً فعال شو
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

// ========================================
// توابع کمکی
// ========================================

// گرفتن داده‌های pending از IndexedDB
async function getPendingData() {
  // در یک اپلیکیشن واقعی، این تابع از IndexedDB استفاده می‌کند
  // برای دمو، آرایه خالی برمی‌گرداند
  return [];
}

// پاک کردن داده‌های ارسال شده از IndexedDB
async function clearPendingData() {
  // در یک اپلیکیشن واقعی، این تابع داده‌های IndexedDB را پاک می‌کند
  console.log("Clearing pending data");
}
