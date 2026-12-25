"""python cuire.py <ville> <dossier> [échantillons] : construit la ville et cuit sa lumière dans les sommets, pour un décor en vraie 3D.
Le soleil direct du jour n'est pas cuit : le jeu le calcule avec une ombre dessinée une seule fois. Le soir est cuit en entier.
Un module d'intérieur donne aussi CLARTE (lumière douce ajoutée le jour, pour une pièce sous un plafond), VUES (places de la caméra) et FEUILLE (lumière reçue par ce qui bouge) ; un module d'objets donne OBJETS et CASES (voir grenier.py, meubles.py).
Fichiers : <ville>.bin (sommets puis triangles) et <ville>-3d.json (tranches, échelles, matières)."""
import sys, json, time, importlib
from scipy.spatial import cKDTree
import kit; from kit import *
ville, OUT = sys.argv[1], sys.argv[2]; SPP = int(sys.argv[3]) if len(sys.argv) > 3 else 64; os.makedirs(OUT, exist_ok=True); t0 = time.time(); dit = lambda *a: print(*a, round(time.time() - t0), 's', flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
FORCE = dict(jour=dict(vitre_allumee=.22, lueur=.9, interieur=.55), soir=dict(vitre_allumee=3.2, lueur=9, interieur=3.0)); kit.ECLAT.update(FORCE['jour'])
mod = importlib.import_module(ville); B = Chantier(); mod.construire(B); B.finir(); I = mod.INFOS; J = I['jour']; bpy.context.view_layer.update()
MATIERES = ['mat', 'crepi', 'pierre', 'pave', 'bois', 'peinture', 'metal', 'ardoise', 'zinc', 'tissu', 'feuille', 'terre', 'roche', 'vitre', 'vitre_allumee', 'lueur', 'interieur', 'objet']
objs = [o for o in sc.objects if o.type == 'MESH']
for o in objs:
    if o.name.split('.')[0] in MATS and o.data.materials[0].name == o.data.name.split('.')[0]: continue
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.triangulate(bm, faces=bm.faces[:])   # objets importés : plus de sommets pour porter leur image en couleurs
    if len(bm.faces) < 9000: bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=1, use_grid_fill=True)
    bm.to_mesh(o.data); bm.free(); o['objet'] = 1
for m in MATS.values():   # un métal n'a pas de lumière diffuse à cuire
    b = m.node_tree.nodes.get('Principled BSDF')
    if b: b.inputs['Metallic'].default_value = 0
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; lampes = []
def soleil(az, el, f, c, ang):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = f; l.color = lin(c); l.angle = math.radians(ang); o = bpy.data.objects.new('s', l); sc.collection.objects.link(o); a, e = math.radians(az), math.radians(el)
    o.rotation_euler = Vector((math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e))).to_track_quat('Z', 'Y').to_euler(); lampes.append(o)
def lampes_(liste):
    for p, e, c, r in liste: l = bpy.data.lights.new('l', 'POINT'); l.energy = e; l.color = c; l.shadow_soft_size = r; o = bpy.data.objects.new('l', l); o.location = p; sc.collection.objects.link(o); lampes.append(o)
def eclairage(h, sol=True):
    while lampes: bpy.data.objects.remove(lampes.pop())
    for n, v in FORCE[h].items():
        if n in MATS: MATS[n].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = v
    bg.inputs[0].default_value = (*(lin('#4a62a8') if h == 'soir' else lin(J['amb'])), 1); bg.inputs[1].default_value = 1.15 if h == 'soir' else .95
    if h == 'jour':
        if sol: soleil(J['az'], J['el'], J['force'], J['sol'], 1.2)
        lampes_(getattr(mod, 'CLARTE', []))
    else:
        soleil(J['az'] - 20, 16, 1.5, '#ff9a6a', 10)
        lampes_([(p, e * 2.4, c, max(r, .15)) for p, e, c, r in B.lampes])
sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = SPP; c.use_adaptive_sampling = False; c.max_bounces = 4; c.diffuse_bounces = 3; c.use_denoising = False; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 3; c.sample_clamp_direct = 12
for o in objs: a = o.data.color_attributes.new('gi', 'FLOAT_COLOR', 'CORNER'); o.data.color_attributes.active_color = a; o.select_set(True)
bpy.context.view_layer.objects.active = objs[0]
def cuire(filtre):
    bpy.ops.object.bake(type='DIFFUSE', pass_filter=filtre, target='VERTEX_COLORS'); r = []
    for o in objs: a = o.data.color_attributes['gi'].data; x = np.empty(len(a) * 4, np.float32); a.foreach_get('color', x); r.append(np.maximum(np.nan_to_num(x.reshape(-1, 4)[:, :3]), 0))
    dit('cuisson', filtre); return r
dit('construit', sum(len(o.data.polygons) for o in objs), 'faces', sum(len(o.data.loops) for o in objs), 'coins')
eclairage('jour'); g1 = cuire({'INDIRECT'}); eclairage('jour', False); g2 = cuire({'DIRECT'}); TOUT = getattr(mod, 'OBJETS', False); TOUT or eclairage('soir'); g3 = [x.copy() for x in g2] if TOUT else cuire({'DIRECT', 'INDIRECT'})
if hasattr(mod, 'FEUILLE'):   # une feuille à 0,7 m du sol : le jour sans et avec soleil, puis le soir
    from scipy.ndimage import gaussian_filter; from PIL import Image
    X0, X1, Y0, Y1 = mod.FEUILLE; n, m = round((X1 - X0) * 20), round((Y1 - Y0) * 20); me = bpy.data.meshes.new('f'); me.from_pydata([(X0, Y0, .7), (X1, Y0, .7), (X1, Y1, .7), (X0, Y1, .7)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new()
    for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): uv.data[i].uv = q
    fe = bpy.data.objects.new('f', me); sc.collection.objects.link(fe); mf = bpy.data.materials.new('f'); mf.use_nodes = True; mf.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (1, 1, 1, 1); im = bpy.data.images.new('f', n, m, float_buffer=True); t = mf.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; mf.node_tree.nodes.active = t; me.materials.append(mf)
    for o in objs: o.select_set(False)
    fe.select_set(True); bpy.context.view_layer.objects.active = fe; c.samples = max(64, SPP); lum = {}
    for nom, h, sol in (('jour', 'jour', True), ('ombre', 'jour', False), ('soir', 'soir', True)):
        eclairage(h, sol); bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='IMAGE_TEXTURES', margin=0); l = np.array(im.pixels[:], np.float32).reshape(m, n, 4)[::-1, :, :3]; l = np.maximum(np.stack([gaussian_filter(l[..., i], 2.5) for i in range(3)], -1), 0); k = float(np.percentile(l, 99.5)); lum[nom] = round(k, 4)
        Image.fromarray((np.clip(l / k, 0, 1) ** .5 * 255).astype(np.uint8)).save(f'{OUT}/{ville}-{nom}-lumiere.png')
    json.dump(dict(feuille=mod.FEUILLE, obstacles=B.col, reperes=B.reperes, lampes=[[round(q, 2) for q in p] for p, e, *_ in B.lampes], fumees=B.fumees, marche=I['marche'], lumiere=lum), open(f'{OUT}/{ville}-decor.json', 'w')); bpy.data.objects.remove(fe); dit('feuille', lum)
