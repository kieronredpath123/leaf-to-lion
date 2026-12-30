// A 14-second test of the "faces and feelings" look, cut from the start of episode 2. Not an episode: never approve or post it.
import {T,V,M,G,ball,cyl,mesh,tube,leaf,group,glow,glowM,drop,bird,heart,trumpet,stars,sky,look,light,tag,big,paint,cl,mix,ez,out,pop,ramp,rnd,S} from '/engine/kit.js';
import {face,bigEyes} from '/engine/faces.js';
const bark=M('#7B5233',{roughness:.9});
const add=(g,o)=>{g.add(o);return o};
const wobble=(t,d=.75)=>t<=0?0:1+(t<d?-Math.cos(Math.PI*.5*(t/d)**1.6):0)+(t>=d?Math.sin((t-d)*9)*.09*Math.exp(-(t-d)*3.2):0);
// the two things every scene gets: a title that stays put, and darker corners so the eye goes to the face
const frame=title=>paint(x=>{const v=x.createRadialGradient(540,860,520,540,960,1250);v.addColorStop(0,'rgba(0,0,20,0)');v.addColorStop(1,'rgba(0,0,20,.5)');x.fillStyle=v;x.fillRect(0,0,1080,1920);
  x.font='700 50px Fredoka';const w=x.measureText(title).width+76;x.shadowColor='#0006';x.shadowBlur=20;x.shadowOffsetY=6;x.fillStyle='#fff';x.beginPath();x.roundRect(540-w/2,196,w,92,30);x.fill();x.shadowColor='transparent';x.fillStyle='#0b3b30';x.textAlign='center';x.textBaseline='middle';x.fillText(title,540,244)});
const TITLE='why I nearly die every night';
const night=g=>{const A=add(g,group());A.add(tube([V(-4,-1.15,-2.4),V(-1.4,-.85,-.9),V(.05,-.8,0),V(1.6,-.68,.9),V(4,-.3,2)],.1,bark,80));for(const[x,z,r,k]of[[-1.7,-1,1.9,0],[-2.3,-1.4,.6,1],[2,1.1,-.5,1],[1.5,.9,-2.2,0]]){const l=leaf(1,.5,G[k]);l.position.set(x,-.78,z);l.rotation.set(-.35,0,r);A.add(l)}
  A.add(stars(400,70));const mo=ball(1.5,glowM('#FFF6D8'),[2.2,3.4,-14]),mg=glow('#BFD0FF',9,.7);mg.position.set(2.2,3.4,-14.5);A.add(mo,mg);for(let i=0;i<14;i++){const f=glow('#C8FF8A',.5+rnd(i)*.5,.5);f.position.set((rnd(i+3)-.5)*7,(rnd(i+5)-.5)*6,-3-rnd(i)*5);A.add(f)}
  const p=group(),b=bigEyes(bird());b.position.y=.78;p.add(b);p.position.set(.05,-.78,0);A.add(p);return{p,b}};
