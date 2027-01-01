// PrintWaveo – assistant IA du site (Cloudflare Worker « assistant »).
// moteur.js = le calcul des prix du serveur de paiement : l'assistant lit les prix en direct, comme le panier.
// Ce qu'il sait : savoir.json (consignes.txt + fiches), lu sur le site. Un prix qui n'est pas dans les fiches n'est jamais envoyé au client.
// On garde 30 jours les questions posées, sans e-mail ni numéro, pour améliorer le site (base D1 « visites », table q).
import { catalogue, prix } from './moteur.js';
const SITES = ['https://www.printwaveo.fr', 'https://printwaveo.fr'], SITE = SITES[0];
const MODELE = '@cf/google/gemma-4-26b-a4b-it', MAX_JOUR = 300;
const G = globalThis;
const eur = v => v.toFixed(2).replace('.', ',') + ' €', int = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
const nz = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const VIDES = new Set('je tu il elle on nous vous ils les des une un le la de du et ou a au aux en est ce cette ces mon ma mes votre vos pour par sur avec sans que qui quoi quel quelle quels quelles combien coute prix tarif faire fait faites voudrais veux besoin bonjour salut merci svp possible pouvez peut puis avoir vouloir acheter commander impression imprimer the an is of to for and how much can you do your my with want would like need price cost hello hi please make print have it are does what which when where delai temps jour jours livraison paris personnalise personnaliser'.split(' '));
const FAIBLES = new Set('photo logo texte couleur noir blanc face recto verso carte entreprise personnel image nom prenom a3 a4 a5'.split(' '));
const sg = w => w.length > 3 ? w.replace(/[sx]$/, '') : w;
const jourP = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(d);

/* ---------- ce qu'il sait ---------- */
let SA = null, saAt = 0;
async function savoir() {
  if (SA && Date.now() - saAt < 3e5) return SA;
  try { const r = await fetch(SITE + '/serveur-assistant/savoir.json', { cf: { cacheTtl: 120 } }); if (r.ok) { const j = await r.json(); if (j.v === 1) { SA = j; saAt = Date.now(); } } } catch (e) {}
  if (!SA) throw new Error('savoir'); return SA;
}
const visible = p => !p.avec && p.id !== 'cartes-12j' && p.id !== 'cartes-5j';
// le plus petit prix, comme sur les cartes du site
export function des(p) {
  if (p.type === 'quote') return [p.from, 1];
  const v = p.variants.filter(x => !x.m2), mini = a => { a = a.filter(x => x != null); return [Math.min(...a), new Set(a).size > 1]; };
  if (p.type === 'lot') return [mini(v.flatMap(x => x.prices))[0], 1];
  if (p.type === 'tier') { const r = mini(v.map(x => x.prices[0])); return [r[0], r[1] || p.tiers[0][0] > 1]; }
  if (p.type === 'page') return mini(v.map(x => x.next));
  return p.axes ? [mini(v.flatMap(x => x.sizes.map(s => s[1])))[0], 1] : mini(v.map(x => x.price));
}
const court = p => { const [v, d] = des(p); return (d ? 'dès ' : '') + eur(v); };