np.savez(f'{OUT}/{ville}-gi.npz', *g1, *g2, *g3)
# ce que la caméra du jeu peut voir ne doit jamais être retiré : des rayons partent de toutes ses places, de près, de loin et au loin
vus = {o.name: set() for o in objs}; dg = bpy.context.evaluated_depsgraph_get()
PLACES = [(x, y, z, pi_) for x in np.arange(-18, 19, 3.) for y, z, pi_ in ((-36, 11, -.12), (-26, 11, -.2), (-12, 7, -.4), (-4, 6.5, -.45))]
FIN = 260 if hasattr(mod, 'VUES') else 110
if hasattr(mod, 'VUES'): PLACES = [(x, y, z, math.atan2(cz - z, -y)) for x, y, z, _, cz in mod.VUES]
for x, y, z, pi_ in () if TOUT else PLACES:
    for u in np.linspace(-.62, .62, FIN):
        for v in np.linspace(-.34, .34, FIN * 9 // 16):
            dr = Vector((u, math.cos(pi_) - v * math.sin(pi_), math.sin(pi_) + v * math.cos(pi_))).normalized(); ok, _, _, i, ob, _ = sc.ray_cast(dg, Vector((x, y, z)), dr)
            if ok and ob.name in vus: vus[ob.name].add(i)
dit('faces vues', sum(map(len, vus.values())))
V, T_, n0 = [], [], 0; S_ = lambda x: np.where(x <= .0031308, x * 12.92, 1.055 * np.clip(x, 1e-9, 1) ** (1 / 2.4) - .055)
for o, a1, a2, a3 in zip(objs, g1, g2, g3):
    me = o.data; M = np.array(o.matrix_world); nl, nv, nf = len(me.loops), len(me.vertices), len(me.polygons); get = lambda d, k, n, t=np.float32: (lambda x: (d.foreach_get(k, x), x)[1])(np.empty(n, t))
    co = get(me.vertices, 'co', nv * 3).reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]; vi = get(me.loops, 'vertex_index', nl, np.int32); ls = get(me.polygons, 'loop_start', nf, np.int32); lt = get(me.polygons, 'loop_total', nf, np.int32); fi = np.repeat(np.arange(nf), lt)
    R = np.linalg.inv(M[:3, :3]).T; fn = get(me.polygons, 'normal', nf * 3).reshape(-1, 3) @ R.T; fn /= np.maximum(np.linalg.norm(fn, axis=1), 1e-9)[:, None]; ar = get(me.polygons, 'area', nf); vn = get(me.vertices, 'normal', nv * 3).reshape(-1, 3) @ R.T; vn /= np.maximum(np.linalg.norm(vn, axis=1), 1e-9)[:, None]
    objet = bool(o.get('objet')); nom = 'objet' if objet else me.materials[0].name; lisse = bool(get(me.polygons, 'use_smooth', nf, bool)[0]) or objet
    if objet:
        im = next((q.image for q in me.materials[0].node_tree.nodes if q.type == 'TEX_IMAGE' and any(k.to_socket.name == 'Base Color' for s in q.outputs for k in s.links)), None) or next(q.image for q in me.materials[0].node_tree.nodes if q.type == 'TEX_IMAGE')
        px = np.array(im.pixels[:], np.float32).reshape(im.size[1], im.size[0], -1)[:, :, :3]; uv = get(me.uv_layers[0].data, 'uv', nl * 2).reshape(-1, 2); q = px[np.clip((uv[:, 1] % 1 * im.size[1]).astype(int), 0, im.size[1] - 1), np.clip((uv[:, 0] % 1 * im.size[0]).astype(int), 0, im.size[0] - 1)]; ca = np.where(q <= .04045, q / 12.92, ((q + .055) / 1.055) ** 2.4)
    else: ca = get(me.color_attributes['Col'].data, 'color', nv * 4).reshape(-1, 4)[vi, :3]
    # un coin pris dans un objet voisin (ou caché sous une lettre d'enseigne) est noir : il reprend la lumière des coins visibles de sa face, puis des faces qui la prolongent
    if nom in ('mat', 'crepi', 'pierre', 'brique', 'bois', 'peinture', 'metal', 'zinc', 'ardoise', 'vitre'):
        _, pl = np.unique(np.concatenate([vi[:, None], np.round(fn[fi] * 20).astype(np.int32)], 1), axis=0, return_inverse=True); pl = pl.ravel(); seuil = [.02, .02, .02]
        for a, se in zip((a1, a2, a3), seuil):
            l = a.max(1); h = np.zeros(nf); np.maximum.at(h, fi, l); bon = l > np.maximum(h[fi] * .05, se)
            for _ in range(3):
                for g_ in (fi, pl):
                    n_ = g_.max() + 1; k = np.bincount(g_[bon], minlength=n_); s_ = np.stack([np.bincount(g_[bon], a[bon, c], n_) for c in range(3)], 1) / np.maximum(k, 1)[:, None]; r_ = ~bon & (k[g_] > 0); a[r_] = s_[g_[r_]]; bon |= r_
    vu = np.zeros(nf, bool); vu[list(vus[o.name])] = True; secours = 0
    if nom == 'pave': vu &= fn[:, 2] > .9   # le dessus d'une dalle prise entre une table et une devanture : sans cela, un trou noir dans le trottoir
    if vu.any():
        for a in (a1, a2, a3):   # une face vue mais sans aucune lumière connue prend celle du coin éclairé le plus proche
            l = a.max(1); h = np.zeros(nf); np.maximum.at(h, fi, l); mal = (vu & (h < .012))[fi]; bon = l > .02
            if mal.any() and bon.any(): secours += int(mal.sum()); a[mal] = a[bon][cKDTree(co[vi[bon]]).query(co[vi[mal]], workers=-1)[1]]
    # normale d'un coin : celle de la plus grande face voisine (les arêtes biseautées paraissent rondes), sinon la sienne
    if lisse: cn = vn[vi]
    else:
        best = np.zeros(nv); np.maximum.at(best, vi, ar[fi]); dom = np.zeros((nv, 3)); k = ar[fi] >= best[vi] - 1e-9; dom[vi[k][::-1]] = fn[fi[k]][::-1]; cn = dom[vi]; own = (cn * fn[fi]).sum(1) < .52; cn[own] = fn[fi[own]]
    # faces jamais vues : dessous, dos (la caméra regarde toujours vers le fond), et tout ce qui n'a ni soleil ni ciel
    gi = a1 + a2; clair = np.zeros(nf); np.maximum.at(clair, fi, gi.max(1) + a3.max(1)); garde = (clair > .012) & ((fn[:, 2] > -.6) | (nom in ('tissu', 'feuille', 'objet'))) & ((fn[:, 1] < .72) | (nom in ('tissu', 'feuille', 'objet')))
    ctr = np.zeros((nf, 3)); np.add.at(ctr, fi, co[vi]); ctr /= lt[:, None]; garde &= ~((ctr[:, 1] > 12) & (fn[:, 1] > .25)) & (ctr[:, 2] > -.5) | (nom in ('terre',))
    if nom != 'pave': dit(nom, 'faces vues qui auraient manqué', int((vu & ~garde).sum()), 'coins sans lumière', secours); garde |= vu | ((nom == 'terre') & (ctr[:, 1] > 30))   # au loin, un trou dans une colline laisserait voir le ciel
    if TOUT: garde[:] = nom != 'terre'
    if nom == 'pave': garde &= fn[:, 2] > .3; garde |= vu   # entre deux pavés, on ne voit que le fond sombre
    me.calc_loop_triangles(); nt = len(me.loop_triangles); tl = get(me.loop_triangles, 'loops', nt * 3, np.int32).reshape(-1, 3); tp = get(me.loop_triangles, 'polygon_index', nt, np.int32); tl = tl[garde[tp]]
    if not len(tl): continue
    key = np.concatenate([vi[:, None], np.round(cn * 12).astype(np.int32)], 1); used = np.unique(tl); _, inv = np.unique(key[used], axis=0, return_inverse=True); inv = inv.ravel(); m = inv.max() + 1; pw = (ar[fi] + 1e-7)[used]; tw = np.bincount(inv, pw, m)
    moy = lambda x: np.stack([np.bincount(inv, x[used, k] * pw, m) for k in range(3)], 1) / tw[:, None]; mp = np.zeros(nl, np.int64); mp[used] = inv
    P, N_, A, G1, G3 = moy(co[vi]), moy(cn), moy(ca), moy(gi), moy(a3); N_ /= np.maximum(np.linalg.norm(N_, axis=1), 1e-9)[:, None]
    V.append(np.concatenate([P, N_, A, G1, G3, np.full((m, 1), MATIERES.index(nom))], 1).astype(np.float32)); T_.append(mp[tl] + n0); n0 += m; print(nom, nf, '->', len(tl), 'triangles', m, 'sommets')
V = np.concatenate(V); T_ = np.concatenate(T_); np.savez(f'{OUT}/{ville}-brut.npz', V=V, T=T_); dit('total', len(T_), 'triangles', len(V), 'sommets')
json.dump(dict(soleil=dict(az=J['az'], el=J['el'], force=J['force'], couleur=[round(x, 4) for x in lin(J['sol'])]), ciel={h: [[round(x, 4) for x in lin(q)] for q in I[h]['ciel']] for h in ('jour', 'soir')}, brume={h: [round(x, 4) for x in lin(I[h]['brume'])] for h in ('jour', 'soir') if 'brume' in I[h]}, matieres=MATIERES, force=FORCE, **(dict(cases=mod.CASES) if TOUT else {})), open(f'{OUT}/{ville}-infos.json', 'w'))
