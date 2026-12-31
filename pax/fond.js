// Fond de carte embarqué : occupation du sol en tuiles, routes, rail et eau en vecteurs. Style propre à In flight PAX.
window.Fond=(()=>{
const RV=window.RV,PI=Math.PI,Z20=1<<20,M0=40075016*Math.cos(50.5*PI/180);
const X=l=>l/360+.5,Y=l=>.5-Math.log(Math.tan(PI/4+l*PI/360))/(2*PI);
/* décodage */
const bin=atob(RV.b);let p=0,lx=0,ly=0;const vi=()=>{let r=0,m=1,b;do{b=bin.charCodeAt(p++);r+=(b&127)*m;m*=128}while(b&128);return r%2?-(r+1)/2:r/2};
const C=[],G=2048,cell=new Map(),big=[];for(let c=0;c<9;c++){const n=vi(),o=[];for(let i=0;i<n;i++){const k=vi(),a=new Float32Array(k*2);let x0=9,x1=-9,y0=9,y1=-9;for(let j=0;j<k;j++){lx+=vi();ly+=vi();const x=X(lx/RV.q),y=Y(ly/RV.q);a[2*j]=x;a[2*j+1]=y;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  const f={a,x0,x1,y0,y1,c,s:0};o.push(f);const i0=x0*G|0,i1=x1*G|0,j0=y0*G|0,j1=y1*G|0;if((i1-i0+1)*(j1-j0+1)>64)big.push(f);else for(let u=i0;u<=i1;u++)for(let v=j0;v<=j1;v++){const q=u*4096+v;(cell.get(q)||cell.set(q,[]).get(q)).push(f)}}C.push(o)}
let stamp=0;const find=t=>{const x1=t.x+t.w/t.s,y1=t.y+t.h/t.s,o=[[],[],[],[],[],[],[],[],[]];stamp++;const add=f=>{if(f.s===stamp||f.x1<t.x||f.x0>x1||f.y1<t.y||f.y0>y1)return;f.s=stamp;o[f.c].push(f)};big.forEach(add);
  const i0=t.x*G|0,i1=x1*G|0,j0=t.y*G|0,j1=y1*G|0;if((i1-i0+1)*(j1-j0+1)>cell.size){for(const l of cell.values())l.forEach(add)}else for(let u=i0;u<=i1;u++)for(let v=j0;v<=j1;v++){const l=cell.get(u*4096+v);if(l)l.forEach(add)}return o};
const path=(g,L,t)=>{g.beginPath();for(const f of L){const a=f.a,n=a.length;let px=1e9,py=1e9;for(let i=0;i<n;i+=2){const x=(a[i]-t.x)*t.s,y=(a[i+1]-t.y)*t.s;if(i&&i<n-2&&Math.abs(x-px)+Math.abs(y-py)<1.2)continue;i?g.lineTo(x,y):g.moveTo(x,y);px=x;py=y}}};
const stroke=(g,c,w,d)=>{g.strokeStyle=c;g.lineWidth=w;if(d)g.setLineDash(d);g.stroke();if(d)g.setLineDash([])};
/* occupation du sol */
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),lut=(o,a0=255)=>{const l=new Uint32Array(16);for(const k in o){const[r,g,b]=typeof o[k]==='string'?hex(o[k]):o[k];l[k]=(255<<24|b<<16|g<<8|r)>>>0}return l};
const P={l:lut({1:'#eff1e4',2:'#f5f0dc',3:'#f1ecd3',4:'#eeecd0',5:'#f7f3e3',6:'#e0ebcc',7:'#d9e7c3',8:'#e5eed4',9:'#d3e0b4',10:'#e2dad3',11:'#e6d3cb',12:'#d8d5df',13:'#8fd0e2',14:'#ddd3bf',15:'#bcd6a4'}),
 d:lut({1:'#1d4a4c',2:'#2a5450',3:'#27504d',4:'#2c564f',5:'#264d4b',6:'#215348',7:'#1f4f44',8:'#24584c',9:'#1c4a3c',10:'#3f6268',11:'#4a6467',12:'#47606f',13:'#0f3947',14:'#4a5b55',15:'#174236'}),
 a:lut({2:[158,146,92],3:[126,136,72],4:[178,163,108],5:[106,122,62],6:[96,124,60],7:[112,138,70],8:[84,111,53],9:[86,106,54],10:[146,134,122],11:[166,160,154],12:[170,170,174],13:[40,76,100],14:[178,166,144],15:[52,80,42]})};
const cls=new Map(),col=new Map(),has=new Set(RV.tiles),wait=new Map();let dirty=()=>{};
const lru=(m,k,v,n)=>{m.delete(k);m.set(k,v);while(m.size>n)m.delete(m.keys().next().value);return v};
const load=k=>{if(cls.has(k)||wait.has(k))return wait.get(k);const q=new Promise(r=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);const d=g.getImageData(0,0,c.width,c.height).data,u=new Uint8Array(c.width*c.height);for(let j=0;j<u.length;j++)u[j]=(d[j*4]+8)>>4;lru(cls,k,{u,w:c.width,h:c.height},30);wait.delete(k);dirty(k);r(true)};i.onerror=()=>{wait.delete(k);cls.set(k,null);r(false)};i.src=`carte/${k}.webp`});wait.set(k,q);return q};
const land=(k,t)=>{const id=t+k;let c=col.get(id);if(c){lru(col,id,c,16);return c}const s=cls.get(k);if(s===undefined){load(k);return null}if(!s)return false;c=document.createElement('canvas');c.width=s.w;c.height=s.h;const g=c.getContext('2d'),im=g.createImageData(s.w,s.h),o=new Uint32Array(im.data.buffer),l=P[t];for(let i=0;i<o.length;i++)o[i]=l[s.u[i]];g.putImageData(im,0,0);return lru(col,id,c,16)};
const covers=t=>{const o=[],n=1024;for(let i=Math.floor(t.x*n);i<=(t.x+t.w/t.s)*n;i++)for(let j=Math.floor(t.y*n);j<=(t.y+t.h/t.s)*n;j++)if(has.has(i+'_'+j))o.push([i,j,i+'_'+j]);return o};
const ground=(g,t,th,mpp)=>{const miss=[];g.imageSmoothingEnabled=true;const over=()=>{const c=land('be',th);if(c)g.drawImage(c,(RV.tx0/1024-t.x)*t.s,(RV.ty0/1024-t.y)*t.s,c.width*6/Z20*t.s,c.height*6/Z20*t.s);else if(c===null)miss.push('be')};
  if(mpp>75){over();return miss}const L=covers(t);if(L.some(q=>!cls.get(q[2])))over();for(const[i,j,k]of L){const c=land(k,th);if(c){const a=Math.floor((i/1024-t.x)*t.s),b=Math.floor((j/1024-t.y)*t.s),e=Math.ceil(((i+1)/1024-t.x)*t.s),f=Math.ceil(((j+1)/1024-t.y)*t.s);g.drawImage(c,a,b,e-a,f-b)}else if(c===null)miss.push(k)}return miss};
