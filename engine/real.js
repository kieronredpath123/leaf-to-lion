// The "realistic but animated" look: real-looking surfaces up close and cutaways of what is under them.
// Textures, cells, feathers, a heart, the dark backdrop, small labels. docs/realistic-sample-shots.js is where these began.
import {T,V,M,ball,mesh,tube,group,glow,tag,paint,cl,mix,ez,ramp,rnd,S} from './kit.js';
export const add=(g,o)=>{g.add(o);return o};
export const cv=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const tex=(c,srgb=1)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
// ---------- backdrop, dark corners, labels
export const backdrop=(a,b)=>{const[c,x]=cv(512),g=x.createRadialGradient(256,230,20,256,256,380);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,512,512);return tex(c)};
export const BG={leaf:backdrop('#1d241a','#020302'),flesh:backdrop('#2a1414','#040202'),night:backdrop('#101a30','#010204'),day:backdrop('#3c5a2a','#040704')};
export const vignette=(k=.82)=>paint(x=>{const v=x.createRadialGradient(540,900,380,540,960,1180);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,`rgba(0,0,0,${k})`);x.fillStyle=v;x.fillRect(0,0,1080,1920)});
export const tint=(rgb,k)=>{if(k>0)paint(x=>{x.fillStyle=`rgba(${rgb},${k})`;x.fillRect(0,0,1080,1920)})};
export const chip=(o,text,k,dx=0,dy=-70,size=36)=>tag(o,text,{k,dx,dy,size,bg:'#111c',c:'#fff'});
// ---------- living tissue: pillowy cells with creases between them, and raised veins. returns colour and height textures
export function tissue(cells,veins=[],seed=1,{base='#2f7a2c',a='#6fb04a',b='#174a1c',vein='#7dbb58'}={}){const N=1536,[hc,h]=cv(N),[cc,c]=cv(N),u=N/cells;h.fillStyle='#000';h.fillRect(0,0,N,N);h.globalCompositeOperation='lighten';
  for(let j=-1;j<=cells;j++)for(let i=-1;i<=cells;i++){const k=seed+i*57+j*131,x=(i+.5+(rnd(k)-.5)*.8)*u,y=(j+.5+(rnd(k+7)-.5)*.8)*u,r=u*(.9+rnd(k+3)*.25),g=h.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#c8c8c8');g.addColorStop(.55,'#a0a0a0');g.addColorStop(1,'#000');h.fillStyle=g;h.beginPath();h.ellipse(x,y,r,r*(1.1+rnd(k+9)*.5),rnd(k+5)*3,0,7);h.fill()}
  h.globalCompositeOperation='source-over';const line=(x,pts,w,col,blur)=>{x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.shadowColor=col;x.shadowBlur=blur;x.beginPath();pts.forEach(([p,q],i)=>i?x.lineTo(p*N,q*N):x.moveTo(p*N,q*N));x.stroke();x.shadowBlur=0};
  c.fillStyle=base;c.fillRect(0,0,N,N);for(let i=0;i<260;i++){c.globalAlpha=.07;c.fillStyle=i%2?a:b;c.beginPath();c.arc(rnd(i+seed)*N,rnd(i+40+seed)*N,40+rnd(i+80)*150,0,7);c.fill()}
  c.globalAlpha=.85;c.globalCompositeOperation='multiply';c.drawImage(hc,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;
  for(const[pts,w]of veins){line(h,pts,w*N,'#ffffff',w*N*.8);line(c,pts,w*N*.9,vein,w*N*.4)}return{map:tex(cc),bumpMap:tex(hc,0)}}
export const FLESH={base:'#7a2a2c',a:'#a84a44',b:'#4a1418'};
export const wall=(w,h,cells,seed,col,z=-1.2,c='#fff')=>mesh(new T.PlaneGeometry(w,h),M(c,{map:tissue(cells,[],seed,col).map,roughness:.9,envMapIntensity:.1}),[0,0,z],false);
export const cellM=(c,e=.18)=>M(c,{roughness:.28,clearcoat:.7,clearcoatRoughness:.3,emissive:c,emissiveIntensity:e,sheen:.4});
export const wet=(c,e=.3)=>M(c,{roughness:.18,clearcoat:1,emissive:c,emissiveIntensity:e});
// ---------- feathers: a shaft, fine barbs and a darker tip; a quill hangs down from its own origin and faces +Z
export const quill=(()=>{const sh=new T.Shape();sh.moveTo(.5,1);sh.bezierCurveTo(.05,.98,-.05,.35,.5,0);sh.bezierCurveTo(1.05,.35,.95,.98,.5,1);const q=new T.ShapeGeometry(sh,20);q.translate(-.5,-1,0);return q})();
const barbsOn=(x,W,H,a,b,al)=>{for(let i=0;i<70;i++){const y=i/70*H;x.globalAlpha=al;x.strokeStyle=i%2?a:b;x.lineWidth=2;for(const s of[-1,1]){x.beginPath();x.moveTo(W/2,y);x.quadraticCurveTo(W/2+s*W*.3,y-H*.02,W/2+s*W*.5,y-H*.13);x.stroke()}}x.globalAlpha=1};
export const barbs=(()=>{const[c,x]=cv(256,512);x.fillStyle='#808080';x.fillRect(0,0,256,512);barbsOn(x,256,512,'#fff','#000',.5);x.strokeStyle='#fff';x.lineWidth=7;x.beginPath();x.moveTo(128,0);x.lineTo(128,470);x.stroke();return tex(c,0)})();
export function plumeTex(base,mid,tip,shaft='#e8ffe8'){const[c,x]=cv(256,512),g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,base);g.addColorStop(.45,mid);g.addColorStop(.8,mid);g.addColorStop(1,tip);x.fillStyle=g;x.fillRect(0,0,256,512);barbsOn(x,256,512,'#ffffff','#000000',.16);x.strokeStyle=shaft;x.globalAlpha=.55;x.lineWidth=4;x.beginPath();x.moveTo(128,40);x.lineTo(128,512);x.stroke();return tex(c)}
const pm={};
export const plumeM=(base,mid,tip,o={})=>pm[base+mid+tip+JSON.stringify(o)]??=M('#fff',{map:plumeTex(base,mid,tip),bumpMap:barbs,bumpScale:2,roughness:.34,metalness:.3,sheen:1,sheenColor:new T.Color(mid),clearcoat:.25,side:T.DoubleSide,envMapIntensity:.9,...o});
export const GREENS=[['#0b5a3c','#22b877','#083c30'],['#0d664a','#3ccf7c','#0a4434'],['#0a5a55','#25b5a0','#073a3c']],RUBY=['#7a0c2e','#e0245e','#4a0820'];
export const dome=(x,y)=>-.035*x*x-.012*y*y;
// a field of overlapping body feathers, seen from outside. returns [feather, random 0..1, its resting z] for each
export function plumage(g,{rows=19,cols=11,ruby=(x,y)=>y<-2.2+Math.abs(x)*.55}={}){const F=[],mats=[...GREENS,RUBY].map(c=>plumeM(...c));
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const k=i*13+j*31,x=(i-(cols-1)/2+(j%2?.5:0))*.5+(rnd(k)-.5)*.07,y=(rows-1)*.2+.8-j*.4,f=mesh(quill,mats[ruby(x,y)?3:k%3]);f.scale.set(.66+rnd(k+2)*.1,1.05+rnd(k+3)*.2,1);f.position.set(x,y,dome(x,y)*1.6+j*.014);f.rotation.set(.22,0,(rnd(k+4)-.5)*.2);g.add(f);F.push([f,rnd(k+6),f.position.z])}return F}
// ---------- a heart with its big vessels, about .4 tall at scale 1
export function organ(){const m=M('#8a1620',{roughness:.16,clearcoat:1,emissive:'#6a0a12',emissiveIntensity:.45}),v=M('#d0484e',{roughness:.25,clearcoat:.9,emissive:'#7a1418',emissiveIntensity:.3}),bl=M('#4668b8',{roughness:.25,clearcoat:.9,emissive:'#1a2a6a',emissiveIntensity:.3}),geo=new T.SphereGeometry(1,40,32),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=(y<0?1+y*.5:1-.15*y)*(1+.05*Math.sin(6*y+3*x)+.04*Math.sin(5*z+2));p.setXYZ(i,x*k+(y<0?-.12*y*y:0),y,z*k)}geo.computeVertexNormals();
  const g=group(),body=mesh(geo,m);body.scale.set(.15,.19,.13);g.add(body,ball([.075,.06,.065],m,[-.075,.165,0]),ball([.07,.055,.06],m,[.085,.155,.01]),tube([V(.01,.14,0),V(.03,.3,0),V(-.06,.37,0),V(-.16,.31,0)],.036,v,24),tube([V(-.04,.14,.03),V(-.03,.27,.06),V(.1,.31,.05)],.03,bl,24),tube([V(-.03,.13,.118),V(.04,0,.127),V(.0,-.13,.085)],.011,v,16),tube([V(.03,.06,.125),V(.09,-.02,.1),V(.08,-.1,.07)],.008,v,16));g.m=[m,v,bl];return g}
