/* NOMA Training — rendu du contenu et calculateurs. Aucune dépendance, aucune donnée envoyée. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  var CHEV = '<svg class="term__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

  /* ======================= Formatage ======================= */
  var pad = function (n) { return String(n).padStart(2, '0'); };
  function fmtPace(minPerKm) { // 5.5 -> "5:30"
    var total = Math.round(minPerKm * 60);
    return Math.floor(total / 60) + ':' + pad(total % 60);
  }
  function fmtTime(sec) {
    sec = Math.round(sec);
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return h > 0 ? h + ':' + pad(m) + ':' + pad(s) : m + ':' + pad(s);
  }
  function parseNum(v) { return parseFloat(String(v).trim().replace(',', '.')); }
  function parsePace(v) { // "5:30" ou "5.5" -> minutes décimales
    v = String(v).trim().replace(',', '.');
    var m = v.match(/^(\d{1,2}):([0-5]?\d)$/);
    if (m) return +m[1] + +m[2] / 60;
    var n = parseFloat(v);
    return isFinite(n) ? n : NaN;
  }
  function parseTime(v) { // "27:30" ou "1:02:10" -> secondes
    var p = String(v).trim().split(':').map(Number);
    if (p.some(function (x) { return !isFinite(x) || x < 0; })) return NaN;
    if (p.length === 2) return p[0] * 60 + p[1];
    if (p.length === 3) return p[0] * 3600 + p[1] * 60 + p[2];
    return NaN;
  }
  function setErr(id, inputs, msg) {
    $('#' + id).textContent = msg || '';
    inputs.forEach(function (i) { i.setAttribute('aria-invalid', msg ? 'true' : 'false'); });
  }

  /* ======================= Glossaire ======================= */
  var terms = window.NOMA_TERMS, cats = window.NOMA_CATS;
  var catLabel = {}; cats.forEach(function (c) { catLabel[c.id] = c.label; });
  var state = { cat: 'all', q: '' };

  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

  function buildCats() {
    var box = $('#gl-cats');
    cats.forEach(function (c) {
      var b = el('button', 'chip' + (c.id === 'all' ? ' is-on' : ''), c.label);
      b.type = 'button'; b.dataset.cat = c.id; b.setAttribute('aria-pressed', c.id === 'all');
      b.addEventListener('click', function () {
        state.cat = c.id;
        box.querySelectorAll('.chip').forEach(function (x) {
          var on = x.dataset.cat === c.id; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on);
        });
        renderTerms();
      });
      box.appendChild(b);
    });
  }

  function termCard(t) {
    var card = el('article', 'term reveal'); card.id = 't-' + t.id;
    var btn = el('button', 'term__btn');
    btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'tb-' + t.id);
    btn.appendChild(el('span', 'term__title', t.title));
    btn.insertAdjacentHTML('beforeend', CHEV);
    btn.appendChild(el('span', 'term__def', t.def));
    var meta = el('span', 'term__meta');
    meta.appendChild(el('span', 'term__cat', catLabel[t.cat]));
    btn.appendChild(meta);

    var body = el('div', 'term__body'); body.id = 'tb-' + t.id; body.hidden = true;
    [['Pourquoi c’est important', t.why], ['Comment le mesurer', t.how]].forEach(function (p) {
      var d = el('div'); d.appendChild(el('h4', null, p[0])); d.appendChild(el('p', null, p[1])); body.appendChild(d);
    });
    var tip = el('p', 'term__tip');
    tip.appendChild(el('strong', null, 'À savoir : ')); tip.appendChild(document.createTextNode(t.tip));
    body.appendChild(tip);

    btn.addEventListener('click', function () {
      var open = card.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open); body.hidden = !open; if (open) track('term_open', t.id);
    });
    card.appendChild(btn); card.appendChild(body);
    return card;
  }

  function renderTerms() {
    var list = $('#gl-list'); list.textContent = '';
    var q = norm(state.q.trim());
    var shown = terms.filter(function (t) {
      if (state.cat !== 'all' && t.cat !== state.cat) return false;
      if (!q) return true;
      return norm([t.title, t.def, t.why, t.how, t.tip].join(' ')).indexOf(q) !== -1;
    });
    shown.forEach(function (t) { list.appendChild(termCard(t)); });
    $('#gl-empty').hidden = shown.length > 0;
    $('#gl-count').textContent = shown.length + (shown.length > 1 ? ' termes' : ' terme');
    reveal();
  }

  /* ======================= Séances ======================= */
  var sessions = window.NOMA_SESSIONS, sLevel = 'all';

  function sessionCard(s) {
    var c = el('article', 'sess reveal');
    var h = el('div', 'sess__head'); h.appendChild(el('h3', null, s.title)); h.appendChild(el('span', 'sess__tag', s.tag)); c.appendChild(h);
    c.appendChild(el('p', 'sess__goal', s.goal));
    var dl = el('dl', 'sess__stats');
    [['Effort perçu', s.rpe + ' / 10'], ['Zone de FC', s.zone], ['% de la VMA', s.vma], ['Durée', s.duration]].forEach(function (p) {
      var d = el('div'); d.appendChild(el('dt', null, p[0])); d.appendChild(el('dd', null, p[1])); dl.appendChild(d);
    });
    c.appendChild(dl);
    [['Exemple', s.example], ['Effet recherché', s.effect], ['Place dans la semaine', s.share]].forEach(function (p) {
      var d = el('div', 'sess__sec'); d.appendChild(el('h4', null, p[0])); d.appendChild(el('p', null, p[1])); c.appendChild(d);
    });
    var w = el('div', 'sess__sec sess__sec--warn'); w.appendChild(el('h4', null, 'Erreur fréquente')); w.appendChild(el('p', null, s.mistake)); c.appendChild(w);
    return c;
  }

  function renderSessions() {
    var box = $('#se-list'); box.textContent = '';
    sessions.filter(function (s) {
      if (sLevel === 'all') return true;
      return sLevel === 'starter' ? s.level === 'all' : s.level === 'regular';
    }).forEach(function (s) { box.appendChild(sessionCard(s)); });
    reveal();
  }

  $('#se-filter').addEventListener('click', function (e) {
    var b = e.target.closest('.chip'); if (!b) return;
    sLevel = b.dataset.level; track('session_filter', sLevel);
    this.querySelectorAll('.chip').forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
    renderSessions();
  });

  /* ======================= Calculateurs ======================= */

  /* 1. Allure <-> vitesse */
  (function () {
    var pace = $('#c1-pace'), speed = $('#c1-speed'), out = $('#c1-out');
    var syncing = false;
    function show(p) {
      out.textContent = '';
      var big = el('div', 'big');
      [[fmtPace(p) + ' /km', 'allure'], [(60 / p).toFixed(1).replace('.', ',') + ' km/h', 'vitesse']].forEach(function (x) {
        var d = el('div'); d.appendChild(el('strong', null, x[0])); d.appendChild(el('span', null, x[1])); big.appendChild(d);
      });
      out.appendChild(big);
      var tbl = el('table', 'res-table');
      tbl.innerHTML = '<thead><tr><th>Distance</th><th>Temps à cette allure</th></tr></thead>';
      var tb = el('tbody');
      [[1, '1 km'], [5, '5 km'], [10, '10 km'], [21.0975, 'Semi-marathon'], [42.195, 'Marathon']].forEach(function (d) {
        var tr = el('tr'); tr.appendChild(el('td', null, d[1])); tr.appendChild(el('td', 'res-num', fmtTime(p * 60 * d[0]))); tb.appendChild(tr);
      });
      tbl.appendChild(tb); out.appendChild(tbl);
    }
    function fromPace() {
      if (syncing) return; var p = parsePace(pace.value);
      if (!(p >= 2 && p <= 20)) { setErr('c1-err', [pace], 'Entrez une allure entre 2:00 et 20:00 min/km, par exemple 5:30.'); out.textContent = ''; return; }
      setErr('c1-err', [pace, speed], ''); syncing = true; speed.value = (60 / p).toFixed(1).replace('.', ','); syncing = false; show(p);
    }
    function fromSpeed() {
      if (syncing) return; var v = parseNum(speed.value);
      if (!(v >= 3 && v <= 30)) { setErr('c1-err', [speed], 'Entrez une vitesse entre 3 et 30 km/h.'); out.textContent = ''; return; }
      setErr('c1-err', [pace, speed], ''); syncing = true; pace.value = fmtPace(60 / v); syncing = false; show(60 / v);
    }
    pace.addEventListener('input', fromPace); speed.addEventListener('input', fromSpeed); fromPace();
  })();

  /* 2. Prédiction (Riegel) */
  (function () {
    var dist = $('#c2-dist'), time = $('#c2-time'), out = $('#c2-out');
    function run() {
      var d1 = parseFloat(dist.value), t1 = parseTime(time.value);
      if (!(t1 >= 60 && t1 <= 6 * 3600)) { setErr('c2-err', [time], 'Entrez un temps valide, par exemple 27:30 ou 1:02:10.'); out.textContent = ''; return; }
      setErr('c2-err', [time], '');
      out.textContent = '';
      var tbl = el('table', 'res-table');
      tbl.innerHTML = '<thead><tr><th>Distance</th><th>Temps estimé</th><th>Allure</th></tr></thead>';
      var tb = el('tbody');
      [[1, '1 km'], [3, '3 km'], [5, '5 km'], [10, '10 km'], [21.0975, 'Semi-marathon'], [42.195, 'Marathon']].forEach(function (d) {
        var t2 = t1 * Math.pow(d[0] / d1, 1.06);
        var tr = el('tr'); tr.appendChild(el('td', null, d[1]));
        tr.appendChild(el('td', 'res-num', fmtTime(t2))); tr.appendChild(el('td', 'res-num', fmtPace(t2 / 60 / d[0]) + ' /km'));
        tb.appendChild(tr);
      });
      tbl.appendChild(tb); out.appendChild(tbl);
    }
    dist.addEventListener('change', run); time.addEventListener('input', run); run();
  })();

  /* 3. Zones de FC */
  (function () {
    var max = $('#c3-max'), rest = $('#c3-rest'), age = $('#c3-age'), out = $('#c3-out');
    var Z = [
      { n: 'Zone 1 · Récupération', a: 0.50, b: 0.60, c: '#9CC8D8' },
      { n: 'Zone 2 · Endurance', a: 0.60, b: 0.70, c: '#4C8F89' },
      { n: 'Zone 3 · Tempo', a: 0.70, b: 0.80, c: '#B9F34A' },
      { n: 'Zone 4 · Seuil', a: 0.80, b: 0.90, c: '#D99A42' },
      { n: 'Zone 5 · Maximal', a: 0.90, b: 1.00, c: '#FF704F' }
    ];
    function run() {
      var m = parseFloat(max.value), r = rest.value.trim() === '' ? null : parseFloat(rest.value);
      if (!(m >= 120 && m <= 230)) { setErr('c3-err', [max], 'Entrez une FC max entre 120 et 230 bpm.'); out.textContent = ''; return; }
      if (r !== null && !(r >= 30 && r < m - 20)) { setErr('c3-err', [rest], 'La FC de repos doit être comprise entre 30 bpm et votre FC max moins 20.'); out.textContent = ''; return; }
      setErr('c3-err', [max, rest], '');
      out.textContent = '';
      var tbl = el('table', 'res-table');
      tbl.innerHTML = '<thead><tr><th>Zone</th><th>Plage (bpm)</th></tr></thead>';
      var tb = el('tbody');
      Z.forEach(function (z) {
        var lo = r === null ? m * z.a : r + (m - r) * z.a;
        var hi = r === null ? m * z.b : r + (m - r) * z.b;
        var tr = el('tr'); var td = el('td'); var dot = el('span', 'zdot'); dot.style.background = z.c;
        td.appendChild(dot); td.appendChild(document.createTextNode(z.n)); tr.appendChild(td);
        tr.appendChild(el('td', 'res-num', Math.round(lo) + ' – ' + Math.round(hi))); tb.appendChild(tr);
      });
      tbl.appendChild(tb); out.appendChild(tbl);
    }
    $('#c3-est').addEventListener('click', function () {
      var a = parseFloat(age.value);
      if (!(a >= 10 && a <= 90)) { setErr('c3-err', [age], 'Entrez un âge entre 10 et 90 ans.'); return; }
      setErr('c3-err', [age], ''); max.value = Math.round(208 - 0.7 * a); run();
    });
    max.addEventListener('input', run); rest.addEventListener('input', run); run();
  })();

  /* 4. VMA et allures de séance */
  (function () {
    var test = $('#c4-test'), dist = $('#c4-dist'), out = $('#c4-out');
    var P = [
      ['Footing d’endurance', 0.60, 0.70], ['Tempo / seuil', 0.80, 0.90],
      ['Allure 10 km (indicatif)', 0.85, 0.90], ['Fractionné long', 0.90, 0.95], ['Fractionné court / VMA', 0.95, 1.05]
    ];
    function run() {
      var d = parseNum(dist.value), mins = parseFloat(test.value);
      var vma = d / (mins === 6 ? 100 : 200);
      var lim = mins === 6 ? [900, 2500] : [1800, 5000];
      if (!(d >= lim[0] && d <= lim[1])) { setErr('c4-err', [dist], 'Entrez une distance réaliste en mètres (entre ' + lim[0] + ' et ' + lim[1] + ' m).'); out.textContent = ''; return; }
      setErr('c4-err', [dist], '');
      out.textContent = '';
      var big = el('div', 'big'); var b = el('div');
      b.appendChild(el('strong', null, vma.toFixed(1).replace('.', ',') + ' km/h')); b.appendChild(el('span', null, 'VMA estimée · ' + fmtPace(60 / vma) + ' /km')); big.appendChild(b); out.appendChild(big);
      var tbl = el('table', 'res-table');
      tbl.innerHTML = '<thead><tr><th>Séance</th><th>Allure /km</th></tr></thead>';
      var tb = el('tbody');
      P.forEach(function (p) {
        var fast = 60 / (vma * p[2]), slow = 60 / (vma * p[1]); // allure la plus rapide -> la plus lente
        var tr = el('tr'); tr.appendChild(el('td', null, p[0]));
        tr.appendChild(el('td', 'res-num', fmtPace(fast) + ' – ' + fmtPace(slow))); tb.appendChild(tr);
      });
      tbl.appendChild(tb); out.appendChild(tbl);
    }
    test.addEventListener('change', run); dist.addEventListener('input', run); run();
  })();

  /* ======================= Semaine type ======================= */
  (function () {
    var weeks = window.NOMA_WEEKS, keys = Object.keys(weeks), cur = keys[0];
    var tabs = $('#we-tabs'), grid = $('#we-grid'), note = $('#we-note');
    var kl = { rest: 'Repos', easy: 'Facile', quality: 'Qualité', long: 'Longue' };
    function render() {
      var w = weeks[cur]; note.textContent = w.note; grid.textContent = '';
      w.days.forEach(function (d) {
        var li = el('li', 'day day--' + d.k);
        li.appendChild(el('span', 'day__n', d.d)); li.appendChild(el('span', 'day__s', d.s)); li.appendChild(el('span', 'day__k', kl[d.k]));
        grid.appendChild(li);
      });
    }
    keys.forEach(function (k) {
      var b = el('button', 'chip' + (k === cur ? ' is-on' : ''), weeks[k].label);
      b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', k === cur); b.dataset.k = k;
      b.addEventListener('click', function () {
        cur = k; tabs.querySelectorAll('.chip').forEach(function (x) { var on = x.dataset.k === k; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on); });
        render();
      });
      tabs.appendChild(b);
    });
    render();
  })();


  /* ======================= Mesure d'intérêt (optionnelle, anonyme) =======================
     Aucun envoi tant que window.NOMA_TRAINING_ENDPOINT n'est pas défini (voir README).
     Les événements ne contiennent ni identifiant ni donnée personnelle. */
  function track(name, detail) {
    var url = window.NOMA_TRAINING_ENDPOINT;
    if (!url || !navigator.sendBeacon) return;
    try { navigator.sendBeacon(url, JSON.stringify({ e: name, d: detail || null, t: Date.now() })); } catch (err) { /* ignore */ }
  }
  if ('IntersectionObserver' in window) {
    var seen = {};
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && !seen[e.target.id]) { seen[e.target.id] = 1; track('section_view', e.target.id); } });
    }, { threshold: 0.3 });
    document.querySelectorAll('main section[id]').forEach(function (s) { sio.observe(s); });
  }

  /* ======================= Parcours ======================= */
  (function () {
    var box = $('#path-list');
    window.NOMA_PATHS.forEach(function (p) {
      var c = el('article', 'card path reveal');
      var head = el('div', 'path__head'); head.appendChild(el('h3', null, p.title)); head.appendChild(el('span', 'path__time', p.total)); c.appendChild(head);
      c.appendChild(el('p', 'path__sub', p.sub));
      var ol = el('ol', 'path__steps');
      p.steps.forEach(function (s) {
        var li = el('li'); var a = el('a', null, s.t); a.href = s.to;
        if (s.term) a.dataset.term = s.term;
        a.addEventListener('click', function (e) {
          track('path_step', p.id + ':' + (s.term || s.to));
          if (s.term) { e.preventDefault(); openTerm(s.term); }
        });
        li.appendChild(a); li.appendChild(el('span', 'path__min', s.min + ' min')); ol.appendChild(li);
      });
      c.appendChild(ol); box.appendChild(c);
    });
  })();

  function openTerm(id) {
    state.cat = 'all'; state.q = ''; $('#gl-search').value = '';
    $('#gl-cats').querySelectorAll('.chip').forEach(function (x) { var on = x.dataset.cat === 'all'; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
    renderTerms();
    var card = document.getElementById('t-' + id); if (!card) return;
    card.classList.add('is-in');
    if (!card.classList.contains('is-open')) card.querySelector('.term__btn').click();
    card.scrollIntoView({ block: 'center' });
  }

  /* ======================= Tabs génériques ======================= */
  function tabs(box, items, getLabel, onSelect) {
    var cur = 0;
    items.forEach(function (it, i) {
      var b = el('button', 'chip' + (i === 0 ? ' is-on' : ''), getLabel(it));
      b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === 0);
      b.addEventListener('click', function () {
        cur = i; box.querySelectorAll('.chip').forEach(function (x, j) { x.classList.toggle('is-on', j === i); x.setAttribute('aria-selected', j === i); });
        onSelect(it, i);
      });
      box.appendChild(b);
    });
    onSelect(items[0], 0, true);
  }
  function list(items, cls) { var ul = el('ul', cls || 'bullets'); items.forEach(function (t) { ul.appendChild(el('li', null, t)); }); return ul; }

  /* ======================= Plans ======================= */
  tabs($('#plan-tabs'), window.NOMA_PLANS, function (p) { return p.label; }, function (p, i, first) {
    var v = $('#plan-view'); v.textContent = '';
    var head = el('div', 'plan__head');
    head.appendChild(el('h3', null, p.title));
    var meta = el('p', 'plan__meta');
    meta.textContent = p.weeks + ' semaines · ' + p.perWeek + ' · Prérequis : ' + p.prereq;
    head.appendChild(meta); head.appendChild(el('p', null, 'Objectif : ' + p.goal)); v.appendChild(head);
    var wrap = el('div', 'tablewrap');
    var t = el('table', 'plan__table');
    var cols = p.id === 'p5' ? ['Semaine', 'Sortie 1', 'Sortie 2', 'Sortie 3', 'À retenir'] : ['Semaine', 'Sortie 1', 'Qualité', 'Sortie 3', 'Sortie longue / course'];
    var th = el('thead'); var trh = el('tr'); cols.forEach(function (c) { trh.appendChild(el('th', null, c)); }); th.appendChild(trh); t.appendChild(th);
    var tb = el('tbody');
    p.rows.forEach(function (r) {
      var tr = el('tr'); r.forEach(function (c, k) { var td = el(k === 0 ? 'th' : 'td', null, k === 0 ? 'Semaine ' + c : c); if (k === 0) td.scope = 'row'; td.dataset.l = cols[k]; tr.appendChild(td); });
      tb.appendChild(tr);
    });
    t.appendChild(tb); wrap.appendChild(t); v.appendChild(wrap);
    v.appendChild(el('p', 'foot', p.note));
    if (!first) track('plan_view', p.id);
  });

  /* ======================= Corps ======================= */
  tabs($('#body-tabs'), window.NOMA_BODY, function (b) { return b.label; }, function (b, i, first) {
    var v = $('#body-view'); v.textContent = '';
    v.appendChild(el('h3', null, b.title)); v.appendChild(el('p', 'body__intro', b.intro));
    var g = el('div', 'body__grid');
    b.blocks.forEach(function (bl) { var d = el('div', 'body__block'); d.appendChild(el('h4', null, bl.h)); d.appendChild(list(bl.items)); g.appendChild(d); });
    v.appendChild(g);
    var w = el('p', 'warn'); w.appendChild(el('strong', null, 'À garder en tête : ')); w.appendChild(document.createTextNode(b.warn)); v.appendChild(w);
    if (!first) track('body_view', b.id);
  });

  /* ======================= Équipement : guide chaussures ======================= */
  (function () {
    var S = window.NOMA_SHOE, form = $('#shoe-form'), res = $('#shoe-result'), ans = {};
    S.questions.forEach(function (q) {
      var fs = el('fieldset', 'q'); fs.appendChild(el('legend', null, q.q));
      var opts = el('div', 'q__opts');
      q.a.forEach(function (o) {
        var lab = el('label', 'opt'); var inp = el('input'); inp.type = 'radio'; inp.name = 'shoe-' + q.id; inp.value = o[0];
        inp.addEventListener('change', function () { ans[q.id] = o[0]; recommend(); });
        lab.appendChild(inp); lab.appendChild(el('span', null, o[1])); opts.appendChild(lab);
      });
      fs.appendChild(opts); form.appendChild(fs);
    });
    function recommend() {
      if (S.questions.some(function (q) { return !ans[q.id]; })) return;
      var key;
      if (ans.surface === 'trail') key = 'trail';
      else if (ans.goal === 'fast') key = 'fast';
      else if (ans.goal === 'long' || ans.volume === 'high' || ans.feel === 'soft') key = 'cushion';
      else key = 'daily';
      var r = S.results[key];
      res.textContent = '';
      var c = el('div', 'shoe__res');
      c.appendChild(el('p', 'shoe__lbl', 'Recommandation')); c.appendChild(el('h4', null, r.t)); c.appendChild(el('p', null, r.d)); c.appendChild(list(r.crit, 'bullets bullets--light'));
      if (key !== 'daily' && ans.surface === 'mixed') c.appendChild(el('p', 'foot foot--light', 'Vous courez un peu partout : une chaussure d’entraînement polyvalente avec une bonne accroche convient aussi.'));
      c.appendChild(el('h5', null, 'Avant d’acheter'));
      c.appendChild(list(S.tips, 'bullets bullets--light'));
      res.appendChild(c); track('shoe_result', key);
    }
  })();

  /* ======================= Équipement : tenue ======================= */
  (function () {
    var ICONS = {
      foot: '<path d="M7 20h10M8 20V9a4 4 0 0 1 8 0v11"/>', shirt: '<path d="m8 4-5 4 3 3 2-1v10h8V10l2 1 3-3-5-4a4 4 0 0 1-8 0z"/>',
      short: '<path d="M5 5h14l1 14h-6l-2-7-2 7H4z"/>', legging: '<path d="M7 3h10l1 18h-4l-2-12-2 12H6z"/>',
      support: '<path d="M5 8c0 6 3 8 7 8s7-2 7-8M8 4v4m8-4v4"/>', jacket: '<path d="m8 3-4 3v13h16V6l-4-3-4 4zM12 7v12"/>',
      cap: '<path d="M4 15a8 8 0 0 1 16 0zM3 15h18l-3 3H6z"/>', watch: '<rect x="7" y="7" width="10" height="10" rx="3"/><path d="M9 7l1-4h4l1 4M9 17l1 4h4l1-4M12 10v2l1.5 1"/>',
      light: '<path d="M12 3v2M5 7l1.5 1.5M19 7l-1.5 1.5M8 14a4 4 0 1 1 8 0c0 2-1 2-1 4H9c0-2-1-2-1-4zM10 21h4"/>', bottle: '<path d="M10 3h4v3l2 3v11a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9l2-3zM8 12h8"/>'
    };
    var box = $('#gear-list');
    window.NOMA_GEAR.forEach(function (g) {
      var c = el('article', 'gear__item reveal');
      var ico = el('span', 'gear__ico'); ico.setAttribute('aria-hidden', 'true');
      ico.innerHTML = '<svg viewBox="0 0 24 24">' + ICONS[g.ico] + '</svg>'; c.appendChild(ico);
      c.appendChild(el('h4', null, g.title)); c.appendChild(el('p', 'gear__why', g.why));
      c.appendChild(el('h5', null, 'Ce qu’il faut chercher')); c.appendChild(list(g.pick, 'bullets bullets--light'));
      var av = el('p', 'gear__avoid'); av.appendChild(el('strong', null, 'À éviter : ')); av.appendChild(document.createTextNode(g.avoid)); c.appendChild(av);
      box.appendChild(c);
    });
    var D = window.NOMA_DRESS, d = $('#dress');
    d.appendChild(el('p', 'dress__rule', D.rule));
    var wrap = el('div', 'tablewrap'); var t = el('table', 'plan__table plan__table--dark');
    t.innerHTML = '<thead><tr><th>Température</th><th>Haut et bas</th><th>Accessoires</th></tr></thead>';
    var tb = el('tbody');
    D.rows.forEach(function (r) { var tr = el('tr'); r.forEach(function (c, k) { var td = el(k === 0 ? 'th' : 'td', null, c); if (k === 0) td.scope = 'row'; td.dataset.l = ['Température', 'Haut et bas', 'Accessoires'][k]; tr.appendChild(td); }); tb.appendChild(tr); });
    t.appendChild(tb); wrap.appendChild(t); d.appendChild(wrap);
  })();

  /* ======================= Quiz ======================= */
  (function () {
    var box = $('#quiz-box'), Q = window.NOMA_QUIZ, chap, idx, score, locked;
    function start(c) { chap = c; idx = 0; score = 0; render(); }
    function render() {
      box.textContent = '';
      if (idx >= chap.questions.length) return done();
      var q = chap.questions[idx]; locked = false;
      var prog = el('div', 'quiz__prog'); prog.appendChild(el('span', null, 'Question ' + (idx + 1) + ' sur ' + chap.questions.length));
      var bar = el('div', 'quiz__bar'); var fill = el('i'); fill.style.width = (idx / chap.questions.length * 100) + '%'; bar.appendChild(fill); prog.appendChild(bar); box.appendChild(prog);
      var fs = el('fieldset', 'quiz__q'); fs.appendChild(el('legend', null, q.q));
      var fb = el('div', 'quiz__fb'); fb.setAttribute('role', 'status');
      var next = el('button', 'btn btn--primary btn--next', idx + 1 === chap.questions.length ? 'Voir mon résultat' : 'Question suivante'); next.type = 'button'; next.hidden = true;
      next.addEventListener('click', function () { idx++; render(); });
      q.a.forEach(function (txt, i) {
        var b = el('button', 'quiz__opt', txt); b.type = 'button';
        b.addEventListener('click', function () {
          if (locked) return; locked = true;
          var ok = i === q.c; if (ok) score++;
          fs.querySelectorAll('.quiz__opt').forEach(function (x, j) {
            x.disabled = true;
            if (j === q.c) { x.classList.add('is-right'); x.insertAdjacentHTML('afterbegin', '<span class="quiz__mark">Bonne réponse · </span>'); }
            else if (j === i) { x.classList.add('is-wrong'); x.insertAdjacentHTML('afterbegin', '<span class="quiz__mark">Votre réponse · </span>'); }
          });
          fb.textContent = (ok ? 'Exact. ' : 'Pas tout à fait. ') + q.e;
          next.hidden = false; next.focus();
        });
        fs.appendChild(b);
      });
      box.appendChild(fs); box.appendChild(fb); box.appendChild(next);
    }
    function done() {
      var n = chap.questions.length;
      var msg = score === n ? 'Parfait : vous maîtrisez ce thème.' : score >= n / 2 ? 'Belle base : relisez les explications des questions manquées pour consolider.' : 'Bon début : ces notions s’apprennent avec la pratique. Relisez le chapitre et retentez.';
      var d = el('div', 'quiz__done');
      d.appendChild(el('p', 'quiz__score', score + ' / ' + n)); d.appendChild(el('p', null, msg));
      var r = el('button', 'btn btn--small', 'Recommencer'); r.type = 'button'; r.addEventListener('click', function () { start(chap); });
      d.appendChild(r); box.appendChild(d); track('quiz_done', chap.id + ':' + score + '/' + n);
    }
    tabs($('#quiz-tabs'), Q, function (c) { return c.label; }, function (c) { start(c); });
  })();

  /* ======================= Apparition douce (respecte reduced-motion via CSS) ======================= */
  var io = null;
  function reveal() {
    var nodes = document.querySelectorAll('.reveal:not(.is-in)');
    if (!('IntersectionObserver' in window)) { nodes.forEach(function (n) { n.classList.add('is-in'); }); return; }
    if (!io) io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -40px 0px' });
    nodes.forEach(function (n) { io.observe(n); });
  }

  /* ======================= Init ======================= */
  $('#stat-terms').textContent = terms.length;
  $('#stat-sessions').textContent = sessions.length;
  $('#stat-plans').textContent = window.NOMA_PLANS.length;
  $('#stat-quiz').textContent = window.NOMA_QUIZ.reduce(function (n, c) { return n + c.questions.length; }, 0);
  buildCats();
  $('#gl-search').addEventListener('input', function () { state.q = this.value; renderTerms(); });
  renderTerms();
  renderSessions();
  reveal();
})();
