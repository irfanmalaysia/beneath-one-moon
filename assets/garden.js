/* Beneath One Moon: pixel garden. makePixelGarden(box, onNote) returns { set(state) }. No library needed. */
window.makePixelGarden=function(box,onNote){
const W=144,H=168,INK='#2b1b30',rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},cx=c=>c.getContext('2d',{willReadFrequently:true});
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const view=mk(W,H),vx=cx(view);view.className='px';box.append(view);
const full=mk(W,H),X=cx(full);
const hash=(x,y)=>{let n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
const dot=(c,x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x|0,y|0,w,h)};
/* put a one pixel outline round whatever is on the canvas */
function outline(c,col=INK){const x=cx(c),w=c.width,h=c.height,a=x.getImageData(0,0,w,h).data;x.fillStyle=col;const on=(i,j)=>i>=0&&j>=0&&i<w&&j<h&&a[(j*w+i)*4+3]>0;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(!on(i,j)&&(on(i-1,j)||on(i+1,j)||on(i,j-1)||on(i,j+1)))x.fillRect(i,j,1,1);return c}
function line(c,x0,y0,x1,y1,w,k){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))|0;for(let i=0;i<=n;i++){const t=n?i/n:0;dot(c,Math.round(x0+(x1-x0)*t-w/2),Math.round(y0+(y1-y0)*t),Math.max(1,Math.round(w)),1,k)}}

/* ---- the couple, drawn as letters: each letter is one pixel ---- */
const PAL={H:'#5a3222',h:'#8a5236',d:'#3d2018',S:'#f7c8a0',s:'#e2a27c',E:'#2c1820',W:'#ffffff',B:'#f28d85',M:'#a8434a',C:'#d9c19a',c:'#efdcbb',k:'#b3966c',P:'#fff8ea',J:'#3b5488',j:'#283b66',N:'#7a3440',T:'#fff3dc',
  R:'#d97f91',r:'#f0a5b0',q:'#b25a71',D:'#f8ead0',e:'#fffaf0',f:'#d9c09c',L:'#e39aa6'};
