// Everything the shots are built from: renderer, materials, leaves, trees, molecules, the lion, labels.
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const F='Fredoka',W=1080,H=1920;
export const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.NeutralToneMapping;
export const S=new T.Scene(),cam=new T.PerspectiveCamera(36,W/H,.05,400);
S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
export const key=new T.DirectionalLight(0xfff0d8,2.2),rim=new T.DirectionalLight(0xbfe8ff,.8);
key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=5;key.shadow.bias=-.0006;key.shadow.normalBias=.03;
Object.assign(key.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.5,far:50});S.add(key,key.target,rim);
// ---------- maths
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k;
export const ez=x=>{x=cl(x);return x*x*(3-2*x)},out=x=>1-(1-cl(x))**3,pop=x=>{x=cl(x);return x?1+2.7*(x-1)**3+1.7*(x-1)**2:0};
export const ramp=(t,a,b)=>cl((t-a)/(b-a)),rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
export const V=(x,y,z)=>new T.Vector3(x,y,z);
// ---------- materials
export const M=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.5,envMapIntensity:.55,...o});
export const glowM=(c,k=1)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),toneMapped:false});
const veins=(()=>{const n=256,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=1-j/(n-1),a=Math.abs(i/(n-1)*2-1),m=cl(1-a/(.07*(1.15-v)))*1.5,f=((v*8-a*1.5)%1+1)%1,s=cl(1-Math.min(f,1-f)/.07)*(1-a*.7)*.75;
    const q=cl(Math.max(m,s))*255;d.data.set([q,q,q,255],(j*n+i)*4)}x.putImageData(d,0,0);return c})();
export function leafMat(base,vein,o={}){
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.drawImage(veins,0,0);const d=x.getImageData(0,0,256,256),A=new T.Color(base),B=new T.Color(vein);
  const a=[A.r,A.g,A.b].map(v=>v),b=[B.r,B.g,B.b];const g=v=>255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055);
  for(let i=0;i<d.data.length;i+=4){const k=d.data[i]/255;for(let j=0;j<3;j++)d.data[i+j]=g(mix(a[j],b[j],k))}x.putImageData(d,0,0);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return M(0xffffff,{map:t,side:T.DoubleSide,roughness:.4,clearcoat:.25,...o})}
export const G=[leafMat('#0F5B33','#3F9A55'),leafMat('#1F8A42','#7CCB62'),leafMat('#4DB848','#B7EA7A'),leafMat('#8ED14B','#E2F7A0'),leafMat('#FFC531','#FFEFA3')];
// ---------- meshes
export const mesh=(g,m,p,sh=true)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=sh;if(p)o.position.set(...p);return o};
const sph=new T.SphereGeometry(1,40,28),sphL=new T.SphereGeometry(1,20,14);
export const ball=(r,m,p,low)=>{const o=mesh(low?sphL:sph,m,p);Array.isArray(r)?o.scale.set(...r):o.scale.setScalar(r);return o};
export const cyl=(a,b,h,m,p,n=40)=>mesh(new T.CylinderGeometry(a,b,h,n),m,p);
export const tube=(pts,r,m,seg=60)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),seg,r,14),m);
export const capsule=(r,h,m,p)=>mesh(new T.CapsuleGeometry(r,h,10,24),m,p);
export function leafGeo(L,Wd,{bend=.2,fold=.18,nu=12,nv=24}={}){ // lies along +Y, faces +Z
  const p=[],uv=[],ix=[];for(let j=0;j<=nv;j++){const t=j/nv,w=Wd*.5*(t>0&&t<1?Math.sin(Math.PI*t**.72)**.85:0)+.002;
    for(let i=0;i<=nu;i++){const u=i/nu*2-1;p.push(u*w,t*L,fold*Math.abs(u)*w-bend*L*(t-.25)**2);uv.push(i/nu,t)}}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1;ix.push(a,b,c+1,a,c+1,c)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
export const leaf=(L,Wd,m,o)=>mesh(leafGeo(L,Wd,o),m);
export const group=(...a)=>{const g=new T.Group();if(a.length)g.add(...a);return g};
const gt=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.2,'rgba(255,255,255,.55)');g.addColorStop(.5,'rgba(255,255,255,.14)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
export const glow=(c,s,o=1)=>{const p=new T.Sprite(new T.SpriteMaterial({map:gt,color:c,blending:T.AdditiveBlending,depthWrite:false,opacity:o,toneMapped:false}));p.scale.setScalar(s);return p};
const dropM=M('#3DB8FF',{roughness:.05,clearcoat:1,emissive:'#0a6fc0',emissiveIntensity:.35});
export const drop=r=>{const g=new T.SphereGeometry(1,24,20),a=g.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i);if(y>0){const k=y<1?(1-y)**.55/Math.max(Math.sqrt(1-y*y),1e-3):0;a.setXYZ(i,a.getX(i)*k,y*1.65,a.getZ(i)*k)}}g.computeVertexNormals();const o=mesh(g,dropM);o.scale.setScalar(r);return o};
// a photon: bright ball, halo, and a tail that points back along its travel (+Y is forward)
export function photon(r=.12,c='#FFD93B'){const g=group(ball(r,glowM('#FFF3B0'),null,1),glow(c,r*9,.9));
  const t=mesh(new T.ConeGeometry(r*.85,r*13,16,1,true),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.35,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),[0,-r*6.5,0],false);t.rotation.x=Math.PI;g.add(t);g.children[0].castShadow=false;g.tail=t;return g}
