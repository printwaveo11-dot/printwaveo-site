# Construit serveur-paiement/dist.js : le serveur de paiement avec les MÊMES fichiers de prix que le site.
# Relancer (python3 serveur-paiement/build.py) puis redéployer quand catalogue-data.js ou tarif-sync.js changent.
import re,pathlib
R=pathlib.Path(__file__).resolve().parent.parent
cd=(R/'catalogue-data.js').read_text()
ts=(R/'tarif-sync.js').read_text()
cut=ts.index('// boutique et accueil : prix pour 1 pièce')
ts=ts[:cut]+'})();\n'
html=(R/'shop.js').read_text()
a=html.index('function tierIndex');b=html.index('/*FIN*/')
po=html[a:b]
tl=(R/'tarif-logiciel.js').read_text()
k=tl.index('window.PW_TARIF=')
fallback=tl[k+len('window.PW_TARIF='):].strip().rstrip(';')
main=(R/'serveur-paiement/worker.js').read_text()
poids=(R/'poids.js').read_text()+'\n'+(R/'delais.js').read_text()
out=f'''// FICHIER GÉNÉRÉ par build.py – ne pas modifier à la main.
const eur=v=>v.toFixed(2).replace('.',',')+'\\u00a0€';
{po}
const FALLBACK_TARIF=null;
{poids}
function buildCatalogue(T){{
  const window={{PW_TARIF:T}};const console={{warn(){{}},log(){{}}}};
{cd}
{ts}
  return {{P:window.PW_PRODUCTS,C:window.PW_CATS}};
}}
{main}
'''
(R/'serveur-paiement/dist.js').write_text(out)
print('ok',len(out))
