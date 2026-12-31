// A test of the "realistic but animated" look: a real surface up close, then a cutaway of what's under it. Not an episode: never approve or post it.
import {T,V,M,leaf,leafMat,ball,cyl,mesh,tube,group,glow,mol,bird,look,light,tag,paint,cl,mix,ez,out,pop,ramp,rnd,S} from '/engine/kit.js';
export const captions='small';
const add=(g,o)=>{g.add(o);return o};
const cv=n=>{const c=document.createElement('canvas');c.width=c.height=n;return[c,c.getContext('2d')]};
const dark=(()=>{const[c,x]=cv(512),g=x.createRadialGradient(256,230,20,256,256,380);g.addColorStop(0,'#1d241a');g.addColorStop(1,'#020302');x.fillStyle=g;x.fillRect(0,0,512,512);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
const vignette=()=>paint(x=>{const v=x.createRadialGradient(540,900,380,540,960,1180);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.82)');x.fillStyle=v;x.fillRect(0,0,1080,1920)});
const chip=(o,text,k,dx=0,dy=-70)=>tag(o,text,{k,dx,dy,size:36,bg:'#111c',c:'#fff'});
// ---------- leaf skin: pillowy cells with creases between them and raised veins. returns colour and height textures
function skin(cells,veins,seed=1){const N=1536,[hc,h]=cv(N),[cc,c]=cv(N),u=N/cells;h.fillStyle='#000';h.fillRect(0,0,N,N);h.globalCompositeOperation='lighten';
  for(let j=-1;j<=cells;j++)for(let i=-1;i<=cells;i++){const k=seed+i*57+j*131,x=(i+.5+(rnd(k)-.5)*.8)*u,y=(j+.5+(rnd(k+7)-.5)*.8)*u,r=u*(.9+rnd(k+3)*.25),g=h.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#c8c8c8');g.addColorStop(.55,'#a0a0a0');g.addColorStop(1,'#000');h.fillStyle=g;h.beginPath();h.ellipse(x,y,r,r*(1.1+rnd(k+9)*.5),rnd(k+5)*3,0,7);h.fill()}
  h.globalCompositeOperation='source-over';const line=(x,pts,w,col,blur)=>{x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.shadowColor=col;x.shadowBlur=blur;x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a*N,b*N):x.moveTo(a*N,b*N));x.stroke();x.shadowBlur=0};
  c.fillStyle='#2f7a2c';c.fillRect(0,0,N,N);for(let i=0;i<260;i++){c.globalAlpha=.07;c.fillStyle=i%2?'#6fb04a':'#174a1c';c.beginPath();c.arc(rnd(i+seed)*N,rnd(i+40+seed)*N,40+rnd(i+80)*150,0,7);c.fill()}
  c.globalAlpha=.85;c.globalCompositeOperation='multiply';c.drawImage(hc,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;
  for(const[pts,w]of veins){line(h,pts,w*N,'#ffffff',w*N*.8);line(c,pts,w*N*.9,'#7dbb58',w*N*.4)}
  const tex=(cnv,srgb)=>{const t=new T.CanvasTexture(cnv);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};return{map:tex(cc,1),bumpMap:tex(hc)}}
const dome=(x,y)=>-.035*x*x-.012*y*y;
function patch(w,hh,cells,veins,seed,bump=5){const g=new T.PlaneGeometry(w,hh,90,120),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,dome(p.getX(i)*9/w,p.getY(i)*9/w)*w/9);g.computeVertexNormals();
  return mesh(g,M('#fff',{...skin(cells,veins,seed),bumpScale:bump,roughness:.42,clearcoat:.35,clearcoatRoughness:.4,sheen:.2,sheenColor:new T.Color('#d8f0a8'),envMapIntensity:.4}))}
const guardM=M('#a6d868',{roughness:.22,clearcoat:.9,emissive:'#3c6a14',emissiveIntensity:.25}),poreM=M('#040a04',{roughness:.9}),chloM=M('#2c7a2a',{roughness:.4});
function stoma(s=1,detail=false){const g=group(),pore=add(g,ball([.075,.2,.03],poreM,[0,0,-.005])),G=[-1,1].map(d=>{const o=group(mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(V(0,-.25,0),V(d*.26,0,.02),V(0,.25,0)),24,.062,12),guardM));
    if(detail)for(let i=0;i<7;i++){const k=(i+.5)/7,y=mix(-.19,.19,k),x=d*.13*(1-(2*k-1)**2)*1.02;o.add(ball([.02,.028,.012],chloM,[x+d*.012,y,.058]))}g.add(o);return o});
  g.open=k=>{G.forEach(o=>o.scale.x=mix(.38,1,k));pore.scale.x=.075*mix(.12,1,k)};g.scale.setScalar(s);g.open(0);return g}
