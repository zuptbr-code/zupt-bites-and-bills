// Zupt — service worker do app instalável (fonte da verdade, seção 8, Etapa 8).
// Nada é guardado no celular: cada tela vem sempre da versão mais nova publicada.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (event) => {
  // Only the pages pass here, straight to the internet; photos and files go as usual.
  if (event.request.mode !== "navigate") return;
  event.respondWith(fetch(event.request));
});
