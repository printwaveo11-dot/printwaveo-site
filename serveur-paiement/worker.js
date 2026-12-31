// PrintWaveo – serveur de paiement (Cloudflare Worker « paiement »)
// Le client envoie seulement ce qu'il a choisi (produit, option, taille, quantité).
// Le serveur recalcule le prix avec les tarifs du logiciel, puis crée la page de paiement Stripe :
// le client ne peut pas changer le montant.
// Secret à ajouter dans Cloudflare (jamais dans ce fichier) : STRIPE_SECRET_KEY (clé restreinte rk_live_…)
// Lien « PRIX » : le serveur des prix (service binding vers le worker « prix »).

const ORIGINS = ['https://www.printwaveo.fr', 'https://printwaveo.fr'];
const SITE = 'https://www.printwaveo.fr';
// Livraison : mêmes règles que le site (poids.js). Colissimo selon le poids, coursier Paris / Île-de-France, retrait gratuit.
// Délais : mêmes règles que le site (delais.js).
const BAT = 'https://fichiers.printwaveo.workers.dev/b/';
const NO_TEXT = ['impressions', 'administratif', 'enseignes'];

let cache = null, cacheAt = 0;
async function catalogue(env) {
  if (cache && Date.now() - cacheAt < 60000) return cache;
  let T = null;
  try {
    const r = env.PRIX ? await env.PRIX.fetch('https://prix/tarif-logiciel.js') : null;
    if (r && r.ok) {
      const t = await r.text(), k = t.indexOf('window.PW_TARIF=');
      if (k >= 0) T = JSON.parse(t.slice(k + 16).trim().replace(/;\s*$/, ''));
    }
  } catch (e) {}
  let D = null;
  try { const r = await fetch(SITE + '/serveur-paiement/produits.json', { cf: { cacheTtl: 60 } }); if (r.ok) D = await r.json(); } catch (e) {}
  if (!T || T.v !== 1 || !Array.isArray(T.p) || !T.p.length || !D || !Array.isArray(D.p) || !D.p.length) throw new Error('Les prix ne peuvent pas être lus. Réessayez dans un instant.');
  cache = buildCatalogue(T, D); cacheAt = Date.now();
  return cache;
}

const cut = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);

