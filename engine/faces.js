// Faces and feelings (the look Kieron asked for on 30 Dec 2026: the thing the video is about is a character you can read).
// face() sits on the +Z side of whatever you add it to. feel(t,{joy,brow,wide,open,look,blink}):
//   joy -1 frown .. 1 smile; brow -1 angry .. 1 worried; wide 0 shut .. 1.4 startled; open 0..1 mouth; look [x,y] -1..1
import {T,V,M,glowM,ball,mesh,group,capsule,cl} from './kit.js';
const white=M('#fff',{roughness:.25,clearcoat:.6}),pupil=M('#120c0a',{roughness:.15,clearcoat:1});
export function face({gap=.34,eye=.2,iris='#6B3A12',brow='#2a1a12',lip='#3a1418',mouthY=-1.75,mouthW=.9}={}){
  const g=group(),E=[],B=[],bm=M(brow,{roughness:.6}),lm=M(lip,{roughness:.4});
  for(const s of[-1,1]){const p=group(ball([eye*.6,eye*.6,eye*.2],M(iris,{roughness:.2,clearcoat:1}),[0,0,eye*.34]),ball([eye*.32,eye*.32,eye*.12],pupil,[0,0,eye*.47]),ball(eye*.11,glowM('#fff'),[eye*.17,eye*.2,eye*.53],1));
    const e=group(ball([eye,eye*1.15,eye*.45],white),p);e.position.x=s*gap;e.p=p;const b=capsule(eye*.13,eye*.95,bm);b.rotation.z=Math.PI/2;const bp=group(b);bp.position.set(s*gap,eye*1.6,eye*.3);g.add(e,bp);E.push(e);B.push(bp)}
  const hole=ball([1,1,.3],M('#4a1020',{roughness:.5}));hole.position.set(0,eye*mouthY,eye*.1);g.add(hole);let line=null,was='';
  g.feel=(t,{joy=.6,brow=0,wide=1,open=0,look=[0,0],blink}={})=>{const shut=blink??((t*.31+.2)%1>.965?1:0);
    E.forEach(e=>{e.scale.y=Math.max(.07,wide*(1-shut));e.p.visible=shut<.5&&wide>.15;e.p.position.set(look[0]*eye*.36,look[1]*eye*.36,0)});
    B.forEach((b,i)=>{const s=i?1:-1;b.rotation.z=-s*brow*.5;b.position.y=eye*(1.3+.3*Math.min(wide,1.4))+eye*.2*Math.max(0,brow)-eye*.18*Math.max(0,-brow)});
    hole.scale.set(eye*(.55+.35*open),eye*1.05*open+.0001,eye*.2);hole.visible=open>.05;
    const key=(Math.round(joy*12)+'|'+(open>.05));if(key!=was){was=key;if(line){g.remove(line);line.geometry.dispose()}line=null;
      if(open<=.05){const w=eye*mouthW;line=mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(V(-w,0,0),V(0,-joy*eye*1.5,eye*.1),V(w,0,0)),16,eye*.1,8),lm);line.position.set(0,eye*(mouthY+.4*joy),eye*.1);g.add(line)}}
    return g};
  return g}
// bigger, readable eyes and brows for the hummingbird. after b.pose(), call b.mood(brow, wide, shut)
export function bigEyes(b){const parts=[],brows=[],bm=M('#0b2f2c',{roughness:.5});
  for(const s of[-1,1]){const w=ball([.15,.16,.05],white,[.15,.06,s*.262]),br=capsule(.026,.13,bm);br.rotation.z=Math.PI/2;const bp=group(br);bp.position.set(.16,.2,s*.285);b.head.add(w,bp);parts.push(w);brows.push(bp)}
  b.mood=(brow=0,wide=1,shut=0)=>{parts.forEach(w=>{w.visible=shut<.5;w.scale.set(.15,.16*wide,.05)});brows.forEach(p=>{p.rotation.z=brow*.5;p.position.y=.15+.06*wide+.03*brow;p.visible=true})};
  return b}
