
/* ===== GALACTIC KINGDOMS v9: concentric difficulty zones, ridges with gates, plasma rifts with bridges, citadel / bastions / sanctums / outposts / alliance wells ===== */
(function(){
const CX=600,CY=600,RR=[70,160,280,400,520],D=Math.PI/180;
const ZN=['Outer Rim','Drift Belt','Ion Plains','Shatterlands','Void Ruins','Core Sanctum'];
TN.length=0;TN.push(...ZN,'Asteroid Ridge','Plasma Rift','Landing Pad');
TC.length=0;TC.push(1,1.1,1.25,1.4,1.6,1.8,Infinity,Infinity,1);
function ring(x,y){const d=Math.hypot(x-CX,y-CY)+(vn(x/40,y/40,61)-.5)*16;return d<RR[0]?5:d<RR[1]?4:d<RR[2]?3:d<RR[3]?2:d<RR[4]?1:0}
window.GKZ={CX,CY,RR,ZN,ring};
/* ---- landmarks ---- */
LM.length=0;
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
const MH=LM.find(l=>l.id=='mh0');if(MH)MH.id='mh';
OC['Iron Wolves']='#ff6b6b';OC['Pale Court']='#c77dff';
/* ---- terrain ---- */
const RIFT=[15,105,195,285],cc2=new Map();
cell=function(x,y){if(x<0||y<0||x>=MW||y>=MW)return{t:6,c:Infinity,e:.2};const k=y*MW+x;let g=cc2.get(k);
 if(!g){const dx=x-CX,dy=y-CY,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),h=hh(x,y,9),e=.5+(vn(x/30,y/30,2)-.5)*.4;let t=ring(x,y),o=null,br=false;
  const w=(vn(x/25,y/25,62)-.5)*7;
  [70,160,280,400].forEach((R,i)=>{if(Math.abs(d-R+w)<(i?3.4:2.2)){const n=[4,6,8,10][i],f=(((a+Math.PI)/(2*Math.PI))*n+i*.37)%1,gw=11*n/(2*Math.PI*R);if(f>gw&&f<1-gw)t=6}});
  RIFT.forEach((ang,i)=>{if(d>170&&d<570){const c=Math.cos(ang*D),s=Math.sin(ang*D),al=dx*c+dy*s,pp=dx*s-dy*c+(vn(d/45,i*3,63)-.5)*14;if(al>0&&Math.abs(pp)<2.6){t=7;br=((d|0)%70)<5}}});
  if(t<=5&&h<[.010,.013,.017,.021,.025,.03][t])o='asteroid';
  if([HOME,...LM.map(l=>[l.x,l.y])].some(p=>Math.hypot(x-p[0],y-p[1])<(p===HOME?7:LM.find(l=>l.x==p[0]&&l.y==p[1]&&l.k=='citadel')?12:6))){t=ring(x,y);o=null;br=false}
  g={t,o,e,br,c:o?Infinity:t==7?(br?1.2:Infinity):TC[t]};cc2.size>3e5&&cc2.clear();cc2.set(k,g)}
 if(g.o&&S.wm&&S.wm.cl[k])return{...g,o:null,c:TC[g.t]};return g};
const TAGS=[['NVX','#ff6b6b'],['ORB','#c77dff'],['SOL','#ffd23a'],['QTM','#5fd39a'],['ZEN','#ff9f43'],['AST','#f78fb3']],PRE=['Star','Void','Nova','Ion','Quasar','Comet','Nebula','Astro','Zero','Flux','Pulsar','Orbit'],SUF=['Rider','Lord','Fox','Hawk','Warden','X','Prime','Wolf','Blade','Seer'];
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
oc.clear();
chunk=function(cx,cy){const k=cx+','+cy;if(oc.has(k))return oc.get(k);let o=null;const rg=ring(cx*16+8,cy*16+8);
 if(hh(cx,cy,20)<.36+rg*.07){const x=cx*16+1+Math.floor(hh(cx,cy,21)*14),y=cy*16+1+Math.floor(hh(cx,cy,22)*14),c=cell(x,y);
  if(c.c<Infinity&&[HOME,...LM.map(l=>[l.x,l.y])].every(p=>Math.hypot(x-p[0],y-p[1])>9)){const lv=ring(x,y)+1;
   if(hh(cx,cy,23)<.5+lv*.03){const r=NK[Math.floor(hh(cx,cy,24)*5)];o={k:'node',r,lv,i:NI[r][0],n:NI[r][1]}}else{const m=MK[Math.floor(hh(cx,cy,25)*3)+(lv>2?3:0)];o={k:'mon',lv,m,i:m.i,n:m.n,t:m.t}}o.x=x;o.y=y;o.id=k}}
 oc.set(k,o);return o};
})();
