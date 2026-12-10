window.PVPopup={install(C){
 C.scene.updateMatrixWorld(true);
 const top=C.hits.filter(h=>h.parent===C.scene&&h.userData&&h.userData.id);
 const built=C.B.map((sp,i)=>({sp,i})).filter(o=>!C.OPEN(o.i)), used=new Set(), blds=[];
 built.forEach(({sp,i})=>{const g=top.find(h=>h.userData.id===sp.id&&!used.has(h)); if(g){used.add(g); const b=new THREE.Box3().setFromObject(g); blds.push({i,id:sp.id,w:sp.w,h:sp.h,color:sp.color,front:sp.front,roof:sp.roof,gable:sp.gable,flat:!!sp.flat,hall:!!sp.hall,shop:sp.shop||null,awning:sp.awning||null,x:g.position.x,z:g.position.z,ry:g.rotation.y,box:[b.min.toArray(),b.max.toArray()]});}});
 const items=top.filter(h=>!used.has(h)).map(h=>({id:h.userData.id,x:h.position.x,y:h.position.y,z:h.position.z,ry:h.rotation.y,s:h.scale.x}));
 const st=C.scene.children.filter(o=>o.userData&&o.userData.popStation).map(o=>({u:o.userData.popStation.u,x:o.position.x,z:o.position.z}));
 const tr=C.scene.children.filter(o=>o.userData&&o.userData.popTrain).map(o=>({x:o.position.x,z:o.position.z,ry:o.rotation.y}));
 const e1=C.S2W(1,0), e2=C.S2W(0,1);
 const fv=[]; for(let u=-C.UMAX-8;u<=C.UMAX+8;u+=1) fv.push([u,C.frontV(u)]);
 const pal=C.pal;
 window.__DUMP={blds,items,station:st,train:tr,RTV:e1,BKV:e2,UMAX:C.UMAX,frontV:fv,camYaw0:C.camYaw0,pal,country:C.country};
 C.cam.layers.set(0); return null;
}};
