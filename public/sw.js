// Lightweight Service Worker for ResuMint PWA / Web Shortcut installability
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', () => {
  // Pass-through network strategy; app state is persisted locally in localStorage & IndexedDB
});