const dew=M('#ffffff',{roughness:.02,metalness:0,clearcoat:1,transparent:true,opacity:.22,envMapIntensity:3});
// ---------- cells for the cutaway
const cellM=(c,e=.18)=>M(c,{roughness:.28,clearcoat:.7,clearcoatRoughness:.3,emissive:c,emissiveIntensity:e,sheen:.4});
// ---------- a more lifelike hummingbird: finer feathers, natural colours, lit like a wildlife photo. paint(cold, opacity) after pose()
const NAT={back:'#12804a',head:'#0e6e56',throat:'#b3123f',belly:'#cfcabb',wing:'#39504a',beak:'#15171c',eye:'#0c0806',lid:'#0c5a50'},ICE={back:'#5f86a8',head:'#6c93b3',throat:'#8f7fa8',belly:'#c5d6e4',wing:'#55748f',beak:'#3a4654',eye:'#0c0806',lid:'#5f86a8'};
function realBird(){const b=bird(),t=b.m.back.map.clone();t.repeat.set(5,4);t.needsUpdate=true;for(const k of['back','head','throat','belly']){Object.assign(b.m[k],{map:t,bumpMap:t,bumpScale:1.5,metalness:k=='belly'?0:.5,roughness:k=='belly'?.75:.3});b.m[k].needsUpdate=true}
  b.wings.forEach(w=>w.gh[0].children[0].material.opacity=.07);b.paint=(cold,op)=>{for(const k in NAT){const m=b.m[k];m.color.set(NAT[k]).lerp(new T.Color(ICE[k]),cold);if(k!='eye'&&k!='beak'){const tr=op<.999;if(m.transparent!=tr){m.transparent=tr;m.needsUpdate=true}m.opacity=op;m.depthWrite=!tr}}};return b}
const bokehTex=(a,b,c)=>{const[cn,x]=cv(512),g=x.createRadialGradient(256,200,30,256,256,400);g.addColorStop(0,a);g.addColorStop(.6,b);g.addColorStop(1,c);x.fillStyle=g;x.fillRect(0,0,512,512);const t=new T.CanvasTexture(cn);t.colorSpace=T.SRGBColorSpace;return t},wood=bokehTex('#3c5a2a','#16260f','#040704'),dusk=bokehTex('#1a2444','#0a1022','#020308');
function bokeh(g){const o=add(g,group());for(let i=0;i<34;i++){const p=glow(['#b7e07a','#f6e7a0','#5fae55','#ffffff'][i%4],1.2+rnd(i)*2.4,.1+rnd(i+5)*.16);p.position.set((rnd(i+1)-.5)*14,(rnd(i+2)-.5)*18,-6-rnd(i+3)*6);o.add(p)}return o}
function organ(){const m=M('#8a1620',{roughness:.16,clearcoat:1,emissive:'#6a0a12',emissiveIntensity:.45}),v=M('#d0484e',{roughness:.25,clearcoat:.9,emissive:'#7a1418',emissiveIntensity:.3}),bl=M('#4668b8',{roughness:.25,clearcoat:.9,emissive:'#1a2a6a',emissiveIntensity:.3}),geo=new T.SphereGeometry(1,40,32),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=(y<0?1+y*.5:1-.15*y)*(1+.05*Math.sin(6*y+3*x)+.04*Math.sin(5*z+2));p.setXYZ(i,x*k+(y<0?-.12*y*y:0),y,z*k)}geo.computeVertexNormals();
  const g=group(),body=mesh(geo,m);body.scale.set(.15,.19,.13);g.add(body,ball([.075,.06,.065],m,[-.075,.165,0]),ball([.07,.055,.06],m,[.085,.155,.01]),tube([V(.01,.14,0),V(.03,.3,0),V(-.06,.37,0),V(-.16,.31,0)],.036,v,24),tube([V(-.04,.14,.03),V(-.03,.27,.06),V(.1,.31,.05)],.03,bl,24),tube([V(-.03,.13,.118),V(.04,0,.127),V(.0,-.13,.085)],.011,v,16),tube([V(.03,.06,.125),V(.09,-.02,.1),V(.08,-.1,.07)],.008,v,16));return g}
