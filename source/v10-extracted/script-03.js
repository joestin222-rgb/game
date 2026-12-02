
/* ===== GALACTIC KINGDOMS v8: isometric world renderer, LOD, camera (visual layer only; gameplay untouched) ===== */
(function(){
const TAU=6.2832,sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const PAL=[[138,92,70],[118,78,62],[98,64,54],[78,50,46],[58,38,40],[40,26,34],[66,56,78],[40,150,240],[110,110,130],[40,150,240],[150,165,190]];
const NC={food:'#e8c63c',wood:'#2f9150',stone:'#9aa4b0',iron:'#5d86c0',gold:'#ffd23a'},LODN=['Overview','Strategic','Tactical','Detail'];
let C=null,VW=340,VH=360,dpr=1,tm=0;const L={zMin:.3,zMax:60,zFit:.4};
/* ---- camera: S.wm.v is the target, C is the smoothed camera. z = px per half-cell (iso cell = 2z x z) ---- */
function limits(){L.zFit=Math.min(VW/(2*MW),VH/MW);L.zMin=L.zFit*.94;L.zMax=Math.max(Math.sqrt(VW*VH)/4,L.zMin*6)} /* 2x2 city diamond area = 4z^2 = 25% of VW*VH */
function clampT(){const v=S.wm.v;v.z=Math.max(L.zMin,Math.min(L.zMax,v.z));const e=MW/2*sm(L.zFit*.95,L.zFit*2.4,v.z);v.x=Math.max(MW/2-e,Math.min(MW/2+e,v.x));v.y=Math.max(MW/2-e,Math.min(MW/2+e,v.y))}
const px=(x,y)=>VW/2+((x-C.x)-(y-C.y))*C.z,py=(x,y)=>VH/2+((x-C.x)+(y-C.y))*C.z/2;
function inv(sx,sy){const a=(sx-VW/2)/C.z,b=(sy-VH/2)*2/C.z;return[C.x+(a+b)/2,C.y+(b-a)/2]}
const iso=g=>{const z=C.z;g.setTransform(dpr*z,dpr*z/2,-dpr*z,dpr*z/2,dpr*(VW/2-(C.x-C.y)*z),dpr*(VH/2-(C.x+C.y)*z/2))},scr=g=>g.setTransform(dpr,0,0,dpr,0,0);
function zoomAt(f,sx,sy){const T=S.wm.v;limits();const z0=T.z,z1=Math.max(L.zMin,Math.min(L.zMax,z0*f)),a=(sx-VW/2)/z0,b=(sy-VH/2)*2/z0,wx=T.x+(a+b)/2,wy=T.y+(b-a)/2,a2=(sx-VW/2)/z1,b2=(sy-VH/2)*2/z1;T.z=z1;T.x=wx-(a2+b2)/2;T.y=wy-(b2-a2)/2;clampT()}
function panBy(dx,dy,hard){const T=S.wm.v;T.x-=(dx/T.z+2*dy/T.z)/2;T.y-=(2*dy/T.z-dx/T.z)/2;clampT();if(hard&&C){C.x=T.x;C.y=T.y}}
/* ---- drawing helpers ---- */
const poly=(g,p,f)=>{g.fillStyle=f;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()};
const el=(g,x,y,rx,ry,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);g.fill()};
const sh=(c,f)=>{const n=parseInt(c.slice(1),16);return`rgb(${Math.min(255,(n>>16)*f)|0},${Math.min(255,(n>>8&255)*f)|0},${Math.min(255,(n&255)*f)|0})`};
const plate=(g,x,y,w,f,s)=>{g.beginPath();g.moveTo(x,y-w/2);g.lineTo(x+w,y);g.lineTo(x,y+w/2);g.lineTo(x-w,y);g.closePath();g.fillStyle=f;g.fill();if(s){g.strokeStyle=s;g.lineWidth=1.5;g.stroke()}};
const bx=(g,x,y,w,h,c)=>{const d=w/2;poly(g,[x-w,y-h,x,y+d-h,x,y+d,x-w,y],sh(c,.8));poly(g,[x+w,y-h,x,y+d-h,x,y+d,x+w,y],sh(c,.55));poly(g,[x,y-d-h,x+w,y-h,x,y+d-h,x-w,y-h],sh(c,1.1))};
const roof=(g,x,y,w,h,c)=>poly(g,[x-w,y,x,y-h,x+w,y],c),twr=(g,x,y,w,h,c,rc)=>{bx(g,x,y,w,h,c);roof(g,x,y-h,w*1.2,w*1.2,rc)};
const flag=(g,x,y,h,c)=>{g.strokeStyle='#e8e8e8';g.lineWidth=1.3;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-h);g.stroke();poly(g,[x,y-h,x+h*.5,y-h*.82+Math.sin(tm*4+x)*h*.05,x,y-h*.62],c)};
const lab=(g,t,x,y,s)=>{g.font='bold '+(s||11)+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=3;g.strokeStyle='rgba(8,12,24,.88)';g.strokeText(t,x,y);g.fillStyle='#fff';g.fillText(t,x,y)};
function badge(g,x,y,col,t,r){el(g,x+1,y+1.5,r,r,'rgba(0,0,0,.35)');g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.lineWidth=1.5;g.strokeStyle='#fff';g.stroke();if(r>=6&&t!=null){g.font='bold '+(r*1.15|0)+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle=/e8c6|ffd2|9aa4/.test(col)?'#13202b':'#fff';g.fillText(t,x,y+.5)}}
/* ---- terrain glyphs ---- */
const tree=(g,x,y,s,c)=>{poly(g,[x,y-s,x+s*.42,y-s*.25,x-s*.42,y-s*.25],c);poly(g,[x,y-s*.62,x+s*.5,y,x-s*.5,y],c);if(s>14){g.fillStyle='#5a3a22';g.fillRect(x-s*.06,y,s*.12,s*.14);poly(g,[x,y-s,x-s*.42,y-s*.25,x,y-s*.3],'rgba(255,255,255,.18)')}};
const peak=(g,x,y,s)=>{poly(g,[x,y-s,x+s*.7,y,x-s*.7,y],'#8c857d');poly(g,[x,y-s,x+s*.7,y,x+s*.05,y],'#6d675f');if(s>9)poly(g,[x,y-s,x+s*.2,y-s*.62,x-s*.2,y-s*.62],'#f4f7fa')};
const rock=(g,x,y,s)=>{el(g,x,y-s*.3,s*.55,s*.36,'#868b93');el(g,x-s*.15,y-s*.42,s*.25,s*.14,'rgba(255,255,255,.28)')};
const ruin=(g,x,y,s)=>{g.fillStyle='#b9a58f';[-1,0,1].forEach((i,k)=>g.fillRect(x+i*s*.35-s*.08,y-s*(.7-k%2*.3),s*.16,s*(.7-k%2*.3)))};
const dune=(g,x,y,s)=>{g.strokeStyle='rgba(150,110,50,.55)';g.lineWidth=1.2;g.beginPath();g.arc(x,y,s*.4,3.5,5.9);g.stroke()};
const tuft=(g,x,y,s)=>{g.strokeStyle='#3d8a3c';g.lineWidth=1;g.beginPath();for(let i=-1;i<=1;i++){g.moveTo(x+i*s*.25,y);g.lineTo(x+i*s*.4,y-s*.6)}g.stroke()};
const aster=(g,x,y,s)=>{poly(g,[x-s*.6,y,x-s*.4,y-s*.6,x+s*.1,y-s*.8,x+s*.6,y-s*.4,x+s*.55,y],'#5b4a66');poly(g,[x+s*.1,y-s*.8,x+s*.6,y-s*.4,x+s*.55,y,x+s*.1,y],'#3d3048');el(g,x-s*.15,y-s*.45,s*.12,s*.07,'#2a2032')};
const crys=(g,x,y,s,t)=>{const c=t>=4?['#ff5cf0','#b52aa8']:t>=2?['#8fe8ff','#2a8ad8']:['#c08bff','#6a3ac0'];g.globalAlpha*=1;poly(g,[x,y-s,x+s*.18,y,x-s*.18,y],c[0]);poly(g,[x,y-s,x+s*.18,y,x,y],c[1]);poly(g,[x+s*.3,y-s*.6,x+s*.42,y,x+s*.18,y],c[0]);if(s>12){g.save();g.globalAlpha*=.25+.15*Math.sin(tm*2+x);el(g,x,y-s*.3,s*.5,s*.5,c[0]);g.restore()}};
const fung=(g,x,y,s,t)=>{g.fillStyle='#d9c8ff';g.fillRect(x-s*.05,y-s*.6,s*.1,s*.6);el(g,x,y-s*.6,s*.38,s*.16,t>=3?'#ff6ad5':'#a35cff');el(g,x,y-s*.64,s*.2,s*.06,'rgba(255,255,255,.35)')};
const spark=(g,x,y,s)=>{g.save();g.globalAlpha*=.5+.5*Math.sin(tm*6+x*3);el(g,x,y,s*.12,s*.06,'#e8fbff');g.restore()};
function stars(g){const gr=g.createRadialGradient(VW*.75,VH*.15,10,VW*.5,VH*.5,Math.max(VW,VH));gr.addColorStop(0,'#3a1d66');gr.addColorStop(.5,'#120c2a');gr.addColorStop(1,'#05050f');g.fillStyle=gr;g.fillRect(0,0,VW,VH);
 for(let i=0;i<140;i++){const x=hh(i,1,90)*VW,y=hh(i,2,90)*VH,r=hh(i,3,90)*1.3+.3;g.globalAlpha=.4+.6*Math.abs(Math.sin(tm*.8+i));el(g,x,y,r,r,'#fff')}g.globalAlpha=1;
 const P=[VW*.88,VH*.12,Math.min(VW,VH)*.09];el(g,P[0],P[1],P[2],P[2],'#6a5fa8');el(g,P[0]-P[2]*.3,P[1]-P[2]*.3,P[2]*.6,P[2]*.6,'rgba(255,255,255,.12)');g.strokeStyle='rgba(200,190,255,.5)';g.lineWidth=2;g.beginPath();g.ellipse(P[0],P[1],P[2]*1.8,P[2]*.35,-.2,0,TAU);g.stroke()}