const HEAD=[[
'........HHHHHHH.........','.....HHHhhhhHHHHH.......','...HHHhhhhhhhHHHHHHH....','..HHhhhhhhhhHHHHHHHHH...','.HHhhhhhhHHHHHHHHHHHHH..','.HhhhhHHHHHHHHHHHHHHHHd.','HHhhHHHHHHHHHHHHHHHHHHd.','HHHHHHHHHHHHHHHHHHHHHHdd','HHHHHHHHHdHHHHHHdHHHHHHd','HHHHHHHHdSHHHHHdSSHHHHdd','HHHHHHHdSSSHHHdSSSSHHdd.','dHHHHHdSSSSSSSSSSSSSSHd.','dHHHHdSSSEESSSSSSEESSSd.','.dHSSSSSSEWSSSSSSEWSSS..','.dSSsSSSSEESSSSSSEESSS..','.dSSsSSSSEESSSSSSEESSS..','..dSSSSBBBSSSSSSSSBBSS..','...dSSSBBBSSMSSMSSBBS...','....sSSSSSSSSMMSSSSSs...','.....ssSSSSSSSSSSSss....','.......sssssssssss......'],[
'.........RRRRRRR........','......RRRrrrrRRRRR......','....RRrrrrrrrrRRRRRR....','...RrrrrrrrrrrrRRRRRR...','..RrrrrrrrrrrrrrRRRRRR..','..RrrqqqqqqqqrrrrRRRRRq.','.RrqqSSSSSSSSqqrrrRRRRq.','.RqSSSSSSSSSSSSqrrRRRRqq','.RqSSSSSSSSSSSSqrrRRRRqq','.RSESSSSSSSSSSESqrrRRRqq','.RSSEESSSSSSEESSqrrRRRqq','.RSSWESSSSSSWESSqrrRRRqq','.RSSEESSSSSSEESSqrrRRRqq','.RSSEESSSSSSEESSqrrRRRqq','.RSBBSSSSSSSSBBBqrrRRRqq','.RqBBSMSSMSSSBBqrrRRRRqq','..RqSSSMMSSSSSqrrRRRRqq.','..RRqsSSSSSSsqrrRRRRRqq.','...RRRqqqqqqrrrRRRRRqq..','....RRrrrrrrrRRRRRRqq...','......qRRRRRRRRRRqq.....']];
const leg='....JJJJJj..JJJJJj......';
const BODY=[[
'.......kCCCCCCCk........','.....CCkkkkkkkkkCC......','....CcCCCCCCCCCCCCk.....','...CcCCCCPCCCPCCCCCk....','...CcCCCCPCCCPCCCCCk....','..CcCCCCCPCCCPCCCCCCk...','..CcCkCCCCCCCCCCCkCCk...','..CcCkCCCCCCCCCCCkCCk...','..CCCkCCCCCCCCCCCkCCk...','..CCCCkCCCCCCCCCkCCCk...','...CCCCCkSSSSSkCCCCk....','....CCCCkSSSSSkCCCk.....','....kkkkkkSSSkkkkkk.....','....JJJJJJJJJJJJJJj.....','...JJJJJJJJjJJJJJJJj....','...JJJJJJJJjJJJJJJJj....','...JJJJJJJjjJJJJJJjj....',leg,leg,leg,leg,'....jjjjjj..jjjjjj......','....NNNNN...NNNNN.......','...NNTNNN..NNTNNN.......','...TTTTTT..TTTTTT.......'],[
'.....qRRRRRRRRRRRq......','....RRqqqqqqqqRRRRq.....','...RRRRRRRRRRqqRRRRq....','...RrRRRRRRRRRRqRRRq....','..RrrRRRRRRRRRRRRRRRq...','..RrRRRRRRRRRRRRRRRRq...','..DRRRRRRRRRRRRRRRRqf...','..DeDqRRRRRRRRRRqRRqf...','..DeDfDqqRRRRqqDfRRqf...','..DDDDfDDDDDDDDfDDRqf...','...DDDDDfSSSSSfDDDDqf...','....DDDDfSSSSSfDDDf.....','....ffffffSSSffffff.....','....DDeeDDDDDDDDDDf.....','...DDeeDDDDDDDDDDDDf....','...DDeDDDfDDDDfDDDDf....','...DDeDDDfDDDDfDDDDf....','..DDeDDDDfDDDDfDDDDDf...','..DDeDDDfDDDDDDfDDDDf...','.DDDeDDDfDDDDDDfDDDDDf..','.DDeDDDfDDDDDDDDfDDDDf..','.DDeDDDfDDDDDDDDfDDDDf..','..fffffffffffffffffff...','......LLL....LLL........','.....LLLLL..LLLLL.......']];
function person(i,mood){ /* mood: open, blink or sleep */
  const c=mk(26,48),x=cx(c),put=(rows,oy)=>rows.forEach((r,j)=>[...r].forEach((ch,k)=>{if(ch==='.')return;if(mood!=='open'&&oy===1&&(ch==='E'||ch==='W'))ch='S';dot(x,k+1,j+oy,1,1,PAL[ch])}));
  put(BODY[i],21);put(HEAD[i],1);
  if(mood!=='open'){const L=i?[[3,14],[12,14]]:[[8,15],[17,15]];L.forEach(([a,b])=>{dot(x,a+1,b,1,1,INK);dot(x,a+2,b+1,2,1,INK);dot(x,a+4,b,1,1,INK)})}
  return outline(c)}
const looks=[0,1].map(i=>({open:person(i,'open'),blink:person(i,'blink'),sleep:person(i,'sleep')}));

