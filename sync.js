/* ═══════════════════════════════════════════════════════════════════
   sync.js — связь с сервером + ОЧЕРЕДЬ несинхронизированных действий.
   • Кнопка-статус поверх всего (во всех режимах): 🟢 онлайн / 🔴 оффлайн.
   • Модалка: статус, счётчик и список несинхронизированных действий,
     кнопка «Синхронизировать», «Скачать офлайн-версию» (в кэш).
   • Всё сохраняется в localStorage и уходит на сервер, когда связь есть.
   Экспорт: window.DICESYNC
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var SUPA = { url: 'https://udemicurbreqxssiodts.supabase.co', key: 'sb_publishable_VXBpYy7p9T5BFhjCSXe8lw__bQNJAlU' };
  /* API-база: localStorage.diceApiProxy → автопоиск /supa на своём домене → Supabase напрямую */
  var _apiReady = (function () {
    try { var ov = localStorage.getItem('diceApiProxy'); if (ov) { SUPA.url = String(ov).replace(/\/+$/, ''); return Promise.resolve(); } } catch (e) {}
    if (typeof location === 'undefined' || !/^https?:/.test(location.protocol)) return Promise.resolve();
    var base = location.origin + '/supa';
    return new Promise(function (res) {
      var done = false, t = setTimeout(function () { if (!done) { done = true; res(); } }, 1800);
      try { fetch(base + '/rest/v1/', { method: 'GET', cache: 'no-store' }).then(function (r) {
        var ct = ''; try { ct = (r && r.headers && r.headers.get('content-type')) || ''; } catch (e) {}
        if (r && r.status > 0 && r.status < 500 && ct.indexOf('json') >= 0) { SUPA.url = base; try { localStorage.setItem('diceApiProxy', base); } catch (e) {} }
        if (!done) { done = true; clearTimeout(t); res(); }
      }, function () { if (!done) { done = true; clearTimeout(t); res(); } }); } catch (e) { if (!done) { done = true; clearTimeout(t); res(); } }
    });
  })();
  var QKEY = 'diceSyncQueue_v1', LASTKEY = 'diceSyncLast', CACHE = 'dice-offline-v10';
  var BUILD = '29958368';
  var _online = null, _checking = false, _busy = false, _last = 0, _timer = 0, _cachedBuild = null;

  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function uid() { return ls('diceProfileId'); }
  function now() { return Date.now(); }
  function readQ() { try { var a = JSON.parse(ls(QKEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function writeQ(a) { ls(QKEY, JSON.stringify(a)); }
  function tok() { try { var s = ls('diceSession'); if (s) { var j = JSON.parse(s); if (j && j.access_token) return j.access_token; } } catch (e) {} return SUPA.key; }
  try { _last = parseInt(ls(LASTKEY) || '0', 10) || 0; } catch (e) {}

  function fetchTO(url, opts, ms) {
    if (typeof fetch !== 'function') return Promise.reject(new Error('no fetch'));
    opts = opts || {}; ms = ms || 4000; var ctrl = null;
    try { if (typeof AbortController === 'function') { ctrl = new AbortController(); opts.signal = ctrl.signal; } } catch (e) {}
    var p = fetch(url, opts);
    if (ctrl) { var t = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, ms); p = p.then(function (r) { clearTimeout(t); return r; }, function (e) { clearTimeout(t); throw e; }); }
    return p;
  }
  function rest(path, opts) { return _apiReady.then(function () { return doRest(path, opts); }); }
  function doRest(path, opts) {
    opts = opts || {}; var h = { 'apikey': SUPA.key, 'Authorization': 'Bearer ' + tok() };
    if (opts.body) h['Content-Type'] = 'application/json'; if (opts.prefer) h['Prefer'] = opts.prefer;
    return fetchTO(SUPA.url + '/rest/v1' + path, { method: opts.method || 'GET', headers: h, body: opts.body ? JSON.stringify(opts.body) : undefined })
      .then(function (r) { if (!r.ok) return r.text().then(function (t) { throw new Error('HTTP ' + r.status + ' ' + String(t).slice(0, 100)); }); return r.text().then(function (t) { return t ? JSON.parse(t) : null; }); });
  }

  var HANDLERS = {
    win:      function (p) { return rest('/rpc/quest_progress',    { method: 'POST', body: { p_profile: uid(), p_map: p.map } }); },
    tutorial: function (p) { return rest('/rpc/tutorial_progress', { method: 'POST', body: { p_profile: uid(), p_map: p.map } }); },
    nick:     function (p) { return rest('/profiles?id=eq.' + uid(), { method: 'PATCH', prefer: 'return=minimal', body: { nick: p.nick } }); },
    skin:     function (p) { return rest('/profiles?id=eq.' + uid(), { method: 'PATCH', prefer: 'return=minimal', body: { skin: p.skin } }); },
    profile:  function (p) { return rest('/rpc/profile_sync', { method: 'POST', body: p }); }
  };

  /* ── очередь ── */
  function pending() { return readQ(); }
  function add(kind, label, payload) {
    if (!HANDLERS[kind]) { /* неизвестное — всё равно копим как лог */ }
    var a = readQ(); a.push({ id: 'a' + now().toString(36) + Math.random().toString(36).slice(2, 6), kind: kind, label: label || kind, ts: now(), payload: payload || {} });
    writeQ(a); updateUI();
    if (_online !== false) setTimeout(flush, 400);
    return a.length;
  }
  function flush() {
    if (_busy || _online === false) return Promise.resolve();
    if (!uid()) return Promise.resolve();
    var arr = readQ(); if (!arr.length) return Promise.resolve();
    _busy = true; updateUI();
    return (function run() {
      var q = readQ(); if (!q.length) { _busy = false; _last = now(); ls(LASTKEY, String(_last)); updateUI(); return; }
      var it = q[0], h = HANDLERS[it.kind];
      if (!h) { q.shift(); writeQ(q); return run(); }
      return h(it.payload || {}).then(function () {
        var q2 = readQ(); q2.shift(); writeQ(q2); _last = now(); ls(LASTKEY, String(_last)); updateUI(); return run();
      }).catch(function () { _busy = false; updateUI(); });
    })();
  }

  /* ── связь ── */
  function setOnline(v) {
    var was = _online; _online = v; updateUI();
    try { window.dispatchEvent(new CustomEvent('dicesync', { detail: { online: v } })); } catch (e) {}
    if (v === true && was !== true) setTimeout(flush, 200);
    if (typeof window.onDiceSync === 'function') { try { window.onDiceSync(v); } catch (e) {} }
  }
  var _fail = 0, _retry = 0, _netOnly = false;
  function probeSupa() {   /* сервер игры; любой ответ = связь есть */
    return fetchTO(SUPA.url + '/rest/v1/profiles?select=id&limit=1', { cache: 'no-store', redirect: 'error', headers: { 'apikey': SUPA.key, 'Authorization': 'Bearer ' + SUPA.key } }, 6000)
      .then(function (r) { return !!r; }, function () { return false; });
  }
  function probeNet() {    /* нейтральная проверка: лишь бы запрос ушёл (мобильный оператор может не пускать к supabase) */
    return fetchTO('https://www.gstatic.com/generate_204', { mode: 'no-cors', cache: 'no-store' }, 7000)
      .then(function () { return true; }, function () { return false; });
  }
  function ping() {
    if (_checking) return;
    _checking = true;
    _apiReady.then(function () {
      var navOff = (typeof navigator !== 'undefined' && navigator.onLine === false);
      return probeSupa().then(function (ok) { if (ok) { _netOnly = false; return true; } return probeNet().then(function (n) { _netOnly = !!n; return n; }); })
        .then(function (ok) {
          if (ok) { _fail = 0; setOnline(true); }        /* достучались до сервера или до интернета вообще → онлайн */
          else if (navOff) { setOnline(false); }          /* браузер говорит «нет сети» и оба запроса не прошли */
          else pingFail();
        });
    }).then(function () { _checking = false; });
  }
  function pingFail() {
    _fail++;
    var need = (_online === true) ? 4 : 2;   /* если уже онлайн — терпим 4 обрыва подряд, без «мигания» */
    if (_fail >= need) setOnline(false);
    scheduleRetry(_fail >= need ? 8000 : 3000);
  }
  function scheduleRetry(ms) { try { clearTimeout(_retry); } catch (e) {} _retry = setTimeout(ping, ms || 5000); }
  function isOnline() { return _online === true; }
  function isOffline() { return _online === false; }

  /* ── кэш офлайн-версии ── */
  var _swErr = '';
  function regSW() {
    try {
      if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
      navigator.serviceWorker.register('sw.js').then(function (reg) {
        try { reg.update(); } catch (e) {}
        try { if (reg.waiting) reg.waiting.postMessage('skip'); } catch (e) {}
        if (!navigator.serviceWorker.controller) {
          try {
            navigator.serviceWorker.addEventListener('controllerchange', function () {
              try { if (sessionStorage.getItem('diceSwReloaded')) return; sessionStorage.setItem('diceSwReloaded', '1'); } catch (e) {}
              location.reload();
            });
          } catch (e) {}
        }
      }).catch(function (e) { _swErr = String((e && e.message) || e); });
    } catch (e) { _swErr = String((e && e.message) || e); }
  }
  function saveOfflineFile() {
    toast('💾 Готовлю офлайн-файл…');
    fetch('index.html', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.text(); }).then(function (html) {
      try { html = html.replace(/<script>[\s\S]*?<\/script>/g, function (m) { return /location\.replace\("online\.html"\)/.test(m) ? '' : m; }); } catch (e) {}
      /* чтобы офлайн-файл сразу открывал «Волшебное королевство» */
      try { html = html.replace(/(<body[^>]*>)/i, '$1<script>try{if(!location.search&&!location.hash)location.hash="#kingdom";}catch(e){}<\/script>'); } catch (e) {}
      var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a'); a.href = url; a.download = 'kubiki-offline.html'; a.style.display = 'none';
      document.body.appendChild(a); a.click();
      setTimeout(function () { try { URL.revokeObjectURL(url); a.remove(); } catch (e) {} }, 5000);
      toast('💾 Файл сохранён в «Загрузки» — открой его без интернета');
    }).catch(function () { toast('Не удалось сохранить файл (нужна сеть)'); });
  }
  function swStatus() {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return Promise.resolve('не поддерживается браузером');
    if (navigator.serviceWorker.controller) return Promise.resolve('активен ✅ (офлайн работает)');
    if (/content security policy|CSP/i.test(_swErr)) return Promise.resolve('заблокирован политикой сайта (CSP) → сохрани офлайн-файл ниже');
    if (!navigator.serviceWorker.getRegistration) return Promise.resolve('нет (браузер старый)');
    return navigator.serviceWorker.getRegistration().then(function (reg) {
      if (!reg) return _swErr ? ('ОШИБКА: ' + _swErr) : 'не зарегистрирован — обнови страницу';
      if (reg.installing) return 'устанавливается… обнови страницу';
      if (reg.waiting) return 'ждёт активации — нажми «Сбросить кэш» ниже';
      return 'зарегистрирован, но не контролирует — обнови страницу (или «Сбросить кэш»)';
    }).catch(function () { return 'ошибка проверки'; });
  }
  function hardReset() {
    toast('🧹 Сбрасываю кэш и перезагружаю…');
    var jobs = [];
    try { if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistrations) jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); })); } catch (e) {}
    try { if (typeof caches !== 'undefined') jobs.push(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); })); } catch (e) {}
    try { sessionStorage.removeItem('diceSwReloaded'); } catch (e) {}
    Promise.all(jobs).catch(function () {}).then(function () { setTimeout(function () { location.reload(); }, 800); });
  }
  function openCache() { return caches.keys().then(function (ks) { var m = ks.filter(function (k) { return k.indexOf('dice-offline-') === 0; }); return caches.open(m.sort().pop() || CACHE); }); }
  function cacheOffline() {
    if (typeof caches === 'undefined') { toast('Кэш недоступен в этом браузере'); return Promise.resolve(); }
    var urls = ['./', 'index.html', 'online.html', 'logs.html', 'rules.js', 'tutorial.js', 'kingdom.js', 'mechanics.js', 'sync.js', 'sw.js',
      'v3/anim.js', 'v3/v3units.js',
      'hosm3/units/utils.js', 'hosm3/units/punk.js', 'hosm3/units/police.js', 'hosm3/units/mage.js', 'hosm3/units/yeti.js', 'hosm3/units/rat.js', 'hosm3/units/orc.js',
      'hosm3/engine/weapons.js', 'lib/qrcode.js', 'lib/jsQR.js'];
    try { urls = urls.concat([location.pathname + location.search]); } catch (e) {}
    return openCache().then(function (c) {
      var ok = 0, failed = [];
      return Promise.all(urls.map(function (u) {
        return fetch(u, { cache: 'no-store' }).then(function (r) {
          if (!r || !r.ok) throw new Error(u + ' ' + (r && r.status));
          return c.put(u, r).then(function () { ok++; });
        }).catch(function () { failed.push(u); });
      })).then(function () {
        return c.put('__dice_build__', new Response(String(BUILD), { headers: { 'Content-Type': 'text/plain' } }));
      }).then(function () {
        _cachedBuild = String(BUILD); updateCacheBtn();
        if (failed.length) toast('⬇️ Сохранено ' + ok + '/' + urls.length + '. Без кэша: ' + failed.slice(0, 4).join(', '));
        else toast('⬇️ Офлайн-версия сохранена: ' + ok + '/' + urls.length + ' ✅');
        return ok;
      });
    }).catch(function () { toast('Не удалось сохранить кэш'); });
  }
  function checkCache() {
    try {
      if (typeof caches === 'undefined') return;
      openCache().then(function (c) { return c.match('__dice_build__'); })
        .then(function (r) { return r ? r.text() : null; })
        .then(function (v) { _cachedBuild = v; updateCacheBtn(); })
        .catch(function () {});
    } catch (e) {}
  }
  function updateCacheBtn() {
    var b = document.getElementById('syncCache'); if (!b) return;
    if (_cachedBuild && String(_cachedBuild) !== String(BUILD)) { b.textContent = '⚠️ В кэше старая версия · Скачать'; b.style.borderColor = '#e5564a'; b.style.color = '#ffb3a3'; }
    else if (_cachedBuild) { b.textContent = '✅ Офлайн-версия в кэше (обновить)'; b.style.borderColor = 'rgba(233,200,119,.25)'; b.style.color = '#efe6d6'; }
    else { b.textContent = '⬇️ Скачать офлайн-версию в кэш'; b.style.borderColor = 'rgba(233,200,119,.25)'; b.style.color = '#efe6d6'; }
  }

  /* ── тост ── */
  var _toast;
  function toast(msg) {
    try {
      if (!_toast) { _toast = document.createElement('div'); _toast.className = 'synctoast';
        _toast.style.cssText = 'position:fixed;left:50%;bottom:20px;transform:translateX(-50%);opacity:1;z-index:1000001;background:rgba(20,16,30,.96);border:1px solid rgba(233,200,119,.3);color:#efe6d6;padding:9px 14px;border-radius:12px;font-size:12.5px;max-width:88vw;text-align:center;pointer-events:none';
        document.body.appendChild(_toast); }
      _toast.textContent = msg; _toast.style.display = 'block'; clearTimeout(_toast._t);
      _toast._t = setTimeout(function () { _toast.style.display = 'none'; }, 2400);
    } catch (e) {}
  }

  /* ── UI ── */
  var CSS = '.syncbtn{position:fixed;right:6px;top:4px;z-index:9999;font:inherit;font-size:10.5px;font-weight:800;' +
    'padding:4px 9px;border-radius:20px;border:1px solid rgba(233,200,119,.35);background:rgba(12,10,18,.9);color:#efe6d6;cursor:pointer;display:flex;gap:5px;align-items:center;backdrop-filter:blur(3px)}' +
    '.syncbtn .cnt{background:#e5564a;color:#fff;border-radius:10px;padding:0 5px;font-size:10px}' +
    '.syncbtn.on{border-color:#5fbf7a}.syncbtn.off{border-color:#e5564a}' +
    '.syncmodal{position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(6,4,10,.88);z-index:10000}' +
    '.syncmodal.open{display:flex}' +
    '.syncbox{background:#141221;border:1px solid rgba(233,200,119,.25);border-radius:16px;width:min(400px,94vw);max-height:88vh;display:flex;flex-direction:column;overflow:hidden;color:#efe6d6;font-family:"Segoe UI",system-ui,Arial,sans-serif}' +
    '.synchd{display:flex;align-items:center;gap:8px;padding:11px 14px;border-bottom:1px solid rgba(233,200,119,.2)}' +
    '.synchd h3{margin:0;font-size:15px;color:#e9c877;flex:1}' +
    '.syncx{background:none;border:none;color:#efe6d6;font-size:16px;cursor:pointer}' +
    '.syncbody{padding:12px 14px;display:flex;flex-direction:column;gap:8px;overflow:auto}' +
    '.syncstat{font-size:13px;line-height:1.5}' +
    '.syncstat b{color:#e9c877}' +
    '.synclist{display:flex;flex-direction:column;gap:5px}' +
    '.syncitem{border:1px solid rgba(233,200,119,.2);border-radius:9px;padding:6px 9px;font-size:12px;background:#0f0d18;display:flex;justify-content:space-between;gap:8px}' +
    '.syncitem .t{color:#efe6d6}.syncitem .k{color:#9a8f7e;font-size:11px}' +
    '.syncbtns{padding:10px 14px 14px;display:flex;flex-direction:column;gap:8px}' +
    '.syncb{font:inherit;font-weight:800;font-size:13px;padding:11px;border-radius:11px;cursor:pointer;border:1px solid rgba(233,200,119,.25);background:#1b1830;color:#efe6d6}' +
    '.syncb.on{background:linear-gradient(#f6dfa0,#d8b45c);color:#1a1206;border:none}' +
    '.syncb.stale{border-color:#e5564a;color:#ffb3a3}' +
    '.synctoast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%) translateY(20px);z-index:10001;background:rgba(20,16,30,.96);border:1px solid rgba(233,200,119,.3);color:#efe6d6;padding:9px 14px;border-radius:12px;font-size:12.5px;opacity:0;transition:.25s;pointer-events:none;max-width:88vw;text-align:center}' +
    '.synctoast.show{opacity:1;transform:translateX(-50%) translateY(0)}';

  function statusText() {
    var q = readQ().length;
    var conn = _online === true ? (_netOnly ? '🟢 интернет есть · сервер игры не отвечает' : '🟢 связь с сервером есть') : (_online === false ? '🔴 нет связи — оффлайн' : '… проверяю связь');
    var sync = q ? (q + ' действий ждут отправки') : 'всё синхронизировано';
    var last = _last ? ('последняя синхронизация: ' + new Date(_last).toLocaleString()) : 'синхронизации ещё не было';
    return '<div>Статус: <b>' + conn + '</b></div><div>Локальное хранилище: <b>' + sync + '</b></div><div class="k cs" style="color:#9a8f7e;font-size:11px">' + last + '</div><div class="k" style="color:#9a8f7e;font-size:11px">офлайн-сервис: <span id="syncSw">…</span></div>';
  }
  function updateUI() {
    try {
      var b = document.getElementById('syncBtn'); if (!b) return;
      var q = readQ().length;
      b.style.borderColor = _online === false ? '#e5564a' : (_online === true ? '#5fbf7a' : 'rgba(233,200,119,.35)');
      b.innerHTML = (_online === false ? '🔴 оффлайн' : (_online === true ? '🟢 онлайн' : '…')) + (q ? (' <span style="background:#e5564a;color:#fff;border-radius:10px;padding:0 5px;font-size:10px">' + q + '</span>') : '');
      var md = document.getElementById('syncModal'); if (md && md.style.display === 'block') renderModal();
    } catch (e) {}
  }
  function renderModal() {
    var st = document.getElementById('syncStatus'); if (st) st.innerHTML = statusText();
    try { swStatus().then(function (t) { var d = document.getElementById('syncSw'); if (d) d.textContent = t; }); } catch (e) {}
    var list = document.getElementById('syncList'); if (!list) return;
    var q = readQ(); list.innerHTML = '';
    if (!q.length) { list.innerHTML = '<div style="color:#9a8f7e;font-size:12px;text-align:center;padding:6px">Нет несинхронизированных действий ✅</div>'; return; }
    var t = document.createElement('div'); t.style.cssText = 'font-size:11.5px;color:#9a8f7e'; t.textContent = 'Не синхронизировано (' + q.length + '):'; list.appendChild(t);
    q.slice(0, 40).forEach(function (it) {
      var d = document.createElement('div');
      d.style.cssText = 'border:1px solid rgba(233,200,119,.2);border-radius:9px;padding:6px 9px;font-size:12px;background:#0f0d18;display:flex;justify-content:space-between;gap:8px';
      d.innerHTML = '<span style="color:#efe6d6">' + escapeHtml(it.label) + '</span><span style="color:#9a8f7e;font-size:11px">' + new Date(it.ts).toLocaleTimeString() + '</span>';
      list.appendChild(d);
    });
    if (q.length > 40) { var m = document.createElement('div'); m.style.cssText = 'color:#9a8f7e;font-size:11px'; m.textContent = '…и ещё ' + (q.length - 40); list.appendChild(m); }
  }
  function escapeHtml(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function openModal() { buildModal(); var md = document.getElementById('syncModal'); if (!md) return; md.style.display = 'block'; renderModal(); ping(); checkCache(); }
  function closeModal() { var md = document.getElementById('syncModal'); if (md) md.style.display = 'none'; }
  var _modalBuilt = false;
  function buildModal() {
    if (_modalBuilt && document.getElementById('syncModal')) return;
    if (typeof document === 'undefined' || !document.body) return;
    var md = document.createElement('div'); md.id = 'syncModal';
    /* компактная шторка снизу: НЕ перекрывает экран и не ловит тапы вне себя */
    md.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:1000000;display:none';
    md.innerHTML = '<div style="background:#141221;border:1px solid rgba(233,200,119,.3);border-radius:16px;max-height:70vh;display:flex;flex-direction:column;overflow:hidden;color:#efe6d6;font-family:Segoe UI,system-ui,Arial,sans-serif;box-shadow:0 12px 34px rgba(0,0,0,.7)">' +
      '<div style="display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid rgba(233,200,119,.2)"><h3 style="margin:0;font-size:14px;color:#e9c877;flex:1">📡 Связь с сервером</h3><button id="syncClose" style="background:none;border:1px solid rgba(233,200,119,.3);border-radius:9px;color:#efe6d6;font-size:14px;cursor:pointer;padding:2px 10px">✕ закрыть</button></div>' +
      '<div style="padding:10px 12px;display:flex;flex-direction:column;gap:8px;overflow:auto"><div id="syncStatus" style="font-size:12.5px;line-height:1.5"></div><div id="syncList" style="display:flex;flex-direction:column;gap:5px"></div></div>' +
      '<div style="padding:8px 12px 12px;display:flex;flex-direction:column;gap:7px">' +
      '<button id="syncGo" style="font:inherit;font-weight:800;font-size:12.5px;padding:10px;border-radius:11px;cursor:pointer;border:none;background:linear-gradient(#f6dfa0,#d8b45c);color:#1a1206">🔄 Синхронизировать сейчас</button>' +
      '<button id="syncOffline" style="font:inherit;font-weight:800;font-size:12.5px;padding:10px;border-radius:11px;cursor:pointer;border:none;background:linear-gradient(#cfe8ff,#79b8f0);color:#06202e">💾 Сохранить офлайн-файл (HTML)</button>' +
      '<button id="syncCache" style="font:inherit;font-weight:800;font-size:12.5px;padding:10px;border-radius:11px;cursor:pointer;border:1px solid rgba(233,200,119,.25);background:#1b1830;color:#efe6d6">⬇️ Обновить файлы в кэше</button>' +
      '<button id="syncRes" style="display:none;font:inherit;font-weight:800;font-size:12.5px;padding:10px;border-radius:11px;cursor:pointer;border:1px solid rgba(233,200,119,.25);background:#1b1830;color:#efe6d6">♻️ Ресурсы · счётчик</button>' +
      '<button id="syncReset" style="font:inherit;font-weight:800;font-size:12.5px;padding:10px;border-radius:11px;cursor:pointer;border:1px solid rgba(229,86,74,.6);background:#2a1416;color:#ffb3a3">🧹 Сбросить кэш и перезагрузить</button>' +
      '</div></div>';
    document.body.appendChild(md);
    var sc = document.getElementById('syncClose'); if (sc) sc.onclick = closeModal;
    var sg = document.getElementById('syncGo'); if (sg) sg.onclick = function () { ping(); flush(); toast('⟳ Синхронизация…'); };
    var sk = document.getElementById('syncCache'); if (sk) sk.onclick = function () { regSW(); cacheOffline(); };
    var so = document.getElementById('syncOffline'); if (so) so.onclick = saveOfflineFile;
    var sr = document.getElementById('syncReset'); if (sr) sr.onclick = hardReset;
    var rbtn = document.getElementById('syncRes');
    if (rbtn && typeof window.DICESYNC_OPEN_RES === 'function') { rbtn.style.display = 'block'; rbtn.onclick = function () { closeModal(); try { window.DICESYNC_OPEN_RES(); } catch (e) {} }; }
    _modalBuilt = true;
  }

  function mount() {
    if (typeof document === 'undefined' || !document.body) return;
    var b = document.getElementById('syncBtn');
    if (!b) {
      b = document.createElement('button'); b.id = 'syncBtn'; b.type = 'button';
      b.style.cssText = 'position:fixed;right:8px;top:4px;z-index:999999;font:inherit;font-size:11px;font-weight:800;padding:5px 10px;border-radius:20px;border:1px solid rgba(233,200,119,.35);background:rgba(12,10,18,.94);color:#efe6d6;cursor:pointer;white-space:nowrap';
      document.body.appendChild(b);
    }
    if (b._syncBound) { updateUI(); return; }
    b._syncBound = true; b.onclick = openModal;
    updateCacheBtn(); checkCache(); updateUI();
  }

  function start() {
    try { mount(); } catch (e) {}
    try { regSW(); } catch (e) {}
    try {
      if (typeof window !== 'undefined') {
        window.addEventListener('online', function () { ping(); });
        window.addEventListener('offline', function () { ping(); });
        window.addEventListener('focus', function () { ping(); });
      }
      if (typeof document !== 'undefined' && document.addEventListener) {
        document.addEventListener('visibilitychange', function () { try { if (!document.hidden) ping(); } catch (e) {} });
      }
      ping();
      _timer = setInterval(function () { if (typeof document !== 'undefined' && document.hidden) return; ping(); }, 20000);
    } catch (e) {}
  }

  var API = { mount: mount, start: start, add: add, pending: pending, flush: flush, ping: ping, isOnline: isOnline, isOffline: isOffline, cacheOffline: cacheOffline, toast: toast, online: function () { return _online; } };
  if (typeof window !== 'undefined') window.DICESYNC = API;
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  }
})();