/* ---------- trouver les produits dont parle le client ---------- */
export function chercher(P, S, textes) {
  const a = (h, y) => y.length > 3 ? h.includes(' ' + y) : h.includes(' ' + y + ' ') || h.includes(' ' + y + 's ');
  const pts = new Map(), C = P.map(p => { const k = S.p[p.id] || {}; return [p, ' ' + nz(p.name) + ' ', ' ' + nz(k.e || '') + ' ', ' ' + nz([p.desc, k.r, ...(p.variants || []).map(v => v.name)].join(' ')) + ' ']; });
  textes.forEach((t, i) => {
    const w = new Set(); for (const x of nz(t).split(' ')) { if (VIDES.has(x) || x.length < 3 || /^\d+$/.test(x)) continue; const y = sg(x); w.add(y); const s = S.syn[y] || S.syn[x]; if (s) nz(s).split(' ').forEach(z => z.length > 2 && w.add(z)); }
    for (const [p, n, e, r] of C) { let s = 0; for (const y of w) s += (a(n, y) ? 4 : a(e, y) ? 3 : y.length > 3 && r.includes(' ' + y) ? 1 : 0) * (FAIBLES.has(y) ? .25 : 1); if (s) pts.set(p, (pts.get(p) || 0) + (s - (p.cat.startsWith('packs') ? 1 : 0) + (n.trim().split(' ').length < 4 ? .5 : 0)) / (1 + i)); }
  });
  const L = [...pts].sort((a, b) => b[1] - a[1]), m = L.length ? L[0][1] : 0;
  return Object.assign(L.filter(x => x[1] >= m * .45 && x[1] > .4).slice(0, 5).map(x => x[0]), { fort: m >= 2 });
}
const nomme = (p, S, w) => { const h = ' ' + nz(p.name + ' ' + ((S.p[p.id] || {}).e || '')) + ' '; return (w || []).some(x => x.length > 2 && !VIDES.has(x) && (h.includes(' ' + sg(x)) || (S.syn[sg(x)] && h.includes(' ' + nz(S.syn[sg(x)]).split(' ')[0])))); };
export function nombres(t) { // quantités et dimensions écrites par le client
  const dim = []; t = t.replace(/\b\d{1,2}(?:er)?\s+(?:janv|f[ée]vr|mars|avril|mai\b|juin|juil|ao[uû]t|sept|octo|nove|d[ée]ce)[a-zé]*/gi, ' ').replace(/\b(iphone|galaxy|samsung|pixel|redmi|xiaomi|rue|macbook)\s*[a-z]{0,2}\d{1,4}\b|\b20[2-3]\d\b(?!\s*(?:ex|pi|car|fly|sti))/gi, ' ').replace(/(\d{2,3})\s*(?:cm)?\s*[x×*]\s*(\d{2,3})\s*(mm)?/gi, (_, a, b, mm) => { dim.push(mm ? [a / 10, b / 10] : [+a, +b]); return ' '; });
  const q = [...t.replace(/(?<![A-Za-z\d])(\d{1,3})[ \u00a0.](?=\d{3}\b)/g, '$1').matchAll(/(?<![\d,.A-Za-z])(\d{1,6})(?![\d,.]*\s*(?:€|eur|h\b|cm|mm|g\b|ml|cl|%|jours?|days?|faces?|côtés?|sides?|ans?\b|%))(?!\d)/gi)].map(m => +m[1]).filter(n => n > 0 && n <= 1e5);
  const suite = {}; q.forEach(n => { const i = t.replace(/(?<![A-Za-z\d])(\d{1,3})[ \u00a0.](?=\d{3}\b)/g, '$1').split(new RegExp('(?<!\\d)' + n + '(?!\\d)'))[1] || ''; suite[n] = nz(i).split(' ').slice(0, 3); });
  return { q: [...new Set(q)].slice(0, 3), dim: dim.slice(0, 2), suite };
}

