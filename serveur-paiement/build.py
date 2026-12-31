# Construit le serveur de paiement avec les MÊMES règles de prix que le site.
# - produits.json : la liste des produits et des options, lue par le serveur sur le site (rien à réinstaller quand elle change) ;
# - dist.js : le programme à installer dans Cloudflare. À refaire et réinstaller seulement si tarif-sync.js, poids.js, delais.js,
#   worker.js ou le calcul des prix de shop.js changent.
import json,pathlib,subprocess
R=pathlib.Path(__file__).resolve().parent.parent
js="const w={};new Function('window',require('fs').readFileSync(process.argv[1],'utf8'))(w);console.log(JSON.stringify({p:w.PW_PRODUCTS,c:w.PW_CATS}))"
(R/'serveur-paiement/produits.json').write_text(subprocess.check_output(['node','-e',js,str(R/'catalogue-data.js')],text=True))
ts=(R/'tarif-sync.js').read_text();ts=ts[:ts.index('// boutique et accueil : prix pour 1 pièce')]+'})();\n'
shop=(R/'shop.js').read_text();po=shop[shop.index('function tierIndex'):shop.index('/*FIN*/')]
main=(R/'serveur-paiement/worker.js').read_text();poids=(R/'poids.js').read_text()+'\n'+(R/'delais.js').read_text()
out=f'''// FICHIER GÉNÉRÉ par build.py – ne pas modifier à la main.
const eur=v=>v.toFixed(2).replace('.',',')+'\\u00a0€';
{po}
{poids}
function buildCatalogue(T,D){{
  const window={{PW_TARIF:T,PW_PRODUCTS:D.p,PW_CATS:D.c}};const console={{warn(){{}},log(){{}}}};
{ts}
  return {{P:window.PW_PRODUCTS,C:window.PW_CATS}};
}}
{main}
'''
(R/'serveur-paiement/dist.js').write_text(out);print('ok',len(out))
