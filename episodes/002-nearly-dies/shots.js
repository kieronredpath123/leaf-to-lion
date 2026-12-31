// Hummingbird torpor, in the realistic look: feathers, skin and eye up close, and cutaways of what is under them.
import {T,V,M,ball,cyl,mesh,tube,group,glow,look,light,paint,cl,mix,ez,ramp,rnd,S,cam} from '/engine/kit.js';
import {add,cv,BG,vignette,tint,chip,tissue,FLESH,wall,wet,quill,plumeM,GREENS,RUBY,plumage,organ,squeeze,trace,fat,bokeh} from '/engine/real.js';
export const captions='small';
const col=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),cl(k)),TAU=Math.PI*2;
const num=(text,x,y,k,size=120)=>{if(k>0)paint(c=>{c.globalAlpha=cl(k*3);c.font=`700 ${size}px Fredoka`;c.textAlign='center';c.textBaseline='middle';c.shadowColor='#000d';c.shadowBlur=24;c.fillStyle='#fff';c.fillText(text,x,y)})};
const heat=(g,n,c='#ff8a2a')=>[...Array(n)].map(()=>add(g,glow(c,.5,0)));
// the chest, cut open from the side: feathers, skin, flight muscle, ribs, lungs, heart
function chest(g){g.add(wall(12,14,18,8,FLESH,-1.3,'#7a2a2c'));const fm=plumeM(...GREENS[0],{bumpScale:0});for(let i=0;i<10;i++){const f=mesh(quill,fm);f.scale.set(.75,1.5,1);f.position.set(-3.6+i*.72,3.4+(i%2)*.05,.3);f.rotation.set(-1.2,0,Math.PI/2+.12);g.add(f)}
  g.add(mesh(new T.BoxGeometry(6.4,.16,1.4),wet('#e9b3a2',.12),[0,3,0]),mesh(new T.BoxGeometry(6.4,.1,1.4),wet('#f3dba0',.15),[0,2.86,0]));
  const mus=wet('#8f2326',.22);for(let j=0;j<5;j++)for(let i=0;i<3;i++){const o=mesh(new T.CapsuleGeometry(.125,2.1,6,16),mus,[(i-1)*2.2+(j%2?.6:-.3),2.62-j*.25,.1+(j%2)*.08]);o.rotation.z=Math.PI/2;g.add(o)}
  const bone=M('#efe4cc',{roughness:.45,clearcoat:.3});for(let i=0;i<5;i++)g.add(ball([.3,.17,.7],bone,[(i-2)*1.25,1.25-Math.abs(i-2)*.16,0]));
  const lung=M('#e69aa2',{roughness:.5,clearcoat:.4,emissive:'#7a2a34',emissiveIntensity:.25});for(const s of[-1,1])for(let i=0;i<9;i++)g.add(ball(.36+rnd(i+s)*.2,lung,[s*(1.75+rnd(i*3+s)*.7),.3-i*.3+rnd(i)*.2,-.5+rnd(i+9)*.3]));
  const h=organ();h.position.set(.1,-1.25,0);h.rotation.z=.15;g.add(h);return h}
// a body cut straight through: feathers round the rim, skin, muscle, and the warm middle
function slice(g,R,x,y,seed){const o=add(g,group());o.position.set(x,y,0);const n=Math.round(TAU*R/.07),L=.14+.07*R,fm=GREENS.map(c=>plumeM(...c,{bumpScale:0}));
  for(let i=0;i<n;i++){const a=i/n*TAU,f=mesh(quill,fm[i%3]);f.scale.set(L*.6,L*(1.5+rnd(i+seed)*.3),1);f.position.set(Math.cos(a)*R*.9,Math.sin(a)*R*.9,(i%3)*.012);f.rotation.z=a+Math.PI-.45;o.add(f)}
  const disc=(r,m,z)=>{const d=mesh(new T.CircleGeometry(r,64),m,[0,0,z],false);o.add(d);return d};
  disc(R*.88,wet('#f0c9a0',.15),.03);disc(R*.82,M('#fff',{map:tissue(Math.max(4,Math.round(R*9)),[],seed,FLESH).map,roughness:.35,clearcoat:.5,emissive:'#4a0c10',emissiveIntensity:.4}),.04);
  disc(R*.5,wet('#d98a90',.2),.05);for(let i=0;i<7;i++){const a=i/7*TAU+seed,r=R*(.14+rnd(i+seed)*.07);o.add(ball([r,r*.9,r*.5],wet(i%3?'#b9545c':'#8a1620',.25),[Math.cos(a)*R*.27*(i?1:0),Math.sin(a)*R*.27*(i?1:0),.06]))}
  o.core=add(o,glow('#ff9a3a',R*2.3,0));o.core.position.z=.5;o.R=R;return o}
