// The Venus flytrap counts touches. Realistic look: the trap up close, its trigger hairs, a cut through the leaf, and a cut through the shut trap.
import {T,V,M,ball,mesh,tube,group,glow,look,light,paint,leaf,leafMat,drop,aim,cl,mix,ez,ramp,rnd,S} from '/engine/kit.js';
import {add,BG,vignette,tint,chip,tissue,wall,cellM,wet,bokeh} from '/engine/real.js';
export const captions='small';
const col=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),cl(k)),TAU=Math.PI*2;
const num=(text,x,y,k,size=150)=>{if(k>0)paint(c=>{c.globalAlpha=cl(k*3);c.font=`700 ${size}px Fredoka`;c.textAlign='center';c.textBaseline='middle';c.shadowColor='#000d';c.shadowBlur=24;c.fillStyle='#fff';c.fillText(text,x,y)})};
const bump=(t,a,w=.35)=>t>a&&t<a+w?Math.sin((t-a)/w*Math.PI):0;
const RED={base:'#b5323c',a:'#e0605a',b:'#6a1420'},inT=tissue(22,[],7,RED),outT=tissue(24,[[[[0,.5],[1,.5]],.012]],3),green=M('#5da33c',{roughness:.45,clearcoat:.3}),hairM=M('#f0b8a0',{roughness:.3,clearcoat:.6,emissive:'#a84a3a',emissiveIntensity:.3}),dark=M('#15171c',{roughness:.35,clearcoat:.5});
const cone=(r0,r1,h,m,n=10)=>{const c=new T.CylinderGeometry(r1,r0,h,n);c.translate(0,h/2,0);return mesh(c,m)};
// one half of the trap: hinge along y, reaching out along +x, inside facing +z. .hairs = its three trigger hairs
function lobe(off){const g=group(),L=1.7,H=1.5,B=.34,pt=(u,v)=>{const d=v*H*Math.pow(1-u*u,.42);return V(d,u*L,-B*Math.sin(Math.PI*v)*(1-.5*u*u))},nu=30,nv=16,p=[],uv=[],ix=[];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=pt(i/nu*1.96-.98,j/nv);p.push(q.x,q.y,q.z);uv.push(i/nu,j/nv)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1;ix.push(a,b,c+1,a,c+1,c)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
  g.add(mesh(geo,M('#fff',{...outT,bumpScale:3,side:T.DoubleSide,roughness:.45,clearcoat:.3})),mesh(geo,M('#fff',{...inT,bumpScale:3,side:T.DoubleSide,roughness:.4,clearcoat:.4,emissive:'#3a0808',emissiveIntensity:.3}),[0,0,.014]));
  for(let i=0;i<17;i++){const u=-.93+(i+off)*1.86/17,q=pt(u,1),o=cone(.032,.006,.5,green);o.position.copy(q);aim(o,V(.8,u*.9,.55));g.add(o)}
  g.hairs=[[-.38,.47],[.04,.56],[.42,.44]].map(([u,v])=>{const o=cone(.02,.004,.34,hairM);o.position.copy(pt(u,v));o.rotation.x=Math.PI/2;g.add(o);return o});return g}
function trap(G){const g=add(G,group()),R=add(g,group()),Lw=add(g,group()),Lp=add(Lw,group());Lw.scale.x=-1;const a=add(R,lobe(0)),b=add(Lp,lobe(.5));g.add(mesh(new T.CapsuleGeometry(.075,3.2,8,16),green));
  const st=leaf(3.4,1,leafMat('#3f8a35','#8ccf62'),{bend:.05});st.rotation.z=Math.PI;st.position.set(0,-1.55,-.12);g.add(st);g.set=k=>{R.rotation.y=-k;Lp.rotation.y=-k};g.hairs=[...a.hairs,...b.hairs];g.set(.5);return g}
