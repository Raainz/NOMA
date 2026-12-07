/* Vercel serverless function : envoie par e-mail le plan indicatif.
   Le plan est recalculé côté serveur à partir des réponses (jamais de texte libre envoyé par le navigateur),
   puis envoyé via l'API Resend. Aucune adresse n'est stockée par ce site.

   Variables d'environnement (Vercel → Settings → Environment Variables) :
     RESEND_API_KEY  clé API Resend (obligatoire)
     RESEND_FROM     expéditeur vérifié, ex. « WikiRun <plan@votre-domaine.fr> » (obligatoire)
     NOTIFY_EMAIL    (facultatif) votre adresse : reçoit les demandes « prévenez-moi du lancement » */
global.window = global.window || {};
require('../planGenerator.js');
const GEN = global.window.NOMA_PLANGEN;

const hits = new Map(); /* limitation simple par IP (mémoire d'une instance) */
const LIMIT = 5, WINDOW_MS = 10 * 60 * 1000;
const EMAIL_RE = /^[^\s@<>"']{1,64}@[^\s@<>"']{1,255}\.[A-Za-z]{2,}$/;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const fmtPace = (m) => { const t = Math.round(m * 60); return Math.floor(t / 60) + ':' + pad(t % 60); };

const TXT = {
  fr: {
    locale: 'fr-FR', subject: 'Votre plan d’entraînement indicatif — WikiRun',
    hello: 'Voici votre plan indicatif, semaine par semaine.', week: 'Semaine', effort: 'effort', pace: 'Allure estimée',
    kinds: { build: 'Progression', recovery: 'Semaine légère', taper: 'Affûtage', race: 'Semaine de course' },
    note: 'Bonne course ! Ce plan est indicatif : il ne remplace ni un avis médical ni un coach. Vous recevez cet e-mail car vous l’avez demandé sur le site WikiRun by NOMA ; votre adresse n’est pas conservée par le site.',
    ownerSubject: 'WikiRun : demande « prévenez-moi du lancement »', ownerBody: 'Nouvelle demande de prévenance pour le lancement : '
  },
  en: {
    locale: 'en-GB', subject: 'Your indicative training plan — WikiRun',
    hello: 'Here is your indicative plan, week by week.', week: 'Week', effort: 'effort', pace: 'Estimated pace',
    kinds: { build: 'Build-up', recovery: 'Light week', taper: 'Taper', race: 'Race week' },
    note: 'Enjoy the race! This plan is indicative: it replaces neither medical advice nor a coach. You receive this email because you asked for it on the WikiRun by NOMA site; the site does not keep your address.',
    ownerSubject: 'WikiRun: “notify me at launch” request', ownerBody: 'New launch notification request: '
  }
};

function buildEmail(plan, L, tzShift) {
  const T = TXT[L];
  const day = (ts) => new Date(ts).toLocaleDateString(T.locale, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const date = (ts) => new Date(ts).toLocaleDateString(T.locale, { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const parts = [], text = [];
  plan.weeks.forEach((w) => {
    parts.push('<h3 style="margin:22px 0 4px;font:700 16px Arial,sans-serif">' + T.week + ' ' + (w.index + 1) + ' · ' + esc(T.kinds[w.kind]) + '</h3>');
    parts.push('<p style="margin:0 0 8px;color:#5a615c;font:13px Arial,sans-serif">' + esc(date(w.startsAt)) + ' · ≈ ' + Math.round(w.targetKm) + ' km</p>');
    text.push(T.week + ' ' + (w.index + 1) + ' · ' + T.kinds[w.kind] + ' (' + date(w.startsAt) + ', ≈ ' + Math.round(w.targetKm) + ' km)');
    w.sessions.forEach((s) => {
      const meta = [s.minutes != null ? s.minutes + ' min' : null, s.km != null ? '≈ ' + s.km + ' km' : null, T.effort + ' ' + s.rpe + '/10'].filter(Boolean).join(' · ');
      const pace = s.paceRange ? T.pace + ' : ' + fmtPace(s.paceRange[0]) + ' – ' + fmtPace(s.paceRange[1]) + ' /km' : '';
      parts.push('<div style="border-left:3px solid #FF704F;padding:4px 0 4px 10px;margin:0 0 10px;font:14px/1.45 Arial,sans-serif"><strong>' + esc(day(s.date)) + ' · ' + esc(s.title) + '</strong><br>' + esc(meta) + (pace ? '<br>' + esc(pace) : '') + '<br>' + esc(s.detail) + (s.note ? '<br><em>' + esc(s.note) + '</em>' : '') + '</div>');
      text.push('  ' + day(s.date) + ' : ' + s.title + ' — ' + meta + (pace ? ' — ' + pace : ''));
    });
    text.push('');
  });
  const warn = plan.warnings.length ? '<ul style="font:13px/1.5 Arial,sans-serif;color:#5a615c">' + plan.warnings.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '';
  const html = '<div style="max-width:620px;margin:0 auto;padding:20px;background:#F5F1E8;color:#141916"><p style="font:700 22px Arial,sans-serif;letter-spacing:.3em;margin:0">NOMA</p><p style="margin:2px 0 18px;font:italic 13px Arial,sans-serif;color:#5a615c">WikiRun</p><p style="font:15px Arial,sans-serif">' + esc(T.hello) + '</p>' + warn + parts.join('') + '<p style="margin-top:22px;padding-top:12px;border-top:1px solid #ddd;font:12px/1.5 Arial,sans-serif;color:#5a615c">' + esc(plan.disclaimer) + '<br><br>' + esc(T.note) + '</p></div>';
  return { html, text: T.hello + '\n\n' + text.join('\n') + '\n' + plan.disclaimer + '\n\n' + T.note };
}

async function resend(body) {
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error('resend ' + r.status);
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'method' }); }
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM) return res.status(503).json({ error: 'not_configured' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  const now = Date.now(), list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= LIMIT) return res.status(429).json({ error: 'rate' });
  list.push(now); hits.set(ip, list);

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  if (!b || typeof b !== 'object') return res.status(400).json({ error: 'body' });
  if (b.website) return res.status(200).json({ ok: true }); /* champ piège : on fait semblant */
  const email = String(b.email || '').trim();
  if (!EMAIL_RE.test(email) || email.length > 254) return res.status(400).json({ error: 'email' });
  if (b.consent !== true) return res.status(400).json({ error: 'consent' });
  const L = b.lang === 'en' ? 'en' : 'fr';
  const inp = b.input;
  if (!inp || typeof inp !== 'object') return res.status(400).json({ error: 'plan' });

  /* le plan est recalculé ici ; les dates sont décalées pour retrouver l'heure locale du lecteur */
  const off = Number.isFinite(+b.tz) && Math.abs(+b.tz) <= 840 ? +b.tz * 60000 : 0;
  const shift = (t) => (t == null || !Number.isFinite(+t) ? null : +t - off);
  const input = {
    goal: inp.goal, level: inp.level, weeklyKm: inp.weeklyKm == null ? null : +inp.weeklyKm, daysPerWeek: +inp.daysPerWeek,
    raceDate: shift(inp.raceDate), startDate: shift(inp.startDate) || Date.now() - off,
    recentTime: inp.recentTime ? { distanceKm: +inp.recentTime.distanceKm, seconds: +inp.recentTime.seconds } : null,
    vmaKmh: inp.vmaKmh == null ? null : +inp.vmaKmh, age: inp.age == null ? null : +inp.age, painNow: !!inp.painNow, lang: L
  };
  const r = GEN.generatePlan(input, input.startDate);
  if (!r.ok) return res.status(422).json({ error: 'refused', message: r.message });

  try {
    const mail = buildEmail(r.plan, L);
    await resend({ from: process.env.RESEND_FROM, to: [email], subject: TXT[L].subject, html: mail.html, text: mail.text });
    if (b.waitlist === true && process.env.NOTIFY_EMAIL) {
      await resend({ from: process.env.RESEND_FROM, to: [process.env.NOTIFY_EMAIL], subject: TXT[L].ownerSubject, text: TXT[L].ownerBody + email });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(502).json({ error: 'send' });
  }
};