/* ---- baked terrain (1 px = 2 cells), hill-shaded, built in time slices ---- */
const BN=600,bk=document.createElement('canvas');bk.width=bk.height=BN;const bg=bk.getContext('2d'),img=bg.createImageData(BN,BN),E=new Float32Array(BN*BN),TT=new Uint8Array(BN*BN);let br=0,bdone=false;
function shadeRow(j){for(let i=0;i<BN;i++){const n=j*BN+i,t=TT[n],e=E[n],p=PAL[t],w=t==7,ok=i<BN-1&&j<BN-1;let s=w?1.2+.1*Math.sin(i*.9+j*.7):t==6?.9+(ok?(e-E[n+BN+1])*4:0):1;if(ok&&(TT[n+1]!=t||TT[n+BN]!=t))s*=.82;const o=n*4,d=img.data;d[o]=Math.min(255,p[0]*s);d[o+1]=Math.min(255,p[1]*s);d[o+2]=Math.min(255,p[2]*s);d[o+3]=255}}
function bake(){const t0=performance.now();while(br<BN&&performance.now()-t0<10){const j=br;for(let i=0;i<BN;i++){const c=cell(i*2,j*2);E[j*BN+i]=c.e;TT[j*BN+i]=c.br?10:c.t}if(j>0)shadeRow(j-1);br++}
 if(br>=BN&&!bdone){shadeRow(BN-1);bdone=true}bg.putImageData(img,0,0);if(!bdone)setTimeout(bake,0)}