const bg1=sky('#060B26','#1B2A6B','#3A3F8F'),bg2=sky('#39B4E6','#A8E8E0','#FFF0B8'),bg3=sky('#7A0E2C','#C2274A','#FF6F7A');
export const flash=['day'];
export default {
hook(g,{at}){const{p,b}=night(g),x=at('die')-.08;
  return t=>{S.background=bg1;light([-4,6,8],1.8,'#C9D6FF',.45,1.6,'#8fb4ff');const k=t-x,sh=k>.22;p.rotation.z=-Math.PI*(k<.22?0:wobble(k-.22));
    b.pose(t,{fold:1,cold:ez(ramp(t,x+.2,x+.9)),shut:sh?1:0,fluff:.5});b.mood(k>0?.9:.2,k>0&&!sh?1.5:.75,sh?1:0);
    look([mix(1.5,1.1,t/2),.3,mix(6.4,5.4,ez(t/2))],[.3,mix(-.1,-.9,ez(ramp(t,x+.2,x+.9))),0]);frame(TITLE)}},
purpose(g,{at}){const A=add(g,group()),B=add(g,group()),{p,b}=night(A),c=at('breakfast')-.1,o=at('purpose')-.05;p.rotation.z=-Math.PI;
  const d=bigEyes(bird());B.add(d);for(let i=0;i<22;i++){const l=leaf(2+rnd(i)*1.6,.8+rnd(i+3)*.4,G[i%3],{bend:.3});l.position.set((rnd(i+5)-.5)*7,-4.4+rnd(i+8)*.5,-2.6-rnd(i+2)*2);l.rotation.set(-.1,0,(rnd(i+9)-.5)*1.3);B.add(l)}
  const f=trumpet();f.position.set(1.9,1.5,-1.2);f.rotation.z=.5;B.add(f);const sun=glow('#FFE9A0',9,.8);sun.position.set(-2,3.6,-8);B.add(sun);
  return t=>{const day=t>=c;A.visible=!day;B.visible=day;if(!day){S.background=bg1;light([-4,6,8],1.8,'#C9D6FF',.45,1.6,'#8fb4ff');const w=t>o;   // one eye opens: it knows exactly what it's doing
      b.pose(t*.3,{fold:1,cold:1,shut:w?0:1,fluff:.8});b.mood(w?-.5:0,w?.8:1,w?0:1);look([mix(.6,.35,t/c),-2.25,mix(3.6,3.1,ez(t/c))],[-.42,-2.28,0])}
    else{const u=t-c;S.background=bg2;light([-4,8,7],2.5,'#fff3d8',.6,1.4,'#ffd9a0');d.pose(t,{fly:1});d.mood(.35,1.25,0);d.position.set(.1,mix(-3.4,.25,pop(u/.45))+Math.sin(t*3)*.06,.5);d.rotation.set(0,-.55,0);d.head.rotation.z+=Math.sin(Math.max(0,u-.9)*9)*.14*Math.exp(-Math.max(0,u-.9)*3);
      look([.9,.75,mix(5.6,5,ez(u/1.6))],[.25,.5,0])}frame(TITLE)}},
day(g,{at,D}){const A=add(g,group()),C=add(g,group()),b=bigEyes(bird());A.add(b);for(let i=0;i<24;i++){const l=leaf(2+rnd(i)*1.6,.8+rnd(i+3)*.4,G[i%3],{bend:.3});l.position.set((rnd(i+5)-.5)*7,-4.6+rnd(i+8)*.5,-2.6-rnd(i+2)*2);l.rotation.set(-.1,0,(rnd(i+9)-.5)*1.3);A.add(l)}
  const fl=[[2.1,.65,0],[-2.1,-.6,3.14],[2.1,-1.8,.2]].map(([x,y,r],i)=>{const f=trumpet(...(i%2?['#FF7FB0','#FFE08A']:[]));f.position.set(x,y,-.3);f.rotation.z=r;A.add(f);return f});
  const lines=[...Array(9)].map((_,i)=>add(A,mesh(new T.PlaneGeometry(1.6+rnd(i),.03),glowM('#fff'),null,false)));
  // inside: the heart is a character too
  const hm=M('#FF3B55',{roughness:.25,clearcoat:.9,emissive:'#c0102a',emissiveIntensity:.35}),H=add(C,group()),hb=heart(1,hm),hf=face({gap:.36,eye:.2,brow:'#7a0a1e',lip:'#7a0a1e',mouthY:-1.9});hf.position.set(0,.22,.42);hb.add(hf);H.add(hb);
  for(const s of[-1,1]){const arm=tube([V(s*.95,.1,0),V(s*1.35,.45,.1),V(s*1.55,.95,.15)],.07,hm,12),fist=ball(.15,hm,[s*1.57,1,.15]);hb.add(arm,fist)}
  const sweat=[...Array(6)].map(()=>{const o=drop(.07);C.add(o);return o}),rings=[...Array(4)].map(()=>add(C,mesh(new T.TorusGeometry(1,.03,8,60),glowM('#FFC2CC'),null,false)));
  for(let i=0;i<16;i++){const o=ball(.25+rnd(i)*.3,M('#E0304E',{roughness:.3,clearcoat:.6}),[(rnd(i+3)-.5)*8,(rnd(i+5)-.5)*9,-3-rnd(i)*4]);o.scale.z*=.35;C.add(o)}
  const cu=at('flat')-.12,ci=at('my')-.25,tw=at("that's")-.1,num=at('twelve');
  return t=>{const inside=t>=ci;A.visible=!inside;C.visible=inside;if(!inside){S.background=bg2;light([-4,8,7],2.5,'#fff3d8',.6,1.4,'#ffd9a0');const close=t>=cu;
      const k=Math.min(2,Math.floor(t/.62)),u=cl((t-k*.62)/.22),P=[[-.9,-.5],[.95,.55],[-.9,-.5],[.95,-1.7]],a=P[k],n=P[k+1],e=ez(u);   // darts flower to flower: flat out
      b.pose(t,{fly:1});b.position.set(mix(a[0],n[0],e),mix(a[1],n[1],e)+Math.sin(t*30)*.02,0);b.rotation.set(0,n[0]>a[0]?-.25:Math.PI+.25,0);b.mood(close?-.9:-.2,close?.8:1.1,0);
      lines.forEach((l,i)=>{l.visible=close||u<1;l.position.set(b.position.x-(n[0]>a[0]?1:-1)*(1.4+((t*6+rnd(i))%1)*2),b.position.y+(rnd(i+2)-.5)*1.6,-.2);l.scale.x=.5+rnd(i)});
      if(close)look([b.position.x+.75,b.position.y+.75,2.7],[b.position.x+(n[0]>a[0]?.42:-.42),b.position.y+.72,0]);else look([0,.2,mix(9,8.2,t/cu)],[0,-.1,0])}
    else{const u=t-ci,tired=ez(ramp(t,tw,tw+.5)),beat=Math.abs(Math.sin(t*Math.PI*10));S.background=bg3;light([-3,6,8],2.3,'#FFE0E0',.6,1.6,'#ff9ab0');
      H.scale.setScalar(pop(u/.3)*(1+.13*beat));H.position.set(Math.sin(t*20)*.03,.45-tired*.12,0);H.rotation.z=Math.sin(t*20)*.04+tired*.12;
      hf.feel(t,{joy:mix(-.5,-.8,tired),brow:mix(.9,.6,tired),wide:mix(1.35,.55,tired),open:mix(.75,1,tired),look:[tired*.1,mix(.2,-.35,tired)],blink:0});
      sweat.forEach((o,i)=>{const q=(t*1.4+i/6)%1,s=i%2?1:-1;o.position.set(s*(.9+q*.9),1.3+q*.5-q*q*2.4,.5);o.scale.setScalar(.07*Math.sin(Math.PI*q)+.001);o.rotation.z=s*-.6});
      rings.forEach((r,i)=>{const q=(t*2.5+i/4)%1;r.position.set(0,.45,-.6);r.scale.setScalar(1.5+q*2.2);r.material.opacity=1;r.material.transparent=true;r.material.opacity=.7*(1-q)});
      look([mix(.5,-.3,u/5),.6,mix(7.6,6.6,ez(u/5))],[0,.05,0]);
      big(`${Math.round(1200*out(ramp(t,num,num+.9))).toLocaleString('en')} beats a minute`,1235,{k:ramp(t,num-.05,num+.2)*(1-ramp(t,tw-.15,tw)),size:88,c:'#FFE05A'});
      big('20 beats. Every second.',1235,{k:ramp(t,tw+.3,tw+.5),size:84,c:'#FFE05A',s:'#5a0a1c'})}frame(TITLE)}}
};
