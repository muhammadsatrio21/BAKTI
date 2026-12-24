/* Menerima notifikasi pengingat walau BHAKTI sedang ditutup. Tidak menyimpan halaman apa pun. */

const FALLBACK = { title: "Ada pengingat BHAKTI", body: "Ketuk untuk membuka agenda.", url: "/family/care/agenda?jenis=semua" };

self.addEventListener("push", (event) => {
  let message = FALLBACK;
  try {
    message = { ...FALLBACK, ...event.data.json() };
  } catch {
    // Isi tidak terbaca. Browser tetap mewajibkan notifikasi ditampilkan.
  }
  event.waitUntil(
    self.registration.showNotification(message.title, {
      body: message.body,
      tag: message.tag,
      lang: "id",
      icon: "/assets/brand/app-icon-192.png",
      data: { url: message.url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url ?? FALLBACK.url, self.location.origin);
  if (url.origin !== self.location.origin) return;
  event.waitUntil(
    (async () => {
      const [openWindow] = await self.clients.matchAll({ type: "window" });
      if (!openWindow) return self.clients.openWindow(url.href);
      await openWindow.focus();
      return openWindow.navigate(url.href);
    })(),
  );
});