/* ---- fog overlay (1 px = 8x8 cells, bilinear = soft edge) ---- */
const fc=document.createElement('canvas');fc.width=fc.height=150;const fgc=fc.getContext('2d'),fi=fgc.createImageData(150,150);let fn=-1;
function fogUpd(){const n=S.wm.fg.length;if(n===fn)return;fn=n;for(let i=0;i<22500;i++){const o=i*4;fi.data[o]=5;fi.data[o+1]=10;fi.data[o+2]=22;fi.data[o+3]=FG[i]?0:215}fgc.putImageData(fi,0,0)}
function bbox(){const c=[inv(0,0),inv(VW,0),inv(0,VH),inv(VW,VH)],xs=c.map(p=>p[0]),ys=c.map(p=>p[1]);return[Math.max(0,Math.floor(Math.min(...xs))-1),Math.max(0,Math.floor(Math.min(...ys))-1),Math.min(MW,Math.ceil(Math.max(...xs))+1),Math.min(MW,Math.ceil(Math.max(...ys))+1)]}
/* ---- LOD layers ---- */
function detail(g,bb){const z=C.z,a=sm(2.2,5,z);if(a<.02)return;const st=Math.max(1,Math.ceil(8/z)),m=st*z*2+4,x0=bb[0]-bb[0]%st,y0=bb[1]-bb[1]%st;g.globalAlpha=a;
 for(let y=y0;y<=bb[3];y+=st)for(let x=x0;x<=bb[2];x+=st){if(x>=MW||y>=MW)continue;const X=px(x,y),Y=py(x,y);if(X<-m||X>VW+m||Y<-m||Y>VH+m)continue;const c=cell(x,y),p=PAL[c.br?10:c.t],s=c.t==7?1.2+.15*Math.sin(tm*2+x*.4+y*.3):c.t==6?.9:1;g.fillStyle=`rgb(${p[0]*s|0},${p[1]*s|0},${p[2]*s|0})`;g.fillRect(x,y,st+.02,st+.02)}g.globalAlpha=1}
