/* Service worker de Kraken Musique : garde l'application (jamais les sons, qui sont dans le stockage
   de l'appareil) pour qu'elle s'ouvre sans réseau. Ne fonctionne qu'en https ou sur localhost.
   Changer VERSION à chaque mise en ligne : c'est la seule chose qui déclenche une mise à jour.
   La nouvelle version se prépare en entier, puis prend la place à la prochaine ouverture, quand l'appli a été
   fermée complètement. Jamais au milieu d'une ouverture : on ne mélange pas deux versions.
   Les caches de l'autre application (Musique du match), qui partage la même adresse github.io, ne sont
   jamais touchés : seuls ceux qui commencent par « kraken- ». */
var VERSION = "kraken-1.4.3";
var COQUE = ["./", "index.html", "style.css", "app.js", "logo-kraken.png",
             "polices/BarlowCondensed-700.woff2", "polices/BarlowCondensed-800.woff2",
             "manifest.webmanifest", "icones/icone-180.png", "icones/icone-192.png", "icones/icone-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (c) { return c.addAll(COQUE.map(function (u) { return new Request(u, { cache: "reload" }); })); })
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
        return garde || fetch(e.request).catch(function () { return c.match("index.html"); });
      });
    })
  );
});
