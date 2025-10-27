"use client";
import { useState, useEffect } from "react";

interface Position {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

export function GeolocationTracker() {
  const [isSupported, setIsSupported] = useState(false);
  const [position, setPosition] = useState<Position | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [watchId, setWatchId] = useState<number | null>(null);
  const [positions, setPositions] = useState<Position[]>([]);

  useEffect(() => {
    // Check if geolocation is supported
    if ("geolocation" in navigator) {
      setIsSupported(true);
    }
  }, []);

  const getCurrentPosition = () => {
    if (!isSupported) return;

    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const newPosition: Position = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          timestamp: pos.timestamp,
        };
        setPosition(newPosition);
      },
      (err) => {
        setError(getErrorMessage(err.code));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      }
    );
  };

  const startTracking = () => {
    if (!isSupported || isTracking) return;

    setError(null);
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        const newPosition: Position = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          timestamp: pos.timestamp,
        };
        setPosition(newPosition);
        setPositions((prev) => [...prev, newPosition]);
      },
      (err) => {
        setError(getErrorMessage(err.code));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
    setWatchId(id);
    setIsTracking(true);
  };

  const stopTracking = () => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
      setIsTracking(false);
    }
  };

  const clearPositions = () => {
    setPositions([]);
  };

  const shareLocation = async () => {
    if (!position) return;

    const locationText = `I'm at ${position.latitude.toFixed(6)}, ${position.longitude.toFixed(
      6
    )} (Accuracy: ${Math.round(position.accuracy)}m)`;
    const mapsUrl = `https://www.google.com/maps?q=${position.latitude},${position.longitude}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "My Location",
          text: locationText,
          url: mapsUrl,
        });
      } catch (error) {
        console.error("Error sharing location:", error);
      }
    } else {
      // Fallback to copying to clipboard
      try {
        await navigator.clipboard.writeText(`${locationText}\n${mapsUrl}`);
        alert("Location copied to clipboard!");
      } catch (error) {
        console.error("Error copying to clipboard:", error);
      }
    }
  };

  const getErrorMessage = (code: number): string => {
    switch (code) {
      case 1:
        return "Permission denied. Please enable location access.";
      case 2:
        return "Position unavailable. Please check your location settings.";
      case 3:
        return "Request timeout. Please try again.";
      default:
        return "An unknown error occurred.";
    }
  };

  const formatTimestamp = (timestamp: number): string => {
    return new Date(timestamp).toLocaleString();
  };

  if (!isSupported) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 mb-6">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-red-100 dark:bg-red-800 rounded-full flex items-center justify-center">
              <span className="text-red-600 dark:text-red-400 text-lg">📍</span>
            </div>
          </div>
          <div className="ml-4">
            <h3 className="text-lg font-semibold text-red-900 dark:text-red-100 mb-2">Geolocation Not Supported</h3>
            <p className="text-red-700 dark:text-red-300">
              Your browser doesn't support geolocation. Please use a modern browser with location services.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-6 mb-6">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <div className="w-8 h-8 bg-orange-100 dark:bg-orange-800 rounded-full flex items-center justify-center">
            <span className="text-orange-600 dark:text-orange-400 text-lg">📍</span>
          </div>
        </div>
        <div className="ml-4 flex-1">
          <h3 className="text-lg font-semibold text-orange-900 dark:text-orange-100 mb-4">Geolocation Tracker</h3>

          {error && (
            <div className="mb-4 p-3 bg-red-100 dark:bg-red-800/30 border border-red-300 dark:border-red-600 rounded-lg">
              <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            <div className="flex gap-3">
              <button
                onClick={getCurrentPosition}
                disabled={isTracking}
                className="bg-orange-600 hover:bg-orange-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Get Current Location
              </button>

              {!isTracking ? (
                <button
                  onClick={startTracking}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  Start Tracking
                </button>
              ) : (
                <button
                  onClick={stopTracking}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  Stop Tracking
                </button>
              )}
            </div>

            {position && (
              <div className="bg-orange-100 dark:bg-orange-800/30 border border-orange-300 dark:border-orange-600 rounded-lg p-4">
                <h4 className="font-semibold text-orange-900 dark:text-orange-100 mb-2">Current Position</h4>
                <div className="space-y-1 text-sm">
                  <p className="text-orange-800 dark:text-orange-200">
                    <strong>Latitude:</strong> {position.latitude.toFixed(6)}
                  </p>
                  <p className="text-orange-800 dark:text-orange-200">
                    <strong>Longitude:</strong> {position.longitude.toFixed(6)}
                  </p>
                  <p className="text-orange-800 dark:text-orange-200">
                    <strong>Accuracy:</strong> {Math.round(position.accuracy)} meters
                  </p>
                  <p className="text-orange-800 dark:text-orange-200">
                    <strong>Time:</strong> {formatTimestamp(position.timestamp)}
                  </p>
                </div>

                <div className="mt-3 flex gap-2">
                  <a
                    href={`https://www.google.com/maps?q=${position.latitude},${position.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm font-medium transition-colors"
                  >
                    Open in Maps
                  </a>
                  <button
                    onClick={shareLocation}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded text-sm font-medium transition-colors"
                  >
                    Share Location
                  </button>
                </div>
              </div>
            )}

            {positions.length > 0 && (
              <div className="bg-orange-100 dark:bg-orange-800/30 border border-orange-300 dark:border-orange-600 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-semibold text-orange-900 dark:text-orange-100">
                    Tracking History ({positions.length} positions)
                  </h4>
                  <button
                    onClick={clearPositions}
                    className="text-orange-600 dark:text-orange-400 hover:text-orange-800 dark:hover:text-orange-200 text-sm font-medium"
                  >
                    Clear
                  </button>
                </div>
                <div className="max-h-40 overflow-y-auto space-y-2">
                  {positions
                    .slice(-10)
                    .reverse()
                    .map((pos, index) => (
                      <div
                        key={index}
                        className="text-xs text-orange-700 dark:text-orange-300 bg-orange-50 dark:bg-orange-900/50 p-2 rounded"
                      >
                        <div>
                          {pos.latitude.toFixed(4)}, {pos.longitude.toFixed(4)}
                          <span className="ml-2">(±{Math.round(pos.accuracy)}m)</span>
                        </div>
                        <div className="text-orange-600 dark:text-orange-400">{formatTimestamp(pos.timestamp)}</div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