// ---------- feathers: a shaft, fine barbs and a darker tip; quill hangs down from its own origin
const quill=(()=>{const sh=new T.Shape();sh.moveTo(.5,1);sh.bezierCurveTo(.05,.98,-.05,.35,.5,0);sh.bezierCurveTo(1.05,.35,.95,.98,.5,1);const q=new T.ShapeGeometry(sh,20);q.translate(-.5,-1,0);return q})();
const barbsOn=(x,W,H,a,b,al)=>{for(let i=0;i<70;i++){const y=i/70*H;x.globalAlpha=al;x.strokeStyle=i%2?a:b;x.lineWidth=2;for(const s of[-1,1]){x.beginPath();x.moveTo(W/2,y);x.quadraticCurveTo(W/2+s*W*.3,y-H*.02,W/2+s*W*.5,y-H*.13);x.stroke()}}x.globalAlpha=1};
const barbs=(()=>{const c=document.createElement('canvas');c.width=256;c.height=512;const x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,256,512);barbsOn(x,256,512,'#fff','#000',.5);x.strokeStyle='#fff';x.lineWidth=7;x.beginPath();x.moveTo(128,0);x.lineTo(128,470);x.stroke();return new T.CanvasTexture(c)})();
function plumeTex(base,mid,tip){const c=document.createElement('canvas');c.width=256;c.height=512;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,base);g.addColorStop(.45,mid);g.addColorStop(.8,mid);g.addColorStop(1,tip);x.fillStyle=g;x.fillRect(0,0,256,512);barbsOn(x,256,512,'#ffffff','#000000',.16);x.strokeStyle='#e8ffe8';x.globalAlpha=.55;x.lineWidth=4;x.beginPath();x.moveTo(128,40);x.lineTo(128,512);x.stroke();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export default {
surface(g,{D}){const leaf=add(g,patch(9,12,44,[[[[.5,0],[.52,.3],[.48,.62],[.5,1]],.022],[[[.5,.22],[.2,.42],[0,.47]],.011],[[[.5,.4],[.8,.58],[1,.62]],.011],[[[.49,.66],[.24,.84],[.08,.96]],.009],[[[.51,.1],[.8,.2],[1,.22]],.009]],3)),st=[];
  for(let j=0;j<11;j++)for(let i=0;i<8;i++){const k=i*17+j*29,x=(i-3.5+(rnd(k)-.5)*.7)*1.05,y=(j-5+(rnd(k+3)-.5)*.7)*1.02;if(Math.abs(x)<.38)continue;const s=stoma(.62+rnd(k+5)*.2);s.position.set(x,y,dome(x,y)+.03);s.rotation.z=(rnd(k+9)-.5)*1.1;g.add(s);st.push([s,rnd(k+11)])}
  for(let i=0;i<5;i++){const r=.1+rnd(i+60)*.14,x=(rnd(i+61)-.5)*5.5,y=(rnd(i+62)-.5)*8,o=ball([r,r,r*.6],dew,[x,y,dome(x,y)+r*.25]);o.castShadow=false;g.add(o)}
  return t=>{S.background=dark;light([-5,4,6],2.2,'#fff2d8',.3,1.4,'#b8e0ff');st.forEach(([s,p])=>s.open(.5+.5*Math.sin(t*1.6+p*6.3)));look([mix(.9,.3,t/D),mix(-2.2,-1.2,t/D),mix(10.5,7.2,ez(t/D))],[0,mix(.2,.6,t/D),0]);vignette()}},
close(g,{at,D}){const leaf=add(g,patch(3,4,13,[[[[.08,0],[.12,.5],[.06,1]],.03]],9,10)),s=stoma(1.5,true);s.position.set(.15,0,.02);g.add(s);const o2=[[-.75,1.1,.7],[1,-1.25,.75],[.95,1.35,.6],[-.6,-1.3,.8]].map(([x,y,k],i)=>{const q=stoma(k);q.position.set(x,y,dome(x*3,y*3)/3+.02);q.rotation.z=i*.7-.6;g.add(q);return q});
  const puff=[...Array(10)].map(()=>{const p=glow('#dff4ff',.5,.0);g.add(p);return p}),a=at('open'),b=at('close');
  return t=>{S.background=dark;light([-4,3,5],2.3,'#fff2d8',.3,1.6,'#b8e0ff');const k=ez(ramp(t,a-.25,a+.25))*(1-ez(ramp(t,b-.15,b+.2)));s.open(k);o2.forEach((q,i)=>q.open(k*(i%2?.9:.7)));
    puff.forEach((p,i)=>{const q=(t*.8+i/10)%1;p.position.set(.15+Math.sin(i*2.4+q*3)*.12*q,(rnd(i)-.5)*.3+q*.3,.1+q*1.3);p.scale.setScalar(.25+q*.6);p.material.opacity=.1*k*Math.sin(Math.PI*q)});
    look([mix(.7,.35,t/D),mix(-.9,-.6,t/D),mix(3.3,2.3,ez(t/D))],[.15,0,0]);vignette()}},
cut(G0,{at,D,line}){const g=add(G0,group());g.scale.set(1.12,1.32,1);const bk=mesh(new T.PlaneGeometry(11,12),M('#4a6a40',{map:skin(22,[],5).map,roughness:.9,envMapIntensity:.1}),[0,.3,-1.05],false);g.add(bk);const pale=cellM('#d3e8a6',.1),pal=cellM('#3f9a35',.07),spo=cellM('#63b04a',.07),wax=M('#c7e58a',{roughness:.1,clearcoat:1}),gd=cellM('#a6d868',.22);
  for(const s of[-1,1])g.add(mesh(new T.BoxGeometry(5.6,.1,1.5),wax,[0,2.62,0]));
  for(let i=0;i<10;i++)g.add(ball([.29,.2,.62],pale,[(i-4.5)*.56+(rnd(i)-.5)*.04,2.36,0]));
  for(let z=0;z<2;z++)for(let i=0;i<13;i++){const x=(i-6)*.43+(z?.21:0),o=mesh(new T.CapsuleGeometry(.19,.95,8,18),pal,[x,1.42+(rnd(i+z*20)-.5)*.08,z?-.42:.2]);g.add(o);if(!z)for(let j=0;j<7;j++)o.add(ball([.05,.075,.025],chloM,[(rnd(i*9+j)-.5)*.2,(j-3)*.17+(rnd(i+j)-.5)*.05,.17]))}
  const blobs=[];for(let i=0;i<260&&blobs.length<52;i++){const x=(rnd(i+200)-.5)*5.3,y=mix(-1.25,.6,rnd(i+300)),r=.2+rnd(i+400)*.2;if(Math.abs(x)<.42&&y<-.1)continue;if(Math.hypot(x-1.2,y+.3)<.8)continue;if(blobs.some(b=>Math.hypot(b[0]-x,b[1]-y)<b[2]+r-.03))continue;blobs.push([x,y,r]);const o=ball([r,r*(.85+rnd(i)*.3),r*1.6],spo,[x,y,(rnd(i+500)-.5)*.3]);g.add(o);for(let j=0;j<3;j++)o.add(ball([.16,.2,.06],chloM,[(rnd(i*7+j)-.5)*1.1,(rnd(i*5+j)-.5)*1.1,.93]))}
  const vein=add(g,group());vein.position.set(1.2,-.3,0);for(let i=0;i<11;i++){const a=i/11*6.28;vein.add(ball([.15,.15,.6],pale,[Math.cos(a)*.56,Math.sin(a)*.56,0]))}
  const xy=M('#8fc4ee',{roughness:.2,clearcoat:.8,emissive:'#2a6aa8',emissiveIntensity:.3}),ph=M('#f2b877',{roughness:.3,clearcoat:.6,emissive:'#a8601a',emissiveIntensity:.25});
  [[0,.2,.17],[-.24,.1,.13],[.24,.1,.13],[-.1,.36,.1],[.12,.37,.1]].forEach(([x,y,r])=>{const o=mesh(new T.CylinderGeometry(r,r,1.5,24,1,true),xy,[x,y,0]);o.rotation.x=Math.PI/2;o.material.side=T.DoubleSide;vein.add(o)});
  for(let i=0;i<8;i++){const o=cyl(.075,.075,1.5,ph,[(i%4-1.5)*.17,-.12-Math.floor(i/4)*.17,0],16);o.rotation.x=Math.PI/2;vein.add(o)}
  for(let i=0;i<10;i++){const x=(i-4.5)*.56;if(Math.abs(x)<.5)continue;g.add(ball([.29,.19,.62],pale,[x,-1.62,0]))}
  for(const s of[-1,1])g.add(mesh(new T.BoxGeometry(2.3,.09,1.5),wax,[s*1.66,-1.86,0]));
  const G=[-1,1].map(s=>add(g,ball([.2,.21,.6],gd)));G.forEach((o,i)=>{for(let j=0;j<4;j++)o.add(ball([.2,.2,.05],chloM,[(i?-.25:.25),(j-1.5)*.42,.98]))});
  const co=[...Array(7)].map(()=>add(g,mol.co2(.1))),wm=M('#5ccaff',{roughness:.05,clearcoat:1,emissive:'#1a7ac8',emissiveIntensity:.5}),wa=[...Array(12)].map(()=>add(g,ball(.055,wm,null,1)));
  const path=new T.CatmullRomCurve3([V(0,-3.4,.5),V(.05,-2.2,.45),V(0,-1.6,.4),V(-.05,-.9,.45),V(-.5,-.2,.6),V(-.9,.5,.65),V(-1.1,1.2,.5)]),out2=new T.CatmullRomCurve3([V(.9,.6,.6),V(.4,-.2,.55),V(.05,-.9,.45),V(0,-1.6,.4),V(-.1,-2.4,.5),V(.3,-3.5,.6)]);
  const air=at('air')-.3,wat=at('water')-.2,sh=at('shuts')-.1,nm=at('stomata')-.2;
  return t=>{S.background=dark;light([-4,5,7],2.3,'#fff0d6',.35,1.5,'#b8dcff');const open=ez(ramp(t,.3,.9))*(1-ez(ramp(t,sh,sh+.35))),gap=mix(.2,.37,open);G.forEach((o,i)=>{o.position.set((i?1:-1)*gap,-1.62,0);o.scale.x=.2*mix(1,.82,open)});
    co.forEach((o,i)=>{const q=(t-air)*.3-i*.09,inn=q>0&&q<1&&(t<sh||q>.45);o.visible=q>-.3&&(q<1.05);const p=path.getPoint(cl(inn?q:Math.min(q,.2+.02*Math.sin(t*5+i)),0,1));o.position.set(p.x+Math.sin(t*2+i)*.05+(i%3-1)*.07,p.y,p.z);o.rotation.set(t+i,t*.7,i);o.scale.setScalar(.1*(q>.9?cl((1.05-q)/.15):1))});
    wa.forEach((o,i)=>{const q=(t-wat)*.38-i*.06,stuck=t>sh&&q<.62;o.visible=q>0&&q<1;const p=out2.getPoint(cl(stuck?Math.min(q,.42+.02*Math.sin(t*6+i)):q,0,1));o.position.set(p.x+(i%3-1)*.06+Math.sin(t*3+i)*.03,p.y,p.z)});
    look([mix(.9,.15,t/D),mix(.9,-1,t/D),mix(9.4,7.6,ez(t/D))],[0,mix(.9,-.9,t/D),0]);vignette();
    chip(V(.37,-1.62,.7),'stoma',ramp(t,nm,nm+.2)*(1-ramp(t,air+.6,air+.8)),110,40);chip(V(-1.3,-.4,.7),'air space',ramp(t,air+.5,air+.7)*(1-ramp(t,wat-.3,wat-.1)),-10,-10);chip(V(.37,-1.62,.7),'shut',ramp(t,sh+.3,sh+.5),120,40)}},
feathers(g,{at,D}){const F=[],mats=[['#0b5a3c','#22b877','#083c30'],['#0d664a','#3ccf7c','#0a4434'],['#0a5a55','#25b5a0','#073a3c'],['#7a0c2e','#e0245e','#4a0820']].map(c=>M('#fff',{map:plumeTex(...c),bumpMap:barbs,bumpScale:2,roughness:.34,metalness:.3,sheen:1,sheenColor:new T.Color(c[1]),clearcoat:.25,side:T.DoubleSide,envMapIntensity:.9}));
  for(let j=0;j<19;j++)for(let i=0;i<11;i++){const k=i*13+j*31,x=(i-5+(j%2?.5:0))*.5+(rnd(k)-.5)*.07,y=4.4-j*.4,ruby=y<-2.2+Math.abs(x)*.55,f=mesh(quill,mats[ruby?3:k%3]);f.scale.set(.66+rnd(k+2)*.1,1.05+rnd(k+3)*.2,1);f.position.set(x,y,dome(x,y)*1.6+j*.014);f.rotation.set(.22,0,(rnd(k+4)-.5)*.2);g.add(f);F.push([f,rnd(k+6),f.position.z])}
  const n=at('twelve');
  return t=>{S.background=dark;light([-5,5,6],2.5,'#fff2d8',.45,1.8,'#c8e8ff');const thump=Math.abs(Math.sin(t*Math.PI*9));F.forEach(([f,p,z])=>{f.rotation.x=.22+.035*Math.sin(t*3+p*6)+.02*thump;f.position.z=z+.025*thump*Math.exp(-((f.position.x)**2+(f.position.y+.2)**2)/3)});
    look([mix(-.8,-.2,t/D),mix(-1.6,-.9,t/D),mix(8.6,5.6,ez(t/D))],[0,mix(.4,0,t/D),0]);vignette();chip(V(0,-.2,.4),'1,200 beats a minute',ramp(t,n,n+.2),0,360)}},
chest(G0,{at,D,line}){const g=add(G0,group()),wet=(c,e=.3)=>M(c,{roughness:.18,clearcoat:1,emissive:c,emissiveIntensity:e});
  const bk=mesh(new T.PlaneGeometry(12,14),M('#7a2a2c',{map:skin(18,[],8).map,roughness:.9,envMapIntensity:.1}),[0,0,-1.3],false);g.add(bk);
  const fm=M('#fff',{map:plumeTex('#0b5a3c','#22b877','#083c30'),roughness:.34,metalness:.3,side:T.DoubleSide});for(let i=0;i<10;i++){const f=mesh(quill,fm);f.scale.set(.75,1.5,1);f.position.set(-3.6+i*.72,3.4+(i%2)*.05,.3);f.rotation.set(-1.2,0,Math.PI/2+.12);g.add(f)}
  g.add(mesh(new T.BoxGeometry(6.4,.16,1.4),wet('#e9b3a2',.12),[0,3,0]),mesh(new T.BoxGeometry(6.4,.1,1.4),wet('#f3dba0',.15),[0,2.86,0]));
  const mus=wet('#8f2326',.22);for(let j=0;j<5;j++)for(let i=0;i<3;i++){const o=mesh(new T.CapsuleGeometry(.125,2.1,6,16),mus,[(i-1)*2.2+(j%2?.6:-.3),2.62-j*.25,.1+(j%2)*.08]);o.rotation.z=Math.PI/2;g.add(o)}
  const bone=M('#efe4cc',{roughness:.45,clearcoat:.3});for(let i=0;i<5;i++)g.add(ball([.3,.17,.7],bone,[(i-2)*1.25,1.25-Math.abs(i-2)*.16,0]));
  const lung=M('#e69aa2',{roughness:.5,clearcoat:.4,emissive:'#7a2a34',emissiveIntensity:.25});for(const s of[-1,1])for(let i=0;i<9;i++)g.add(ball(.36+rnd(i+s)*.2,lung,[s*(1.75+rnd(i*3+s)*.7),.3-i*.3+rnd(i)*.2,-.5+rnd(i+9)*.3]));
  const h=organ();h.scale.setScalar(6.2);h.position.set(.1,-1.25,0);h.rotation.z=.15;g.add(h);
  const cells=[...Array(14)].map(()=>{const o=ball([.07,.07,.03],wet('#e0282c',.5),null,1);g.add(o);return o}),ao=new T.CatmullRomCurve3([V(.1,-.4,0),V(.3,.55,0),V(-.3,1,0),V(-.9,.62,0),V(-1.6,.2,.3),V(-2.6,-.4,.6)]);
  const nt=line(1)-.05,sl=at('slows'),big=at('biggest')-.1,ph=[0];for(let i=1;i<1400;i++){const u=i/60;ph.push(ph[i-1]+mix(8,.67,ez(ramp(u,sl-.2,sl+1.2)))/60)}
  return t=>{const cold=ez(ramp(t,sl+.3,D)),night=ez(ramp(t,nt,nt+.5));S.background=dark;light([-4,5,7],mix(2.4,1.7,night),night>.5?'#c4d4ff':'#fff0d6',.4,mix(1.6,2,night),night>.5?'#7fa0ff':'#ffd0c0');
    const P=ph[Math.min(1399,Math.round(t*60))],f=P%1,beat=f<.35?Math.sin(f/.35*Math.PI):0;h.scale.setScalar(6.2*(1+.1*beat));
    cells.forEach((o,i)=>{const q=(P*.22+i/14)%1,p=ao.getPoint(q);o.position.set(p.x,p.y+(i%3-1)*.04,p.z+.32);o.rotation.set(P*3+i,i,0);o.visible=false});
    look([mix(.8,.1,t/D),mix(1.2,-.6,ez(t/2.5)),mix(11.5,9.4,ez(t/D))],[0,mix(1.6,-.6,ez(t/2.5)),0]);vignette();
    if(cold>0)paint(x=>{x.fillStyle=`rgba(40,90,200,${.2*cold})`;x.fillRect(0,0,1080,1920)});
    chip(V(1.2,2.3,.4),'flight muscle',ramp(t,.5,.7)*(1-ramp(t,2,2.2)),60,-10);chip(V(.9,-.9,.9),'heart',ramp(t,big,big+.2)*(1-ramp(t,nt-.3,nt-.1)),150,-60);chip(V(0,-2.4,.9),'about 40 beats a minute',ramp(t,sl+1,sl+1.2),0,120)}}
};