/* ---------- la fiche d'un produit, avec les vrais prix ---------- */
// livraison à domicile de ce produit seul, calculée comme dans le panier
const port = (p, s, r) => { try { const x = G.PW_port('l', [{ id: p.id, total: r.total, g: G.PW_poids(p, s, r.lot || s.qty), n: 1 }]), v = typeof x === 'number' ? x : x && x.port; return v > 0 ? eur(v) : v === 0 ? 'gratuite' : ''; } catch (e) { return ''; } };
const delai = (p, s) => { const d = G.PW_delai(p, s).k; return d === '24' ? 'prêt ' + G.PW_jour(G.PW_date('24'), 'fr') : d === '7' ? '1 semaine' : d === 'rdv' ? 'sur rendez-vous' : d === '12' ? '12 jours' : 'plus de 24 h, date donnée après la commande'; };
export function fiche(p, P, S, N, large) {
  const k = S.p[p.id] || {}, L = [`[[${p.id}]] ${p.name}. ${p.desc || ''}${k.d ? ' Dimensions : ' + k.d + '.' : ''}${k.m ? ' Matière : ' + k.m + '.' : ''}`];
  if (p.type === 'quote') L.push(`Prix : à partir de ${eur(p.from)}, sur devis gratuit.`);
  else {
    const vs = p.variants, u = p.unitLabel || 'pièce', V = vs.map((v, i) => i).filter(i => !vs[i].m2), lim = large ? 12 : 5, nom = i => vs[i].name ? vs[i].name + ' : ' : '';
    if (p.type === 'tier') V.slice(0, lim).forEach(i => L.push(nom(i) + p.tiers.map((t, j) => vs[i].prices[j] == null ? '' : `${t[1]} = ${eur(vs[i].prices[j])}`).filter(Boolean).join(' ; ') + ` (prix par ${u.replace(/s$/, '')}, selon la quantité)`));
    else if (p.type === 'lot') V.slice(0, lim).forEach(i => L.push(nom(i) + p.lots.map((t, j) => vs[i].prices[j] == null ? '' : `${int(t[0])} = ${eur(vs[i].prices[j])}`).filter(Boolean).join(' ; ') + ' (prix du lot)'));
    else if (p.type === 'page') V.forEach(i => L.push(nom(i) + `1re page ${eur(vs[i].first)}, pages suivantes ${vs[i].tiers ? vs[i].tiers.map(t => (t[0] > 1 ? 'dès ' + t[0] + ' pages ' : '') + eur(t[1])).join(', ') : eur(vs[i].next)}`));
    else if (p.axes) V.slice(0, lim).forEach(i => L.push(nom(i) + vs[i].sizes.map(s => `${s[0]} = ${eur(s[1])}`).join(' ; ')));
    else V.slice(0, lim).forEach(i => L.push(nom(i) + eur(vs[i].price) + (/^\d/.test(vs[i].name) || /le lot/i.test(p.desc || '') ? ' le lot' : ' la pièce')));
    const enLot = p.type === 'unit' && vs.some(v => /^\d/.test(v.name));
    // le total exact pour ce que le client a écrit
    const tot = (s) => { const r = prix(p, s); return r.err || r.quote || !(r.total > 0) ? null : r; };
    const dessous = (i, j, q) => { const l = p.type === 'lot' && p.lots.map(x => x[0]).filter((x, k) => x < q && vs[i].prices[k] != null).pop(); return l ? tot({ v: i, size: j, qty: l, x: {} }) : null; };
    for (const q of enLot ? [] : N.q) {
      const a = (p.axes ? V.flatMap(i => vs[i].sizes.map((z, j) => [i, j, z[0]])) : V.map(i => [i, 0, ''])).slice(0, large ? 12 : 4).map(([i, j, z]) => { const r = tot({ v: i, size: j, qty: q, x: {} }); return r && `${[vs[i].name, z].filter(Boolean).join(' ') || 'total'} = ${eur(r.total)}${r.lot && r.lot !== q ? ` le lot de ${int(r.lot)}${(b => b ? `, ou ${eur(b.total)} le lot de ${int(b.lot)}` : '')(dessous(i, j, q))}` : ''}`; }).filter(Boolean);
      if (a.length) L.push(`TOTAL pour ${int(q)} : ${a.join(' ; ')}. Délai : ${delai(p, { v: 0, qty: q, x: {} })}.`); else if (p.type === 'lot') L.push(`Pour ${int(q)} : sur devis.`);
    }
    vs.forEach((v, i) => { if (!v.m2) return; const q = N.q[0] || 1; (N.dim.length ? N.dim : [[50, 70], [60, 80], [80, 120]]).forEach(([w, h]) => { const r = tot({ v: i, qty: q, w, h, x: {} }); L.push(`${v.name} ${w} x ${h} cm, ${q} ex. : ${r ? eur(r.total) : 'sur devis'}`); }); });
    (p.opt || []).forEach(o => { const q = N.q[0] || (p.type === 'lot' ? p.lots[0][0] : 1), on = o.on ? o.on[0] : 0, z = { v: on, size: 0, qty: q, x: {} }, b = tot(z);
      L.push(`${o.n[0]} : ` + o.v.map((c, j) => { const r = j && b && c[2] != null ? tot({ ...z, x: { [o.id]: j } }) : null, d = r ? r.total - b.total : 0; return c[0] + (d > .004 ? ` (+ ${eur(d)} pour ${int(q)})` : ''); }).join(', ')); });
    { const q = N.q[0] || (p.type === 'lot' ? p.lots[0][0] : 1), s = { v: V[0] || 0, size: 0, qty: q, x: {}, ...(vs[0].m2 ? { w: 50, h: 70 } : {}) }, r = tot(s), x = r && !/impressions|administratif|enseignes/.test(p.cat) && port(p, s, r); if (x) L.push(`Livraison à domicile pour ${int(r.lot || q)} : ${x} (retrait au magasin gratuit).`); }
    if (!N.q.length) L.push('Délai : ' + delai(p, { v: 0, qty: p.type === 'lot' ? p.lots[0][0] : 1, x: {} }) + '.');
  }
  P.filter(x => x.avec === p.id && x.variants).forEach(x => x.variants.slice(0, 2).forEach(v => { if (v.prices && x.lots) L.push(`${x.name} ${v.name} : ` + x.lots.map((t, j) => v.prices[j] == null ? '' : `${int(t[0])} = ${eur(v.prices[j])}`).filter(Boolean).join(' ; ') + ' (livraison comprise)'); }));
  if (p.was) L.push(`Acheté séparément : ${eur(p.was)}.`); if (p.note) L.push(p.note);
  return L.join('\n');
}

