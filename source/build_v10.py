src=open('game/Galactic Kingdoms v9.html',encoding='utf-8').read()
def rep(old,new):
    global src
    assert old in src,old[:70]; src=src.replace(old,new,1)
# --- evenly spread landmark layout (replace v9 block) ---
a=src.index("LM.length=0;");b=src.index("const MH=LM.find")
lay=r"""LM.length=0;
const at=(a,r)=>[Math.round(CX+Math.cos(a*D)*r),Math.round(CY+Math.sin(a*D)*r)];
const add=(o,a,r)=>{const[x,y]=at(a,r);LM.push({...o,x,y})};
LM.push({id:'castle',n:'Celestial Citadel',i:'🏰',k:'citadel',x:CX,y:CY,lv:8,b:{prod:.12,atk:.06},w:1});
['Aquila','Lyra','Draco','Orion'].forEach((n,j)=>add({id:'f'+(j+1),n:'Star Bastion '+n,i:'🏯',k:'bastion',lv:7,b:{atk:.05}},45+j*90,125));
['Vega','Rigel','Altair','Deneb','Sirius','Polaris','Antares','Capella','Mira','Spica','Hadar','Electra'].forEach((n,j)=>add({id:'sn'+j,n:'Relay Sanctum '+n,i:'⛪',k:'sanctum',lv:5,b:j%2?{atk:.03}:{prod:.03}},15+j*30,225));
const OT=[['Strike','atk',.02],['Harvest','prod',.02],['Warp','prod',.015],['Aegis','atk',.015]];
for(let j=0;j<16;j++){const t=OT[j%4];add({id:'op'+j,n:t[0]+' Outpost II-'+(j+1),i:'🚩',k:'outpost',ot:j%4,lv:4,b:{[t[1]]:t[2]}},j*22.5,340)}
for(let j=0;j<24;j++){const t=OT[(j+1)%4];add({id:'oq'+j,n:t[0]+' Outpost I-'+(j+1),i:'🚩',k:'outpost',ot:(j+1)%4,lv:2,b:{[t[1]]:t[2]/2}},7.5+j*15,460)}
const WR=['food','wood','stone','iron','gold'];let wj=0;
for(let gy=0;gy<5;gy++)for(let gx=0;gx<5;gx++){const x=120+gx*240,y=120+gy*240,d=Math.hypot(x-CX,y-CY);if(d<200)continue;const r=WR[wj%5],lv=d<300?5:d<420?4:d<540?3:2;LM.push({id:'mh'+wj,n:'Alliance '+NI[r][1],i:NI[r][0],k:'well',r,lv,b:{prod:.015*lv},x:x+(gy%2?40:-40),y:y+(gx%2?30:-30)});wj++}
[[45,700],[135,700],[225,700],[315,700]].forEach((p,j)=>add({id:'lg'+j,n:'Frontier Lodge '+['Kepler','Halley','Titan','Nova'][j],i:'🛖',k:'lodge',lv:2,b:{prod:.02}},p[0],p[1]));
"""
src=src[:a]+lay+src[b:]
# --- player cities, evenly spread, deterministic ---
cities=r"""const TAGS=[['NVX','#ff6b6b'],['ORB','#c77dff'],['SOL','#ffd23a'],['QTM','#5fd39a'],['ZEN','#ff9f43'],['AST','#f78fb3']],PRE=['Star','Void','Nova','Ion','Quasar','Comet','Nebula','Astro','Zero','Flux','Pulsar','Orbit'],SUF=['Rider','Lord','Fox','Hawk','Warden','X','Prime','Wolf','Blade','Seer'];
const GKC=[];for(let gy=0;gy<14;gy++)for(let gx=0;gx<14;gx++){const x=Math.round(30+gx*82+hh(gx,gy,71)*50),y=Math.round(30+gy*82+hh(gx,gy,72)*50);if(x>MW-4||y>MW-4)continue;
 if(Math.hypot(x-HOME[0],y-HOME[1])<14||LM.some(l=>Math.hypot(x-l.x,y-l.y)<(l.k=='citadel'?40:14)))continue;let ok=true;for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++)if(cell(x+dx,y+dy).c==Infinity)ok=false;if(!ok)continue;
 const rg=ring(x,y),t=TAGS[Math.floor(hh(gx,gy,73)*TAGS.length)],lv=Math.min(30,Math.max(1,Math.round(4+rg*4+hh(gx,gy,74)*6)));
 GKC.push({x,y,lv,tag:t[0],col:t[1],n:PRE[Math.floor(hh(gx,gy,75)*12)]+SUF[Math.floor(hh(gx,gy,76)*10)]+Math.floor(hh(gx,gy,77)*99),pw:Math.round(lv*lv*9000*(1+hh(gx,gy,78))),sh:hh(gx,gy,79)<.25})}
window.GKC=GKC;
const oA=objAt;objAt=function(x,y){const c=GKC.find(c=>(x==c.x||x==c.x+1)&&(y==c.y||y==c.y+1));if(c)return{...c,k:'city',i:'🏙️',id:'c'+c.x+'_'+c.y};return oA(x,y)};
const oW=winfo;winfo=function(){oW();if(!sel)return;const o=objAt(sel.x,sel.y),e=$('#wi');if(!o||o.k!='city'||!e)return;
 e.innerHTML=`<div class="card"><b>(${o.x}, ${o.y})</b> ${GKZ.ZN[ring(o.x,o.y)]}<br>🏙️ <b>[${o.tag}] ${o.n}</b> · Nexus Lv${o.lv} · ⚔️ Power ${o.pw.toLocaleString()} ${o.sh?'· 🛡️ Shielded':''}<div class="mut">Rival commander (simulated)</div><div style="margin-top:6px"><button class="b g" onclick="wbk()">⭐ Save</button></div></div>`};
/* ---- no fog: whole map open ---- */
FG.fill(1);S.wm.f.f=0;reveal=function(){};
"""
rep("oc.clear();",cities+"oc.clear();")
rep("OC['Iron Wolves']","OC['Iron Wolves']")
# --- draw cities + lodge sprite ---
rep(" else bx(g,x,y,w*.5,w*.5,'#cfd6e0');",
""" else if(k=='lodge'){dome(g,x-w*.3,y,w*.45,'#c08bff');dome(g,x+w*.35,y+w*.15,w*.4,'#4fae5a');dish(g,x,y-w*.2,w*.35)}
 else bx(g,x,y,w*.5,w*.5,'#cfd6e0');""")
