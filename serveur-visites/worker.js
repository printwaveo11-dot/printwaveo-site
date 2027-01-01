// PrintWaveo – compteur de visites anonyme (Cloudflare Worker « visites », base D1 « visites »).
// On garde seulement des nombres par jour : table n (j = jour à Paris, k = quoi, v = valeur, n = combien de fois).
// Aucun nom, aucune adresse IP, aucun cookie, aucun numéro de visiteur n'est enregistré.
const SITES = ['https://www.printwaveo.fr', 'https://printwaveo.fr'];
const ROBOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|monitor|facebookexternalhit|python|curl|wget/i;
const ID = /^[a-z0-9-]{2,40}$/;
const REGLES = {
  page: /^[a-z0-9\/-]{1,60}$/, produit: ID, prix: ID, qte: /^[a-z0-9-]{2,40} \d{1,6}$/, panier: ID, fichier: ID,
  paiement: /^ouvert$/, paye: /^oui$/, contact: /^(whatsapp|telephone|email|devis|instagram|avis)$/,
};
const propre = s => String(s).toLowerCase().replace(/\S+@\S+/g, ' ').replace(/[^\p{L}\p{N} '-]/gu, ' ').replace(/\d[\d -]{5,}/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
const jour = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date());
const heure = () => new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', hourCycle: 'h23' }).format(new Date()).replace(/\D/g, '');

export function lire(d, pays) {
  const L = [];
  if (d.d && typeof d.d === 'object') {
    L.push(['visite', 'oui'], ['heure', heure()], ['pays', /^[A-Z]{2}$/.test(pays || '') ? pays : '??'],
      ['appareil', ['telephone', 'tablette', 'ordinateur'].includes(d.d.a) ? d.d.a : 'autre'], ['langue', d.d.l === 'en' ? 'en' : 'fr'],
      ['source', /^[a-z0-9.-]{1,60}$/.test(d.d.s || '') ? d.d.s : 'direct']);
  }
  for (const e of (Array.isArray(d.e) ? d.e : []).slice(0, 25)) {
    if (!Array.isArray(e)) continue;
    const k = String(e[0]), v = k === 'recherche' || k === 'vide' ? propre(e[1]) : String(e[1]);
    if (k === 'recherche' || k === 'vide' ? v.length > 2 : REGLES[k] && REGLES[k].test(v)) L.push([k, v]);
  }
  return L;
}

// une nouvelle valeur n'est plus ajoutée après 400 valeurs différentes dans la même journée
const SQL = `INSERT INTO n (j, k, v, n) SELECT ?1, ?2, ?3, 1 WHERE EXISTS (SELECT 1 FROM n WHERE j = ?1 AND k = ?2 AND v = ?3)
  OR (SELECT COUNT(*) FROM n WHERE j = ?1 AND k = ?2) < 400 ON CONFLICT (j, k, v) DO UPDATE SET n = n + 1`;

export default {
  async fetch(q, env) {
    const o = q.headers.get('origin') || '', ok = SITES.includes(o);
    const H = { vary: 'origin', 'cache-control': 'no-store', ...(ok ? { 'access-control-allow-origin': o } : {}) };
    if (q.method !== 'POST' || new URL(q.url).pathname !== '/v') return new Response(null, { status: 404, headers: H });
    if (!ok) return new Response(null, { status: 403, headers: H });
    if (ROBOT.test(q.headers.get('user-agent') || 'bot')) return new Response(null, { status: 204, headers: H });
    if (+(q.headers.get('content-length') || 0) > 4000) return new Response(null, { status: 413, headers: H });
    const { success } = await env.LIMITE.limit({ key: q.headers.get('cf-connecting-ip') || '?' });
    if (!success) return new Response(null, { status: 429, headers: H });
    const texte = await q.text();
    if (texte.length > 4000) return new Response(null, { status: 413, headers: H });
    let d; try { d = JSON.parse(texte); } catch { return new Response(null, { status: 400, headers: H }); }
    const L = d && typeof d === 'object' ? lire(d, q.cf && q.cf.country) : [];
    if (L.length) {
      try { const s = env.DB.prepare(SQL), j = jour(); await env.DB.batch(L.map(([k, v]) => s.bind(j, k, v))); }
      catch (e) { console.error(JSON.stringify({ message: 'compteur', error: String(e && e.message) })); return new Response(null, { status: 500, headers: H }); }
    }
    return new Response(null, { status: 204, headers: H });
  },
};