export const aim=(o,d)=>o.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());
// ---------- molecules
const mo={O:M('#F2473F',{roughness:.25,clearcoat:.6}),H:M('#F7FAFF',{roughness:.25,clearcoat:.6}),C:M('#3C4350',{roughness:.25,clearcoat:.6}),e:M('#35B7FF',{roughness:.2,emissive:'#1488ff',emissiveIntensity:.7}),p:M('#FF9A2E',{roughness:.2,emissive:'#ff6a00',emissiveIntensity:.45})};
export const mol={
  water(s=1){const g=group(ball(.42,mo.O),ball(.26,mo.H,[-.4,-.3,.05]),ball(.26,mo.H,[.4,-.3,.05]));g.scale.setScalar(s);return g},
  co2(s=1){const g=group(ball(.36,mo.C),ball(.36,mo.O,[-.6,0,0]),ball(.36,mo.O,[.6,0,0]));g.scale.setScalar(s);return g},
  o2(s=1){const g=group(ball(.38,mo.O,[-.3,0,0]),ball(.38,mo.O,[.3,0,0]));g.scale.setScalar(s);return g},
  electron(r=.2){return group(ball(r,mo.e),glow('#3aa8ff',r*7,.8),sign('–',r))},
  proton(r=.24){return group(ball(r,mo.p),glow('#ff8a1e',r*5,.45),sign('+',r))},
  O:()=>ball(.42,mo.O),H:()=>ball(.26,mo.H)};
function sign(s,r){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.font=`700 120px ${F}`;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(s,64,70);
  const p=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,toneMapped:false}));p.scale.setScalar(r*1.7);p.renderOrder=5;return p}
// a sugar: a six-sided ring, glossy gold
export function sugar(s=1,m){const g=group();m??=M('#FFC23A',{roughness:.22,clearcoat:.8,emissive:'#c87400',emissiveIntensity:.25});
  for(let i=0;i<6;i++){const a=i*Math.PI/3,b=a+Math.PI/3,p=V(Math.cos(a),Math.sin(a),0),q=V(Math.cos(b),Math.sin(b),0);g.add(ball(.24,m,p.toArray(),1));
    const c=mesh(new T.CylinderGeometry(.13,.13,1,12),m,p.clone().add(q).multiplyScalar(.5).toArray());aim(c,q.clone().sub(p));g.add(c)}g.scale.setScalar(s);return g}
