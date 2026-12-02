<script id="gk-v9-world">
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
['Aquila','Lyra','Draco','Orion'].forEach((n,j)=>add({id:'f'+(j+1),n:'Star Bastion '+n,i:'🏯',k:'bastion',lv:7,b:{atk:.05}},45+j*90,115));
['Vega','Rigel','Altair','Deneb','Sirius','Polaris','Antares','Capella'].forEach((n,j)=>add({id:'sn'+j,n:'Relay Sanctum '+n,i:'⛪',k:'sanctum',lv:5,b:j%2?{atk:.03}:{prod:.03}},22.5+j*45,220));
const OT=[['Strike','atk',.02],['Harvest','prod',.02],['Warp','prod',.015],['Aegis','atk',.015]];
for(let j=0;j<12;j++){const t=OT[j%4];add({id:'op'+j,n:t[0]+' Outpost II-'+(j+1),i:'🚩',k:'outpost',ot:j%4,lv:4,b:{[t[1]]:t[2]}},j*30,340)}
for(let j=0;j<8;j++){const t=OT[(j+1)%4];add({id:'oq'+j,n:t[0]+' Outpost I-'+(j+1),i:'🚩',k:'outpost',ot:(j+1)%4,lv:2,b:{[t[1]]:t[2]/2}},22.5+j*45,460)}
const WR=['food','wood','stone','iron','gold'];
[[0,300,4],[90,300,4],[180,300,4],[270,300,4],[60,450,2],[150,450,2],[240,450,2],[330,450,2]].forEach((p,j)=>{const r=WR[j%5];add({id:'mh'+j,n:'Alliance '+NI[r][1],i:NI[r][0],k:'well',r,lv:p[2]+1,b:{prod:p[2]==4?.06:.03}},p[0],p[1])});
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
oc.clear();
chunk=function(cx,cy){const k=cx+','+cy;if(oc.has(k))return oc.get(k);let o=null;const rg=ring(cx*16+8,cy*16+8);
 if(hh(cx,cy,20)<.36+rg*.07){const x=cx*16+1+Math.floor(hh(cx,cy,21)*14),y=cy*16+1+Math.floor(hh(cx,cy,22)*14),c=cell(x,y);
  if(c.c<Infinity&&[HOME,...LM.map(l=>[l.x,l.y])].every(p=>Math.hypot(x-p[0],y-p[1])>9)){const lv=ring(x,y)+1;
   if(hh(cx,cy,23)<.5+lv*.03){const r=NK[Math.floor(hh(cx,cy,24)*5)];o={k:'node',r,lv,i:NI[r][0],n:NI[r][1]}}else{const m=MK[Math.floor(hh(cx,cy,25)*3)+(lv>2?3:0)];o={k:'mon',lv,m,i:m.i,n:m.n,t:m.t}}o.x=x;o.y=y;o.id=k}}
 oc.set(k,o);return o};
})();
</script>