function fly(s=1){const g=group(),w=M('#dfe8f0',{transparent:true,opacity:.45,roughness:.2,side:T.DoubleSide});g.add(ball([.1,.09,.16],dark),ball([.085,.08,.1],dark,[0,.01,.2]),ball(.06,M('#7a1a14',{roughness:.3}),[0,.02,.3]));
  for(const q of[-1,1]){const x=ball([.09,.006,.2],w,[q*.1,.09,-.02]);x.rotation.y=q*.35;g.add(x);for(let i=0;i<3;i++)g.add(tube([V(q*.07,-.02,.2-i*.13),V(q*.2,.03,.24-i*.15),V(q*.27,-.13,.27-i*.17)],.008,dark,8))}g.scale.setScalar(s);return g}
const day=(t,x=[-4,5,7])=>{S.background=BG.day;light(x,2.5,'#fff0d6',.45,1.6,'#ffe0b0')};
export default {
trap(G,{at,D}){bokeh(G,28);const tr=trap(G),c=at('count'),f=at('five');
  return t=>{day(t);tr.set(.5+.02*Math.sin(t*1.4));tr.rotation.y=mix(-.35,.25,t/D);look([0,mix(.6,.2,t/D),mix(10.5,8.6,ez(t/D))],[0,.05,0]);vignette(.7);
    [1,2,3,4,5].forEach((n,i)=>{const k=ramp(t,f-.9+i*.18,f-.8+i*.18);num(String(n),240+i*150,1560,k,110)})}},
hairs(G,{at,D,line}){const g=add(G,group()),geo=new T.PlaneGeometry(9,12,60,80),p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-.03*p.getX(i)**2-.012*p.getY(i)**2);geo.computeVertexNormals();
  g.add(mesh(geo,M('#fff',{...tissue(30,[],11,RED),bumpScale:5,roughness:.75,clearcoat:0,envMapIntensity:.2,emissive:'#3a0808',emissiveIntensity:.3})));
  const H=[[-1.1,-.9],[.5,.3],[1.5,-2]].map(([x,y],i)=>{const o=add(g,group());o.position.set(x,y,-.03*x*x-.012*y*y);o.add(ball([.16,.16,.1],hairM));const c=add(o,cone(.085,.012,1.7,hairM));c.rotation.x=Math.PI/2-.5;o.c=c;return o});
  const leg=add(g,group());leg.add(tube([V(.1,3.2,1.6),V(.3,1.8,1.5),V(.1,.9,1.25)],.09,dark,20),tube([V(.1,.9,1.25),V(0,.45,1.2),V(.08,.1,1.12)],.06,dark,12));for(let i=0;i<7;i++){const b=cone(.012,.002,.16,dark,6);b.position.set(.18,1.1+i*.28,1.4+i*.02);b.rotation.z=-1.2;leg.add(b)}
  const dr=add(g,drop(.22)),hs=at('hairs'),o1=at('one'),rd=at('raindrop'),T1=line(2);
  return t=>{S.background=BG.flesh;light([-5,3,4],1.9,'#fff0d6',.3,1.2,'#ffd0c0');const touch=ez(ramp(t,o1-.5,o1))*(1-ez(ramp(t,o1+.8,o1+1.4)));leg.position.set(.42,mix(3.4,.55,touch),.2);leg.visible=t>T1-.2;
    const fall=ramp(t,rd-.45,rd),hit=bump(t,rd,.6);dr.visible=t>rd-.45&&t<rd+.12;dr.position.set(1.62,mix(5,-1.1,fall),1.5);H[1].c.rotation.z=-.45*bump(t,o1-.05,.7);H[2].c.rotation.z=.5*hit;H[0].c.rotation.z=.03*Math.sin(t*2);
    look([mix(.8,.2,t/D),mix(-4.6,-4,t/D),mix(9.6,8.6,ez(t/D))],[.2,mix(-.4,-.2,t/D),.6]);vignette();
    chip(V(-1.1,-.4,1.6),'trigger hair',ramp(t,hs,hs+.2)*(1-ramp(t,T1-.3,T1-.1)),-40,-60,40);num('1',300,1180,ramp(t,o1,o1+.15)*(1-ramp(t,rd-.8,rd-.6)),200);chip(V(.5,-2.6,1),'one touch: nothing happens',ramp(t,o1+.6,o1+.8),0,0,40)}},
