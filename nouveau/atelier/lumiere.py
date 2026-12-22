"""python lumiere.py <dossier de rendu.py> <ville> <jour|soir> : range la lumière du sol, qui éclaire les habitants, dans villes/<ville>/."""
import sys, os, json, numpy as np
from scipy.ndimage import gaussian_filter as G; from PIL import Image
src, ville, h = sys.argv[1:4]; V = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'villes', ville); l = np.load(f'{src}/{ville}-{h}-lumiere.npy')[::-1]; l = np.maximum(np.stack([G(l[..., i], .8) for i in range(3)], -1), 0); k = float(np.percentile(l, 99.5))
Image.fromarray((np.clip(l / k, 0, 1) ** .5 * 255).astype(np.uint8)).save(f'{V}/{h}-lumiere.png'); p = V + '/decor.json'; d = json.load(open(p)); d['lumiere'][h] = round(k, 4); json.dump(d, open(p, 'w'), ensure_ascii=False)