// a strip of flight muscle fibre, with its bands
const bands=(()=>{const[c,x]=cv(64,1024);for(let i=0;i<128;i++){x.fillStyle=i%2?'#7a1a1e':'#c2454a';x.fillRect(0,i*8,64,8)}x.fillStyle='rgba(255,220,200,.18)';x.fillRect(20,0,14,1024);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})();
export default {
plumage(g,{at,D}){const F=plumage(g),a=at('dies'),b=at('breakfast');
  return t=>{const dead=ez(ramp(t,a,a+.3))*(1-ez(ramp(t,b-.15,b+.35))),beat=Math.abs(Math.sin(t*Math.PI*6))*(1-dead);S.background=BG.leaf;light([-5,5,6],mix(2.5,1.2,dead),col('#fff2d8','#a8c0ff',dead),mix(.45,.25,dead),1.8,'#c8e8ff');
    F.forEach(([f,p,z])=>{f.rotation.x=.22+.035*Math.sin(t*3+p*6)*(1-.85*dead)+.02*beat;f.position.z=z+.03*beat*Math.exp(-((f.position.x)**2+(f.position.y+.2)**2)/3)});
    look([mix(-.8,-.2,t/D),mix(-1.6,-.9,t/D),mix(8.6,6,ez(t/D))],[0,mix(.4,0,t/D),0]);vignette();tint('30,70,190',.3*dead)}},
heart(G0,{at,D}){const g=add(G0,group()),h=chest(g),hb=at('heart'),tw=at('twelve'),tn=at('twenty'),ph=u=>Math.max(0,6*(u-hb)),rt=()=>6;
  return t=>{S.background=BG.flesh;light([-4,5,7],2.4,'#fff0d6',.4,1.6,'#ffd0c0');h.scale.setScalar(6.2*(1+.1*squeeze(6*Math.max(0,t-hb)+(t<hb?6*t:0),6)));
    look([mix(.8,.1,t/D),mix(1.2,-.6,ez(t/2.5)),mix(11.5,10.6,ez(t/D))],[0,mix(1.6,-.9,ez(t/2.5)),0]);vignette();if(t>hb)trace(ph,rt,t,{k:ramp(t,hb,hb+.3),y:1640});
    chip(V(1.2,2.3,.4),'flight muscle',ramp(t,.4,.6)*(1-ramp(t,1.7,1.9)),60,-10);chip(V(.9,-.9,.9),'heart',ramp(t,hb,hb+.2)*(1-ramp(t,tw-.3,tw-.1)),150,-60);
    chip(V(0,-3.6,.9),'1,200 beats a minute',ramp(t,tw,tw+.2)*(1-ramp(t,tn-.25,tn-.1)),0,0,40);chip(V(0,-3.6,.9),'20 beats every second',ramp(t,tn,tn+.2),0,0,40)}},
nectar(G0,{at,D}){bokeh(G0,26,['#b7e07a','#f6e7a0','#5fae55','#ff9a6a']);const g=add(G0,group());g.position.set(-1.5,-2.7,0);g.rotation.z=-.6;
  const P=new T.SplineCurve([[.02,0],[.3,.06],[.42,.4],[.37,.9],[.3,1.5],[.32,2.4],[.4,3.2],[.62,3.8],[1.1,4.3],[1.75,4.6]].map(p=>new T.Vector2(...p))).getPoints(48),tx=tissue(26,[[[[.25,0],[.25,1]],.01],[[[.5,0],[.5,1]],.01],[[[.75,0],[.75,1]],.01]],4,{base:'#d8402a',a:'#ff7a4a',b:'#8a1a14',vein:'#ffb38a'});
  g.add(mesh(new T.LatheGeometry(P,48,Math.PI/2,Math.PI),M('#fff',{...tx,bumpScale:3,side:T.DoubleSide,roughness:.45,clearcoat:.3,emissive:'#5a1008',emissiveIntensity:.35})));
  const rimM=M('#ffc8a8',{roughness:.3,clearcoat:.6});for(const s of[-1,1])g.add(tube(P.map(p=>V(s*p.x,p.y,0)),.035,rimM,80));
  const cup=new T.SplineCurve([[.03,-.12],[.4,-.05],[.52,.35],[.42,.85],[.5,1.15]].map(p=>new T.Vector2(...p))).getPoints(24),green=M('#4f9a3a',{roughness:.5,side:T.DoubleSide,clearcoat:.2});g.add(mesh(new T.LatheGeometry(cup,40,Math.PI/2,Math.PI),green),cyl(.09,.11,3,green,[0,-1.6,-.05]));
  const sh=new T.Shape(),lv=1.3,inner=P.filter(p=>p.y<=lv&&p.y>.03);sh.moveTo(0,.05);inner.forEach(p=>sh.lineTo(p.x*.9,p.y));[...inner].reverse().forEach(p=>sh.lineTo(-p.x*.9,p.y));sh.lineTo(0,.05);
  const nec=add(g,mesh(new T.ShapeGeometry(sh),M('#ffc640',{roughness:.05,clearcoat:1,emissive:'#d08a00',emissiveIntensity:.55,transparent:true,opacity:.92}),[0,0,.02],false)),shine=add(g,glow('#ffd76a',1.6,.35));shine.position.set(0,.7,.3);
  g.add(ball([.13,.2,.13],M('#7dbb58',{roughness:.3,clearcoat:.5}),[0,.3,-.06]),tube([V(0,.45,-.1),V(-.05,2,-.18),V(-.1,3.6,-.2),V(-.2,4.5,-.1)],.022,M('#ffe9c8',{roughness:.4}),30));
  const an=M('#ffd23a',{roughness:.5,emissive:'#a87a00',emissiveIntensity:.3});[-.2,-.07,.12,.24].forEach((x,i)=>{g.add(tube([V(x*.6,.5,-.22),V(x,2.4,-.25),V(x*1.6,4-i*.08,-.3)],.014,rimM,30),ball([.06,.12,.06],an,[x*1.6,4.05-i*.08,-.3]))});
  const beak=add(g,mesh(new T.CylinderGeometry(.1,.016,5.2,20),M('#15171c',{roughness:.28,clearcoat:.7}),[.05,4.6,.05])),tg=add(g,group()),tm=M('#f3c2c0',{roughness:.3,clearcoat:.6}),tc=new T.CylinderGeometry(.013,.013,1,10);tc.translate(0,-.5,0);const tl=add(tg,mesh(tc,tm)),fork=[-1,1].map(s=>{const f=add(tg,mesh(tc,tm));f.scale.set(.7,.16,.7);f.rotation.z=s*.22;return f});
  const a=at('nectar'),w=at('weight');
  return t=>{S.background=BG.day;light([-4,5,7],2.5,'#fff0d6',.45,1.6,'#ffe0b0');const inn=ez(ramp(t,.1,.9)),tip=mix(4.2,1.95,inn),lick=inn>.95?.5-.5*Math.cos(t*TAU*5):0,L=.12+.8*lick,drain=mix(1,.72,ez(ramp(t,1,D)));
    beak.position.y=tip+2.6;tg.position.set(.05,tip,.05);tl.scale.y=L;fork.forEach(f=>f.position.y=-L);nec.scale.y=drain;shine.position.y=.7*drain;
    look([mix(.5,0,t/D),mix(.3,-.5,t/D),mix(10.2,8.4,ez(t/D))],[mix(0,-.35,t/D),mix(-.1,-.8,t/D),0]);vignette(.7);
    chip(V(-.3,-.75,.4),'tongue',ramp(t,1,1.2)*(1-ramp(t,a-.3,a-.1)),150,-20);chip(V(-1.15,-2.2,.4),'nectar',ramp(t,a,a+.2),170,30);chip(V(.2,-3.05,0),'more than its own weight, every day',ramp(t,w,w+.2),0,0,38)}},
skin(G0,{at,D}){const g=add(G0,group());g.add(wall(12,14,20,3,FLESH,-1.1,'#6a2426'));const fm=GREENS.map(c=>plumeM(...c));
  for(let z=0;z<3;z++)for(let i=0;i<24;i++){const f=mesh(quill,fm[(i+z)%3]);f.scale.set(.62,1.75+rnd(i+z*30)*.3,1);f.position.set(-4.2+i*.36+z*.12,1.45,-.3+z*.35);f.rotation.set(-.12,0,Math.PI-1.12+(rnd(i*3+z)-.5)*.1);g.add(f)}
  g.add(mesh(new T.BoxGeometry(8,.2,1.5),wet('#e9b3a2',.14),[0,1.36,0]));const F=fat(g,-3.6,3.6,.3,1.26,.2,.3,5,.25);
  const mus=wet('#8f2326',.22);for(let j=0;j<9;j++)for(let i=0;i<4;i++){const o=mesh(new T.CapsuleGeometry(.15,2.2,6,16),mus,[(i-1.5)*2.5+(j%2?.7:-.4),.02-j*.32,.1+(j%2)*.1]);o.rotation.z=Math.PI/2;g.add(o)}
  g.add(tube([V(-4,.2,.75),V(-2,.32,.8),V(0,.16,.78),V(2,.3,.8),V(4,.2,.75)],.05,wet('#d0343a',.4),60),tube([V(-4,.05,.6),V(-1.5,-.05,.66),V(1,.08,.62),V(4,-.02,.6)],.045,wet('#4668b8',.3),60));
  const H=heat(g,22),a=at('dark'),h=at('tiny')+.5;
  return t=>{const n=ez(ramp(t,a-.1,a+.6)),k=ramp(t,h-.6,h+.2);S.background=BG.flesh;light([-4,5,7],mix(2.4,1.1,n),col('#fff0d6','#9ab4ff',n),mix(.4,.22,n),mix(1.4,1.9,n),col('#ffd0c0','#7fa0ff',n));
    H.forEach((p,i)=>{const q=(t*.32+rnd(i)*3)%1,x=(rnd(i+20)-.5)*5+Math.sin(q*5+i)*.15;p.position.set(x+q*.5,mix(-.6,4.3,q),.9);p.scale.setScalar(.35+q*.5);p.material.opacity=.5*k*Math.sin(Math.PI*q)});
    look([mix(.7,.1,t/D),mix(1.6,.9,t/D),mix(10.4,9,ez(t/D))],[0,mix(1.1,.6,t/D),0]);vignette();tint('20,50,160',.2*n);
    chip(V(-.6,2.6,.5),'feathers',ramp(t,.4,.6)*(1-ramp(t,a-.2,a)),0,0);chip(V(.9,.8,.6),'fat',ramp(t,.7,.9)*(1-ramp(t,a-.2,a)),80,10);chip(V(-.7,-1,.5),'muscle',ramp(t,1,1.2)*(1-ramp(t,a-.2,a)),0,0);chip(V(.2,1.9,.9),'heat escaping',ramp(t,h,h+.2),0,0)}},
small(g,{at,D}){const big=slice(g,2,.15,.55,3),tiny=slice(g,.4,0,-2.55,9),air=heat(g,26,'#6aa0ff'),leak=heat(g,14),s=at('surface'),w=at('warmth');
  return t=>{const o=ez(ramp(t,s-1.1,s+.3)),k=ez(ramp(t,w-.2,w+.5));S.background=BG.night;light([-4,5,7],1.9,'#dfe6ff',.3,1.6,'#7fa0ff');
    big.core.scale.setScalar(3.4);big.core.material.opacity=k;tiny.core.scale.setScalar(2.3+.15*Math.sin(t*5));tiny.core.material.opacity=k;
    air.forEach((p,i)=>{const q=(t*.12+rnd(i))%1;p.position.set(mix(-3.2,3.2,q),(rnd(i+7)-.5)*7.5,-.6);p.scale.setScalar(.6+rnd(i+3));p.material.opacity=.12*Math.sin(Math.PI*q)});
    leak.forEach((p,i)=>{const q=(t*.55+i/14)%1,a=i/14*TAU+.3,r=.34+q*.75;p.position.set(Math.cos(a)*r,-2.55+Math.sin(a)*r,.6);p.scale.setScalar(.22+q*.25);p.material.opacity=.6*k*(1-q)});
    look([0,mix(-2.5,.8,o),mix(2.7,12.4,o)],[0,mix(-2.55,.75,o),0]);vignette();
    chip(V(.45,-2.55,.3),'hummingbird',ramp(t,s-.2,s)*1,170,0);chip(V(1.3,-1.2,.3),'a bigger bird',ramp(t,s+.3,s+.5),150,60);chip(V(-.5,-2.55,.3),'warmth at the edge',ramp(t,w+.5,w+.7),-170,0)}},
fat(g,{at,D}){g.add(wall(10,12,14,6,FLESH,-.9,'#7a2a2c'));const C=fat(g,-2.6,2.6,-3.3,2.3,.26,.55,21),ves=wet('#d0343a',.45);g.add(tube([V(-3,1.4,.75),V(-1,.9,.8),V(.6,1.3,.8),V(3,.7,.75)],.04,ves,60),tube([V(-3,-1.2,.75),V(-.8,-1.6,.8),V(1.2,-1.1,.8),V(3,-1.7,.75)],.04,ves,60));
  const U=heat(g,16,'#ffc23a'),w=at('warm');
  return t=>{S.background=BG.flesh;const n=ramp(t,.3,D);light([-4,5,7],mix(2.2,1.3,n),col('#ffe9c8','#aabcff',n),.35,1.6,'#9ab0ff');C.forEach(([o,r,p])=>{const k=mix(1,.3,ez(ramp(t,w-.4+p*(D-w-.9),w+.9+p*(D-w-.9))));o.scale.set(r*k,r*k*.95,r*.9*k)});
    U.forEach((p,i)=>{const q=(t*.5+i/16)%1,up=i%2;p.position.set(mix(-2.8,2.8,q),(up?1.1:-1.4)+Math.sin(q*6+i)*.3,.85);p.scale.setScalar(.3);p.material.opacity=.7*ramp(t,w-.3,w+.2)*Math.sin(Math.PI*q)});
    look([mix(.4,0,t/D),mix(.2,-.2,t/D),mix(9.6,8.4,ez(t/D))],[0,-.3,0]);vignette();chip(V(0,-2.6,.6),"fat: the night's fuel",ramp(t,.4,.6),0,0,40)}},
off(G0,{at,D,line}){const g=add(G0,group());g.add(wall(12,14,16,8,FLESH,-1.6,'#5a1c20'));const lung=M('#b8707a',{roughness:.6,emissive:'#5a1c26',emissiveIntensity:.25});for(const s of[-1,1])for(let i=0;i<8;i++)g.add(ball(.5+rnd(i+s)*.25,lung,[s*(2.1+rnd(i*3+s)*.6),1.6-i*.55+rnd(i)*.2,-1+rnd(i+9)*.3]));
  const h=add(g,organ());h.position.set(.1,-.9,0);h.rotation.z=.15;const T1=line(1),sl=at('forty'),cd=at('cold'),N=Math.ceil((D+2)*120),R=[],P=[0];for(let i=0;i<N;i++){const u=i/120;R.push(u<T1+1.2?6:mix(6,.8,cl((u-T1-1.2)/2.2)));P.push(u<T1?6*u:(Math.abs(u-T1)<1/240?0:P[i])+R[i]/120)}
  const ix=u=>Math.min(N-1,Math.max(0,Math.round(u*120))),ph=u=>P[ix(u)],rt=u=>R[ix(u)];
  return t=>{const cold=ez(ramp(t,cd-.4,D)),off=ez(ramp(t,T1-.15,T1+.6));S.background=BG.flesh;light([-4,5,7],mix(2.5,1.5,off),col('#fff0d6','#b4c6ff',off),.4,mix(1.6,2,off),col('#ffd0c0','#7fa0ff',off));
    h.scale.setScalar(5.6*(1+.1*squeeze(ph(t),rt(t))));look([mix(.6,0,t/D),mix(.3,-.2,t/D),mix(8.2,7,ez(t/D))],[0,-.15,0]);vignette();tint('30,80,200',.14*off+.16*cold);trace(ph,rt,t,{col:off>.5?'#9ab8ff':'#ff7a7a'});
    const bpm=Math.round((40+(rt(t)-.8)/5.2*1160)/10)*10;chip(V(0,-.15,0),`${bpm.toLocaleString('en')} beats a minute`,ramp(t,T1+.2,T1+.4),0,760,42)}},
cold(g,{at,D}){const F=plumage(g,{ruby:()=>false}),mist=heat(g,18,'#9ab8ff'),a=at('three'),f=at('fridge');
  return t=>{S.background=BG.night;light([-5,5,6],1.25,'#a8c0ff',.24,2,'#8fb0ff');const b=squeeze(t*.8,.8);F.forEach(([q,p,z])=>{q.rotation.x=.4+.01*Math.sin(t*1.2+p*6);q.position.z=z+.02*b*Math.exp(-((q.position.x)**2+(q.position.y+.2)**2)/3)});
    mist.forEach((p,i)=>{const q=(t*.1+rnd(i))%1;p.position.set(mix(-3,3,q),(rnd(i+7)-.5)*7,1.6);p.scale.setScalar(1.2+rnd(i+3));p.material.opacity=.1*Math.sin(Math.PI*q)});
    look([mix(.6,-.2,t/D),mix(-.6,-1.2,t/D),mix(7,8,ez(t/D))],[0,mix(-.2,.2,t/D),0]);vignette();tint('30,70,190',.3);
    const temp=mix(40,3.3,ez(ramp(t,.4,a+.1))),Y=v=>1400-v*19,x0=930;paint(c=>{c.fillStyle='#0b1220cc';c.beginPath();c.roundRect(x0-22,Y(42)-10,44,Y(0)-Y(42)+50,22);c.fill();c.fillStyle='#ffffff30';c.fillRect(x0-7,Y(40),14,Y(0)-Y(40));const gr=c.createLinearGradient(0,Y(40),0,Y(0));gr.addColorStop(0,'#ff6a4a');gr.addColorStop(1,'#6ab8ff');c.fillStyle=gr;c.fillRect(x0-7,Y(temp),14,Y(0)-Y(temp)+16);c.beginPath();c.arc(x0,Y(0)+18,15,0,7);c.fill();
      c.font='600 30px Fredoka';c.textAlign='right';c.textBaseline='middle';c.fillStyle='#ffffffb0';for(const v of[0,10,20,30,40]){c.fillRect(x0-34,Y(v)-1,10,2);c.fillText(v+'°',x0-42,Y(v))}});
    num(temp.toFixed(1)+'°C',540,1010,ramp(t,.4,.6),150);chip(V(0,0,0),'by day: about 40°C',ramp(t,.5,.7)*(1-ramp(t,a-.5,a-.3)),0,-190);chip(V(0,-1.6,0),'your fridge: about 4°C',ramp(t,f-.1,f+.1),0,0,40)}},
weigh(g,{at,D}){g.add(wall(10,12,14,11,FLESH,-.9,'#7a2a2c'));const A=fat(g,-2.3,2.3,.75,2.5,.22,.42,31),B=fat(g,-2.3,2.3,-2.55,-.8,.22,.42,57),bar=mesh(new T.BoxGeometry(6,.06,.3),M('#f0d9c8',{roughness:.4}),[0,-.02,.4]);g.add(bar);
  const a=at('two'),b=at('fifteen'),s=at('birds',1);
  return t=>{S.background=BG.flesh;light([-4,5,7],2.2,'#ffe9c8',.35,1.5,'#ffd0c0');const ka=mix(1,.93,ez(ramp(t,.6,a+.3))),kb=mix(1,.5,ez(ramp(t,s-.3,b+.5)));A.forEach(([o,r])=>o.scale.set(r*ka,r*ka*.95,r*.9*ka));B.forEach(([o,r])=>o.scale.set(r*kb,r*kb*.95,r*.9*kb));
    look([0,.5,mix(10.6,10.2,t/D)],[0,.45,0]);vignette(.7);chip(V(0,.38,.6),'shut down all night',ramp(t,.9,1.1),0,0,40);chip(V(0,-.42,.6),'barely shut down',ramp(t,s,s+.2),0,0,40);
    const py=v=>(1-V(0,v,.6).project(cam).y)*960;num('2% lost',540,py(1.6),ramp(t,a,a+.2));num('up to 15% lost',540,py(-1.7),ramp(t,b,b+.2),110)}},
shiver(g,{at,D}){g.add(wall(12,14,16,13,FLESH,-1.4,'#5a1c20'));const fib=[...Array(11)].map((_,i)=>{const m=M('#fff',{map:bands,roughness:.3,clearcoat:.6,emissive:'#ff5a1a',emissiveIntensity:0}),o=mesh(new T.CapsuleGeometry(.3,11,8,20),m,[(i-5)*.62,0,(i%2)*.22-.1]);o.x0=o.position.x;add(g,o);return o});g.rotation.z=.55;
  const H=heat(g,20),s=at('shivers'),w=at('warms'),d=at('degree');
  return t=>{const k=ez(ramp(t,s-.1,s+.5)),warm=ez(ramp(t,s,D));S.background=BG.flesh;light([-4,5,7],mix(1.3,2.5,warm),col('#a8c0ff','#ffe2b0',warm),mix(.24,.45,warm),1.8,col('#7fa0ff','#ffc890',warm));
    fib.forEach((o,i)=>{o.position.x=o.x0+.035*k*Math.sin(t*TAU*11+i*2.1);o.scale.set(1+.05*k*Math.sin(t*TAU*11+i),1,1);o.material.emissiveIntensity=.5*warm});
    H.forEach((p,i)=>{const q=(t*.4+rnd(i)*3)%1;p.position.set((rnd(i+20)-.5)*6,(rnd(i+40)-.5)*8,.7+q);p.scale.setScalar(.4+q*.6);p.material.opacity=.4*warm*Math.sin(Math.PI*q)});
    look([mix(.5,0,t/D),mix(.4,0,t/D),mix(8.6,7.4,ez(t/D))],[0,0,0]);vignette();tint('30,70,190',.25*(1-warm));
    chip(V(0,-.3,.8),'flight muscle',ramp(t,s-.3,s-.1)*(1-ramp(t,w-.3,w-.1)),0,0,40);chip(V(0,-1.6,.8),'about 1.5°C warmer every minute',ramp(t,d-.4,d-.2),0,0,40)}},
wing(G0,{at,D}){bokeh(G0,30);const make=op=>{const g=group(),o=op<1?{transparent:true,opacity:op,depthWrite:false}:{},pm=plumeM('#22282b','#4c5a56','#15191b',o),cm=GREENS.map(c=>plumeM(...c,o));
    for(let i=0;i<10;i++){const f=mesh(quill,pm);f.scale.set(.62,3.3+i*.16,1);f.rotation.z=Math.PI/2+mix(1.36,.2,i/9);f.position.z=-i*.012;g.add(f)}
    for(let r=0;r<3;r++)for(let i=0;i<9;i++){const f=mesh(quill,cm[(i+r)%3]);f.scale.set(.5,.9+r*.5,1);f.rotation.z=Math.PI/2+mix(1.42,.12,i/8)+(r%2)*.07;f.position.set(0,0,.05+(2-r)*.03);g.add(f)}g.position.set(-1.9,-2.9,0);g.scale.setScalar(1.3);return g},W=[1,.22,.12].map(op=>add(G0,make(op))),b=at('back');
  return t=>{S.background=BG.day;light([-3,5,7],2.7,'#fff0d0',.5,2,'#ffe0a0');const go=ez(ramp(t,b-.5,b)),ang=u=>mix(.15,.75*Math.sin(u*TAU*4.5),go);W.forEach((w,i)=>{w.rotation.x=ang(t-i*.045);w.rotation.z=.08*Math.sin((t-i*.045)*TAU*4.5)*go;w.visible=i==0||go>.5});
    look([mix(.4,0,t/D),mix(-.4,0,t/D),mix(9.6,10.4,ez(t/D))],[0,-1,0]);vignette(.65)}},
eye(g,{at,D}){const R=4.5,zs=(x,y)=>Math.sqrt(R*R-x*x-y*y)-R;g.add(ball(R-.02,M('#0c3a2c',{roughness:.7}),[0,0,-R]));const fm=[...GREENS,RUBY].map(c=>plumeM(...c)),ex=-.1,ey=.25,F=[];
  for(let j=0;j<30;j++)for(let i=0;i<22;i++){const k=i*17+j*41,x=3.3-i*.3+(j%2?.15:0)+(rnd(k)-.5)*.05,y=(j-14.5)*.25+(rnd(k+1)-.5)*.05,d=Math.hypot((x-ex-.2),(y-ey)*1.15);if(d<.58)continue;const f=mesh(quill,fm[k%3]);f.scale.set(.36+rnd(k+2)*.05,.62+rnd(k+3)*.1,1);f.position.set(x,y,zs(x,y)+.03+i*.004);f.rotation.set(0,x/R,-Math.PI/2+(rnd(k+4)-.5)*.25+(y-ey)*.05);f.rotation.order='YXZ';g.add(f);F.push([f,rnd(k+6),f.position.z])}
  const e=add(g,group());e.position.set(ex,ey,-.2);e.scale.z=.6;e.add(mesh(new T.TorusGeometry(.5,.07,14,40),M('#1a2a24',{roughness:.6}),[0,0,.13]),ball(.45,M('#050302',{roughness:.02,clearcoat:1,envMapIntensity:2.2})));const hi=add(e,glow('#ffffff',.2,.9));hi.position.set(-.14,.17,.44);
  const lid=add(e,mesh(new T.SphereGeometry(.475,32,20,0,TAU,0,Math.PI/2),M('#2c4a40',{roughness:.6,side:T.DoubleSide}))),a=at('dead');lid.material.color.set('#47786a');e.add(mesh(new T.SphereGeometry(.485,32,20,0,TAU,0,.95),M('#47786a',{roughness:.6,side:T.DoubleSide})));e.children.at(-1).rotation.x=Math.PI/2-1.5;
  return t=>{S.background=BG.night;light([-5,5,6],1.3,'#a8c0ff',.26,2,'#8fb0ff');const shut=ez(ramp(t,a-.5,a+.1)),b=squeeze(t*.8,.8);lid.rotation.x=Math.PI/2+.4+(1-shut)*2.1;hi.material.opacity=.9*(1-ramp(shut,.3,.7));
    F.forEach(([q,p,z])=>{q.position.z=z+.012*b+.006*Math.sin(t*1.1+p*6)});look([mix(-.3,.1,t/D),mix(.5,.3,t/D),mix(5.6,8.4,ez(t/D))],[mix(-.1,0,t/D),mix(.25,.1,t/D),0]);vignette();tint('30,70,190',.26)}}
};
