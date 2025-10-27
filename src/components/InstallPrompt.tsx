'use client'
import { useEffect, useState } from "react"

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed'
    platform: string
  }>
  prompt(): Promise<void>
}

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isIOS, setIsIOS] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)
  const [showInstallPrompt, setShowInstallPrompt] = useState(false)
 
  useEffect(() => {
    // Check if running on iOS
    setIsIOS(
      /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window).MSStream
    )
 
    // Check if app is already installed
    setIsStandalone(window.matchMedia('(display-mode: standalone)').matches)
    
    // Check if app was launched from home screen
    const isLaunchedFromHomeScreen = window.navigator.standalone === true
    setIsInstalled(isStandalone || isLaunchedFromHomeScreen)

    // Listen for beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setShowInstallPrompt(true)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)

    // Listen for app installed event
    window.addEventListener('appinstalled', () => {
      setIsInstalled(true)
      setShowInstallPrompt(false)
      setDeferredPrompt(null)
    })

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    }
  }, [])
 
  const handleInstallClick = async () => {
    if (!deferredPrompt) return

    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt')
    } else {
      console.log('User dismissed the install prompt')
    }
    
    setDeferredPrompt(null)
    setShowInstallPrompt(false)
  }

  const handleDismiss = () => {
    setShowInstallPrompt(false)
    // Store dismissal in localStorage to avoid showing again immediately
    localStorage.setItem('install-prompt-dismissed', Date.now().toString())
  }

  // Don't show if already installed
  if (isInstalled) {
    return null
  }

  // Check if user recently dismissed the prompt
  const dismissedTime = localStorage.getItem('install-prompt-dismissed')
  const oneDayAgo = Date.now() - (24 * 60 * 60 * 1000)
  if (dismissedTime && parseInt(dismissedTime) > oneDayAgo && !showInstallPrompt) {
    return null
  }
 
  return (
    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6 mb-6">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <div className="w-8 h-8 bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center">
            <span className="text-blue-600 dark:text-blue-400 text-lg">📱</span>
          </div>
        </div>
        <div className="ml-4 flex-1">
          <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-2">
            Install PWA Demo App
          </h3>
          <p className="text-blue-700 dark:text-blue-300 mb-4">
            Install this app on your device for a better experience with offline support and native-like features.
          </p>
          
          {deferredPrompt && (
            <div className="flex gap-3">
              <button
                onClick={handleInstallClick}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Install App
              </button>
              <button
                onClick={handleDismiss}
                className="bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Maybe Later
              </button>
            </div>
          )}

          {isIOS && (
            <div className="mt-4 p-4 bg-blue-100 dark:bg-blue-800/30 rounded-lg">
              <p className="text-blue-800 dark:text-blue-200 text-sm">
                <strong>iOS Users:</strong> To install this app, tap the share button
                <span className="mx-1">⎋</span>
                and then "Add to Home Screen"
                <span className="mx-1">➕</span>
              </p>
            </div>
          )}

          {!deferredPrompt && !isIOS && (
            <div className="mt-4 p-4 bg-yellow-100 dark:bg-yellow-800/30 rounded-lg">
              <p className="text-yellow-800 dark:text-yellow-200 text-sm">
                <strong>Install not available:</strong> Your browser doesn't support the install prompt. 
                Try using Chrome, Edge, or Samsung Internet on Android, or use the browser menu to "Add to Home Screen".
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
 
