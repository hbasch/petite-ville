"""python visages.py [noms] : affine les personnages sans changer leur dessin. Formes lissées, yeux peints effacés de l'image et remplacés
dans le jeu par de vrais yeux brillants qui clignent. Lit ../assets, écrit personnages/modeles et le champ « yeux » de personnages.json."""
import bpy, numpy as np, sys, os
from PIL import Image
def charge(f):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f); o=[q for q in bpy.data.objects if q.type=='MESH'][0]; me=o.data; me.calc_loop_triangles(); M=np.array(o.matrix_world)
    g=lambda d,k,n,t=np.float32:(lambda x:(d.foreach_get(k,x),x)[1])(np.empty(n,t)); nv,nl,nt=len(me.vertices),len(me.loops),len(me.loop_triangles)
    co=g(me.vertices,'co',nv*3).reshape(-1,3)@M[:3,:3].T+M[:3,3]; co=np.stack([co[:,0],co[:,2],-co[:,1]],1); vi=g(me.loops,'vertex_index',nl,np.int32); uv=g(me.uv_layers[0].data,'uv',nl*2).reshape(-1,2); T=g(me.loop_triangles,'loops',nt*3,np.int32).reshape(-1,3)
    im=next(q.image for q in me.materials[0].node_tree.nodes if q.type=='TEX_IMAGE' and any(k.to_socket.name=='Base Color' for s in q.outputs for k in s.links)); w,h=im.size; px=np.array(im.pixels[:],np.float32).reshape(h,w,-1)[:,:,:3]
    return co[vi],uv,T,px
def raster(P,uv,T,x0,x1,y0,y1,n):
    H=round(n*(y1-y0)/(x1-x0)); Z=np.full((H,n),-1e9); U=np.zeros((H,n,2)); s=n/(x1-x0)
    for t in T:
        p=P[t]; a=(p[:,0]-x0)*s; b=(y1-p[:,1])*s
        if a.max()<0 or a.min()>n or b.max()<0 or b.min()>H: continue
        d=(a[1]-a[0])*(b[2]-b[0])-(a[2]-a[0])*(b[1]-b[0])
        if abs(d)<1e-9: continue
        X=np.arange(max(0,int(a.min())),min(n,int(a.max())+2)); Y=np.arange(max(0,int(b.min())),min(H,int(b.max())+2))
        if not len(X) or not len(Y): continue
        gx,gy=np.meshgrid(X+.5,Y+.5); w1=((gx-a[0])*(b[2]-b[0])-(a[2]-a[0])*(gy-b[0]))/d; w2=((a[1]-a[0])*(gy-b[0])-(gx-a[0])*(b[1]-b[0]))/d; w0=1-w1-w2; k=(w0>=0)&(w1>=0)&(w2>=0); z=w0*p[0,2]+w1*p[1,2]+w2*p[2,2]
        q=Z[Y[0]:Y[-1]+1,X[0]:X[-1]+1]; k&=z>q; q[k]=z[k]; U[Y[0]:Y[-1]+1,X[0]:X[-1]+1][k]=(w0[...,None]*uv[t[0]]+w1[...,None]*uv[t[1]]+w2[...,None]*uv[t[2]])[k]
    return Z,U

# centre, demi-largeur et demi-hauteur des yeux, lus sur le visage de face (carré de 500 points, 0,36 fois la taille du personnage)
YEUX = dict(player=[(158, 232, 16, 21), (341, 232, 16, 21)], maya=[(168, 363, 17, 20), (338, 362, 17, 20)], tom=[(159, 262, 16, 22), (339, 262, 16, 22)], rosa=[(160, 254, 16, 22), (344, 253, 16, 22)], fiona=[(189, 152, 13, 17), (311, 152, 13, 17)], sam=[(152, 240, 20, 26), (347, 239, 20, 26)], leo=[], okafor=[], pemberton=[], brodie=[], jones=[], thief=[])