/* ---------- la réponse ---------- */
const montants = t => [...String(t).replace(/(\d)[\u00a0\u202f ](?=\d{3}(?!\d))/g, '$1').matchAll(/(\d+(?:[.,]\d{1,3})?)\s*(?:€|euros?\b|eur\b)|€\s*(\d+(?:[.,]\d{1,3})?)/gi)].map(m => Math.round(parseFloat((m[1] || m[2]).replace(',', '.')) * 1000));
const sait = t => new Set(montants(t));
export function verifier(rep, ctx) { // un prix ou un numéro que nous n'avons pas donné = réponse refusée
  const ok = sait(ctx), mauvais = montants(rep).filter(x => !ok.has(x));
  const tel = [...rep.matchAll(/(?:\+33|0)[\s.]?[1-9](?:[\s.]?\d{2}){4}/g)].map(m => m[0].replace(/\D/g, '').replace(/^33/, '0')).filter(x => x !== '0753413945');
  return { ok: !mauvais.length && !tel.length, mauvais: mauvais.map(x => x / 1000) };
}
const texteDe = r => r && (typeof r.response === 'string' ? r.response : r.choices && r.choices[0] && r.choices[0].message && r.choices[0].message.content) || '';
const AU = { fr: 'Je préfère ne pas donner un prix que je ne peux pas vérifier. Choisissez la taille et la quantité sur la page du produit : le prix exact s’affiche tout de suite. Vous pouvez aussi nous écrire sur WhatsApp.', en: 'I prefer not to give a price that I cannot check. Choose the size and the quantity on the product page: the exact price is shown straight away. You can also write to us on WhatsApp.' };
const langue = t => /[\u0b80-\u0bff]/.test(t) ? 'ta' : /\b(the|you|how|much|price|want|need|hello|can|do|is|are|what|please)\b/i.test(t) && !/\b(le|la|les|des|je|vous|est|pour|combien|bonjour|une|quel|quelle)\b/i.test(t) ? 'en' : 'fr';

