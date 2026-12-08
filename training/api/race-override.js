/**
 * Espace admin : enregistre une correction de course (distances, masquer) dans data/overrides.json via l'API GitHub.
 * Variables d'environnement Vercel : ADMIN_TOKEN (secret choisi par l'admin), GITHUB_TOKEN (jeton à droit « Contents: write » sur le dépôt),
 * GITHUB_REPO (défaut Raainz/NOMA), GITHUB_BRANCH (défaut main). Chaque enregistrement crée un commit, donc un redéploiement.
 */
const crypto = require('crypto');

const REPO = process.env.GITHUB_REPO || 'Raainz/NOMA';
const BRANCH = process.env.GITHUB_BRANCH || 'main';
const FILE = 'training/data/overrides.json';
const API = `https://api.github.com/repos/${REPO}/contents/${FILE}`;

const safeEqual = (a, b) => {
  const x = crypto.createHash('sha256').update(String(a)).digest();
  const y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
};

function clean(body) {
  const id = String(body.id || '');
  if (!/^[a-z]+-\d+$/.test(id)) return { error: 'Identifiant invalide.' };
  const out = {};
  if (body.distances_km !== undefined) {
    if (!Array.isArray(body.distances_km) || body.distances_km.length > 8) return { error: 'Distances invalides (8 maximum).' };
    const d = body.distances_km.map(Number);
    if (d.some((x) => !Number.isFinite(x) || x < 0.5 || x > 400)) return { error: 'Chaque distance doit être entre 0,5 et 400 km.' };
    out.distances_km = [...new Set(d)].sort((a, b) => a - b);
  }
  if (body.hidden !== undefined) out.hidden = body.hidden === true;
  return { id, value: out };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non autorisée.' });
  const missing = ['ADMIN_TOKEN', 'GITHUB_TOKEN'].filter((k) => !process.env[k]);
  if (missing.length) return res.status(501).json({ error: 'Enregistrement non configuré sur le serveur.', missing });
  const auth = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!auth || !safeEqual(auth, process.env.ADMIN_TOKEN)) return res.status(401).json({ error: 'Accès refusé.' });
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  if (body.ping) return res.status(200).json({ ok: true });
  const c = clean(body);
  if (c.error) return res.status(400).json({ error: c.error });

  const gh = (url, init) => fetch(url, { ...init, headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'noma-admin', ...(init && init.headers) } });
  for (let attempt = 0; attempt < 3; attempt++) {
    const cur = await gh(`${API}?ref=${BRANCH}`);
    if (!cur.ok) return res.status(502).json({ error: 'Lecture du fichier impossible.' });
    const file = await cur.json();
    const all = JSON.parse(Buffer.from(file.content, 'base64').toString('utf8') || '{}');
    const next = { ...all, [c.id]: { ...(all[c.id] || {}), ...c.value } };
    if (c.value.hidden === false && next[c.id].distances_km === undefined) delete next[c.id];
    const put = await gh(API, {
      method: 'PUT',
      body: JSON.stringify({
        message: `Admin : correction de ${c.id}`,
        content: Buffer.from(JSON.stringify(next, null, 2) + '\n').toString('base64'),
        sha: file.sha,
        branch: BRANCH,
      }),
    });
    if (put.ok) return res.status(200).json({ ok: true, overrides: next });
    if (put.status !== 409 && put.status !== 422) return res.status(502).json({ error: 'Enregistrement refusé par GitHub.' });
  }
  return res.status(409).json({ error: 'Conflit, réessayez.' });
};
