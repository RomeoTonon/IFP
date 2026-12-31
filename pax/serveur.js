// In flight PAX : relais de bord, sans dépendance ni internet.
// node serveur.js EBAW LFMD      puis, sur le Wi-Fi de l'avion : http://<adresse affichée>:8080
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),dgram=require('dgram');
const route=process.argv.slice(2).join(' ').toUpperCase(),PORT=+process.env.PORT||8080,clients=new Set();
const F={'/':'index.html','/index.html':'index.html','/data.js':'data.js','/facts.js':'facts.js','/pois.js':'pois.js','/avions.js':'avions.js','/qr.js':'qr.js','/fond.js':'fond.js','/sol.js':'sol.js','/sol0.js':'sol0.js','/pilote.js':'pilote.js','/guide.js':'guide.js','/navlog.js':'navlog.js','/routes.js':'routes.js','/briefing.js':'briefing.js','/app.js':'app.js','/outfit.woff2':'outfit.woff2','/icone-192.png':'icone-192.png'};
http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/stream'){r.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache'});r.write('retry: 2000\n\n');if(route)r.write(`data: ${JSON.stringify({route})}\n\n`);clients.add(r);q.on('close',()=>clients.delete(r));return}
  if(/^\/(carte|sol)\/[0-9A-Za-z_]+\.webp$/.test(u)){const f=path.join(__dirname,u.slice(1));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':'image/webp','Cache-Control':'max-age=86400'});return fs.createReadStream(f).pipe(r)}
  if(!F[u]){r.writeHead(404);return r.end()}
  r.writeHead(200,{'Content-Type':u.endsWith('.js')?'text/javascript; charset=utf-8':u.endsWith('.woff2')?'font/woff2':u.endsWith('.png')?'image/png':'text/html; charset=utf-8'});fs.createReadStream(path.join(__dirname,F[u])).pipe(r)}).listen(PORT,()=>{for(const l of Object.values(os.networkInterfaces()).flat())if(l.family==='IPv4'&&!l.internal)console.log(`Passagers : http://${l.address}:${PORT}`)});
let st={},lastAlt=null;
const send=()=>{const d=`data: ${JSON.stringify(st)}\n\n`;for(const c of clients)c.write(d)};
const ok=(lat,lon)=>isFinite(lat)&&isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180&&(lat||lon);
const pos=(lat,lon,alt,trk,gs,vs)=>{if(!ok(lat,lon))return;const n=Date.now();if(vs==null&&lastAlt&&n-lastAlt.t<5000&&n>lastAlt.t)vs=.8*(st.vs||0)+.2*(alt-lastAlt.a)/(n-lastAlt.t)*6e4;lastAlt={a:alt,t:n};st={...st,lat,lon,alt,trk,gs,vs:vs||0};send()};
const text=s=>{const p=s.trim().split(',');
  if(s.startsWith('XGPS')&&p.length>=6){const v=p.slice(1,6).map(Number);if(v.every(isFinite))pos(v[1],v[0],v[2]*3.28084,v[3],v[4]*1.94384)}
  else if(s.startsWith('XATT')&&p.length>=4){const v=p.slice(1,4).map(Number);if(v.every(isFinite)){st.pitch=v[1];st.roll=v[2]}}};
const T=Array.from({length:256},(_,i)=>{let c=i<<8;for(let b=0;b<8;b++)c=(c<<1)^(c&0x8000?0x1021:0);return c&0xffff});
const gdl=b=>{let i=0;while(i<b.length){const a=b.indexOf(0x7e,i);if(a<0)return;const z=b.indexOf(0x7e,a+1);if(z<0)return;i=z;if(z===a+1)continue;
  const m=[];for(let k=a+1;k<z;k++)m.push(b[k]===0x7d?b[++k]^0x20:b[k]);if(m.length<3)continue;let c=0;for(let k=0;k<m.length-2;k++)c=(T[c>>8]^(c<<8)^m[k])&0xffff;if(c!==(m.at(-2)|m.at(-1)<<8))continue;
  if(m[0]===10&&m.length>=30){const s24=k=>((m[k]<<16|m[k+1]<<8|m[k+2])<<8>>8)*180/2**23,alt=m[11]<<4|m[12]>>4,gs=m[14]<<4|m[15]>>4;let vs=(m[15]&15)<<8|m[16];vs=vs===0x800?null:(vs>2047?vs-4096:vs)*64;if(alt!==0xfff&&gs!==0xfff)pos(s24(5),s24(8),alt*25-1000,m[17]*360/256,gs,vs)}}};
const got=b=>b[0]===0x7e?gdl(b):text(b.toString('latin1'));
for(const p of[49002,4000]){const s=dgram.createSocket({type:'udp4',reuseAddr:true});s.on('message',got);s.on('error',e=>console.error(`Port ${p} :`,e.message));s.bind(p,()=>{if(p===4000){s.setBroadcast(true);setInterval(()=>s.send('{"App":"InFlightPax","GDL90":{"port":4000}}',63093,'255.255.255.255',()=>{}),5000)}})}
console.log('Écoute UDP 49002 (XGPS/XATT) et 4000 (GDL90).',route?`Trajet : ${route}`:'Aucun trajet : node serveur.js EBAW LFMD');