// ---------- tree: returns a group whose grow(0..1) sets its age
const barkT=(()=>{const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.fillStyle='#8A5A34';x.fillRect(0,0,512,256);for(let i=0;i<420;i++){x.strokeStyle=['#6B4224','#A87443','#5A371D','#97643A'][i%4];x.globalAlpha=.55;x.lineWidth=1.5+rnd(i)*4;const y=rnd(i+9)*256,a=rnd(i+30)*512,l=40+rnd(i+60)*130;x.beginPath();x.moveTo(a,y);x.quadraticCurveTo(a+l/2,y+(rnd(i+7)-.5)*18,a+l,y+(rnd(i+8)-.5)*8);x.stroke()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t})();
const bark=M('#ffffff',{map:barkT,bumpMap:barkT,bumpScale:1.2,roughness:.9}),bark2=M('#E2B98C',{map:barkT,roughness:.85});
export function tree({seed=1,h=3,leafL=.42,leafW=.2,depth=4,n=9,droop=0,roots=false,r0=.2}={}){
  const wood=[],tips=[];let k=seed*100;const q=()=>rnd(k++);
  const limb=(p,d,l,r,lv)=>{const e=p.clone().addScaledVector(d,l),m=p.clone().lerp(e,.5).add(V(q()-.5,0,q()-.5).multiplyScalar(l*.14));
    const cv=new T.QuadraticBezierCurve3(p,m,e),sg=8,g=new T.TubeGeometry(cv,sg,1,14),a=g.attributes.position;
    for(let i=0;i<=sg;i++){const c=cv.getPoint(i/sg),rr=mix(r,r*.62,i/sg)*(lv==depth&&!roots?1+.75*(1-i/sg)**6:1);for(let j=0;j<=14;j++){const o=i*15+j;a.setXYZ(o,c.x+(a.getX(o)-c.x)*rr,c.y+(a.getY(o)-c.y)*rr,c.z+(a.getZ(o)-c.z)*rr)}}
    wood.push(g);if(lv){const j=new T.SphereGeometry(r*.64,14,10);j.translate(e.x,e.y,e.z);wood.push(j)}if(lv<=2)for(let i=0;i<n;i++)tips.push([cv.getPoint(.25+.75*i/n),d.clone()]);if(!lv)return;
    const c=lv>2?3:3;for(let i=0;i<c;i++){const an=(i+q()*.7)*2*Math.PI/c+lv,sp=.55+q()*.35,nd=d.clone().multiplyScalar(1).add(V(Math.cos(an)*sp,.12-droop*(depth-lv)*.25,Math.sin(an)*sp)).normalize();limb(cv.getPoint(.75+.25*q()),nd,l*(.68+q()*.12),r*.6,lv-1)}};
  limb(V(0,0,0),V(.03,1,0),h*.36,r0,depth);
  const g=group(),w=mesh(mergeGeometries(wood),bark);g.add(w);
  const lg=leafGeo(leafL,leafW,{nu:4,nv:7}),im=new T.InstancedMesh(lg,M('#ffffff',{side:T.DoubleSide,roughness:.5}),tips.length);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;
  const cs=['#2F9A46','#4DB848','#6CC94F','#1F8A42','#98D957'].map(c=>new T.Color(c)),o=new T.Object3D(),base=tips.map(([p,d],i)=>{const dir=V(rnd(i+k)-.5,rnd(i+k+9)*.7-.2-droop,rnd(i+k+17)-.5).normalize().multiplyScalar(1.1).add(d);o.position.copy(p);aim(o,dir);o.rotateY(rnd(i+3)*6.3);im.setColorAt(i,cs[Math.floor(rnd(i+k+5)*5)]);return{p:p.clone(),q:o.quaternion.clone(),s:.75+rnd(i+31)*.5}});
  g.add(im);
  if(roots){const rs=[];for(let i=0;i<9;i++){const a=i*.7+q()*.4,p=[],w=.6+q()*.7;for(let j=0;j<6;j++){const d=r0*.7+j*.2*w;p.push(V(Math.cos(a+j*.14)*d*(j?1:.6),.42-j*.3*(1.5-w*.6)-(j?.12:0),Math.sin(a+j*.14)*d))}const cv=new T.CatmullRomCurve3(p),n=22,t=new T.TubeGeometry(cv,n,1,10),u=t.attributes.position;for(let m=0;m<=n;m++){const c=cv.getPointAt(m/n),rr=mix(r0*.66,.018,(m/n)**.6);for(let j=0;j<=10;j++){const o=m*11+j;u.setXYZ(o,c.x+(u.getX(o)-c.x)*rr,c.y+(u.getY(o)-c.y)*rr,c.z+(u.getZ(o)-c.z)*rr)}}t.computeVertexNormals();rs.push(t)}g.add(mesh(mergeGeometries(rs),bark))}
  g.leaves=(f,t=0)=>{base.forEach((b,i)=>{const s=b.s*pop(cl(f*1.6-rnd(i+50)*.6));o.position.copy(b.p);o.quaternion.copy(b.q);o.rotateX(Math.sin(t*1.7+b.p.x*3+i)*.09);o.scale.setScalar(Math.max(s,1e-3));o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.instanceMatrix.needsUpdate=true};
  g.leaves(1);g.tips=tips;g.wood=w;return g}
// ---------- the lion
const glb=await new GLTFLoader().loadAsync('/assets/lion.glb');
export function lion(){ // sits facing +Z; its feet are at y = -2.75; head centre at 0
  const head=glb.scene.clone(true),eyes=[],fur=M('#ffffff',{vertexColors:true,roughness:.6}),tw=M('#FCA634',{roughness:.6}),cream=M('#FFEBC8',{roughness:.65});
  const mm={fur,tawny:tw,brown:M('#4A2412',{roughness:.3,clearcoat:.6}),eye:M('#1A0B05',{roughness:.08,clearcoat:1}),w:glowM('#ffffff'),pink:M('#F6B98A',{roughness:.6}),l0:G[0],l1:G[1],l2:G[2],l3:G[3],l4:G[4]};
  head.traverse(o=>{if(o.isMesh){const n=o.material.name;o.material=mm[n]??o.material;o.castShadow=o.receiveShadow=true;if(n=='eye'||n=='w'){eyes.push([o,o.scale.clone(),n]);o.castShadow=false}if(/^l\d/.test(n))leaves.push(o)}});
  const g=group(),body=group(ball([.82,1.02,.74],tw,[0,-1.62,-.45]),ball([.5,.72,.3],cream,[0,-1.55,.12]));
  for(const s of[-1,1]){body.add(capsule(.2,1.0,tw,[s*.4,-2.05,.2]),ball([.27,.18,.34],tw,[s*.42,-2.6,.36]),ball([.45,.42,.55],tw,[s*.72,-2.35,-.3]),ball([.27,.17,.36],tw,[s*.88,-2.6,.12]))}
  const tail=group(tube([V(.5,-2.4,-.9),V(1.2,-2.35,-1),V(1.6,-1.8,-.9),V(1.55,-1.2,-.8)],.09,tw)),tl=leaf(.75,.4,G[2]);tl.position.set(1.55,-1.25,-.8);tail.add(tl);
  g.add(head,body,tail);g.head=head;g.body=body;g.tail=tail;
  g.pose=(t,{blink=0,nod=0,turn=0,tilt=0}={})=>{const b=Math.max(blink,Math.max(0,1-Math.abs((t%3.1)-2.9)/.09));eyes.forEach(([o,s,n])=>{o.visible=!(n=='w'&&b>.5);o.scale.set(s.x,s.y,s.z);o.scale[o.userData.up??'y']*=1-.9*b});
    head.rotation.set(nod,turn+Math.sin(t*.9)*.05,tilt+Math.sin(t*1.3)*.03);tail.rotation.y=Math.sin(t*2)*.12;body.scale.y=1+Math.sin(t*2.2)*.012};
  return g}
const leaves=[];
// ---------- hummingbird: beak along +X, up is +Y. pose({fly, fold, cold, shut, fluff}) each 0..1
const plume=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,256,256);for(let r=17;r>=-1;r--)for(let i=-1;i<13;i++){const X=i*21+(r%2?10:0),Y=r*15,g=x.createRadialGradient(X,Y,2,X,Y,15);g.addColorStop(0,'#fff');g.addColorStop(.75,'#e8e8e8');g.addColorStop(1,'#8f8f8f');x.fillStyle=g;x.beginPath();x.arc(X,Y,14,0,7);x.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,1.6);return t})();
export function bird(){
  const irid={roughness:.3,metalness:.25,iridescence:1,iridescenceIOR:1.6,clearcoat:.5,map:plume,bumpMap:plume,bumpScale:.8,envMapIntensity:.9};
  const m={back:M('#12B886',irid),head:M('#0FA3A0',irid),throat:M('#F0327A',{...irid,emissive:'#7a0030',emissiveIntensity:.25}),belly:M('#FFF6E6',{map:plume,bumpMap:plume,bumpScale:.6,roughness:.7}),wing:M('#2B7A6E',{side:T.DoubleSide,roughness:.4,iridescence:.8}),beak:M('#22262E',{roughness:.3,clearcoat:.6}),eye:M('#120A08',{roughness:.06,clearcoat:1}),lid:M('#0C7F7D',{roughness:.6})},base=Object.fromEntries(Object.entries(m).map(([k,v])=>[k,v.color.clone()])),ice={back:'#7FA9C9',head:'#8DB6D3',throat:'#B7A3C6',belly:'#DCEBF6',wing:'#6F93AE',beak:'#4A5866',eye:'#120A08',lid:'#7C9DB8'};
  const g=group(),torso=group(),tilt=.92;torso.rotation.z=tilt;const back=ball([.74,.43,.42],m.back),belly=ball([.62,.37,.375],m.belly,[.03,-.1,0]);torso.add(back,belly);g.add(torso);
  const head=group(ball([.33,.31,.3],m.head),ball([.25,.2,.25],m.throat,[.05,-.17,0]));head.position.set(.5,.72,0);
  const bk=mesh(new T.CylinderGeometry(.012,.05,1.05,14),m.beak,[.8,-.02,0]);bk.rotation.z=-Math.PI/2;head.add(bk);const eyes=[],lids=[];
  for(const s of[-1,1]){const e=group(ball(.085,m.eye),ball(.026,glowM('#fff'),[.03,.035,s*.07],1));e.position.set(.14,.05,s*.255);const l=ball([.1,.095,.05],m.lid,[.14,.05,s*.275]);const ln=tube([V(.06,.035,s*.318),V(.14,.005,s*.33),V(.22,.035,s*.312)],.012,m.eye,12);const w=ball([.05,.03,.02],m.belly,[.05,.13,s*.26],1);eyes.push(e);lids.push(l,ln);head.add(e,l,ln,w)}g.add(head);
  const tail=group();for(let i=0;i<5;i++){const f=leaf(.75,.2,m.wing,{bend:.05,fold:.05,nu:6,nv:12});f.rotation.set((i-2)*.13,Math.PI/2,0,'YXZ');tail.add(f)}tail.position.set(-.42,-.5,0);tail.rotation.z=Math.PI-.72;g.add(tail);
  const fan=(mm)=>{const w=group();for(let i=0;i<9;i++){const k=i/8,f=leaf(mix(1.35,.62,k),.24,mm,{bend:.04,fold:.06,nu:5,nv:12});f.rotation.set(Math.PI/2,0,-k*1.25-.05,'XYZ');f.position.set(-k*.12,0,0);w.add(f)}return w}; // spreads towards +Z
  const wings=[-1,1].map(s=>{const p=group();p.position.set(.2,.36,s*.3);const solid=fan(m.wing);p.add(solid);const gm=M('#7FD8CB',{side:T.DoubleSide,transparent:true,opacity:.16,depthWrite:false,roughness:.4}),gh=[0,1,2,3,4].map(()=>{const q=fan(gm);q.traverse(o=>o.castShadow=false);p.add(q);return q});if(s<0)p.scale.z=-1;g.add(p);return{p,solid,gh,s}});
  const closed=group();for(const s of[-1,1])for(let i=0;i<7;i++){const f=leaf(1.42-i*.1,.27,m.wing,{bend:-.1*s,fold:.05*s,nu:5,nv:14});f.position.set(.42-i*.05,.17-i*.055,s*(.4+i*.012));f.rotation.set(0,s*.1,Math.PI/2+(i-3)*.045);closed.add(f)}torso.add(closed);
  const feet=group();for(const s of[-1,1])feet.add(tube([V(-.02,-.5,s*.12),V(.02,-.66,s*.12),V(.1,-.74,s*.12)],.022,m.beak,12));g.add(feet);
  const hm=M('#FF2D45',{emissive:'#ff1030',emissiveIntensity:1.3,roughness:.3,transparent:true,depthTest:false}),hh=heart(.17,hm);hh.position.set(.16,.12,0);hh.renderOrder=6;hh.traverse(o=>o.renderOrder=6);const hg=glow('#ff3048',1.3,.8);hg.material.depthTest=false;hh.add(hg);hh.visible=false;g.add(hh);g.heart=hh;
  Object.assign(g,{head,wings,torso,tail,m});
  g.pose=(t,{fly=0,fold=0,cold=0,shut=0,fluff=0,shiver=0}={})=>{for(const k in m)m[k].color.copy(base[k]).lerp(new T.Color(ice[k]),cold);m.throat.emissiveIntensity=.25*(1-cold);
    const f=1+fluff*.24;torso.scale.set(1+fluff*.03,f,f);head.rotation.z=fold*.5*fluff+Math.sin(t*1.3)*.04*(1-cold);head.position.y=.72-fluff*.03;eyes.forEach(e=>e.visible=shut<.5);lids.forEach(l=>l.visible=shut>=.5);
    const j=shiver*Math.sin(t*95)*.02;torso.position.set(j,0,j);
    wings.forEach(w=>{const a=Math.sin(t*41);w.gh.forEach((q,i)=>{q.visible=fly>.5;q.rotation.x=-1.05+i*.5+Math.sin(t*37+i)*.12;q.rotation.y=Math.sin(t*23+i)*.1});
      w.solid.visible=!fold;w.solid.rotation.set(-a*1.05*fly-.1,0,0)});closed.visible=!!fold;closed.rotation.x=shiver*Math.sin(t*88)*.05;
    feet.visible=!fly};
  return g}
