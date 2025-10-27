"use client";
import { useEffect, useState } from "react";
import { subscribeUser, unsubscribeUser, sendNotification } from "@/app/action";

/**
 * کامپوننت مدیریت Push Notifications
 * این کامپوننت کاربر را ثبت می‌کند یا لغو ثبت می‌کند و اجازه تست notification می‌دهد
 */
export function PushNotificationManager() {
  // State ها
  const [isSupported, setIsSupported] = useState(false); // آیا مرورگر از push notifications پشتیبانی می‌کند؟
  const [subscription, setSubscription] = useState<PushSubscription | null>(null); // اطلاعات subscription کاربر
  const [message, setMessage] = useState(""); // پیام تست notification
  const [isLoading, setIsLoading] = useState(false); // آیا عملیات در حال انجام است؟
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>("default"); // وضعیت مجوز notification

  useEffect(() => {
    // بررسی پشتیبانی از Push Notifications
    if ("serviceWorker" in navigator && "PushManager" in window) {
      setIsSupported(true);
      setNotificationPermission(Notification.permission);
      checkSubscription(); // بررسی subscription فعلی
    }
  }, []);

  /**
   * بررسی اینکه آیا کاربر قبلاً ثبت شده است یا نه
   */
  async function checkSubscription() {
    try {
      // منتظر بمان تا service worker آماده شود
      const registration = await navigator.serviceWorker.ready;
      // subscription فعلی را بگیر
      const sub = await registration.pushManager.getSubscription();
      setSubscription(sub);
    } catch (error) {
      console.error("Error checking subscription:", error);
    }
  }

  /**
   * ثبت کاربر برای دریافت Push Notifications
   */
  async function subscribeToPush() {
    if (!isSupported) return;

    setIsLoading(true);
    try {
      // ابتدا مجوز notification را بگیر
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);

      // اگر مجوز داده نشد
      if (permission !== "granted") {
        alert("Notification permission denied. Please enable notifications in your browser settings.");
        return;
      }

      // منتظر بمان تا service worker آماده شود
      const registration = await navigator.serviceWorker.ready;

      // مشترک شو
      const sub = await registration.pushManager.subscribe({
        userVisibleOnly: true, // فقط notification های قابل مشاهده را بفرست
        applicationServerKey: urlBase64ToUint8Array(
          process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ||
            "BHdDIZGNzbMfbYSrDhQiSSxE68KChB70WUEQNK--d2ND7fhrGyfWJj-z3-OK3bG71WLZpK3uDN8sLOYdUIgynyM"
        ),
      });

      setSubscription(sub);
      // subscription را به صورت JSON تبدیل کن
      const serializedSub = JSON.parse(JSON.stringify(sub));
      // در سرور ذخیره کن
      await subscribeUser(serializedSub);
    } catch (error) {
      console.error("Error subscribing to push notifications:", error);
      alert("Failed to subscribe to push notifications. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  /**
   * لغو ثبت نام کاربر از Push Notifications
   */
  async function unsubscribeFromPush() {
    if (!subscription) return;

    setIsLoading(true);
    try {
      await subscription.unsubscribe(); // از Push Manager لغو کن
      setSubscription(null);
      await unsubscribeUser(); // از سرور هم حذف کن
    } catch (error) {
      console.error("Error unsubscribing from push notifications:", error);
      alert("Failed to unsubscribe from push notifications. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  /**
   * ارسال یک notification تستی
   */
  async function sendTestNotification() {
    if (!subscription || !message.trim()) return;

    setIsLoading(true);
    try {
      await sendNotification(message); // از سرور بفرست
      setMessage("");
      alert("Test notification sent!");
    } catch (error) {
      console.error("Error sending test notification:", error);
      alert("Failed to send test notification. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  /**
   * تبدیل کلید VAPID از Base64 URL-safe به Uint8Array
   * این تبدیل برای ارسال کلید به PushManager لازم است
   */
  function urlBase64ToUint8Array(base64String: string) {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  // اگر پشتیبانی نمی‌شود، پیام خطا نشان بده
  if (!isSupported) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 mb-6">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-red-100 dark:bg-red-800 rounded-full flex items-center justify-center">
              <span className="text-red-600 dark:text-red-400 text-lg">⚠️</span>
            </div>
          </div>
          <div className="ml-4">
            <h3 className="text-lg font-semibold text-red-900 dark:text-red-100 mb-2">
              Push Notifications Not Supported
            </h3>
            <p className="text-red-700 dark:text-red-300">
              Your browser doesn&apos;t support push notifications. Please use a modern browser like Chrome, Firefox, or
              Edge.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // UI اصلی
  return (
    <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-6 mb-6">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <div className="w-8 h-8 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center">
            <span className="text-green-600 dark:text-green-400 text-lg">🔔</span>
          </div>
        </div>
        <div className="ml-4 flex-1">
          <h3 className="text-lg font-semibold text-green-900 dark:text-green-100 mb-2">Push Notifications</h3>

          <div className="space-y-4">
            <div>
              <p className="text-green-700 dark:text-green-300 mb-2">
                Permission Status: <span className="font-medium capitalize">{notificationPermission}</span>
              </p>
            </div>

            {/* اگر کاربر ثبت شده است */}
            {subscription ? (
              <div className="space-y-4">
                <div className="p-4 bg-green-100 dark:bg-green-800/30 rounded-lg">
                  <p className="text-green-800 dark:text-green-200 text-sm">
                    ✅ You are subscribed to push notifications and will receive updates even when the app is closed.
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="notification-message"
                      className="block text-sm font-medium text-green-700 dark:text-green-300 mb-1"
                    >
                      Test Notification Message
                    </label>
                    <input
                      id="notification-message"
                      type="text"
                      placeholder="Enter notification message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full px-3 py-2 border border-green-300 dark:border-green-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-green-900/20 dark:text-green-100"
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={sendTestNotification}
                      disabled={isLoading || !message.trim()}
                      className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                    >
                      {isLoading ? "Sending..." : "Send Test"}
                    </button>

                    <button
                      onClick={unsubscribeFromPush}
                      disabled={isLoading}
                      className="bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                    >
                      {isLoading ? "Unsubscribing..." : "Unsubscribe"}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* اگر کاربر ثبت نشده است */
              <div className="space-y-4">
                <div className="p-4 bg-yellow-100 dark:bg-yellow-800/30 rounded-lg">
                  <p className="text-yellow-800 dark:text-yellow-200 text-sm">
                    You are not subscribed to push notifications. Subscribe to receive updates and notifications.
                  </p>
                </div>

                <button
                  onClick={subscribeToPush}
                  disabled={isLoading || notificationPermission === "denied"}
                  className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  {isLoading ? "Subscribing..." : "Subscribe to Notifications"}
                </button>

                {notificationPermission === "denied" && (
                  <p className="text-red-600 dark:text-red-400 text-sm">
                    Notifications are blocked. Please enable them in your browser settings and refresh the page.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
