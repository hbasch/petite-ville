import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import fs from 'fs';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(process.argv[2]);
doc.getRoot().listTextures().forEach((t,i)=>{ fs.writeFileSync(process.argv[3]+'_'+i+'.'+(t.getMimeType().split('/')[1]), t.getImage()); console.log(i, t.getMimeType(), t.getImage().length); });
