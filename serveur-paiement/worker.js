// PrintWaveo – serveur de paiement (Cloudflare Worker)
// Crée une page de paiement Stripe pour tout le panier, en une seule fois.
// Secret à ajouter dans Cloudflare (jamais dans ce fichier) : STRIPE_SECRET_KEY = clé restreinte Stripe (rk_live_...)
// avec la permission « Checkout Sessions : écriture ».

const ORIGINS = ['https://www.printwaveo.fr', 'https://printwaveo.fr'];
const SITE = 'https://www.printwaveo.fr';
const FREE_FROM = 5000; // livraison offerte dès 50 € (en centimes)
const SHIP_PRICE = 'price_1UqaQmHjdhm33dvgqiAujAAS'; // Livraison Colissimo France 7,90 €

// Les prix sont fixés ici, côté serveur : le client ne peut pas les modifier.
const PRODUCTS = {
  'mug-photo':    { name: 'Mug personnalisé photo', price: 'price_1UqaPrHjdhm33dvguhZJYyaU', amount: 1200 },
  'mug-magique':  { name: 'Mug magique personnalisé', price: 'price_1UqaQAHjdhm33dvgJMBT2hin', amount: 1800 },
  'gourde-inox':  { name: 'Gourde inox personnalisée', price: 'price_1UqaQBHjdhm33dvgCmDfGBdS', amount: 1800 },
  'bloc-plexi':   { name: 'Bloc photo plexi', price: 'price_1UqaQCHjdhm33dvgT5NWwywt', amount: 1440 },
  'puzzle-photo': { name: 'Puzzle photo personnalisé', price: 'price_1UqaQCHjdhm33dvgTVqyVUHg', amount: 1200 },
  'carte-uv':     { name: 'Carte photo UV', price: 'price_1UqaQDHjdhm33dvgnUesrdzO', amount: 500 },
};
const LUM = { 1200: 'price_1UqaQEHjdhm33dvgBd0VKY3M', 1700: 'price_1UqaQKHjdhm33dvg60JUJEka',
              2200: 'price_1UqaQLHjdhm33dvgVoRD7X18', 2700: 'price_1UqaQMHjdhm33dvglyEN6QfT' };
const LUM_OPTS = [{ Rectangle: 0, Coeur: 500, Rond: 500 }, { Chaude: 0, Couleur: 500 }, { Sans: 0, Avec: 500 }];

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
    if (req.method !== 'POST') return json({ error: 'method' }, 405, origin);
    if (!ORIGINS.includes(origin)) return json({ error: 'origin' }, 403, origin);

    let body;
    try { body = await req.json(); } catch { return json({ error: 'json' }, 400, origin); }
    const items = Array.isArray(body.items) ? body.items.slice(0, 20) : [];
    const delivery = body.mode === 'l';
    if (!items.length) return json({ error: 'panier vide' }, 400, origin);

    const p = new URLSearchParams();
    let subtotal = 0, n = 0;
    const detail = [];
    for (const it of items) {
      const qty = Math.max(1, Math.min(99, parseInt(it.qty, 10) || 0));
      let price, amount, label;
      if (it.key === 'carte-lumineuse') {
        const o = String(it.opts || '').split('_');
        if (o.length !== 3 || !o.every((v, i) => v in LUM_OPTS[i])) return json({ error: 'options' }, 400, origin);
        amount = 1200 + o.reduce((s, v, i) => s + LUM_OPTS[i][v], 0);
        price = LUM[amount]; label = 'Carte photo lumineuse (' + o.join(', ') + ')';
      } else {
        const pr = PRODUCTS[it.key];
        if (!pr) return json({ error: 'produit' }, 400, origin);
        price = pr.price; amount = pr.amount; label = pr.name;
      }
      p.append(`line_items[${n}][price]`, price);
      p.append(`line_items[${n}][quantity]`, String(qty));
      n++; subtotal += amount * qty; detail.push(qty + ' x ' + label);
    }
    if (delivery && subtotal < FREE_FROM) {
      p.append(`line_items[${n}][price]`, SHIP_PRICE);
      p.append(`line_items[${n}][quantity]`, '1');
    }
    if (delivery) p.append('shipping_address_collection[allowed_countries][0]', 'FR');

    const d = detail.join(' ; ').slice(0, 490);
    p.append('mode', 'payment');
    p.append('locale', 'fr');
    p.append('success_url', SITE + '/merci.html?commande={CHECKOUT_SESSION_ID}&panier=vide');
    p.append('cancel_url', SITE + '/boutique.html');
    p.append('phone_number_collection[enabled]', 'true');
    p.append('custom_fields[0][key]', 'texte');
    p.append('custom_fields[0][label][type]', 'custom');
    p.append('custom_fields[0][label][custom]', 'Texte ou prénom à imprimer (facultatif)');
    p.append('custom_fields[0][type]', 'text');
    p.append('custom_fields[0][optional]', 'true');
    p.append('custom_text[submit][message]', delivery
      ? 'Livraison Colissimo en France, expédiée sous 3 jours ouvrés après validation de votre aperçu. Après le paiement, envoyez votre photo sur WhatsApp au 07 53 41 39 45.'
      : 'Retrait gratuit en boutique, 6 rue Pache, Paris 11e : prêt en moins de 4 h après validation de votre aperçu. Après le paiement, envoyez votre photo sur WhatsApp au 07 53 41 39 45.');
    p.append('metadata[panier]', d);
    p.append('metadata[remise]', delivery ? 'livraison' : 'retrait');
    p.append('payment_intent_data[description]', 'Panier : ' + d);

    const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + env.STRIPE_SECRET_KEY, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: p,
    });
    const s = await r.json();
    if (!r.ok) return json({ error: (s.error && s.error.message) || 'stripe' }, 502, origin);
    return json({ url: s.url }, 200, origin);
  },
};