function grid(g,bb){const a=sm(12,20,C.z)*.16;if(a<.01)return;g.globalAlpha=a;g.strokeStyle='#1a0c1e';g.lineWidth=1/C.z;g.beginPath();for(let x=bb[0];x<=bb[2];x++){g.moveTo(x,bb[1]);g.lineTo(x,bb[3])}for(let y=bb[1];y<=bb[3];y++){g.moveTo(bb[0],y);g.lineTo(bb[2],y)}g.stroke();g.globalAlpha=1}
function terrD(g){const lw=2.2/C.z;g.fillStyle=g.strokeStyle='#fff';tcirc().forEach(c=>{const col=OC[c.o]||'#fff';g.fillStyle=g.strokeStyle=col;g.globalAlpha=C.z<1.5?.3:.16;g.beginPath();g.arc(c.x+.5,c.y+.5,c.r,0,TAU);g.fill();g.globalAlpha=.85;g.lineWidth=lw;g.setLineDash([6*lw,4*lw]);g.stroke();g.setLineDash([])});g.globalAlpha=1}
function glyphs(g,bb){const z=C.z,a=sm(.8,1.8,z);if(a<.02)return;const gs=z<1.5?10:z<3?6:z<8?3:2,sz=Math.max(4,Math.min(z*gs*.9,70));g.globalAlpha=a;
 for(let gy=Math.floor(bb[1]/gs);gy<=Math.ceil(bb[3]/gs);gy++)for(let gx=Math.floor(bb[0]/gs);gx<=Math.ceil(bb[2]/gs);gx++){const x=(gx+hh(gx,gy,41))*gs,y=(gy+hh(gx,gy,42))*gs;if(x<0||y<0||x>=MW||y>=MW)continue;const X=px(x,y),Y=py(x,y);if(X<-sz||X>VW+sz||Y<-sz||Y>VH+sz)continue;
  const c=cell(x|0,y|0),r=hh(gx,gy,43);if(c.o){aster(g,X,Y,sz*.7);continue}
  if(c.t==6){if(r<.9)aster(g,X,Y,sz*(.6+r*.6))}else if(c.t==7){if(r<.25)spark(g,X,Y,sz)}else if(c.t<=5){if(r<.05+c.t*.025)crys(g,X,Y,sz*(.5+r*3),c.t);else if(r>.95)fung(g,X,Y,sz*.8,c.t)}}g.globalAlpha=1}
/* ---- custom sprites ---- */
function node(g,x,y,s,r){const w=s*.7;plate(g,x,y,w,r=='food'?'#a9803f':r=='wood'?'#2c7a42':'#8c8a80');
 if(r=='food'){for(let i=-1;i<=1;i++){el(g,x+i*w*.42,y-w*.05+Math.abs(i)*w*.12,w*.2,w*.11,'#e8c63c');el(g,x+i*w*.42,y-w*.12+Math.abs(i)*w*.12,w*.14,w*.07,'#f7e27a')}if(s>34){bx(g,x+w*.15,y-w*.2,w*.28,w*.3,'#b5543a');roof(g,x+w*.15,y-w*.5,w*.36,w*.25,'#6d3822')}}
 else if(r=='wood'){tree(g,x-w*.4,y,s*.55,'#1f6e3a');tree(g,x+w*.35,y+w*.1,s*.6,'#2a8a48');tree(g,x,y-w*.15,s*.7,'#237a40');if(s>30){g.fillStyle='#8a5a32';g.fillRect(x-w*.1,y+w*.2,w*.5,w*.1);g.fillRect(x-w*.05,y+w*.3,w*.5,w*.1)}}
 else if(r=='stone'){rock(g,x-w*.3,y,s*.7);rock(g,x+w*.3,y+w*.1,s*.55);rock(g,x,y-w*.2,s*.8)}
 else if(r=='iron'){poly(g,[x-w*.7,y,x-w*.2,y-s*.8,x+w*.1,y-s*.5,x+w*.45,y-s*.95,x+w*.8,y],'#59606b');poly(g,[x-w*.1,y-s*.1,x,y-s*.5,x+w*.1,y-s*.1],'#6fb0ff');poly(g,[x+w*.25,y-s*.1,x+w*.35,y-s*.4,x+w*.45,y-s*.1],'#8fc4ff');g.fillStyle='#1b1f27';g.fillRect(x-w*.18,y-s*.22,w*.3,s*.22)}
 else{rock(g,x,y-w*.1,s*.75);for(let i=0;i<4;i++)el(g,x+(i-1.5)*w*.26,y-w*.02+(i%2)*w*.1,w*.11,w*.08,'#ffd23a');if(s>30&&Math.sin(tm*3+x)>.6){g.strokeStyle='#fff';g.lineWidth=1.2;g.beginPath();g.moveTo(x+w*.2,y-s*.5);g.lineTo(x+w*.2,y-s*.3);g.moveTo(x+w*.1,y-s*.4);g.lineTo(x+w*.3,y-s*.4);g.stroke()}}}
