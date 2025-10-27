"use client";
import { useState } from "react";

export function WebShareAPI() {
  const [shareText, setShareText] = useState("Check out this amazing PWA demo!");
  const [shareUrl, setShareUrl] = useState(window.location.href);
  const [isSupported, setIsSupported] = useState(false);

  useState(() => {
    setIsSupported("share" in navigator);
  });

  const handleShare = async () => {
    if (!isSupported) return;

    try {
      await navigator.share({
        title: "PWA Demo App",
        text: shareText,
        url: shareUrl,
      });
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        console.error("Error sharing:", error);
        alert("Failed to share. Please try again.");
      }
    }
  };

  const handleShareFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !isSupported) return;

    try {
      await navigator.share({
        title: "Shared File",
        text: "Check out this file!",
        files: [file],
      });
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        console.error("Error sharing file:", error);
        alert("Failed to share file. Please try again.");
      }
    }
  };

  if (!isSupported) {
    return (
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6 mb-6">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-yellow-100 dark:bg-yellow-800 rounded-full flex items-center justify-center">
              <span className="text-yellow-600 dark:text-yellow-400 text-lg">📤</span>
            </div>
          </div>
          <div className="ml-4">
            <h3 className="text-lg font-semibold text-yellow-900 dark:text-yellow-100 mb-2">
              Web Share API Not Supported
            </h3>
            <p className="text-yellow-700 dark:text-yellow-300">
              Your browser doesn't support the Web Share API. This feature works on mobile browsers and some desktop
              browsers.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-6 mb-6">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <div className="w-8 h-8 bg-purple-100 dark:bg-purple-800 rounded-full flex items-center justify-center">
            <span className="text-purple-600 dark:text-purple-400 text-lg">📤</span>
          </div>
        </div>
        <div className="ml-4 flex-1">
          <h3 className="text-lg font-semibold text-purple-900 dark:text-purple-100 mb-4">Web Share API</h3>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="share-text"
                className="block text-sm font-medium text-purple-700 dark:text-purple-300 mb-1"
              >
                Share Text
              </label>
              <input
                id="share-text"
                type="text"
                value={shareText}
                onChange={(e) => setShareText(e.target.value)}
                className="w-full px-3 py-2 border border-purple-300 dark:border-purple-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-purple-900/20 dark:text-purple-100"
              />
            </div>

            <div>
              <label
                htmlFor="share-url"
                className="block text-sm font-medium text-purple-700 dark:text-purple-300 mb-1"
              >
                Share URL
              </label>
              <input
                id="share-url"
                type="url"
                value={shareUrl}
                onChange={(e) => setShareUrl(e.target.value)}
                className="w-full px-3 py-2 border border-purple-300 dark:border-purple-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-purple-900/20 dark:text-purple-100"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleShare}
                className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Share Content
              </button>
            </div>

            <div className="border-t border-purple-200 dark:border-purple-700 pt-4">
              <label
                htmlFor="share-file"
                className="block text-sm font-medium text-purple-700 dark:text-purple-300 mb-2"
              >
                Share File
              </label>
              <input
                id="share-file"
                type="file"
                onChange={handleShareFile}
                className="block w-full text-sm text-purple-700 dark:text-purple-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-purple-100 file:text-purple-700 hover:file:bg-purple-200 dark:file:bg-purple-800 dark:file:text-purple-300 dark:hover:file:bg-purple-700"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
