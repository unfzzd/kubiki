/* sw.js — офлайн «Кубики». ПРЕД-КЭШ всего шелла на install + сеть-first для остального.
   Навигация офлайн отдаётся из кэша (по пути без query), иначе — index.html/online.html, иначе запасная страница. */
'use strict';
var CACHE = 'dice-offline-v10';
var SHELL = ['./', 'index.html', 'online.html', 'logs.html', 'rules.js', 'tutorial.js', 'kingdom.js', 'mechanics.js', 'sync.js', 'sw.js',
  'v3/anim.js', 'v3/v3units.js',
  'hosm3/units/utils.js', 'hosm3/units/punk.js', 'hosm3/units/police.js', 'hosm3/units/mage.js', 'hosm3/units/yeti.js', 'hosm3/units/rat.js', 'hosm3/units/orc.js',
  'hosm3/engine/weapons.js', 'lib/qrcode.js', 'lib/jsQR.js'];

var FALLBACK = '<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<title>Кубики · офлайн</title><body style="margin:0;background:#0a0910;color:#efe6d6;font-family:system-ui,Arial;display:flex;align-items:center;justify-content:center;height:100vh;text-align:center">' +
  '<div><div style="font-size:44px">🎲</div><h2>Нет сети</h2><p style="color:#9a8f7e">Эта страница ещё не в офлайн-кэше.<br>Открой её с интернетом и нажми «Скачать офлайн-версию в кэш».</p>' +
  '<p><a href="./" style="color:#e9c877">На главную</a> · <a href="online.html" style="color:#e9c877">Меню</a></p>' +
  '<script>if(navigator.onLine)setTimeout(function(){location.reload();},1200);</script>' +
  '</div></body></html>';

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil((function () {
    return caches.open(CACHE).then(function (c) {
      return Promise.all(SHELL.map(function (u) { return c.add(new Request(u, { cache: 'reload' })).catch(function () {}); }));
    });
  })());
});
self.addEventListener('activate', function (e) {
  e.waitUntil((function () {
    return caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { if (k !== CACHE) return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); });
  })());
});

self.addEventListener('message', function (e) { if (e.data === 'skip') { try { self.skipWaiting(); } catch (_) {} } });

function withTimeout(p, ms) {
  return new Promise(function (res, rej) {
    var done = false;
    var t = setTimeout(function () { if (!done) { done = true; rej(new Error('timeout')); } }, ms);
    p.then(function (v) { if (!done) { done = true; clearTimeout(t); res(v); } },
           function (e) { if (!done) { done = true; clearTimeout(t); rej(e); } });
  });
}
function firstOf(list, cache) {
  if (!list.length) return Promise.resolve(null);
  return cache.match(list[0]).then(function (r) { return r || firstOf(list.slice(1), cache); });
}
function offlineResponse(req, cache) {
  var bare = req.url;
  try { var u = new URL(req.url); bare = u.origin + u.pathname; } catch (_) {}
  return cache.match(req).then(function (r) { return r || cache.match(bare); })
    .then(function (r) {
      if (r) return r;
      if (req.mode === 'navigate') {
        var isMenu = /online|logs/i.test(bare);
        return firstOf(isMenu ? ['online.html', 'index.html', './'] : ['index.html', 'online.html', './'], cache)
          .then(function (x) { return x || new Response(FALLBACK, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }); });
      }
      return new Response('', { status: 504, statusText: 'offline' });
    });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url; try { url = new URL(req.url); } catch (_) { return; }
  if (url.origin !== self.location.origin) return;        /* чужие домены (Supabase) — не трогаем */
  if (url.pathname.indexOf('/supa/') === 0) return;      /* прокси к API — не кэшируем */
  e.respondWith((function () {
    return caches.open(CACHE).then(function (cache) {
      function ok(res) { try { if (res && res.ok && res.type === 'basic') cache.put(req, res.clone()); } catch (_) {} return res; }
      return withTimeout(fetch(req), 9000).then(ok).catch(function () {
        return withTimeout(fetch(req), 9000).then(ok).catch(function () { return offlineResponse(req, cache); });
      });
    });
  })());
});