// Même calcul et même description que la page produit du site
export function lineFor(P, it) {
  const s = it && it.sel;
  if (!s || typeof s.id !== 'string') throw new Error('Un article de votre panier est ancien. Videz le panier et ajoutez-le à nouveau.');
  const p = P.find(x => x.id === s.id);
  if (!p || p.type === 'quote') throw new Error('Un produit de votre panier n\'est plus disponible en ligne.');
  const vs = p.variants || [];
  const v = Math.max(0, parseInt(s.v, 10) || 0), size = Math.max(0, parseInt(s.size, 10) || 0);
  const qty = Math.max(0, Math.min(100000, parseInt(s.qty, 10) || 0));
  if (v >= Math.max(1, vs.length) || (p.axes && (!vs[v] || size >= vs[v].sizes.length)) || !qty) throw new Error('Option invalide.');
  // options : seulement des numéros de choix qui existent ; dimensions et tailles contrôlées
  const x = {}; (p.opt || []).forEach(o => { const k = parseInt(s.x && s.x[o.id], 10) || 0; if (k > 0 && k < o.v.length) x[o.id] = k; });
  const dim = a => Math.max(0, Math.min(1000, Math.round((+a || 0) * 10) / 10));
  const S = { v, size, qty, x }; if (vs[v] && vs[v].m2) { S.w = dim(s.w); S.h = dim(s.h); }
  if (s.dos) S.dos = 1; if (s.inv) S.inv = 1; if (p.tailles && /^[\dSMLX, ]{1,80}$/.test(s.t || '')) S.t = s.t;
  const r = priceOf(p, S);
  if (r.err || r.quote || !(r.total > 0)) throw new Error(r.err || 'Prix indisponible.');
  const parts = [];
  if (vs[v] && vs[v].name && !vs[v].m2) parts.push(vs[v].name);
  if (p.axes) parts.push(vs[v].sizes[size][0]);
  parts.push(...optTxt(p, S));
  parts.push(p.type === 'lot' ? r.lotLabel : qty + ' ' + (p.unitLabel || 'pièce' + (qty > 1 ? 's' : '')));
  const n = Math.max(1, Math.min(99, parseInt(it.qty, 10) || 1));
  const txt = NO_TEXT.includes(p.cat) ? {} : { prenom: cut(it.prenom, 40), msg: cut(it.msg, 300) };
  const g = globalThis.PW_poids(p, S, r.lot || qty);
  const d = globalThis.PW_delai(p, { ...S, qty: p.type === 'lot' ? qty : qty * n }).k;
  return { id: p.id, d, name: p.name, label: parts.join(', '), unit: Math.round(r.total * 100), n, g, ...txt, bat: /^[0-9a-f]{32}$/.test(it.bat || '') ? it.bat : '', lost: !!it.lost };
}

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
}
const json = (data, status, origin) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...cors(origin) } });

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors(origin) });
    if (req.method === 'GET') return json({ ok: true, cle: !!env.STRIPE_SECRET_KEY }, 200, origin);
    if (req.method !== 'POST') return json({ error: 'method' }, 405, origin);
    if (!ORIGINS.includes(origin)) return json({ error: 'origin' }, 403, origin);
    if (!env.STRIPE_SECRET_KEY) return json({ error: 'Le paiement en ligne n\'est pas encore activé.' }, 503, origin);

    let body;
    try { body = await req.json(); } catch { return json({ error: 'json' }, 400, origin); }
    const items = Array.isArray(body.items) ? body.items.slice(0, 30) : [];
    const mode = String(body.mode || 'r');
    const zone = (globalThis.PW_LIVRAISON.zones.find(z => z.id === mode)) || null;
    const delivery = mode === 'l' || mode === 'x' || !!zone;
    if (!items.length) return json({ error: 'Votre panier est vide.' }, 400, origin);

    let lines;
    try { const { P } = await catalogue(env); lines = items.map(it => lineFor(P, it)); }
    catch (e) { return json({ error: e.message }, 400, origin); }

    const p = new URLSearchParams();
    let subtotal = 0;
    lines.forEach((l, i) => {
      const extra = [l.prenom && 'Prénom : ' + l.prenom, l.msg && 'Message : ' + l.msg].filter(Boolean).join(' – ');
      p.append(`line_items[${i}][price_data][currency]`, 'eur');
      p.append(`line_items[${i}][price_data][unit_amount]`, String(l.unit));
      p.append(`line_items[${i}][price_data][product_data][name]`, cut(l.name + ' – ' + l.label, 250));
      if (extra) p.append(`line_items[${i}][price_data][product_data][description]`, cut(extra, 300));
      p.append(`line_items[${i}][quantity]`, String(l.n));
      const art = cut(l.n + ' x ' + l.name + ' (' + l.label + ')' + (extra ? ' – ' + extra : ''), 490), fic = l.bat ? BAT + l.bat : l.lost ? 'fichier non reçu : le demander au client' : '';
      for (const m of ['metadata', 'payment_intent_data[metadata]']) { p.append(`${m}[article_${i + 1}]`, art); if (fic && i < 14) p.append(`${m}[bat_${i + 1}]`, fic); }
      subtotal += l.unit * l.n;
    });
    if (subtotal < 499) return json({ error: 'Le minimum de commande en ligne est de 4,99 €. Ajoutez un article.' }, 400, origin);
    // mêmes règles que le panier du site (poids.js)
    const L = globalThis.PW_LIVRAISON, weight = lines.reduce((s, l) => s + l.g * l.n, 0);
    const port = globalThis.PW_port(mode, lines.map(l => ({ id: l.id, g: l.g, n: l.n, total: l.unit * l.n / 100 })));
    if (port == null) return json({ error: 'Votre colis pèse plus de 5 kg : choisissez le retrait à la boutique ou le coursier.' }, 400, origin);
    const ship = Math.round(port * 100), slow = lines.every(l => globalThis.PW_comprise(l.id));
    const shipName = mode === 'x' ? 'Livraison express 24 h, France' : mode === 'l' ? (slow ? 'Livraison comprise' : 'Livraison Colissimo France') : zone ? 'Coursier – ' + zone.nom : null;
    if (shipName) p.append('shipping_address_collection[allowed_countries][0]', 'FR');
    if (shipName && ship > 0) {
      const i = lines.length;
      p.append(`line_items[${i}][price_data][currency]`, 'eur');
      p.append(`line_items[${i}][price_data][unit_amount]`, String(ship));
      p.append(`line_items[${i}][price_data][product_data][name]`, shipName);
      p.append(`line_items[${i}][quantity]`, '1');
    }
    p.append('metadata[poids_estime]', Math.round(weight) + ' g');
    p.append('mode', 'payment');
    p.append('locale', 'fr');
    p.append('success_url', SITE + '/merci.html?commande={CHECKOUT_SESSION_ID}&panier=vide');
    p.append('cancel_url', SITE + '/#panier');
    p.append('phone_number_collection[enabled]', 'true');
    const fast = lines.every(l => l.d === '24'), jour = fast ? globalThis.PW_jour(globalThis.PW_date('24'), 'fr') : null;
    p.append('custom_text[submit][message]', cut((mode === 'l'
      ? (slow ? 'Livraison comprise dans le prix.' : 'Livraison Colissimo en France, 2 à 3 jours de poste après l’impression.')
      : mode === 'x' ? 'Livraison express : 24 h de poste après l’impression, jours ouvrés.'
      : zone ? 'Coursier (' + zone.nom + ') : nous vérifions votre adresse et vous appelons pour convenir de l’heure.'
      : 'Retrait gratuit à la boutique, 6 rue Pache, Paris 11e.')
      + (jour ? ' Commande prête ' + jour + ' si votre fichier est prêt.' : '')
      + (shipName && !ship && !slow ? ' Livraison offerte.' : '') + (lines.every(l => l.bat) ? ' Nous avons reçu votre fichier et votre BAT validé.' : ' Après le paiement, envoyez votre photo ou fichier sur WhatsApp au 07 53 41 39 45.') + ' En payant, vous acceptez nos CGV : www.printwaveo.fr/cgv.html', 1100));
    p.append('metadata[remise]', shipName || 'retrait en boutique');
    p.append('metadata[delai]', cut(lines.map(l => l.d === '24' ? '24 h' : l.d === '7' ? '1 semaine' : l.d === '5' || l.d === '12' ? l.d + ' jours' : l.d === 'rdv' ? 'rendez-vous' : 'plus de 24 h').join(' ; '), 490));
    p.append('payment_intent_data[description]', cut('Commande site : ' + lines.map(l => l.n + ' x ' + l.name).join(' ; '), 490));

    const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + env.STRIPE_SECRET_KEY, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: p,
    });
    const s = await r.json();
    if (!r.ok) return json({ error: 'stripe', detail: (s.error && s.error.message) || '' }, 502, origin);
    return json({ url: s.url }, 200, origin);
  },
};
