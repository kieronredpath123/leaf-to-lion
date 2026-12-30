import {T,V,M,G,cam,ball,cyl,mesh,tube,capsule,leaf,group,glow,glowM,photon,aim,mol,sugar,tree,lion,sky,stars,look,light,tag,big,cl,mix,ez,out,pop,ramp,rnd,S} from '/engine/kit.js';
const add=(g,...o)=>(g.add(...o),o[0]);
const floor=(g,c,y=0)=>{const f=mesh(new T.CircleGeometry(60,48),M(c,{roughness:.95,envMapIntensity:.3}),[0,y,0]);f.rotation.x=-Math.PI/2;f.castShadow=false;g.add(f);return f};
const terracotta=M('#D9713F',{roughness:.7}),dirt=M('#5B3A24',{roughness:1});
const pot=(r=1,h=1.2)=>{const p=[[0,0],[.68,0],[.72,.04],[.92,.86],[1.04,.86],[1.04,1],[.9,1],[.88,.9],[0,.9]].map(([x,y])=>new T.Vector2(x*r,y*h)),g=group(mesh(new T.LatheGeometry(p,56),terracotta),mesh(new T.CylinderGeometry(.88*r,.88*r,.05,40),dirt,[0,.9*h,0]));
  for(let i=0;i<40;i++){const a=rnd(i)*6.3,q=Math.sqrt(rnd(i+60))*.8*r;g.add(ball([.05+rnd(i+9)*.07,.05,.06],dirt,[Math.cos(a)*q,.92*h,Math.sin(a)*q],1))}return g};
const dropM=M('#3DB8FF',{roughness:.05,clearcoat:1,emissive:'#0a6fc0',emissiveIntensity:.35});
const drop=r=>{const g=new T.SphereGeometry(1,24,20),a=g.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i);if(y>0){const k=y<1?(1-y)**.55/Math.max(Math.sqrt(1-y*y),1e-3):0;a.setXYZ(i,a.getX(i)*k,y*1.65,a.getZ(i)*k)}}g.computeVertexNormals();const o=mesh(g,dropM);o.scale.setScalar(r);return o};
// the chlorophyll "antenna": a ring with a tail, and a socket that holds one electron
const chloro=()=>{const m=M('#35C759',{roughness:.25,clearcoat:.7,emissive:'#0d7a2c',emissiveIntensity:.5}),g=group(mesh(new T.TorusGeometry(1,.2,20,60),m));
  for(let i=0;i<8;i++){const a=i*Math.PI/4;g.add(ball(.3,m,[Math.cos(a),Math.sin(a),0]))}
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.78;const c=cyl(.09,.09,.75,m,[Math.cos(a)*.6,Math.sin(a)*.6,0]);c.rotation.z=a+Math.PI/2;g.add(c)}
  g.add(tube([V(0,-1.15,0),V(.35,-1.6,.1),V(-.2,-2.1,0),V(.3,-2.6,.1),V(0,-3.2,0)],.13,m));g.m=m;return g};
const arc=(a,b,h,k)=>a.clone().lerp(b,k).add(V(0,Math.sin(Math.PI*k)*h,0));
const membrane=(g,y,c='#1C7A45')=>{const m=M(c,{roughness:.45,clearcoat:.4});for(let i=0;i<90;i++){const x=(i%15-7)*.62,z=-Math.floor(i/15)*.6;g.add(ball([.34,.3,.34],m,[x+(Math.floor(i/15)%2)*.3,y+Math.sin(x*1.3+z)*.07,z],1))}};