"""Les bras : Blender calcule l'influence des os sur une copie étanche du corps, puis on la recopie sur le modèle. Une règle par coordonnées déchirait les manches."""
def bras(o, H, y0, cx, c, grain=.009):
    from mathutils import kdtree
    me = o.data; V = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3); X, Y, Z = V[:, 0] - cx, V[:, 2] - y0, -V[:, 1]
    ep = np.array([c['bras']['x'] * H, c['bras']['y'] * H]); bas = (Y < .56 * H) & (Y > .15 * H); m = np.abs(X[bas]).max(); k = bas & (np.abs(X) > .93 * m); main = np.array([np.abs(X[k]).mean(), Y[k].mean()]); d = main - ep; L = np.linalg.norm(d); d /= L
    t = (np.abs(X) - ep[0]) * d[0] + (Y - ep[1]) * d[1]; e = np.abs((np.abs(X) - ep[0]) * d[1] - (Y - ep[1]) * d[0]); prof = lambda a: float(np.median(Z[bas & (np.abs(t - a * L) < .03 * H) & (e < .08 * H)])); J = [(*(ep + d * L * a), prof(b)) for a, b in ((0, .3), (.5, .5), (1, .95))]
    # copie étanche et squelette d'appui
    q = o.copy(); q.data = me.copy(); bpy.context.collection.objects.link(q); r = q.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .009 * H; dg = bpy.context.evaluated_depsgraph_get(); q2 = bpy.data.objects.new('etanche', bpy.data.meshes.new_from_object(q.evaluated_get(dg))); bpy.context.collection.objects.link(q2)
    import bmesh; bm = bmesh.new(); bm.from_mesh(q2.data); reste, gros = set(bm.verts), []   # les morceaux à part (lunettes, boutons) bloquent le calcul : on garde le corps
    while reste:
        pile = [reste.pop()]; bloc = [pile[0]]
        while pile:
            for e_ in pile.pop().link_edges:
                for v in e_.verts:
                    if v in reste: reste.remove(v); pile.append(v); bloc.append(v)
        gros.append(bloc)
    gros.sort(key=len); bmesh.ops.delete(bm, geom=[v for b in gros[:-1] for v in b], context='VERTS'); bm.to_mesh(q2.data); bm.free()
    A = bpy.data.objects.new('os', bpy.data.armatures.new('os')); bpy.context.collection.objects.link(A); bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = A; A.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
    b3 = lambda x, y, z: (cx + x, -z, y0 + y); zc = float(np.median(Z)); cou = (c['menton'] - .02) * H
    def os_(n, a, b): u = A.data.edit_bones.new(n); u.head, u.tail = b3(*a), b3(*b)
    os_('buste', (0, .22 * H, zc), (0, cou, zc)); os_('tete', (0, cou, zc), (0, .97 * H, zc))
    for s_, n in ((1, 'G'), (-1, 'D')):
        f = lambda p: (s_ * p[0], p[1], p[2]); os_('bras' + n, f(J[0]), f(J[1])); os_('avant' + n, f(J[1]), f(J[2])); os_('flanc' + n, (s_ * .09 * H, .24 * H, zc), (s_ * .09 * H, c['bras']['y'] * H - .08 * H, zc)); os_('jambe' + n, (s_ * .07 * H, .22 * H, zc), (s_ * .07 * H, .03 * H, zc))
    bpy.ops.object.mode_set(mode='OBJECT'); q2.select_set(True); bpy.context.view_layer.objects.active = A; bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    noms = {g.index: g.name for g in q2.vertex_groups}; n2 = len(q2.data.vertices); W = np.zeros((n2, 2)); T_ = kdtree.KDTree(n2)
    for v in q2.data.vertices:
        T_.insert(v.co, v.index); tot = sum(g.weight for g in v.groups) or 1
        for g in v.groups:
            n = noms[g.group]
            if n[:4] == 'bras': W[v.index, 0] += g.weight / tot
            if n[:5] == 'avant': W[v.index, 0] += g.weight / tot; W[v.index, 1] += g.weight / tot
    T_.balance()
    if (W[:, 0] > .9).sum() < 50:   # Blender n'a pas trouvé de solution : copie étanche plus grossière
        for u in (q, q2, A): bpy.data.objects.remove(u)
        assert grain < .03, 'influence des bras introuvable'; return bras(o, H, y0, cx, c, grain * 1.35)
    R = np.zeros((len(V), 2))
    for i, v in enumerate(me.vertices):
        l = T_.find_n(v.co, 6); p = np.array([1 / (u[2] + 1e-3 * H) for u in l]); R[i] = (W[[u[1] for u in l]] * p[:, None]).sum(0) / p.sum()
    a = me.attributes.new('_BRAS', 'FLOAT2', 'POINT'); a.data.foreach_set('vector', R.astype(np.float32).ravel())
    # angle du bras au repos : le plus près du corps sans entrer dedans
    corps = (R[:, 0] < .25) & (Y < c['bras']['y'] * H); large = lambda y: np.abs(X[corps & (np.abs(Y - y) < .015 * H)]).max(initial=0); phi0 = float(np.arctan2(d[0], -d[1])); phi = .2
    while phi < phi0:
        cd = ep + np.array([np.sin(phi), -np.cos(phi)]) * L * .5; f = phi - .1; pts = [cd + np.array([np.sin(f), -np.cos(f)]) * L * .5 * u for u in (.15, .4, .7, 1)]
        if all(p[0] - .036 * H > large(p[1]) for p in pts): break
        phi += .02
    for u in (q, q2, A): bpy.data.objects.remove(u)
    return dict(epaule=[round(float(v), 4) for v in J[0]], coude=[round(float(v), 4) for v in J[1]], angle=round(phi0, 3), repos=round(min(phi, phi0), 3))

