// Zupt — service worker do app instalável (fonte da verdade, seção 8, Etapa 8).
// Nada é guardado no celular: cada tela vem sempre da versão mais nova publicada. Etapa 54:
// também mostra os avisos com o app fechado.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (event) => {
  // Only the pages pass here, straight to the internet; photos and files go as usual.
  if (event.request.mode !== "navigate") return;
  event.respondWith(fetch(event.request));
});

// Etapa 54: os avisos com o app fechado (pedido novo para a loja, chamado para o entregador).
// Etapa 73 (plano do fechamento final): também as etapas do pedido para o cliente.
self.addEventListener("push", (event) => {
  let aviso = {};
  try {
    aviso = event.data ? event.data.json() : {};
  } catch {
    aviso = {};
  }
  event.waitUntil(
    self.registration.showNotification(aviso.title || "Zupz", {
      body: aviso.body || "",
      tag: aviso.tag,
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      data: { url: aviso.url || "/" },
    }),
  );
});

// Tocar no aviso abre o pedido: numa janela do app já aberta, ou numa nova.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      const open = windows.find((one) => "focus" in one);
      if (open) return open.navigate(url).then((one) => (one || open).focus());
      return self.clients.openWindow(url);
    }),
  );
});
