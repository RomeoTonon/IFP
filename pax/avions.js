// Silhouettes originales et simplifiées, une par architecture. Dimensions en mètres.
// t : fuselage, s : envergure, b : hauteur de l'aile, tail T ou C, eng : hélices [x,y,z,rayon]
window.AVIONS={
 jet:{n:"Jet d'affaires",g:'Autres',kt:270,ft:26000,jet:1,s:15.9,seat:[.75,.35,2.1]},
 da40:{n:'DA40, quadriplace',g:'New CAG',kt:125,ft:3000,L:8,s:11.6,b:-.42,r:.6,tail:'T',seats:4,f:"Cet avion est conçu en Autriche. Sa cellule est en matériaux composites, comme celle d'un planeur."},
 da42:{n:'DA42, bimoteur',g:'New CAG',kt:150,ft:5000,L:8.6,s:13.4,b:-.42,r:.6,tail:'T',twin:1,seats:4,f:"Avec deux moteurs, il sert à former les futurs pilotes de ligne au vol aux instruments."},
 s200:{n:'Sonaca 200, biplace',g:'New CAG',kt:110,ft:2500,L:7,s:9.1,b:-.45,r:.56,tail:'C',seats:2,f:"Cet avion école est belge. Il a été développé par Sonaca, dont le siège se trouve à Gosselies."},
 xa:{n:'Extra 330LX, voltige',g:'New CAG',kt:165,ft:3000,L:6.9,s:8,b:-.22,r:.5,tail:'C',tw:1,seats:2,long:1,f:"Cet avion allemand est fait pour la voltige. L'école l'utilise aussi pour apprendre à sortir des positions inhabituelles."},
 pa28:{n:'PA-28 Warrior, quadriplace',g:'Brussels Aviation School',kt:105,ft:2500,L:7.3,s:10.7,b:-.5,r:.6,tail:'C',roof:1,seats:4,f:"La famille PA-28 vole depuis 1960. Des dizaines de milliers d'exemplaires sont sortis d'usine."},
 pa38:{n:'PA-38 Tomahawk, biplace',g:'Brussels Aviation School',kt:95,ft:2500,L:7,s:10.4,b:-.45,r:.56,tail:'T',seats:2,f:"Piper a consulté des instructeurs pour dessiner cet avion école, à la fin des années 1970."},
 dr40:{n:'DR400, quadriplace',g:'Brussels Aviation School',kt:115,ft:2500,L:7,s:8.7,b:-.48,r:.58,tail:'C',crank:1,seats:4,f:"Il est construit en bois et en toile, près de Dijon."},
 pa18:{n:'PA-18, aile haute',g:'Brussels Aviation School',kt:80,ft:1500,L:6.9,s:10.7,b:.68,r:.46,tail:'C',tw:1,high:1,roof:1,seats:2,f:"Pilote et passager y sont assis l'un derrière l'autre. Il se pose sur des terrains très courts."},
 sv4:{n:'Stampe SV-4, biplan',g:'Brussels Aviation School',kt:75,ft:1500,L:7,s:8.4,b:-.4,r:.48,tail:'C',tw:1,bi:1,seats:2,f:"Ce biplan belge est né à Anvers dans les années 1930. On y vole à l'air libre."}
};
window.modele=c=>{const PI=Math.PI,T=[],props=[];
 const tri=(a,b,c,k)=>{const u=b.map((v,i)=>v-a[i]),v=c.map((q,i)=>q-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;for(const p of[a,b,c])T.push(...p,n[0]/l,n[1]/l,n[2]/l,k)},quad=(a,b,c,d,k)=>{tri(a,b,c,k);tri(a,c,d,k)};
 const smooth=(a,na,b,nb,c,nc,k)=>{for(const[p,n]of[[a,na],[b,nb],[c,nc]])T.push(...p,...n,k)};
 const lathe=(ox,oy,R,k,fl=1)=>{const n=30,m=R.length,sl=[];for(let i=0;i<m-1;i++)sl.push((R[i+1][1]-R[i][1])/((R[i+1][0]-R[i][0])||1e-3));const nr=(i,a)=>{const u=i===0?sl[0]:i===m-1?sl[m-2]:(sl[i-1]+sl[i])/2,q=Math.max(-6,Math.min(6,u)),x=Math.cos(a)/fl,y=Math.sin(a),l=Math.hypot(x,y,q);return[x/l,y/l,-q/l]};
  for(let i=0;i<m-1;i++)for(let j=0;j<n;j++){const P=(r,a)=>[ox+r[1]*Math.cos(a)*fl,oy+(r[2]||0)+r[1]*Math.sin(a),r[0]],a=j/n*2*PI,b=(j+1)/n*2*PI,kk=typeof k==='function'?k((R[i][0]+R[i+1][0])/2,(a+b)/2):k,A=P(R[i],a),B=P(R[i],b),C=P(R[i+1],b),D=P(R[i+1],a);smooth(A,nr(i,a),B,nr(i,b),C,nr(i+1,b),kk);smooth(A,nr(i,a),C,nr(i+1,b),D,nr(i+1,a),kk)}};
 const dens=(R,q=3)=>{const o=[];for(let i=0;i<R.length-1;i++){const p0=R[Math.max(0,i-1)],p1=R[i],p2=R[i+1],p3=R[Math.min(R.length-1,i+2)];for(let s=0;s<q;s++){const t=s/q,h=c=>{const a=p0[c]||0,b=p1[c]||0,d=p2[c]||0,e=p3[c]||0;return b+.5*t*(d-a+t*(2*a-5*b+4*d-e+t*(3*(b-d)+e-a)))};o.push([p1[0]+(p2[0]-p1[0])*t,Math.max(.01,h(1)),h(2)])}}o.push(R.at(-1));return o};
 /* aile : profil bombé, volets, ailerons, trappes */
 const YT=t=>10*(.2969*Math.sqrt(t)-.126*t-.3516*t*t+.2843*t**3-.1036*t**4),TS=[0,.006,.025,.07,.15,.28,.42,.58,.74,.88,1];
 const aero=(p,th,k,o={})=>{const[a,b,c,d]=p,mx=(q,w,t)=>q.map((v,i)=>v+(w[i]-v)*t),hh=u=>th*(a[3]+(b[3]-a[3])*u),pt=(u,t,f,e=0)=>{const l=mx(a,b,u),r=mx(d,c,u),q=mx(l,r,t);return[q[0],q[1]+f*(hh(u)*(f>0?1.3:.7)*YT(t)+e),q[2]]};
  const nr=(u,t,f)=>{const e=.004,t0=Math.max(.001,t-e),t1=Math.min(1,t+e),A=pt(u,t0,f),B=pt(u,t1,f),C=pt(Math.max(0,u-.05),t,f),D=pt(Math.min(1,u+.05),t,f),x=B.map((v,i)=>v-A[i]),y=D.map((v,i)=>v-C[i]);let n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];const l=Math.hypot(...n)||1,g=(n[1]*f<0?-1:1)/l;return n.map(v=>v*g)};
  for(const f of[1,-1])for(let i=0;i<TS.length-1;i++){const s=TS[i],t=TS[i+1],P=[pt(0,s,f),pt(1,s,f),pt(1,t,f),pt(0,t,f)],n=[nr(0,s,f),nr(1,s,f),nr(1,t,f),nr(0,t,f)];smooth(P[0],n[0],P[1],n[1],P[2],n[2],k);smooth(P[0],n[0],P[2],n[2],P[3],n[3],k)}
  for(const u of o.cap?[1]:[])for(let i=0;i<TS.length-1;i++)quad(pt(u,TS[i],1),pt(u,TS[i+1],1),pt(u,TS[i+1],-1),pt(u,TS[i],-1),k);
  const patch=(u0,u1,t0,t1,kk,fs=[1,-1])=>{for(const f of fs){const m=Math.max(1,Math.ceil((t1-t0)/.09));for(let i=0;i<m;i++){const s=t0+(t1-t0)*i/m,t=t0+(t1-t0)*(i+1)/m,P=[pt(u0,s,f,.004),pt(u1,s,f,.004),pt(u1,t,f,.004),pt(u0,t,f,.004)],n=nr((u0+u1)/2,(s+t)/2,f);smooth(P[0],n,P[1],n,P[2],n,kk);smooth(P[0],n,P[2],n,P[3],n,kk)}}},w=Math.hypot(b[0]-a[0],b[1]-a[1]),lu=.012/w;
  if(o.hinge)patch(o.hinge[0],o.hinge[1],.742,.754,5);for(const u of o.cut||[])patch(u-lu,u+lu,.742,1,5);for(const u of o.rib||[])patch(u-lu*.5,u+lu*.5,.05,.74,6);if(o.spar)patch(o.spar[0],o.spar[1],.268,.274,6);
  if(o.walk)patch(o.walk[0],o.walk[1],.3,.72,5,[1]);
  if(o.cap2){const[u,t]=o.cap2,q=pt(u,t,1,.007),n=nr(u,t,1);for(const[r,kk,e]of[[.075,6,0],[.055,0,.002]])for(let j=0;j<14;j++){const x=j/14*2*PI,y=(j+1)/14*2*PI,V=z=>[q[0]+r*Math.cos(z),q[1]+e-(r*Math.cos(z)*n[0]+r*Math.sin(z)*n[2])/n[1],q[2]+r*Math.sin(z)];smooth([q[0],q[1]+e,q[2]],n,V(x),n,V(y),n,kk)}}};
 const slab=(p,th,k)=>{const a=p.map(q=>[q[0],q[1]+th*q[3],q[2]]),b=p.map(q=>[q[0],q[1]-th*q[3],q[2]]);quad(...a,k);quad(...[...b].reverse(),k);for(let i=0;i<4;i++){const j=(i+1)%4;quad(a[i],a[j],b[j],b[i],k)}};
 const bar=(a,b,w,d,k)=>{for(const[x,z]of[[w,0],[0,d]])quad([a[0]-x,a[1],a[2]-z],[a[0]+x,a[1],a[2]+z],[b[0]+x,b[1],b[2]+z],[b[0]-x,b[1],b[2]-z],k)};
 const fin=(p,w,k)=>{const a=p.map(q=>[w,q[0],q[1]]),b=p.map(q=>[-w,q[0],q[1]]);quad(...a,k);quad(...[...b].reverse(),k);for(let i=0;i<4;i++){const j=(i+1)%4;quad(a[i],b[i],b[j],a[j],k)}};
 let wing,tip;
 if(c.jet){for(const s of[-1,1]){aero([[s*.6,-.45,-1.6,1],[s*7.6,.05,-.35,.4],[s*7.6,.05,.55,.4],[s*.6,-.45,1.2,1]],.13,0,{hinge:[.08,.97],cut:[.08,.4,.62,.97],rib:[.2,.4,.62,.82],spar:[.06,1]});slab([[s*7.6,.05,-.35,1],[s*7.95,.95,.5,.5],[s*7.95,.95,1,.5],[s*7.6,.05,.55,1]],.05,1)}wing=T.length/7;tip=[7.95,.9,.6];
  lathe(0,0,dens([[-6.6,.02,-.2],[-6.2,.3,-.17],[-5.4,.58,-.08],[-4.2,.8,0],[-2.5,.88,0],[2.6,.88,0],[4.6,.62,.18],[6.6,.22,.45],[7.1,.02,.5]]),(z,a)=>z>=-5.5&&z<-4.1&&a>.35&&a<PI-.35?2:Math.sin(a)<-.35?1:0);
  for(const s of[-1,1]){lathe(s*1.45,.42,[[2,.3],[1.95,.42],[2.6,.46],[3.6,.4],[4.4,.2]],0);lathe(s*1.45,.42,[[2.05,0],[2.06,.32]],2);slab([[s*.6,.38,2.5,1],[s*1.2,.4,2.5,1],[s*1.2,.4,3.6,1],[s*.6,.38,3.6,1]],.07,0);slab([[0,2.75,6.2,1],[s*2.6,2.8,6.9,.5],[s*2.6,2.8,7.4,.5],[0,2.75,7.3,1]],.06,1);for(let i=0;i<6;i++){const z=-2.9+i*.8;quad([s*.87,.12,z],[s*.87,.12,z+.4],[s*.8,.45,z+.4],[s*.8,.45,z],2)}}
  fin([[.5,4.4],[2.8,6.2],[2.8,7.3],[.5,6.5]],.06,1);
 }else{const L=c.L,r=c.r,h=c.s/2,z0=-L*.40,ch=c.s<9?1.5:1.35,wz=-L*.06;
  const pair=(y,k)=>{for(const s of[-1,1]){const di=c.bi?.15:c.high?.12:c.crank?0:h*.085,m=c.crank?h*.62:h*.6,ym=y+di*.6,yt=c.crank?y+.75:y+di,tc=c.crank?ch*.55:ch*.72;
    aero([[0,y,wz-ch*.42,1],[s*m,ym,wz-ch*.38,.8],[s*m,ym,wz+ch*(c.crank?.58:.46),.8],[0,y,wz+ch*.58,1]],.085,0,{hinge:[r/m+.05,.97],cut:[r/m+.05,.97],rib:[.42,.7,1-.004],spar:[r/m,1],cap2:c.bi?0:[.6,.17],walk:c.high||c.bi||c.long?0:[r/m*.9,r/m*.9+.34/m]});aero([[s*m,ym,wz-ch*.38,.8],[s*(h-.25),yt,wz-tc*.35,.45],[s*(h-.25),yt,wz+tc*.6,.45],[s*m,ym,wz+ch*(c.crank?.58:.46),.8]],.085,0,{hinge:[.03,.95],cut:[.03,.95],rib:[.5],spar:[0,1]});aero([[s*(h-.25),yt,wz-tc*.35,.45],[s*h,yt+.03,wz-tc*.15,.3],[s*h,yt+.03,wz+tc*.5,.3],[s*(h-.25),yt,wz+tc*.6,.45]],.085,1,{cap:1});tip=[h,yt+.03,wz+.1]}};
  pair(c.b);if(c.bi){pair(1.12);for(const s of[-1,1]){for(const z of[-.35,.45]){bar([s*h*.68,c.b+.1,wz+z],[s*h*.68,1.24,wz+z],.03,.05,1);bar([s*.3,.35,wz+z],[s*.45,1.14,wz+z],.03,.04,1)}}}
  if(c.high)for(const s of[-1,1])for(const z of[-.35,.3])bar([s*r*.8,-r*.75,wz+.05],[s*h*.5,c.b+.04,wz+z],.025,.05,1);
  if(c.twin)for(const s of[-1,1]){const x=s*1.72,y=c.b+.16;lathe(x,y,[[-2.35,.03],[-2.2,.17],[-2.1,.3],[-1.5,.36],[0,.33],[.9,.05]],(z,a)=>Math.sin(a)<-.3?1:0);props.push([x,y,-2.27,.95])}
  wing=T.length/7;
  lathe(0,0,dens([[z0-.02,.02,0],[z0+.12,c.twin?r*.3:r*.36,0],[z0+.35,r*.72,0],[z0+1,r*.94,0],[-L*.1,r,0],[L*.1,r*.98,0],[L*.3,r*.55,r*.12],[L*.52,r*.2,r*.25],[L*.57,.02,r*.28]]),(z,a)=>Math.sin(a)<-.3?1:0,.92);
  if(!c.twin)props.push([0,0,z0-.03,c.s<9?.93:.98]);
  if(c.bi)for(const z of[-.05,1.05])lathe(0,r*.72,[[z-.42,.02],[z-.3,.24],[z-.12,.3],[z-.1,.02]],2);
  else{const y=r*.45,e=c.long?1.35:1,W=(z,a)=>c.roof&&(Math.sin(a)>.8||Math.abs((z*1.7)%1)<.12)?0:2;lathe(0,y,dens([[-L*.22,.02],[-L*.15,r*.55],[-L*.05,r*.86],[L*.06*e,r*.86],[L*.16*e,r*.5],[L*.25*e,.03]],4),W,.95)}
  const zt=L*.42,ze=L*.58,ft=c.tail==='T'?1.55:1.35;fin([[r*.2,zt-.5],[ft,ze-.35],[ft,ze+.25],[r*.3,ze]],.045,1);
  const ys=c.tail==='T'?ft:r*.28,zs=c.tail==='T'?ze-.35:zt-.05,ht=c.s*.15;for(const s of[-1,1])aero([[0,ys,zs,1],[s*ht,ys+.03,zs+.15,.6],[s*ht,ys+.03,zs+.62,.6],[0,ys,zs+.78,1]],.045,0,{cap:1,hinge:[.1,.97]});
  const wh=(x,y,z,q)=>{const n=12;for(const s of[-1,1])for(let j=0;j<n;j++){const a=j/n*2*PI,b=(j+1)/n*2*PI;tri([x+s*.06,y,z],[x+s*.06,y+q*Math.sin(a),z+q*Math.cos(a)],[x+s*.06,y+q*Math.sin(b),z+q*Math.cos(b)],2);if(s>0)quad([x-.06,y+q*Math.sin(a),z+q*Math.cos(a)],[x+.06,y+q*Math.sin(a),z+q*Math.cos(a)],[x+.06,y+q*Math.sin(b),z+q*Math.cos(b)],[x-.06,y+q*Math.sin(b),z+q*Math.cos(b)],2)}};
  const yw=-1.18,zm=c.tw?-L*.18:.28;for(const s of[-1,1]){bar([s*r*.5,-r*.6,zm],[s*1.25,yw+.1,zm],.03,.05,0);wh(s*1.28,yw,zm,.2)}if(c.tw)wh(0,-.12,L*.52,.1);else{bar([0,-r*.7,-L*.28],[0,yw+.1,-L*.29],.03,.05,0);wh(0,yw,-L*.29,.17)}}
 const n=T.length/7,D=24;for(let j=0;j<D;j++){const a=j/D*2*PI,b=(j+1)/D*2*PI;tri([0,0,0],[Math.cos(a),Math.sin(a),0],[Math.cos(b),Math.sin(b),0],3)}const blades=T.length/7;
 for(const s of[-1,1])quad([s*.03,0,-.01],[s*.09,.03,-.03],[s*.98,.05,-.01],[s*.98,-.04,.01],4);lathe(0,0,[[-.24,.01],[-.14,.09],[.02,.15]],1);
 return{v:new Float32Array(T),n,wing,tip,props,p0:n,pd:D*3,b0:blades,bn:T.length/7-blades}};