function mon(g,x,y,s,nm){const c={'Wild Boar':'#80563a','Frost Wolf':'#aebfd0','Snow Harpy':'#eaf1fb','Ice Troll':'#7f9fbd','Bandit Camp':'#a65a3c','Elite Drake':'#c8452f'}[nm]||'#999',w=s*.55,b=Math.sin(tm*5+x)*s*.03;plate(g,x,y,w*1.3,'rgba(217,67,59,.18)','rgba(217,67,59,.7)');
 if(nm=='Bandit Camp'){roof(g,x,y,w*.9,s*.9,c);poly(g,[x,y-s*.9,x+w*.35,y,x,y],'#6d3822');flag(g,x+w*.9,y,s*.9,'#d9433b');el(g,x-w*.9,y,w*.25,w*.12,'#ff9f43');return}
 el(g,x,y-w*.7+b,w*.6,w*.4,c);el(g,x+w*.55,y-w,w*.28,w*.24,c);
 if(nm=='Snow Harpy'||nm=='Elite Drake'){poly(g,[x-w*.1,y-w*.9,x-w*1.3,y-w*1.7+b*3,x-w*.6,y-w*.5],sh(c,.85));poly(g,[x+w*.1,y-w*.9,x+w*1,y-w*1.8+b*3,x+w*.5,y-w*.5],sh(c,.7))}
 if(nm=='Frost Wolf')poly(g,[x+w*.5,y-w*1.2,x+w*.62,y-w*1.55,x+w*.72,y-w*1.2],c);if(nm=='Wild Boar')poly(g,[x+w*.8,y-w*.95,x+w*.95,y-w*.8,x+w*.75,y-w*.85],'#fff');
 if(nm=='Ice Troll'){g.fillStyle='#5a4030';g.fillRect(x-w*.95,y-w*1.4,w*.18,w*1.2)}if(nm=='Elite Drake')poly(g,[x+w*.5,y-w*1.2,x+w*.45,y-w*1.55,x+w*.62,y-w*1.2],'#ffd23a');
 g.fillStyle=sh('#888888',.6);g.fillRect(x-w*.4,y-w*.4,w*.15,w*.4);g.fillRect(x+w*.25,y-w*.4,w*.15,w*.4);el(g,x+w*.65,y-w*1.02+b,w*.05,w*.05,'#ff3030')}
const glow=(g,x,y,r,c,a)=>{g.save();g.globalAlpha=a;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.restore()};
const tube=(g,x,y,w,h)=>{bx(g,x,y,w,w*.4,'#cfd6e0');g.fillStyle='rgba(80,200,255,.85)';g.fillRect(x-w*.55,y-h,w*1.1,h-w*.4);el(g,x,y-h,w*.6,w*.3,'#e7eef6');glow(g,x,y-h*.5,w*2.2,'#46c8ff',.35+.15*Math.sin(tm*3+x))};
const dome=(g,x,y,w,c)=>{bx(g,x,y,w,w*.35,'#e6e2d8');g.fillStyle='#f2992e';g.fillRect(x-w,y-w*.2,w*2,w*.08);el(g,x,y-w*.4,w*.8,w*.6,'rgba(120,220,255,.55)');el(g,x,y-w*.3,w*.55,w*.3,c||'#4fae5a');el(g,x-w*.25,y-w*.7,w*.22,w*.12,'rgba(255,255,255,.6)')};
const dish=(g,x,y,w)=>{g.strokeStyle='#9aa3ae';g.lineWidth=Math.max(1,w*.08);g.beginPath();g.moveTo(x,y);g.lineTo(x,y-w*1.2);g.stroke();el(g,x+w*.2,y-w*1.4,w*.55,w*.3,'#e8edf3');el(g,x+w*.25,y-w*1.42,w*.3,w*.15,'#b9c3cf')};
function lmk(g,l,x,y,w){const ow=S.wm.own[l.id],oc=ow?OC[ow]:'#9fd8ff',k=l.k;let ht=w*1.1;plate(g,x,y,w*1.6,'rgba(30,24,44,.75)',oc);
 if(k=='citadel'){ht=w*2.6;glow(g,x,y-w,w*3,'#7a5cff',.35);for(let i=0;i<6;i++){const q=i/6*TAU+tm*.2;tube(g,x+Math.cos(q)*w*1.05,y+Math.sin(q)*w*.52,w*.14,w*.9)}bx(g,x,y,w*.75,w*.5,'#d9dee6');bx(g,x,y-w*.5,w*.5,w*.6,'#eef1f5');poly(g,[x-w*.3,y-w*1.1,x,y-w*2.4,x+w*.3,y-w*1.1],'#c8d0dc');poly(g,[x,y-w*2.4,x+w*.3,y-w*1.1,x,y-w*1],'#9aa5b5');glow(g,x,y-w*1.6,w*.6,'#ff6af0',.6+.3*Math.sin(tm*3));g.save();g.globalAlpha=.25+.1*Math.sin(tm*4);g.fillStyle='#bfa8ff';g.fillRect(x-w*.06,y-w*6,w*.12,w*3.6);g.restore()}
 else if(k=='bastion'){ht=w*1.7;bx(g,x,y,w*.85,w*.45,'#aeb6c2');[[0,-.42],[-.85,0],[.85,0],[0,.42]].forEach(p=>tube(g,x+p[0]*w,y+p[1]*w,w*.16,w*1.1));dome(g,x,y-w*.45,w*.35,'#7a5cff')}
 else if(k=='sanctum'){dome(g,x,y,w*.75);dish(g,x+w*.7,y+w*.1,w*.4)}
 else if(k=='outpost'){const c=['#ff6b6b','#5fd39a','#46c8ff','#ffd23a'][l.ot||0];bx(g,x-w*.25,y,w*.4,w*.35,'#e6e2d8');g.fillStyle=c;g.fillRect(x-w*.6,y-w*.2,w*.7,w*.07);dish(g,x+w*.4,y,w*.45);glow(g,x-w*.25,y-w*.5,w*.7,c,.3)}
 else if(k=='well'){const c=NC[l.r]||'#46c8ff';bx(g,x,y,w*.55,w*.3,'#cfd6e0');poly(g,[x,y-w*1.3,x+w*.25,y-w*.35,x-w*.25,y-w*.35],c);poly(g,[x,y-w*1.3,x+w*.25,y-w*.35,x,y-w*.35],sh(c,.7));glow(g,x,y-w*.8,w*1.2,c,.35+.2*Math.sin(tm*2+x));[-1,1].forEach(s=>{g.fillStyle='#8fe8ff';g.fillRect(x+s*w*.6-w*.04,y-w*.15,w*.08,w*.1)})}
 else if(k=='lodge'){dome(g,x-w*.3,y,w*.45,'#c08bff');dome(g,x+w*.35,y+w*.15,w*.4,'#4fae5a');dish(g,x,y-w*.2,w*.35)}
 else bx(g,x,y,w*.5,w*.5,'#cfd6e0');
 flag(g,x+w*.05,y-ht,w*.8,oc)}
