"""python nouveau/atelier/polices_ja.py <MPLUSRounded1c-Bold.ttf> <MPLUSRounded1c-ExtraBold.ttf> <YujiBoku-Regular.ttf> : ce qu'il faut au japonais, à relancer quand un texte japonais change.
- polices/japonais.woff2 : les kana, et les seuls kanji écrits dans le jeu (M PLUS Rounded 1c, licence OFL ; https://github.com/google/fonts/tree/main/ofl/mplusrounded1c) ;
- polices/pinceau-ja.woff2 : ceux des titres, au pinceau (Yuji Boku, OFL ; https://github.com/google/fonts/tree/main/ofl/yujiboku) ;
- polices/MPlusRounded-enseignes.ttf et YujiBoku-enseignes.ttf : ceux des enseignes en relief, pour l'atelier (onomichi.py)."""
import sys, os, re, glob
from fontTools import subset
from fontTools.ttLib import TTFont
N = os.path.dirname(os.path.abspath(__file__)) + '/../'; SIGNES = re.compile(r'[\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef]'); LETTRES = re.compile(r'[\u3040-\u30ff\u4e00-\u9fff]')
lire = lambda *noms: '\n'.join(open(p, encoding='utf-8').read() for m in noms for p in sorted(glob.glob(N + m)))
def reduire(police, car, sortie, woff=True):
    f = TTFont(police); o = subset.Options(); o.flavor = 'woff2' if woff else None; o.layout_features = ['kern'] if woff else []; o.hinting = False; o.name_IDs = [0, 1, 2, 13, 14]; o.notdef_outline = True
    manque = {c for c in car if ord(c) not in f.getBestCmap()}; assert not manque, (sortie, manque)
    s = subset.Subsetter(o); s.populate(text=''.join(sorted(car))); s.subset(f); f.flavor = o.flavor; f.save(N + 'polices/' + sortie); print(sortie, len(car), 'caractères', os.path.getsize(N + 'polices/' + sortie) // 1024, 'Ko')
gras, extra, pinceau = sys.argv[1:4]; kana = {chr(c) for c in [*range(0x3041, 0x3097), *range(0x30A1, 0x30FD)]}
textes = lire('langues/chapitres/onomichi-*.json', 'histoires/onomichi-*.json', 'langues/ja.json', 'villes/onomichi/ville.json', 'personnages/personnages.json', 'moteur/objets.js', 'moteur/boutique.js', 'moteur/jeu.js') + ''.join(re.findall(r'"ja": *(?:"[^"]*"|\[[^\]]*\]|\{[^}]*\})', lire('langues/boutique.json', 'langues/chapitres/interface.json')))
# les chapitres réservés aux acheteurs ne sont pas dans le dépôt : leurs kanji viennent de PRIVE (voir chapitres.py)
if os.environ.get('PRIVE'): textes += ''.join(open(p, encoding='utf-8').read() for p in glob.glob(os.environ['PRIVE'] + '/nouveau/langues/chapitres/onomichi-*.json') + glob.glob(os.environ['PRIVE'] + '/nouveau/histoires/onomichi-*.json'))
connus = TTFont(gras).getBestCmap(); reduire(gras, kana | {c for c in SIGNES.findall(textes) if ord(c) in connus}, 'japonais.woff2')
reduire(pinceau, {c for c in LETTRES.findall(lire('villes/onomichi/ville.json'))}, 'pinceau-ja.woff2')
enseignes = {*LETTRES.findall(lire('atelier/onomichi.py')), '・'}; reduire(pinceau, enseignes, 'YujiBoku-enseignes.ttf', False); reduire(extra, enseignes, 'MPlusRounded-enseignes.ttf', False)