def peindre(o, orig, H, cou, y0):
    """nouvelle carte des couleurs, relue sur le modèle d'origine : l'affinage laissait des éclats le long des coutures"""
    me = o.data; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    while me.uv_layers: me.uv_layers.remove(me.uv_layers[0])
    me.uv_layers.new(name='UVMap'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.004); bpy.ops.object.mode_set(mode='OBJECT')
    im = bpy.data.images.new('peau', 1024, 1024); m = bpy.data.materials.new('peau'); m.use_nodes = True; t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; m.node_tree.nodes.active = t; me.materials.clear(); me.materials.append(m)
    orig.select_set(True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 4; sc.view_settings.view_transform = 'Standard'
    bpy.ops.object.bake(type='EMIT', use_selected_to_active=True, cage_extrusion=.012 * H, max_ray_distance=.03 * H, margin=10); orig.select_set(False); m.node_tree.links.new(t.outputs[0], m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
    # sous le menton, une couleur que presque aucun voisin ne partage (moins d'un sur cinq, en 3D) est un éclat de l'image d'origine ; un bouton, plus large, reste
    from scipy.spatial import cKDTree
    P = np.array(im.pixels[:], np.float32).reshape(1024, 1024, 4); me.calc_loop_triangles(); uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2) * 1024; co = np.array([v.co for v in me.vertices]); Q, N = np.full((1024, 1024, 3), np.nan), np.zeros((1024, 1024, 3))
    for t_ in me.loop_triangles:
        a, b, c = uv[list(t_.loops)]; e = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(e) < 1e-6: continue
        x0, y0_ = np.maximum(0, np.floor(np.minimum(np.minimum(a, b), c)).astype(int) - 1); x1, y1 = np.minimum(1024, np.ceil(np.maximum(np.maximum(a, b), c)).astype(int) + 1); gx, gy = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0_, y1) + .5)
        w1 = ((gx - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (gy - a[1])) / e; w2 = ((b[0] - a[0]) * (gy - a[1]) - (gx - a[0]) * (b[1] - a[1])) / e; k = (w1 > -.02) & (w2 > -.02) & (w1 + w2 < 1.02); q = co[list(t_.vertices)]; Q[y0_:y1, x0:x1][k] = ((1 - w1 - w2)[..., None] * q[0] + w1[..., None] * q[1] + w2[..., None] * q[2])[k]; N[y0_:y1, x0:x1][k] = t_.normal
    ok = ~np.isnan(Q[..., 0]) & (Q[..., 2] < cou + y0); pt, nn, col = Q[ok], N[ok], P[ok][:, :3]; neuf = col.copy(); pas = np.random.default_rng(1).permutation(len(pt))[:45000]; ar = cKDTree(pt[pas]); n = 0
    for i in range(0, len(pt), 40000):
        d, v = ar.query(pt[i:i + 40000], k=70, distance_upper_bound=.024 * H); bon = np.isfinite(d); v = pas[np.where(bon, v, 0)]; bon &= (nn[v] * nn[i:i + 40000][:, None]).sum(2) > .2; cv = col[v]; pareil = (np.abs(cv - col[i:i + 40000][:, None]).max(2) < .13) & bon; nb = bon.sum(1); f = (nb > 12) & (pareil.sum(1) < .2 * nb)
        if f.any(): neuf[i:i + 40000][f] = np.nanmedian(np.where(bon[f][..., None], cv[f], np.nan), 1); n += int(f.sum())
    # triangles que le dépliage a écrasés ou posés sur un autre : ils prenaient la couleur d'un autre endroit ; ils prennent celle de leur voisin
    aire = np.array([abs(np.linalg.det(uv[list(t_.loops)][1:] - uv[t_.loops[0]])) for t_ in me.loop_triangles]); forme = np.array([t_.area for t_ in me.loop_triangles]); taux = aire / np.maximum(forme, 1e-9); plat = (aire < .5) | (taux < np.median(taux) * .12); mil = np.array([co[list(t_.vertices)].mean(0) for t_ in me.loop_triangles]); cu = np.clip(np.array([uv[list(t_.loops)].mean(0) for t_ in me.loop_triangles]).astype(int), 0, 1023); loin = np.linalg.norm(Q[cu[:, 1], cu[:, 0]] - mil, axis=1); plat |= ~(loin < .006 * H); bons = np.where(~plat)[0]; pres = bons[cKDTree(mil[bons]).query(mil[plat])[1]]
    for t_, g_ in zip(np.where(plat)[0], pres): uv[list(me.loop_triangles[t_].loops)] = uv[list(me.loop_triangles[g_].loops)].mean(0)
    me.uv_layers[0].data.foreach_set('uv', (uv / 1024).ravel().astype(np.float32)); n = (n, int(plat.sum()))
    P[ok, :3] = neuf; im.pixels.foreach_set(P.ravel()); im.update(); im.pack(); return n

if __name__ == '__main__':
    import json, fcntl
    I = os.path.dirname(os.path.abspath(__file__)); S, D, J = I + '/../../assets/', I + '/../personnages/modeles/', I + '/../personnages/personnages.json'; txt = json.load(open(J))
    for nom in sys.argv[1:] or YEUX:
        yeux = YEUX[nom]; fiche = next(v for k, v in txt.items() if v.get('modele', k) == nom)
        P, uv, T, px = charge(S + nom + '.glb'); lo, hi = P.min(0), P.max(0); H = hi[1] - lo[1]; cx = (lo[0] + hi[0]) / 2; y0 = lo[1] + .6 * H; n = 2000; k = n / 500; h, w = px.shape[:2]; o = bpy.data.objects[[q.name for q in bpy.data.objects if q.type == 'MESH'][0]]; sortie = []
        if yeux:
            Z, U = raster(P, uv, T, cx - .18 * H, cx + .18 * H, y0, y0 + .36 * H, n); a, b = np.clip((U[..., 1] * h).astype(int), 0, h - 1), np.clip((U[..., 0] * w).astype(int), 0, w - 1); src = px.copy(); Y, X = np.mgrid[0:n, 0:n]
            for ex, ey, rx, ry in yeux:
                r = np.hypot((X / k - ex) / rx, (Y / k - ey) / ry); ann = (r > 1.45) & (r < 1.8) & (Z > -1e8); c = src[a[ann], b[ann]]; l = c.sum(1); c = c[l > np.percentile(l, 35)]; ton = np.median(c, 0); q = r < 1.42; f = np.clip((1.42 - r[q]) / .17, 0, 1)[:, None]; px[a[q], b[q]] = src[a[q], b[q]] * (1 - f) + ton * f
                g = lambda u, v: np.array([cx - .18 * H + u / 500 * .36 * H, y0 + .36 * H - v / 500 * .36 * H, Z[int(v * k), int(u * k)]]); c0 = g(ex, ey); nn = np.cross(g(ex + rx * .8, ey) - g(ex - rx * .8, ey), g(ex, ey - ry * .8) - g(ex, ey + ry * .8)); nn /= np.linalg.norm(nn); sortie.append([round(float(v), 4) for v in (*c0, *nn, rx / 500 * .36 * H, ry / 500 * .36 * H)])
        im = bpy.data.images.new('origine', w, h); im.pixels.foreach_set(np.concatenate([px, np.ones((h, w, 1), np.float32)], 2).ravel()); im.update(); im.pack()
        bpy.context.view_layer.objects.active = o; o.select_set(True); M = o.matrix_world.copy(); o.parent = None; o.matrix_world = M; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        orig, o = o, o.copy(); o.data = orig.data.copy(); bpy.context.collection.objects.link(o); m = bpy.data.materials.new('origine'); m.use_nodes = True; N = m.node_tree; N.nodes.clear(); t = N.nodes.new('ShaderNodeTexImage'); t.image = im; e = N.nodes.new('ShaderNodeEmission'); u = N.nodes.new('ShaderNodeOutputMaterial'); N.links.new(t.outputs[0], e.inputs[0]); N.links.new(e.outputs[0], u.inputs[0]); orig.data.materials.clear(); orig.data.materials.append(m)
        me = o.data; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=H * 1e-4); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
        if me.has_custom_normals: bpy.ops.mesh.customdata_custom_splitnormals_clear()
        s = o.modifiers.new('s', 'SUBSURF'); s.levels = 1; d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, 11000 / (len(me.polygons) * 6)); bpy.ops.object.modifier_apply(modifier='s'); bpy.ops.object.modifier_apply(modifier='d'); bpy.ops.object.shade_smooth()
        eclats = peindre(o, orig, H, (fiche['menton'] - .02) * H, float(lo[1])); os_ = bras(o, H, float(lo[1]), cx, fiche)
        for q in list(bpy.data.objects):
            if q is not o: bpy.data.objects.remove(q)
        bpy.ops.export_scene.gltf(filepath=D + nom + '.glb', export_format='GLB', export_image_format='WEBP', export_image_quality=88, export_yup=True, export_animations=False, export_skins=False, export_attributes=True)
        with open(J + '.verrou', 'w') as v:   # plusieurs personnages peuvent être faits en même temps
            fcntl.flock(v, fcntl.LOCK_EX); txt = json.load(open(J))
            for k, q in txt.items():
                if q.get('modele', k) == nom: q['yeux'] = sortie; q['os'] = os_; q.pop('poignet', 0); q.pop('main', 0)
            open(J, 'w').write('{\n' + ',\n'.join('  ' + json.dumps(k, ensure_ascii=False) + ': ' + json.dumps(q, ensure_ascii=False) for k, q in txt.items()) + '\n}\n')
        print(nom, len(T), '->', sum(len(p.vertices) - 2 for p in o.data.polygons), os.path.getsize(D + nom + '.glb') // 1024, 'Ko', os_, eclats)
