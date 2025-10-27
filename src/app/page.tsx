import { InstallPrompt } from "@/components/InstallPrompt";
import { PushNotificationManager } from "@/components/PushNotificationManager";
import { WebShareAPI } from "@/components/WebShareAPI";
import { CameraCapture } from "@/components/CameraCapture";
import { GeolocationTracker } from "@/components/GeolocationTracker";
import { StorageManager } from "@/components/StorageManager";
import { BackgroundSync } from "@/components/BackgroundSync";
import { PWADebugger } from "@/components/PWADebugger";

export default function Page() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">PWA Demo App</h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            A comprehensive Progressive Web App demonstrating all modern PWA features including offline support, push
            notifications, camera access, geolocation, and more.
          </p>
        </div>

        {/* PWA Status */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">PWA Status</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="text-2xl mb-2">📱</div>
              <h3 className="font-semibold text-green-900 dark:text-green-100">Installable</h3>
              <p className="text-sm text-green-700 dark:text-green-300">Ready for installation</p>
            </div>
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="text-2xl mb-2">🔔</div>
              <h3 className="font-semibold text-blue-900 dark:text-blue-100">Notifications</h3>
              <p className="text-sm text-blue-700 dark:text-blue-300">Push notifications supported</p>
            </div>
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <div className="text-2xl mb-2">🌐</div>
              <h3 className="font-semibold text-purple-900 dark:text-purple-100">Offline</h3>
              <p className="text-sm text-purple-700 dark:text-purple-300">Works without internet</p>
            </div>
          </div>
        </div>

        {/* PWA Debugger */}
        <PWADebugger />

        {/* PWA Features */}
        <div className="space-y-6">
          <InstallPrompt />
          <PushNotificationManager />
          <WebShareAPI />
          <CameraCapture />
          <GeolocationTracker />
          <StorageManager />
          <BackgroundSync />
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-gray-500 dark:text-gray-400">
          <p>Built with Next.js and modern PWA technologies</p>
          <p className="text-sm mt-2">
            This app demonstrates Service Workers, Web App Manifest, Push Notifications, Web Share API, Camera API,
            Geolocation API, and Storage APIs.
          </p>
        </div>
      </div>
    </div>
  );
}
