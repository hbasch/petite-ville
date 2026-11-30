import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(process.argv[2]);
const pts = [];
for (const node of doc.getRoot().listNodes()) { const mesh = node.getMesh(); if (!mesh) continue; const M = node.getWorldMatrix();
  for (const prim of mesh.listPrimitives()) { const a = prim.getAttribute('POSITION'); const v = [0,0,0];
    for (let i = 0; i < a.getCount(); i++) { a.getElement(i, v); const x = M[0]*v[0]+M[4]*v[1]+M[8]*v[2]+M[12], y = M[1]*v[0]+M[5]*v[1]+M[9]*v[2]+M[13], z = M[2]*v[0]+M[6]*v[1]+M[10]*v[2]+M[14]; pts.push([x,y,z]); } } }
let y0=1e9,y1=-1e9,x0=1e9,x1=-1e9; pts.forEach(p=>{y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);}); const H=y1-y0, cx=(x0+x1)/2;
const N=50, rows=[];
for (let k=0;k<N;k++){ const a=y0+k/N*H, b=y0+(k+1)/N*H; let zmax=-1e9, wmin=1e9, wmax=-1e9, zc=-1e9;
  pts.forEach(p=>{ if(p[1]<a||p[1]>=b) return; wmin=Math.min(wmin,p[0]); wmax=Math.max(wmax,p[0]); if(Math.abs(p[0]-cx)<.03*H) zc=Math.max(zc,p[2]); });
  rows.push([(k+.5)/N, ((wmax-wmin)/H).toFixed(3), zc>-1e8?(zc/H).toFixed(3):'-']); }
console.log('H', H.toFixed(3), 'cx', cx.toFixed(3)); rows.reverse().forEach(r=>console.log(r[0].toFixed(2), 'largeur', r[1], 'z centre', r[2]));
