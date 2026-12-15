/* node t1.js <durées.json> <sortie.mp4> <temps.json> : enregistre le vrai site, étape par étape, calé sur la voix off */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const { execFileSync } = require('child_process');
const R = require('../record.js');
const { wait, tap, type, scroll, top } = R;
const [durP, outP, timesP] = process.argv.slice(2);
const D = JSON.parse(fs.readFileSync(durP)); // {hook, s1..s6, res, end} secondes de voix
const URL_ROOT = 'file://' + path.resolve(__dirname, '..', '..', 'index.html');
const date = new Date(Date.now() + 63 * 86400000).toISOString().slice(0, 10);
const EXTRA = `(() => { const c = document.createElement('style'); c.textContent = \`
#__ttl{position:fixed;z-index:99999;left:14px;right:14px;top:92px;text-align:center;pointer-events:none;opacity:0;transition:opacity .25s}
#__ttl.on{opacity:1}#__ttl span{display:inline-block;background:#F5F1E8;color:#141916;font:800 27px/1.1 'Plus Jakarta Sans',Inter,system-ui,sans-serif;padding:9px 16px;border-radius:12px;transform:rotate(-1.5deg);animation:__pop .4s cubic-bezier(.2,1.5,.4,1)}
@keyframes __pop{from{transform:scale(.6) rotate(-4deg);opacity:0}}
#__hook{position:fixed;inset:0;z-index:100001;background:#141916;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:0 24px;text-align:center;transition:opacity .5s}
#__hook.off{opacity:0;pointer-events:none}
#__hook b{display:block;background:#B9F34A;color:#141916;font:800 40px/1.08 'Plus Jakarta Sans',Inter,system-ui,sans-serif;padding:12px 20px;border-radius:14px;transform:rotate(-1.5deg);animation:__pop .5s cubic-bezier(.2,1.5,.4,1)}
#__hook b.w{background:#F5F1E8;animation-delay:.9s;animation-fill-mode:backwards}
#__hook i{font:italic 600 18px Inter,system-ui,sans-serif;color:rgba(245,241,232,.7)}
#__end{position:fixed;inset:0;z-index:100000;background:#F5F1E8;color:#141916;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:0 28px;text-align:center;opacity:0;pointer-events:none;transition:opacity .5s}
#__end.on{opacity:1}#__end b{font:800 52px/1 'Plus Jakarta Sans',Inter,system-ui,sans-serif;letter-spacing:.3em;margin-right:-.3em}
#__end i{width:50px;height:5px;border-radius:3px;background:#FF704F}#__end em{font:700 22px Inter,system-ui,sans-serif;font-style:normal;color:#5A615C}
#__end h2{font:800 28px/1.15 'Plus Jakarta Sans',Inter,system-ui,sans-serif;margin-top:22px}
#__end .cta{margin-top:22px;background:#141916;color:#B9F34A;font:800 24px 'Plus Jakarta Sans',Inter,system-ui,sans-serif;padding:14px 24px;border-radius:14px}
#__end .m{margin-top:26px;font:600 14px/1.3 Inter,system-ui,sans-serif;color:#5A615C}\`;
document.head.appendChild(c);
const ttl = document.createElement('div'); ttl.id='__ttl'; document.body.appendChild(ttl);
const hook = document.createElement('div'); hook.id='__hook'; hook.innerHTML='<b>UN PLAN DE COURSE</b><b class="w">EN 2 MINUTES.<br>GRATUIT.</b><i>WikiRun · NOMA</i>'; document.body.appendChild(hook);
const end = document.createElement('div'); end.id='__end'; end.innerHTML='<b>NOMA</b><i></i><em>WikiRun</em><h2>Ton plan de course,<br>semaine par semaine</h2><div class="cta">Lien en bio</div><div class="m">Plan indicatif · ne remplace pas un avis médical</div>'; document.body.appendChild(end);
window.__t = { set(t){ if(!t){ttl.classList.remove('on');return} ttl.innerHTML='<span></span>'; ttl.firstChild.textContent=t; ttl.classList.add('on'); }, hookOff(){hook.classList.add('off')}, end(){ttl.classList.remove('on');window.__ui.hide();end.classList.add('on')} };
})();`;
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 414, height: 736 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => { try { localStorage.setItem('noma-training-lang', 'fr'); } catch (e) {} });
  await ctx.addInitScript('document.addEventListener("DOMContentLoaded", function () {' + R.OVERLAY + EXTRA + '});');
  const page = await ctx.newPage();
  await page.goto(URL_ROOT + '#', { waitUntil: 'load' }); await page.evaluate(() => document.fonts && document.fonts.ready); await wait(500);
  const cdp = await ctx.newCDPSession(page); const frames = [];
  cdp.on('Page.screencastFrame', (f) => { frames.push({ t: f.metadata.timestamp, data: f.data }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 828, maxHeight: 1472, everyNthFrame: 1 });
  await wait(300);
  const T0 = frames[0] ? frames[0].t : Date.now() / 1000; const times = {};
  const mark = (k) => { times[k] = Date.now() / 1000 - T0; };
  const until = async (k, extra = 0.7) => { const need = times[k] + D[k] + extra - (Date.now() / 1000 - T0); if (need > 0) await wait(need * 1000); };
  const cont = (page) => page.locator('.btn--primary', { hasText: 'Continuer' });
  /* accroche : le carton reste pendant la voix, la page « S'entraîner » est prête derrière */
  mark('hook'); await wait(400);
  await page.evaluate(() => window.__ui.logoOff()); await until('hook', 0.5);
  await page.evaluate(() => window.__t.hookOff()); await wait(600);
  /* 1 objectif */
  mark('s1'); await page.evaluate(() => window.__t.set('TON OBJECTIF'));
  await tap(page, page.locator('#nav-bottom a[data-k="entrainer"]'), 500);
  await tap(page, page.locator('.opt').nth(1), 500); await until('s1');
  /* 2 niveau */
  mark('s2'); await page.evaluate(() => window.__t.set('TON NIVEAU, SANS TE JUGER'));
  await wait(400); await tap(page, page.locator('.opt').nth(1), 500); await until('s2');
  /* 3 rythme */
  mark('s3'); await page.evaluate(() => window.__t.set('TON RYTHME ACTUEL'));
  await type(page, page.locator('#pl-km'), '20', 300); await tap(page, page.locator('.chip[data-v="4"]'), 400);
  await tap(page, cont(page), 400); await until('s3');
  /* 4 date */
  mark('s4'); await page.evaluate(() => window.__t.set('UNE DATE DE COURSE ? (FACULTATIF)'));
  await page.locator('#pl-date').fill(date); await wait(500); await tap(page, cont(page), 400); await until('s4');
  /* 5 allures */
  mark('s5'); await page.evaluate(() => window.__t.set('TES ALLURES : TU PEUX PASSER'));
  await wait(500); await tap(page, page.getByRole('button', { name: 'Passer', exact: true }), 400); await until('s5');
  /* 6 santé */
  mark('s6'); await page.evaluate(() => window.__t.set('TA SANTÉ D’ABORD'));
  await wait(600); await tap(page, page.locator('.btn--primary', { hasText: 'Générer mon plan' }), 800); await until('s6');
  /* résultat */
  mark('res'); await page.evaluate(() => window.__t.set('TON PLAN, SEMAINE PAR SEMAINE'));
  await scroll(page, 380, 900); await tap(page, page.locator('.wkb').nth(3), 600); await scroll(page, 300, 700); await top(page);
  await tap(page, page.getByRole('button', { name: 'Calendrier', exact: true }), 800); await scroll(page, 400, 900); await until('res', 0.3);
  /* fin */
  mark('end'); await page.evaluate(() => window.__t.end()); await wait((D.end + 1.0) * 1000);
  const endT = Date.now() / 1000; await cdp.send('Page.stopScreencast'); await ctx.close(); await browser.close();
  const dir = path.join(path.dirname(outP), '_t1raw'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const list = []; frames.forEach((f, i) => { const n = path.join(dir, String(i).padStart(5, '0') + '.jpg'); fs.writeFileSync(n, Buffer.from(f.data, 'base64')); const nx = frames[i + 1] ? frames[i + 1].t : f.t + Math.min(6, Math.max(.5, endT - f.t)); list.push("file '" + n + "'", 'duration ' + Math.max(.001, nx - f.t).toFixed(4)); });
  list.push("file '" + path.join(dir, String(frames.length - 1).padStart(5, '0') + '.jpg') + "'");
  fs.writeFileSync(path.join(dir, 'f.txt'), list.join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'f.txt'), '-vf', 'fps=30,scale=1080:1920:flags=lanczos', '-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p', '-an', outP]);
  fs.rmSync(dir, { recursive: true, force: true });
  times.total = endT - T0; fs.writeFileSync(timesP, JSON.stringify(times));
})().catch((e) => { console.error(e); process.exit(1); });
