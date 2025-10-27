"use client";

import { useEffect, useState } from "react";

/**
 * کامپوننت ثبت Service Worker
 * این کامپوننت service worker را ثبت می‌کند و وضعیت به‌روزرسانی را مدیریت می‌کند
 */
export default function ServiceWorkerRegister() {
  // نگهداری اطلاعات ثبت‌نام service worker
  const [swRegistration, setSwRegistration] = useState<ServiceWorkerRegistration | null>(null);
  // آیا یک نسخه جدید از service worker منتظر نصب است؟
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    // بررسی کن که آیا مرورگر از service worker پشتیبانی می‌کند
    if ("serviceWorker" in navigator) {
      // وقتی صفحه کامل بارگذاری شد، service worker را ثبت کن
      window.addEventListener("load", () => {
        navigator.serviceWorker
          .register("/sw.js", {
            scope: "/", // این service worker کل سایت را کنترل می‌کند
            updateViaCache: "none", // همیشه آخرین نسخه را از سرور بگیر
          })
          .then((reg) => {
            console.log("Service Worker registered:", reg);
            setSwRegistration(reg);

            // بررسی برای به‌روزرسانی‌ها
            reg.addEventListener("updatefound", () => {
              // یک service worker جدید پیدا شد
              const newWorker = reg.installing;
              if (newWorker) {
                // وقتی service worker جدید نصب شد
                newWorker.addEventListener("statechange", () => {
                  // اگر worker جدید نصب شد و هنوز یک controller قدیمی وجود دارد
                  if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                    setUpdateAvailable(true); // به کاربر بگو که به‌روزرسانی در دسترس است
                  }
                });
              }
            });
          })
          .catch((err) => {
            console.error("Service Worker registration failed:", err);
          });
      });

      // گوش دادن به تغییرات controller
      // وقتی service worker جدید کنترل را به دست می‌گیرد، صفحه را reload کن
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        window.location.reload();
      });
    }
  }, []); // فقط یک بار اجرا شود (هنگام mount شدن کامپوننت)

  // تابع برای نصب service worker جدید
  const updateServiceWorker = () => {
    // اگر یک service worker جدید منتظر است
    if (swRegistration && swRegistration.waiting) {
      // به آن بگو که فوراً فعال شود
      swRegistration.waiting.postMessage({ type: "SKIP_WAITING" });
    }
  };

  return (
    <>
      {/* نمایش بنر به‌روزرسانی وقتی نسخه جدید در دسترس است */}
      {updateAvailable && (
        <div className="fixed bottom-4 right-4 bg-blue-600 text-white p-4 rounded-lg shadow-lg z-50 max-w-sm">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold">Update Available</h4>
              <p className="text-sm">A new version of the app is ready.</p>
            </div>
            <button
              onClick={updateServiceWorker}
              className="ml-4 bg-white text-blue-600 px-3 py-1 rounded font-medium hover:bg-gray-100 transition-colors"
            >
              Update
            </button>
          </div>
        </div>
      )}
    </>
  );
}