export const flash=['cell','water','chain'];
export default {
hook(g,{at,D}){
  const bg=sky('#12908F','#5CC6B0','#FFE9A0'),tr=add(g,tree({seed:3,h:4.3,roots:true,r0:.26})),isl=add(g,group());
  isl.add(mesh((()=>{const q=new T.CylinderGeometry(2.05,.5,1.5,40,6),a=q.attributes.position;for(let i=0;i<a.count;i++){const n=1+.12*Math.sin(a.getX(i)*5+a.getY(i)*7)*Math.cos(a.getZ(i)*6);a.setX(i,a.getX(i)*n);a.setZ(i,a.getZ(i)*n)}q.computeVertexNormals();return q})(),dirt,[0,-.78,0]),cyl(2.1,2.02,.16,M('#5DBB4F',{roughness:.9}),[0,-.02,0]));
  for(let i=0;i<70;i++){const a=rnd(i)*6.3,r=.35+Math.sqrt(rnd(i+80))*1.6,l=leaf(.25+rnd(i+7)*.25,.07,G[1+i%3],{nu:2,nv:5});l.position.set(Math.cos(a)*r,.04,Math.sin(a)*r);l.rotation.set(rnd(i+4)*.6-.3,a,rnd(i+5)*.6-.3);isl.add(l)}
  const air=[...Array(46)].map((_,i)=>{const o=i%3?ball(.05+rnd(i)*.09,M('#ffffff',{transparent:true,opacity:.75,roughness:.2,envMapIntensity:1}),null,1):mol.co2(.24);g.add(o);return o}),dr=[...Array(7)].map((_,i)=>add(g,drop(.13)));
  const ts=at('soil'),tw=at('water');
  return t=>{S.background=bg;light([-5,9,7]);const f=Math.max(0,t-ts);isl.position.y=-f*f*7;isl.rotation.z=f*.5;isl.visible=f<1.6;
    const lift=ez(ramp(t,ts,ts+.7))*.45;tr.position.y=lift+Math.sin(t*1.6)*.05*lift;tr.rotation.y=t*.22;tr.leaves(1,t);
    air.forEach((o,i)=>{const p=(rnd(i+3)+t*(.28+rnd(i)*.15))%1,a=i*2.4+t*1.1+p*5,r=mix(3.3,.25,ez(p));o.position.set(Math.cos(a)*r,mix(-.9,4.4,rnd(i+40))*mix(1,.75,p)+lift,Math.sin(a)*r);o.rotation.set(t+i,t*1.3,i);const s=Math.sin(Math.PI*p)**.5;o.scale.setScalar((i%3?.05+rnd(i)*.09:.24)*Math.max(s,.01))});
    dr.forEach((o,i)=>{const k=pop(ramp(t,tw-.1+i*.05,tw+.3+i*.05)),a=i*.9+t*1.4;o.scale.setScalar(Math.max(.17*k,.001));o.position.set(Math.cos(a)*1.5,-.5+i*.12+lift,Math.sin(a)*1.5)});
    look([Math.sin(t*.12)*2,1.7+t*.12,mix(12.8,13.6,ez(ramp(t,ts,ts+1)))],[0,1.05,0])}},
pot(g,{at,D}){
  const bg=sky('#F6C65B','#FFE3A1','#FFD37A');floor(g,'#F2B84E');const P=add(g,pot(1.15,1.35)),L=add(g,lion()),s=add(g,tree({seed:8,h:1.9,leafL:.3,leafW:.11,depth:2,n:5,r0:.07}));
  P.position.set(1.15,0,0);L.scale.setScalar(.66);L.position.set(-1.25,1.82,-.2);L.rotation.y=.45;s.position.set(1.15,1.2,0);
  const w=at('willow'),e=at('weighed');
  return t=>{S.background=bg;light([-5,9,7],2.3);const k=pop(ramp(t,w-.25,w+.35));s.scale.setScalar(Math.max(k,.001));s.leaves(1,t);L.pose(t,{turn:.15,nod:ez(ramp(t,w-.3,w))*.12*(1-ez(ramp(t,e,e+.3))),tilt:.1*ez(ramp(t,e,e+.4))});
    P.scale.set(1+.05*Math.sin(cl((t-w)*4,0,6.28)),1-.05*Math.sin(cl((t-w)*4,0,6.28)),1);
    big('400 years ago',330,{k:ramp(t,.1,.35)*(1-ramp(t,1.5,1.7)),size:120});
    look([mix(-.6,.5,t/D),3.2,mix(15,13.6,ez(t/D))],[0,1.0,0]);
    tag(V(1.15,2.9,0),'Willow: 2.3 kg',{k:ramp(t,e-.1,e+.2),dy:-60});tag(V(1.15,.6,1.2),'Soil: 91 kg',{k:ramp(t,e+.2,e+.5),dy:20})}},
scale(g,{at,line}){
  const bg=sky('#7FD0E8','#C9F0EE','#FFF1C4');floor(g,'#8FD06A');const P=add(g,pot(1.15,1.35)),s=add(g,tree({seed:8,h:4.6,leafL:.44,leafW:.15,droop:.25,r0:.2})),L=add(g,lion());
  s.position.y=1.2;L.scale.setScalar(.5);L.position.set(-1.75,1.38,1.5);const q=line(1),a=at('seventy-four'),b=at('fifty-seven');
  return t=>{S.background=bg;light([-5,10,7],2.3);const y=ramp(t,0,1.7),k=mix(.3,1,ez(y));s.scale.setScalar(k);s.leaves(1,t);
    const h=ez(ramp(t,q-.1,q+.3));L.rotation.y=mix(.5,.75,h);L.pose(t,{nod:-.3*h,tilt:.18*h,turn:.2*h});
    look([mix(.5,-.8,cl(t/8.5)),3.3+h*.2,mix(17,15.6,ez(t/8.5))],[-.3,1.75,0]);
    big(`Year ${Math.min(5,1+Math.floor(y*5))}`,300,{k:ramp(t,0,.2)*(1-ramp(t,a-.45,a-.25)),size:130});
    big(`+${Math.round(74*out(ramp(t,a-.1,a+.6)))} kg`,290,{k:ramp(t,a-.15,a+.1)*(1-ramp(t,q-.2,q)),size:170,c:'#FFE05A'});
    tag(V(0,.6,1.2),'Soil: −57 g',{k:ramp(t,b-.1,b+.15)*(1-ramp(t,q-.2,q)),dy:20,size:58,bg:'#FFE05A'});
    big('?',330,{k:ramp(t,q+.3,q+.6),size:260,c:'#FFE05A'})}},
sun(g,{at,D}){
  const bg=sky('#050B24','#0B1B45','#1A2C66'),A=add(g,group()),B=add(g,group()),C=add(g,group()),st=stars(700,90);g.add(st);
  const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.fillStyle='#FF9E1B';x.fillRect(0,0,512,256);for(let i=0;i<900;i++){x.fillStyle=['#FFC93A55','#FF7A0055','#FFE88055'][i%3];x.beginPath();x.arc(rnd(i)*512,rnd(i+999)*256,4+rnd(i+5)*16,0,7);x.fill()}
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const sun=mesh(new T.SphereGeometry(5,64,48),new T.MeshBasicMaterial({map:tx}),[-2.5,4,-12],false),hal=glow('#FFA020',26,.85);hal.position.set(-2.5,4,-13);st.position.set(0,0,-20);
  B.add(sun,hal);const ph=photon(.34);g.add(ph);const mini=[...Array(9)].map((_,i)=>add(B,photon(.09)));
  const lf=leaf(5.2,3.3,G[2],{nu:30,nv:60,bend:.12,fold:.2});lf.position.set(1.6,-2.6,0);lf.rotation.set(-.35,-.15,.55);C.add(lf);const l2=leaf(4,2.2,G[1]);l2.position.set(2.2,-2.8,-1.5);l2.rotation.set(-.2,0,-.35);C.add(l2);const fl=glow('#FFE46A',1,1);fl.position.set(.2,.5,.8);C.add(fl);
  const bg2=sky('#2FB2C8','#9EE3D8','#FFEFB0'),lv=at('leaves')-.1,cr=at('crosses')-.15,hit=at('hits')+.05,cut=at('and')-.05;
  return t=>{const p=t<lv?0:t<cut?1:2;C.visible=p==2;B.visible=p<2;st.visible=p<2;S.background=p==2?bg2:bg;light([-6,8,8],p==2?2.4:1.2,'#fff0d8',p==2?.55:.25);ph.visible=t<hit+.02;
    sun.rotation.y=t*.06;hal.scale.setScalar(26+Math.sin(t*3)*.8);
    mini.forEach((o,i)=>{const k=(rnd(i)+t*.45)%1,a=i*.75-2.2,d=V(Math.cos(a),Math.sin(a),.35).normalize();o.position.set(-2.5,4,-12).addScaledVector(d,5+k*9);aim(o,d);o.visible=k<.95});
    if(p==0){const k=pop(ramp(t,.25,.75));ph.scale.setScalar(Math.max(k,.001)*(1+.06*Math.sin(t*9)));ph.position.set(0,.6+Math.sin(t*2)*.12,0);aim(ph,V(1,-.35,.25));sun.position.set(-2.5,4,-12);look([Math.sin(t*.4)*.8,.3,mix(8.5,6.6,ez(t/lv))],[0,0,0]);
      tag(ph,'a photon',{k:ramp(t,at('photon'),at('photon')+.25),dy:210,size:60})}
    else if(p==1){const u=ramp(t,lv,cut);ph.scale.setScalar(1);const d=V(.55,-.5,.9).normalize();ph.position.set(-1.6,3.6,-8).addScaledVector(d,ez(ramp(t,lv,cr+.2))*7);if(t>cr)ph.position.add(V(Math.sin(t*17)*.02,Math.sin(t*13)*.03,0));aim(ph,d);const w=ez(ramp(t,cr,cut));sun.position.set(-2.5-w*2,4+w*3,-12-w*40);hal.position.copy(sun.position).z-=1;hal.scale.multiplyScalar(1);mini.forEach(o=>o.visible&&=t<cr+.2);
      st.rotation.z=u*.25;look([ph.position.x+1.2,ph.position.y+.7,8.2],[ph.position.x*1+.1,ph.position.y-1.2,-1.5],40);const m=Math.round(500*ramp(t,cr,cut-.15));big(`${Math.floor(m/60)} min ${String(m%60).padStart(2,'0')} s`,330,{k:ramp(t,cr,cr+.2),size:130,c:'#FFE05A'})}
    else{const k=ramp(t,cut,hit),a=V(-3.2,4.6,3),b=V(.2,.5,.55);ph.scale.setScalar(.7);ph.position.copy(a).lerp(b,k);aim(ph,b.clone().sub(a));const f=Math.max(0,t-hit);fl.visible=f>0;fl.scale.setScalar(2+out(f*2)*9);fl.material.opacity=Math.max(0,1-f*1.1);lf.rotation.x=-.35-.12*Math.sin(cl(f*7,0,9.4))*Math.exp(-f*3);look([0,.3,mix(11,9.4,ez(ramp(t,cut,D)))],[0,-.6,0])}}},
cell(g,{at,D}){
  const bg=sky('#0C4F33','#1E8A50','#0B3E2B'),pm=M('#57D160',{transparent:true,opacity:.34,roughness:.12,clearcoat:1,depthWrite:false,envMapIntensity:1.2}),dm=M('#2FA84A',{roughness:.35,clearcoat:.4}),pods=[];
  for(let i=0;i<8;i++){const o=group(),sh=ball([1.55,.95,.9],pm,null);sh.castShadow=false;for(let j=0;j<5;j++)for(let k=0;k<(j%2?4:5);k++)o.add(cyl(.24,.24,.085,dm,[(j-2)*.54,(k-(j%2?1.5:2))*.13,(j%2-.5)*.2],24));o.add(sh);
    const p=i?V((rnd(i)-.5)*7,(rnd(i+20)-.5)*9,-2.5-rnd(i+40)*6):V(0,.7,0);if(i&&Math.abs(p.x)<1.3)p.x+=2.2*Math.sign(p.x||1);o.position.copy(p);o.userData.p=p;o.scale.setScalar(i?.75:1.15);g.add(o);pods.push(o)}
  const ph=[...Array(12)].map(()=>add(g,photon(.08))),h=add(g,glow('#FFE76A',7,0));h.position.set(0,.7,-.6);const s=at('solar'),c=at('chloroplasts');
  return t=>{S.background=bg;light([-4,8,7],2.4,'#fff4d0',.7);const w=ez(ramp(t,s-.1,s+.6));pods.forEach((o,i)=>{o.position.y=o.userData.p.y+Math.sin(t*.9+i*2)*.16;o.rotation.set(Math.sin(t*.5+i)*.2+.25,t*.25+i,Math.sin(t*.4+i*2)*.2);if(!i){o.rotation.y=Math.sin(t*.5)*.35;o.scale.setScalar(1.15*(1+w*.03*Math.sin(t*14)))}});
    ph.forEach((o,i)=>{const k=(rnd(i)+t*.9)%1,a=V(-3.4+rnd(i+5)*2.4,5.5,3),b=V((rnd(i+9)-.5)*1.6,.8,.3);o.visible=t>s-.1&&k<.93;o.position.copy(a).lerp(b,k);aim(o,b.clone().sub(a))});h.material.opacity=.55*w;dm.emissive.set('#2bd04a');dm.emissiveIntensity=w*.45;
    look([Math.sin(t*.3)*.7,.9,mix(19,11.6,out(t/1.6))-t*.14],[0,.05,0]);tag(pods[0],'chloroplast',{k:ramp(t,c,c+.25),dy:-215,size:60})}},
photon(g,{at,D}){
  const bg=sky('#083C33','#0F6B50','#062B27');membrane(g,-1.9);const c=add(g,chloro());c.position.set(0,.6,0);const e=add(g,mol.electron(.32)),ph=add(g,photon(.24)),f=add(g,glow('#FFE46A',1,0));f.position.set(0,.6,.5);
  const sock=add(g,mesh(new T.TorusGeometry(.36,.035,12,40),glowM('#FF6B5A'),[0,.6,.15],false)),h=at('hits')+.25,k0=at('kicks')+.05,nd=at('needs');
  return t=>{S.background=bg;light([-4,8,8],2.3,'#fff4d0',.6);const a=V(-3.6,6,3.5),b=V(0,.6,.3),q=ramp(t,-.35,h);ph.visible=t<h;ph.position.copy(a).lerp(b,q);aim(ph,b.clone().sub(a));const x=Math.max(0,t-h);f.scale.setScalar(2+out(x*2)*8);f.material.opacity=x?Math.max(0,1-x*1.2):0;
    const w=x?Math.exp(-x*1.6):0,ex=ramp(t,h,k0);c.m.emissiveIntensity=.5+w*1.6;c.scale.setScalar(1+w*.1*Math.sin(t*38));c.rotation.set(-.1,Math.sin(t*.7)*.3,0);
    const j=ramp(t,k0,k0+.75),j2=ez(ramp(t,k0+1.2,nd+.2));e.position.copy(j?arc(V(0,.6,.3),V(1.2,2.2,.8),.2,out(j)).add(V(j2*3.5+Math.sin(t*3)*.05,j2*1.5+Math.sin(t*4)*.06,0)):V(Math.sin(t*50)*.05*ex,.6+Math.cos(t*43)*.05*ex,.3));
    const n=t>k0+.2;sock.visible=n;sock.scale.setScalar(1+.14*Math.sin(t*9));sock.position.z=.25;look([mix(-.7,.8,t/D),1,mix(10.5,8.8,ez(t/D))],[0,-.25,0]);
    tag(c,'chlorophyll',{k:ramp(t,at('chlorophyll'),at('chlorophyll')+.2)*(1-ramp(t,k0-.15,k0)),dy:290,size:58});tag(e,'electron',{k:ramp(t,at('electron'),at('electron')+.2)*(1-ramp(t,nd-.3,nd-.1)),dy:-110,size:58});tag(V(0,.6,.3),'1 electron missing',{k:ramp(t,nd-.1,nd+.15),dy:290,bg:'#FF6B5A',c:'#fff',size:56})}},
water(g,{at,line}){
  const A=add(g,group()),B=add(g,group()),bg=sky('#083C33','#0F6B50','#062B27'),bg2=sky('#7FD0E8','#C9F0EE','#C9F0EE');
  // climbing the stem
  const glass=M('#8BE08A',{transparent:true,opacity:.3,roughness:.1,clearcoat:1,depthWrite:false}),stem=cyl(.75,.28,19,glass,[0,.8,0]);stem.castShadow=false;B.add(stem,mesh(new T.BoxGeometry(30,8,.5),dirt,[0,-7.6,-2]),mesh(new T.BoxGeometry(30,.3,1),M('#5DBB4F'),[0,-3.6,-1.9]));
  for(let i=0;i<7;i++){const s=i%2?1:-1,y=-4-i*.45;B.add(tube([V(s*.25,y+.45,0),V(s*1.1,y-.2,.1),V(s*(1.9+rnd(i)),y-1.2,.2),V(s*(2.3+rnd(i+4)),y-2.4,.1)],.16,M('#D9B07A',{roughness:.7})))}
  for(let i=0;i<5;i++){const l=leaf(3.2,1.7,G[1+i%2]);l.position.set((i%2?.6:-.6),1+i*1.9,.1);l.rotation.set(-.3,0,i%2?-1:1);B.add(l)}
  const dr=[...Array(16)].map((_,i)=>add(B,i%4?drop(.2):mol.water(.6)));
  // the split: two waters give four electrons, four protons and one O2
  membrane(A,-2.3);const c=add(A,chloro());c.scale.setScalar(.8);c.position.set(-1.35,.5,-.3);const sock=add(A,mesh(new T.TorusGeometry(.3,.035,12,40),glowM('#FF6B5A'),[-1.35,.5,.1],false));
  const gl=M('#ffffff',{transparent:true,opacity:.22,roughness:.05,clearcoat:1,depthWrite:false}),bat=add(A,group(cyl(.62,.62,1.9,gl),cyl(.68,.68,.14,M('#E8EEF2',{metalness:.6,roughness:.3}),[0,-1,0]),cyl(.68,.68,.14,M('#E8EEF2',{metalness:.6,roughness:.3}),[0,1,0]),cyl(.24,.24,.2,M('#E8EEF2',{metalness:.6,roughness:.3}),[0,1.16,0]))),fill=add(bat,cyl(.54,.54,1.8,M('#FF8A1E',{emissive:'#ff5a00',emissiveIntensity:.35,envMapIntensity:.3})));bat.position.set(1.45,-.35,-.2);const bg3=add(A,glow('#FF9A2E',5,0));bg3.position.set(1.45,-.35,-.8);
  const W=[0,1].map(i=>({O:add(A,mol.O()),p:[0,1].map(()=>add(A,mol.proton(.24))),h:[0,1].map(()=>add(A,mol.H())),e:[0,1].map(()=>add(A,mol.electron(.2)))}));
  const l1=line(1),rip=.45,up=at('pulled')-.1,fl=at('fill'),ch=at('charge'),ox=at('oxygen'),th=at('throws');
  return t=>{const b=t>up&&t<l1-.08;A.visible=!b;B.visible=b;
    if(b){const u=ramp(t,up,l1-.08);S.background=bg2;light([-4,9,8],2.4);dr.forEach((o,i)=>{const k=(i/16+t*.22)%1;o.position.set(Math.sin(i*2.1+t)*.32,-7+k*16,Math.cos(i*1.7)*.3);if(!(i%4))o.rotation.z=t*2+i});look([mix(1.5,.4,u),mix(-5.2,3.6,ez(u)),11],[0,mix(-6.3,2.6,ez(u)),0]);return}
    S.background=bg;light([-4,8,8],2.3,'#fff4d0',.6);const s=t<l1?0:ez(ramp(t,l1+.05,l1+.5)),pre=t<l1?ez(ramp(t,rip-.2,rip+.35)):1,shake=t<l1?ramp(t,0,rip+.5)*.05:0;
    W.forEach((w,i)=>{const o=V(i?.75:-.75,i?2.75:2.35,.5),sg=i?1:-1;const O=o.clone().add(V(Math.sin(t*47+i)*shake,Math.cos(t*41)*shake,0));
      const pair=ez(ramp(t,ox-.5,ox+.1)),P=V(sg*.34,2.5,.6);O.lerp(P,pair);const ex=ramp(t,th,th+1.1);O.y+=ex*ex*7;O.x+=ex*ex*1.2;w.O.position.copy(O);
      [0,1].forEach(j=>{const dx=j?1:-1,H=o.clone().add(V(dx*(.4+.35*pre),-.3-.25*pre,.05)).add(V(Math.sin(t*51+j)*shake,0,0));const k=ramp(t,ch-.75+(i*2+j)*.14,ch+.05+(i*2+j)*.2),e=ramp(t,l1+.2+(i*2+j)*.1,fl+.1+(i*2+j)*.12);
        w.h[j].visible=s<.5;w.h[j].position.copy(H);w.p[j].visible=s>=.5&&k<1;w.p[j].position.copy(arc(H,V(1.45,.75,-.1),1.1,ez(k)));w.p[j].scale.setScalar(k>.9?(1-k)*10:1);
        w.e[j].visible=s>=.1&&(e<1||(i==0&&j==0));const E=H.clone().add(V(0,.35,.3));w.e[j].position.copy(arc(E,V(-1.35,.5,.15),.7,ez(e)))})});
    const got=ramp(t,fl,fl+.25);sock.visible=!got;c.m.emissiveIntensity=.35+got*.9;c.rotation.y=Math.sin(t*.7)*.2;const lv=ez(ramp(t,ch,ch+1.3));fill.scale.y=Math.max(lv,.01);fill.position.y=-.9+.9*lv;bg3.material.opacity=lv*.5*(1+.15*Math.sin(t*12));bat.scale.setScalar(1+.05*Math.sin(cl((t-ch-1.2)*9,0,6.28)));
    look([Math.sin(t*.25)*.5,1.1,t<l1?13:mix(13.6,12.6,ramp(t,l1,l1+8))],[0,-.15,0]);
    tag(V(0,2.5,.5),'2 × H₂O',{k:ramp(t,.05,.25)*(1-ramp(t,l1+.1,l1+.2)),dy:-190,size:60});tag(V(-1.35,.5,0),'gap filled',{k:ramp(t,fl+.2,fl+.4)*(1-ramp(t,ox-.4,ox-.2)),dy:240,size:50});tag(bat,'protons',{k:ramp(t,at('protons'),at('protons')+.2)*(1-ramp(t,ox-.4,ox-.2)),dy:240,size:50,bg:'#FFA62E',c:'#3a1c00'});tag(W[0].O,'O₂',{k:ramp(t,ox,ox+.2)*(1-ramp(t,th+.4,th+.6)),dx:55,dy:-130,size:66})}},
breath(g,{at,D}){
  const bg=sky('#2FB2C8','#9EE3D8','#FFEFB0'),L=add(g,lion()),o=[...Array(9)].map((_,i)=>add(g,mol.o2(.38)));L.head.traverse(q=>{});
  return t=>{S.background=bg;light([-5,8,8],2.3);const k=Math.sin(Math.PI*cl(t/1.5));L.pose(t+.4,{blink:k>.3?1:0,nod:-.14*k});L.head.scale.setScalar(1+.05*k);o.forEach((m,i)=>{const p=cl((t*.75+.35-rnd(i)*.45)/.75),a=V((i%2?-1:1)*(1.7+rnd(i+3)*1.4),1.2+rnd(i+6)*3.2-1.2,3.2),b=V((i%2?-1:1)*.09,-.12,1.2),q=p**1.4;m.position.copy(a).lerp(b,q);m.position.y+=Math.sin(p*3.1)*.5;m.rotation.set(t*2+i,i,t);m.scale.setScalar(Math.max(.38*(1-q*.75)*(p<1?1:0),.001))});look([.3,.2,mix(10.4,9,ez(t/D))],[0,-.65,0]);tag(V(0,2.5,0),'O₂',{k:ramp(t,.1,.3),dy:130,size:70})}},
air(g,{at,D}){
  const A=add(g,group()),B=add(g,group()),bg=sky('#2B8F4C','#57B85B','#2B8F4C'),bg2=sky('#0C4F33','#1E8A50','#0B3E2B');
  const cm=['#5FBF58','#6CCB62','#55B253'].map(c=>M(c,{roughness:.5,clearcoat:.3}));for(let i=0;i<260;i++){const x=(i%13-6)*.82+(Math.floor(i/13)%2)*.4,y=(Math.floor(i/13)-9.5)*.7;if(Math.hypot(x/1.15,(y-.5)/1.75)<1)continue;A.add(ball([.5,.44,.28],cm[i%3],[x,y,0],1))}
  const gm=M('#2F9E4B',{roughness:.3,clearcoat:.7});const guard=[-1,1].map(s=>{const o=tube([V(0,2.05,0),V(s*.85,1.35,.15),V(s*1.05,.5,.2),V(s*.85,-.35,.15),V(0,-1.05,0)],.42,gm);A.add(o);return o});A.add(mesh(new T.PlaneGeometry(2,2.7),new T.MeshBasicMaterial({color:'#04241a'}),[0,.5,-.35],false));
  const co=[...Array(12)].map(()=>add(A,mol.co2(.5))),sl=at('slips'),cut=at('and')-.03,sg=at('sugar')-.15;
  const su=add(B,sugar(1.05)),cc=[...Array(6)].map(()=>add(B,mol.co2(.62))),ph=[...Array(14)].map(()=>add(B,photon(.09))),gw=add(B,glow('#FFD34A',9,0));gw.position.set(0,.6,-1);
  return t=>{const b=t>=cut;A.visible=!b;B.visible=b;
    if(!b){S.background=bg;light([-6,7,8],2.4);guard.forEach((o,i)=>{o.scale.x=mix(.72,1.05,ez(ramp(t,.4,1.5)))});co.forEach((o,i)=>{const p=cl((t-.1-i*.27)/1.75),a=V((rnd(i)-.5)*5,-3+rnd(i+5)*8,6),h=V((rnd(i+2)-.5)*.3,.5+(rnd(i+4)-.5)*1,1),e=V(0,.5,-3);const q=ez(p);o.position.copy(q<.7?a.lerp(h,q/.7):h.lerp(e,(q-.7)/.3));o.rotation.set(t+i,t*1.4+i*2,i+t*.6);o.scale.setScalar(.5*(q<.7?1:1-(q-.7)/.3*.75));o.visible=p<1&&q<.93});
      look([mix(1.3,0,ez(ramp(t,0,sl))),.6,mix(11.5,8,ez(t/cut))],[0,-.15,0]);tag(V(0,3.2,.4),'CO₂',{k:ramp(t,at('carbon'),at('carbon')+.2),dy:-40,size:66})}
    else{const u=ramp(t,cut,sg);S.background=bg2;light([-4,8,8],2.3,'#fff4d0',.6);cc.forEach((o,i)=>{const a=i*Math.PI/3+u*u*6,r=mix(3.1,.8,ez(u));o.position.set(Math.cos(a)*r*.8,.6+Math.sin(a)*r,0);o.rotation.z=a+t*2;o.visible=t<sg+.03;o.scale.setScalar(.62*mix(1,.6,u))});
      ph.forEach((o,i)=>{const k=(rnd(i)+t*1.1)%1,an=rnd(i+8)*6.3,a=V(Math.cos(an)*4.5,.6+Math.sin(an)*5.5,1.5),b=V(0,.6,0);o.visible=t<sg&&k<.9;o.position.copy(a).lerp(b,k);aim(o,b.sub(a))});const k=pop(ramp(t,sg,sg+.35));su.scale.setScalar(Math.max(1.05*k,.001));su.position.set(0,.6,0);su.rotation.set(.35,Math.sin(t*1.5)*.6,t*.5);gw.material.opacity=.35*u+.4*k*Math.exp(-Math.max(0,t-sg)*.8);
      look([0,.6,mix(10,8.8,ramp(t,cut,D))],[0,-.1,0]);tag(V(0,.6,0),'sugar',{k:ramp(t,sg+.15,sg+.35),dy:310,size:64,bg:'#FFE05A'})}}},
chain(g,{at,D}){
  const A=add(g,group()),B=add(g,group()),bg=sky('#0C4F33','#1E8A50','#0B3E2B'),bg2=sky('#12908F','#5CC6B0','#FFE9A0'),m=M('#FFC23A',{roughness:.22,clearcoat:.8,emissive:'#c87400',emissiveIntensity:.25}),ring=sugar(1,m);
  const c=[...Array(150)].map((_,i)=>{const o=ring.clone();A.add(o);return o});
  const tr=add(B,tree({seed:3,h:4.6,roots:true,r0:.3})),L=add(B,lion()),gr=floor(B,'#7CC95E');L.scale.setScalar(.42);L.position.set(-1.35,1.16,1.6);L.rotation.y=.5;
  const wd=at('wood')-.05,bk=at('bark')-.08,ro=at('roots')-.08,wh=at('a',1)-.05;const pf=[...Array(30)].map((_,i)=>add(B,ball(.07,M('#fff',{transparent:true,opacity:.75}),null,1)));
  return t=>{const b=t>=bk;A.visible=!b;B.visible=b;
    if(!b){S.background=bg;light([-4,8,8],2.4,'#fff4d0',.65);const tw=ez(ramp(t,at('chain')-.2,wd-.05));c.forEach((o,i)=>{const n=i-75,k=pop(ramp(t,Math.abs(n)*.045-.25,Math.abs(n)*.045+.05)),s=i%6,h=Math.floor(i/6),a=s*Math.PI/3+h*.3+t*.8;
        const p1=V(n*.86,.7+Math.sin(n*.5+t*2)*.18,-Math.abs(n)*.02),p2=V(Math.cos(a)*.95,(h-12)*.52+.3,Math.sin(a)*.95);o.position.copy(p1).lerp(p2,tw);o.rotation.set(tw*.2,(-a+Math.PI/2)*tw,(1-tw)*(i%2?.5:0));o.scale.setScalar(Math.max(mix(.37,.3,tw)*k,.001))});
      look([Math.sin(t*.5)*.6,.9,mix(5.5,11,ez(ramp(t,.1,wd)))],[0,mix(.35,-.4,tw),0]);tag(V(0,.7,.4),'cellulose',{k:ramp(t,at('chain'),at('chain')+.2)*(1-ramp(t,bk-.15,bk)),dy:300,size:60})}
    else{S.background=bg2;light([-5,9,7],2.4);gr.visible=t>=wh;L.visible=t>=wh;const gk=t<wh?1:mix(.55,1,out(ramp(t,wh,wh+.9)));tr.scale.setScalar(gk);tr.position.y=0;tr.leaves(t<wh?1:ramp(t,wh+.1,wh+1.1)*1.2,t);tr.rotation.y=.4+t*.08;L.pose(t,{nod:-.18,tilt:.08,turn:.1});
      pf.forEach((o,i)=>{const p=(rnd(i)+t*.4)%1,a=i*2.4+t+p*4,r=mix(3.6,.3,ez(p));o.position.set(Math.cos(a)*r,.4+rnd(i+40)*3.6,Math.sin(a)*r);o.scale.setScalar(.09*Math.sin(Math.PI*p)+.001);o.visible=t>=wh});
      const f=t<ro?0:t<wh?1:2;if(f==0)look([mix(.9,.4,ramp(t,bk,ro)),1.3,3.6],[0,.75,0]);else if(f==1)look([.7,mix(.5,-.1,ez(ramp(t,ro,ro+.6))),5.2],[0,-.85,0]);else look([mix(-1,.8,ramp(t,wh,D)),2.6,mix(12.2,13.4,ez(ramp(t,wh,D)))],[0,1.05,0])}}},
fire(g,{at,line,D}){
  const bg=sky('#050A22','#0E1D4A','#2A2350');floor(g,'#2C5A3A');const st=stars(600,70);st.material.fog=false;g.add(st);const L=add(g,lion());L.scale.setScalar(.66);L.position.set(-1.35,1.82,-.3);L.rotation.y=.5;
  const F=add(g,group());F.position.set(1.15,0,.3);const wood=M('#7A4A2A',{roughness:.9}),end=M('#E0B07A',{roughness:.8});for(let i=0;i<5;i++){const a=i*1.26,o=group(cyl(.19,.22,2.3,wood,null,16),cyl(.185,.185,.02,end,[0,-1.16,0],16));o.position.set(Math.cos(a)*.62,.3,Math.sin(a)*.62);aim(o,V(-Math.cos(a)*.75,.62,-Math.sin(a)*.75));F.add(o)}for(let i=0;i<11;i++){const a=i*.571;F.add(ball([.2,.15,.18],M('#7d8791',{roughness:.9}),[Math.cos(a)*1.5,.08,Math.sin(a)*1.5],1))}
  const fg=new T.SphereGeometry(1,20,24),pa=fg.attributes.position;for(let i=0;i<pa.count;i++){const y=pa.getY(i);if(y>0){const k=(1-y)**.5;pa.setXYZ(i,pa.getX(i)*k,y*2.6,pa.getZ(i)*k)}}
  const fl=[...Array(13)].map((_,i)=>{const o=mesh(fg,new T.MeshBasicMaterial({color:['#FF6A13','#FF9A1F','#FFD84A'][i%3],transparent:true,opacity:[.5,.6,.85][i%3],blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}),null,false);o.renderOrder=i%3;F.add(o);return o}),halo=add(F,glow('#FF8A1E',7,.55)),pl=add(g,new T.PointLight('#FF8A2A',40,14,1.7));halo.position.set(0,1,-.2);pl.position.set(1.0,1.3,1.1);
  const co=[...Array(9)].map(()=>add(g,mol.co2(.26))),ph=[...Array(34)].map(()=>add(g,photon(.055))),ta=at('air')-.2,l1=line(1),old=at('old')-.1;
  const nl=[...Array(9)].map((_,i)=>{const o=tree({seed:20+i,h:4+rnd(i)*2,depth:2,n:5,leafL:.7,leafW:.4});o.position.set((i-4)*1.9,0,-7-rnd(i+4)*4);g.add(o);return o});
  return t=>{S.background=bg;light([-3,7,9],.9,'#FFDCC0',.3,.5,'#8fa8ff');fl.forEach((o,i)=>{const c=i%3,a=i*2.4,r=[.42,.27,.13][c],w=1+.22*Math.sin(t*11+i*1.7)+.12*Math.sin(t*19+i);o.position.set(Math.cos(a)*r+Math.sin(t*7+i)*.04,.42,Math.sin(a)*r+c*.06);o.scale.set([.33,.25,.17][c],[.5,.4,.27][c]*w,[.33,.25,.17][c]);o.rotation.z=Math.sin(t*5+i)*.12-Math.cos(a)*r*.35});
    const k=1+.1*Math.sin(t*13)+.08*Math.sin(t*23);pl.intensity=(38+18*ez(ramp(t,l1,l1+1)))*k;halo.scale.setScalar(7*k);const warm=ez(ramp(t,l1,l1+.6));L.pose(t,{blink:t>at('face')&&t<old?1:0,nod:-.05-.1*ez(ramp(t,old,old+1)),turn:.1,tilt:.08*warm});
    co.forEach((o,i)=>{const p=((t-ta)*.33+i/9);const q=p-Math.floor(p);o.visible=t>ta&&t<l1+.6&&p-i/9>=q-i/9-.001&&(t-ta)*.33>1-i/9-.999*(1-i/9)-.2;o.position.set(1.25+Math.sin(q*6+i*2)*.45,1.3+q*5,.4);o.rotation.set(t+i,t*1.2,i);o.scale.setScalar(.26*Math.min(1,q*6)*Math.min(1,(1-q)*5)+.001)});
    ph.forEach((o,i)=>{const q=((t-old)*.42+rnd(i))%1,on=t>old&&(t-old)*.42>rnd(i)*.5-.05;o.visible=on;const a=rnd(i+7)*6.3,s=.5+rnd(i+3)*1.6,y=q*7.5,p=V(1.25+Math.cos(a)*s*q+Math.sin(q*5+i)*.2,1+y,.3+Math.sin(a)*s*q);o.position.copy(p);aim(o,V(Math.cos(a)*s*.13+Math.cos(q*5+i)*.13,1,0));o.scale.setScalar(Math.min(1,q*8)*Math.min(1,(1-q)*4)+.001)});
    const u=ez(ramp(t,l1-.1,l1+1.4)),z=ez(ramp(t,old+.8,D));look([mix(.9,-.1,u),mix(2.6,2.3,u)+z*.5,mix(14.6,12.2,u)+z*2],[mix(0,-.1,u),mix(1.1,1.2,u)+z*.7,0]);
    tag(V(1.25,3.6,.4),'CO₂',{k:ramp(t,ta+.3,ta+.5)*(1-ramp(t,l1-.2,l1)),dy:-60,size:62});tag(V(1.25,3.4,.4),'old sunlight',{k:ramp(t,old+.1,old+.3)*(1-ramp(t,D-1,D-.8)),dy:-60,size:62,bg:'#FFE05A'})}}
};