export function heart(r,m){const s=new T.Shape();s.moveTo(0,-1);s.bezierCurveTo(-.35,-.55,-1.1,-.15,-1.05,.45);s.bezierCurveTo(-1,.95,-.3,1.05,0,.5);s.bezierCurveTo(.3,1.05,1,.95,1.05,.45);s.bezierCurveTo(1.1,-.15,.35,-.55,0,-1);const g=new T.ExtrudeGeometry(s,{depth:.35,bevelEnabled:true,bevelThickness:.22,bevelSize:.16,bevelSegments:6,curveSegments:24});g.translate(0,0,-.17);const o=mesh(g,m);o.scale.setScalar(r);return group(o)}
// trumpet flower, mouth towards -X
export function trumpet(c='#FF5A3C',c2='#FFB347'){const p=[];for(let i=0;i<=16;i++){const k=i/16;p.push(new T.Vector2(.07+.05*k+.42*k**5,k*1.25))}const g=mesh(new T.LatheGeometry(p,40),M(c,{side:T.DoubleSide,roughness:.45,clearcoat:.3})),o=group(g,ball([.13,.18,.13],M('#3E9A45'),[0,-.03,0]));for(let i=0;i<5;i++){const a=i*1.257,f=leaf(.42,.36,M(c,{side:T.DoubleSide,roughness:.45}),{bend:.6});f.position.set(Math.cos(a)*.42,1.2,Math.sin(a)*.42);f.rotation.order='YXZ';f.rotation.set(1.25,Math.PI/2-a,0);o.add(f)}for(let i=0;i<4;i++)o.add(tube([V(0,.6,0),V(Math.cos(i*1.6)*.06,1.45,Math.sin(i*1.6)*.06)],.014,M(c2),10));const w=group(o);o.rotation.z=Math.PI/2;w.f=o;return w}
// ---------- backgrounds
export function sky(...stops){const c=document.createElement('canvas');c.width=16;c.height=512;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,512);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));x.fillStyle=g;x.fillRect(0,0,16,512);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
export function stars(n=500,r=60){const p=[],c=[];for(let i=0;i<n;i++){const v=V(rnd(i)-.5,rnd(i+900)-.5,rnd(i+1800)-.5).normalize().multiplyScalar(r);p.push(v.x,v.y,v.z);const b=.4+rnd(i+77)*.6;c.push(b,b,b)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));return new T.Points(g,new T.PointsMaterial({size:4,sizeAttenuation:false,vertexColors:true,map:gt,transparent:true,depthWrite:false}))}
// ---------- camera and words on screen
export const look=(p,q,f=36)=>{cam.fov=f;cam.position.set(...p);cam.up.set(0,1,0);cam.lookAt(...q);cam.updateProjectionMatrix();cam.updateMatrixWorld()};
export const light=(p,k=2.2,c='#fff0d8',e=.55,r=.8,rc='#bfe8ff')=>{key.position.set(...p);key.intensity=k;key.color.set(c);rim.position.set(-p[0],p[1]*.6,-Math.abs(p[2]));rim.intensity=r;rim.color.set(rc);S.environmentIntensity=e};
export const ui=[];   // drawn after the 3D picture
export const tag=(o,text,{k=1,dx=0,dy=-90,c='#0b3b30',bg='#fff',size=46}={})=>{if(k<=0)return;const v=(o.isVector3?o.clone():o.getWorldPosition(V(0,0,0))).project(cam);ui.push({x:(v.x+1)*W/2+dx,y:(1-v.y)*H/2+dy,text,k,c,bg,size,ax:(v.x+1)*W/2,ay:(1-v.y)*H/2})};
export const paint=fn=>ui.push({fn});   // fn(ctx) draws anything else on top
export const big=(text,y,{k=1,size=150,c='#fff',s='#07342c'}={})=>{if(k>0)ui.push({big:1,x:W/2,y,text,k,size,c,s})};
export {T};
