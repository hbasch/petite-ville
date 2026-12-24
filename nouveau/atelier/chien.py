"""python nouveau/atelier/chien.py : Biscuit, un petit chien blanc à collier rouge, écrit dans personnages/modeles/chien.glb (d'une pièce, comme le chat).
Le poil est une seule peau fondue autour de boules ; la couleur vient d'une petite palette."""
import bpy, math, os, random, numpy as np
from mathutils import Vector, noise
ICI = os.path.dirname(os.path.abspath(__file__)); random.seed(3)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
PALETTE = ['#f6f0e4', '#e6d6bd', '#c4453a', '#d9a441', '#241c20', '#e79a92', '#fffdf6', '#cdb894']
def image():
    im = bpy.data.images.new('palette', 64, 8); px = np.ones((8, 64, 4), np.float32)
    for i, c in enumerate(PALETTE): px[:, i * 8:i * 8 + 8, :3] = [int(c[k:k + 2], 16) / 255 for k in (1, 3, 5)]
    im.pixels = px.ravel(); im.pack(); return im
mat = bpy.data.materials.new('chien'); mat.use_nodes = True; t = mat.node_tree.nodes.new('ShaderNodeTexImage'); t.image = image(); t.interpolation = 'Closest'; mat.node_tree.links.new(t.outputs[0], mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
objets = []
def finir(o, teinte):
    """« teinte » : une case de la palette, ou une fonction du centre de la face"""
    me = o.data; uv = me.uv_layers.new(name='uv') if not me.uv_layers else me.uv_layers[0]
    for p in me.polygons:
        p.use_smooth = True; c = teinte(o.matrix_world @ p.center) if callable(teinte) else teinte
        for l in p.loop_indices: uv.data[l].uv = ((c + .5) / len(PALETTE), .5)
    me.materials.clear(); me.materials.append(mat); objets.append(o)
def boule(p, r, c, s=(1, 1, 1), n=2): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=n, radius=r, location=p); o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(location=False, scale=True); finir(o, c); return o
# le corps regarde vers -y ; z est la hauteur, le chien mesure environ 1 de haut
mb = bpy.data.metaballs.new('poil'); mb.resolution = .035; mb.render_resolution = .035; mb.threshold = .55; o = bpy.data.objects.new('poil', mb); sc.collection.objects.link(o)
def m(x, y, z, r, s=1.): e = mb.elements.new(); e.co = (x, y, z); e.radius = r; e.stiffness = 2 * s
for y, z, r in ((.34, .44, .36), (.16, .43, .37), (-.04, .44, .38), (-.2, .48, .38), (-.3, .58, .32)): m(0, y, z, r)
for s in (-1, 1):
    for y in (-.22, .36): m(s * .13, y, .3, .2); m(s * .135, y, .18, .17); m(s * .135, y - .02, .08, .17); m(s * .135, y - .07, .055, .14)
    m(s * .15, -.36, .86, .24); m(s * .1, -.6, .7, .17); m(s * .2, -.42, .72, .2)                     # joues, moustaches
m(0, -.38, .82, .4); m(0, -.34, .95, .27); m(0, -.58, .74, .2); m(0, -.6, .62, .15)                     # tête, toupet, barbe
m(0, .5, .55, .17); m(0, .56, .67, .15); m(0, .55, .79, .13); m(0, .5, .88, .1)                         # queue relevée
bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.convert(target='MESH'); o = bpy.context.object; me = o.data; me.update()
for v in me.vertices:                                                                                     # mèches
    q = v.co; d = noise.noise(Vector((q.x * 9, q.y * 9, q.z * 5))) * .022 + noise.noise(q * 24) * .008; v.co = q + v.normal * d
bpy.ops.object.modifier_add(type='DECIMATE'); o.modifiers[-1].ratio = .55; bpy.ops.object.modifier_apply(modifier=o.modifiers[-1].name)
finir(o, lambda p: 1 if noise.noise(Vector((p.x * 5 + 3, p.y * 5, p.z * 3))) > .22 or p.z < .06 else 7 if p.z > .5 and p.y > .1 and noise.noise(p * 7) > .3 else 0)
for s in (-1, 1):                                                                                         # oreilles tombantes
    e = boule((s * .27, -.33, .9), .13, 1, (.42, .75, 1.25)); e.rotation_euler = (0, s * -.42, 0)
    boule((s * .1, -.672, .86), .038, 4, (1, .6, 1.1)); boule((s * .1 + .012, -.695, .874), .011, 6, n=1)
boule((0, -.775, .765), .05, 4, (1.2, .8, .85)); boule((0, -.715, .655), .04, 5, (.9, .7, 1.1))
bpy.ops.mesh.primitive_torus_add(major_radius=.232, minor_radius=.034, location=(0, -.3, .625), rotation=(.45, 0, 0), major_segments=28, minor_segments=8); finir(bpy.context.object, 2)
boule((0, -.535, .5), .045, 3, (1, .45, 1))
bpy.ops.object.select_all(action='DESELECT')
for q in objets: q.select_set(True)
bpy.context.view_layer.objects.active = objets[0]; bpy.ops.object.join(); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
print('triangles', sum(len(p.vertices) - 2 for p in bpy.context.object.data.polygons))
bpy.ops.export_scene.gltf(filepath=ICI + '/../personnages/modeles/chien.glb', export_format='GLB', use_selection=True, export_yup=True)