/* styles */
const ST={l:{mw:'#f3b562',mc:'#c4883a',pr:'#fae9b5',pc:'#cdb67c',se:'#ffffff',sc:'#bdb9aa',te:'#ffffff',tc:'#cfcbbd',un:'#fdfdf9',ra:'#7f8790',ri:'#7cc4db',rw:'#3d4850',rg:'#86b36a',ro:'#ffffff'},
 d:{mw:'#d99a45',mc:'#0c2a33',pr:'#a99a5e',pc:'#0c2a33',se:'#6f9195',sc:'#163f47',te:'#527a80',tc:'#163f47',un:'#3f6a70',ra:'#8aa5ab',ri:'#0f3947',rw:'#dfeaec',rg:'#5d8f5a',ro:'#0c2a33'}};
const wd=(m,a)=>m>700?a[0]:m>260?a[1]:m>110?a[2]:m>42?a[3]:m>16?a[4]:a[5];
const runways=(g,t,mpp,k,s)=>{const x1=t.x+t.w/t.s,y1=t.y+t.h/t.s;g.lineCap='butt';for(const r of RV.rw){const a=r.m||(r.m=[X(r[1]),Y(r[2]),X(r[3]),Y(r[4])]);if(Math.max(a[0],a[2])<t.x||Math.min(a[0],a[2])>x1||Math.max(a[1],a[3])<t.y||Math.min(a[1],a[3])>y1)continue;const w=Math.max(3.2*k,Math.min(60,r[5])/mpp);g.beginPath();g.moveTo((a[0]-t.x)*t.s,(a[1]-t.y)*t.s);g.lineTo((a[2]-t.x)*t.s,(a[3]-t.y)*t.s);if(s.ro)stroke(g,s.ro,w+2*k);stroke(g,r[6]?s.rw:s.rg,w);if(r[6]&&w>5*k)stroke(g,s.ro||'#ddd',Math.max(1,w*.09),[w*1.1,w*.9])}g.lineCap='round'};
const net=(g,t,th,mpp,k)=>{const s=ST[th],m=mpp*k,F=find(t),q=(c,a,cc,cw)=>{const w=wd(m,a)*k;if(!w||!F[c].length)return;path(g,F[c],t);if(cw&&m<(c===0?700:260))stroke(g,cw,w+1.6*k);stroke(g,cc,w)};g.lineCap=g.lineJoin='round';
  if(m<75)q(7,[0,0,0,.8,1.2,2],s.ri);if(m<1300)q(6,[1,1.5,2,2.8,4,7],s.ri);
  q(8,[0,0,0,.9,2,4],s.un,s.tc);q(3,[0,0,.8,1.7,3.2,5.5],s.te,s.tc);q(4,[0,0,0,1.6,2.8,5],s.pr,s.pc);q(2,[0,.8,1.5,2.5,4.4,7],s.se,s.sc);
  if(m<520){const w=wd(m,[0,.8,1.1,1.6,2.2,3])*k;path(g,F[5],t);stroke(g,s.ra,w);if(m<110)stroke(g,s.ro,w*.6,[4*k,4*k])}
  q(1,[.6,1,1.9,3.2,5.2,9],s.pr,s.pc);q(0,[1.2,1.9,3,4.7,7.2,13],s.mw,s.mc);if(m<150)runways(g,t,mpp,k,s)};
