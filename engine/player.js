// Plays one episode: ?ep=<folder>. draw(seconds) paints a frame, captions included.
import * as kit from './kit.js';
const {R,S,cam,ui,F,ez,pop,W}=kit,id=new URLSearchParams(location.search).get('ep');
const EV=await(await fetch(`/out/${id}/timing.json`)).json(),EP=await import(`/episodes/${id}/shots.js`);
// ---------- when each word starts: spread over the voiced time by length, then after punctuation snap to where the voice picks up again
function wordTimes(s,w){const len=w.map(x=>x.length+1),total=len.reduce((a,b)=>a+b,0),ps=s.pauses??[],voiced=s.d-ps.reduce((a,p)=>a+p[1]-p[0],0);let c=0;
  return w.map((x,i)=>{let at=voiced*c/total;for(const p of ps)if(at>=p[0]-.02)at+=p[1]-p[0];c+=len[i];
    if(i&&/[.!?,]$/.test(w[i-1])){const near=ps.map(p=>p[1]).sort((a,b)=>Math.abs(a-at)-Math.abs(b-at))[0];if(near!=null&&Math.abs(near-at)<.6)at=near}return s.t+at})}
const words=[],caps=[];EV.forEach((s,i)=>{const w=s.text.split(' '),at=s.words?.length==w.length?s.words.map(x=>s.t+x):wordTimes(s,w);let cur=[];
  w.forEach((x,j)=>{words.push({x:x.toLowerCase().replace(/[^a-z'-]/g,''),a:at[j],i});cur.push({x,a:at[j]});const nx=w[j+1];if(!nx||/[.!?,]$/.test(x)||cur.map(q=>q.x).join(' ').length+nx.length>15){caps.push({w:cur,a:cur[0].a,end:nx?at[j+1]:s.t+s.d+.3});cur=[]}})});
// ---------- shots: neighbouring lines that name the same shot play as one
const shots=[];EV.forEach((e,i)=>{const end=i+1<EV.length?EV[i+1].t:e.t+e.d+e.g,p=shots.at(-1);if(p?.id==e.shot){p.end=end;p.lines.push(i)}else shots.push({id:e.shot,a:e.t,end,lines:[i]})});
for(const s of shots){const g=new kit.T.Group();g.visible=false;S.add(g);
  const at=(w,n=0)=>{const m=words.filter(q=>q.x==w&&s.lines.includes(q.i))[n];if(!m)throw Error(`${s.id}: "${w}" isn't spoken`);return m.a-s.a};
  s.g=g;s.play=EP.default[s.id](g,{at,D:s.end-s.a,line:k=>EV[s.lines[k]].t-s.a})}
window.DUR=shots.at(-1).end;
const O=document.getElementById('o').getContext('2d');
const text=(s,x,y,font,fill,stroke,lw)=>{O.font=font;O.textAlign='center';O.textBaseline='middle';O.lineJoin='round';if(stroke){O.strokeStyle=stroke;O.lineWidth=lw;O.strokeText(s,x,y)}O.fillStyle=fill;O.fillText(s,x,y)};
window.draw=g=>{const i=Math.max(0,shots.findLastIndex(s=>g>=s.a-.05)),s=shots[i],t=Math.max(0,g-s.a);shots.forEach(q=>q.g.visible=q==s);ui.length=0;s.play(t,t/(s.end-s.a));R.render(S,cam);O.globalAlpha=1;O.drawImage(R.domElement,0,0);
  for(const u of ui){if(u.fn){O.save();u.fn(O);O.restore();continue}const k=pop(u.k);O.save();O.globalAlpha=kit.cl(u.k*3);if(u.big){O.translate(u.x,u.y);O.scale(k,k);text(u.text,0,0,`700 ${u.size}px ${F}`,u.c,u.s,u.size*.2)}
    else{O.font=`600 ${u.size}px ${F}`;const w=O.measureText(u.text).width+u.size*1.1,h=u.size*1.55,x=kit.cl(u.x,w/2+24,W-w/2-24);O.translate(x,u.y);O.scale(k,k);O.shadowColor='#0005';O.shadowBlur=18;O.shadowOffsetY=6;O.fillStyle=u.bg;O.beginPath();O.roundRect(-w/2,-h/2,w,h,h/2);O.fill();O.shadowColor='transparent';text(u.text,0,2,`600 ${u.size}px ${F}`,u.c)}O.restore()}
  if(EP.flash?.includes(s.id)&&t<.14){O.fillStyle=`rgba(255,250,220,${.55*(1-t/.14)})`;O.fillRect(0,0,1080,1920)}
  if(EP.captions=='small'){const c=caps.findLast(c=>g>=c.a);if(c&&g<c.end){O.save();O.textAlign='left';O.textBaseline='middle';O.shadowColor='#000c';O.shadowBlur=14;const sp=16,f=on=>`${on?700:500} 58px ${F}`,ws=c.w.map(q=>{O.font=f(1);return O.measureText(q.x).width});let x=540-(ws.reduce((a,b)=>a+b,0)+sp*(ws.length-1))/2;
    c.w.forEach((q,j)=>{const said=g>=q.a-.03,now=said&&(j+1==c.w.length||g<c.w[j+1].a-.03);O.font=f(now);O.fillStyle=now?'#fff':said?'#ffffffcc':'#ffffff66';O.fillText(q.x,x,330);x+=ws[j]+sp});O.restore()}return}
  const c=caps.findLast(c=>g>=c.a);if(c&&g<c.end){O.font=`700 96px ${F}`;const w=c.w.map(w=>w.x),sp=26,ws=w.map(x=>O.measureText(x).width),tw=ws.reduce((a,b)=>a+b,0)+sp*(w.length-1),k=Math.min(1,960/tw)*(1+.1*(1-ez((g-c.a)/.12)));
    O.save();O.translate(540,1400);O.scale(k,k);O.textAlign='left';O.textBaseline='middle';O.lineJoin='round';let x=-tw/2;w.forEach((q,j)=>{O.strokeStyle='#07342c';O.lineWidth=26;O.strokeText(q,x,0);O.fillStyle=g>=c.w[j].a-.03?'#FFE05A':'#fff';O.fillText(q,x,0);x+=ws[j]+sp});O.restore()}
};
draw(0);window.ready=true;
