import re
src=open('game/Galactic Kingdoms v8 (original).html',encoding='utf-8').read()
pre=open('source/v9-world-layout.js',encoding='utf-8').read()
legend='''<script>(function(){const mv=window.mapView;window.mapView=function(){mv.apply(this,arguments);const m=document.getElementById('main'),c=[[138,92,70],[118,78,62],[98,64,54],[78,50,46],[58,38,40],[40,26,34]];
m.insertAdjacentHTML('beforeend','<div class="card gkz"><b>Sectors</b> (outer = easiest, core = richest)<div class="gkzr">'+GKZ.ZN.map((n,i)=>'<span><i style="background:rgb('+c[i]+')"></i>'+n+' · Lv'+(i+1)+'</span>').join('')+'</div><div class="mut">🏰 Celestial Citadel · 🏯 Star Bastions · ⛪ Relay Sanctums · 🚩 Outposts · ⛏️ Alliance Wells · ☄️ Asteroid ridges (pass through gates) · ⚡ Plasma rifts (cross at bridges)</div></div>')}})();</script>
<style>.gkz .gkzr{display:flex;flex-wrap:wrap;gap:6px 12px;margin:6px 0;font-size:12px}.gkz i{display:inline-block;width:14px;height:14px;border-radius:3px;margin-right:4px;vertical-align:-2px;border:1px solid #7fd0ff55}
#wm{border:1px solid #4cc9f088!important;box-shadow:0 0 18px #4cc9f033,inset 0 0 40px #000;background:radial-gradient(ellipse at 70% 20%,#2a1650,#07081a 70%)!important}</style>'''
a='</script><script id="gk-v8">'
assert a in src
src=src.replace(a,'</script>'+pre+legend+'<script id="gk-v8">',1)
def rep(old,new):
    global src
    assert old in src,old[:60]; src=src.replace(old,new,1)
