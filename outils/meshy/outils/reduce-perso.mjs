import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, simplify, prune, dedup, textureCompress } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
const [,, inp, out, target, tex] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(inp);
const tri = () => doc.getRoot().listMeshes().reduce((s,m)=>s+m.listPrimitives().reduce((t,p)=>t+(p.getIndices()?p.getIndices().getCount():p.getAttribute('POSITION').getCount())/3,0),0);
const t0 = tri();
await MeshoptSimplifier.ready;
await doc.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: (+target)/t0, error: 0.01, lockBorder: false }), dedup(), prune(),
  textureCompress({ encoder: sharp, targetFormat: 'jpeg', resize: [+tex, +tex], quality: 82 }));
for (const t of doc.getRoot().listTextures()) console.log('tex', t.getMimeType(), t.getSize());
console.log('tri', t0, '->', tri());
await io.write(out, doc);
