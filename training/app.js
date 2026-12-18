/* NOMA Training — application à écrans (routage par hash, sans dépendance).
   Routes : "#section--sous-section--element" (ex. #comprendre--glossaire--vma).
   Rien n’est envoyé : seuls le parcours et le plan restent dans le navigateur (localStorage). */
(function () {
  'use strict';

  var TERMS = window.NOMA_TERMS, CATS = window.NOMA_CATS, SESSIONS = window.NOMA_SESSIONS, WEEKS = window.NOMA_WEEKS;
  var PLANS = window.NOMA_PLANS, BODY = window.NOMA_BODY, SHOE = window.NOMA_SHOE;
  var GEAR = window.NOMA_GEAR, DRESS = window.NOMA_DRESS, QUIZ = window.NOMA_QUIZ;
  var byId = function (arr, id) { return arr.filter(function (x) { return x.id === id; })[0]; };

  /* ======================= Langue (FR / EN) ======================= */
  var LANG = 'fr';
  try { LANG = localStorage.getItem('noma-training-lang') === 'en' ? 'en' : 'fr'; } catch (e) { /* ignoré */ }
  var UI = window.NOMA_UI_EN || {}, EN = window.NOMA_EN || {};
  var LOC = LANG === 'en' ? 'en-GB' : 'fr-FR', COMMA = LANG === 'en' ? '.' : ',';
  function T(s) { return LANG === 'en' && typeof s === 'string' && Object.prototype.hasOwnProperty.call(UI, s) ? UI[s] : s; }
  function F(tpl) { var a = arguments; return T(tpl).replace(/\{(\d+)\}/g, function (m, i) { return a[+i + 1]; }); }
  function applyLocale() {
    if (LANG !== 'en') return;
    var by = function (o, id) { return (o && o[id]) || {}; };
    TERMS.forEach(function (t) { Object.assign(t, by(EN.terms, t.id)); });
    CATS.forEach(function (c) { if (EN.cats && EN.cats[c.id]) c.label = EN.cats[c.id]; });
    SESSIONS.forEach(function (x) { Object.assign(x, by(EN.sessions, x.id)); });
    Object.keys(WEEKS).forEach(function (k) {
      var e = by(EN.weeks, k), w = WEEKS[k]; if (e.label) { w.label = e.label; w.note = e.note; }
      w.days.forEach(function (d, i) { if (e.days) d.s = e.days[i]; if (EN.days) d.d = EN.days[i]; });
    });
    PLANS.forEach(function (x) { Object.assign(x, by(EN.plans, x.id)); });
    BODY.forEach(function (x) { Object.assign(x, by(EN.body, x.id)); });
    if (EN.shoe) {
      SHOE.questions.forEach(function (q, i) { var e = EN.shoe.questions[i]; q.q = e.q; q.a.forEach(function (o, j) { o[1] = e.a[j]; }); });
      Object.keys(SHOE.results).forEach(function (k) { Object.assign(SHOE.results[k], EN.shoe.results[k]); });
      SHOE.tips = EN.shoe.tips;
    }
    GEAR.forEach(function (x) { Object.assign(x, by(EN.gear, x.id)); });
    if (EN.dress) Object.assign(DRESS, EN.dress);
    QUIZ.forEach(function (c) {
      var e = by(EN.quiz, c.id); if (!e.label) return; c.label = e.label;
      c.questions.forEach(function (q, i) { var x = e.questions[i]; q.q = x.q; q.a = x.a; q.e = x.e; });
    });
    document.documentElement.lang = 'en';
  }
  applyLocale();

  /* ======================= Utilitaires DOM ======================= */
  function h(tag, a, kids) {
    var n = document.createElement(tag);
    if (a) Object.keys(a).forEach(function (k) {
      var v = a[k];
      if (v == null || v === false) return;
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = T(v);
      else if (k === 'aria-label' || k === 'placeholder') n.setAttribute(k, T(v));
      else if (k === 'html') n.innerHTML = v; /* uniquement du contenu statique interne */
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    });
    (kids || []).forEach(function (c) { if (c != null && c !== false) n.appendChild(typeof c === 'string' ? document.createTextNode(T(c)) : c); });
    return n;
  }
  function route(parts) { return parts.length ? '#' + parts.join('--') : '#'; }
  function list(items, cls) { return h('ul', { class: cls || 'bullets' }, items.map(function (t) { return h('li', { text: t }); })); }
  function svg(path, cls) { return h('span', { class: cls || 'ico', 'aria-hidden': 'true', html: '<svg viewBox="0 0 24 24">' + path + '</svg>' }); }
  var CHEV = '<path d="m9 6 6 6-6 6"/>';

  /* ---- Photos (img/<id>.jpg ; si absente, l'élément s'affiche sans photo) ---- */
  function photo(id, alt, cls) {
    var img = h('img', { src: 'img/' + id + '.jpg', alt: alt || '', loading: 'lazy', decoding: 'async' });
    var fig = h('figure', { class: 'ph' + (cls ? ' ' + cls : '') }, [img]);
    img.addEventListener('error', function () { fig.classList.add('is-missing'); fig.setAttribute('hidden', ''); });
    return fig;
  }
  /* Blessures : zoom sur la zone concernée et point rouge ajoutés en code (la photo reste neutre).
     x, y = position de la zone en % de l'image ; z = zoom. Le point suit la photo à toutes les tailles. */
  var INJ_FOCUS = [
    { x: 63, y: 30, z: 1.9 },  /* périostite : face interne du tibia */
    { x: 49, y: 59, z: 1.5 },  /* genou du coureur : autour de la rotule */
    { x: 65, y: 54, z: 1.9 },  /* tendon d’Achille : au-dessus du talon */
    { x: 66, y: 52, z: 1.8 },  /* fasciite plantaire : sous le talon */
    { x: 62, y: 53, z: 1.8 }   /* ampoules : talon */
  ];
  function focusPhoto(fig, f) {
    var img = fig.firstChild, z = f.z, px = f.x / 100, py = f.y / 100;
    function shift(p) { var lo = -(1 - p) * (z - 1), hi = p * (z - 1); return Math.max(lo, Math.min(hi, 0.5 - p)); }
    var tx = shift(px), ty = shift(py);
    img.style.transformOrigin = f.x + '% ' + f.y + '%';
    img.style.transform = 'translate(' + (tx * 100) + '%, ' + (ty * 100) + '%) scale(' + z + ')';
    fig.classList.add('ph--focus');
    fig.appendChild(h('span', { class: 'ph__dot', 'aria-hidden': 'true', style: 'left:' + ((px + tx) * 100) + '%;top:' + ((py + ty) * 100) + '%' }));
  }
  function pcard(to, imgId, title, ic, done) {
    var ph = photo(imgId, '', 'ph--card');
    var fb = ic ? svg(ic, 'pcard__ico') : null;
    ph.firstChild.addEventListener('error', function () { if (fb) fb.removeAttribute('hidden'); });
    if (fb) fb.setAttribute('hidden', '');
    return h('a', { href: route(to), class: 'pcard' }, [ph, fb, h('span', { class: 'pcard__t', text: title }), done ? h('span', { class: 'done', 'aria-label': 'Déjà consulté' }, [svg(IC.check, 'done__ico')]) : null, svg(CHEV, 'rowcard__chev')]);
  }
  function rail(title, cards) {
    return h('section', { class: 'blk' }, [h('h2', { text: title }), h('div', { class: 'rail', tabindex: '0', role: 'group', 'aria-label': title }, cards.map(function (c) {
      var ph = photo(c.img, c.t, 'ph--rail'); if (c.focus) focusPhoto(ph, c.focus);
      var art = h('article', { class: 'rcard' + (c.sheet ? ' rcard--open' : '') }, [ph, h('div', { class: 'rcard__b' }, [h('h3', { text: c.t }), c.d ? h('p', { text: c.d }) : null, c.sheet ? h('span', { class: 'rcard__more', 'aria-hidden': 'true', text: 'Voir la fiche' }) : null])]);
      if (c.sheet) {
        var open = function () { openInjury(c, art); };
        art.setAttribute('role', 'button'); art.setAttribute('tabindex', '0'); art.setAttribute('aria-haspopup', 'dialog'); art.setAttribute('aria-label', F('{0}, voir la fiche', c.t));
        art.addEventListener('click', open);
        art.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
      }
      return art;
    }))]);
  }
  var pad = function (n) { return String(n).padStart(2, '0'); };
  function fmtPace(m) { var t = Math.round(m * 60); return Math.floor(t / 60) + ':' + pad(t % 60); }
  function fmtTime(s) { s = Math.round(s); var hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60); return hh > 0 ? hh + ':' + pad(mm) + ':' + pad(s % 60) : mm + ':' + pad(s % 60); }
  function parseNum(v) { return parseFloat(String(v).trim().replace(',', '.')); }
  function parsePace(v) { v = String(v).trim().replace(',', '.'); var m = v.match(/^(\d{1,2}):([0-5]?\d)$/); return m ? +m[1] + +m[2] / 60 : parseFloat(v); }
  function parseTime(v) { var p = String(v).trim().split(':').map(Number); if (p.some(function (x) { return !isFinite(x) || x < 0; })) return NaN; return p.length === 2 ? p[0] * 60 + p[1] : p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : NaN; }
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

  /* ======================= Mémoire locale (progression, parcours) ======================= */
  var KEY = 'noma-training-v1', mem = { seen: {}, path: null };
  try { var raw = localStorage.getItem(KEY); if (raw) mem = Object.assign(mem, JSON.parse(raw)); } catch (e) { /* ignoré */ }
  mem.seen = {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* ignoré */ } }
  function see() { /* pas de suivi de lecture */ }
  function seenN(prefixes) { return Object.keys(mem.seen).filter(function (k) { return prefixes.some(function (p) { return k.indexOf(p) === 0; }); }).length; }

  /* ======================= Mesure d'intérêt (désactivée par défaut) ======================= */
  function track(name, detail) {
    var url = window.NOMA_TRAINING_ENDPOINT;
    if (!url || !navigator.sendBeacon) return;
    try { navigator.sendBeacon(url, JSON.stringify({ e: name, d: detail || null, t: Date.now() })); } catch (e) { /* ignoré */ }
  }

  /* ======================= Icônes ======================= */
  var IC = {
    home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
    learn: '<path d="M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4zM5 16a4 4 0 0 1 4-4h10"/>',
    train: '<circle cx="12" cy="13" r="7"/><path d="M12 9v4l3 2M10 3h4"/>',
    prep: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    quiz: '<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17v.1"/>',
    check: '<path d="m5 12.5 4.500 4.500L19 7.500"/>',
    back: '<path d="m15 6-6 6 6 6"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8 7h8M8 12h2M12 12h2M8 16h2M12 16h2"/>',
    shoe: '<path d="M3 16c0-3 2-4 4-4l3-5 3 3 5 1c2 .5 3 2 3 4v2H3z"/>',
    shirt: '<path d="m8 4-5 4 3 3 2-1v10h8V10l2 1 3-3-5-4a4 4 0 0 1-8 0z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.5 5.5 7 7M17 17l1.500 1.500M5.5 18.5 7 17M17 7l1.500-1.500"/>',
    plan: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    bandage: '<rect x="2.500" y="8.500" width="19" height="7" rx="3.500" transform="rotate(-45 12 12)"/><path d="M9.500 9.500 14.500 14.500M10 14h.01M14 10h.01M12 12h.01"/>',
    muscle: '<circle cx="8" cy="5.500" r="2.500"/><path d="M5.500 7 4 17c-.2 1.500.8 3 2.500 3H16c3 0 4.500-2.500 4-5.500-.5-3.500-3.500-6.500-7-5.500l-2.500.7V8"/><path d="M11 15c1.500 1.200 3.500 1 5-.5"/>',
    body: '<circle cx="12" cy="5" r="2"/><path d="M12 8v6m0 0-3 6m3-6 3 6M7 10l5-2 5 2"/>'
  };
  var BODYICON = { 'first-steps': IC.train, restart: IC.plan, nutrition: GEARICON_BOTTLE(), injury: IC.bandage, strength: IC.muscle, heat: IC.sun, warmup: IC.body };
  function GEARICON_BOTTLE() { return '<path d="M10 3h4v3l2 3v11a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9l2-3zM8 12h8"/>'; }
  var GEARICON = {
    foot: '<path d="M7 20h10M8 20V9a4 4 0 0 1 8 0v11"/>', shirt: IC.shirt, short: '<path d="M5 5h14l1 14h-6l-2-7-2 7H4z"/>', legging: '<path d="M7 3h10l1 18h-4l-2-12-2 12H6z"/>',
    support: '<path d="M5 8c0 6 3 8 7 8s7-2 7-8M8 4v4m8-4v4"/>', jacket: '<path d="m8 3-4 3v13h16V6l-4-3-4 4zM12 7v12"/>', cap: '<path d="M4 15a8 8 0 0 1 16 0zM3 15h18l-3 3H6z"/>',
    watch: '<rect x="7" y="7" width="10" height="10" rx="3"/><path d="M9 7l1-4h4l1 4M9 17l1 4h4l1-4M12 10v2l1.5 1"/>',
    light: '<path d="M12 3v2M5 7l1.5 1.5M19 7l-1.5 1.5M8 14a4 4 0 1 1 8 0c0 2-1 2-1 4H9c0-2-1-2-1-4zM10 21h4"/>', bottle: '<path d="M10 3h4v3l2 3v11a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9l2-3zM8 12h8"/>'
  };

  /* ======================= Navigation ======================= */
  var TABS = [
    { k: 'home', label: 'Accueil', ic: IC.home, to: [] },
    { k: 'comprendre', label: 'Comprendre', ic: IC.learn, to: ['comprendre'] },
    { k: 'entrainer', label: 'S’entraîner', ic: IC.train, to: ['entrainer'] },
    { k: 'preparer', label: 'Se préparer', ic: IC.prep, to: ['preparer'] },
    { k: 'quiz', label: 'Quiz', ic: IC.quiz, to: ['quiz'] }
  ];
  function buildNav() {
    ['nav-top', 'nav-bottom'].forEach(function (id) {
      var nav = document.getElementById(id);
      TABS.forEach(function (t) {
        nav.appendChild(h('a', { href: route(t.to), 'data-k': t.k }, [svg(t.ic, 'tab__ico'), h('span', { class: 'tab__lbl', text: t.label })]));
      });
    });
  }
  function setActive(k) {
    document.querySelectorAll('.tabs a').forEach(function (a) {
      var on = a.getAttribute('data-k') === k;
      a.classList.toggle('is-on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  /* ======================= Briques d'interface ======================= */
  function head(title, lead, opts) {
    opts = opts || {};
    var box = h('header', { class: 'phead' });
    if (opts.back) box.appendChild(h('a', { href: route(opts.back[0]), class: 'back' }, [svg(IC.back, 'back__ico'), opts.back[1]]));
    if (opts.eyebrow) box.appendChild(h('p', { class: 'eyebrow', text: opts.eyebrow }));
    box.appendChild(h('h1', { text: title, id: 'page-title', tabindex: '-1' }));
    if (lead) box.appendChild(h('p', { class: 'lead', text: lead }));
    return box;
  }
  function subnav(items, cur, base) {
    var nav = h('nav', { class: 'seg', 'aria-label': 'Sections' }, items.map(function (it) {
      return h('a', { href: route(base.concat([it[0]])), class: it[0] === cur ? 'is-on' : null, 'aria-current': it[0] === cur ? 'page' : null, text: it[1] });
    }));
    var L = h('button', { type: 'button', class: 'segw__a segw__a--l', 'aria-label': 'Défiler vers la gauche', tabindex: '-1', onclick: function () { nav.scrollBy({ left: -160, behavior: 'smooth' }); } }, [svg(IC.back, 'segw__i')]);
    var R = h('button', { type: 'button', class: 'segw__a segw__a--r', 'aria-label': 'Défiler vers la droite', tabindex: '-1', onclick: function () { nav.scrollBy({ left: 160, behavior: 'smooth' }); } }, [svg(IC.back, 'segw__i')]);
    var wrap = h('div', { class: 'segw' }, [L, nav, R]);
    function upd() {
      var max = nav.scrollWidth - nav.clientWidth;
      wrap.classList.toggle('can-l', nav.scrollLeft > 4);
      wrap.classList.toggle('can-r', max > 4 && nav.scrollLeft < max - 4);
    }
    nav.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    setTimeout(function () { var on = nav.querySelector('.is-on'); if (on) nav.scrollLeft = Math.max(0, on.offsetLeft - 24); upd(); }, 0);
    return wrap;
  }
  function card(to, ic, title, text, meta, done) {
    return h('a', { href: route(to), class: 'rowcard' }, [
      ic ? svg(ic, 'rowcard__ico') : null,
      h('span', { class: 'rowcard__txt' }, [
        h('span', { class: 'rowcard__t', text: title }),
        text ? h('span', { class: 'rowcard__d', text: text }) : null,
        meta ? h('span', { class: 'rowcard__m', text: meta }) : null
      ]),
      done ? h('span', { class: 'done', 'aria-label': 'Déjà consulté' }, [svg(IC.check, 'done__ico')]) : null,
      svg(CHEV, 'rowcard__chev')
    ]);
  }
  function section(title, kids) { return h('section', { class: 'blk' }, [h('h2', { text: title })].concat(kids)); }
  function warn(text) { return h('p', { class: 'warn' }, [h('strong', { text: 'À garder en tête : ' }), text]); }
  function disclaimer() { return h('p', { class: 'legal', text: 'Contenu éducatif : il ne remplace pas un avis médical ni un accompagnement par un professionnel. Les valeurs de zones, d’allures et de temps sont des estimations.' }); }
  function pager(prev, next) {
    return h('nav', { class: 'pager', 'aria-label': 'Navigation' }, [
      prev ? h('a', { href: route(prev[0]), class: 'pager__a' }, [h('small', { text: 'Précédent' }), h('span', { text: prev[1] })]) : h('span'),
      next ? h('a', { href: route(next[0]), class: 'pager__a pager__a--next' }, [h('small', { text: 'Suivant' }), h('span', { text: next[1] })]) : h('span')
    ]);
  }
  function inputRow(label, name, val, ph, mode) {
    return h('label', {}, [label, h('input', { name: name, value: val || '', placeholder: ph || '', inputmode: mode || 'text', autocomplete: 'off' })]);
  }
  function setErr(box, msg, inputs) {
    box.textContent = T(msg || '');
    inputs.forEach(function (i) { i.setAttribute('aria-invalid', msg ? 'true' : 'false'); });
  }
  function chipGroup(items, cur, label) {
    return h('div', { class: 'chips', role: 'group', 'aria-label': label }, items.map(function (o) {
      return h('button', { type: 'button', class: 'chip' + (cur === o[0] ? ' is-on' : ''), 'aria-pressed': String(cur === o[0]), 'data-v': o[0], text: o[1] });
    }));
  }
  function onChips(chips, fn) {
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      chips.querySelectorAll('.chip').forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
      fn(b.getAttribute('data-v'));
    });
  }

  /* ======================= ACCUEIL ======================= */
  /* ---- Recherche (accueil) ---- */
  var SEARCH_IDX = null;
  function searchIndex() {
    if (SEARCH_IDX) return SEARCH_IDX;
    var I = [];
    function add(type, title, text, kw, to) { I.push({ type: type, title: title, text: text || '', t: norm(title), k: norm((kw || '') + ' ' + (text || '')), to: to }); }
    TERMS.forEach(function (t) { add('Glossaire', t.title, t.def, t.id, ['comprendre', 'glossaire', t.id]); });
    SESSIONS.forEach(function (s) { add('Séance', s.title, s.goal, s.tag + ' ' + s.id, ['entrainer', 'seances', s.id]); });
    PLANS.forEach(function (p) { add('Plan type', p.title, p.goal, p.label, ['entrainer', 'plans', p.id]); });
    BODY.forEach(function (b) { add('Guide', b.title, '', b.label, ['preparer', 'corps', b.id]); });
    GEAR.forEach(function (g) { add('Équipement', g.title, '', '', ['preparer', 'equipement', 'tenue', g.id]); });
    TOOLS.forEach(function (t) { add('Calculateur', t.title, t.desc, t.id, ['comprendre', 'outils', t.id]); });
    add('Outil', 'Générer mon plan d’entraînement', 'Six questions, un plan semaine par semaine.', 'plan programme calendrier entrainement 5 km 10 km semi marathon objectif', ['entrainer', 'plan']);
    add('Outil', 'Quelle chaussure pour moi ?', 'Quatre questions, un type de chaussure.', 'chaussures baskets running shoes', ['preparer', 'equipement', 'chaussures']);
    add('Outil', 'Que mettre selon la météo ?', 'Réglez la température, on compose votre tenue.', 'meteo temps froid chaud pluie tenue vetements', ['preparer', 'equipement', 'meteo']);
    SEARCH_IDX = I; return I;
  }
  function searchFor(q) {
    var toks = norm(q).split(/\s+/).filter(Boolean);
    if (!toks.length) return [];
    var out = [];
    searchIndex().forEach(function (it) {
      var sc = 0;
      for (var i = 0; i < toks.length; i++) {
        var tk = toks[i], s = it.t.indexOf(tk) === 0 ? 100 : it.t.indexOf(' ' + tk) !== -1 ? 80 : it.t.indexOf(tk) !== -1 ? 60 : it.k.indexOf(tk) !== -1 ? 20 : 0;
        if (!s) return; sc += s;
      }
      out.push({ it: it, sc: sc + (it.type === 'Outil' ? 30 : 0) });
    });
    out.sort(function (x, y) { return y.sc - x.sc; });
    return out.slice(0, 6).map(function (o) { return o.it; });
  }
  function homeSearch() {
    var input = h('input', { type: 'search', id: 'hs', class: 'hs__in', placeholder: 'Un mot, une question…', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Rechercher dans le guide' });
    var res = h('div', { class: 'hs__res', 'aria-live': 'polite' });
    var sugg = h('div', { class: 'hs__sugg' }, ['VMA', 'Fractionné', 'Chaussures'].map(function (w) {
      return h('button', { type: 'button', class: 'chip', text: w, onclick: function () { input.value = T(w); draw(); input.focus(); } });
    }));
    function draw() {
      res.textContent = '';
      var q = input.value.trim();
      sugg.style.display = q ? 'none' : '';
      if (!q) return;
      var r = searchFor(q);
      if (!r.length) { res.appendChild(h('p', { class: 'hs__none', text: 'Aucun résultat. Essayez un autre mot, ou parcourez tout le glossaire.' })); res.appendChild(h('a', { class: 'btn btn--small', href: route(['comprendre', 'glossaire']), text: 'Ouvrir le glossaire' })); return; }
      r.forEach(function (it) {
        res.appendChild(h('a', { class: 'sr', href: route(it.to) }, [h('span', { class: 'sr__t', text: it.title }), h('span', { class: 'sr__k', text: it.type }), it.text ? h('span', { class: 'sr__d', text: it.text }) : null]));
      });
    }
    input.addEventListener('input', draw);
    return h('div', { class: 'hs' }, [h('label', { class: 'hs__l', for: 'hs', text: 'Que cherchez-vous ?' }), input, sugg, res]);
  }

  function viewHome() {
    var root = h('div', { class: 'view' });
    root.appendChild(h('section', { class: 'hero hero--search hero--photo' }, [
      h('picture', { class: 'hero__bg', 'aria-hidden': 'true' }, [
        h('source', { media: '(min-width: 720px)', srcset: 'img/hero-wide.jpg' }),
        h('img', { src: 'img/hero-tall.jpg', alt: '', decoding: 'async', fetchpriority: 'high' })
      ]),
      h('svg', { class: 'hero__topo', viewBox: '0 0 800 400', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true', html: '<g fill="none" stroke="currentColor" stroke-width="1.2"><path d="M-20 330C90 290 150 350 260 310S440 210 540 250 720 310 840 240"/><path d="M-20 290C100 246 160 306 268 268S446 172 546 210 722 266 840 200"/><path d="M-20 250C110 202 170 262 276 226S452 134 552 170 724 222 840 160"/><path d="M-20 210C120 158 180 218 284 184S458 96 558 130 726 178 840 120"/><path d="M-20 170C130 114 190 174 292 142S464 58 564 90 728 134 840 80"/></g>' }),
      h('div', { class: 'hero__in' }, [
        h('p', { class: 'eyebrow', text: 'Move with intent' }),
        h('h1', { id: 'page-title', tabindex: '-1', text: 'Le guide du coureur, sans prise de tête.' }),
        h('p', { class: 'hero__lead', text: 'Un mot, une séance, un plan : la réponse en quelques secondes.' }),
        homeSearch(),
        h('div', { class: 'hero__cta' }, [
          h('a', { class: 'btn btn--primary btn--small', href: route(['entrainer', 'plan']), text: 'Faire mon plan' }),
          h('a', { class: 'btn btn--ghost btn--small', href: route(['preparer', 'equipement', 'chaussures']), text: 'Choisir mes chaussures' }),
          h('a', { class: 'btn btn--ghost btn--small', href: route(['entrainer', 'courses']), text: 'Voir les courses' })
        ])
      ])
    ]));

    var doors = [
      { to: ['comprendre'], ic: IC.learn, t: 'Comprendre', d: 'Le glossaire du coureur et quatre calculateurs.' },
      { to: ['entrainer'], ic: IC.train, t: 'S’entraîner', d: 'Votre plan personnalisé, l’effort juste, les séances.' },
      { to: ['preparer'], ic: IC.prep, t: 'Se préparer', d: 'Échauffement, nutrition, chaleur, chaussures et tenue.' },
      { to: ['quiz'], ic: IC.quiz, t: 'Tester', d: 'Un quiz par thème, avec explications.' }
    ];
    var term = TERMS[Math.floor(Date.now() / 86400000) % TERMS.length];
    var more = h('details', { class: 'more' }, [
      h('summary', { text: 'Tout explorer' }),
      h('div', { class: 'doors' }, doors.map(function (d) {
        return h('a', { class: 'door', href: route(d.to) }, [svg(d.ic, 'door__ico'), h('span', { class: 'door__t', text: d.t }), h('span', { class: 'door__d', text: d.d })]);
      })),
      h('a', { class: 'wotd', href: route(['comprendre', 'glossaire', term.id]) }, [
        h('span', { class: 'wotd__l', text: 'Le mot du jour' }),
        h('span', { class: 'wotd__t', text: term.title }),
        h('span', { class: 'wotd__d', text: term.def }),
        h('span', { class: 'wotd__go', text: 'Lire la fiche' })
      ]),
    ]);
    root.appendChild(h('div', { class: 'wrap' }, [promoVideo(), more, disclaimer()]));
    return root;
  }

  function promoVideo() {
    var v = h('video', { class: 'pv__v', controls: '', playsinline: '', preload: 'none', poster: 'img/promo-poster-' + LANG + '.jpg', 'aria-label': F('{0}, vidéo de 15 secondes avec musique', 'WikiRun by NOMA') }, [
      h('source', { src: 'video/noma-wikirun-' + LANG + '.mp4', type: 'video/mp4' })
    ]);
    v.setAttribute('controlslist', 'nodownload');
    var ON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
    var OFF = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6M21 9l-5 6"/></svg>';
    var mute = h('button', { class: 'pv__m', type: 'button' });
    function paint() {
      mute.innerHTML = v.muted ? OFF : ON;
      mute.setAttribute('aria-pressed', v.muted ? 'true' : 'false');
      mute.setAttribute('aria-label', v.muted ? T('Activer le son') : T('Couper le son'));
      mute.title = v.muted ? T('Activer le son') : T('Couper le son');
    }
    mute.addEventListener('click', function () { v.muted = !v.muted; paint(); });
    v.addEventListener('volumechange', paint);
    paint();
    return h('section', { class: 'pv', 'aria-labelledby': 'pv-t' }, [
      h('p', { class: 'eyebrow', text: 'En 15 secondes' }),
      h('h2', { id: 'pv-t', class: 'pv__t', text: 'Découvrir WikiRun' }),
      h('div', { class: 'pv__w' }, [v, mute])
    ]);
  }

  /* ======================= COMPRENDRE ======================= */
  var glState = { cat: 'all', q: '', open: null };
  var COMP_SUBS = [['glossaire', 'Glossaire'], ['outils', 'Outils']];

  function viewLearn(p) {
    var sub = p[1] || 'glossaire';
    if (sub === 'glossaire' && p[2]) return viewTerm(p[2]);
    if (sub === 'outils' && p[2]) return viewTool(p[2]);
    var root = h('div', { class: 'view wrap' });
    root.appendChild(head('Comprendre', 'Tapez un mot, ou choisissez un thème.'));
    root.appendChild(subnav(COMP_SUBS, sub, ['comprendre']));
    if (sub === 'outils') {
      root.appendChild(h('div', { class: 'stack' }, TOOLS.map(function (t) { return card(['comprendre', 'outils', t.id], IC.calc, t.title, t.desc, null, mem.seen['tool:' + t.id]); })));
      return root;
    }
    var input = h('input', { type: 'search', placeholder: 'Rechercher : allure, VMA, seuil…', value: glState.q, autocomplete: 'off', id: 'gl-q' });
    var search = h('label', { class: 'search' }, [svg(IC.search, 'search__ico'), h('span', { class: 'sr-only', text: 'Rechercher un terme' }), input]);
    var ess = ['pace', 'hr', 'vma', 'rpe', 'zones', 'threshold'].map(function (id) { return byId(TERMS, id); }).filter(Boolean);
    var essBox = h('section', { class: 'ess' }, [h('h2', { class: 'ess__t', text: 'Les essentiels' }), h('div', { class: 'ess__chips' }, ess.map(function (t) {
      return h('a', { class: 'chip chip--dark', href: route(['comprendre', 'glossaire', t.id]), text: t.title.split(' — ')[0].split(' (')[0] });
    }))]);
    var out = h('div', { class: 'gl', 'aria-live': 'polite' });
    function row(t, long) {
      return h('a', { href: route(['comprendre', 'glossaire', t.id]), class: 'trow' }, [
        h('span', { class: 'trow__t', text: t.title }),
        long ? h('span', { class: 'trow__d', text: t.def }) : null,
        mem.seen['term:' + t.id] ? h('span', { class: 'done', 'aria-label': 'Déjà consulté' }, [svg(IC.check, 'done__ico')]) : null,
        svg(CHEV, 'rowcard__chev')
      ]);
    }
    function paint() {
      out.textContent = '';
      var q = norm(glState.q.trim());
      essBox.style.display = q ? 'none' : '';
      if (q) {
        var shown = TERMS.filter(function (t) { return norm([t.title, t.def, t.why, t.how].join(' ')).indexOf(q) !== -1; });
        if (!shown.length) { out.appendChild(h('div', { class: 'empty' }, [h('strong', { text: 'Aucun terme ne correspond.' }), h('p', { text: 'Essayez un autre mot ou changez de thème.' })])); return; }
        shown.forEach(function (t) { out.appendChild(row(t, true)); });
        return;
      }
      CATS.filter(function (c) { return c.id !== 'all'; }).forEach(function (c) {
        var list = TERMS.filter(function (t) { return t.cat === c.id; });
        var d = h('details', { class: 'grp' }, [h('summary', {}, [h('span', { class: 'grp__t', text: c.label })]), h('div', { class: 'grp__list' }, list.map(function (t) { return row(t, false); }))]);
        if (glState.open === c.id) d.open = true;
        d.addEventListener('toggle', function () { if (d.open) glState.open = c.id; else if (glState.open === c.id) glState.open = null; });
        out.appendChild(d);
      });
    }
    input.addEventListener('input', function () { glState.q = this.value; paint(); });
    root.appendChild(search); root.appendChild(essBox);
    root.appendChild(out); paint();
    return root;
  }

  var TOPO = '<g fill="none" stroke="currentColor" stroke-width="1.2"><path d="M-20 330C90 290 150 350 260 310S440 210 540 250 720 310 840 240"/><path d="M-20 290C100 246 160 306 268 268S446 172 546 210 722 266 840 200"/><path d="M-20 250C110 202 170 262 276 226S452 134 552 170 724 222 840 160"/><path d="M-20 210C120 158 180 218 284 184S458 96 558 130 726 178 840 120"/></g>';
  var CAT_COLOR = { base: '#9CC8D8', cardio: '#FF704F', physio: '#4C8F89', load: '#D99A42' };
  /* En-tête des fiches : dégradé bleu ciel, courbes de niveau, trait de couleur de la famille. */
  function dhero(title, lead, opts) {
    opts = opts || {};
    var inner = h('div', { class: 'wrap wrap--read dhero__in' });
    if (opts.back) inner.appendChild(h('a', { href: route(opts.back[0]), class: 'back' }, [svg(IC.back, 'back__ico'), opts.back[1]]));
    if (opts.eyebrow) inner.appendChild(h('p', { class: 'dhero__e', text: opts.eyebrow }));
    inner.appendChild(h('h1', { text: title, id: 'page-title', tabindex: '-1' }));
    if (lead) inner.appendChild(h('p', { class: opts.big ? 'dhero__lead dhero__lead--big' : 'dhero__lead', text: lead }));
    if (opts.extra) inner.appendChild(opts.extra);
    return h('header', { class: 'dhero', style: opts.color ? '--acc:' + opts.color : null }, [h('svg', { class: 'dhero__topo', viewBox: '0 0 800 400', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true', html: TOPO }), inner]);
  }
  /* Routine guidée : un exercice à la fois, avec compte à rebours. */
  function routinePlayer(label, steps, secs) {
    var box = h('section', { class: 'rt' });
    var timer = null;
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function idle() {
      stop(); box.textContent = '';
      box.appendChild(h('div', { class: 'rt__idle' }, [
        h('div', {}, [h('strong', { text: label }), h('span', { text: F('{0} exercices · environ {1} min', steps.length, Math.max(1, Math.round(steps.length * (secs + 5) / 60))) })]),
        h('button', { type: 'button', class: 'btn btn--primary btn--small', text: 'Lancer la routine', onclick: function () { run(0); } })
      ]));
    }
    function run(i) {
      stop(); box.textContent = '';
      if (i >= steps.length) {
        box.appendChild(h('div', { class: 'rt__done' }, [h('strong', { text: 'Routine terminée.' }), h('span', { text: 'Bien joué. Hydratez-vous et passez à la suite.' }), h('button', { type: 'button', class: 'btn btn--small', text: 'Recommencer', onclick: idle })]));
        try { if (navigator.vibrate) navigator.vibrate([80, 60, 80]); } catch (e) { /* ignoré */ }
        return;
      }
      var s = steps[i], left = secs, paused = false;
      var num = h('span', { class: 'rt__n', text: String(left) });
      var ring = h('i', { class: 'rt__bar' });
      var pauseBtn = h('button', { type: 'button', class: 'btn btn--small', text: 'Pause', onclick: function () { paused = !paused; pauseBtn.textContent = T(paused ? 'Reprendre' : 'Pause'); } });
      box.appendChild(h('div', { class: 'rt__run' }, [
        h('p', { class: 'rt__step', text: F('Exercice {0} sur {1}', i + 1, steps.length) }),
        h('h3', { text: s.t }), h('p', { class: 'rt__d', text: s.d || '' }),
        h('div', { class: 'rt__clock', role: 'timer', 'aria-live': 'off' }, [num, h('small', { text: 's' })]),
        h('div', { class: 'rt__track' }, [ring]),
        h('div', { class: 'row-actions' }, [pauseBtn, h('button', { type: 'button', class: 'btn btn--small', text: 'Passer', onclick: function () { run(i + 1); } }), h('button', { type: 'button', class: 'btn btn--small', text: 'Arrêter', onclick: idle })])
      ]));
      requestAnimationFrame(function () { ring.style.transition = 'width ' + secs + 's linear'; ring.style.width = '100%'; });
      timer = setInterval(function () {
        if (!document.body.contains(box)) { stop(); return; }
        if (paused) { ring.style.transition = 'none'; ring.style.width = ((secs - left) / secs * 100) + '%'; return; }
        left--; num.textContent = String(Math.max(left, 0));
        if (left <= 0) { try { if (navigator.vibrate) navigator.vibrate(120); } catch (e) { /* ignoré */ } run(i + 1); }
      }, 1000);
    }
    idle();
    return box;
  }

  function viewTerm(id) {
    var t = byId(TERMS, id); if (!t) return notFound();
    see('term:' + id); track('term_open', id);
    var i = TERMS.indexOf(t), root = h('div', { class: 'view' });
    root.appendChild(dhero(t.title, t.def, { back: [['comprendre', 'glossaire'], 'Glossaire'], eyebrow: byId(CATS, t.cat).label, color: CAT_COLOR[t.cat], big: true }));
    var body = h('div', { class: 'wrap wrap--read tbody' });
    var tabs = [['why', 'Pourquoi', t.why], ['how', 'Comment', t.how], ['tip', 'À savoir', t.tip]];
    var panel = h('div', { class: 'tpanel', role: 'tabpanel', 'aria-live': 'polite' });
    var bar = h('div', { class: 'seg seg--t', role: 'tablist', 'aria-label': 'Choisir une rubrique' });
    function show(k) {
      Array.prototype.forEach.call(bar.children, function (b) { var on = b.dataset.k === k; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', String(on)); });
      var tb = tabs.filter(function (x) { return x[0] === k; })[0];
      panel.textContent = ''; panel.appendChild(h('p', { text: tb[2] }));
    }
    tabs.forEach(function (tb) { bar.appendChild(h('button', { type: 'button', role: 'tab', 'data-k': tb[0], text: tb[1], onclick: function () { show(tb[0]); } })); });
    body.appendChild(bar); body.appendChild(panel); show('why');
    var rel = TERMS.filter(function (x) { return x.cat === t.cat && x.id !== t.id; }).slice(0, 4);
    if (rel.length) body.appendChild(h('section', { class: 'blk' }, [h('h2', { text: 'Dans la même famille' }), h('div', { class: 'rail rail--chips' }, rel.map(function (r) { return h('a', { class: 'chip chip--dark', href: route(['comprendre', 'glossaire', r.id]), text: r.title.split(' — ')[0].split(' (')[0] }); }))]));
    var pv = TERMS[i - 1], nx = TERMS[i + 1];
    body.appendChild(pager(pv && [['comprendre', 'glossaire', pv.id], pv.title], nx && [['comprendre', 'glossaire', nx.id], nx.title]));
    root.appendChild(body);
    return root;
  }

  /* ---- Outils ---- */
  var TOOLS = [
    { id: 'allure', title: 'Allure et vitesse', desc: 'Convertir min/km en km/h et voir vos temps de passage.', init: toolPace },
    { id: 'temps', title: 'Prévoir un temps de course', desc: 'À partir d’une performance récente, une estimation sur d’autres distances.', init: toolPredict },
    { id: 'zones', title: 'Zones de fréquence cardiaque', desc: 'Un ordre de grandeur à partir de votre FC max.', init: toolZones },
    { id: 'vma', title: 'VMA et allures de séance', desc: 'Après un test de 6 ou 12 minutes, vos allures pour chaque séance.', init: toolVma }
  ];
  function viewTool(id) {
    var t = byId(TOOLS, id); if (!t) return notFound();
    see('tool:' + id); track('tool_open', id);
    var root = h('div', { class: 'view wrap wrap--read' });
    root.appendChild(head(t.title, t.desc, { back: [['comprendre', 'outils'], 'Outils'] }));
    var box = h('div', { class: 'toolbox' }); root.appendChild(box);
    t.init(box);
    root.appendChild(disclaimer());
    return root;
  }
  function resTable(headers, rows) {
    return h('div', { class: 'tablewrap' }, [h('table', { class: 'res-table' }, [
      h('thead', {}, [h('tr', {}, headers.map(function (x) { return h('th', { text: x }); }))]),
      h('tbody', {}, rows.map(function (r) { return h('tr', {}, r.map(function (c, k) { return h('td', { class: k ? 'res-num' : null, text: c }); })); }))
    ])]);
  }
  function bigRow(pairs) { return h('div', { class: 'big' }, pairs.map(function (x) { return h('div', {}, [h('strong', { text: x[0] }), h('span', { text: x[1] })]); })); }

  function toolPace(box) {
    var pace = inputRow('Allure (min:sec par km)', 'pace', '5:30', '5:30'), speed = inputRow('Vitesse (km/h)', 'speed', '10' + COMMA + '9', '10' + COMMA + '9', 'decimal');
    var err = h('p', { class: 'err', role: 'alert' }), out = h('div', { class: 'result' }), sync = false;
    box.appendChild(h('div', { class: 'row' }, [pace, speed])); box.appendChild(err); box.appendChild(out);
    var pi = pace.querySelector('input'), si = speed.querySelector('input');
    function show(m) {
      out.textContent = ''; out.appendChild(bigRow([[fmtPace(m) + ' /km', 'allure'], [(60 / m).toFixed(1).replace('.', COMMA) + ' km/h', 'vitesse']]));
      out.appendChild(resTable(['Distance', 'Temps à cette allure'], [[1, '1 km'], [5, '5 km'], [10, '10 km'], [21.0975, 'Semi-marathon'], [42.195, 'Marathon']].map(function (d) { return [d[1], fmtTime(m * 60 * d[0])]; })));
    }
    pi.addEventListener('input', function () {
      if (sync) return; var m = parsePace(pi.value);
      if (!(m >= 2 && m <= 20)) { setErr(err, 'Entrez une allure entre 2:00 et 20:00 min/km, par exemple 5:30.', [pi]); out.textContent = ''; return; }
      setErr(err, '', [pi, si]); sync = true; si.value = (60 / m).toFixed(1).replace('.', COMMA); sync = false; show(m);
    });
    si.addEventListener('input', function () {
      if (sync) return; var v = parseNum(si.value);
      if (!(v >= 3 && v <= 30)) { setErr(err, 'Entrez une vitesse entre 3 et 30 km/h.', [si]); out.textContent = ''; return; }
      setErr(err, '', [pi, si]); sync = true; pi.value = fmtPace(60 / v); sync = false; show(60 / v);
    });
    show(5.5);
  }
  function toolPredict(box) {
    var sel = h('select', { name: 'd' }, [['1', '1 km'], ['3', '3 km'], ['5', '5 km'], ['10', '10 km'], ['21.0975', 'Semi-marathon']].map(function (o) { return h('option', { value: o[0], selected: o[0] === '5' ? true : null, text: o[1] }); }));
    var time = inputRow('Temps réalisé (h:mm:ss ou mm:ss)', 't', '27:30', '27:30');
    var err = h('p', { class: 'err', role: 'alert' }), out = h('div', { class: 'result' });
    box.appendChild(h('div', { class: 'row' }, [h('label', {}, ['Distance de référence', sel]), time])); box.appendChild(err); box.appendChild(out);
    box.appendChild(h('p', { class: 'foot', text: 'Formule de Riegel : T₂ = T₁ × (D₂ ÷ D₁)^1,06. C’est une estimation : elle suppose un entraînement adapté à la distance visée et devient moins fiable vers les longues distances.' }));
    var ti = time.querySelector('input');
    function run() {
      var d1 = parseFloat(sel.value), t1 = parseTime(ti.value);
      if (!(t1 >= 60 && t1 <= 21600)) { setErr(err, 'Entrez un temps valide, par exemple 27:30 ou 1:02:10.', [ti]); out.textContent = ''; return; }
      setErr(err, '', [ti]); out.textContent = '';
      out.appendChild(resTable(['Distance', 'Temps estimé', 'Allure'], [[1, '1 km'], [3, '3 km'], [5, '5 km'], [10, '10 km'], [21.0975, 'Semi-marathon'], [42.195, 'Marathon']].map(function (d) { var t2 = t1 * Math.pow(d[0] / d1, 1.06); return [d[1], fmtTime(t2), fmtPace(t2 / 60 / d[0]) + ' /km']; })));
    }
    sel.addEventListener('change', run); ti.addEventListener('input', run); run();
  }
  function toolZones(box) {
    var mx = inputRow('FC max (bpm)', 'max', '185', '185', 'numeric'), rs = inputRow('FC de repos (bpm, optionnel)', 'rest', '', '60', 'numeric'), age = inputRow('Je ne connais pas ma FC max : mon âge', 'age', '', '35', 'numeric');
    var est = h('button', { type: 'button', class: 'btn btn--small', text: 'Estimer ma FC max' });
    var err = h('p', { class: 'err', role: 'alert' }), out = h('div', { class: 'result' });
    box.appendChild(h('div', { class: 'row' }, [mx, rs])); box.appendChild(h('div', { class: 'row row--one' }, [age, est])); box.appendChild(err); box.appendChild(out);
    box.appendChild(h('p', { class: 'foot', text: 'Estimation par la formule de Tanaka (208 − 0,7 × âge) : l’écart individuel peut dépasser 10 bpm. Sans FC de repos, les zones sont un pourcentage de la FC max ; avec, elles utilisent la réserve cardiaque (méthode Karvonen).' }));
    var Z = [['Zone 1 · Récupération', 0.5, 0.6, '#9CC8D8'], ['Zone 2 · Endurance', 0.6, 0.7, '#4C8F89'], ['Zone 3 · Tempo', 0.7, 0.8, '#D99A42'], ['Zone 4 · Seuil', 0.8, 0.9, '#FF704F'], ['Zone 5 · Maximal', 0.9, 1, '#C94F45']];
    var mi = mx.querySelector('input'), ri = rs.querySelector('input'), ai = age.querySelector('input');
    function run() {
      var m = parseFloat(mi.value), r = ri.value.trim() === '' ? null : parseFloat(ri.value);
      if (!(m >= 120 && m <= 230)) { setErr(err, 'Entrez une FC max entre 120 et 230 bpm.', [mi]); out.textContent = ''; return; }
      if (r !== null && !(r >= 30 && r < m - 20)) { setErr(err, 'La FC de repos doit être comprise entre 30 bpm et votre FC max moins 20.', [ri]); out.textContent = ''; return; }
      setErr(err, '', [mi, ri]); out.textContent = '';
      var rows = Z.map(function (z) {
        var lo = r === null ? m * z[1] : r + (m - r) * z[1], hi = r === null ? m * z[2] : r + (m - r) * z[2];
        var dot = h('span', { class: 'zdot' }); dot.style.background = z[3];
        return h('tr', {}, [h('td', {}, [dot, z[0]]), h('td', { class: 'res-num', text: Math.round(lo) + ' – ' + Math.round(hi) })]);
      });
      out.appendChild(h('div', { class: 'tablewrap' }, [h('table', { class: 'res-table' }, [h('thead', {}, [h('tr', {}, [h('th', { text: 'Zone' }), h('th', { text: 'Plage (bpm)' })])]), h('tbody', {}, rows)])]));
    }
    est.addEventListener('click', function () { var a = parseFloat(ai.value); if (!(a >= 10 && a <= 90)) { setErr(err, 'Entrez un âge entre 10 et 90 ans.', [ai]); return; } setErr(err, '', [ai]); mi.value = Math.round(208 - 0.7 * a); run(); });
    mi.addEventListener('input', run); ri.addEventListener('input', run); run();
  }
  function toolVma(box) {
    var sel = h('select', { name: 'test' }, [h('option', { value: '6', text: '6 minutes' }), h('option', { value: '12', text: '12 minutes (Cooper)' })]);
    var dist = inputRow('Distance parcourue (mètres)', 'dist', '1500', '1500', 'numeric');
    var err = h('p', { class: 'err', role: 'alert' }), out = h('div', { class: 'result' });
    box.appendChild(h('div', { class: 'row' }, [h('label', {}, ['Test', sel]), dist])); box.appendChild(err); box.appendChild(out);
    box.appendChild(h('p', { class: 'foot', text: 'VMA = distance ÷ 100 pour 6 minutes, distance ÷ 200 pour 12 minutes. À réaliser reposé, après un bon échauffement, à allure régulière.' }));
    var P = [['Footing d’endurance', 0.6, 0.7], ['Tempo / seuil', 0.8, 0.9], ['Allure 10 km (indicatif)', 0.85, 0.9], ['Fractionné long', 0.9, 0.95], ['Fractionné court / VMA', 0.95, 1.05]];
    var di = dist.querySelector('input');
    function run() {
      var d = parseNum(di.value), mins = parseFloat(sel.value), vma = d / (mins === 6 ? 100 : 200), lim = mins === 6 ? [900, 2500] : [1800, 5000];
      if (!(d >= lim[0] && d <= lim[1])) { setErr(err, F('Entrez une distance réaliste en mètres (entre {0} et {1} m).', lim[0], lim[1]), [di]); out.textContent = ''; return; }
      setErr(err, '', [di]); out.textContent = '';
      out.appendChild(bigRow([[vma.toFixed(1).replace('.', COMMA) + ' km/h', F('VMA estimée · {0} /km', fmtPace(60 / vma))]]));
      out.appendChild(resTable(['Séance', 'Allure /km'], P.map(function (p) { return [p[0], fmtPace(60 / (vma * p[2])) + ' – ' + fmtPace(60 / (vma * p[1]))]; })));
    }
    sel.addEventListener('change', run); di.addEventListener('input', run); run();
  }

  /* ======================= S'ENTRAÎNER ======================= */
  var TRAIN_SUBS = [['plan', 'Mon plan'], ['seances', 'Séances'], ['plans', 'Plans types'], ['courses', 'Courses']];
  var sLevel = 'all';
  var RPE = [
    { n: 1, l: 'Très très facile', talk: 'Vous pourriez chanter.', z: 'Zone 1', s: ['recovery'] },
    { n: 2, l: 'Très facile', talk: 'Vous parlez sans y penser.', z: 'Zone 1', s: ['recovery'] },
    { n: 3, l: 'Facile', talk: 'Conversation sans effort, phrases longues.', z: 'Zones 1 à 2', s: ['easy', 'long', 'recovery'] },
    { n: 4, l: 'Confortable', talk: 'Vous parlez en phrases complètes.', z: 'Zone 2', s: ['easy', 'long'] },
    { n: 5, l: 'Modéré', talk: 'Phrases un peu plus courtes.', z: 'Zones 2 à 3', s: ['progressive', 'fartlek'] },
    { n: 6, l: 'Un peu dur', talk: 'Quelques phrases, il faut respirer.', z: 'Zone 3', s: ['progressive', 'race-pace'] },
    { n: 7, l: 'Soutenu', talk: 'Quelques mots à la fois.', z: 'Zones 3 à 4', s: ['tempo', 'race-pace'] },
    { n: 8, l: 'Dur', talk: 'Un ou deux mots maximum.', z: 'Zone 4', s: ['long-intervals', 'hills'] },
    { n: 9, l: 'Très dur', talk: 'Impossible de parler.', z: 'Zones 4 à 5', s: ['short', 'test'] },
    { n: 10, l: 'Maximal', talk: 'Tenable quelques secondes seulement.', z: 'Zone 5', s: ['strides', 'test'] }
  ];
  var ZC = { 1: '#9CC8D8', 2: '#4C8F89', 3: '#D99A42', 4: '#FF704F', 5: '#C94F45' };

  function viewTrain(p) {
    var sub = p[1] || 'plan';
    if (sub === 'effort') sub = 'seances';
    if (sub === 'semaine') sub = 'plan';
    if (sub === 'seances' && p[2]) return viewSession(p[2]);
    if (sub === 'plans' && p[2]) return viewPlan(p[2]);
    var root = h('div', { class: 'view wrap' });
    root.appendChild(head('S’entraîner', 'Générez votre plan, trouvez l’effort juste, choisissez une séance.'));
    root.appendChild(subnav(TRAIN_SUBS, sub, ['entrainer']));
    if (sub === 'plan') root.appendChild(viewPlanner());
    else if (sub === 'seances') root.appendChild(viewSessions());
    else if (sub === 'courses') root.appendChild(viewRaces());
    else if (sub === 'plans') root.appendChild(h('div', { class: 'stack' }, PLANS.map(function (pl) { return card(['entrainer', 'plans', pl.id], IC.plan, pl.title, F('Objectif : {0}', pl.goal), F('{0} semaines · {1}', pl.weeks, pl.perWeek), mem.seen['plan:' + pl.id]); })));
    else root.appendChild(viewPlanner());
    return root;
  }

  /* ======================= Calendrier des courses ======================= */
  var raceF = { kind: 'all', dist: 'all' };
  var RKIND = [['all', 'Toutes'], ['road', 'Route'], ['trail', 'Trail']];
  var RDIST = [['all', 'Toutes distances'], ['short', '12 km et moins'], ['half', '13 à 29 km'], ['long', '30 km et plus']];
  function raceOk(r) {
    var km = r.distances_km.length ? Math.max.apply(null, r.distances_km) : 0;
    if (raceF.kind !== 'all' && r.kind !== raceF.kind) return false;
    if (raceF.dist === 'all') return true;
    if (!km) return false;
    return raceF.dist === 'short' ? km <= 12 : raceF.dist === 'half' ? km > 12 && km < 30 : km >= 30;
  }
  /* Distance d'une course → objectif du générateur (null si non couvert). */
  function raceGoal(kind, km) {
    if (km >= 46) return { goal: 'ultra', goalKm: km <= 200 ? km : null };
    if (kind === 'trail' && km >= 10) return { goal: 'trail', goalKm: km };
    if (km >= 40) return { goal: '42k', goalKm: null };
    if (km >= 16 && km < 30) return { goal: '21k', goalKm: null };
    if (km >= 8 && km < 16) return { goal: '10k', goalKm: null };
    if (km >= 4 && km < 8) return { goal: '5k', goalKm: null };
    return null;
  }
  var SRC_NAME = { sportsense: 'Sportsense', myevents: 'MyEvents', finisher: 'Finisher' };
  /* Données : calendrier collecté + corrections de l'admin (distances, masquer). */
  var racesP = null;
  function loadRaces(force) {
    if (racesP && !force) return racesP;
    var j = function (u) { return fetch(u + '?v=' + Date.now()).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); };
    racesP = Promise.all([j('data/races.json'), j('data/overrides.json')]).then(function (x) {
      if (!x[0]) throw new Error('races');
      var ov = x[1] || {};
      return (racesCache = x[0].races.map(function (r) {
        var id = (r.ids || [r.id]).filter(function (i) { return ov[i]; })[0], o = id ? ov[id] : null;
        if (o) { r = Object.assign({}, r, { edited: true }); if (o.distances_km) r.distances_km = o.distances_km; r.hidden = !!o.hidden; }
        return r;
      }));
    });
    return racesP;
  }
  function raceLabel(r) { return r.kind === 'trail' ? T('Trail') : r.kind === 'road' ? T('Route') : ''; }
  var KIDS_MAX = 2; /* 2 km et moins : course enfants (étiquette automatique) */
  function raceDists(r) { return r.distances_km.length ? r.distances_km.map(function (k) { return String(k).replace('.', COMMA) + ' km' + (k <= KIDS_MAX ? ' (' + T('enfants') + ')' : ''); }).join(' · ') : T('Distances à confirmer'); }

  /* Fenêtre modale commune (fiche course, fiche blessure) : fermeture par Échap, clic à côté ou ×, focus piégé et rendu à l'ouverture. */
  function openModal(build, opener, cls) {
    var prevFocus = opener || document.activeElement, ov, x;
    var close = function () { document.removeEventListener('keydown', onKey); ov.remove(); document.body.classList.remove('modal-open'); if (prevFocus && prevFocus.focus) prevFocus.focus(); };
    var onKey = function (e) {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { var f = ov.querySelectorAll('a[href],button'); if (!f.length) return; var first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
    };
    var body = build(close);
    x = h('button', { type: 'button', class: 'rd__x', 'aria-label': 'Fermer', onclick: close }, [h('span', { 'aria-hidden': 'true', text: '×' })]);
    ov = h('div', { class: 'rd', onclick: function (e) { if (e.target === ov) close(); } }, [h('div', { class: 'rd__card' + (cls ? ' ' + cls : ''), role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'rd-title' }, [x].concat(body))]);
    document.body.appendChild(ov); document.body.classList.add('modal-open');
    document.addEventListener('keydown', onKey);
    x.focus();
    return close;
  }

  /* Fiche d'une course : fenêtre avec photo, infos et lien vers la source. */
  function openRace(r, opener) {
    var d = new Date(r.date + 'T12:00:00');
    openModal(function (close) {
    var prep = r.distances_km.map(function (km) { return [km, raceGoal(r.kind, km)]; }).filter(function (x) { return x[1]; });
    var urls = r.urls || { x: r.url }, keys = Object.keys(urls);
    var body = [];
    if (r.image) body.push(h('img', { class: 'rd__img', src: r.image, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer', onerror: function () { this.remove(); } }));
    body.push(h('div', { class: 'rd__b' }, [
      h('p', { class: 'rd__e', text: [raceLabel(r), r.place].filter(Boolean).join(' · ') }),
      h('h2', { id: 'rd-title', text: r.title }),
      h('p', { class: 'rd__date', text: d.toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) }),
      h('p', { class: 'rd__k', text: raceDists(r) + (r.price_from_tnd ? ' · ' + F('dès {0} DT', r.price_from_tnd) : '') }),
      r.summary ? h('p', { class: 'rd__s', text: r.summary + (r.summary.length >= 279 ? '…' : '') }) : null,
      prep.length ? h('div', { class: 'race__go' }, [h('span', { text: 'Me préparer pour :' })].concat(prep.map(function (x) {
        return h('button', { type: 'button', class: 'race__btn', text: String(x[0]).replace('.', COMMA) + ' km', 'aria-label': F('Générer un plan pour {0}, {1} km', r.title, x[0]), onclick: function () {
          pendingRace = { goal: x[1].goal, goalKm: x[1].goalKm, ts: new Date(r.date + 'T00:00:00').getTime(), title: r.title, id: r.id };
          close(); location.hash = route(['entrainer', 'plan']).replace(/^#/, '');
        } });
      }))) : null,
      h('div', { class: 'rd__links' }, keys.map(function (k, i) {
        return h('a', { class: 'btn ' + (i === 0 ? 'btn--primary' : 'btn--small'), href: urls[k], target: '_blank', rel: 'noopener noreferrer', text: F('Voir sur {0}', /facebook\.com/.test(urls[k]) ? 'Facebook' : (SRC_NAME[k] || T('la source'))) });
      })),
      h('p', { class: 'rd__n', text: 'Informations et visuel proviennent du site de l’organisateur ou de la billetterie. Vérifiez date et conditions à la source.' })
    ]));
      return body;
    }, opener);
  }

  /* Fiche d'une blessure fréquente : photo avec point rouge, description, signes, conseils et quand consulter. */
  function openInjury(c, opener) {
    var sh = c.sheet;
    function list(items) { return h('ul', { class: 'rd__l' }, items.map(function (t) { return h('li', { text: t }); })); }
    openModal(function () {
      var ph = photo(c.img, '', 'ph--modal'); if (c.focus) focusPhoto(ph, c.focus);
      return [ph, h('div', { class: 'rd__b' }, [
        h('p', { class: 'rd__e', text: 'Blessure fréquente' }),
        h('h2', { id: 'rd-title', text: c.t }),
        h('p', { class: 'rd__s', text: sh.what }),
        h('h3', { class: 'rd__h', text: 'Les signes' }), list(sh.signs),
        h('h3', { class: 'rd__h', text: 'Que faire' }), list(sh.todo),
        h('h3', { class: 'rd__h', text: 'Quand consulter' }), h('p', { class: 'rd__s', text: sh.see }),
        h('p', { class: 'rd__n', text: 'Contenu éducatif : il ne remplace pas un avis médical. En cas de doute, consultez un médecin ou un kiné.' })
      ])];
    }, opener, 'rd__card--sheet');
  }

  function viewRaces() {
    var root = h('div', { class: 'rc' });
    var list = h('div', { class: 'rc__list', 'aria-live': 'polite' });
    var races = null;
    function filters(rows, key) {
      return h('div', { class: 'rcf', role: 'group' }, rows.map(function (o) {
        return h('button', { type: 'button', class: 'rcf__b' + (raceF[key] === o[0] ? ' is-on' : ''), 'aria-pressed': String(raceF[key] === o[0]), text: o[1], onclick: function () { raceF[key] = o[0]; paint(); } });
      }));
    }
    var bars = h('div', { class: 'rc__bars' });
    function paint() {
      bars.textContent = ''; bars.appendChild(filters(RKIND, 'kind')); bars.appendChild(filters(RDIST, 'dist'));
      list.textContent = '';
      if (!races) { list.appendChild(h('p', { class: 'muted', text: 'Chargement du calendrier…' })); return; }
      var rows = races.filter(function (r) { return r.upcoming && r.date && !r.hidden && raceOk(r); }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
      if (!rows.length) list.appendChild(h('p', { class: 'muted', text: 'Aucune course ne correspond. Essayez d’élargir les filtres.' }));
      rows.forEach(function (r) {
        var d = new Date(r.date + 'T12:00:00');
        var open = function (e) { openRace(r, e.currentTarget); };
        list.appendChild(h('article', { class: 'race', role: 'button', tabindex: '0', 'aria-haspopup': 'dialog', 'aria-label': F('{0}, voir la fiche', r.title), onclick: open, onkeydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(e); } } }, [
          h('div', { class: 'race__d' }, [h('strong', { text: String(d.getDate()) }), h('span', { text: d.toLocaleDateString(LOC, { month: 'short' }) }), h('small', { text: String(d.getFullYear()) })]),
          h('div', { class: 'race__b' }, [
            h('h3', { text: r.title }),
            h('p', { class: 'race__p', text: [raceLabel(r), r.place].filter(Boolean).join(' · ') }),
            h('p', { class: 'race__k', text: raceDists(r) + (r.price_from_tnd ? ' · ' + F('dès {0} DT', r.price_from_tnd) : '') })
          ]),
          h('span', { class: 'race__go2', 'aria-hidden': 'true', text: '›' })
        ]));
      });
    }
    root.appendChild(h('p', { class: 'muted', text: 'Courses à venir en Tunisie, mises à jour chaque semaine. Touchez une course pour voir sa fiche.' }));
    root.appendChild(bars); root.appendChild(list);
    root.appendChild(h('a', { class: 'btn btn--primary btn--auto', href: route(['entrainer', 'plan']), text: 'Générer un plan pour une course' }));
    paint();
    loadRaces().then(function (d) { races = d; paint(); })
      .catch(function () { list.textContent = ''; list.appendChild(h('p', { class: 'muted', text: 'Calendrier indisponible pour le moment.' })); });
    return root;
  }

  /* ======================= Espace admin (#admin) ======================= */
  function viewAdmin() {
    var root = h('div', { class: 'view wrap' });
    root.appendChild(head('Espace admin', 'Corriger les distances des courses affichées.'));
    var body = h('div', { class: 'adm' }), tok = '';
    try { tok = sessionStorage.getItem('noma-admin') || ''; } catch (e) { /* ignoré */ }
    var missing = [];
    function api(payload) {
      return fetch('/api/race-override', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, body: j }; }); });
    }
    function login() {
      body.textContent = '';
      var t = h('input', { type: 'password', id: 'adm-t', autocomplete: 'current-password' }), e = h('p', { class: 'err', role: 'alert' });
      var go = function () {
        tok = t.value.trim(); if (!tok) return;
        api({ ping: true }).then(function (r) {
          if (r.status === 401) { e.textContent = 'Code incorrect.'; return; }
          if (r.status === 501) { missing = (r.body && r.body.missing) || []; try { sessionStorage.setItem('noma-admin', tok); } catch (x) { /* ignoré */ } panel(false); return; }
          try { sessionStorage.setItem('noma-admin', tok); } catch (x) { /* ignoré */ } panel(true);
        }).catch(function () { e.textContent = 'Serveur injoignable.'; });
      };
      t.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') go(); });
      body.appendChild(h('div', { class: 'adm__login' }, [h('label', { class: 'fld' }, ['Code administrateur', t]), e, h('button', { type: 'button', class: 'btn btn--primary btn--auto', text: 'Se connecter', onclick: go })]));
    }
    function panel(live) {
      body.textContent = '';
      if (!live) body.appendChild(h('div', { class: 'indic', role: 'note' }, [h('strong', { text: 'Enregistrement automatique non configuré' }), h('span', { text: (missing.length ? 'Variable(s) absente(s) du déploiement : ' + missing.join(', ') + '. ' : '') + 'Après les avoir ajoutées dans Vercel, redéployez. En attendant, copiez le fichier overrides.json ci-dessous.' })]));
      var q = h('input', { type: 'search', class: 'adm__q', placeholder: 'Rechercher une course', 'aria-label': 'Rechercher une course' });
      var only = h('input', { type: 'checkbox', id: 'adm-only' });
      body.appendChild(h('div', { class: 'adm__bar' }, [q, h('label', { class: 'adm__chk' }, [only, 'Sans distance seulement'])]));
      var out = h('div', { class: 'adm__list' }), exp = h('textarea', { class: 'adm__exp', rows: '6', readonly: 'readonly', 'aria-label': 'overrides.json' });
      body.appendChild(out); if (!live) { body.appendChild(h('p', { class: 'muted', text: 'overrides.json (à copier dans training/data/overrides.json) :' })); body.appendChild(exp); }
      var all = [], ovs = {};
      function exportJson() { exp.value = JSON.stringify(ovs, null, 2); }
      function draw() {
        out.textContent = '';
        var term = q.value.trim().toLowerCase();
        var rows = all.filter(function (r) { return r.upcoming && r.date && (!term || r.title.toLowerCase().indexOf(term) >= 0) && (!only.checked || !r.distances_km.length); }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
        out.appendChild(h('p', { class: 'muted', text: rows.length + ' course(s)' }));
        rows.forEach(function (r) {
          var id = (r.ids || [r.id])[0];
          var inp = h('input', { type: 'text', inputmode: 'decimal', value: r.distances_km.map(function (k) { return String(k).replace('.', COMMA); }).join(' '), 'aria-label': 'Distances en km, séparées par des espaces', placeholder: 'ex. 5 10 21' });
          var hid = h('input', { type: 'checkbox' }); hid.checked = !!r.hidden;
          var st = h('span', { class: 'adm__st', role: 'status' });
          var save = h('button', { type: 'button', class: 'btn btn--small btn--primary', text: 'Enregistrer', onclick: function () {
            var ds = inp.value.split(/[;\s/·]+/).filter(Boolean).map(function (v) { return parseNum(v); });
            if (ds.some(function (x) { return !(x >= 0.5 && x <= 400); }) || ds.length > 8) { st.textContent = 'Distances invalides (0,5 à 400 km, 8 maximum).'; return; }
            var val = { id: id, distances_km: ds.filter(function (v, i) { return ds.indexOf(v) === i; }).sort(function (a, b) { return a - b; }), hidden: hid.checked };
            ovs[id] = { distances_km: val.distances_km, hidden: val.hidden }; exportJson();
            st.textContent = 'Enregistrement…';
            if (!live) { st.textContent = 'Ajouté à overrides.json ci-dessous.'; return; }
            api(val).then(function (x) { st.textContent = x.status === 200 ? 'Enregistré. En ligne dans environ une minute.' : ((x.body.error || 'Échec') + (x.body.missing && x.body.missing.length ? ' Variable(s) absente(s) : ' + x.body.missing.join(', ') + '.' : '')); }).catch(function () { st.textContent = 'Serveur injoignable.'; });
          } });
          out.appendChild(h('div', { class: 'adm__row' }, [
            h('div', { class: 'adm__t' }, [h('strong', { text: r.title }), h('small', { text: r.date + ' · ' + (r.sources || [r.source]).map(function (k) { return SRC_NAME[k] || k; }).join(', ') + (r.edited ? ' · corrigée' : '') })]),
            h('label', { class: 'fld' }, ['Distances (km)', inp, h('small', { text: '2 km et moins : étiquetée « enfants » automatiquement.' })]),
            h('label', { class: 'adm__chk' }, [hid, 'Masquer cette course']),
            h('div', { class: 'row-actions' }, [save, st])
          ]));
        });
      }
      q.addEventListener('input', draw); only.addEventListener('change', draw);
      loadRaces(true).then(function (d) { all = d; draw(); }).catch(function () { out.textContent = 'Calendrier indisponible.'; });
    }
    root.appendChild(body);
    if (tok) panel(true); else login();
    return root;
  }

  /* ======================= Générateur de plan ======================= */
  var GEN = window.NOMA_PLANGEN;
  var KIND = { build: 'Progression', recovery: 'Semaine légère', taper: 'Affûtage', race: 'Semaine de course' };
  var dayFmt = function (ts) { return new Date(ts).toLocaleDateString(LOC, { weekday: 'short', day: 'numeric', month: 'short' }); };
  var paceTxt = function (r) { return fmtPace(r[0]) + ' – ' + fmtPace(r[1]) + ' /km'; };
  var LEVELS = [['new', 'Je démarre', 'Je ne cours pas encore, ou moins de 30 minutes d’affilée.'], ['reg', 'Je cours déjà', 'Je cours 5 km ou 30 minutes sans m’arrêter.'], ['adv', 'Je suis à l’aise', 'Je cours régulièrement 10 km ou plus.']];
  var GOAL_OPTS = [['5k', 'Mon 5 km'], ['10k', 'Mon 10 km'], ['21k', 'Un semi-marathon'], ['42k', 'Un marathon'], ['trail', 'Un trail'], ['ultra', 'Un ultra']];
  var REFUSAL_STEP = { invalid: 5, pain: 6, minor: 6, too_soon: 4, too_hard: 1, past_date: 4, health: 6 };

  function indicativeBanner(text) {
    return h('div', { class: 'indic', role: 'note' }, [h('strong', { text: 'Plan indicatif' }), h('span', { text: text || 'Généré à partir de vos réponses. Il ne remplace ni un avis médical ni un coach.' })]);
  }

  var pendingRace = null, racesCache = [];
  function viewPlanner() {
    see('planner');
    var box = h('div', { class: 'planner' });
    if (!GEN) { box.appendChild(h('p', { class: 'err', text: 'Le générateur de plan n’a pas pu se charger. Rechargez la page.' })); return box; }
    var pre = mem.path || {};
    var draft = Object.assign({ daysPerWeek: 3, goal: { '5k': '5k', '10k': '10k', '21k': '21k' }[pre.goal] || null, level: pre.level || null }, mem.planInput || {});
    var rt = pendingRace; pendingRace = null;
    if (rt) draft = { daysPerWeek: draft.daysPerWeek, goal: rt.goal, goalKm: rt.goalKm, raceDate: rt.ts, level: null, raceFixed: true, raceTitle: rt.title, raceId: rt.id };
    var wiz = h('div', { class: 'wiz' });

    function shell(n, title, help) {
      box.textContent = ''; wiz.textContent = '';
      wiz.appendChild(h('p', { class: 'wiz__step', text: F('Question {0} sur {1}', n, 6) }));
      wiz.appendChild(h('div', { class: 'bar' }, [h('i', { style: 'width:' + (n / 6 * 100 - 8) + '%' })]));
      wiz.appendChild(h('h2', { class: 'wiz__q', text: title }));
      if (help) wiz.appendChild(h('p', { class: 'lead', text: help }));
      box.appendChild(indicativeBanner());
      if (draft.raceFixed && draft.raceTitle) box.appendChild(h('p', { class: 'rtnote', text: F('Plan pour : {0} · {1}', draft.raceTitle, new Date(draft.raceDate).toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' })) }));
      box.appendChild(wiz);
    }
    function back(n) { return h('button', { type: 'button', class: 'btn btn--small', text: 'Retour', onclick: function () { step(n); } }); }
    function field(label, el, hint) { return h('label', { class: 'fld' }, [label, el, hint ? h('small', { text: hint }) : null]); }
    var err = function () { return h('p', { class: 'err', role: 'alert' }); };

    function step(n) {
      if (n === 4 && draft.raceFixed && draft.raceDate) n = 5;
      if (n === 1) {
        shell(1, 'Quel est votre objectif ?');
        var rsel = h('select', { id: 'pl-race' }, [h('option', { value: '', text: T('Non, je choisis mon objectif') })]);
        var zone = h('div', { class: 'stack1' }), upc = [];
        var pickGoal = function (goal, goalKm, race) {
          draft.goal = goal; draft.goalKm = goalKm == null ? undefined : goalKm;
          draft.finisher = false;
          if (race) { draft.raceFixed = true; draft.raceDate = new Date(race.date + 'T00:00:00').getTime(); draft.raceTitle = race.title; draft.raceId = race.id; }
          else { draft.raceFixed = false; draft.raceId = null; }
          step(2);
        };
        function draw() {
          zone.textContent = '';
          var race = upc.filter(function (r) { return r.id === rsel.value; })[0];
          var opts;
          if (race) {
            var ds = race.distances_km.map(function (km) { return [km, raceGoal(race.kind, km)]; }).filter(function (x) { return x[1]; });
            if (ds.length) {
              zone.appendChild(h('p', { class: 'wiz__sub', text: 'Quelle distance courez-vous ?' }));
              opts = ds.map(function (x) { return h('button', { type: 'button', class: 'opt', onclick: function () { pickGoal(x[1].goal, x[1].goalKm, race); } }, [h('span', { class: 'opt__t', text: String(x[0]).replace('.', COMMA) + ' km' })]); });
            } else {
              zone.appendChild(h('p', { class: 'wiz__sub', text: 'Distances non renseignées : choisissez votre objectif. La date de la course est reprise automatiquement.' }));
              opts = GOAL_OPTS.map(function (o) { return h('button', { type: 'button', class: 'opt', onclick: function () { pickGoal(o[0], undefined, race); } }, [h('span', { class: 'opt__t', text: o[1] })]); });
            }
          } else {
            opts = GOAL_OPTS.map(function (o) { return h('button', { type: 'button', class: 'opt' + (draft.goal === o[0] && !draft.raceFixed ? ' is-sel' : ''), onclick: function () { pickGoal(o[0]); } }, [h('span', { class: 'opt__t', text: o[1] })]); });
          }
          zone.appendChild(h('div', { class: 'opts' }, opts));
        }
        loadRaces().then(function (all) {
          upc = all.filter(function (r) { return r.upcoming && r.date && !r.hidden; }).sort(function (x, y) { return x.date < y.date ? -1 : 1; });
          if (!upc.length) { rsel.closest('label').remove(); return; }
          upc.forEach(function (r) { rsel.appendChild(h('option', { value: r.id, text: r.title + ' · ' + new Date(r.date + 'T12:00:00').toLocaleDateString(LOC, { day: 'numeric', month: 'short', year: 'numeric' }) })); });
        }).catch(function () { var l = rsel.closest('label'); if (l) l.remove(); });
        rsel.addEventListener('change', draw);
        wiz.appendChild(field('Vous préparez une course du calendrier ?', rsel, 'Si oui, l’objectif et la date sont repris automatiquement.'));
        wiz.appendChild(zone); draw();
      } else if (n === 2) {
        shell(2, 'Où en êtes-vous aujourd’hui ?');
        var lvls = draft.goal === 'ultra' ? LEVELS.filter(function (o) { return o[0] === 'adv'; }) : (draft.goal === '42k' || draft.goal === 'trail') ? LEVELS.filter(function (o) { return o[0] !== 'new'; }) : LEVELS;
        if (lvls !== LEVELS && draft.level && !lvls.some(function (o) { return o[0] === draft.level; })) draft.level = null;
        wiz.appendChild(h('div', { class: 'opts' }, lvls.map(function (o) { return h('button', { type: 'button', class: 'opt' + (draft.level === o[0] ? ' is-sel' : ''), onclick: function () { draft.level = o[0]; step(3); } }, [h('span', { class: 'opt__t', text: o[1] }), h('span', { class: 'opt__d', text: o[2] })]); })));
        if (lvls !== LEVELS) wiz.appendChild(h('p', { class: 'foot', text: draft.goal === 'ultra' ? 'Un ultra demande déjà une solide expérience : plusieurs mois de course régulière.' : 'Pour cet objectif, il faut déjà courir régulièrement.' }));
        wiz.appendChild(back(1));
      } else if (n === 3) {
        shell(3, 'Votre rythme actuel', 'Combien courez-vous par semaine, et combien de sorties voulez-vous faire ?');
        var km = h('input', { type: 'text', inputmode: 'decimal', placeholder: 'ex. 15', value: draft.weeklyKm != null ? String(draft.weeklyKm).replace('.', COMMA) : '', id: 'pl-km' });
        var days = chipGroup([['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']], String(draft.daysPerWeek), 'Sorties par semaine');
        onChips(days, function (v) { draft.daysPerWeek = +v; });
        var e = err();
        var gkm = null;
        if (draft.goal === 'trail' || draft.goal === 'ultra') {
          gkm = h('input', { type: 'text', inputmode: 'decimal', placeholder: draft.goal === 'trail' ? 'ex. 30' : 'ex. 80', value: draft.goalKm != null ? String(draft.goalKm).replace('.', COMMA) : '', id: 'pl-gkm' });
          wiz.appendChild(field(draft.goal === 'trail' ? 'Distance de votre trail (km, entre 10 et 45)' : 'Distance de votre ultra (km, entre 46 et 200)', gkm));
        }
        wiz.appendChild(field('Kilomètres courus par semaine (laissez vide si vous ne savez pas)', km));
        var lr = h('input', { type: 'text', inputmode: 'numeric', placeholder: 'ex. 45', value: draft.longestRunMin != null ? String(draft.longestRunMin) : '', id: 'pl-lr' });
        wiz.appendChild(field('Votre plus longue sortie des 30 derniers jours, en minutes (facultatif)', lr));
        wiz.appendChild(h('div', { class: 'fld' }, [h('span', { class: 'fld__l', text: 'Sorties par semaine' }), days]));
        wiz.appendChild(e);
        wiz.appendChild(h('div', { class: 'row-actions' }, [back(2), h('button', { type: 'button', class: 'btn btn--primary', text: 'Continuer', onclick: function () {
          var v = km.value.trim() === '' ? null : parseNum(km.value);
          if (v !== null && !(v >= 0 && v <= 150)) { setErr(e, 'Entrez un volume entre 0 et 150 km, ou laissez vide.', [km]); return; }
          if (gkm) { var g = gkm.value.trim() === '' ? null : parseNum(gkm.value); var lo = draft.goal === 'trail' ? 10 : 46, hi = draft.goal === 'trail' ? 45 : 200; if (g !== null && !(g >= lo && g <= hi)) { setErr(e, F('Entrez une distance entre {0} et {1} km, ou laissez vide.', lo, hi), [gkm]); return; } draft.goalKm = g; }
          var lrv = lr.value.trim() === '' ? null : parseNum(lr.value);
          if (lrv !== null && !(lrv >= 5 && lrv <= 600)) { setErr(e, 'Entrez une durée en minutes (par exemple 45), ou laissez vide.', [lr]); return; }
          draft.longestRunMin = lrv;
          draft.weeklyKm = v; step(4);
        } })]));
      } else if (n === 4) {
        shell(4, 'Avez-vous une date de course ?', 'Le plan se termine alors à cette date. Sans date, on propose une durée adaptée à votre niveau.');
        var tomorrow = new Date(Date.now() + 86400000), iso = tomorrow.getFullYear() + '-' + pad(tomorrow.getMonth() + 1) + '-' + pad(tomorrow.getDate());
        var dt = h('input', { type: 'date', min: iso, id: 'pl-date', value: draft.raceDate ? (function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); })(new Date(draft.raceDate)) : '' });
        var e4 = err();
        wiz.appendChild(field('Date de la course', dt)); wiz.appendChild(e4);
        wiz.appendChild(h('div', { class: 'row-actions' }, [back(3),
          h('button', { type: 'button', class: 'btn btn--primary', text: 'Continuer', onclick: function () {
            var ts = dt.value ? new Date(dt.value + 'T00:00:00').getTime() : null;
            if (!ts) { setErr(e4, 'Choisissez une date, ou passez cette étape.', [dt]); return; }
            if (ts < Date.now()) { setErr(e4, 'La date doit être dans le futur.', [dt]); return; }
            draft.raceDate = ts; draft.finisher = false; step(5);
          } }),
          h('button', { type: 'button', class: 'btn btn--small', text: 'Pas de date précise', onclick: function () { draft.raceDate = null; step(5); } })]));
      } else if (n === 5) {
        shell(5, 'Vos allures (facultatif)', 'Un temps récent ou votre VMA permettent de calculer des allures estimées. Sans ça, le plan indique l’effort à viser sur 10.');
        var dsel = h('select', { id: 'pl-d' }, [['1', '1 km'], ['3', '3 km'], ['5', '5 km'], ['10', '10 km'], ['21.0975', 'Semi-marathon']].map(function (o) { return h('option', { value: o[0], text: o[1], selected: (draft.recentTime && String(draft.recentTime.distanceKm) === o[0]) || (!draft.recentTime && o[0] === '5') ? true : null }); }));
        var tm = h('input', { type: 'text', placeholder: 'ex. 27:30', id: 'pl-t', value: draft.recentTime ? fmtTime(draft.recentTime.seconds) : '' });
        var vm = h('input', { type: 'text', inputmode: 'decimal', placeholder: 'ex. 14,5', id: 'pl-vma', value: draft.vmaKmh != null ? String(draft.vmaKmh).replace('.', COMMA) : '' });
        var e5 = err();
        wiz.appendChild(h('div', { class: 'row' }, [field('Distance d’un effort récent', dsel), field('Temps réalisé (mm:ss ou h:mm:ss)', tm)]));
        wiz.appendChild(field('Ou votre VMA connue (km/h)', vm, 'Pas de VMA ? Le calculateur de l’onglet Comprendre vous aide à la mesurer.'));
        wiz.appendChild(e5);
        wiz.appendChild(h('div', { class: 'row-actions' }, [back(draft.raceFixed && draft.raceDate ? 3 : 4),
          h('button', { type: 'button', class: 'btn btn--primary', text: 'Continuer', onclick: function () {
            draft.recentTime = null; draft.vmaKmh = null;
            if (tm.value.trim()) { var s = parseTime(tm.value); if (!(s >= 60)) { setErr(e5, 'Temps invalide : essayez 27:30 ou 1:02:10.', [tm]); return; } draft.recentTime = { distanceKm: parseFloat(dsel.value), seconds: s }; }
            if (vm.value.trim()) { var v = parseNum(vm.value); if (!(v >= 8 && v <= 25)) { setErr(e5, 'La VMA doit être comprise entre 8 et 25 km/h.', [vm]); return; } draft.vmaKmh = v; }
            step(6);
          } }),
          h('button', { type: 'button', class: 'btn btn--small', text: 'Passer', onclick: function () { draft.recentTime = null; draft.vmaKmh = null; step(6); } })]));
      } else {
        shell(6, 'Votre santé d’abord', 'Deux dernières informations pour que le plan reste prudent.');
        var pain = h('input', { type: 'checkbox', id: 'pl-pain' }), age = h('input', { type: 'text', inputmode: 'numeric', placeholder: 'ex. 35', id: 'pl-age', value: draft.age != null ? String(draft.age) : '' });
        var e6 = err();
        var sym = h('input', { type: 'checkbox', id: 'pl-sym' }), cond = h('input', { type: 'checkbox', id: 'pl-cond' });
        sym.checked = !!draft.symptoms; cond.checked = !!draft.knownCondition;
        wiz.appendChild(h('label', { class: 'chk chk--block' }, [pain, 'J’ai une douleur ou une blessure en ce moment']));
        wiz.appendChild(h('label', { class: 'chk chk--block' }, [sym, 'J’ai déjà ressenti à l’effort une douleur à la poitrine, un essoufflement inhabituel ou un malaise']));
        wiz.appendChild(h('label', { class: 'chk chk--block' }, [cond, 'J’ai une maladie cardiaque, métabolique (diabète…), rénale ou pulmonaire connue']));
        wiz.appendChild(field('Votre âge (facultatif)', age));
        wiz.appendChild(e6);
        wiz.appendChild(h('div', { class: 'row-actions' }, [back(5), h('button', { type: 'button', class: 'btn btn--primary', text: 'Générer mon plan', onclick: function () {
          var a = age.value.trim() === '' ? null : parseInt(age.value, 10);
          if (a !== null && !(a >= 5 && a <= 100)) { setErr(e6, 'Entrez un âge valide, ou laissez vide.', [age]); return; }
          draft.age = a; draft.painNow = pain.checked; draft.symptoms = sym.checked; draft.knownCondition = cond.checked; generate();
        } })]));
      }
    }

    function generate() {
      var input = { goal: draft.goal, goalKm: (draft.goal === 'trail' || draft.goal === 'ultra') && draft.goalKm != null ? draft.goalKm : null, level: draft.level, weeklyKm: draft.weeklyKm == null ? null : draft.weeklyKm, daysPerWeek: draft.daysPerWeek, raceDate: draft.raceDate || null, recentTime: draft.recentTime || null, vmaKmh: draft.vmaKmh == null ? null : draft.vmaKmh, age: draft.age == null ? null : draft.age, painNow: !!draft.painNow, symptoms: !!draft.symptoms, knownCondition: !!draft.knownCondition, longestRunMin: draft.longestRunMin == null ? null : draft.longestRunMin, finisher: !!draft.finisher, startDate: Date.now() };
      var r = GEN.generatePlan(Object.assign({}, input, { lang: LANG }));
      if (!r.ok) { track('plan_refused', r.code); return refusal(r); }
      mem.planInput = input; save(); track('plan_generated', input.goal + ':' + input.level + ':' + r.plan.weeks.length);
      result();
    }

    var GKM = { '5k': 5, '10k': 10, '21k': 21.1, '42k': 42.2 };
    var SHORTER = { '42k': '21k', '21k': '10k', '10k': '5k' };
    var GNAME = { '5k': 'un 5 km', '10k': 'un 10 km', '21k': 'un semi-marathon' };
    function retry(patch) { Object.assign(draft, { finisher: false }, patch); generate(); }
    function refusal(r) {
      box.textContent = '';
      var soon = r.code === 'too_soon';
      var alt = h('div', { class: 'alt' });
      if (soon) {
        if (r.finisherOk) alt.appendChild(h('div', { class: 'alt__c alt__c--main' }, [
          h('strong', { text: 'Option : un plan de finition' }),
          h('p', { text: 'Pour un coureur à l’aise : arriver au départ en forme et finir la course, sans chercher de chrono. Pas de séance à l’allure de course.' }),
          h('button', { type: 'button', class: 'btn btn--primary btn--auto', text: 'Générer un plan de finition', onclick: function () { retry({ finisher: true }); } })
        ]));
        /* même course, distance plus courte, sinon objectif plus court à la même date */
        var shorter = [];
        var race = draft.raceId ? racesCache.filter(function (x) { return x.id === draft.raceId; })[0] : null;
        if (race) race.distances_km.forEach(function (km) { var g = raceGoal(race.kind, km); if (g && g.goal !== draft.goal && g.goal in GKM && GKM[g.goal] < (GKM[draft.goal] || 999)) shorter.push({ label: F('Courir le {0} km de cette course', String(km).replace('.', COMMA)), patch: { goal: g.goal, goalKm: g.goalKm } }); });
        else if (SHORTER[draft.goal]) shorter.push({ label: F('Viser {0} à la même date', T(GNAME[SHORTER[draft.goal]])), patch: { goal: SHORTER[draft.goal], goalKm: null } });
        if (shorter.length) alt.appendChild(h('div', { class: 'alt__c' }, [h('strong', { text: 'Une distance plus courte, à la même date' })].concat(shorter.map(function (o) { return h('button', { type: 'button', class: 'btn btn--small', text: o.label, onclick: function () { retry(o.patch); } }); }))));
        /* courses qui laissent assez de temps */
        var more = h('div', { class: 'alt__c' }, [h('strong', { text: 'Courses qui laissent assez de temps' })]);
        loadRaces().then(function (all) {
          racesCache = all;
          var minTs = Date.now() + ((r.minWeeks || 6) + 1) * 7 * 86400000;
          var ok = all.filter(function (x) {
            if (!x.upcoming || !x.date || x.hidden || new Date(x.date + 'T00:00:00').getTime() < minTs) return false;
            return x.distances_km.some(function (km) { var g = raceGoal(x.kind, km); return g && g.goal === draft.goal; });
          }).sort(function (p, q) { return p.date < q.date ? -1 : 1; }).slice(0, 4);
          if (!ok.length) return;
          ok.forEach(function (x) {
            var km = x.distances_km.filter(function (k) { var g = raceGoal(x.kind, k); return g && g.goal === draft.goal; })[0], g = raceGoal(x.kind, km);
            more.appendChild(h('button', { type: 'button', class: 'btn btn--small', text: x.title + ' · ' + new Date(x.date + 'T12:00:00').toLocaleDateString(LOC, { day: 'numeric', month: 'short', year: 'numeric' }), onclick: function () { retry({ raceFixed: true, raceDate: new Date(x.date + 'T00:00:00').getTime(), raceTitle: x.title, raceId: x.id, goalKm: g.goalKm }); } }));
          });
          alt.appendChild(more);
        });
      }
      var acts = [h('button', { type: soon ? 'button' : 'button', class: 'btn ' + (soon ? 'btn--small' : 'btn--primary'), text: soon ? 'Changer la date ou mes réponses' : 'Modifier mes réponses', onclick: function () { step(REFUSAL_STEP[r.code] || 1); } })];
      if (r.code === 'too_hard') acts.push(h('a', { class: 'btn btn--small', href: route(['entrainer', 'plans', 'p5']), text: 'Voir le plan 5 km' }));
      box.appendChild(h('div', { class: 'wiz' }, [h('p', { class: 'eyebrow', text: soon ? 'Attention' : 'Plan non généré' }), h('h2', { class: 'wiz__q', text: soon ? 'Ce délai est trop court pour y aller sans risque' : 'On préfère être prudents' }), h('p', { class: 'def', text: r.message }), alt, h('div', { class: 'row-actions' }, acts)]));
    }

    function result() {
      var input = mem.planInput, r = GEN.generatePlan(Object.assign({}, input, { lang: LANG }), input.startDate);
      if (!r.ok) { mem.planInput = null; save(); step(1); return; }
      var plan = r.plan, now = Date.now(), cur = 0;
      plan.weeks.forEach(function (w, i) { if (w.startsAt <= now) cur = i; });
      box.textContent = '';
      var goalLbl = plan.goal === 'trail' ? F('trail {0} km', plan.goalKm) : plan.goal === 'ultra' ? F('ultra {0} km', plan.goalKm) : T({ '5k': '5 km', '10k': '10 km', '21k': 'semi-marathon', '42k': 'marathon' }[plan.goal]);
      box.appendChild(h('h2', { class: 'planner__t', text: F('Votre plan {0}', goalLbl) }));
      box.appendChild(h('div', { class: 'row-actions row-actions--top noprint' }, [h('button', { type: 'button', class: 'btn btn--small', text: 'Refaire mon plan', onclick: function () { draft = Object.assign({ daysPerWeek: 3 }, mem.planInput); step(1); } })]));
      var stats = [['Durée', F('{0} semaines', plan.weeks.length)], ['Sorties', F('{0} par semaine', plan.daysPerWeek)], ['Pic hebdo', '≈ ' + Math.round(plan.peakKm) + ' km']];
      if (plan.vmaKmh) stats.push(['VMA estimée', String(plan.vmaKmh).replace('.', COMMA) + ' km/h']);
      box.appendChild(h('dl', { class: 'stats stats--auto' }, stats.map(function (x) { return h('div', {}, [h('dt', { text: x[0] }), h('dd', { text: x[1] })]); })));
      var warnBox = plan.warnings.length ? h('div', { class: 'warn' }, [h('strong', { text: 'À savoir' }), list(plan.warnings)]) : null;

      var strip = h('div', { class: 'wkstrip', role: 'group', 'aria-label': 'Choisir une semaine' });
      var view = h('div', { class: 'wk', 'aria-live': 'polite' });
      function paint() {
        strip.textContent = ''; view.textContent = '';
        plan.weeks.forEach(function (w, i) {
          strip.appendChild(h('button', { type: 'button', class: 'wkb wkb--' + w.kind + (i === cur ? ' is-on' : ''), 'aria-pressed': String(i === cur), 'aria-label': F('Semaine {0}, {1}', i + 1, T(KIND[w.kind])), onclick: function () { cur = i; paint(); }, text: F('S{0}', i + 1) }));
        });
        var kinds = ['build', 'recovery', 'taper', 'race'].filter(function (k) { return plan.weeks.some(function (x) { return x.kind === k; }); });
        view.appendChild(h('p', { class: 'wkleg', 'aria-hidden': 'true' }, kinds.map(function (k) { return h('span', {}, [h('i', { class: 'wkleg__i wkleg__i--' + k }), T(KIND[k])]); })));
        var w = plan.weeks[cur];
        view.appendChild(h('div', { class: 'wk__head' }, [h('h3', { text: F('Semaine {0} sur {1}', cur + 1, plan.weeks.length) }), h('span', { class: 'wk__kind wk__kind--' + w.kind, text: KIND[w.kind] })]));
        view.appendChild(h('p', { class: 'wk__sub', text: F('Du {0} · volume visé ≈ {1} km{2}', new Date(w.startsAt).toLocaleDateString(LOC, { day: 'numeric', month: 'long' }), Math.round(w.targetKm), w.kind === 'race' ? T(' (hors course)') : '') }));
        if (!w.sessions.length) view.appendChild(h('p', { class: 'foot', text: 'Aucune sortie prévue cette semaine : le plan commence plus tard dans la semaine.' }));
        w.sessions.forEach(function (s) {
          var meta = [s.minutes != null ? s.minutes + ' min' : null, s.km != null ? '≈ ' + String(s.km).replace('.', COMMA) + ' km' : null, F('effort {0} / 10', s.rpe)].filter(Boolean).join(' · ');
          var fiche = byId(SESSIONS, s.type);
          var g = AG_GROUP[s.type] || 'soft';
          view.appendChild(h('article', { class: 'psess psess--' + g }, [
            h('div', { class: 'psess__top' }, [h('p', { class: 'psess__d', text: dayFmt(s.date) }), h('span', { class: 'psess__tag psess__tag--' + g, text: SESS_LEVEL[g] })]),
            h('h4', { text: s.title }),
            h('p', { class: 'psess__m', text: meta }),
            s.paceRange ? h('p', { class: 'psess__p', text: F('Allure estimée : {0}', paceTxt(s.paceRange)) }) : null,
            h('details', { class: 'psess__more' }, [h('summary', { text: 'Détails' }), h('p', { text: s.detail }),
              s.note ? h('p', { class: 'psess__n', text: s.note }) : null,
              fiche ? h('a', { class: 'psess__l', href: route(['entrainer', 'seances', s.type]), text: 'Voir la fiche de cette séance' }) : null])
          ]));
        });
        view.appendChild(h('div', { class: 'pager' }, [
          cur > 0 ? h('button', { type: 'button', class: 'pager__a', onclick: function () { cur--; paint(); window.scrollTo(0, 0); } }, [h('small', { text: 'Précédent' }), h('span', { text: F('Semaine {0}', cur) })]) : h('span'),
          cur < plan.weeks.length - 1 ? h('button', { type: 'button', class: 'pager__a pager__a--next', onclick: function () { cur++; paint(); window.scrollTo(0, 0); } }, [h('small', { text: 'Suivant' }), h('span', { text: F('Semaine {0}', cur + 2) })]) : h('span')
        ]));
      }
      var weekWrap = h('div', { class: 'noprint' }, [strip, view]);
      var calWrap = h('div', { class: 'calwrap', hidden: true }, [planAgenda(plan), planCalendar(plan)]);
      var modes = h('div', { class: 'modes noprint', role: 'group', 'aria-label': 'Affichage du plan' });
      function setMode(m) {
        weekWrap.hidden = m === 'cal'; calWrap.hidden = m !== 'cal';
        Array.prototype.forEach.call(modes.children, function (b) { b.classList.toggle('is-on', b.dataset.m === m); b.setAttribute('aria-pressed', String(b.dataset.m === m)); });
      }
      [['week', 'Par semaine'], ['cal', 'Calendrier']].forEach(function (m) { modes.appendChild(h('button', { type: 'button', 'data-m': m[0], text: m[1], onclick: function () { setMode(m[0]); } })); });
      box.appendChild(modes); box.appendChild(weekWrap); box.appendChild(calWrap); if (warnBox) box.appendChild(warnBox); paint(); setMode('week');

      var msg = h('p', { class: 'foot', role: 'status' });
      var exp = h('div', { class: 'row-actions' }, [
        h('button', { type: 'button', class: 'btn btn--small', text: 'Imprimer le calendrier', onclick: function () { track('plan_printed'); try { window.print(); } catch (e) { msg.textContent = T('Impression impossible ici : ouvrez le site dans votre navigateur.'); } } }),
        h('button', { type: 'button', class: 'btn btn--small', text: 'Ajouter à mon agenda (.ics)', onclick: function () {
          track('plan_ics');
          try {
            var url = URL.createObjectURL(new Blob([planIcs(plan)], { type: 'text/calendar' }));
            var a = h('a', { href: url, download: 'plan-noma-training.ics' }); document.body.appendChild(a); a.click(); a.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
            msg.textContent = T('Fichier calendrier créé.');
          } catch (e) { msg.textContent = T('Téléchargement impossible ici : ouvrez le site dans votre navigateur.'); }
        } }),
        h('button', { type: 'button', class: 'btn btn--small', text: 'Télécharger le plan (.txt)', onclick: function () {
          track('plan_txt');
          try {
            var url = URL.createObjectURL(new Blob([planText(plan)], { type: 'text/plain;charset=utf-8' }));
            var a = h('a', { href: url, download: 'plan-noma-training.txt' }); document.body.appendChild(a); a.click(); a.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
            msg.textContent = T('Fichier créé.');
          } catch (e) { msg.textContent = T('Téléchargement impossible ici : ouvrez le site dans votre navigateur.'); }
        } }),
        h('button', { type: 'button', class: 'btn btn--small', text: 'Copier le plan en texte', onclick: function () {
          var txt = planText(plan);
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { msg.textContent = T('Plan copié.'); }, function () { msg.textContent = T('Copie impossible sur cet appareil.'); });
          else msg.textContent = T('Copie impossible sur cet appareil.');
          track('plan_copied');
        } }),
      ]);
      var expBox = h('details', { class: 'fold noprint' }, [h('summary', { text: 'Exporter mon plan' }), h('div', { class: 'fold__b' }, [exp])]);
      box.appendChild(expBox);
      box.appendChild(msg);
      box.appendChild(indicativeBanner());
      box.appendChild(h('p', { class: 'legal', text: plan.disclaimer }));
    }

    if (rt) step(2); else if (mem.planInput) result(); else step(draft.goal ? (draft.level ? 3 : 2) : 1);
    return box;
  }

  var DAYS = LANG === 'en' && EN.days ? EN.days : ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  var SESS_LEVEL = { soft: 'Facile', mid: 'Soutenu', hard: 'Intense', race: 'Course' };
  var AG_GROUP = { hills: 'hard', easy: 'soft', recovery: 'soft', long: 'soft', progressive: 'soft', strides: 'soft', fartlek: 'mid', tempo: 'mid', 'race-pace': 'mid', short: 'hard', 'long-intervals': 'hard', hills: 'hard', test: 'hard', race: 'race' };
  function planAgenda(plan) {
    var root = h('div', { class: 'ag' });
    root.appendChild(h('p', { class: 'ag__hint', text: 'Touchez une séance pour voir le détail.' }));
    plan.weeks.forEach(function (w) {
      var st = new Date(w.startsAt), dow = (st.getDay() + 6) % 7, mon = new Date(st.getFullYear(), st.getMonth(), st.getDate() - dow);
      var detail = h('div', { class: 'ag__detail', hidden: true, 'aria-live': 'polite' });
      var grid = h('div', { class: 'ag__grid' }), btns = [];
      for (var i = 0; i < 7; i++) {
        (function (i) {
          var day = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i);
          var s = w.sessions.filter(function (x) { return (new Date(x.date).getDay() + 6) % 7 === i; })[0];
          var lab = [h('span', { class: 'ag__dn', text: DAYS[i].charAt(0) }), h('span', { class: 'ag__dd', text: String(day.getDate()) })];
          if (!s) { grid.appendChild(h('div', { class: 'ag__c' + (day < new Date(st.getFullYear(), st.getMonth(), st.getDate()) ? ' is-off' : '') }, lab)); return; }
          var b = h('button', { type: 'button', class: 'ag__c ag__c--s ag__g-' + (AG_GROUP[s.type] || 'soft'), 'aria-expanded': 'false', 'aria-label': s.title + ', ' + dayFmt(s.date) },
            lab.concat([h('span', { class: 'ag__m', text: s.minutes != null ? s.minutes + '’' : '●' }), h('span', { class: 'ag__k', text: s.title.split(/[ /(]/)[0] })]));
          b.addEventListener('click', function () {
            var open = b.getAttribute('aria-expanded') === 'true';
            btns.forEach(function (x) { x.setAttribute('aria-expanded', 'false'); x.classList.remove('is-on'); });
            detail.textContent = '';
            if (open) { detail.hidden = true; return; }
            b.setAttribute('aria-expanded', 'true'); b.classList.add('is-on'); detail.hidden = false;
            var meta = [s.minutes != null ? s.minutes + ' min' : null, s.km != null ? '≈ ' + String(s.km).replace('.', COMMA) + ' km' : null].filter(Boolean).join(' · ');
            detail.appendChild(h('strong', { text: s.title }));
            detail.appendChild(h('span', { class: 'ag__dm', text: dayFmt(s.date) + (meta ? ' · ' + meta : '') }));
            if (s.paceRange) detail.appendChild(h('span', { class: 'ag__dm', text: F('Allure estimée : {0}', paceTxt(s.paceRange)) }));
            if (s.detail) detail.appendChild(h('span', { text: s.detail }));
            if (byId(SESSIONS, s.type)) detail.appendChild(h('a', { class: 'psess__l', href: route(['entrainer', 'seances', s.type]), text: 'Voir la fiche de cette séance' }));
          });
          btns.push(b); grid.appendChild(b);
        })(i);
      }
      root.appendChild(h('section', { class: 'ag__w ag__w--' + w.kind }, [
        h('header', { class: 'ag__h' }, [h('strong', { text: F('S{0}', w.index + 1) }), h('span', { text: mon.toLocaleDateString(LOC, { day: 'numeric', month: 'short' }) }), h('em', { text: KIND[w.kind] })]),
        grid, detail
      ]));
    });
    root.appendChild(h('div', { class: 'ag__leg' }, [['soft', 'Facile'], ['mid', 'Soutenu'], ['hard', 'Intense'], ['race', 'Course']].map(function (g) { return h('span', {}, [h('i', { class: 'ag__g-' + g[0] }), T(g[1])]); })));
    return root;
  }
  function planCalendar(plan) {
    var head = h('tr', {}, [h('th', { scope: 'col', text: 'Semaine' })].concat(DAYS.map(function (d) { return h('th', { scope: 'col', text: d }); })));
    var rows = plan.weeks.map(function (w) {
      var cells = DAYS.map(function () { return h('td', {}); });
      w.sessions.forEach(function (s) {
        var di = (new Date(s.date).getDay() + 6) % 7;
        cells[di].className = 'cal__s cal__s--' + s.type;
        cells[di].appendChild(h('strong', { text: s.title }));
        cells[di].appendChild(h('span', { text: [s.minutes != null ? s.minutes + ' min' : null, s.km != null ? '≈ ' + String(s.km).replace('.', COMMA) + ' km' : null].filter(Boolean).join(' · ') }));
        cells[di].appendChild(h('em', { text: F('effort {0}/10', s.rpe) }));
      });
      var th = h('th', { scope: 'row' }, [h('strong', { text: F('S{0}', w.index + 1) }), h('span', { text: new Date(w.startsAt).toLocaleDateString(LOC, { day: 'numeric', month: 'short' }) }), h('em', { text: KIND[w.kind] })]);
      return h('tr', {}, [th].concat(cells));
    });
    return h('div', { class: 'cal' }, [
      h('p', { class: 'cal__t', text: F('Plan indicatif NOMA Training · {0} semaines', plan.weeks.length) }),
      h('div', { class: 'cal__sc' }, [h('table', {}, [h('thead', {}, [head]), h('tbody', {}, rows)])]),
      h('p', { class: 'cal__d', text: plan.disclaimer })
    ]);
  }
  function planIcs(plan) {
    function d2(n) { return pad(n); }
    function ymd(t) { var d = new Date(t); return d.getFullYear() + d2(d.getMonth() + 1) + d2(d.getDate()); }
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NOMA Training//Plan indicatif//FR', 'CALSCALE:GREGORIAN'];
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    plan.weeks.forEach(function (w) {
      w.sessions.forEach(function (s, i) {
        var mins = s.minutes || 45;
        var desc = [s.detail, s.paceRange ? paceTxt(s.paceRange) : null, F('Effort {0}/10', s.rpe), T('Plan indicatif : ne remplace ni avis médical ni coach.')].filter(Boolean).join(' \\n ');
        L.push('BEGIN:VEVENT', 'UID:noma-' + ymd(s.date) + '-' + w.index + '-' + i + '@noma-training', 'DTSTAMP:' + stamp, 'DTSTART:' + ymd(s.date) + 'T180000', 'DURATION:PT' + mins + 'M', 'SUMMARY:' + String(s.title).replace(/[,;]/g, ' '), 'DESCRIPTION:' + desc.replace(/[,;]/g, ' '), 'END:VEVENT');
      });
    });
    L.push('END:VCALENDAR');
    return L.join('\r\n');
  }

  /* ======================= MENTIONS LÉGALES ======================= */
  var LEGAL = {
    fr: { title: 'Mentions légales', lead: 'Informations légales et traitement de vos données.', sections: [
      ['Éditeur du site', ['WikiRun by NOMA — projet NOMA (pré-lancement).', 'Éditeur : [À COMPLÉTER : nom ou raison sociale, forme juridique, adresse, numéro SIRET ou RCS].', 'Directeur de la publication : [À COMPLÉTER].', 'Contact : [À COMPLÉTER : adresse e-mail].']],
      ['Hébergement', ['Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis — vercel.com.']],
      ['Nature des contenus', ['Les contenus de ce site sont éducatifs. Ils ne constituent ni un avis médical, ni un diagnostic, ni un programme validé par un coach. Les plans générés sont indicatifs et calculés à partir de vos réponses. En cas de douleur, de doute sur votre santé ou après une longue pause, consultez un médecin.', 'Les valeurs de zones, d’allures et de temps sont des estimations.']],
      ['Données personnelles', ['Ce site ne collecte aucune donnée vous concernant : pas de compte, pas de cookie publicitaire, pas de suivi.', 'Votre navigateur mémorise localement (localStorage) votre langue, votre parcours et votre dernier plan, pour que vous les retrouviez. Ces informations restent sur votre appareil et peuvent être effacées depuis les réglages de votre navigateur.', 'Vous disposez d’un droit d’accès, de rectification, d’effacement, d’opposition et de limitation. Pour l’exercer, écrivez à l’adresse de contact ci-dessus. Vous pouvez aussi saisir la CNIL (cnil.fr).']],
      ['Photos', ['Les photos du site sont des illustrations créées par intelligence artificielle. Elles ne représentent pas de personnes réelles. Les gestes montrés sont indicatifs : suivez les consignes écrites de chaque exercice.']],
      ['Vidéo de présentation', ['Les plans animés de la vidéo sont générés par intelligence artificielle. La voix off est synthétique (une version en français, une version en anglais) et la musique est un morceau instrumental généré par intelligence artificielle.']],
      ['Propriété intellectuelle', ['Les textes, visuels et le nom NOMA / WikiRun sont la propriété de leur éditeur. Toute reproduction sans autorisation est interdite.']]
    ] },
    en: { title: 'Legal notice', lead: 'Legal information and how your data is handled.', sections: [
      ['Publisher', ['WikiRun by NOMA — NOMA project (pre-launch).', 'Publisher: [TO BE COMPLETED: name or company name, legal form, address, registration number].', 'Publication director: [TO BE COMPLETED].', 'Contact: [TO BE COMPLETED: email address].']],
      ['Hosting', ['Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, United States — vercel.com.']],
      ['Nature of the content', ['The content of this site is educational. It is neither medical advice, nor a diagnosis, nor a programme validated by a coach. Generated plans are indicative and calculated from your answers. If you feel pain, have any doubt about your health or after a long break, see a doctor.', 'Zone, pace and time values are estimates.']],
      ['Personal data', ['This site collects no data about you: no account, no advertising cookie, no tracking.', 'Your browser stores locally (localStorage) your language, your path and your latest plan, so you can find them again. This stays on your device and can be erased from your browser settings.', 'You have the right of access, rectification, erasure, objection and restriction. To exercise it, write to the contact address above. You may also complain to your data protection authority (in France, the CNIL: cnil.fr).']],
      ['Photos', ['The photos on this site are illustrations created by artificial intelligence. They do not show real people. The movements shown are a guide only: follow the written instructions for each exercise.']],
      ['Presentation video', ['The animated shots in the video are generated by artificial intelligence. The voice-over is synthetic (one French version, one English version) and the music is an instrumental track generated by artificial intelligence.']],
      ['Intellectual property', ['The texts, visuals and the NOMA / WikiRun name belong to their publisher. Any reproduction without permission is forbidden.']]
    ] }
  };
  function viewLegal() {
    var d = LEGAL[LANG] || LEGAL.fr, root = h('div', { class: 'view wrap wrap--read' });
    root.appendChild(head(d.title, d.lead, { back: [[], 'Accueil'] }));
    d.sections.forEach(function (sc) { root.appendChild(h('section', { class: 'blk' }, [h('h2', { text: sc[0] })].concat(sc[1].map(function (p) { return h('p', { class: 'legal-p', text: p }); })))); });
    var cr = window.NOMA_CREDITS || [];
    if (cr.length) root.appendChild(h('details', { class: 'blk credits' }, [h('summary', { text: 'Crédits photos' }), h('p', { class: 'legal-p', text: 'Photos issues de Wikimedia Commons, sous licences libres (CC BY, CC BY-SA, domaine public). Auteur, licence et source de chaque image :' }), h('ul', { class: 'credits__l' }, cr.map(function (c) { return h('li', {}, [c[0] + ' — ' + c[1] + ' — ' + c[2] + ' — ', h('a', { href: c[3], rel: 'noopener', target: '_blank', text: 'source' })]); }))]));
    return root;
  }

  function planText(plan) {
    var out = [F('Plan indicatif NOMA Training : {0} semaines', plan.weeks.length), plan.disclaimer, ''];
    plan.weeks.forEach(function (w) {
      out.push(F('Semaine {0} ({1}, ≈ {2} km)', w.index + 1, T(KIND[w.kind]), Math.round(w.targetKm)));
      w.sessions.forEach(function (s) { out.push('  ' + dayFmt(s.date) + ' : ' + s.title + (s.minutes != null ? ', ' + s.minutes + ' min' : '') + (s.km != null ? ', ≈ ' + s.km + ' km' : '') + (s.paceRange ? ', ' + paceTxt(s.paceRange) : '') + ', ' + F('effort {0}/10', s.rpe)); });
      out.push('');
    });
    return out.join('\n');
  }

  function viewEffort() {
    see('effort');
    var box = h('div', { class: 'effort' }), out = h('div', { class: 'effort__out', 'aria-live': 'polite' });
    var range = h('input', { type: 'range', min: '1', max: '10', step: '1', value: '4', id: 'effort-r', 'aria-label': 'Effort perçu de 1 à 10' });
    box.appendChild(h('p', { class: 'effort__q', text: 'Sur 10, à quel effort courez-vous ?' }));
    box.appendChild(h('div', { class: 'effort__ctl' }, [range, h('div', { class: 'ticks', 'aria-hidden': 'true' }, RPE.map(function (r) { return h('span', { text: String(r.n) }); }))]));
    box.appendChild(out);
    function paint() {
      var r = RPE[+range.value - 1]; out.textContent = '';
      range.style.setProperty('--fill', ((r.n - 1) / 9 * 100) + '%'); range.style.setProperty('--zc', ZC[Math.min(5, Math.max(1, Math.round(r.n / 2)))]);
      out.appendChild(h('div', { class: 'effort__big' }, [h('strong', { text: String(r.n) }), h('span', { text: r.l })]));
      out.appendChild(h('dl', { class: 'facts' }, [h('div', {}, [h('dt', { text: 'Test de la parole' }), h('dd', { text: r.talk })]), h('div', {}, [h('dt', { text: 'Zone de FC' }), h('dd', { text: r.z })])]));
      out.appendChild(h('h2', { class: 'effort__h', text: 'Séances à cet effort' }));
      out.appendChild(h('div', { class: 'stack' }, r.s.map(function (id) { var s = byId(SESSIONS, id); return card(['entrainer', 'seances', id], null, s.title, s.goal); })));
    }
    range.addEventListener('input', paint); paint();
    return box;
  }

  var sOpen = null;
  function viewSessions() {
    var box = h('div', {});
    var ess = ['easy', 'long', 'short', 'tempo'].map(function (id) { return byId(SESSIONS, id); }).filter(Boolean);
    box.appendChild(h('section', { class: 'ess' }, [h('h2', { class: 'ess__t', text: 'Les essentiels' }), h('div', { class: 'ess__chips' }, ess.map(function (s) {
      return h('a', { class: 'chip chip--dark', href: route(['entrainer', 'seances', s.id]), text: s.title.split(' (')[0].split(' / ')[0] });
    }))]));
    var out = h('div', { class: 'gl' });
    [['all', 'Pour débuter'], ['regular', 'Pour progresser']].forEach(function (g) {
      var list = SESSIONS.filter(function (s) { return s.level === g[0]; });
      var d = h('details', { class: 'grp' }, [h('summary', {}, [h('span', { class: 'grp__t', text: g[1] })]), h('div', { class: 'grp__list' }, list.map(function (s) {
        return h('a', { href: route(['entrainer', 'seances', s.id]), class: 'trow' }, [
          h('span', { class: 'trow__t', text: s.title }),
          h('span', { class: 'trow__m', text: F('Effort {0}/10', s.rpe) }),
          mem.seen['session:' + s.id] ? h('span', { class: 'done', 'aria-label': 'Déjà consulté' }, [svg(IC.check, 'done__ico')]) : null,
          svg(CHEV, 'rowcard__chev')
        ]);
      }))]);
      if (sOpen === g[0]) d.open = true;
      d.addEventListener('toggle', function () { if (d.open) sOpen = g[0]; else if (sOpen === g[0]) sOpen = null; });
      out.appendChild(d);
    });
    box.appendChild(out);
    box.appendChild(rulesBlock());
    return box;
  }

  function viewSession(id) {
    var s = byId(SESSIONS, id); if (!s) return notFound();
    see('session:' + id); track('session_open', id);
    var i = SESSIONS.indexOf(s), root = h('div', { class: 'view wrap wrap--read' });
    root.appendChild(head(s.title, s.goal, { back: [['entrainer', 'seances'], 'Séances'], eyebrow: s.tag }));
    root.appendChild(h('dl', { class: 'stats' }, [['Effort perçu', s.rpe + ' / 10'], ['Zone de FC', s.zone], ['% de la VMA', s.vma], ['Durée', s.duration]].map(function (x) { return h('div', {}, [h('dt', { text: x[0] }), h('dd', { text: x[1] })]); })));
    root.appendChild(section('Exemple', [h('p', { text: s.example })]));
    root.appendChild(section('Effet recherché', [h('p', { text: s.effect })]));
    root.appendChild(section('Place dans la semaine', [h('p', { text: s.share })]));
    root.appendChild(h('p', { class: 'warn' }, [h('strong', { text: 'Erreur fréquente : ' }), s.mistake]));
    root.appendChild(h('div', { class: 'row-actions' }, [h('a', { class: 'btn btn--small', href: route(['comprendre', 'outils', 'vma']), text: 'Calculer mes allures' })]));
    var pv = SESSIONS[i - 1], nx = SESSIONS[i + 1];
    root.appendChild(pager(pv && [['entrainer', 'seances', pv.id], pv.title], nx && [['entrainer', 'seances', nx.id], nx.title]));
    return root;
  }

  function viewPlan(id) {
    var p = byId(PLANS, id); if (!p) return notFound();
    see('plan:' + id); track('plan_view', id);
    var root = h('div', { class: 'view wrap' });
    root.appendChild(head(p.title, F('Objectif : {0}', p.goal), { back: [['entrainer', 'plans'], 'Plans'] }));
    root.appendChild(h('dl', { class: 'stats stats--two' }, [['Durée', F('{0} semaines', p.weeks)], ['Rythme', p.perWeek]].map(function (x) { return h('div', {}, [h('dt', { text: x[0] }), h('dd', { text: x[1] })]); })));
    root.appendChild(h('p', { class: 'def', text: F('Prérequis : {0}', p.prereq) }));
    var cols = p.id === 'p5' ? ['Semaine', 'Sortie 1', 'Sortie 2', 'Sortie 3', 'À retenir'] : ['Semaine', 'Sortie 1', 'Qualité', 'Sortie 3', 'Sortie longue / course'];
    root.appendChild(h('div', { class: 'gl' }, p.rows.map(function (r, ri) {
      var d = h('details', { class: 'grp' }, [h('summary', {}, [h('span', { class: 'grp__t', text: F('Semaine {0}', r[0]) })]),
        h('div', { class: 'grp__list pwk' }, r.slice(1).map(function (c, k) { return h('p', {}, [h('strong', { text: cols[k + 1] }), h('span', { text: c })]); }))]);
      if (ri === 0) d.open = true;
      return d;
    })));
    root.appendChild(h('p', { class: 'foot', text: p.note }));
    root.appendChild(warn('Si une semaine est trop dure, répétez-la. En cas de douleur, levez le pied et consultez si elle persiste.'));
    return root;
  }

  var RULES = [
    ['La majorité des sorties est facile.', 'Environ 80 % de votre volume doit se faire à une allure où l’on peut parler.'],
    ['Une ou deux séances exigeantes par semaine.', 'Pas plus, séparées par au moins un jour facile.'],
    ['Augmentez doucement.', 'Repère courant : pas plus de 10 % de volume d’une semaine à l’autre, et une semaine plus légère toutes les 3 à 4 semaines.'],
    ['Le repos fait partie de l’entraînement.', 'C’est là que le corps progresse.'],
    ['Écoutez votre corps.', 'Une douleur qui s’aggrave n’est pas une courbature : levez le pied et, si elle persiste, consultez.']
  ];
  function rulesBlock() {
    return h('details', { class: 'fold' }, [h('summary', { text: 'Cinq règles qui valent de l’or' }), h('div', { class: 'fold__b rules' }, [h('ol', {}, RULES.map(function (r) { return h('li', {}, [h('div', {}, [h('strong', { text: T(r[0]) + ' ' }), T(r[1])])]); }))])]);
  }

  /* ======================= SE PRÉPARER ======================= */
  var PREP_SUBS = [['corps', 'Corps'], ['equipement', 'Équipement']];
  function viewPrep(p) {
    var sub = p[1] || 'corps';
    if (sub === 'corps' && p[2]) return viewBody(p[2]);
    if (sub === 'equipement' && p[2] === 'chaussures') return viewShoe();
    if (sub === 'equipement' && p[2] === 'meteo') return viewWeather();
    if (sub === 'equipement' && p[2] === 'tenue') return p[3] ? viewGear(p[3]) : viewGearList();
    var root = h('div', { class: 'view wrap' });
    root.appendChild(head('Se préparer', 'Bien courir commence avant la sortie : le corps, puis l’équipement.'));
    root.appendChild(subnav(PREP_SUBS, sub, ['preparer']));
    var g = h('div', { class: 'stack' });
    if (sub === 'corps') BODY.forEach(function (b) { g.appendChild(pcard(['preparer', 'corps', b.id], 'body-' + b.id, b.title, BODYICON[b.id] || IC.body, mem.seen['body:' + b.id])); });
    else {
      g.appendChild(pcard(['preparer', 'equipement', 'chaussures'], 'prep-chaussures', 'Quelle chaussure pour moi ?', IC.shoe, mem.seen.shoe));
      g.appendChild(pcard(['preparer', 'equipement', 'meteo'], 'prep-meteo', 'Que mettre selon la météo ?', IC.sun, mem.seen.meteo));
      g.appendChild(pcard(['preparer', 'equipement', 'tenue'], 'prep-tenue', 'La tenue, pièce par pièce', IC.shirt));
    }
    root.appendChild(g);
    return root;
  }

  function viewBody(id) {
    var b = byId(BODY, id); if (!b) return notFound();
    see('body:' + id); track('body_view', id);
    var i = BODY.indexOf(b), page = h('div', { class: 'view' }), root = h('div', { class: 'wrap wrap--read tbody' });
    page.appendChild(dhero(b.title, b.intro, { back: [['preparer', 'corps'], 'Corps'], eyebrow: 'Se préparer', color: b.id === 'heat' ? '#D99A42' : b.id === 'injury' ? '#FF704F' : b.id === 'nutrition' ? '#4C8F89' : '#9CC8D8' }));
    page.appendChild(root);
    root.appendChild(photo('body-' + b.id, b.title, 'ph--hero'));
    var RT = { warmup: 30, strength: 40 };
    if (RT[b.id]) {
      var grp = ((window.NOMA_MEDIA || {})[b.id] || [])[0];
      if (grp) root.appendChild(routinePlayer(b.id === 'warmup' ? 'Échauffement guidé' : 'Circuit guidé', grp.cards.map(function (c) { return { t: LANG === 'en' ? c.en[0] : c.t, d: LANG === 'en' ? c.en[1] : c.d }; }), RT[b.id]));
    }
    b.blocks.forEach(function (bl, bi) {
      if (b.id === 'injury' && bi === 0) {
        root.appendChild(rail(bl.h, bl.items.map(function (it, n) { var k = it.search(/\s?:\s/), t = it.slice(0, k < 0 ? it.length : k), d = k < 0 ? '' : it.slice(k).replace(/^\s?:\s/, ''), m = t.match(/^(.*?)\s*\((.*)\)$/); d = d.charAt(0).toUpperCase() + d.slice(1); if (m) { t = m[1]; d = m[2].charAt(0).toUpperCase() + m[2].slice(1) + '. ' + d; } return { img: 'body-injury-card-' + n, t: t, d: d, focus: INJ_FOCUS[n], sheet: (b.sheets || [])[n] }; })));
        return;
      }
      var fd = h('details', { class: 'fold' }, [h('summary', { text: bl.h }), h('div', { class: 'fold__b' }, [photo('body-' + b.id + '-' + bi, bl.h, 'ph--block'), list(bl.items)])]);
      if (bi === 0 || (b.id === 'injury' && bi === 1)) fd.open = true;
      root.appendChild(fd);
    });
    ((window.NOMA_MEDIA || {})[b.id] || []).forEach(function (g) {
      root.appendChild(rail(LANG === 'en' ? g.en : g.h, g.cards.map(function (c) { return { img: c.id, t: LANG === 'en' ? c.en[0] : c.t, d: LANG === 'en' ? c.en[1] : c.d }; })));
    });
    root.appendChild(warn(b.warn));
    var pv = BODY[i - 1], nx = BODY[i + 1];
    root.appendChild(pager(pv && [['preparer', 'corps', pv.id], pv.label], nx && [['preparer', 'corps', nx.id], nx.label]));
    return page;
  }

  var shoeAns = {};
  function viewShoe() {
    see('shoe'); track('shoe_open');
    var root = h('div', { class: 'view wrap wrap--read' });
    root.appendChild(head('Quelle chaussure pour moi ?', 'Quatre questions, trois types de chaussures adaptés à votre façon de courir.', { back: [['preparer', 'equipement'], 'Équipement'] }));
    var box = h('div', { class: 'wiz' }); root.appendChild(box);
    function ask(n) {
      var q = SHOE.questions[n]; box.textContent = '';
      box.appendChild(h('p', { class: 'wiz__step', text: F('Question {0} sur {1}', n + 1, SHOE.questions.length) }));
      box.appendChild(h('div', { class: 'bar' }, [h('i', { style: 'width:' + ((n + 0.5) / SHOE.questions.length * 100) + '%' })]));
      box.appendChild(h('h2', { class: 'wiz__q', text: q.q }));
      box.appendChild(h('div', { class: 'opts' }, q.a.map(function (o) {
        return h('button', { type: 'button', class: 'opt', onclick: function () { shoeAns[q.id] = o[0]; if (n + 1 < SHOE.questions.length) ask(n + 1); else result(); } }, [h('span', { class: 'opt__t', text: o[1] })]);
      })));
      if (n > 0) box.appendChild(h('button', { type: 'button', class: 'btn btn--small', text: 'Question précédente', onclick: function () { ask(n - 1); } }));
    }
    function shoeRank(a) {
      var sc = { daily: 2, cushion: 0, fast: 0, trail: 0 };
      if (a.goal === 'easy') { sc.daily += 3; sc.cushion += 1; }
      if (a.goal === 'long') { sc.cushion += 3; sc.daily += 1; }
      if (a.goal === 'fast') sc.fast += 4;
      if (a.volume === 'low' || a.volume === 'mid') sc.daily += 1;
      if (a.volume === 'high') sc.cushion += 2;
      if (a.volume !== 'low') sc.fast += 1;
      if (a.feel === 'balanced') sc.daily += 2;
      if (a.feel === 'soft') sc.cushion += 3;
      if (a.feel === 'firm') sc.fast += 3;
      if (a.surface === 'road') { sc.fast += 1; sc.trail = -9; }
      if (a.surface === 'mixed') { sc.trail += 2; sc.daily += 1; }
      if (a.surface === 'trail') sc.trail += 7;
      return Object.keys(sc).sort(function (x, y) { return sc[y] - sc[x]; }).slice(0, 3);
    }
    function result() {
      var a = shoeAns, keys = shoeRank(a); box.textContent = ''; track('shoe_result', keys[0]);
      var PL = (window.NOMA_SHOE_PLAIN || {})[LANG] || (window.NOMA_SHOE_PLAIN || {}).fr || {};
      box.appendChild(h('p', { class: 'eyebrow', text: 'Pour vous' }));
      box.appendChild(h('h2', { class: 'wiz__q', text: 'Trois types de chaussures pour vous' }));
      keys.forEach(function (k, i) {
        var r = SHOE.results[k], pl = PL[k] || { t: r.t, why: r.d, plain: [] };
        box.appendChild(h('article', { class: 'scard' + (i === 0 ? ' scard--top' : '') }, [
          h('span', { class: 'scard__b', text: i === 0 ? 'Notre choix pour vous' : 'Autre option' }),
          h('h3', { text: pl.t }),
          h('p', { class: 'scard__w', text: pl.why }),
          h('ul', { class: 'scard__l' }, pl.plain.map(function (t) { return h('li', { text: t }); })),
          h('details', { class: 'fold' }, [h('summary', { text: 'Détails techniques' }), h('div', { class: 'fold__b' }, [h('p', { class: 'foot', text: 'Utile si vous voulez comparer des modèles. Pas indispensable pour choisir.' }), list(r.crit)])])
        ]));
      });
      box.appendChild(section('Avant d’acheter', [list(SHOE.tips)]));
      box.appendChild(h('div', { class: 'row-actions' }, [h('button', { type: 'button', class: 'btn btn--small', text: 'Recommencer', onclick: function () { shoeAns = {}; ask(0); } }), h('a', { class: 'btn btn--small', href: route(['preparer', 'equipement', 'tenue']), text: 'Voir la tenue' })]));
    }
    ask(0); return root;
  }

  function viewGearList() {
    var root = h('div', { class: 'view wrap' });
    root.appendChild(head('La tenue, pièce par pièce', 'Pas besoin d’en acheter beaucoup, mais de bien choisir.', { back: [['preparer', 'equipement'], 'Équipement'] }));
    root.appendChild(h('div', { class: 'stack' }, GEAR.map(function (g) { return pcard(['preparer', 'equipement', 'tenue', g.id], 'gear-' + g.id, g.title, GEARICON[g.ico], mem.seen['gear:' + g.id]); })));
    return root;
  }
  function viewGear(id) {
    var g = byId(GEAR, id); if (!g) return notFound();
    see('gear:' + id);
    var i = GEAR.indexOf(g), root = h('div', { class: 'view wrap wrap--read' });
    root.appendChild(head(g.title, g.why, { back: [['preparer', 'equipement', 'tenue'], 'La tenue'] }));
    root.appendChild(photo('gear-' + g.id, g.title, 'ph--hero'));
    root.appendChild(section('Ce qu’il faut chercher', [list(g.pick)]));
    root.appendChild(h('p', { class: 'warn' }, [h('strong', { text: 'À éviter : ' }), g.avoid]));
    var pv = GEAR[i - 1], nx = GEAR[i + 1];
    root.appendChild(pager(pv && [['preparer', 'equipement', 'tenue', pv.id], pv.title], nx && [['preparer', 'equipement', 'tenue', nx.id], nx.title]));
    return root;
  }

  function viewWeather() {
    see('meteo'); track('weather_open');
    var root = h('div', { class: 'view wrap wrap--read' });
    root.appendChild(head('Que mettre selon la météo ?', DRESS.rule, { back: [['preparer', 'equipement'], 'Équipement'] }));
    var range = h('input', { type: 'range', min: '-5', max: '40', step: '1', value: '18', id: 'wx-r', 'aria-label': 'Température extérieure en degrés' });
    var rain = h('input', { type: 'checkbox', id: 'wx-rain' }), wind = h('input', { type: 'checkbox', id: 'wx-wind' }), dark = h('input', { type: 'checkbox', id: 'wx-dark' });
    var val = h('strong'), out = h('div', { class: 'wx__out', 'aria-live': 'polite' });
    root.appendChild(h('div', { class: 'wx' }, [
      h('div', { class: 'wx__t' }, [val, h('span', { text: 'température extérieure' })]),
      range, h('div', { class: 'wx__scale', 'aria-hidden': 'true' }, [h('span', { text: '−5 °C' }), h('span', { text: '40 °C' })]),
      h('div', { class: 'wx__opts' }, [h('label', { class: 'chk' }, [rain, 'Pluie']), h('label', { class: 'chk' }, [wind, 'Vent']), h('label', { class: 'chk' }, [dark, 'Nuit ou petit matin'])]),
      out
    ]));
    function paint() {
      var t = +range.value, row = t > 25 ? DRESS.rows[0] : t >= 15 ? DRESS.rows[1] : t >= 8 ? DRESS.rows[2] : t >= 0 ? DRESS.rows[3] : DRESS.rows[4];
      val.textContent = t + ' °C'; range.style.setProperty('--fill', ((t + 5) / 45 * 100) + '%'); out.textContent = '';
      out.appendChild(h('p', { class: 'wx__feel', text: F('Habillez-vous comme s’il faisait {0} °C : un peu frais au départ, c’est normal.', t + 10) }));
      out.appendChild(h('dl', { class: 'facts' }, [h('div', {}, [h('dt', { text: 'Haut et bas' }), h('dd', { text: row[1] })]), h('div', {}, [h('dt', { text: 'Accessoires' }), h('dd', { text: row[2] })])]));
      var extra = [];
      if (rain.checked) extra.push('Pluie : veste légère respirante à capuche, casquette à visière pour garder le visage dégagé.');
      if (wind.checked) extra.push('Vent : coupe-vent léger ; partez face au vent et rentrez vent dans le dos.');
      if (dark.checked) extra.push('Visibilité : vêtement clair ou réfléchissant, lampe si l’éclairage est faible.');
      if (t >= 28) extra.push('Forte chaleur : courez tôt ou tard, emportez de l’eau et ralentissez.');
      if (t <= 2) extra.push('Froid : échauffez-vous à l’intérieur, attention au verglas.');
      if (extra.length) out.appendChild(list(extra));
      if (t >= 28) out.appendChild(h('a', { class: 'btn btn--small', href: route(['preparer', 'corps', 'heat']), text: 'Guide chaleur' }));
    }
    [range, rain, wind, dark].forEach(function (x) { x.addEventListener('input', paint); x.addEventListener('change', paint); });
    paint(); return root;
  }

  /* ======================= QUIZ ======================= */
  function viewQuiz(p) {
    if (p[1]) return viewQuizRun(p[1]);
    var root = h('div', { class: 'view wrap' });
    root.appendChild(head('Quiz', 'Un quiz par thème. Pas de note, pas de classement : chaque réponse s’accompagne d’une explication.'));
    root.appendChild(h('div', { class: 'stack' }, QUIZ.map(function (c) {
      var d = !!mem.seen['quiz:' + c.id];
      return card(['quiz', c.id], IC.quiz, c.label, F('{0} questions', c.questions.length), d ? 'Terminé' : null, d);
    })));
    return root;
  }
  function viewQuizRun(id) {
    var c = byId(QUIZ, id); if (!c) return notFound();
    var root = h('div', { class: 'view wrap wrap--read' }), idx = 0, score = 0, locked = false;
    root.appendChild(head(c.label, null, { back: [['quiz'], 'Tous les quiz'] }));
    var box = h('div', { class: 'quiz', 'aria-live': 'polite' }); root.appendChild(box);
    function render() {
      box.textContent = '';
      if (idx >= c.questions.length) return done();
      var q = c.questions[idx]; locked = false;
      box.appendChild(h('p', { class: 'wiz__step', text: F('Question {0} sur {1}', idx + 1, c.questions.length) }));
      box.appendChild(h('div', { class: 'bar' }, [h('i', { style: 'width:' + (idx / c.questions.length * 100) + '%' })]));
      box.appendChild(h('h2', { class: 'wiz__q', text: q.q }));
      var fb = h('div', { class: 'quiz__fb', role: 'status' });
      var next = h('button', { type: 'button', class: 'btn btn--primary', hidden: true, text: idx + 1 === c.questions.length ? 'Voir mon résultat' : 'Question suivante', onclick: function () { idx++; render(); } });
      var opts = h('div', { class: 'opts' });
      q.a.forEach(function (txt, i) {
        opts.appendChild(h('button', { type: 'button', class: 'opt', onclick: function () {
          if (locked) return; locked = true; var ok = i === q.c; if (ok) score++;
          opts.querySelectorAll('.opt').forEach(function (x, j) {
            x.disabled = true;
            if (j === q.c) { x.classList.add('is-right'); x.insertBefore(h('span', { class: 'opt__mark', text: 'Bonne réponse' }), x.firstChild); }
            else if (j === i) { x.classList.add('is-wrong'); x.insertBefore(h('span', { class: 'opt__mark', text: 'Votre réponse' }), x.firstChild); }
          });
          fb.textContent = T(ok ? 'Exact. ' : 'Pas tout à fait. ') + q.e; next.hidden = false; next.focus();
        } }, [h('span', { class: 'opt__t', text: txt })]));
      });
      box.appendChild(opts); box.appendChild(fb); box.appendChild(next);
    }
    function done() {
      var n = c.questions.length; see('quiz:' + id); track('quiz_done', id + ':' + score + '/' + n);
      var msg = score === n ? 'Parfait : vous maîtrisez ce thème.' : score >= n / 2 ? 'Belle base : relisez les explications des questions manquées pour consolider.' : 'Bon début : ces notions s’apprennent avec la pratique. Relisez le chapitre et retentez.';
      var nx = QUIZ[QUIZ.indexOf(c) + 1];
      box.appendChild(h('div', { class: 'quiz__done' }, [h('p', { class: 'quiz__score', text: score + ' / ' + n }), h('p', { text: msg }),
        h('div', { class: 'row-actions' }, [h('button', { type: 'button', class: 'btn btn--small', text: 'Recommencer', onclick: function () { idx = 0; score = 0; render(); } }),
          nx ? h('a', { class: 'btn btn--primary', href: route(['quiz', nx.id]), text: 'Quiz suivant' }) : h('a', { class: 'btn btn--primary', href: route([]), text: 'Retour à l’accueil' })])]));
    }
    render(); return root;
  }

  /* ======================= Routeur ======================= */
  function notFound() {
    var root = h('div', { class: 'view wrap' });
    root.appendChild(head('Page introuvable', 'Ce contenu n’existe pas ou a été déplacé.'));
    root.appendChild(h('a', { class: 'btn btn--primary', href: '#', text: 'Retour à l’accueil' }));
    return root;
  }
  var VIEWS = { '': viewHome, parcours: function () { setTimeout(function () { location.replace(route(['entrainer', 'plan'])); }, 0); return h('div', { class: 'view' }); }, comprendre: viewLearn, entrainer: viewTrain, preparer: viewPrep, quiz: viewQuiz, mentions: viewLegal, admin: viewAdmin };
  var first = true;

  function render() {
    var p = location.hash.replace(/^#/, '').split('--').filter(Boolean);
    var node = (VIEWS[p[0] || ''] || notFound)(p);
    var view = document.getElementById('view');
    view.textContent = ''; view.appendChild(node);
    setActive({ comprendre: 'comprendre', entrainer: 'entrainer', preparer: 'preparer', quiz: 'quiz' }[p[0]] || (p[0] ? null : 'home'));
    var t = document.getElementById('page-title');
    document.title = (t && p[0] ? t.textContent + ' · ' : '') + 'NOMA Training';
    if (!first) { window.scrollTo(0, 0); if (t) t.focus({ preventScroll: true }); }
    first = false;
    track('screen', p.join('/') || 'home');
  }

  function buildLang() {
    var b = document.getElementById('lang'); if (!b) return;
    var fr = LANG === 'fr';
    b.setAttribute('aria-label', fr ? 'Switch to English' : 'Passer en français');
    b.setAttribute('lang', fr ? 'en' : 'fr');
    b.textContent = '';
    b.appendChild(h('span', { class: fr ? 'is-on' : null, text: 'FR' }));
    b.appendChild(h('span', { class: fr ? null : 'is-on', text: 'EN' }));
    b.addEventListener('click', function () {
      try { localStorage.setItem('noma-training-lang', fr ? 'en' : 'fr'); } catch (e) { /* ignoré */ }
      location.reload();
    });
  }
  function translateShell() {
    if (LANG !== 'en') return;
    var skip = document.querySelector('.skip'); if (skip) skip.textContent = T('Aller au contenu');
    var br = document.querySelector('.brand'); if (br) br.setAttribute('aria-label', T('NOMA Training, accueil'));
    ['nav-top', 'nav-bottom'].forEach(function (id) { var n = document.getElementById(id); if (n) n.setAttribute('aria-label', T('Navigation principale')); });
  }
  function buildFooter() {
    var f = document.getElementById('site-foot'); if (!f) return;
    f.appendChild(h('a', { href: route(['mentions']), text: 'Mentions légales' }));
    f.appendChild(h('span', { text: '© WikiRun by NOMA' }));
  }
  buildNav(); buildLang(); translateShell(); buildFooter();
  window.addEventListener('hashchange', render);
  render();
})();
