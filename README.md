# PWA Demo App

A comprehensive Progressive Web App (PWA) built with Next.js that demonstrates all modern PWA features and capabilities.

## 🚀 Features

### Core PWA Features

- **Web App Manifest** - Makes the app installable on devices
- **Service Worker** - Enables offline functionality and caching
- **Offline Support** - Works without internet connection
- **Install Prompt** - Native-like installation experience
- **App Shortcuts** - Quick access to specific features

### Advanced PWA Features

- **Push Notifications** - Real-time notifications even when app is closed
- **Background Sync** - Sync data when connection is restored
- **Web Share API** - Native sharing capabilities
- **Camera Access** - Capture photos and share them
- **Geolocation** - Location tracking and mapping
- **Storage Management** - IndexedDB and localStorage management
- **Update Notifications** - Automatic app updates

## 🛠️ Technologies Used

- **Next.js 16** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Service Workers** - Offline functionality
- **Web APIs** - Modern browser APIs
- **Web Push** - Push notifications

## 📱 PWA Capabilities Demonstrated

### 1. Installation

- Custom install prompt with beforeinstallprompt event
- iOS-specific installation instructions
- App shortcuts for quick access
- Standalone display mode

### 2. Offline Functionality

- Service worker with caching strategies
- Offline page fallback
- Background sync for queued data
- Cache-first and network-first strategies

### 3. Push Notifications

- VAPID key configuration
- Permission handling
- Custom notification actions
- Background notification handling

### 4. Web Share API

- Text and URL sharing
- File sharing capabilities
- Native share sheet integration
- Fallback for unsupported browsers

### 5. Camera Integration

- getUserMedia API
- Photo capture and preview
- Download and share functionality
- Error handling for permissions

### 6. Geolocation

- Current position tracking
- Continuous location monitoring
- Accuracy reporting
- Maps integration
- Location sharing

### 7. Storage Management

- IndexedDB operations
- localStorage management
- Storage quota monitoring
- Data persistence

### 8. Background Sync

- Offline data queuing
- Automatic sync when online
- Retry mechanisms
- Connection status monitoring

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm

### Installation

1. Clone the repository

```bash
git clone <repository-url>
cd next-pwa
```

2. Install dependencies

```bash
pnpm install
```

3. Set up environment variables

```bash
cp .env.example .env.local
```

Add your VAPID keys for push notifications:

```env
NEXT_PUBLIC_VAPID_PUBLIC_KEY=your_public_key
VAPID_PRIVATE_KEY=your_private_key
```

4. Run the development server

```bash
pnpm dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

### Building for Production

```bash
pnpm build
pnpm start
```

## 🔧 Configuration

### VAPID Keys for Push Notifications

1. Generate VAPID keys:

```bash
npx web-push generate-vapid-keys
```

2. Add the keys to your environment variables:

```env
NEXT_PUBLIC_VAPID_PUBLIC_KEY=your_public_key
VAPID_PRIVATE_KEY=your_private_key
```

### Service Worker

The service worker is located at `/public/sw.js` and includes:

- Static asset caching
- Dynamic content caching
- Background sync
- Push notification handling
- Offline fallbacks

### Web App Manifest

The manifest is generated at `/src/app/manifest.ts` and includes:

- App metadata
- Icons and shortcuts
- Display preferences
- Theme colors

## 📱 Testing PWA Features

### Installation Testing

1. Open the app in Chrome/Edge
2. Look for the install prompt
3. Click "Install" to add to home screen
4. Test app shortcuts

### Offline Testing

1. Open the app
2. Disconnect from internet
3. Navigate around - should work offline
4. Reconnect - background sync should trigger

### Push Notifications

1. Click "Subscribe to Notifications"
2. Grant permission
3. Send test notification
4. Close app and send notification

### Camera Testing

1. Click "Start Camera"
2. Grant camera permission
3. Capture photos
4. Test download and share

### Geolocation Testing

1. Click "Get Current Location"
2. Grant location permission
3. Test tracking mode
4. Test location sharing

## 🌐 Browser Support

- **Chrome/Edge** - Full PWA support
- **Firefox** - Most features supported
- **Safari** - Limited PWA support
- **Mobile Browsers** - Varies by platform

## 📚 Learning Resources

- [PWA Documentation](https://web.dev/progressive-web-apps/)
- [Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [Web App Manifest](https://developer.mozilla.org/en-US/docs/Web/Manifest)
- [Push Notifications](https://web.dev/push-notifications-overview/)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Web.dev for PWA documentation
- MDN for Web API documentation
- All contributors and testers
