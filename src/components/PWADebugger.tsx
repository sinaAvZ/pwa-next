"use client";
import { useState, useEffect } from "react";

/**
 * کامپوننت دیباگر PWA
 * این کامپوننت وضعیت PWA را بررسی می‌کند و اطلاعات مفیدی نمایش می‌دهد
 */
export function PWADebugger() {
  const [debugInfo, setDebugInfo] = useState<any>({});
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    const checkPWASupport = () => {
      // بررسی قابلیت‌های مختلف PWA
      const info: any = {
        serviceWorker: "serviceWorker" in navigator, // آیا از Service Worker پشتیبانی می‌شود؟
        pushManager: "PushManager" in window, // آیا از Push Notifications پشتیبانی می‌شود؟
        beforeInstallPrompt: false, // آیا کاربر می‌تواند اپلیکیشن را نصب کند؟
        standalone: window.matchMedia("(display-mode: standalone)").matches, // آیا اپلیکیشن به صورت standalone باز شده؟
        manifest: false, // آیا manifest پیدا شد؟
        icons: false, // آیا آیکون‌ها موجود هستند؟
        https: location.protocol === "https:" || location.hostname === "localhost", // آیا با HTTPS است؟
        userAgent: navigator.userAgent, // اطلاعات مرورگر
        online: navigator.onLine, // آیا آنلاین است؟
      };

      // گوش دادن به رویداد beforeinstallprompt برای بررسی امکان نصب
      window.addEventListener("beforeinstallprompt", (e) => {
        info.beforeInstallPrompt = true;
        setDebugInfo({ ...info });
      });

      // بررسی وجود manifest
      fetch("/manifest.webmanifest")
        .then((response) => {
          info.manifest = response.ok;
          return response.json();
        })
        .then((manifest) => {
          info.manifestContent = manifest;
          setDebugInfo({ ...info });
        })
        .catch(() => {
          info.manifest = false;
          setDebugInfo({ ...info });
        });

      // بررسی وجود آیکون‌ها
      const iconPromises = [
        "/favicon/favicon-96x96.png",
        "/favicon/web-app-manifest-192x192.png",
        "/favicon/web-app-manifest-512x512.png",
      ].map((icon) =>
        fetch(icon)
          .then((response) => response.ok)
          .catch(() => false)
      );

      Promise.all(iconPromises).then((results) => {
        info.icons = results.every((result) => result);
        setDebugInfo({ ...info });
      });

      setDebugInfo(info);
      // بررسی اینکه آیا همه نیازمندی‌های PWA برآورده شده‌اند
      setIsSupported(info.serviceWorker && info.https && info.manifest && info.icons);
    };

    checkPWASupport();
  }, []);

  /**
   * تست ثبت Service Worker
   */
  const testServiceWorker = async () => {
    try {
      const registration = await navigator.serviceWorker.register("/sw.js");
      console.log("Service Worker registered:", registration);
      alert("Service Worker registered successfully!");
    } catch (error) {
      console.error("Service Worker registration failed:", error);
      alert("Service Worker registration failed: " + error);
    }
  };

  /**
   * نمایش محتویات manifest
   */
  const testManifest = () => {
    window.open("/manifest.webmanifest", "_blank");
  };

  return (
    <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6 mb-6">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <div className="w-8 h-8 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
            <span className="text-gray-600 dark:text-gray-400 text-lg">🔍</span>
          </div>
        </div>
        <div className="ml-4 flex-1">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">PWA Debug Information</h3>

          <div className="space-y-4">
            {/* وضعیت کلی */}
            <div
              className={`p-4 rounded-lg ${
                isSupported ? "bg-green-100 dark:bg-green-800/30" : "bg-red-100 dark:bg-red-800/30"
              }`}
            >
              <h4 className="font-semibold mb-2">
                Overall Status: {isSupported ? "✅ Ready for Installation" : "❌ Not Ready"}
              </h4>
              <p className="text-sm">
                {isSupported
                  ? "All PWA requirements are met. You should be able to install this app."
                  : "Some PWA requirements are missing. Check the details below."}
              </p>
            </div>

            {/* بررسی‌های تفصیلی */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="font-semibold text-gray-900 dark:text-gray-100">Requirements Check</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <span>{debugInfo.serviceWorker ? "✅" : "❌"}</span>
                    <span>Service Worker Support</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>{debugInfo.https ? "✅" : "❌"}</span>
                    <span>HTTPS or Localhost</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>{debugInfo.manifest ? "✅" : "❌"}</span>
                    <span>Web App Manifest</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>{debugInfo.icons ? "✅" : "❌"}</span>
                    <span>App Icons</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>{debugInfo.beforeInstallPrompt ? "✅" : "⏳"}</span>
                    <span>Install Prompt Available</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>{debugInfo.standalone ? "✅" : "❌"}</span>
                    <span>Already Installed</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-gray-900 dark:text-gray-100">Browser Info</h4>
                <div className="text-sm space-y-1">
                  <div>
                    <strong>User Agent:</strong>
                    <div className="text-xs text-gray-600 dark:text-gray-400 break-all">{debugInfo.userAgent}</div>
                  </div>
                  <div>
                    <strong>Online:</strong> {debugInfo.online ? "Yes" : "No"}
                  </div>
                  <div>
                    <strong>Protocol:</strong> {location.protocol}
                  </div>
                </div>
              </div>
            </div>

            {/* دکمه‌های عملی */}
            <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={testServiceWorker}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Test Service Worker
              </button>
              <button
                onClick={testManifest}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                View Manifest
              </button>
              <button
                onClick={() => window.location.reload()}
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Refresh Page
              </button>
            </div>

            {/* دستورالعمل نصب */}
            {!debugInfo.standalone && (
              <div className="bg-blue-50 dark:bg-blue-800/30 border border-blue-200 dark:border-blue-600 rounded-lg p-4">
                <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">How to Install This PWA</h4>
                <div className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                  <p>
                    <strong>Chrome/Edge:</strong> Look for the install button in the address bar or menu
                  </p>
                  <p>
                    <strong>Firefox:</strong> Look for the install button in the address bar
                  </p>
                  <p>
                    <strong>Safari (iOS):</strong> Tap the share button and "Add to Home Screen"
                  </p>
                  <p>
                    <strong>Android:</strong> Look for "Add to Home Screen" in the browser menu
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