/* ---- sky and ground ---- */
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],SKY=['#1c1740','#2b2160','#41308c','#6247ad','#9a5fb0','#d77f9f','#f3a792'];
function backdrop(s){const c=mk(W,H),x=cx(c);
  if(s.sky==='clean'){dot(x,0,0,W,H,'#fbfaf6');for(let i=0;i<=W;i+=18)dot(x,i,0,1,118,'#ebe8df');for(let j=8;j<118;j+=18)dot(x,0,j,W,1,'#ebe8df');dot(x,0,118,W,1,'#dedacd');
    for(let i=-6;i<=14;i++)line(x,i*18,118,72+(i*18-72)*1.9,H,1,'#ebe8df');[126,138,154].forEach(j=>dot(x,0,j,W,1,'#ebe8df'))}
  else{for(let y=0;y<H;y++)for(let i=0;i<W;i++){const t=Math.min(SKY.length-1.01,y/128*(SKY.length-1)),k=t|0;dot(x,i,y,1,1,SKY[(t-k)*16>BAY[(y%4)*4+i%4]+.5?k+1:k])}
    const Z=rng(9);for(let i=0;i<24+Math.min(60,s.stars||0);i++){const a=Z()*W|0,b=Z()*86|0;if(i<24)dot(x,a,b,1,1,'#8f84d6');else{dot(x,a,b,1,1,'#fff6d6');if(i%4===0){dot(x,a-1,b,3,1,'#fff0b8');dot(x,a,b-1,1,3,'#fff0b8')}}}
  }
  return c}
/* moon with its real phase */
function moonPic(s){const c=mk(32,32),x=cx(c),mx=16,my=16,r=11,p=s.phase==null?.5:s.phase,cl=s.sky==='clean',co=Math.cos(2*Math.PI*p);for(let j=-r-4;j<=r+4;j++)for(let i=-r-4;i<=r+4;i++){const d=Math.hypot(i,j);if(d>r+.3){if(!cl&&d<r+4&&(i+j)%2===0)dot(x,mx+i,my+j,1,1,'#5c4f9c');continue}
    const e=Math.sqrt(Math.max(0,r*r-j*j)),lit=p<.5?i>e*co:i<-e*co;dot(x,mx+i,my+j,1,1,lit?(cl?'#f3d98a':'#fdf0cd'):(cl?'#e6e2d6':'#3a2f73'))}
  [[-4,-3,3],[3,2,4],[-2,5,2]].forEach(([a,b,w])=>{const e=Math.sqrt(r*r-b*b);if(p>.4&&p<.6)dot(x,mx+a,my+b,w,2,cl?'#dfc06a':'#ead9a6')});return c}
function ground(s){const c=mk(W,H),x=cx(c),cl=s.sky==='clean';
  if(!cl){const hill=(y0,a,f,p,k)=>{for(let i=0;i<W;i++){const y=Math.round(y0-a*Math.sin(i*f+p));dot(x,i,y,1,H-y,k)}};hill(114,8,.045,.4,'#7a539e');hill(122,6,.06,2.2,'#574184')}
  /* island */
  const g=mk(W,H),q=cx(g);for(let i=3;i<W-3;i++){const u=(i-72)/69,t=Math.round(137-5*Math.sqrt(1-u*u)),b=Math.round(147+9*Math.sqrt(1-u*u));for(let y=t;y<b;y++)dot(q,i,y,1,1,y<t+2?'#a9d860':hash(i>>1,y)>.86?'#8cc44e':y>b-5?'#4f8a3f':'#6fae46')}
  const Q=rng(21);for(let i=0;i<19;i++){const u=-1+2*(i+.5)/19,a=72+u*66,b=149+8*Math.sqrt(1-u*u),w=5+Q()*4|0,h=4+Q()*3|0;for(let y=0;y<h;y++){const n=y===0||y===h-1?1:0;dot(q,a-w/2+n,b-h/2+y,w-2*n,1,y<2?'#d8cbc0':y<h-1?'#b3a39c':'#8b7b7c')}dot(q,a+w/2-1,b,1,2,'#8b7b7c')}
  outline(g);x.drawImage(g,0,0);
  if(cl)for(let i=10;i<W-8;i+=2)dot(x,i,161+(i%4?1:0),1,1,'#cfcabb');
  /* tufts */
  [[6,137],[80,143],[92,141],[134,138],[128,146],[14,145]].forEach(([a,b])=>{[[-3,-3],[0,-6],[3,-4]].forEach(([u,v])=>line(x,a,b,a+u,b+v,1,'#2f6b3c'));dot(x,a-1,b-3,2,3,'#7fc455')});
  return c}