/* tuiles rendues */
const cache=new Map();let base=()=>{},edge=()=>{};dirty=k=>{for(const v of cache.values())if(v.miss.includes(k))v.old=1};
const make=(th,z,x,y,k)=>{const n=2**z,c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),t={x:x/n,y:y/n,s:512*n,w:512,h:512},mpp=M0/t.s;base(g,t,th);let miss=[];if(mpp<2500)miss=ground(g,t,th,mpp);if(mpp<1600)net(g,t,th,mpp,k);edge(g,t,th);return{c,miss,old:0}};
const get=(th,z,x,y,k)=>{const id=`${th}${k}|${z}|${x}|${y}`,v=cache.get(id);if(v){cache.delete(id);cache.set(id,v)}return v};
const put=(th,z,x,y,k)=>lru(cache,`${th}${k}|${z}|${x}|${y}`,make(th,z,x,y,k),70);
const draw=(g,t,th,dpr)=>{const k=dpr>1.5?2:1,z=Math.max(0,Math.min(15,Math.round(Math.log2(t.s*dpr/512)))),n=2**z,sz=t.s/n,t0=performance.now();let made=0;const cx=(t.x+t.w/2/t.s)*n,cy=(t.y+t.h/2/t.s)*n,L=[];
  for(let i=Math.floor(t.x*n);i<=(t.x+t.w/t.s)*n;i++)for(let j=Math.max(0,Math.floor(t.y*n));j<=Math.min(n-1,(t.y+t.h/t.s)*n);j++)L.push([i,j,Math.hypot(i+.5-cx,j+.5-cy)]);L.sort((a,b)=>a[2]-b[2]);
  const R=v=>Math.round(v*dpr)/dpr;for(const[i,j]of L){const w=((i%n)+n)%n,x=R((i/n-t.x)*t.s),y=R((j/n-t.y)*t.s),x2=R(((i+1)/n-t.x)*t.s),y2=R(((j+1)/n-t.y)*t.s);let v=get(th,z,w,j,k);if((!v||v.old)&&(made===0||performance.now()-t0<9)){v=put(th,z,w,j,k);made++}
    if(v){g.drawImage(v.c,x,y,x2-x,y2-y);continue}let ok=0;for(let a=1;a<=5&&z-a>=0;a++){const m=2**a;let u=get(th,z-a,w>>a,j>>a,k);if(!u&&a===3&&made<3){u=put(th,z-a,w>>a,j>>a,k);made++}if(u){const f=512/m;g.drawImage(u.c,(w%m)*f,(j%m)*f,f,f,x,y,x2-x,y2-y);ok=1;break}}if(!ok){g.fillStyle=th==='d'?'#23545c':'#f4f6ee';g.fillRect(x,y,x2-x,y2-y)}}};
