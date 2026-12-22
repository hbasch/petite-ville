"""python visages.py : affine les personnages sans changer leur dessin. Formes lissées, yeux peints effacés de l'image et remplacés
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
YEUX = dict(player=[(158, 232, 16, 21), (341, 232, 16, 21)], maya=[(168, 363, 17, 20), (338, 362, 17, 20)], tom=[(159, 262, 16, 22), (339, 262, 16, 22)], rosa=[(160, 254, 16, 22), (344, 253, 16, 22)], fiona=[(189, 152, 13, 17), (311, 152, 13, 17)], sam=[(152, 240, 20, 26), (347, 239, 20, 26)], leo=[], okafor=[])
if __name__ == '__main__':
    import json
    I = os.path.dirname(os.path.abspath(__file__)); S, D, J = I + '/../../assets/', I + '/../personnages/modeles/', I + '/../personnages/personnages.json'; txt = json.load(open(J))
    for nom, yeux in YEUX.items():
        P, uv, T, px = charge(S + nom + '.glb'); lo, hi = P.min(0), P.max(0); H = hi[1] - lo[1]; cx = (lo[0] + hi[0]) / 2; y0 = lo[1] + .6 * H; n = 2000; k = n / 500; h, w = px.shape[:2]; o = bpy.data.objects[[q.name for q in bpy.data.objects if q.type == 'MESH'][0]]; sortie = []
        if yeux:
            Z, U = raster(P, uv, T, cx - .18 * H, cx + .18 * H, y0, y0 + .36 * H, n); a, b = np.clip((U[..., 1] * h).astype(int), 0, h - 1), np.clip((U[..., 0] * w).astype(int), 0, w - 1); src = px.copy(); Y, X = np.mgrid[0:n, 0:n]
            for ex, ey, rx, ry in yeux:
                r = np.hypot((X / k - ex) / rx, (Y / k - ey) / ry); ann = (r > 1.45) & (r < 1.8) & (Z > -1e8); c = src[a[ann], b[ann]]; l = c.sum(1); c = c[l > np.percentile(l, 35)]; ton = np.median(c, 0); q = r < 1.42; f = np.clip((1.42 - r[q]) / .17, 0, 1)[:, None]; px[a[q], b[q]] = src[a[q], b[q]] * (1 - f) + ton * f
                g = lambda u, v: np.array([cx - .18 * H + u / 500 * .36 * H, y0 + .36 * H - v / 500 * .36 * H, Z[int(v * k), int(u * k)]]); c0 = g(ex, ey); nn = np.cross(g(ex + rx * .8, ey) - g(ex - rx * .8, ey), g(ex, ey - ry * .8) - g(ex, ey + ry * .8)); nn /= np.linalg.norm(nn); sortie.append([round(float(v), 4) for v in (*c0, *nn, rx / 500 * .36 * H, ry / 500 * .36 * H)])
        im = bpy.data.images.new('peau', w, h); im.pixels.foreach_set(np.concatenate([px, np.ones((h, w, 1), np.float32)], 2).ravel()); im.update(); im.pack()
        bpy.context.view_layer.objects.active = o; o.select_set(True); M = o.matrix_world.copy(); o.parent = None; o.matrix_world = M; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); me = o.data
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=H * 1e-4); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
        if me.has_custom_normals: bpy.ops.mesh.customdata_custom_splitnormals_clear()
        s = o.modifiers.new('s', 'SUBSURF'); s.levels = 1; s.uv_smooth = 'PRESERVE_BOUNDARIES'; d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, 11000 / (len(me.polygons) * 6)); bpy.ops.object.modifier_apply(modifier='s'); bpy.ops.object.modifier_apply(modifier='d'); bpy.ops.object.shade_smooth()
        m = bpy.data.materials.new('peau'); m.use_nodes = True; t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; m.node_tree.links.new(t.outputs[0], m.node_tree.nodes['Principled BSDF'].inputs['Base Color']); me.materials.clear(); me.materials.append(m)
        for q in list(bpy.data.objects):
            if q is not o: bpy.data.objects.remove(q)
        bpy.ops.export_scene.gltf(filepath=D + nom + '.glb', export_format='GLB', export_image_format='WEBP', export_image_quality=88, export_yup=True, export_animations=False, export_skins=False)
        for c in txt: 
            if txt[c].get('modele', c) == nom: txt[c]['yeux'] = sortie
        print(nom, len(T), '->', sum(len(p.vertices) - 2 for p in me.polygons), os.path.getsize(D + nom + '.glb') // 1024, 'Ko', sortie[:1])
    open(J, 'w').write('{\n' + ',\n'.join('  ' + json.dumps(c, ensure_ascii=False) + ': ' + json.dumps(v, ensure_ascii=False) for c, v in txt.items()) + '\n}\n')