/* ---- tree ---- */
const LEAF=['#24573a','#347a40','#57a548','#8fd05a','#c4ec82'];
const BL=[[-24,-60,14,.3],[25,-58,14,.35],[-32,-47,9,.62],[31,-44,9,.68],[-10,-80,15,.2],[12,-82,15,.25],[0,-94,12,.5],[-19,-72,13,.15],[19,-72,13,.18],[0,-66,19,0]];
let blobs=[];
function tree(v,bloom,pop){const c=mk(W,H),x=cx(c),bx=110,by=140;blobs=[];
  if(v<.06){if(pop<=0)return c;const h=Math.round((6+v*70)*pop);line(x,bx,by,bx,by-h,1,'#57a548');if(pop>.6){dot(x,bx-5,by-h-2,5,2,'#8fd05a');dot(x,bx-4,by-h-3,3,1,'#c4ec82');dot(x,bx+1,by-h-3,5,2,'#8fd05a');dot(x,bx+2,by-h-4,3,1,'#c4ec82')}return outline(c)}
  const k=.34+.66*Math.pow(v,.7),tw=3+6*k;
  /* solid trunk with roots, then three branches into the leaves */
  const th=Math.round(50*k);for(let y=-2;y<th;y++){const t=Math.max(0,y/th),w=Math.max(3,Math.round(tw*(1.5-.45*t)+(t<.16?(.16-t)*45*k:0))),o=Math.round(bx+Math.sin(t*3.4)*3*k),l=o-(w>>1);
    for(let i=0;i<w;i++){const u=i/w,g=hash((i+Math.round(Math.sin(y/5)*1.2))>>1,y>>3);dot(x,l+i,by-y,1,1,u<.18?'#b57a55':u>.78?'#54322a':g>.66?'#6b4030':g<.16?'#a86d49':'#875139')}}
  if(k>.6){dot(x,bx+1,by-Math.round(th*.42),3,4,'#3d221e');dot(x,bx+1,by-Math.round(th*.42),2,1,'#b57a55')}
  [[-20,-58],[20,-56],[1,-74]].forEach(([a,b])=>line(x,bx+1,by-th+5,bx+a*k,by+b*k,Math.max(2,4*k),'#6b4030'));
  const can=mk(W,H),q=cx(can);
  BL.forEach(([dx,dy,r,s],n)=>{const f=Math.max(0,Math.min(1,(v-s*.8)/.28)),R=r*k*(.35+.65*f);if(f<=0)return;const X0=bx+dx*k,Y0=by+dy*k;blobs.push([X0,Y0,R]);
    for(let j=-R-2;j<=R+2;j++)for(let i=-R-2;i<=R+2;i++){const px=Math.round(X0+i),py=Math.round(Y0+j),nx=i/R,ny=j/(R*.86),e=hash(px>>1,py>>1),d=nx*nx+ny*ny;if(d>1-(e>.62?.2:0)+(e<.12?.12:0))continue;
      const l=-nx*.45-ny*.75+(e-.5)*.55;dot(q,px,py,1,1,LEAF[l>.72?4:l>.3?3:l>-.15?2:l>-.6?1:0])}});
  const B=rng(5);for(let i=0;i<Math.min(60,bloom)&&blobs.length;i++){const b=blobs[i*3%blobs.length],a=B()*6.28,m=Math.sqrt(B())*.8,u=Math.round(b[0]+Math.cos(a)*b[2]*m),w=Math.round(b[1]+Math.sin(a)*b[2]*m*.8);dot(q,u-1,w,3,1,'#ffb7cb');dot(q,u,w-1,1,3,'#ffd9e3');dot(q,u,w,1,1,'#e8567c')}
  outline(can,'#17351f');outline(c);x.drawImage(can,0,0);return c}

