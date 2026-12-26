"""python nouveau/atelier/polices.py <NotoSansSC[wght].ttf> <MaShanZheng-Regular.ttf> : ce qu'il faut au chinois, à relancer quand un texte chinois change.
- polices/chinois.woff2 : les seuls caractères écrits dans le jeu, en gras (Noto Sans SC, licence OFL ; https://github.com/google/fonts/tree/main/ofl/notosanssc) ;
- polices/pinceau.woff2 : ceux des titres, au pinceau (Ma Shan Zheng, OFL) ; polices/MaShanZheng-enseignes.ttf : ceux des enseignes en relief, pour l'atelier ;
- polices/pinyin.woff2 : les sept voyelles du pinyin qui manquent à Figtree (ǐ, ǒ, ǔ, ǖ, ǘ, ǚ, ǜ), composées avec ses propres lettres et ses accents ;
- langues/syllabes-zh.json : la syllabe sans ton des caractères courants, pour le micro (moteur/comprendre.js)."""
import sys, os, re, json, glob, copy
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from pypinyin import pinyin, Style
N = os.path.dirname(os.path.abspath(__file__)) + '/../'; HAN = re.compile(r'[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]')
def reduire(f, car, sortie, woff=True):
    o = subset.Options(); o.flavor = 'woff2' if woff else None; o.layout_features = ['kern', 'palt'] if woff else []; o.hinting = False; o.name_IDs = [0, 1, 2, 13, 14]; o.notdef_outline = True
    s = subset.Subsetter(o); s.populate(text=''.join(sorted(car))); s.subset(f); f.flavor = o.flavor; f.save(sortie); manque = {c for c in car if ord(c) not in f.getBestCmap()}; assert not manque, (sortie, manque); print(os.path.basename(sortie), len(car), 'caractères', os.path.getsize(sortie) // 1024, 'Ko')
textes = [open(p, encoding='utf-8').read() for p in glob.glob(N + 'langues/**/*.json', recursive=True) + glob.glob(N + 'histoires/suzhou-*.json') + glob.glob(N + 'moteur/*.js') + [N + 'villes/suzhou/ville.json'] if 'syllabes' not in p and 'onomichi' not in p]
car = {c for t in textes for c in HAN.findall(t)}; f = TTFont(sys.argv[1]); reduire(instancer.instantiateVariableFont(f, {'wght': 720}), car, N + 'polices/chinois.woff2')
titres = {c for c in HAN.findall(open(N + 'villes/suzhou/ville.json', encoding='utf-8').read() + ''.join(re.findall(r'"titre":.*', '\n'.join(textes))))}; reduire(TTFont(sys.argv[2]), titres, N + 'polices/pinceau.woff2')
enseignes = {c for c in HAN.findall(open(N + 'atelier/suzhou.py', encoding='utf-8').read()) if c >= '\u4e00'}; reduire(TTFont(sys.argv[2]), enseignes, N + 'polices/MaShanZheng-enseignes.ttf', False)
def pinyin_figtree():
    f = TTFont(N + 'polices/Figtree.ttf'); g, gv, cm = f['glyf'], f['gvar'].variations, f.getBestCmap(); L = lambda c: cm[ord(c)]; plan = {}
    def compose(neuf, place, modele, accent, haut=0):   # « place » : un caractère accentué dont on reprend la case ; « modele » : celui dont on copie l'accent et ses réglages de graisse
        a, m, n = L(place), g[L(modele)], None; q = copy.deepcopy(m); c = q.components[-1]
        if haut: n = copy.deepcopy(c); n.glyphName = accent; n.y += haut; n.x = {'uni030C': 125, 'uni0304': 127, 'acutecomb': -12, 'gravecomb': 28}[accent]; q.components.append(n)
        else: c.glyphName = accent; c.x += 11
        v = copy.deepcopy(var[modele]); [t.coordinates.insert(2, t.coordinates[1]) for t in v] if haut else None; g.glyphs[a] = q; gv[a] = v; f['hmtx'][a] = f['hmtx'][L(modele)]; q.recalcBounds(g); plan[ord(neuf)] = a
    var = {c: copy.deepcopy(gv[L(c)]) for c in 'îôûü'}
    for neuf, place, modele, accent, haut in (('ǖ', 'ū', 'ü', 'uni0304', 165), ('ǘ', 'ů', 'ü', 'acutecomb', 165), ('ǚ', 'ű', 'ü', 'uni030C', 165), ('ǜ', 'ų', 'ü', 'gravecomb', 165), ('ǐ', 'î', 'î', 'uni030C', 0), ('ǒ', 'ô', 'ô', 'uni030C', 0), ('ǔ', 'û', 'û', 'uni030C', 0)): compose(neuf, place, modele, accent, haut)
    for t in f['cmap'].tables: t.cmap.update(plan)
    reduire(f, {chr(k) for k in plan}, N + 'polices/pinyin.woff2')
pinyin_figtree()
# les 6 763 caractères du chinois simplifié courant (GB 2312), et les formes traditionnelles que le micro écrit parfois
courants = [bytes([a, b]).decode('gb2312', 'ignore') for a in range(0xB0, 0xF8) for b in range(0xA1, 0xFF)]; big5 = [bytes([a, b]).decode('big5', 'ignore') for a in range(0xA4, 0xC7) for b in [*range(0x40, 0x7F), *range(0xA1, 0xFF)]]; T = {}
for c in dict.fromkeys(c for c in courants + big5 if len(c) == 1 and '\u4e00' <= c <= '\u9fff'): s = pinyin(c, style=Style.NORMAL)[0][0].replace('ü', 'v'); T.setdefault(re.sub('^(l|n)v$', r'\1u', s), []).append(c)
with open(N + 'langues/syllabes-zh.json', 'w', encoding='utf-8') as s: s.write('{' + ',\n'.join(f'"{k}":"{"".join(v)}"' for k, v in sorted(T.items())) + '}\n')
print('syllabes', len(T), sum(map(len, T.values())), 'caractères')
