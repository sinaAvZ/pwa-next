"use client";
import { useState, useRef, useEffect } from "react";

export function CameraCapture() {
  const [isSupported, setIsSupported] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Check if getUserMedia is supported
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      setIsSupported(true);
    }
  }, []);

  const startCamera = async () => {
    try {
      setError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      setError("Failed to access camera. Please ensure camera permissions are granted.");
      console.error("Camera error:", err);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
      setCapturedImage(null);
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    if (!context) return;

    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convert to data URL
    const imageDataUrl = canvas.toDataURL("image/jpeg", 0.8);
    setCapturedImage(imageDataUrl);
  };

  const downloadPhoto = () => {
    if (!capturedImage) return;

    const link = document.createElement("a");
    link.download = `pwa-camera-${Date.now()}.jpg`;
    link.href = capturedImage;
    link.click();
  };

  const sharePhoto = async () => {
    if (!capturedImage) return;

    try {
      // Convert data URL to blob
      const response = await fetch(capturedImage);
      const blob = await response.blob();
      const file = new File([blob], "photo.jpg", { type: "image/jpeg" });

      if (navigator.share) {
        await navigator.share({
          title: "Photo from PWA Demo",
          text: "Check out this photo I took!",
          files: [file],
        });
      } else {
        // Fallback to download
        downloadPhoto();
      }
    } catch (error) {
      console.error("Error sharing photo:", error);
      downloadPhoto();
    }
  };

  if (!isSupported) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 mb-6">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-red-100 dark:bg-red-800 rounded-full flex items-center justify-center">
              <span className="text-red-600 dark:text-red-400 text-lg">📷</span>
            </div>
          </div>
          <div className="ml-4">
            <h3 className="text-lg font-semibold text-red-900 dark:text-red-100 mb-2">Camera Not Supported</h3>
            <p className="text-red-700 dark:text-red-300">
              Your browser doesn't support camera access. Please use a modern browser with camera permissions.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-lg p-6 mb-6">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-800 rounded-full flex items-center justify-center">
            <span className="text-indigo-600 dark:text-indigo-400 text-lg">📷</span>
          </div>
        </div>
        <div className="ml-4 flex-1">
          <h3 className="text-lg font-semibold text-indigo-900 dark:text-indigo-100 mb-4">Camera Capture</h3>

          {error && (
            <div className="mb-4 p-3 bg-red-100 dark:bg-red-800/30 border border-red-300 dark:border-red-600 rounded-lg">
              <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            {!stream ? (
              <button
                onClick={startCamera}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
              >
                Start Camera
              </button>
            ) : (
              <div className="space-y-4">
                <div className="relative">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full max-w-md mx-auto rounded-lg border border-indigo-200 dark:border-indigo-700"
                  />
                  <canvas ref={canvasRef} className="hidden" />
                </div>

                <div className="flex gap-3 justify-center">
                  <button
                    onClick={capturePhoto}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    📸 Capture Photo
                  </button>
                  <button
                    onClick={stopCamera}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    Stop Camera
                  </button>
                </div>

                {capturedImage && (
                  <div className="space-y-4">
                    <div className="text-center">
                      <h4 className="text-lg font-medium text-indigo-900 dark:text-indigo-100 mb-2">Captured Photo</h4>
                      <img
                        src={capturedImage}
                        alt="Captured"
                        className="max-w-full max-h-64 mx-auto rounded-lg border border-indigo-200 dark:border-indigo-700"
                      />
                    </div>

                    <div className="flex gap-3 justify-center">
                      <button
                        onClick={downloadPhoto}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                      >
                        💾 Download
                      </button>
                      <button
                        onClick={sharePhoto}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                      >
                        📤 Share
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