/* ---- swing frame, 30 lights ---- */
const FX=[9,75],TOP=60;
const frame=(()=>{const c=mk(W,H),x=cx(c);FX.forEach((p,i)=>{line(x,p,TOP,p-3,140,3,'#8f5230');line(x,p,TOP,p+4,137,3,'#b06a3c');line(x,p-1,TOP,p+3,137,1,'#d18b55');dot(x,p-3,TOP+44,7,2,'#7a4327')});
  dot(x,5,TOP-2,75,4,'#b06a3c');dot(x,5,TOP-2,75,1,'#d99a63');dot(x,5,TOP+1,75,1,'#7a4327');for(let i=0;i<19;i++){const u=i/18*2-1,y=Math.round(TOP-7+3*(1-u*u));dot(x,4+i*4,y,3,4,i%2?'#c47c48':'#a4602f');dot(x,4+i*4,y,3,1,'#e0a46c')}return outline(c)})();
const bench=(()=>{const c=mk(W,H),x=cx(c);[17,67].forEach(p=>{for(let y=TOP+2;y<120;y++)dot(x,p,y,1,1,y%3?'#e0bd84':'#a67c48')});dot(x,14,106,57,3,'#a4602f');dot(x,14,106,57,1,'#d18b55');for(let i=0;i<13;i++){dot(x,16+i*4.2,109,2,13,'#b06a3c');dot(x,16+i*4.2,109,1,13,'#d18b55')}
  dot(x,12,123,61,3,'#c47c48');dot(x,12,123,61,1,'#e0a46c');dot(x,12,126,61,1,'#7a4327');[12,70].forEach(p=>{dot(x,p,114,3,9,'#8f5230');dot(x,p-1,113,5,2,'#d18b55')});return outline(c)})();
const bulbAt=i=>{const row=i%2,n=(i>>1)+.5,t=n/15;return[Math.round(12+t*60),Math.round(TOP+3+(row?17:9)*4*t*(1-t))]};
const glow=(c,x,y,r,k,a)=>{c.fillStyle=k;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const d=Math.hypot(i,j)/r;if(d<1&&(d<.45||(i+j)%2===0)){c.globalAlpha=a*(1-d);c.fillRect(x+i,y+j,1,1)}}c.globalAlpha=1};

/* small patch of grass for the cut-out swing on Home */
const patch=(()=>{const c=mk(W,H),x=cx(c);for(let i=2;i<82;i++){const u=(i-42)/40,e=Math.sqrt(1-u*u),a=Math.round(138-3*e),b=Math.round(140+6*e);for(let y=a;y<b;y++)dot(x,i,y,1,1,y<a+2?'#a9d860':y>b-3?'#4f8a3f':'#6fae46')}return outline(c)})();
/* ---- flowers and notes ---- */
const fl=(()=>{const Z=rng(33),a=[];while(a.length<30){const u=6+Z()*132,y=141+Z()*8;if(Math.abs(u-42)<27||Math.abs(u-110)<9)continue;a.push([u|0,y|0,5+Z()*4|0,['#ff9e85','#fff1c9','#f48fb4','#c9b6ff'][a.length%4]])}return a.sort((p,q)=>p[1]-q[1])})();
const NP=[[-6,-52],[-27,-50],[22,-48],[4,-70],[-20,-73],[24,-70],[-2,-88],[36,-36]];
let fg,mp,mo=null;let S={v:0,moon:[120,20],view:'all',awake:[0,0],light:['#FFCF6B','#FF9E85'],notes:[],sky:'night',seed:true},bg,tr,noteBox=[],kb='',kt='',v=null,pop=1,t0=0,drops=[];
function notesOn(t){noteBox=[];const k=.34+.66*Math.pow(v,.7),big=v>.16;let b=0;(S.notes||[]).slice(0,8).forEach((n,i)=>{let x,y;if(big&&i<(v>.55?8:v>.35?6:3)){x=110+NP[i][0]*k;y=140+NP[i][1]*k}else if(b<2){x=b++?82:9;y=TOP+3}else return;
    x=Math.round(x-6+Math.sin(t/900+i*2)*.8);y=Math.round(y);noteBox.push([x,y,n.id]);if(n.fresh)glow(X,x+6,y+8,13,'#fff2b0',.6+.25*Math.sin(t/300));
    dot(X,x+6,y-1,1,4,'#6b4030');dot(X,x-1,y+3,15,12,INK);dot(X,x,y+4,13,10,n.fresh?'#ffffff':'#f3e6cc');dot(X,x,y+12,13,2,n.color);dot(X,x+6,y+4,1,1,'#a5533f');
    [[2,6,9],[2,8,6+(i*3)%4],[2,10,4+(i*5)%5]].forEach(([a,c,w])=>dot(X,x+a,y+c,w,1,'#9a8672'))})}