function city(g,x,y,s,c){const w=s*.62,k=sm(14,26,s);if(k<1){g.globalAlpha=1-k;badge(g,x,y-s*.1,c.col,c.lv,Math.max(5,s*.45));g.globalAlpha=1}if(k<=0)return;g.globalAlpha=k;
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
function mtoken(g,m,x,y,s){const n=m.tr.inf+m.tr.cav+m.tr.arc,col=m.ty=='gather'?'#3fd0a0':'#ffd23a';if(s<16){badge(g,x,y,col,n>999?'1k':n,Math.max(6,s*.5));return}
 el(g,x,y+2,s*.5,s*.2,'rgba(0,0,0,.3)');for(let i=0;i<5;i++){const q=i/5*TAU+tm*.4,X=x+Math.cos(q)*s*.3,Y=y+Math.sin(q)*s*.12;g.fillStyle=['#3a6fb5','#e08a2c','#c94545'][i%3];g.fillRect(X-s*.05,Y-s*.2,s*.1,s*.2);el(g,X,Y-s*.25,s*.06,s*.06,'#f2c9a0')}flag(g,x,y-s*.1,s*.9,col);lab(g,String(n),x,y+s*.22,10)}
function entities(g,bb){const Wm=S.wm,z=C.z,s=Math.max(9,Math.min(z*2.8,160)),k=sm(10,17,s),list=[],vis=(x,y,m)=>{const X=px(x,y),Y=py(x,y);return X>-m&&X<VW+m&&Y>-m&&Y<VH+m},fog=(x,y)=>Wm.f.f&&!FG[(x>>3)+(y>>3)*150];
 for(let cy=Math.max(0,bb[1]>>4);cy<=Math.min(74,bb[3]>>4);cy++)for(let cx=Math.max(0,bb[0]>>4);cx<=Math.min(74,bb[2]>>4);cx++){const c=chunk(cx,cy);if(!c||fog(c.x,c.y))continue;const o=objAt(c.x,c.y);if(!o||!(o.k=='node'?Wm.f.n:Wm.f.m))continue;const x=o.x+.5,y=o.y+.5;if(!vis(x,y,s*2))continue;
  list.push([py(x,y),()=>{const X=px(x,y),Y=py(x,y);if(k<1){g.globalAlpha=1-k;badge(g,X,Y-s*.1,o.k=='node'?NC[o.r]:'#d9433b',o.lv,Math.max(5,s*.52))}
   if(k>0){g.globalAlpha=k;if(o.k=='node')node(g,X,Y,s,o.r);else mon(g,X,Y,s,o.n);if(s>=22)lab(g,'Lv'+o.lv+((Wm.st[o.id]||{}).occ?' *':''),X,Y+s*.32,10)}g.globalAlpha=1}])}
 if(Wm.f.s)LM.forEach(l=>{const x=l.x+.5,y=l.y+.5,w=Math.max(z*1.7,7)*(l.id=='castle'?1.5:1);if(!vis(x,y,w*3))return;list.push([py(x,y),()=>{const X=px(x,y),Y=py(x,y);lmk(g,l,X,Y,w);if(z>2.5)lab(g,l.n,X,Y+w*.9+8,10)}])});
 (window.GKC||[]).forEach(c=>{const x=c.x+1,y=c.y+1;if(!vis(x,y,s*2))return;list.push([py(x,y),()=>city(g,px(x,y),py(x,y),Math.max(9,Math.min(z*3.4,170)),c)])});
 list.push([py(HOME[0]+.5,HOME[1]+.5),()=>home(g,px(HOME[0]+.5,HOME[1]+.5),py(HOME[0]+.5,HOME[1]+.5),z)]);
 list.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
 Wm.mr.forEach(m=>{const p=mpos(m);reveal(Math.round(p[0]),Math.round(p[1]),10);g.strokeStyle='rgba(255,220,100,.65)';g.lineWidth=2;g.setLineDash([5,5]);g.beginPath();m.path.forEach((q,i)=>i?g.lineTo(px(q[0]+.5,q[1]+.5),py(q[0]+.5,q[1]+.5)):g.moveTo(px(q[0]+.5,q[1]+.5),py(q[0]+.5,q[1]+.5)));g.stroke();g.setLineDash([]);mtoken(g,m,px(p[0]+.5,p[1]+.5),py(p[0]+.5,p[1]+.5),s)})}
function mini(){const mm=document.getElementById('mm');if(!mm)return;if(mm.width!==120){mm.width=120;mm.height=62;mm.style.width='120px';mm.style.height='62px'}const g=mm.getContext('2d'),m=120/(2*MW);g.setTransform(1,0,0,1,0,0);g.fillStyle='rgba(10,12,18,.92)';g.fillRect(0,0,120,62);g.setTransform(m,m/2,-m,m/2,60,1);g.drawImage(bk,0,0,MW,MW);
 (window.GKC||[]).forEach(c=>{g.fillStyle=c.col;g.fillRect(c.x-6,c.y-6,12,12)});LM.forEach(l=>{g.fillStyle=OC[S.wm.own[l.id]]||'#fff';g.fillRect(l.x-16,l.y-16,32,32)});g.fillStyle='#ffd23a';g.fillRect(HOME[0]-20,HOME[1]-20,40,40);g.strokeStyle='#fff';g.lineWidth=28;g.beginPath();[[0,0],[VW,0],[VW,VH],[0,VH]].forEach((p,i)=>{const w=inv(p[0],p[1]);i?g.lineTo(w[0],w[1]):g.moveTo(w[0],w[1])});g.closePath();g.stroke()}
function draw(cv){const g=cv.getContext('2d'),Wm=S.wm,z=C.z;scr(g);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';stars(g);
 const A=[px(0,0),py(0,0)],B=[px(MW,0),py(MW,0)],D=[px(MW,MW),py(MW,MW)],Lf=[px(0,MW),py(0,MW)],th=Math.min(16,2+z*.35);
 poly(g,[A[0]+6,A[1]+th+8,B[0]+6,B[1]+th+8,D[0]+6,D[1]+th+8,Lf[0]+6,Lf[1]+th+8],'rgba(0,0,0,.45)');poly(g,[Lf[0],Lf[1],D[0],D[1],D[0],D[1]+th,Lf[0],Lf[1]+th],'#3a2638');poly(g,[D[0],D[1],B[0],B[1],B[0],B[1]+th,D[0],D[1]+th],'#24182a');
 iso(g);g.fillStyle='#8a5c46';g.fillRect(0,0,MW,MW);g.drawImage(bk,0,0,MW,MW);const bb=bbox();detail(g,bb);grid(g,bb);if(Wm.f.t)terrD(g);
 scr(g);glyphs(g,bb);if(Wm.f.f){fogUpd();iso(g);g.drawImage(fc,0,0,MW,MW);scr(g)}
 entities(g,bb);
 if(sel){const x=sel.x,y=sel.y,q=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]].map(p=>[px(p[0],p[1]),py(p[0],p[1])]);g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.stroke();if(z<4){g.strokeStyle='#ffd23a';g.beginPath();g.arc(px(x+.5,y+.5),py(x+.5,y+.5),10+Math.sin(tm*5)*1.5,0,TAU);g.stroke()}}
 g.strokeStyle='rgba(120,200,255,.75)';g.lineWidth=1.5;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(D[0],D[1]);g.lineTo(Lf[0],Lf[1]);g.closePath();g.stroke();
 g.font='10px system-ui';g.textAlign='left';g.textBaseline='alphabetic';g.fillStyle='rgba(255,255,255,.75)';g.fillText(LODN[z<1.2?0:z<5?1:z<20?2:3]+' view · '+(z/L.zFit).toFixed(1)+'x'+(bdone?'':' · surveying terrain...'),8,VH-8);mini()}