// a heartbeat as a number: phase = beats so far, rate = beats a second now. 0..1, a quick squeeze then rest
export const squeeze=(phase,rate)=>{const f=phase%1,w=Math.min(.6,.12*Math.max(rate,1.2));return f<w?Math.sin(f/w*Math.PI):0};
// a moving heart trace along the bottom. ph(time) = beats so far, rt(time) = beats a second
export const trace=(ph,rt,t,{y=1570,col='#ff7a7a',k=1}={})=>paint(x=>{x.globalAlpha=k;x.strokeStyle=col;x.lineWidth=5;x.lineJoin='round';x.shadowColor=col;x.shadowBlur=18;x.beginPath();
  for(let px=110;px<=970;px+=2){const u=t-(970-px)/300,f=u<0?.5:ph(u)%1,s=f/Math.max(rt(Math.max(u,0)),.01),v=s<.035?-Math.sin(s/.035*Math.PI)*78:s<.06?Math.sin((s-.035)/.025*Math.PI)*24:s>.14&&s<.24?-Math.sin((s-.14)/.1*Math.PI)*14:0;px==110?x.moveTo(px,y+v):x.lineTo(px,y+v)}x.stroke()});
// ---------- fat cells packed into a box: returns [cell, radius, random] for each
const fatM=()=>M('#f3cc55',{roughness:.14,clearcoat:1,emissive:'#b07a08',emissiveIntensity:.3,sheen:.3});
export function fat(g,x0,x1,y0,y1,rmin,rmax,seed=1,z=0,m=fatM()){const C=[];for(let i=0;i<900&&C.length<140;i++){const r=mix(rmax,rmin,cl(i/500)),x=mix(x0,x1,rnd(i+seed)),y=mix(y0+r,y1-r,rnd(i+seed+400));if(C.some(c=>Math.hypot(c[3]-x,c[4]-y)<(c[1]+r)*.9))continue;const o=ball([r,r*(.9+rnd(i)*.2),r*.9],m,[x,y,z+(rnd(i+seed+800)-.5)*.15]);g.add(o);C.push([o,r,rnd(i+seed+90),x,y])}C.m=m;return C}
export const bokeh=(g,n=34,cols=['#b7e07a','#f6e7a0','#5fae55','#ffffff'])=>{const o=add(g,group());for(let i=0;i<n;i++){const p=glow(cols[i%cols.length],1.2+rnd(i)*2.4,.1+rnd(i+5)*.16);p.position.set((rnd(i+1)-.5)*14,(rnd(i+2)-.5)*18,-6-rnd(i+3)*6);o.add(p)}return o};
