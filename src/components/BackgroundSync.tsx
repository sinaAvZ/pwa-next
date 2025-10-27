"use client";
import { useState, useEffect } from "react";

interface SyncData {
  id: string;
  type: string;
  data: any;
  timestamp: number;
  synced: boolean;
}

export function BackgroundSync() {
  const [isSupported, setIsSupported] = useState(false);
  const [pendingData, setPendingData] = useState<SyncData[]>([]);
  const [newData, setNewData] = useState("");
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    // Check if background sync is supported
    if ("serviceWorker" in navigator && "sync" in window.ServiceWorkerRegistration.prototype) {
      setIsSupported(true);
      loadPendingData();
    }

    // Listen for online/offline events
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Check initial online status
    setIsOnline(navigator.onLine);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const loadPendingData = () => {

      const stored = localStorage.getItem("background-sync-data");
    if (stored) {
      setPendingData(JSON.parse(stored));
    }
  };

  const savePendingData = (data: SyncData[]) => {
    localStorage.setItem("background-sync-data", JSON.stringify(data));
    setPendingData(data);
  };

  const addPendingData = () => {
    if (!newData.trim()) return;

    const syncData: SyncData = {
      id: Date.now().toString(),
      type: "text",
      data: newData,
      timestamp: Date.now(),
      synced: false,
    };

    const updated = [...pendingData, syncData];
    savePendingData(updated);
    setNewData("");

    // Trigger background sync if online
    if (isOnline) {
      triggerBackgroundSync();
    }
  };

  const triggerBackgroundSync = async () => {
    if (!isSupported) return;

    try {
      const registration = await navigator.serviceWorker.ready;
      await registration.sync.register("background-sync");
      console.log("Background sync registered");
    } catch (error) {
      console.error("Background sync registration failed:", error);
    }
  };

  const simulateOfflineAction = () => {
    if (isOnline) {
      alert("You are online. Disconnect from the internet to test offline functionality.");
      return;
    }

    const syncData: SyncData = {
      id: Date.now().toString(),
      type: "offline-action",
      data: `Offline action at ${new Date().toLocaleString()}`,
      timestamp: Date.now(),
      synced: false,
    };

    const updated = [...pendingData, syncData];
    savePendingData(updated);
  };

  const clearPendingData = () => {
    if (confirm("Are you sure you want to clear all pending sync data?")) {
      savePendingData([]);
    }
  };

  const retrySync = async (id: string) => {
    const data = pendingData.find((item) => item.id === id);
    if (!data) return;

    try {
      const response = await fetch("/api/sync", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        const updated = pendingData.map((item) => (item.id === id ? { ...item, synced: true } : item));
        savePendingData(updated);
      }
    } catch (error) {
      console.error("Sync retry failed:", error);
    }
  };

  if (!isSupported) {
    return (
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6 mb-6">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-yellow-100 dark:bg-yellow-800 rounded-full flex items-center justify-center">
              <span className="text-yellow-600 dark:text-yellow-400 text-lg">🔄</span>
            </div>
          </div>
          <div className="ml-4">
            <h3 className="text-lg font-semibold text-yellow-900 dark:text-yellow-100 mb-2">
              Background Sync Not Supported
            </h3>
            <p className="text-yellow-700 dark:text-yellow-300">
              Your browser doesn't support Background Sync. This feature works in Chrome and Edge.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-cyan-50 dark:bg-cyan-900/20 border border-cyan-200 dark:border-cyan-800 rounded-lg p-6 mb-6">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <div className="w-8 h-8 bg-cyan-100 dark:bg-cyan-800 rounded-full flex items-center justify-center">
            <span className="text-cyan-600 dark:text-cyan-400 text-lg">🔄</span>
          </div>
        </div>
        <div className="ml-4 flex-1">
          <h3 className="text-lg font-semibold text-cyan-900 dark:text-cyan-100 mb-4">Background Sync</h3>

          <div className="space-y-4">
            {/* Connection Status */}
            <div
              className={`p-3 rounded-lg ${
                isOnline ? "bg-green-100 dark:bg-green-800/30" : "bg-red-100 dark:bg-red-800/30"
              }`}
            >
              <div className="flex items-center">
                <div className={`w-3 h-3 rounded-full mr-2 ${isOnline ? "bg-green-500" : "bg-red-500"}`}></div>
                <span
                  className={`text-sm font-medium ${
                    isOnline ? "text-green-800 dark:text-green-200" : "text-red-800 dark:text-red-200"
                  }`}
                >
                  {isOnline ? "Online" : "Offline"}
                </span>
              </div>
            </div>

            {/* Add Data Form */}
            <div className="bg-cyan-100 dark:bg-cyan-800/30 border border-cyan-300 dark:border-cyan-600 rounded-lg p-4">
              <h4 className="font-semibold text-cyan-900 dark:text-cyan-100 mb-3">Add Data to Sync</h4>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-cyan-700 dark:text-cyan-300 mb-1">
                    Data to Sync
                  </label>
                  <input
                    type="text"
                    value={newData}
                    onChange={(e) => setNewData(e.target.value)}
                    className="w-full px-3 py-2 border border-cyan-300 dark:border-cyan-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent dark:bg-cyan-900/20 dark:text-cyan-100"
                    placeholder="Enter data to sync when online"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={addPendingData}
                    disabled={!newData.trim()}
                    className="bg-cyan-600 hover:bg-cyan-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    Add to Sync Queue
                  </button>
                  <button
                    onClick={simulateOfflineAction}
                    className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    Simulate Offline Action
                  </button>
                </div>
              </div>
            </div>

            {/* Pending Data */}
            <div className="bg-cyan-100 dark:bg-cyan-800/30 border border-cyan-300 dark:border-cyan-600 rounded-lg p-4">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-semibold text-cyan-900 dark:text-cyan-100">
                  Pending Sync Data ({pendingData.length})
                </h4>
                {pendingData.length > 0 && (
                  <button
                    onClick={clearPendingData}
                    className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200 text-sm font-medium"
                  >
                    Clear All
                  </button>
                )}
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto">
                {pendingData.map((item) => (
                  <div key={item.id} className="bg-cyan-50 dark:bg-cyan-900/50 p-3 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-cyan-800 dark:text-cyan-200">
                          {item.type === "offline-action" ? "Offline Action" : "Text Data"}
                        </div>
                        <div className="text-xs text-cyan-600 dark:text-cyan-400 truncate">{item.data}</div>
                        <div className="text-xs text-cyan-500 dark:text-cyan-500">
                          {new Date(item.timestamp).toLocaleString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-2">
                        {item.synced ? (
                          <span className="text-green-600 dark:text-green-400 text-xs">✓ Synced</span>
                        ) : (
                          <button
                            onClick={() => retrySync(item.id)}
                            className="text-cyan-600 dark:text-cyan-400 hover:text-cyan-800 dark:hover:text-cyan-200 text-xs font-medium"
                          >
                            Retry
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {pendingData.length === 0 && (
                  <p className="text-cyan-600 dark:text-cyan-400 text-sm text-center py-4">No pending sync data</p>
                )}
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-blue-50 dark:bg-blue-800/30 border border-blue-200 dark:border-blue-600 rounded-lg p-4">
              <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">How to Test</h4>
              <ol className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                <li>1. Add some data while online</li>
                <li>2. Go offline (disconnect internet)</li>
                <li>3. Add more data (it will be queued)</li>
                <li>4. Go back online - data will sync automatically</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