function frame(now){requestAnimationFrame(frame);tm=now/1000;const cv=document.getElementById('wm');if(!cv||tab!=='map'){C=null;return}
 const r=cv.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);VW=r.width||340;VH=r.height||360;const bw=Math.round(VW*dpr),bh=Math.round(VH*dpr);if(cv.width!==bw||cv.height!==bh){cv.width=bw;cv.height=bh}
 limits();clampT();const T=S.wm.v;if(!C)C={x:T.x,y:T.y,z:T.z};const dt=Math.min(.1,(now-(frame.t||now))/1000),k=1-Math.exp(-dt*14);frame.t=now;C.x+=(T.x-C.x)*k;C.y+=(T.y-C.y)*k;C.z=Math.exp(Math.log(C.z)+(Math.log(T.z)-Math.log(C.z))*k);
 try{draw(cv)}catch(e){console.error(e)}}
/* ---- input: drag-pan, wheel / pinch zoom at the cursor, tap-to-select ---- */
function tap(e,cv){const r=cv.getBoundingClientRect(),sx=e.clientX-r.left,sy=e.clientY-r.top,Wm=S.wm;let best=null,bd=Math.max(14,C.z*1.6);const cand=(x,y,o)=>{const d=Math.hypot(px(x+.5,y+.5)-sx,py(x+.5,y+.5)-sy);if(d<bd){bd=d;best=o}};
 LM.forEach(l=>cand(l.x,l.y,l));cand(HOME[0],HOME[1],{x:HOME[0],y:HOME[1]});const w=inv(sx,sy),rw=bd/C.z+2;
 for(let cy=Math.max(0,(w[1]-rw)>>4);cy<=Math.min(74,(w[1]+rw)>>4);cy++)for(let cx=Math.max(0,(w[0]-rw)>>4);cx<=Math.min(74,(w[0]+rw)>>4);cx++){const c=chunk(cx,cy);if(!c||Wm.f.f&&!FG[(c.x>>3)+(c.y>>3)*150])continue;cand(c.x,c.y,c)}
 sel=best?{x:best.x,y:best.y}:{x:Math.max(0,Math.min(MW-1,Math.floor(w[0]))),y:Math.max(0,Math.min(MW-1,Math.floor(w[1])))};winfo()}