export async function repondre(env, M, modele = MODELE, page = '') {
  const [{ P: tous }, S] = await Promise.all([catalogue(env), savoir()]), P = tous.filter(visible);
  const moi = M.filter(m => m.role === 'user').map(m => m.content), dernier = moi[moi.length - 1];
  let T = chercher(P, S, moi.slice(-3).reverse());
  // autre langue ou mots inconnus : l'IA choisit d'abord les produits dans la liste
  if (!T.fort && (nombres(dernier).q.length || /[^\u0000-\u024f\u2000-\u20ff]/.test(dernier))) try {
    const c = texteDe(await env.AI.run(modele, { messages: [{ role: 'system', content: 'Voici les produits d’une imprimerie : code (nom).\n' + P.map(p => `${p.id} (${p.name})`).join(' ; ') + '\nLe client écrit dans n’importe quelle langue. Réponds seulement avec les codes des 1 à 3 produits dont il parle, séparés par des virgules, ou « aucun ».' }, { role: 'user', content: dernier }], max_tokens: 40, temperature: 0, chat_template_kwargs: { enable_thinking: false } }));
    const l = c.toLowerCase().split(/[^a-z0-9-]+/), x = P.filter(p => l.includes(p.id)).slice(0, 3); if (x.length) T = x;
  } catch (e) {}
  const ici = page && P.find(p => p.id === page); if (ici && !T.includes(ici)) T = T.length ? [...T.slice(0, 4), ici] : [ici];
  let N = nombres(dernier); if (!N.q.length && !N.dim.length && moi.length > 1) N = nombres(moi[moi.length - 2]);
  const h = G.PW_heure(), now = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date());
  const cats = new Map(); P.forEach(p => { const c = (S.p[p.id] || {}).r || p.cat; if (!cats.has(c)) cats.set(c, []); cats.get(c).push(`${p.id} (${p.name}, ${court(p)})`); });
  const fixe = S.consignes + '\n\nLISTE de tous les produits : code (nom, plus petit prix TTC)\n' + [...cats].map(([c, l]) => '- ' + c + ' : ' + l.join(' ; ')).join('\n');
  const vif = `MAINTENANT : ${now}. Le magasin est ${h.j.getUTCDay() && h.h >= 9 && h.h < 20 ? 'ouvert à cette heure-ci (sauf jour férié)' : 'fermé à cette heure-ci'}. Une commande de ce qui se fait en 24 h, passée maintenant avec un fichier prêt, est prête ${G.PW_jour(G.PW_date('24'), 'fr')}.${ici ? ` Le client regarde la page ${ici.name}.` : ''}\n\nFICHES des produits dont le client parle :\n` + (T.length ? T.map((p, i) => fiche(p, tous, S, { ...N, q: N.q.filter(x => nomme(p, S, N.suite[x]) || !T.some(y => nomme(y, S, N.suite[x]))) }, i === 0)).join('\n\n') : 'aucune fiche trouvée : donne seulement les prix « dès » de la LISTE, ou demande au client ce qu’il cherche.');
  const ctx = fixe + '\n' + vif, msgs = [{ role: 'system', content: fixe + '\n\n' + vif }, ...M.slice(-8)];
  const appel = x => env.AI.run(modele, { messages: x, max_tokens: 420, temperature: .2, ...(/gemma-4|glm|qwen3/.test(modele) ? { chat_template_kwargs: { enable_thinking: false } } : {}) });
  let brut = texteDe(await appel(msgs)), v = verifier(brut, ctx), essais = 1;
  if (!brut.trim() || !v.ok) { essais = 2; brut = texteDe(await appel([...msgs, { role: 'assistant', content: brut || '…' }, { role: 'user', content: `(Contrôle automatique, pas le client : ${v.mauvais.length ? 'ces montants ne sont pas dans les fiches : ' + v.mauvais.join(', ') : 'réponse vide ou numéro inconnu'}. Réécris ta réponse au client sans eux, avec seulement des prix recopiés des fiches, sans parler de ce contrôle.)` }])); v = verifier(brut, ctx); }
  let refuse = false; if (!brut.trim() || !v.ok) { refuse = true; brut = AU[langue(dernier)] || AU.fr; if (T[0]) brut += ` [[${T[0].id}]]`; }
  const souci = /cass[ée]|rembours|retard|abîm|pas (?:encore )?(?:arriv|re[cç]u)|r[ée]clam|d[ée]fectueu|broken|refund|damaged|not arrived/i.test(dernier), dit = ' ' + nz(brut.replace(/\[\[[^\]]*\]\]/g, ' ')) + ' ', parle = p => T.includes(p) || nz(p.name).split(' ').some(w => w.length > 3 && !VIDES.has(w) && dit.includes(' ' + sg(w)));
  const ids = []; let t = brut.replace(/<think>[\s\S]*?<\/think>/g, '').replace(/\[\[\s*([a-z0-9-]+)\s*\]\]/g, (_, i) => { const p = P.find(x => x.id === i); if (p && !souci && !ids.includes(i) && parle(p)) ids.push(i); return ''; });
  t = t.replace(/^#+\s*/gm, '').replace(/\[([^\]]+)\]\((?!https:\/\/www\.printwaveo\.fr)[^)]*\)/g, '$1').replace(/[ \t]+([.,])/g, '$1').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  return { texte: t.slice(0, 1500), produits: ids.slice(0, 3).map(i => { const p = P.find(x => x.id === i), [x, d] = des(p); return { id: i, nom: p.name, en: (S.p[i] || {}).e, prix: eur(x), des: !!d, img: p.img }; }), essais, refuse, T: T.map(p => p.id), N, taille: ctx.length };
}

