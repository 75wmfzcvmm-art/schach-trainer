// Ergänzung zum erzeugten Service Worker: Reste der alten App entfernen.
// Läuft noch der alte Service Worker (Caches „schach-trainer-vN“), sofort übernehmen –
// die alte Seite kann den Hinweis „Neue Version“ nicht anzeigen.
const OLD = /^schach-trainer-v\d+$/;
self.addEventListener("install", event => {
  event.waitUntil(caches.keys().then(keys => (keys.some(k => OLD.test(k)) ? self.skipWaiting() : undefined)));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => OLD.test(k)).map(k => caches.delete(k)))));
});