rep("const PAL=[[104,192,72],[40,118,62],[132,126,120],[146,176,84],[58,128,200],[224,196,124],[92,118,84],[236,244,250],[168,136,112],[70,152,216],[160,118,74]];",
"const PAL=[[138,92,70],[118,78,62],[98,64,54],[78,50,46],[58,38,40],[40,26,34],[66,56,78],[40,150,240],[110,110,130],[40,150,240],[150,165,190]];")
rep("w=t==4||t==9,","w=t==7,")
rep("s=w?1+.05*Math.sin(i*.9+j*.7):.8+e*.45+(ok?(e-E[n+BN+1])*5:0);","s=w?1.2+.1*Math.sin(i*.9+j*.7):t==6?.9+(ok?(e-E[n+BN+1])*4:0):1;")
rep("s=.82+c.e*.42+(hh(x,y,77)-.5)*.14+(c.t==4||c.t==9?.08*Math.sin(tm*1.6+x*.4+y*.3):0)","s=c.t==7?1.2+.15*Math.sin(tm*2+x*.4+y*.3):c.t==6?.9:1")
rep("g.strokeStyle='#0a2a10'","g.strokeStyle='#1a0c1e'")
rep("if(c.o=='rock'||c.o=='boulder'){rock(g,X,Y,sz*.7);continue}","if(c.o){aster(g,X,Y,sz*.7);continue}")
m=re.search(r"switch\(c\.t\)\{case 1:.*?break\}\}g\.globalAlpha=1\}",src,re.S)
src=src[:m.start()]+"if(c.t==6){if(r<.9)aster(g,X,Y,sz*(.6+r*.6))}else if(c.t==7){if(r<.25)spark(g,X,Y,sz)}else if(c.t<=5){if(r<.05+c.t*.025)crys(g,X,Y,sz*(.5+r*3),c.t);else if(r>.95)fung(g,X,Y,sz*.8,c.t)}}g.globalAlpha=1}"+src[m.end():]
glyph=r"""const aster=(g,x,y,s)=>{poly(g,[x-s*.6,y,x-s*.4,y-s*.6,x+s*.1,y-s*.8,x+s*.6,y-s*.4,x+s*.55,y],'#5b4a66');poly(g,[x+s*.1,y-s*.8,x+s*.6,y-s*.4,x+s*.55,y,x+s*.1,y],'#3d3048');el(g,x-s*.15,y-s*.45,s*.12,s*.07,'#2a2032')};
const crys=(g,x,y,s,t)=>{const c=t>=4?['#ff5cf0','#b52aa8']:t>=2?['#8fe8ff','#2a8ad8']:['#c08bff','#6a3ac0'];g.globalAlpha*=1;poly(g,[x,y-s,x+s*.18,y,x-s*.18,y],c[0]);poly(g,[x,y-s,x+s*.18,y,x,y],c[1]);poly(g,[x+s*.3,y-s*.6,x+s*.42,y,x+s*.18,y],c[0]);if(s>12){g.save();g.globalAlpha*=.25+.15*Math.sin(tm*2+x);el(g,x,y-s*.3,s*.5,s*.5,c[0]);g.restore()}};
const fung=(g,x,y,s,t)=>{g.fillStyle='#d9c8ff';g.fillRect(x-s*.05,y-s*.6,s*.1,s*.6);el(g,x,y-s*.6,s*.38,s*.16,t>=3?'#ff6ad5':'#a35cff');el(g,x,y-s*.64,s*.2,s*.06,'rgba(255,255,255,.35)')};
const spark=(g,x,y,s)=>{g.save();g.globalAlpha*=.5+.5*Math.sin(tm*6+x*3);el(g,x,y,s*.12,s*.06,'#e8fbff');g.restore()};
function stars(g){const gr=g.createRadialGradient(VW*.75,VH*.15,10,VW*.5,VH*.5,Math.max(VW,VH));gr.addColorStop(0,'#3a1d66');gr.addColorStop(.5,'#120c2a');gr.addColorStop(1,'#05050f');g.fillStyle=gr;g.fillRect(0,0,VW,VH);
 for(let i=0;i<140;i++){const x=hh(i,1,90)*VW,y=hh(i,2,90)*VH,r=hh(i,3,90)*1.3+.3;g.globalAlpha=.4+.6*Math.abs(Math.sin(tm*.8+i));el(g,x,y,r,r,'#fff')}g.globalAlpha=1;
 const P=[VW*.88,VH*.12,Math.min(VW,VH)*.09];el(g,P[0],P[1],P[2],P[2],'#6a5fa8');el(g,P[0]-P[2]*.3,P[1]-P[2]*.3,P[2]*.6,P[2]*.6,'rgba(255,255,255,.12)');g.strokeStyle='rgba(200,190,255,.5)';g.lineWidth=2;g.beginPath();g.ellipse(P[0],P[1],P[2]*1.8,P[2]*.35,-.2,0,TAU);g.stroke()}
"""
rep("/* ---- baked terrain",glyph+"/* ---- baked terrain")
# landmarks + home
i=src.index("function lmk(g,l,x,y,w)");j=src.index("function mtoken(")
sprites=r"""const glow=(g,x,y,r,c,a)=>{g.save();g.globalAlpha=a;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.restore()};
const tube=(g,x,y,w,h)=>{bx(g,x,y,w,w*.4,'#cfd6e0');g.fillStyle='rgba(80,200,255,.85)';g.fillRect(x-w*.55,y-h,w*1.1,h-w*.4);el(g,x,y-h,w*.6,w*.3,'#e7eef6');glow(g,x,y-h*.5,w*2.2,'#46c8ff',.35+.15*Math.sin(tm*3+x))};
const dome=(g,x,y,w,c)=>{bx(g,x,y,w,w*.35,'#e6e2d8');g.fillStyle='#f2992e';g.fillRect(x-w,y-w*.2,w*2,w*.08);el(g,x,y-w*.4,w*.8,w*.6,'rgba(120,220,255,.55)');el(g,x,y-w*.3,w*.55,w*.3,c||'#4fae5a');el(g,x-w*.25,y-w*.7,w*.22,w*.12,'rgba(255,255,255,.6)')};
const dish=(g,x,y,w)=>{g.strokeStyle='#9aa3ae';g.lineWidth=Math.max(1,w*.08);g.beginPath();g.moveTo(x,y);g.lineTo(x,y-w*1.2);g.stroke();el(g,x+w*.2,y-w*1.4,w*.55,w*.3,'#e8edf3');el(g,x+w*.25,y-w*1.42,w*.3,w*.15,'#b9c3cf')};
function lmk(g,l,x,y,w){const ow=S.wm.own[l.id],oc=ow?OC[ow]:'#9fd8ff',k=l.k;let ht=w*1.1;plate(g,x,y,w*1.6,'rgba(30,24,44,.75)',oc);
 if(k=='citadel'){ht=w*2.6;glow(g,x,y-w,w*3,'#7a5cff',.35);for(let i=0;i<6;i++){const q=i/6*TAU+tm*.2;tube(g,x+Math.cos(q)*w*1.05,y+Math.sin(q)*w*.52,w*.14,w*.9)}bx(g,x,y,w*.75,w*.5,'#d9dee6');bx(g,x,y-w*.5,w*.5,w*.6,'#eef1f5');poly(g,[x-w*.3,y-w*1.1,x,y-w*2.4,x+w*.3,y-w*1.1],'#c8d0dc');poly(g,[x,y-w*2.4,x+w*.3,y-w*1.1,x,y-w*1],'#9aa5b5');glow(g,x,y-w*1.6,w*.6,'#ff6af0',.6+.3*Math.sin(tm*3));g.save();g.globalAlpha=.25+.1*Math.sin(tm*4);g.fillStyle='#bfa8ff';g.fillRect(x-w*.06,y-w*6,w*.12,w*3.6);g.restore()}
 else if(k=='bastion'){ht=w*1.7;bx(g,x,y,w*.85,w*.45,'#aeb6c2');[[0,-.42],[-.85,0],[.85,0],[0,.42]].forEach(p=>tube(g,x+p[0]*w,y+p[1]*w,w*.16,w*1.1));dome(g,x,y-w*.45,w*.35,'#7a5cff')}
 else if(k=='sanctum'){dome(g,x,y,w*.75);dish(g,x+w*.7,y+w*.1,w*.4)}
 else if(k=='outpost'){const c=['#ff6b6b','#5fd39a','#46c8ff','#ffd23a'][l.ot||0];bx(g,x-w*.25,y,w*.4,w*.35,'#e6e2d8');g.fillStyle=c;g.fillRect(x-w*.6,y-w*.2,w*.7,w*.07);dish(g,x+w*.4,y,w*.45);glow(g,x-w*.25,y-w*.5,w*.7,c,.3)}
 else if(k=='well'){const c=NC[l.r]||'#46c8ff';bx(g,x,y,w*.55,w*.3,'#cfd6e0');poly(g,[x,y-w*1.3,x+w*.25,y-w*.35,x-w*.25,y-w*.35],c);poly(g,[x,y-w*1.3,x+w*.25,y-w*.35,x,y-w*.35],sh(c,.7));glow(g,x,y-w*.8,w*1.2,c,.35+.2*Math.sin(tm*2+x));[-1,1].forEach(s=>{g.fillStyle='#8fe8ff';g.fillRect(x+s*w*.6-w*.04,y-w*.15,w*.08,w*.1)})}
 else bx(g,x,y,w*.5,w*.5,'#cfd6e0');
 flag(g,x+w*.05,y-ht,w*.8,oc)}
function home(g,x,y,z){const w=Math.max(2.4*z,10),a=sm(6,14,w);glow(g,x,y,w*2.2,'#46c8ff',.25);
 g.beginPath();for(let i=0;i<8;i++){const q=i/8*TAU+TAU/16,X=x+Math.cos(q)*w*1.25,Y=y+Math.sin(q)*w*.62;i?g.lineTo(X,Y):g.moveTo(X,Y)}g.closePath();g.fillStyle='#4a4a58';g.fill();g.strokeStyle='#ffb347';g.lineWidth=Math.max(1,w*.03);g.stroke();
 if(a>.02){g.globalAlpha=a;for(let i=0;i<6;i++){const q=i/6*TAU+.5,X=x+Math.cos(q)*w*2,Y=y+Math.sin(q)*w,p=.5+.5*Math.sin(tm*3-i);g.strokeStyle='#cfd6e0';g.lineWidth=w*.14;g.beginPath();g.moveTo(x+Math.cos(q)*w*1.2,y+Math.sin(q)*w*.6);g.lineTo(X,Y);g.stroke();g.strokeStyle=`rgba(80,210,255,${.5+.4*p})`;g.lineWidth=w*.05;g.stroke();bx(g,X,Y,w*.3,w*.28,'#ece8de');el(g,X,Y-w*.32,w*.24,w*.12,'rgba(80,200,255,.8)');g.fillStyle='#f2992e';g.fillRect(X-w*.3,Y-w*.12,w*.6,w*.05)}g.globalAlpha=1}
 poly(g,[x-w*.5,y-w*.15,x-w*1.45,y+w*.1,x-w*1.35,y+w*.25,x-w*.4,y+w*.15],'#e9edf2');poly(g,[x+w*.5,y-w*.15,x+w*1.45,y+w*.1,x+w*1.35,y+w*.25,x+w*.4,y+w*.15],'#d3d9e1');
 g.fillStyle='#f2992e';g.fillRect(x-w*1.3,y+w*.12,w*.5,w*.05);g.fillRect(x+w*.8,y+w*.12,w*.5,w*.05);
 el(g,x,y+w*.08,w*.85,w*.42,'#9aa3ae');el(g,x,y-w*.02,w*.85,w*.42,'#eef1f5');g.strokeStyle='#46c8ff';g.lineWidth=Math.max(1,w*.04);g.beginPath();g.ellipse(x,y-w*.02,w*.78,w*.37,0,0,TAU);g.stroke();
 for(let i=0;i<10;i++){const q=i/10*TAU;el(g,x+Math.cos(q)*w*.7,y-w*.02+Math.sin(q)*w*.33,w*.03+.6,w*.03+.6,Math.sin(tm*4+i)>0?'#7fe0ff':'#ffb347')}
 el(g,x,y-w*.3,w*.5,w*.42,'rgba(120,220,255,.45)');el(g,x,y-w*.2,w*.4,w*.2,'#3f9a4a');el(g,x-w*.1,y-w*.28,w*.14,w*.09,'#5fc76a');el(g,x+w*.14,y-w*.24,w*.12,w*.08,'#2f7a3a');
 g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=Math.max(.6,w*.015);for(let i=-2;i<=2;i++){g.beginPath();g.ellipse(x+i*w*.1,y-w*.3,w*.05+Math.abs(i)*0,w*.42,0,Math.PI,TAU);g.stroke()}
 el(g,x-w*.18,y-w*.55,w*.14,w*.07,'rgba(255,255,255,.7)');
 if(a>.3){const n=Math.min(8,(S.tp.inf+S.tp.cav+S.tp.arc)/15|0);for(let i=0;i<n;i++){const q=tm*.6+i*.8;el(g,x+Math.cos(q)*w*1.6,y+Math.sin(q)*w*.8-w*.4,w*.04+1,w*.04+1,'#7fe0ff')}}
 if(z>2)lab(g,'Your Nexus',x,y+w*.75+11)}
"""
src=src[:i]+sprites+src[j:]
rep("g.fillStyle='#14161b';g.fillRect(0,0,VW,VH);","stars(g);")
rep("'#4a3a2c');","'#3a2638');");rep("'#33281f');","'#24182a');")
rep("iso(g);g.fillStyle='#3d8a3e';","iso(g);g.fillStyle='#8a5c46';")
rep("g.strokeStyle='rgba(155,214,138,.7)'","g.strokeStyle='rgba(120,200,255,.75)'")
rep("Your Frost Keep (march origin)","Your Nexus (march origin)")
src=src.replace("<title>Galactic Kingdoms v3</title>","<title>Galactic Kingdoms v9</title>")
open('game/Galactic Kingdoms v9.html','w',encoding='utf-8').write(src)
print('ok')