function paint(t){
  const key=[S.sky,S.stars,S.phase].join();if(key!==kb){kb=key;bg=backdrop(S);fg=ground(S);mp=moonPic(S)}
  v+=(S.v-v)*.18;if(Math.abs(S.v-v)<.004)v=S.v;pop+=((S.seed===false?0:1)-pop)*.2;
  const tk=[Math.round(v*90),S.blossoms,Math.round(pop*8)].join();if(tk!==kt){kt=tk;tr=tree(v,S.blossoms||0,pop)}
  const cut=S.view==='swing';if(cut){X.clearRect(0,0,W,H);X.drawImage(patch,0,0)}else{
  X.drawImage(bg,0,0);if(S.sky!=='clean'){const i=(t/700|0)%6;[[30,30],[70,14],[52,44],[96,34],[14,48],[84,50]].forEach(([a,b],n)=>{if(n===i){dot(X,a-1,b,3,1,'#fff');dot(X,a,b-1,1,3,'#fff')}})}
  if(!mo)mo=[...S.moon];mo=mo.map((a,i)=>Math.abs(S.moon[i]-a)<.5||still?S.moon[i]:a+(S.moon[i]-a)*.12);X.drawImage(mp,Math.round(mo[0])-16,Math.round(mo[1])-16);X.drawImage(fg,0,0);
  X.drawImage(tr,0,0);
  fl.slice(0,Math.min(30,S.flowers||0)).forEach(([a,y,h,c],n)=>{const o=Math.sin(t/800+n)>.6?1:0;line(X,a,y,a+o,y-h,1,'#2f7a40');dot(X,a-1+o,y-h-1,3,1,c);dot(X,a+o,y-h-2,1,3,c);dot(X,a+o,y-h-1,1,1,'#d9822b');dot(X,a+1,y-2,1,1,'#7fc455')})}
  X.drawImage(frame,0,0);
  const sw=Math.round(Math.sin(t/900)*1.2),up=sw?-1:0;X.drawImage(bench,sw,up);
  for(let r=0;r<2;r++)for(let i=12;i<=72;i++){const u=(i-12)/60;dot(X,i,Math.round(TOP+2+(r?17:9)*4*u*(1-u)),1,1,INK)}
  for(let i=0;i<30;i++){const[a,b]=bulbAt(i),on=(i*7)%30<(S.juz||0);if(on){glow(X,a,b+1,5,'#ffb545',S.sky==='clean'?.45:.75);dot(X,a,b,2,3,'#ffe28a');dot(X,a,b,1,2,'#fffbe6')}else{dot(X,a,b,2,3,S.sky==='clean'?'#cfc6bb':'#85748c')}}
  [0,1].forEach(i=>{const a=S.awake[i],bl=((t/160|0)+i*13)%29===0,x0=(i?41:16)+sw,y0=92+up+(((t/520|0)+i)%4===0?1:0)*0;X.drawImage(looks[i][a?(bl?'blink':'open'):'sleep'],x0,y0);
    if(a){const gx=x0+12,gy=y0+30;glow(X,gx+1,gy,10,S.light[i],.8);dot(X,gx-1,gy-2,4,4,S.light[i]);dot(X,gx,gy-3,2,6,S.light[i]);dot(X,gx,gy-1,2,2,'#fffdf0')}
    else{const p=(t/420|0)%6,z=(a,b,s)=>{const c=S.sky==='clean'?'#8478a8':'#e9e2ff';dot(X,a,b,s,1,c);for(let q=1;q<s-1;q++)dot(X,a+s-1-q,b+q,1,1,c);dot(X,a,b+s-1,s,1,c)};const zx=x0+(i?22:2);if(p>0)z(zx,y0-3,3);if(p>2)z(zx+(i?4:-5),y0-10,4)}});
  if(cut)noteBox=[];else notesOn(t);
  /* a leaf now and then */
  if(!cut&&v>.3&&drops.length<3&&Math.random()<.03)drops.push([90+Math.random()*44,70,Math.random()*9]);drops=drops.filter(d=>d[1]<146);if(!cut)drops.forEach(d=>{d[1]+=.8;const a=d[0]+Math.sin(d[1]/6+d[2])*4;dot(X,a,d[1],2,1,'#8fd05a')});
  const Z=cut?[0,50,84,98]:S.view==='us'?[6,58,72,84]:S.view==='tree'?(v<.16?[0,48,72,84]:[Math.round(74-(1-v)*6),Math.max(4,Math.round(58-46*Math.pow(v,.7)+14)),70,82]):[0,0,W,H];
  const vw=cut?84:W,vh=cut?98:H;if(view.width!==vw){view.width=vw;view.height=vh}vx.imageSmoothingEnabled=false;vx.clearRect(0,0,W,H);if(cut)vx.drawImage(full,0,50,84,98,0,0,84,98);else if(Z[2]===W)vx.drawImage(full,0,0);else vx.drawImage(full,Z[0],Z[1],Z[2],Z[3],0,0,W,H);paint.z=Z;box.dataset.view=S.view;tags.forEach((d,i)=>{const n=S.view==='us'&&S.names&&S.names[i];d.hidden=!n;if(n)d.textContent=n})}