snap(G,{at,D,line}){bokeh(G,28);const tr=trap(G),f=add(tr,fly(1.5)),s2=at('second'),sn=at('snap');
  return t=>{day(t);const shut=ez(ramp(t,sn,sn+.12)),walk=ez(ramp(t,.1,s2));tr.set(mix(.5,1.44,shut));tr.rotation.y=mix(.5,.85,ez(ramp(t,sn+.3,D)));
    f.position.set(mix(.95,.32,walk),mix(.75,.1,walk)+.02*Math.sin(t*20),.16);f.rotation.set(Math.PI/2,0,2.2);f.visible=shut<.5;f.position.z=.3;tr.hairs[1].rotation.z=.5*bump(t,s2-.05,.5);
    look([0,mix(.5,.2,t/D),mix(8.4,9.4,shut)],[0,.05,0]);vignette(.7);num('2',820,1250,ramp(t,s2,s2+.12)*(1-ramp(t,sn+.5,sn+.8)),200);if(t>sn&&t<sn+.1)tint('255,250,220',.35*(1-(t-sn)/.1))}},
cells(G0,{at,D,line}){const g=add(G0,group());g.add(wall(12,14,18,5,{base:'#3d6a34',a:'#6fb04a',b:'#174a1c'},-1.1,'#557a48'));const C=[],cell=(x,y,sx,sy,c)=>{const m=cellM(c,.1),o=ball([sx,sy,.6],m,[x,y,0]);g.add(o);C.push([m,x,y])};
  for(let i=0;i<11;i++)cell((i-5)*.58,1.05,.3,.2,'#c2454a');for(let j=0;j<4;j++)for(let i=0;i<10;i++)cell((i-4.5)*.62+(j%2?.3:0)+(rnd(i+j*20)-.5)*.08,.5-j*.58,.29,.28,j<2?'#4aa83c':'#6cba50');for(let i=0;i<11;i++)cell((i-5)*.58,-1.85,.3,.2,'#8fca62');
  const h=add(g,group());h.position.set(0,1.2,0);h.add(ball([.24,.2,.3],hairM),cone(.1,.012,1.7,hairM));const sp=add(g,glow('#ffe36a',1.1,0)),T1=line(1),ts=[at('spark'),at('one'),at('two')-.28,at('two'),T1+.25],one=at('one'),two=at('two'),fg=at('forgets');
  return t=>{S.background=BG.leaf;light([-4,5,7],2.3,'#fff0d6',.38,1.5,'#b8dcff');let e=0;C.forEach(([m,x,y])=>{let k=0;for(const s of ts){const dt=t-s;if(dt>0&&dt<1.6){const d=Math.hypot(x,y-1.1)-dt*4.5;k=Math.max(k,Math.exp(-d*d*2.2)*(1-dt/1.6))}}m.emissive.set(col(m.color,'#ffe36a',k));m.emissiveIntensity=.1+1.3*k});
    for(const s of ts)e=Math.max(e,bump(t,s,.3));h.rotation.z=-.35*e;sp.position.set(0,1.15,.7);sp.material.opacity=.9*e;look([mix(.5,0,t/D),mix(.5,.2,t/D),mix(10.4,9.6,ez(t/D))],[0,.95,0]);vignette();
    const n=t<one?0:t<two?1:t<T1?2:t<T1+.25?0:t<fg?1:0,keep=t>T1+.25&&t<fg?1-(t-T1-.25)/(fg-T1-.25):0,k0=ramp(t,one-.3,one-.1);
    if(k0>0)paint(c=>{c.globalAlpha=k0;for(let i=0;i<2;i++){const x=470+i*140,y=1560;c.beginPath();c.arc(x,y,46,0,7);c.fillStyle=i<n?'#ffe36a':'#0b1220cc';c.fill();c.lineWidth=6;c.strokeStyle='#fff';c.stroke()}
      if(keep>0){c.beginPath();c.arc(470,1560,64,-Math.PI/2,-Math.PI/2+TAU*keep);c.strokeStyle='#ffe36a';c.lineWidth=8;c.stroke()}});
    chip(V(0,0,0),'waits',ramp(t,one+.3,one+.5)*(1-ramp(t,two-.5,two-.3)),0,760,40);chip(V(0,0,0),'shuts!',ramp(t,two,two+.15)*(1-ramp(t,T1-.2,T1)),0,760,40);chip(V(0,0,0),'forgotten',ramp(t,fg,fg+.2),0,760,40)}},
