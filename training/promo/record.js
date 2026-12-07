/* Enregistre les vidéos de démonstration (9:16, sous-titrées, sans son) à partir du vrai site.
   Usage : node promo/record.js [fr|en|all] [url] [dossier-de-sortie]
   Prérequis : Node, Playwright (Chromium) et ffmpeg. Les vidéos sont écrites en MP4 1080×1920. */
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const langArg = process.argv[2] || 'all';
const URL_ROOT = process.argv[3] || 'file://' + path.resolve(__dirname, '..', 'index.html');
const OUT = path.resolve(process.argv[4] || path.join(__dirname, 'out'));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- habillage injecté dans la page : doigt, sous-titres, cartons ---------- */
const OVERLAY = `(() => {
  if (window.__ui) return;
  const css = document.createElement('style');
  css.textContent = \`
  #__fin{position:fixed;z-index:99998;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(185,243,74,.55);border:2px solid #B9F34A;box-shadow:0 2px 10px rgba(0,0,0,.25);left:50%;top:78%;opacity:0;transition:left .55s cubic-bezier(.3,.1,.2,1),top .55s cubic-bezier(.3,.1,.2,1),opacity .25s,transform .12s;pointer-events:none}
  #__fin.on{opacity:1} #__fin.down{transform:scale(.8)}
  .__rip{position:fixed;z-index:99997;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;border:3px solid #FF704F;opacity:.9;animation:__rip .6s ease-out forwards;pointer-events:none}
  @keyframes __rip{to{transform:scale(4.5);opacity:0}}
  #__cap{position:fixed;z-index:99999;left:16px;right:16px;bottom:108px;display:flex;justify-content:center;pointer-events:none;opacity:0;transform:translateY(8px);transition:opacity .3s,transform .3s}
  #__cap.on{opacity:1;transform:none}
  #__cap span{background:rgba(20,25,22,.94);color:#F5F1E8;font:600 17px/1.3 'Plus Jakarta Sans',Inter,system-ui,sans-serif;padding:12px 18px;border-radius:18px;text-align:center;box-shadow:0 6px 20px rgba(0,0,0,.25);max-width:100%}
  #__card{position:fixed;inset:0;z-index:100000;background:#141916;color:#F5F1E8;display:flex;flex-direction:column;justify-content:center;padding:36px;gap:14px;opacity:0;pointer-events:none;transition:opacity .45s}
  #__card.on{opacity:1}
  #__card .k{font:700 13px/1 Inter,system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#B9F34A}
  #__card .k:before{content:'';display:inline-block;width:26px;height:3px;border-radius:2px;background:#FF704F;margin-right:10px;vertical-align:middle}
  #__card h2{margin:0;font:700 36px/1.12 'Plus Jakarta Sans',Inter,system-ui,sans-serif;letter-spacing:-.01em}
  #__card p{margin:0;font:400 18px/1.45 Inter,system-ui,sans-serif;color:rgba(245,241,232,.78)}
  #__card .w{margin-top:18px;font:italic 500 14px Inter,system-ui,sans-serif;color:rgba(245,241,232,.6)}\`;
  document.head.appendChild(css);
  const mk = (id) => { const d = document.createElement('div'); d.id = id; document.body.appendChild(d); return d; };
  const fin = mk('__fin'), cap = mk('__cap'), card = mk('__card');
  window.__ui = {
    cap(t) { if (!t) { cap.classList.remove('on'); return; } cap.innerHTML = '<span></span>'; cap.firstChild.textContent = t; requestAnimationFrame(() => cap.classList.add('on')); },
    card(k, h, p, w) { if (k == null) { card.classList.remove('on'); return; } card.innerHTML = '<div class="k"></div><h2></h2><p></p><div class="w"></div>'; card.children[0].textContent = k; card.children[1].textContent = h; card.children[2].textContent = p || ''; card.children[3].textContent = w || ''; requestAnimationFrame(() => card.classList.add('on')); },
    move(x, y) { fin.style.left = x + 'px'; fin.style.top = y + 'px'; fin.classList.add('on'); },
    down(on) { fin.classList.toggle('down', on); },
    rip(x, y) { const r = document.createElement('div'); r.className = '__rip'; r.style.left = x + 'px'; r.style.top = y + 'px'; document.body.appendChild(r); setTimeout(() => r.remove(), 700); },
    hide() { fin.classList.remove('on'); }
  };
})();`;