(function loop(t){requestAnimationFrame(loop);if(v===null||t-t0<95||document.hidden||!box.isConnected)return;const b=box.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight)return;t0=t;if(still){v=S.v;pop=S.seed===false?0:1;paint(4100)}else paint(t)})(0);
view.addEventListener('click',e=>{const b=view.getBoundingClientRect(),Z=paint.z,x=Z[0]+(e.clientX-b.left)/b.width*Z[2],y=Z[1]+(e.clientY-b.top)/b.height*Z[3];
  const h=[...noteBox].reverse().find(n=>x>n[0]-3&&x<n[0]+16&&y>n[1]&&y<n[1]+18);if(h)onNote(h[2])});
/* names above the couple in the close view */
const tags=[0,1].map(i=>{const d=document.createElement('div');d.className='tag t'+i;d.hidden=true;box.append(d);return d});
/* a face for avatars: 0 him, 1 her */
const faces=[0,1].map(i=>['open','sleep'].map(m=>{const c=mk(26,26);cx(c).drawImage(looks[i][m],0,0,26,23,0,2,26,23);return c.toDataURL()}));
return{face:(i,awake)=>faces[i][awake?0:1],set(o){const pv=S.view;S={...S,...o};if(v===null){mo=[...S.moon];v=S.v;pop=S.seed===false?0:1}if(S.view!==pv)paint(performance.now())}}};
