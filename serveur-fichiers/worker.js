// PrintWaveo – fichiers des clients et BAT validés (Cloudflare Worker « fichiers », espace KV « FICHIERS »).
// Le lien d'un fichier ou d'un BAT contient un numéro secret de 32 caractères, impossible à deviner. Tout est effacé après 90 jours.
const SITES = ['https://www.printwaveo.fr', 'https://printwaveo.fr'], KEEP = 90 * 86400, MAX = 20 * 1024 * 1024;
const TYPES = { pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', tif: 'image/tiff', tiff: 'image/tiff', ai: 'application/octet-stream', eps: 'application/postscript', psd: 'application/octet-stream' };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const id = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
const cut = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, n);
const seen = new Map(); // limite simple par adresse : 60 envois par heure
const busy = ip => { const t = Date.now(), l = (seen.get(ip) || []).filter(x => t - x < 36e5); l.push(t); seen.set(ip, l); if (seen.size > 5000) seen.clear(); return l.length > 60; };
// le début du fichier doit correspondre à son nom
const good = (ext, b) => { const h = [...b.slice(0, 12)], s = String.fromCharCode(...h); switch (ext) { case 'pdf': return s.startsWith('%PDF'); case 'png': return h[0] === 0x89 && s.slice(1, 4) === 'PNG'; case 'jpg': case 'jpeg': return h[0] === 0xff && h[1] === 0xd8; case 'webp': return s.slice(0, 4) === 'RIFF' && s.slice(8, 12) === 'WEBP'; case 'psd': return s.startsWith('8BPS'); case 'tif': case 'tiff': return /^(II|MM)/.test(s); default: return true; } };
const paris = t => new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', dateStyle: 'full', timeStyle: 'short' }).format(new Date(t));
const SAFE = { 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex, nofollow', 'referrer-policy': 'no-referrer', 'cache-control': 'private, no-store' };
export default {
  async fetch(q, env) {
    const u = new URL(q.url), o = q.headers.get('origin') || '', ok = SITES.includes(o), H = { vary: 'origin', ...(ok ? { 'access-control-allow-origin': o, 'access-control-allow-headers': 'content-type,x-nom', 'access-control-allow-methods': 'POST', 'access-control-max-age': '86400' } : {}) };
    const say = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json', ...H } });
    if (q.method === 'OPTIONS') return new Response(null, { status: ok ? 204 : 403, headers: H });
    try {
      if (q.method === 'GET') {
        const m = /^\/(f|b)\/([0-9a-f]{32})$/.exec(u.pathname); if (!m) return new Response(u.pathname === '/' ? 'ok' : 'page introuvable', { status: u.pathname === '/' ? 200 : 404 });
        if (m[1] === 'f') {
          const r = await env.FICHIERS.getWithMetadata('f/' + m[2], { type: 'stream' }); if (!r.value) return new Response('Fichier introuvable ou effacé (90 jours).', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
          const n = r.metadata && r.metadata.n || 'fichier', x = n.split('.').pop().toLowerCase();
          return new Response(r.value, { headers: { ...SAFE, 'content-type': TYPES[x] || 'application/octet-stream', 'content-security-policy': "default-src 'none'; sandbox", 'content-disposition': `attachment; filename="${n.normalize('NFD').replace(/[^\w .-]/g, '')}"; filename*=UTF-8''${encodeURIComponent(n)}` } });
        }
        const b = await env.FICHIERS.get('b/' + m[2], 'json'); if (!b) return new Response('BAT introuvable ou effacé (90 jours).', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
        const row = (a, v) => v ? `<div><dt>${a}</dt><dd>${v}</dd></div>` : '';
        return new Response(`<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BAT ${esc(b.nom)}</title><style>body{font:17px/1.45 system-ui,sans-serif;margin:0;background:#f3eadf;color:#0b1637}main{max-width:760px;margin:auto;padding:20px}img{width:100%;border-radius:16px;display:block}h1{font-size:28px;margin:18px 0 4px}dl{background:#fff;border-radius:16px;padding:6px 16px;margin:18px 0}dl div{padding:11px 0;border-bottom:1px solid #e3e6ee}dl div:last-child{border:0}dt{font-weight:700}dd{margin:2px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}.b{display:block;background:#0f5bf0;color:#fff;text-decoration:none;font-weight:700;border-radius:14px;padding:15px 18px;margin:10px 0;overflow-wrap:anywhere}.w{background:#fff3d6;border-radius:14px;padding:12px 16px}.ok{color:#128a10;font-weight:700}</style><main><h1>${esc(b.nom)}</h1><p>${esc(b.label)}</p><p class="ok">BAT validé par le client le ${esc(paris(b.at))}</p>${b.image ? `<img src="${esc(b.image)}" alt="Aperçu validé par le client">` : ''}
${b.lost ? '<p class="w"><b>Un fichier n’est pas arrivé.</b> Demandez-le au client avant d’imprimer.</p>' : ''}${b.files.map(f => `<a class="b" href="/f/${f.id}">Télécharger le fichier${f.face ? ' (' + esc(f.face) + ')' : ''} : ${esc(f.name)}</a>`).join('')}
<dl>${row('Zone imprimée', esc(b.zone))}${b.texte.map(t => row('Texte' + (t.face ? ' ' + esc(t.face) : ''), esc(t.s) + `\n<small>${esc(t.police)}, couleur ${esc(t.couleur)}, taille ${esc(t.taille)}, hauteur ${esc(t.hauteur)}</small>`)).join('')}${row('Message du client', esc(b.note))}${row('Position des images', b.files.filter(f => f.mise).map(f => esc((f.face ? f.face + ' : ' : '') + f.mise)).join('\n'))}${row('Alertes vues par le client', b.alertes.map(esc).join('\n'))}${row('Accord du client', 'J’ai vérifié le texte, l’orthographe, la taille et la position. Une erreur dans mon fichier ou mon texte est de ma responsabilité.')}</dl><p>Page réservée à PrintWaveo. Effacée automatiquement le ${esc(paris(b.at + KEEP * 1000).replace(/ à .*/, ''))}.</p></main></html>`, { headers: { ...SAFE, 'content-type': 'text/html; charset=utf-8', 'content-security-policy': "default-src 'none'; img-src data:; style-src 'unsafe-inline'" } });
      }
      if (q.method !== 'POST' || !ok) return say({ error: 'non' }, 403);
      if (busy(q.headers.get('cf-connecting-ip') || '?')) return say({ error: 'Trop d’envois. Réessayez dans une heure.' }, 429);
      if (u.pathname === '/up') {
        if (+(q.headers.get('content-length') || 0) > MAX) return say({ error: 'Fichier trop lourd (20 Mo maximum).' }, 413);
        let n = ''; try { n = decodeURIComponent(q.headers.get('x-nom') || ''); } catch (e) {} n = cut(n, 120).replace(/[\\/:*?"<>|]/g, '-'); const x = n.split('.').pop().toLowerCase();
        if (!TYPES[x]) return say({ error: 'Type de fichier non accepté.' }, 415);
        const a = await q.arrayBuffer(); if (!a.byteLength || a.byteLength > MAX || !good(x, new Uint8Array(a, 0, Math.min(12, a.byteLength)))) return say({ error: 'Fichier illisible.' }, 415);
        const k = id(); await env.FICHIERS.put('f/' + k, a, { expirationTtl: KEEP, metadata: { n, s: a.byteLength, at: Date.now() } }); return say({ id: k });
      }
      if (u.pathname === '/bat') {
        const t = await q.text(); if (t.length > 16e5) return say({ error: 'trop lourd' }, 413); const d = JSON.parse(t), A = v => Array.isArray(v) ? v.slice(0, 12) : [];
        const b = { at: Date.now(), p: cut(d.p, 40), nom: cut(d.nom, 100), label: cut(d.label, 400), zone: cut(d.zone, 80), lost: !!d.lost, note: cut(d.note, 400), alertes: A(d.alertes).map(v => cut(v, 200)), files: A(d.files).filter(f => /^[0-9a-f]{32}$/.test(f && f.id)).map(f => ({ id: f.id, name: cut(f.name, 120), face: cut(f.face, 20), mise: cut(f.mise, 120) })), texte: A(d.texte).map(v => ({ s: cut(v.s, 160), police: cut(v.police, 20), couleur: cut(v.couleur, 9), taille: +v.taille || 1, hauteur: +v.hauteur || 0, face: cut(v.face, 20) })), image: /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(d.image || '') ? d.image : '' };
        const k = id(); await env.FICHIERS.put('b/' + k, JSON.stringify(b), { expirationTtl: KEEP }); return say({ id: k });
      }
      return say({ error: 'non' }, 404);
    } catch (e) { console.error(e && e.stack || e); return say({ error: 'problème du serveur' }, 500); }
  }
};
