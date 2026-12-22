import OpenEXR, numpy as np
def lire(p):
    f = OpenEXR.File(p); r = {}
    for part in f.parts:
        for n, c in part.channels.items(): r[n] = np.asarray(c.pixels, np.float32)
    return r
def srgb(x): x = np.clip(x, 0, 1); return np.where(x <= .0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - .055)
def neutre(x):
    """courbe « Khronos PBR Neutral », la même que dans le navigateur (NeutralToneMapping)"""
    x = np.maximum(x, 0); m = x.min(-1, keepdims=True); x = x - np.where(m < .08, m - 6.25 * m * m, .04); p = x.max(-1, keepdims=True); d = 1 - .76; q = 1 - d * d / (p + d - .76)
    y = x * q / np.maximum(p, 1e-6); g = 1 - 1 / (.15 * (p - q) + 1); return np.where(p < .76, x, y * (1 - g) + q * g)