why(G,{at,D}){bokeh(G,28);const tr=trap(G),o=at('opening'),h=at('half');
  return t=>{const k=ez(ramp(t,o,D-.2)),night=Math.sin(Math.PI*k)**2;S.background=BG.day;light([mix(-6,6,k),5,7],mix(2.5,1.1,night),col('#fff0d6','#9ab4ff',night),mix(.45,.22,night),1.6,'#ffe0b0');tr.set(mix(1.44,.5,k)+.01*Math.sin(t*2));tr.rotation.y=mix(.7,.1,t/D);
    look([0,.4,mix(9.6,9,t/D)],[0,.05,0]);vignette(.7);tint('20,50,160',.25*night);
    if(t>o-.2)paint(c=>{c.globalAlpha=ramp(t,o-.2,o);c.strokeStyle='#ffffff50';c.lineWidth=5;c.beginPath();c.arc(540,1700,330,Math.PI*1.18,Math.PI*1.82);c.stroke();const a=Math.PI*mix(1.18,1.82,k),x=540+330*Math.cos(a),y=1700+330*Math.sin(a);c.beginPath();c.arc(x,y,34,0,7);c.fillStyle=night>.5?'#dfe8ff':'#ffd84a';c.shadowColor=c.fillStyle;c.shadowBlur=30;c.fill()});
    chip(V(0,0,0),'half a day to open again',ramp(t,h,h+.2),0,800,40)}},
