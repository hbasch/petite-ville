"""python rendu.py <ville> <jour|soir> <largeur> <échantillons> <dossier> : construit, éclaire et calcule une image et ses passes."""
import sys, json, time, importlib
import kit; from kit import *
ville, heure, LARG, SPP, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]; os.makedirs(OUT, exist_ok=True); t0 = time.time()
W, HT, D, HCAM, V0 = 46., 23., 90., 34., -4.6     # cadre au plan y=0 : 46 m x 23 m, caméra à 90 m et 34 m de haut, verticales droites
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; soir = heure == 'soir'
kit.ECLAT.update(dict(vitre_allumee=3.2, lueur=9, interieur=3.0) if soir else dict(vitre_allumee=.22, lueur=.9, interieur=.55))
mod = importlib.import_module(ville); B = Chantier(); mod.construire(B); n = B.finir(); I = mod.INFOS; J = I['jour']; print('faces', n, round(time.time() - t0), 's', flush=True)
ca = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', ca); sc.collection.objects.link(co); sc.camera = co; co.location = (0, -D, HCAM); co.rotation_euler = (math.pi / 2, 0, 0); ca.sensor_width = 36; ca.lens = 36 * D / W; ca.shift_y = (V0 + HT / 2 - HCAM) / W; ca.clip_end = 400
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; bg = N['Background']; bg2 = N.new('ShaderNodeBackground'); mx = N.new('ShaderNodeMixShader'); lp = N.new('ShaderNodeLightPath')
amb = lin('#4a62a8') if soir else lin(J['amb']); bg.inputs[0].default_value = (*amb, 1); bg.inputs[1].default_value = 1.15 if soir else .95
tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); ra = N.new('ShaderNodeValToRGB'); L.new(tc.outputs['Window'], sp.inputs[0]); L.new(sp.outputs[1], ra.inputs[0]); hi, lo = (I['soir'] if soir else J)['ciel']
ra.color_ramp.elements[0].position = .62; ra.color_ramp.elements[0].color = (*lin(lo), 1); ra.color_ramp.elements[1].position = 1; ra.color_ramp.elements[1].color = (*lin(hi), 1); L.new(ra.outputs[0], bg2.inputs[0]); L.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); L.new(bg.outputs[0], mx.inputs[1]); L.new(bg2.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], N['World Output'].inputs[0])
def soleil(az, el, f, c, ang):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = f; l.color = lin(c); l.angle = math.radians(ang); o = bpy.data.objects.new('s', l); sc.collection.objects.link(o); a, e = math.radians(az), math.radians(el)
    o.rotation_euler = Vector((math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e))).to_track_quat('Z', 'Y').to_euler()
if soir:
    soleil(J['az'] - 20, 16, 1.5, '#ff9a6a', 10)
    for p, e, c, r in B.lampes: l = bpy.data.lights.new('l', 'POINT'); l.energy = e * 2.4; l.color = c; l.shadow_soft_size = r; o = bpy.data.objects.new('l', l); o.location = p; sc.collection.objects.link(o)
else: soleil(J['az'], J['el'], J['force'], J['sol'], 1.2)
sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .035; c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 2; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
r = sc.render; r.resolution_x, r.resolution_y, r.resolution_percentage = LARG, LARG // 2, 100; r.use_persistent_data = True; r.film_transparent = False; vl = sc.view_layers[0]; vl.use_pass_z = vl.use_pass_normal = vl.use_pass_diffuse_color = vl.use_pass_emit = True
r.image_settings.media_type = 'MULTI_LAYER_IMAGE'; r.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; r.image_settings.color_depth = '16'; r.image_settings.exr_codec = 'ZIP'; r.filepath = f'{OUT}/{ville}-{heure}.exr'; bpy.ops.render.render(write_still=True); print('image', round(time.time() - t0), 's', flush=True)
# lumière reçue par les habitants : une feuille invisible à 0,7 m du sol
X0, X1, Y0, Y1 = -23, 23, -9, 8; me = bpy.data.meshes.new('f'); me.from_pydata([(X0, Y0, .7), (X1, Y0, .7), (X1, Y1, .7), (X0, Y1, .7)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new()
for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): uv.data[i].uv = q
o = bpy.data.objects.new('f', me); sc.collection.objects.link(o); # (reste visible : cachée, Cycles ne la calcule pas)
m = bpy.data.materials.new('f'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (1, 1, 1, 1); im = bpy.data.images.new('f', 368, 136, float_buffer=True); t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; m.node_tree.nodes.active = t; me.materials.append(m)
for q in sc.objects: q.select_set(False)
o.select_set(True); r.use_persistent_data = False; o.data.update(); bpy.context.view_layer.objects.active = o; c.samples = 128; c.use_denoising = False
bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=0); np.save(f'{OUT}/{ville}-{heure}-lumiere.npy', np.array(im.pixels[:], np.float32).reshape(136, 368, 4)[:, :, :3])
json.dump(dict(cadre=dict(L=W, H=HT, D=D, cam=HCAM, bas=V0), feuille=[X0, X1, Y0, Y1], obstacles=B.col, reperes=B.reperes, lampes=[[round(q, 2) for q in p] for p, e, *_ in B.lampes if e > 50], fumees=getattr(B, 'fumees', []), marche=I['marche']), open(f'{OUT}/{ville}.json', 'w'), ensure_ascii=False); print('fini', round(time.time() - t0), 's')
