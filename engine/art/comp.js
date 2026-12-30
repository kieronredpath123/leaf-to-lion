const {chromium}=require('playwright'),fs=require('fs');
const b=f=>'data:font/woff2;base64,'+fs.readFileSync('/tmp/w/f/node_modules/@fontsource/fredoka/files/fredoka-latin-'+f+'-normal.woff2').toString('base64');
const im=p=>'data:image/png;base64,'+fs.readFileSync(p).toString('base64');
const css=`<style>@font-face{font-family:F;font-weight:700;src:url(${b(700)})}@font-face{font-family:F;font-weight:600;src:url(${b(600)})}*{margin:0}body{overflow:hidden;position:relative;font-family:F}img{position:absolute}</style>`;
(async()=>{const br=await chromium.launch();
const shot=async(w,h,html,out,o={})=>{const p=await br.newPage({viewport:{width:w,height:h}});await p.setContent(css+html);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);await p.screenshot({path:out,...o});await p.close()};
await shot(1024,1024,`<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,#FFF3B0 0,#FFE272 38%,#FFC42E 72%,#F9A51B 100%)"></div><img src="${im('/tmp/w/pfp_raw.png')}" style="width:1024px;filter:drop-shadow(0 14px 18px #7a4a0055)">`,'/tmp/w/pfp.png');
const ban=g=>`<div style="position:absolute;inset:0;background:radial-gradient(circle 1500px at 145px 570px,#FFF2A8 0,#FFE07acc 18%,#FFD96a66 42%,#ffd96a00 100%),linear-gradient(100deg,#5CC6B0 0,#1FA39B 45%,#0B6F78 100%)"></div>
<img src="${im('/tmp/w/ban_raw.png')}" style="width:2560px">
<div style="position:absolute;left:925px;width:690px;top:603px;text-align:center;color:#fff"><div style="font-weight:700;font-size:124px;line-height:1.05;letter-spacing:-1px;text-shadow:0 5px 0 #075058,0 10px 24px #03343a88;white-space:nowrap">Leaf to Lion</div><div style="font-weight:600;font-size:38px;margin-top:14px;text-shadow:0 2px 0 #075058,0 3px 12px #03343a;white-space:nowrap">How life works, from sunlight to claws</div></div>${g?'<div style="position:absolute;left:507px;top:508px;width:1546px;height:423px;outline:4px dashed red"></div>':''}`;
await shot(2560,1440,ban(0),'/tmp/w/banner.png');await shot(2560,1440,ban(1),'/tmp/w/banner_guide.png');
await shot(2560,1440,ban(0),"/tmp/w/banner.jpg",{type:"jpeg",quality:94});
await shot(900,300,`<div style="background:#fff;position:absolute;inset:0"></div>`+[200,98,48,32].map((s,i)=>`<img src="${im('/tmp/w/pfp.png')}" style="width:${s}px;border-radius:50%;top:40px;left:${[30,270,410,500][i]}px">`).join(''),'/tmp/w/small.png');
await br.close()})()