inside(G0,{at,D,line}){const g=add(G0,group());g.add(wall(12,14,16,9,{base:'#24401f',a:'#3d6a34',b:'#0e2410'},-1.2,'#3a5a34'));g.scale.setScalar(.8);g.position.y=-.25;const R=2.2,th=1,cx=R*Math.cos(th),arc=(r0,r1)=>{const s=new T.Shape();for(let i=0;i<=30;i++){const a=mix(-th,th,i/30);s[i?'lineTo':'moveTo'](-cx+r1*Math.cos(a),r1*Math.sin(a))}for(let i=30;i>=0;i--){const a=mix(-th,th,i/30);s.lineTo(-cx+r0*Math.cos(a),r0*Math.sin(a))}return new T.ExtrudeGeometry(s,{depth:.7,bevelEnabled:false,curveSegments:30})};
  const gm=M('#fff',{map:tissue(16,[],3).map,roughness:.45,clearcoat:.3}),rm=M('#fff',{map:tissue(16,[],7,RED).map,roughness:.4,clearcoat:.4,emissive:'#3a0808',emissiveIntensity:.3}),Ls=[-1,1].map(s=>{const o=add(g,group());o.scale.x=s;o.add(mesh(arc(R-.3,R),gm,[0,0,-.35]),mesh(arc(R-.42,R-.3),rm,[0,0,-.33]));
    o.hairs=[-.55,.35].map(a=>{const c=cone(.035,.006,.55,hairM);c.position.set(-cx+(R-.42)*Math.cos(a),(R-.42)*Math.sin(a),.1);c.rotation.z=Math.PI/2+a;o.add(c);return c});
    o.dr=[...Array(7)].map((_,i)=>{const a=mix(-.8,.7,i/6),d=add(o,ball(.07,M('#d9e86a',{roughness:.05,clearcoat:1,emissive:'#8a9a1a',emissiveIntensity:.5,transparent:true,opacity:.9}),[-cx+(R-.5)*Math.cos(a),(R-.5)*Math.sin(a),.25]));d.y0=d.position.y;return d});
    for(let i=0;i<4;i++){const c=cone(.04,.006,.75,green);c.position.set(-cx+(R-.1)*Math.cos(th)-.02,R*Math.sin(th)-.05,(i-1.5)*.16);c.rotation.z=.5;o.add(c)}return o});
  g.add(ball([.16,.16,.5],green,[0,-R*Math.sin(th),0]));const f=add(g,fly(2.6)),pool=add(g,ball(1,M('#d9e86a',{roughness:.05,clearcoat:1,emissive:'#8a9a1a',emissiveIntensity:.45,transparent:true,opacity:.55}),[0,-1.2,.3]));
  const T1=line(1),T2=line(2),c3=at('three'),c4=at('four'),c5=at('five'),se=at('seals'),ju=at('juices'),wk=at('week'),hits=[.5,1.3,c3,c4,c5];
  return t=>{S.background=BG.leaf;light([-4,5,7],2.2,'#fff0d6',.36,1.5,'#b8dcff');const sq=ez(ramp(t,se-.2,se+.8)),j=ez(ramp(t,ju-.6,T2+1)),eat=ez(ramp(t,T2,D)),wr=(1-.8*sq)*(1-eat);
    Ls.forEach((o,i)=>{o.scale.x=(i?1:-1)*mix(1,.68,sq);o.hairs.forEach((c,n)=>{c.rotation.z=Math.PI/2+(n?.35:-.55)+.5*Math.max(...hits.map((h,q)=>(q+n+i)%2?bump(t,h,.35):0))});o.dr.forEach((d,n)=>{d.scale.setScalar(.07*cl(j*1.6-n*.08)*(1-eat*.5));d.position.y=d.y0-.5*((t*.25+n*.3)%1)*j})});
    f.position.set(.12*Math.sin(t*9)*wr,-.25+.1*Math.sin(t*13)*wr-.5*eat,.15);f.rotation.set(Math.PI/2+.2*Math.sin(t*17)*wr,0,.5+.5*Math.sin(t*11)*wr);f.scale.setScalar(2.6*mix(1,.55,eat));pool.scale.set(mix(.05,.27,j),mix(.05,.3+.25*eat,j),.2);pool.position.y=-.85+.1*j;
    look([mix(.5,0,t/D),mix(.4,.1,t/D),mix(10.4,9.2,ez(t/D))],[0,.1,0]);vignette();num('3',540,1650,ramp(t,c3,c3+.1)*(1-ramp(t,c4-.15,c4-.05)),190);num('4',540,1650,ramp(t,c4,c4+.1)*(1-ramp(t,c5-.15,c5-.05)),190);num('5',540,1650,ramp(t,c5,c5+.1)*(1-ramp(t,se-.4,se-.2)),190);
    chip(V(0,0,0),'sealed tight',ramp(t,se+.3,se+.5)*(1-ramp(t,ju-.3,ju-.1)),0,700,40);chip(V(0,0,0),'stomach juices',ramp(t,ju,ju+.2)*(1-ramp(t,wk-.5,wk-.3)),0,700,40);chip(V(0,0,0),'about a week',ramp(t,wk-.2,wk),0,700,40)}},
rain(G,{at,D}){bokeh(G,28,['#9ab8c8','#c8d8e0','#5f8e75','#ffffff']);const tr=trap(G),dr=[...Array(7)].map(()=>add(G,drop(.09))),hit=add(tr,drop(.11)),r=at('raindrop'),b=at('brain');
  return t=>{S.background=BG.day;light([-4,5,7],2,'#e8f0f4',.42,1.6,'#c8e0ff');tr.set(.5+.015*Math.sin(t*1.4));tr.rotation.y=mix(.25,-.15,t/D);dr.forEach((d,i)=>{const q=(t*.9+rnd(i)*3)%1;d.position.set((rnd(i+5)-.5)*5+(Math.abs(rnd(i+5)-.5)<.25?2.2:0),mix(5,-5,q),(rnd(i+9)-.5)*2-1)});
    const fall=ramp(t,r-.5,r);hit.visible=t>r-.5&&t<r+.1;hit.position.set(.62,mix(5,.12,fall),.3);tr.hairs[1].rotation.z=.6*bump(t,r,.5);
    look([0,mix(.3,.6,t/D),mix(8.6,10.4,ez(t/D))],[0,.05,0]);vignette(.7);num('1',800,1200,ramp(t,r,r+.12)*(1-ramp(t,r+1.1,r+1.5)),170);chip(V(0,0,0),'still open',ramp(t,b-.6,b-.4),0,780,40)}}
};
