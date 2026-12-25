/* Service worker de Kraken Musique : garde l'application (jamais les sons, qui sont dans le stockage
   de l'appareil) pour qu'elle s'ouvre sans réseau. Ne fonctionne qu'en https ou sur localhost.
   Changer VERSION à chaque mise en ligne. Les caches de l'autre application (Musique du match),
   qui partage la même adresse github.io, ne sont jamais touchés : seuls ceux qui commencent par « kraken- ». */
var VERSION = "kraken-1.3";
var COQUE = ["./", "index.html", "style.css", "app.js", "logo-kraken.png",
             "polices/BarlowCondensed-700.woff2", "polices/BarlowCondensed-800.woff2",
             "manifest.webmanifest", "icones/icone-180.png", "icones/icone-192.png", "icones/icone-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (c) { return c.addAll(COQUE.map(function (u) { return new Request(u, { cache: "reload" }); })); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (ks) {
      return Promise.all(ks.filter(function (k) { return k.indexOf("kraken-") === 0 && k !== VERSION; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    caches.open(VERSION).then(function (c) {
      return c.match(e.request, { ignoreSearch: true }).then(function (garde) {
        var reseau = fetch(e.request).then(function (net) {
          if (net.ok) c.put(e.request, net.clone());
          return net;
        });
        if (garde) { reseau.catch(function () {}); return garde; }
        return reseau.catch(function () { return c.match("index.html"); });
      });
    })
  );
});
