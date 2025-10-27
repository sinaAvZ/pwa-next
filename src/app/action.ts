"use server";

import webpush from "web-push";

// تنظیمات VAPID (Voluntary Application Server Identification)
// VAPID یک استاندارد امنیتی برای Push Notifications است
webpush.setVapidDetails(
  "<mailto:sinamoradi7755@gmail.com>", // شناسه سرور (email)
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!, // کلید عمومی (در محیط client قابل دسترسی)
  process.env.VAPID_PRIVATE_KEY! // کلید خصوصی (فقط در سرور)
);

// نگهداری subscription (در production باید در دیتابیس ذخیره شود)
let subscription: PushSubscription | null = null;

/**
 * ثبت کاربر برای دریافت Push Notifications
 * @param sub - اطلاعات subscription که از client ارسال می‌شود
 */
export async function subscribeUser(sub: PushSubscription) {
  subscription = sub;
  // در یک محیط production، باید subscription را در دیتابیس ذخیره کنید
  // مثال: await db.subscriptions.create({ data: sub })
  return { success: true };
}

/**
 * حذف کاربر از لیست دریافت Push Notifications
 */
export async function unsubscribeUser() {
  subscription = null;
  // در یک محیط production، باید subscription را از دیتابیس حذف کنید
  // مثال: await db.subscriptions.delete({ where: { ... } })
  return { success: true };
}

/**
 * ارسال یک Push Notification به کاربر
 * @param message - متن notification
 */
export async function sendNotification(message: string) {
  // بررسی وجود subscription
  if (!subscription) {
    throw new Error("No subscription available");
  }

  try {
    // ارسال notification با استفاده از web-push library
    await webpush.sendNotification(
      subscription, // subscription کاربر
      JSON.stringify({
        title: "Test Notification",
        body: message,
        icon: "/icon.png",
      })
    );
    return { success: true };
  } catch (error) {
    console.error("Error sending push notification:", error);
    return { success: false, error: "Failed to send notification" };
  }
}