function bind(cv){const P=new Map();let mv=0,pd=0,pm=null;
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);mv=0;pd=0;pm=null};
 cv.onpointermove=e=>{if(!P.has(e.pointerId))return;const o=P.get(e.pointerId),r=cv.getBoundingClientRect();P.set(e.pointerId,[e.clientX,e.clientY]);
  if(P.size==2){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top];if(pd)zoomAt(d/pd,m[0],m[1]);if(pm)panBy(m[0]-pm[0],m[1]-pm[1]);pd=d;pm=m;mv=9;return}
  const dx=e.clientX-o[0],dy=e.clientY-o[1];mv+=Math.abs(dx)+Math.abs(dy);if(mv>=6)panBy(dx,dy,true)};
 cv.onpointerup=e=>{P.delete(e.pointerId);pd=0;pm=null;if(mv<6&&P.size==0&&C)tap(e,cv)};cv.onpointercancel=e=>{P.delete(e.pointerId)};
 cv.onwheel=e=>{e.preventDefault();const r=cv.getBoundingClientRect();zoomAt(e.deltaY<0?1.2:1/1.2,e.clientX-r.left,e.clientY-r.top)}}
addEventListener('keydown',e=>{if(tab!=='map'||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;const v=S.wm.v,d=30/v.z,M={ArrowLeft:[-1,1],ArrowRight:[1,-1],ArrowUp:[-1,-1],ArrowDown:[1,1]}[e.key];
 if(M){v.x+=M[0]*d;v.y+=M[1]*d;clampT()}else if(e.key=='+'||e.key=='=')zoomAt(1.2,VW/2,VH/2);else if(e.key=='-')zoomAt(1/1.2,VW/2,VH/2);else return;e.preventDefault();e.stopImmediatePropagation()},true);
/* ---- boot: take over the old map draw/zoom/bind; gameplay functions stay as they were ---- */
const css=document.createElement('style');css.textContent='#wm{height:62vh!important;height:min(66dvh,800px)!important;min-height:300px;background:#14161b;cursor:grab}#wm:active{cursor:grabbing}';document.head.appendChild(css);
window.mdraw=function(){};window.wz=f=>zoomAt(f,VW/2,VH/2);window.wbind=bind;
const _mv=window.mapView;window.mapView=function(){_mv.apply(this,arguments);C=null;const b=document.querySelector('#main button[onclick*="wjump(HOME"]');if(b)b.onclick=()=>{limits();const T=S.wm.v;T.x=HOME[0];T.y=HOME[1];T.z=L.zMax;sel={x:HOME[0],y:HOME[1]};winfo()}};
setTimeout(bake,30);requestAnimationFrame(frame);
})();