/* ---------- gestes ---------- */
async function cap(page, text, ms = 1600) { await page.evaluate((t) => window.__ui.cap(t), text); await wait(ms); }
async function card(page, k, h, p, w, ms) { await page.evaluate((a) => window.__ui.card(...a), [k, h, p, w]); await wait(ms || 2600); await page.evaluate(() => window.__ui.card(null)); await wait(500); }
async function center(loc) { const b = await loc.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; }
async function tap(page, loc, after = 900) {
  await loc.scrollIntoViewIfNeeded(); await wait(250);
  const [x, y] = await center(loc);
  await page.evaluate(([a, b]) => window.__ui.move(a, b), [x, y]); await wait(700);
  await page.evaluate(([a, b]) => { window.__ui.down(true); window.__ui.rip(a, b); }, [x, y]); await wait(160);
  await loc.click(); await page.evaluate(() => window.__ui.down(false)); await wait(after);
}
async function type(page, loc, text, after = 700) {
  const [x, y] = await center(loc); await page.evaluate(([a, b]) => window.__ui.move(a, b), [x, y]); await wait(650);
  await loc.click(); await loc.pressSequentially(text, { delay: 140 }); await wait(after);
}
async function scroll(page, dy, ms = 1400) { await page.evaluate((d) => window.scrollBy({ top: d, behavior: 'smooth' }), dy); await wait(ms); }
async function top(page) { await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' })); await wait(700); }

/* ---------- scénarios ---------- */
function scenarios(L) {
  const t = (fr, en) => (L === 'en' ? en : fr);
  const BRAND = 'WikiRun · NOMA Training';
  const OUTRO = [BRAND, t('Le guide à voir sans être surmené.', 'The guide you can read without burning out.'), t('Contenu éducatif et plan indicatif : ne remplacent pas un avis médical.', 'Educational content and indicative plan: they do not replace medical advice.'), t('Move with intent', 'Move with intent')];
  const tab = (page, k) => page.locator('#nav-bottom a[data-k="' + k + '"]');
  const btn = (page, name) => page.getByRole('button', { name, exact: true });
  const date = new Date(Date.now() + 63 * 86400000).toISOString().slice(0, 10);

  return {
    plan: { title: t('plan-en-2-minutes', 'plan-in-2-minutes'), run: async (page) => {
      await card(page, BRAND, t('Génère ton plan en 2 minutes', 'Generate your plan in 2 minutes'), t('Six questions, aucun compte.', 'Six questions, no account.'), '', 2600);
      await cap(page, t('Ouvre l’onglet « S’entraîner »', 'Open the “Train” tab'), 900);
      await tap(page, tab(page, 'entrainer'), 700);
      await cap(page, t('1 · Ton objectif', '1 · Your goal'), 700);
      await tap(page, page.locator('.opt').nth(1), 900);
      await cap(page, t('2 · Ton niveau, sans te juger', '2 · Your level, no judgement'), 700);
      await tap(page, page.locator('.opt').nth(1), 900);
      await cap(page, t('3 · Ton rythme actuel', '3 · Your current routine'), 600);
      await type(page, page.locator('#pl-km'), '20', 400);
      await tap(page, page.locator('.chip[data-v="4"]'), 500);
      await tap(page, page.locator('.btn--primary', { hasText: t('Continuer', 'Continue') }), 800);
      await cap(page, t('4 · Une date de course ? (facultatif)', '4 · A race date? (optional)'), 700);
      await page.locator('#pl-date').fill(date); await wait(900);
      await tap(page, page.locator('.btn--primary', { hasText: t('Continuer', 'Continue') }), 800);
      await cap(page, t('5 · Tes allures : tu peux passer', '5 · Your paces: you can skip'), 800);
      await tap(page, btn(page, t('Passer', 'Skip')), 800);
      await cap(page, t('6 · Ta santé d’abord', '6 · Your health first'), 800);
      await tap(page, page.locator('.btn--primary', { hasText: t('Générer mon plan', 'Generate my plan') }), 1400);
      await cap(page, t('Ton plan, semaine par semaine', 'Your plan, week by week'), 1200);
      await scroll(page, 380, 1200);
      await tap(page, page.locator('.wkb').nth(3), 900);
      await cap(page, t('Semaine légère : on récupère pour mieux progresser', 'Light week: we recover to progress better'), 1600);
      await scroll(page, 380, 1300);
      await top(page);
      await tap(page, btn(page, t('Calendrier', 'Calendar')), 1000);
      await cap(page, t('Vue calendrier, prête à imprimer', 'Calendar view, ready to print'), 1600);
      await scroll(page, 520, 1500);
      await page.evaluate(() => window.__ui.hide());
      await cap(page, t('Imprime-le ou ajoute-le à ton agenda', 'Print it or add it to your calendar'), 1800);
      await cap(page, '', 200);
      await card(page, ...OUTRO, 3200);
    } },

    glossaire: { title: t('comprendre-un-mot', 'understand-a-word'), run: async (page) => {
      await card(page, BRAND, t('Comprendre un mot en 20 secondes', 'Understand a word in 20 seconds'), t('Allure, VMA, seuil… sans jargon.', 'Pace, MAS, threshold… no jargon.'), '', 2400);
      await tap(page, tab(page, 'comprendre'), 700);
      await cap(page, t('24 termes expliqués simplement', '24 terms explained simply'), 1200);
      await type(page, page.locator('#gl-q'), t('seuil', 'threshold'), 900);
      await cap(page, t('Cherche un mot', 'Search for a word'), 800);
      await tap(page, page.locator('.rowcard').first(), 900);
      await cap(page, t('Définition, pourquoi c’est important, comment le mesurer', 'Definition, why it matters, how to measure it'), 1800);
      await scroll(page, 360, 1400); await scroll(page, 360, 1400);
      await top(page);
      await tap(page, page.locator('a.back'), 700);
      await tap(page, page.locator('.seg a', { hasText: t('Outils', 'Tools') }), 700);
      await cap(page, t('Et des calculateurs pour mettre en chiffres', 'And calculators to put it into numbers'), 1500);
      await tap(page, page.locator('.rowcard').nth(3), 900);
      await cap(page, t('Entre ton test : tes allures sortent toutes seules', 'Enter your test: your paces come out by themselves'), 1400);
      await page.locator('input[name="dist"]').fill(''); await type(page, page.locator('input[name="dist"]'), '1650', 700);
      await scroll(page, 280, 1600);
      await page.evaluate(() => window.__ui.hide());
      await card(page, ...OUTRO, 3000);
    } },

    chaussures: { title: t('quelle-chaussure', 'which-shoe'), run: async (page) => {
      await card(page, BRAND, t('Quelle chaussure pour moi ?', 'Which shoe for me?'), t('Quatre questions. Aucune marque, aucun modèle.', 'Four questions. No brand, no model.'), '', 2600);
      await tap(page, tab(page, 'preparer'), 700);
      await tap(page, page.locator('.seg a', { hasText: t('Équipement', 'Gear') }), 800);
      await cap(page, t('Équipement : chaussures, météo, tenue', 'Gear: shoes, weather, kit'), 1300);
      await tap(page, page.locator('.rowcard').first(), 900);
      for (let i = 0; i < 4; i++) {
        await cap(page, t('Question ' + (i + 1) + ' sur 4', 'Question ' + (i + 1) + ' of 4'), 600);
        await tap(page, page.locator('.opt').nth(i === 0 ? 0 : 1), 800);
      }
      await cap(page, t('Un type de chaussure, avec ses critères', 'A type of shoe, with its criteria'), 1800);
      await scroll(page, 420, 1500); await scroll(page, 420, 1500);
      await page.evaluate(() => window.__ui.hide());
      await card(page, ...OUTRO, 3000);
    } },

    meteo: { title: t('que-mettre-meteo', 'what-to-wear'), run: async (page) => {
      await card(page, BRAND, t('Que mettre selon la météo ?', 'What to wear for the weather?'), t('Règle d’or : habille-toi comme s’il faisait 10 °C de plus.', 'Golden rule: dress as if it were 10 °C warmer.'), '', 2800);
      await tap(page, tab(page, 'preparer'), 700);
      await tap(page, page.locator('.seg a', { hasText: t('Équipement', 'Gear') }), 800);
      await tap(page, page.locator('.rowcard').nth(1), 1000);
      await cap(page, t('Règle la température', 'Set the temperature'), 900);
      const slide = async (from, to) => { const step = from < to ? 1 : -1; for (let v = from; v !== to + step; v += step) { await page.evaluate((x) => { const r = document.querySelector('#wx-r'); r.value = x; r.dispatchEvent(new Event('input', { bubbles: true })); }, v); await wait(70); } };
      await slide(18, 4); await wait(900);
      await cap(page, t('4 °C : manches longues, gants, bonnet', '4 °C: long sleeves, gloves, beanie'), 1500);
      await slide(4, 30); await wait(900);
      await cap(page, t('30 °C : léger, casquette, eau', '30 °C: light kit, cap, water'), 1500);
      await tap(page, page.locator('label.chk', { hasText: t('Pluie', 'Rain') }), 1000);
      await cap(page, t('Ajoute pluie, vent ou nuit', 'Add rain, wind or night'), 1500);
      await scroll(page, 300, 1400);
      await page.evaluate(() => window.__ui.hide());
      await card(page, ...OUTRO, 3000);
    } },

    parcours: { title: t('mon-parcours', 'my-path'), run: async (page) => {
      await card(page, BRAND, t('Ton parcours en deux questions', 'Your path in two questions'), t('Un chemin clair, sans te noyer dans les infos.', 'A clear path, without drowning in information.'), '', 2600);
      await cap(page, t('Depuis l’accueil, touche « Créer mon parcours »', 'From home, tap “Create my path”'), 1100);
      await tap(page, page.locator('.hero__cta a').first(), 900);
      await cap(page, t('1 · Où en es-tu ?', '1 · Where are you?'), 800);
      await tap(page, page.locator('.opt').nth(0), 900);
      await cap(page, t('2 · Ton objectif', '2 · Your goal'), 800);
      await tap(page, page.locator('.opt').nth(1), 1200);
      await cap(page, t('Tes étapes, dans le bon ordre', 'Your steps, in the right order'), 1500);
      await scroll(page, 300, 1400);
      await page.evaluate(() => window.__ui.hide());
      await card(page, ...OUTRO, 3000);
    } }
  };
}

/* ---------- enregistrement ---------- */
async function record(browser, lang, key) {
  const sc = scenarios(lang)[key];
  const dir = path.join(OUT, '_raw'); fs.mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({
    viewport: { width: 414, height: 736 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
    recordVideo: { dir, size: { width: 828, height: 1472 } }
  });
  await ctx.addInitScript((l) => { try { localStorage.setItem('noma-training-lang', l); } catch (e) {} }, lang);
  await ctx.addInitScript('document.addEventListener("DOMContentLoaded", function () {' + OVERLAY + '});');
  const page = await ctx.newPage();
  const video = page.video();
  await page.goto(URL_ROOT + '#', { waitUntil: 'load' });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await wait(900);
  await sc.run(page);
  await ctx.close();
  const raw = await video.path();
  const out = path.join(OUT, lang + '-' + sc.title + '.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-ss', '0.7', '-vf', 'scale=1080:1920:flags=lanczos', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', '30', '-movflags', '+faststart', '-an', out]);
  fs.unlinkSync(raw);
  return out;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const langs = langArg === 'all' ? ['fr', 'en'] : [langArg];
  const only = process.argv[5];
  const browser = await chromium.launch();
  for (const l of langs) for (const key of Object.keys(scenarios(l))) {
    if (only && only !== key) continue;
    console.log(l, key, '→', path.basename(await record(browser, l, key)));
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
