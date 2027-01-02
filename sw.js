/*
  Păstrează jocul pe telefon, ca să meargă fără internet. Rulează doar de la o adresă web.
  VERSIUNE se schimbă cu „npm run versiune”, după orice modificare a fișierelor de mai jos; altfel,
  cei care au jocul instalat rămân cu varianta veche. Un test verifică asta.
*/
const VERSIUNE = "3ccc0f6fb120";
const FISIERE = [
  "./", "index.html", "stil.css", "manifest.webmanifest",
  "js/cazuri.js", "js/reguli.js", "js/motor.js", "js/explicatii.js", "js/surse.js", "js/instructiuni.js", "js/tutorial.js", "js/clasament.js", "js/pictograme.js", "js/interfata.js",
  "pictograme/garda-180.png", "pictograme/garda-192.png", "pictograme/garda-512.png", "pictograme/garda-masca-512.png"
];
const NUME = "garda-" + VERSIUNE;

// Toate fișierele unei versiuni intră odată; dacă unul lipsește, rămâne versiunea dinainte.
self.addEventListener("install", (e) => e.waitUntil(
  caches.open(NUME).then((c) => c.addAll(FISIERE.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())
));

self.addEventListener("activate", (e) => e.waitUntil(
  caches.keys().then((chei) => Promise.all(chei.filter((k) => k.startsWith("garda-") && k !== NUME).map((k) => caches.delete(k))))
    .then(() => self.clients.claim())
));

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(NUME).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