city=r"""function city(g,x,y,s,c){const w=s*.62,k=sm(14,26,s);if(k<1){g.globalAlpha=1-k;badge(g,x,y-s*.1,c.col,c.lv,Math.max(5,s*.45));g.globalAlpha=1}if(k<=0)return;g.globalAlpha=k;
 glow(g,x,y,w*1.6,c.col,.18);plate(g,x,y,w*1.25,'rgba(26,20,38,.85)',c.col);
 const tier=c.lv<10?0:c.lv<20?1:2;
 g.strokeStyle='rgba(80,210,255,.7)';g.lineWidth=Math.max(1,w*.06);g.beginPath();g.moveTo(x-w*.75,y);g.lineTo(x+w*.75,y);g.moveTo(x,y-w*.38);g.lineTo(x,y+w*.38);g.stroke();
 bx(g,x-w*.62,y,w*.17,w*.18,'#e6e2d8');bx(g,x+w*.62,y,w*.17,w*.18,'#e6e2d8');bx(g,x,y+w*.32,w*.17,w*.18,'#e6e2d8');
 if(tier>0){tube(g,x,y-w*.36,w*.08,w*.5)}
 dome(g,x,y,w*(.32+tier*.06),tier==2?'#7a5cff':'#4fae5a');
 if(tier==2){tube(g,x-w*.4,y-w*.2,w*.07,w*.55);tube(g,x+w*.4,y-w*.2,w*.07,w*.55)}
 if(c.sh){g.save();g.globalAlpha*=.22+.08*Math.sin(tm*2+x);el(g,x,y-w*.25,w*1.05,w*.8,'#8fe8ff');g.restore();g.strokeStyle='rgba(143,232,255,.6)';g.lineWidth=1;g.beginPath();g.ellipse(x,y-w*.25,w*1.05,w*.8,0,Math.PI,TAU);g.stroke()}
 flag(g,x+w*.5,y-w*.1,w*.7,c.col);
 if(s>=30){lab(g,'['+c.tag+'] '+c.n,x,y+w*.75+6,10);lab(g,'Lv'+c.lv,x,y+w*.75+18,9)}g.globalAlpha=1}
"""
rep("function home(g,x,y,z){",city+"function home(g,x,y,z){")
rep(" list.push([py(HOME[0]+.5,HOME[1]+.5),",
""" (window.GKC||[]).forEach(c=>{const x=c.x+1,y=c.y+1;if(!vis(x,y,s*2))return;list.push([py(x,y),()=>city(g,px(x,y),py(x,y),Math.max(9,Math.min(z*3.4,170)),c)])});
 list.push([py(HOME[0]+.5,HOME[1]+.5),""")
# minimap dots for cities
rep("LM.forEach(l=>{g.fillStyle=OC[S.wm.own[l.id]]||'#fff';g.fillRect(l.x-16,l.y-16,32,32)});",
"(window.GKC||[]).forEach(c=>{g.fillStyle=c.col;g.fillRect(c.x-6,c.y-6,12,12)});LM.forEach(l=>{g.fillStyle=OC[S.wm.own[l.id]]||'#fff';g.fillRect(l.x-16,l.y-16,32,32)});")
src=src.replace("Dark areas are unexplored: marching armies reveal them.","The whole map is open: tap anything to inspect it.")
src=src.replace("⛏️ Alliance Wells","⛏️ Alliance Wells · 🛖 Frontier Lodges · 🏙️ Rival cities")
src=src.replace("<title>Galactic Kingdoms v9</title>","<title>Galactic Kingdoms v10</title>")
open('game/Galactic Kingdoms v10.html','w',encoding='utf-8').write(src)
print('ok')
