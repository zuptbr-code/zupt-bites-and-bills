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
// Etapa 96 (plano do aviso do entregador): o aviso do entregador de novo (o Chamar de novo e o
// aviso de teste) toca e vibra de novo, onde o celular deixa. O da loja e o do cliente, como antes.
self.addEventListener("push", (event) => {
  let aviso = {};
  try {
    aviso = event.data ? event.data.json() : {};
  } catch {
    aviso = {};
  }
  const options = {
    body: aviso.body || "",
    tag: aviso.tag,
    icon: "/icon-192.png",
    // 7.289: o cantinho do aviso usa só o formato da imagem; o Z branco, sem o quadrado verde.
    badge: "/badge-96.png",
    data: { url: aviso.url || "/" },
  };
  if (typeof aviso.tag === "string" && aviso.tag.startsWith("zupt-entregador-")) {
    options.renotify = true;
    options.vibrate = [300, 150, 300, 150, 300];
  }
  event.waitUntil(self.registration.showNotification(aviso.title || "Zupz", options));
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
