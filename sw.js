// Benessere Gym: este archivo solo muestra las notificaciones. No guarda copias ni cambia nada de la app.
self.addEventListener('install', function() { self.skipWaiting(); });
self.addEventListener('activate', function(e) { e.waitUntil(self.clients.claim()); });

// Una notificación solo puede abrir la app
function direccion(u) {
  var base = self.registration.scope;
  try { var x = new URL(String(u || ''), base).href; return x.indexOf(base) === 0 ? x : base; } catch (e) { return base; }
}

self.addEventListener('push', function(e) {
  var d = {};
  try { d = (e.data && e.data.json()) || {}; } catch (x) {}
  e.waitUntil(self.registration.showNotification(String(d.t || 'Benessere Gym'), {
    body: String(d.b || ''),
    icon: 'icons/icon-192.png',
    tag: String(d.g || 'benessere'),
    renotify: true,
    data: { u: direccion(d.u) }
  }));
});

self.addEventListener('notificationclick', function(e) {
  e.notification.close();
  var u = direccion(e.notification.data && e.notification.data.u);
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(lista) {
    var propias = lista.filter(function(c) { return c.url.indexOf(self.registration.scope) === 0 && c.url.indexOf('envios.html') === -1; });
    if (!propias.length) return self.clients.openWindow(u);
    var c = propias.filter(function(x) { return x.visibilityState === 'visible'; })[0] || propias[0];
    c.postMessage({ benessere: 'aviso', u: u });
    return c.focus().catch(function() { return self.clients.openWindow(u); });
  }));
});
