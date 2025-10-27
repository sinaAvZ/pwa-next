"use client";
import { useState, useEffect } from "react";

interface StorageInfo {
  quota: number;
  usage: number;
  available: number;
}

interface LocalStorageItem {
  key: string;
  value: string;
  size: number;
}

export function StorageManager() {
  const [storageInfo, setStorageInfo] = useState<StorageInfo | null>(null);
  const [localStorageItems, setLocalStorageItems] = useState<LocalStorageItem[]>([]);
  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("");
  const [indexedDBData, setIndexedDBData] = useState<any[]>([]);
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    // Check if storage APIs are supported
    if ("storage" in navigator && "estimate" in navigator.storage) {
      setIsSupported(true);
      updateStorageInfo();
      updateLocalStorageItems();
      loadIndexedDBData();
    }
  }, []);

  const updateStorageInfo = async () => {
    try {
      const estimate = await navigator.storage.estimate();
      if (estimate.quota && estimate.usage) {
        setStorageInfo({
          quota: estimate.quota,
          usage: estimate.usage,
          available: estimate.quota - estimate.usage,
        });
      }
    } catch (error) {
      console.error("Error getting storage info:", error);
    }
  };

  const updateLocalStorageItems = () => {
    const items: LocalStorageItem[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) {
        const value = localStorage.getItem(key) || "";
        items.push({
          key,
          value,
          size: new Blob([value]).size,
        });
      }
    }
    setLocalStorageItems(items);
  };

  const addToLocalStorage = () => {
    if (!newKey.trim() || !newValue.trim()) return;

    try {
      localStorage.setItem(newKey, newValue);
      setNewKey("");
      setNewValue("");
      updateLocalStorageItems();
      updateStorageInfo();
    } catch (error) {
      alert("Failed to add item to localStorage. Storage might be full.");
    }
  };

  const removeFromLocalStorage = (key: string) => {
    localStorage.removeItem(key);
    updateLocalStorageItems();
    updateStorageInfo();
  };

  const clearLocalStorage = () => {
    if (confirm("Are you sure you want to clear all localStorage data?")) {
      localStorage.clear();
      updateLocalStorageItems();
      updateStorageInfo();
    }
  };

  const loadIndexedDBData = async () => {
    try {
      const request = indexedDB.open("PWADemoDB", 1);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains("demoData")) {
          db.createObjectStore("demoData", { keyPath: "id", autoIncrement: true });
        }
      };

      request.onsuccess = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        const transaction = db.transaction(["demoData"], "readonly");
        const store = transaction.objectStore("demoData");
        const getAllRequest = store.getAll();

        getAllRequest.onsuccess = () => {
          setIndexedDBData(getAllRequest.result);
        };
      };
    } catch (error) {
      console.error("Error loading IndexedDB data:", error);
    }
  };

  const addToIndexedDB = async () => {
    if (!newKey.trim() || !newValue.trim()) return;

    try {
      const request = indexedDB.open("PWADemoDB", 1);

      request.onsuccess = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        const transaction = db.transaction(["demoData"], "readwrite");
        const store = transaction.objectStore("demoData");

        store.add({
          key: newKey,
          value: newValue,
          timestamp: Date.now(),
        });

        transaction.oncomplete = () => {
          setNewKey("");
          setNewValue("");
          loadIndexedDBData();
          updateStorageInfo();
        };
      };
    } catch (error) {
      alert("Failed to add item to IndexedDB.");
    }
  };

  const clearIndexedDB = () => {
    if (confirm("Are you sure you want to clear all IndexedDB data?")) {
      const request = indexedDB.deleteDatabase("PWADemoDB");
      request.onsuccess = () => {
        setIndexedDBData([]);
        updateStorageInfo();
      };
    }
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getStoragePercentage = (): number => {
    if (!storageInfo) return 0;
    return (storageInfo.usage / storageInfo.quota) * 100;
  };

  if (!isSupported) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 mb-6">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-red-100 dark:bg-red-800 rounded-full flex items-center justify-center">
              <span className="text-red-600 dark:text-red-400 text-lg">💾</span>
            </div>
          </div>
          <div className="ml-4">
            <h3 className="text-lg font-semibold text-red-900 dark:text-red-100 mb-2">Storage APIs Not Supported</h3>
            <p className="text-red-700 dark:text-red-300">
              Your browser doesn't support the Storage APIs. Please use a modern browser.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-teal-50 dark:bg-teal-900/20 border border-teal-200 dark:border-teal-800 rounded-lg p-6 mb-6">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <div className="w-8 h-8 bg-teal-100 dark:bg-teal-800 rounded-full flex items-center justify-center">
            <span className="text-teal-600 dark:text-teal-400 text-lg">💾</span>
          </div>
        </div>
        <div className="ml-4 flex-1">
          <h3 className="text-lg font-semibold text-teal-900 dark:text-teal-100 mb-4">Storage Manager</h3>

          {storageInfo && (
            <div className="mb-6 bg-teal-100 dark:bg-teal-800/30 border border-teal-300 dark:border-teal-600 rounded-lg p-4">
              <h4 className="font-semibold text-teal-900 dark:text-teal-100 mb-2">Storage Usage</h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-teal-700 dark:text-teal-300">Used:</span>
                  <span className="text-teal-800 dark:text-teal-200">{formatBytes(storageInfo.usage)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-teal-700 dark:text-teal-300">Available:</span>
                  <span className="text-teal-800 dark:text-teal-200">{formatBytes(storageInfo.available)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-teal-700 dark:text-teal-300">Total:</span>
                  <span className="text-teal-800 dark:text-teal-200">{formatBytes(storageInfo.quota)}</span>
                </div>
                <div className="w-full bg-teal-200 dark:bg-teal-700 rounded-full h-2 mt-2">
                  <div
                    className="bg-teal-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${getStoragePercentage()}%` }}
                  ></div>
                </div>
                <div className="text-xs text-teal-600 dark:text-teal-400 text-center">
                  {getStoragePercentage().toFixed(1)}% used
                </div>
              </div>
            </div>
          )}

          <div className="space-y-6">
            {/* Add Data Form */}
            <div className="bg-teal-100 dark:bg-teal-800/30 border border-teal-300 dark:border-teal-600 rounded-lg p-4">
              <h4 className="font-semibold text-teal-900 dark:text-teal-100 mb-3">Add Data</h4>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-teal-700 dark:text-teal-300 mb-1">Key</label>
                  <input
                    type="text"
                    value={newKey}
                    onChange={(e) => setNewKey(e.target.value)}
                    className="w-full px-3 py-2 border border-teal-300 dark:border-teal-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent dark:bg-teal-900/20 dark:text-teal-100"
                    placeholder="Enter key"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-teal-700 dark:text-teal-300 mb-1">Value</label>
                  <input
                    type="text"
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    className="w-full px-3 py-2 border border-teal-300 dark:border-teal-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent dark:bg-teal-900/20 dark:text-teal-100"
                    placeholder="Enter value"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={addToLocalStorage}
                    className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    Add to localStorage
                  </button>
                  <button
                    onClick={addToIndexedDB}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    Add to IndexedDB
                  </button>
                </div>
              </div>
            </div>

            {/* localStorage Data */}
            <div className="bg-teal-100 dark:bg-teal-800/30 border border-teal-300 dark:border-teal-600 rounded-lg p-4">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-semibold text-teal-900 dark:text-teal-100">
                  localStorage ({localStorageItems.length} items)
                </h4>
                <button
                  onClick={clearLocalStorage}
                  className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200 text-sm font-medium"
                >
                  Clear All
                </button>
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {localStorageItems.map((item, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center bg-teal-50 dark:bg-teal-900/50 p-2 rounded"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-teal-800 dark:text-teal-200 truncate">{item.key}</div>
                      <div className="text-xs text-teal-600 dark:text-teal-400 truncate">{item.value}</div>
                    </div>
                    <div className="flex items-center gap-2 ml-2">
                      <span className="text-xs text-teal-500 dark:text-teal-400">{formatBytes(item.size)}</span>
                      <button
                        onClick={() => removeFromLocalStorage(item.key)}
                        className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-200 text-sm"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
                {localStorageItems.length === 0 && (
                  <p className="text-teal-600 dark:text-teal-400 text-sm text-center py-2">No localStorage data</p>
                )}
              </div>
            </div>

            {/* IndexedDB Data */}
            <div className="bg-teal-100 dark:bg-teal-800/30 border border-teal-300 dark:border-teal-600 rounded-lg p-4">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-semibold text-teal-900 dark:text-teal-100">
                  IndexedDB ({indexedDBData.length} items)
                </h4>
                <button
                  onClick={clearIndexedDB}
                  className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200 text-sm font-medium"
                >
                  Clear All
                </button>
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {indexedDBData.map((item, index) => (
                  <div key={index} className="bg-teal-50 dark:bg-teal-900/50 p-2 rounded">
                    <div className="text-sm font-medium text-teal-800 dark:text-teal-200">{item.key}</div>
                    <div className="text-xs text-teal-600 dark:text-teal-400">{item.value}</div>
                    <div className="text-xs text-teal-500 dark:text-teal-400">
                      {new Date(item.timestamp).toLocaleString()}
                    </div>
                  </div>
                ))}
                {indexedDBData.length === 0 && (
                  <p className="text-teal-600 dark:text-teal-400 text-sm text-center py-2">No IndexedDB data</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