/* ---------- le serveur ---------- */
const propre = s => String(s).replace(/\S+@\S+/g, '(e-mail)').replace(/(?:\+|\b)\d[\d .-]{7,}\d/g, '(numéro)').replace(/\s+/g, ' ').trim().slice(0, 300);
export function lireMessages(b) {
  if (!b || !Array.isArray(b.messages) || !b.messages.length || b.messages.length > 40) return null;
  const M = b.messages.slice(-8).map(m => ({ role: m && m.role === 'assistant' ? 'assistant' : 'user', content: String(m && m.content || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').slice(0, m && m.role === 'assistant' ? 900 : 600).trim() })).filter(m => m.content);
  while (M.length && M[0].role === 'assistant') M.shift();
  return M.length && M[M.length - 1].role === 'user' ? M : null;
}
export default {
  async fetch(q, env, ctx) {
    const o = q.headers.get('origin') || '', ok = SITES.includes(o);
    const H = { vary: 'origin', 'cache-control': 'no-store', 'content-type': 'application/json; charset=utf-8', ...(ok ? { 'access-control-allow-origin': o, 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST' } : {}) };
    const dit = (x, s = 200) => new Response(JSON.stringify(x), { status: s, headers: H });
    if (q.method === 'OPTIONS') return new Response(null, { status: ok ? 204 : 403, headers: H });
    if (q.method !== 'POST' || new URL(q.url).pathname !== '/v') return dit({ erreur: 'adresse' }, 404);
    if (!ok) return dit({ erreur: 'origine' }, 403);
    if (!(await env.LIMITE.limit({ key: q.headers.get('cf-connecting-ip') || '?' })).success) return dit({ erreur: 'trop' }, 429);
    const brut = await q.text(); if (brut.length > 12000) return dit({ erreur: 'long' }, 413);
    let b; try { b = JSON.parse(brut); } catch (e) { return dit({ erreur: 'illisible' }, 400); }
    const M = lireMessages(b); if (!M) return dit({ erreur: 'vide' }, 400);
    const j = jourP(), dernier = M[M.length - 1].content;
    try {
      const n = await env.DB.prepare("SELECT COUNT(*) c FROM q WHERE j = ?1").bind(j).first(); if (n && n.c >= MAX_JOUR) return dit({ erreur: 'plein' }, 503);
      const r = await repondre(env, M, MODELE, /^[a-z0-9-]{2,40}$/.test(b.page || '') ? b.page : '');
      ctx.waitUntil(env.DB.batch([
        env.DB.prepare('INSERT INTO q (j, h, q, r, p, f) VALUES (?1, ?2, ?3, ?4, ?5, ?6)').bind(j, new Date().toISOString().slice(11, 16), propre(dernier), propre(r.texte), r.produits.map(x => x.id).join(' '), r.refuse ? 1 : 0),
        env.DB.prepare("DELETE FROM q WHERE j < ?1").bind(jourP(new Date(Date.now() - 30 * 864e5))),
        env.DB.prepare("INSERT INTO n (j, k, v, n) VALUES (?1, 'assistant', ?2, 1) ON CONFLICT (j, k, v) DO UPDATE SET n = n + 1").bind(j, M.length === 1 ? 'nouvelle conversation' : 'suite')]).catch(e => console.error(JSON.stringify({ message: 'journal', error: String(e && e.message) }))));
      return dit({ texte: r.texte, produits: r.produits });
    } catch (e) { console.error(JSON.stringify({ message: 'assistant', error: String(e && e.message).slice(0, 300) })); return dit({ erreur: 'panne' }, 503); }
  },
};
