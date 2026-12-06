'use strict';
// Serviciu feedback privat pentru review gate. Node 20+, zero dependinte.
// Config prin variabile de mediu (setate in unit-ul systemd):
//   FB_PORT       portul local (unic per client, ex 8795, 8796, ...)
//   FB_DATA       fisierul .jsonl unde se salveaza feedbackul
//   FB_USER       user dashboard
//   FB_PASS       parola dashboard
//   FB_NAME       numele afisat (ex "Dr. Ahmad Jbara")
//   FB_LOGO       data URI base64 al logo-ului (optional)
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=+(process.env.FB_PORT||8795);
const FILE=process.env.FB_DATA||'/opt/review-feedback/data/feedback.jsonl';
const USER=process.env.FB_USER||'admin';
const PASS=process.env.FB_PASS||'schimba-ma';
const NAME=process.env.FB_NAME||'Cabinet';
const LOGO=process.env.FB_LOGO||'';
const SECRET=process.env.FB_SECRET||crypto.randomBytes(16).toString('hex');
const TOKEN=crypto.createHash('sha256').update(USER+':'+PASS+':'+SECRET).digest('hex');
fs.mkdirSync(path.dirname(FILE),{recursive:true});

function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function send(res,code,body,h){res.writeHead(code,Object.assign({'Access-Control-Allow-Origin':'*'},h||{}));res.end(body);}
function cookies(req){const o={};(req.headers.cookie||'').split(';').forEach(p=>{const i=p.indexOf('=');if(i>0)o[p.slice(0,i).trim()]=decodeURIComponent(p.slice(i+1).trim());});return o;}
function authed(req){return cookies(req).fbsess===TOKEN;}

const CSS='*{box-sizing:border-box;margin:0;padding:0}body{font-family:"Poppins",-apple-system,Segoe UI,sans-serif;background:#0f0c0f;color:#fff;min-height:100vh}body::before{content:"";position:fixed;inset:0;z-index:0;pointer-events:none;background:radial-gradient(60% 45% at 50% -5%,rgba(229,189,99,.14),transparent 60%),radial-gradient(50% 40% at 10% 110%,rgba(63,47,68,.5),transparent 60%),linear-gradient(180deg,#120e12,#0a080a)}.wrap{position:relative;z-index:1}';
const FONT='<link href="https://fonts.googleapis.com/css2?family=Lora:wght@600&family=Poppins:wght@300;400;500;600&display=swap" rel="stylesheet">';

function loginPage(err){return `<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${LOGO?`<link rel="icon" href="${LOGO}">`:''}<title>Login · ${esc(NAME)}</title>${FONT}<style>${CSS}.wrap{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px}.card{width:100%;max-width:380px;background:linear-gradient(180deg,rgba(28,22,28,.92),rgba(16,12,16,.96));border:1px solid rgba(229,189,99,.22);border-radius:22px;padding:34px 28px;text-align:center;box-shadow:0 30px 80px -30px rgba(0,0,0,.9)}img.logo{height:40px;margin:0 auto 8px;display:block}h1{font-family:"Lora",serif;font-size:22px;color:#E5BD63;margin:6px 0 2px}p.sub{color:#8f8592;font-size:12.5px;margin-bottom:22px;font-weight:300}label{display:block;text-align:left;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#8f8592;margin:14px 0 6px}input{width:100%;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:13px 14px;color:#fff;font-size:15px;font-family:inherit;outline:none}input:focus{border-color:#E5BD63}button{width:100%;border:none;border-radius:12px;padding:14px;margin-top:22px;cursor:pointer;font-family:inherit;font-size:15px;font-weight:600;color:#1a1206;background:linear-gradient(135deg,#FCB321,#E5BD63)}.err{background:rgba(249,49,59,.12);border:1px solid rgba(249,49,59,.4);color:#ff9ba0;font-size:13px;border-radius:10px;padding:10px;margin-bottom:6px}</style></head><body><div class="wrap"><form class="card" method="POST" action="/fb/login">${LOGO?`<img class="logo" src="${LOGO}" alt="">`:''}<h1>Feedback privat</h1><p class="sub">${esc(NAME)} · zonă protejată</p>${err?`<div class="err">${esc(err)}</div>`:''}<label>Utilizator</label><input name="user" autocomplete="username" autofocus><label>Parolă</label><input name="pass" type="password" autocomplete="current-password"><button type="submit">Intră</button></form></div></body></html>`;}