/* sol vu du ciel, pour la 3D */
const airNet=(g,t,mpp)=>{const F=find(t),q=(c,m,w,cc)=>{if(!F[c].length)return;path(g,F[c],t);stroke(g,cc,Math.max(m,w/mpp))};g.lineCap=g.lineJoin='round';if(mpp<30)q(7,.7,8,'#3a5d62');if(mpp<400)q(6,1.3,34,'#28506a');if(mpp<32)q(8,.8,7,'#a19c88');if(mpp<60)q(3,.9,10,'#aaa591');if(mpp<140)q(2,.9,14,'#b3ae9c');if(mpp<90)q(5,.8,11,'#6f695f');q(1,mpp<140?1.2:.7,20,'#bdb8a8');q(0,mpp<140?2.2:1.2,38,'#c9c5b8');if(mpp<60)runways(g,t,mpp,.8,{rw:'#4a4f55',rg:'#8fb46a'})};
const aerial=function*(X0,Y0,span,w){const c=document.createElement('canvas');c.width=c.height=w;const g=c.getContext('2d'),t={x:X0-span/2,y:Y0-span/2,s:w/span,w,h:w},mpp=M0/t.s;if(mpp<=75)for(const q of covers(t))load(q[2]);else load('be');const t0=performance.now();while([...(mpp<=75?covers(t).map(q=>q[2]):['be'])].some(k=>wait.has(k))&&performance.now()-t0<6000)yield;
  if(mpp<=75)for(const[i,j,k]of covers(t)){const q=land(k,'a');if(q)g.drawImage(q,(i/1024-t.x)*t.s,(j/1024-t.y)*t.s,t.s/1024,t.s/1024);yield}else ground(g,t,'a',mpp);yield;airNet(g,t,mpp);return{c,X:X0,Y:Y0,span}};
return{draw,aerial,sh:RV.sh,rw:RV.rw,be:RV.be.map(r=>{const o=new Float64Array(r.length);for(let i=0;i<r.length;i+=2){o[i]=X(r[i]);o[i+1]=Y(r[i+1])}return o}),files:['be',...RV.tiles].map(k=>`carte/${k}.webp`),hook:(b,e)=>{base=b;edge=e},mpp:s=>M0/s,busy:()=>wait.size};
})();