function dashboard(rows){const trs=rows.map(r=>`<tr><td>${esc(new Date(r.ts).toLocaleString('ro-RO'))}</td><td class="rt">${esc(r.rating)}★</td><td>${esc(r.mesaj)}</td><td>${esc(r.contact)}</td></tr>`).join('');
  return `<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${LOGO?`<link rel="icon" href="${LOGO}">`:''}<title>Feedback · ${esc(NAME)}</title>${FONT}<style>${CSS}.wrap{padding:26px 20px;max-width:900px;margin:0 auto}.top{display:flex;align-items:center;gap:12px;margin-bottom:6px}.top img{height:32px}h1{font-family:"Lora",serif;font-size:20px;color:#E5BD63}p.sub{color:#8f8592;font-size:13px;margin:0 0 20px;font-weight:300}a.out{margin-left:auto;color:#8f8592;font-size:12.5px;text-decoration:none;border:1px solid rgba(255,255,255,.15);padding:7px 14px;border-radius:999px}a.out:hover{color:#fff;border-color:#E5BD63}.tblwrap{overflow-x:auto;border:1px solid rgba(229,189,99,.16);border-radius:16px}table{width:100%;border-collapse:collapse;font-size:14px;min-width:560px}th,td{border-bottom:1px solid #241d24;padding:12px 14px;text-align:left;vertical-align:top}th{color:#E5BD63;font-size:11px;text-transform:uppercase;letter-spacing:1.2px;background:rgba(229,189,99,.04)}tr:last-child td{border-bottom:none}td:first-child{white-space:nowrap;color:#a99;font-size:12.5px}td.rt{text-align:center;color:#E5BD63;font-weight:700}.empty{padding:50px;text-align:center;color:#8f8592}</style></head><body><div class="wrap"><div class="top">${LOGO?`<img src="${LOGO}" alt="">`:''}<h1>Feedback privat</h1><a class="out" href="/fb/logout">Ieși</a></div><p class="sub">${rows.length} mesaje · doar pacienți cu 1-3★ (nu apar pe Google)</p>${rows.length?`<div class="tblwrap"><table><thead><tr><th>Data</th><th>Rating</th><th>Mesaj</th><th>Contact</th></tr></thead><tbody>${trs}</tbody></table></div>`:'<div class="empty">Niciun feedback încă.</div>'}</div></body></html>`;}

http.createServer((req,res)=>{
  const url=req.url.split('?')[0];
  if(req.method==='OPTIONS')return send(res,204,'',{'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'content-type'});
  if(req.method==='POST'&&url==='/fb/submit'){let b='';req.on('data',c=>{b+=c;if(b.length>1e5)req.destroy();});req.on('end',()=>{let d={};try{d=JSON.parse(b||'{}');}catch(e){}const rec={ts:new Date().toISOString(),rating:Number(d.rating)||null,mesaj:String(d.mesaj||'').slice(0,4000),contact:String(d.contact||'').slice(0,300),ip:(req.headers['x-forwarded-for']||'').split(',')[0].trim()};try{fs.appendFileSync(FILE,JSON.stringify(rec)+'\n');}catch(e){}send(res,200,JSON.stringify({ok:true}),{'Content-Type':'application/json'});});return;}
  if(req.method==='POST'&&url==='/fb/login'){let b='';req.on('data',c=>{b+=c;if(b.length>1e4)req.destroy();});req.on('end',()=>{const p=new URLSearchParams(b);if(p.get('user')===USER&&p.get('pass')===PASS)return send(res,303,'',{'Location':'/fb/admin','Set-Cookie':`fbsess=${TOKEN}; HttpOnly; Secure; SameSite=Lax; Path=/fb; Max-Age=2592000`});send(res,401,loginPage('Date greșite. Încearcă din nou.'),{'Content-Type':'text/html; charset=utf-8'});});return;}
  if(url==='/fb/logout')return send(res,303,'',{'Location':'/fb/admin','Set-Cookie':'fbsess=; HttpOnly; Secure; SameSite=Lax; Path=/fb; Max-Age=0'});
  if(req.method==='GET'&&url==='/fb/admin'){if(!authed(req))return send(res,200,loginPage(''),{'Content-Type':'text/html; charset=utf-8'});let rows=[];try{rows=fs.readFileSync(FILE,'utf8').trim().split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l);}catch(e){return null;}}).filter(Boolean).reverse();}catch(e){}return send(res,200,dashboard(rows),{'Content-Type':'text/html; charset=utf-8'});}
  send(res,404,'Not found');
}).listen(PORT,'127.0.0.1',()=>console.log('review-feedback on :'+PORT));
