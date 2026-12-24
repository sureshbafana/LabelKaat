'use strict';
/* LabelKaat v15: shared code, label crop, card maker */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],SC=4,FF='Hind,"Noto Sans Devanagari",Arial,sans-serif',PAGE=document.body.dataset.page;
const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ic=n=>`<svg class="i" aria-hidden="true"><use href="#s-${n}"/></svg>`;
const UP='<svg class="i up" aria-hidden="true"><use href="#s-add"/></svg>';
const EX=t=>`<button type="button" class="xb" data-x="${t}" aria-label="Remove">${ic('x')}</button>`;
function toast(m){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=m;t.className='show';clearTimeout(toast.t);toast.t=setTimeout(()=>t.className='',4000)}
const LS={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
function dropZone(dz,cb){['dragover','dragenter'].forEach(v=>dz.addEventListener(v,e=>{e.preventDefault();dz.classList.add('on')}));['dragleave','drop'].forEach(v=>dz.addEventListener(v,e=>{e.preventDefault();dz.classList.remove('on')}));dz.addEventListener('drop',e=>cb([...e.dataTransfer.files]))}

/* ---------- Header, menu, search ---------- */
function site(){
 const tg=$('#tg'),root=document.documentElement,state=()=>tg.setAttribute('aria-checked',root.dataset.theme==='dark');state();
 tg.onclick=()=>{const n=root.dataset.theme==='dark'?'light':'dark',set=()=>{root.dataset.theme=n;state();$('meta[name=theme-color]').content=n==='dark'?'#0B0C17':'#3524C4';try{localStorage.setItem('lk.theme',n)}catch(e){}};
  if(!document.startViewTransition||document.hidden||matchMedia('(prefers-reduced-motion:reduce)').matches)return set();
  const h=document.createElement('div');h.id='heat';root.classList.add('sweep');const v=document.startViewTransition(()=>{set();document.body.append(h)}),end=()=>{h.remove();root.classList.remove('sweep')};v.ready.catch(()=>0);v.finished.then(end,end)};
 const lg=$('.lng');if(lg)lg.addEventListener('click',()=>{try{localStorage.setItem('lk.lang',lg.hreflang)}catch(e){}});
 const menu=$('#menu'),mb=$('#mb'),shut=()=>{$$('.dd[open]',menu).forEach(d=>d.open=false);menu.classList.remove('open');mb.setAttribute('aria-expanded','false')};
 mb.onclick=()=>{const o=menu.classList.toggle('open');mb.setAttribute('aria-expanded',o)};
 $$('.dd',menu).forEach(d=>d.addEventListener('toggle',()=>{if(d.open)$$('.dd[open]',menu).forEach(x=>{if(x!==d)x.open=false})}));
 document.addEventListener('click',e=>{if(!e.target.closest('.top'))shut()});
 /* search dialog, built from the menu links */
 const norm=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim(),hit=(hay,q)=>{const h=norm(hay);return norm(q).split(' ').every(w=>h.includes(w))};
 let sd,cur=0;const openS=()=>{if(!sd){sd=document.createElement('dialog');sd.id='sd';sd.setAttribute('aria-label','Search tools');sd.innerHTML=`<div class="find">${ic('search')}<input type="search" placeholder="Search tools" aria-label="Search tools" autocomplete="off"></div><div class="pop"></div>`;document.body.append(sd);
   $$('#menu .pop a').forEach(a=>{const c=a.cloneNode(true);c.removeAttribute('aria-current');$('.pop',sd).append(c)});const no=document.createElement('p');no.className='tip';no.style.padding='8px 12px 14px';no.textContent='No tool matches that.';$('.pop',sd).append(no);
   const inp=$('input',sd),vis=()=>$$('a',sd).filter(a=>!a.hidden),mark=()=>{const v=vis();cur=Math.max(0,Math.min(cur,v.length-1));$$('a',sd).forEach(a=>a.classList.remove('cur'));if(v[cur]){v[cur].classList.add('cur');v[cur].scrollIntoView({block:'nearest'})}no.hidden=v.length>0};
   inp.oninput=()=>{$$('a',sd).forEach(a=>a.hidden=!hit(a.textContent+' '+a.dataset.k,inp.value));cur=0;mark()};
   inp.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();cur+=e.key==='ArrowDown'?1:-1;mark()}if(e.key==='Enter'){const v=vis()[cur];if(v)location.href=v.href}};
   sd.onclick=e=>{if(e.target===sd)sd.close()};sd._mark=mark}
  shut();const i=$('input',sd);i.value='';i.dispatchEvent(new Event('input'));sd.showModal();i.focus()};
 $('#sb').onclick=openS;
 addEventListener('keydown',e=>{if(e.key==='Escape')shut();if((e.key==='/'&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName))||(e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey))){e.preventDefault();openS()}});
 /* install as an app */
 let ask;const ib=$$('[data-install]'),shown=()=>matchMedia('(display-mode:standalone)').matches;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;ib.forEach(b=>b.classList.add('rdy'))});
 ib.forEach(b=>b.onclick=async()=>{if(ask){const a=ask;ask=null;a.prompt();const r=await a.userChoice;if(r.outcome!=='accepted')ask=a}else toast(shown()?'LabelKaat is already open as an app.':/iPhone|iPad/.test(navigator.userAgent)?'Tap Share in Safari, then Add to Home Screen.':'Open the browser menu and choose Install LabelKaat, or Add to Home screen.')});addEventListener('appinstalled',()=>toast('LabelKaat is installed.'));
 /* tool filter on the home and tools pages */
 const dq=$('#dq');if(dq)dq.oninput=()=>{let n=0;$$('#dir .cat').forEach(c=>{const h=$('h3',c).textContent;let m=0;$$('.tl',c).forEach(a=>{const k=$(`#menu a[href="${a.getAttribute('href')}"]`)?.dataset.k||'';a.hidden=!hit(a.textContent+' '+k+' '+h,dq.value);if(!a.hidden)m++});c.hidden=!m;n+=m});$('#dn').hidden=n>0};
 addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>e.preventDefault());
 if('serviceWorker'in navigator&&(location.protocol==='https:'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname)))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>0))}

/* ---------- Cards ---------- */

const DEF=[{id:'c1',name:'Honest review',mode:'design',style:'classic',ti:'Enjoyed your order?',ms:'Please leave an honest review. Thank you!',br:'',bd:'★',al:'center',sz:1,h:1.1},{id:'c2',name:'Thank you',mode:'design',style:'dark',ti:'Thank you!',ms:'We pack every order with care.',br:'',bd:'',al:'center',sz:1,h:1.1}];
const cards=()=>LS.get('lk.cards',DEF),activeId=()=>LS.get('lk.active','c1');
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,w,h);x.imageSmoothingQuality='high';return c};
/* b: 0 none, 1 border, 2 top and bottom rules, 3 dashed inner line, 4 double line, 5 confetti, 6 side band */
const STY={classic:{bg:'#fff',fg:'#000',b:1,r:14},dark:{bg:'#000',fg:'#fff',b:0,r:14},soft:{bg:'#e9e9e9',fg:'#000',b:0,r:24},lines:{bg:'#fff',fg:'#000',b:2,r:0},kraft:{bg:'#F1E4CC',fg:'#4A2F14',b:3,r:12},gold:{bg:'#111114',fg:'#E2C275',b:4,r:12},confetti:{bg:'#fff',fg:'#1E1B4B',b:5,r:14},band:{bg:'#fff',fg:'#15162C',b:6,r:12,ac:'#3D2BD6'}};
function wrap(x,t,w){const out=[];let l='';for(const wd of t.split(' ')){const m=l?l+' '+wd:wd;if(x.measureText(m).width>w&&l){out.push(l);l=wd}else l=m}out.push(l);return out}
/* a QR code for the card (review page, WhatsApp, Instagram); needs lib/qr.js */
function qrMat(t){if(!window.QRCodeLib||!t)return null;for(let n=1;n<=20;n++)try{const q=new QRCodeLib(n,QRECL.M);q.addData(unescape(encodeURIComponent(t)));q.make();return q}catch(e){}return null}
function drawCard(x,W,H,c,u){const s=STY[c.style]||STY.classic;x.save();x.fillStyle=s.bg;x.beginPath();x.roundRect(0,0,W,H,s.r*u);x.fill();x.clip();x.strokeStyle=s.fg;x.lineWidth=2.5*u;
 if(s.b===1){x.beginPath();x.roundRect(1.5*u,1.5*u,W-3*u,H-3*u,s.r*u);x.stroke()}
 if(s.b===2){x.beginPath();x.moveTo(0,2*u);x.lineTo(W,2*u);x.moveTo(0,H-2*u);x.lineTo(W,H-2*u);x.stroke()}
 if(s.b===3){x.setLineDash([10*u,7*u]);x.lineWidth=2*u;x.beginPath();x.roundRect(9*u,9*u,W-18*u,H-18*u,s.r*u*.6);x.stroke();x.setLineDash([])}
 if(s.b===4){x.lineWidth=3*u;x.beginPath();x.roundRect(7*u,7*u,W-14*u,H-14*u,s.r*u);x.stroke();x.lineWidth=1.2*u;x.beginPath();x.roundRect(15*u,15*u,W-30*u,H-30*u,s.r*u*.5);x.stroke()}
 if(s.b===5){const C=['#F2B705','#E4572E','#3D2BD6','#17B890','#FF7AA2'];let n=11;for(let i=0;i<34;i++){n=(n*73+41)%101;const side=i%2,cx=side?W-(n%23)*W*.0016-6*u:(n%23)*W*.0016+6*u,cy=((n*7)%97)/97*H,r=(3+n%4)*u;x.fillStyle=C[i%5];if(n%3)x.beginPath(),x.arc(cx,cy,r,0,7),x.fill();else{x.save();x.translate(cx,cy);x.rotate(n);x.fillRect(-r,-r*.45,r*2.2,r*.9);x.restore()}}}
 if(s.b===6){x.fillStyle=s.ac;x.fillRect(0,0,Math.max(10*u,W*.035),H)}
 const p=W*.05,q=c.qr?qrMat(c.qr):null,qs=q?Math.min(H-2*p-(c.qt?H*.14:0),W*.3):0,L=p+(s.b===6?W*.03:0),R=W-p-(q?qs+p*.8:0),tw=R-L,al=c.al||'center',X=al==='center'?(L+R)/2:L,ti=(c.bd?c.bd+' ':'')+(c.ti||'');
 if(q){const n=q.getModuleCount(),m=qs/(n+2),qx=W-p-qs,qy=(H-qs-(c.qt?H*.14:0))/2;x.fillStyle='#fff';x.beginPath();x.roundRect(qx,qy,qs,qs,qs*.06);x.fill();x.fillStyle=s.bg==='#fff'||s.b===3?s.fg:'#000';for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect(qx+(k+1)*m,qy+(r+1)*m,m+.4,m+.4);
  if(c.qt){x.fillStyle=s.fg;x.textAlign='center';x.textBaseline='top';x.font=`600 ${Math.min(H*.1,qs*.13)}px ${FF}`;x.fillText(c.qt,qx+qs/2,qy+qs+H*.03,qs*1.25)}}
 x.fillStyle=s.fg;x.textAlign=al;x.textBaseline='top';
 for(let f=Math.min(W*.07,H*.3)*(c.sz||1);f>8;f-=2){const m=f*.62;x.font=`700 ${f}px ${FF}`;const a=wrap(x,ti,tw);x.font=`400 ${m}px ${FF}`;const b=wrap(x,c.ms||'',tw),h=a.length*f*1.2+b.length*m*1.35+(c.br?m*1.7:0)+(c.of?m*2.2:0)+f*.3;
  if(h<=H-p||f<=10){let y=(H-h)/2;x.font=`700 ${f}px ${FF}`;a.forEach(l=>{x.fillText(l,X,y);y+=f*1.2});y+=f*.3;x.font=`400 ${m}px ${FF}`;b.forEach(l=>{x.fillText(l,X,y);y+=m*1.35});if(c.br){x.font=`700 ${m}px ${FF}`;x.fillText(c.br,X,y+m*.3);y+=m*1.7}
   if(c.of){x.font=`600 ${m*.92}px ${FF}`;const ow=Math.min(tw,x.measureText(c.of).width+m*1.4),ox=al==='center'?X-ow/2:X;x.setLineDash([4*u,3*u]);x.lineWidth=1.4*u;x.strokeStyle=s.fg;x.beginPath();x.roundRect(ox,y+m*.35,ow,m*1.55,m*.4);x.stroke();x.setLineDash([]);x.fillText(c.of,al==='center'?X:X+m*.7,y+m*.68,tw-m*1.4)}break}}x.restore()}
/* Own HTML for a card: read in a separate, inactive document so nothing in it can run,
   then keep only plain layout. Scripts, frames, forms, event handlers and outside links are removed. */
function cleanCard(h){const doc=new DOMParser().parseFromString('<!DOCTYPE html><body>'+String(h||''),'text/html');
 doc.querySelectorAll('script,style,iframe,frame,frameset,object,embed,applet,link,meta,base,form,input,button,textarea,select,option,template,noscript,audio,video,source,track,portal,math,svg').forEach(e=>e.remove());
 for(const e of doc.body.querySelectorAll('*'))for(const a of[...e.attributes]){const n=a.name.toLowerCase(),v=a.value.trim();if(n.startsWith('on')||['href','xlink:href','action','formaction','srcset','background','poster','ping'].includes(n)||(n==='src'&&!/^data:image\/(png|jpe?g|gif|webp);/i.test(v))||(n==='style'&&/url\s*\(|expression|@import/i.test(v)))e.removeAttribute(a.name)}
 const d=doc.createElement('div');d.append(...doc.body.childNodes);return d}
const cleanHtml=h=>cleanCard(h).innerHTML;
async function cardCanvas(c,wi,hi,dpi){const W=Math.round(wi*dpi),H=Math.round(hi*dpi),cv=mk(W,H),x=cv.getContext('2d');
 if(c.mode!=='html'){drawCard(x,W,H,c,dpi/300);return cv}
 const d=cleanCard(c.html);d.setAttribute('style',`width:${wi*96}px;height:${hi*96}px;box-sizing:border-box;overflow:hidden;font-family:Arial,sans-serif;color:#000;background:#fff`);
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${wi*96} ${hi*96}"><foreignObject width="100%" height="100%">${new XMLSerializer().serializeToString(d)}</foreignObject></svg>`;
 await new Promise(r=>{const im=new Image();im.onload=()=>{x.drawImage(im,0,0,W,H);r()};im.onerror=r;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});return cv}
/* ---------- PDF label engine ---------- */
async function page2c(d,n){const p=await d.getPage(n),vp=p.getViewport({scale:SC}),c=mk(Math.ceil(vp.width),Math.ceil(vp.height));await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;return{c,p,vp}}
function scan(c){const W=c.width,H=c.height,d=c.getContext('2d').getImageData(0,0,W,H).data,cnt=new Int32Array(H),mn=new Int32Array(H).fill(W),mx=new Int32Array(H).fill(-1);
 for(let y=0;y<H;y++){let o=y*W*4;for(let x=0;x<W;x++,o+=4)if(d[o]+d[o+1]+d[o+2]<600){cnt[y]++;if(x<mn[y])mn[y]=x;if(x>mx[y])mx[y]=x}}return{W,H,cnt,mn,mx}}
function bbox(s,y0,y1){let a=s.W,b=-1,t=-1,u=-1;for(let y=y0;y<y1;y++)if(s.cnt[y]){if(t<0)t=y;u=y;a=Math.min(a,s.mn[y]);b=Math.max(b,s.mx[y])}return{x:a,y:t,w:b-a+1,h:u-t+1}}
function cut(c,b,p=6){const o=mk(b.w+2*p,b.h+2*p);o.getContext('2d').drawImage(c,b.x,b.y,b.w,b.h,p,p,b.w,b.h);return o}
async function blank(p){const vp=p.getViewport({scale:.4}),c=mk(Math.ceil(vp.width),Math.ceil(vp.height));await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]<600)n++;return n<30}
async function kind(p){const t=(await p.getTextContent()).items.map(i=>i.str).join(' ');if(t.includes('Tax Invoice/Bill of Supply'))return'ai';if(t.trim().length<40)return await blank(p)?'bl':'al';if(/Ship To:|amazon\.in/i.test(t)&&!t.includes('Tax Invoice'))return'al';if(/meesho/i.test(t))return'ms';return(t.includes('Tax Invoice')&&t.includes('Order Id'))||/Ordered through/.test(t)?'fk':'ot'}
async function invBox(p,vp,s){const H=vp.height/SC;let top,bot;for(const it of(await p.getTextContent()).items){const q=it.str.trim();if(top==null&&q.startsWith('Sl.'))top=it.transform[5]+it.height;if(q.startsWith('Authorized Signatory'))bot=it.transform[5]-it.height*.2}
 if(top==null||bot==null)return bbox(s,0,s.H);return bbox(s,Math.max(0,(H-top-3)*SC|0),Math.min(s.H,(H-bot+7)*SC|0))}
function cutRow(s){for(let y=0;y<s.H*.5;y++)if(s.cnt[y]&&s.mx[y]-s.mn[y]>.7*s.W)return y;return-1}
async function content(o,withInv){if(o.sample)return sampleCanvas(o.p);const A=await page2c(o.d,o.a),s=scan(A.c);let b;
 if(o.k==='am'){const all=bbox(s,0,s.H);let cu=-1;for(let y=s.H*.35|0;y<s.H*.6;y++)if(s.cnt[y]>.85*all.w){cu=y;break}b=bbox(s,0,cu>0?cu-2:s.H)}
 else{const cu=cutRow(s);b=bbox(s,0,cu>0?cu:s.H)}
 if(b.w<20||b.h<20)return null;const lab=cut(A.c,b);if(o.k!=='am'||!o.b||!withInv)return lab;
 const B=await page2c(o.d,o.b),inv=cut(B.c,await invBox(B.p,B.vp,scan(B.c)),4),w=lab.width,hi=Math.round(inv.height*w/inv.width),g=Math.round(w*.05),c=mk(w,lab.height+g+hi),x=c.getContext('2d');
 x.drawImage(lab,0,0);x.setLineDash([16,10]);x.lineWidth=3;x.beginPath();x.moveTo(0,lab.height+g/2);x.lineTo(w,lab.height+g/2);x.stroke();x.drawImage(inv,0,lab.height+g,w,hi);return c}
async function compose(ct,o,dpi){const W=Math.round(o.w*dpi),H=Math.round(o.h*dpi),m=Math.round(dpi*(o.m||(o.w<5?.06:.25))),c=mk(W,H),x=c.getContext('2d'),ar=ct.height/ct.width,ch=o.card?Math.min((o.card.h||1.1)*dpi,H*.25)|0:0,avail=H-2*m-(ch?ch+m*.8:0);
 let w=Math.min(W-2*m,4*dpi*o.k),h=w*ar;if(h>avail){h=avail;w=h/ar}x.drawImage(ct,(W-w)/2,m,w,h);
 if(ch){const k=dpi+'|'+W+'|'+ch;o.cc=o.cc||{};o.cc[k]=o.cc[k]||await cardCanvas(o.card,(W-2*m)/dpi,ch/dpi,dpi);x.drawImage(o.cc[k],m,Math.min(H-m-ch,m+h+m*1.2))}return c}
const SZ={'4×6 in':[4,6],'100×150 mm':[3.937,5.906],'A6':[4.13,5.83],'A5':[5.83,8.27],'A4':[8.27,11.69],'Letter':[8.5,11],'Custom':[0,0]};
function sampleCanvas(p){const c=mk(900,p==='amazon'?1250:1100),x=c.getContext('2d'),N={amazon:'#FF9900',flipkart:'#2874F0',meesho:'#9F2089'}[p]||'#101216';x.fillStyle=N;x.fillRect(0,0,900,70);x.fillStyle='#fff';x.font='700 38px Arial';x.fillText('SAMPLE · '+p.toUpperCase(),30,50);x.fillStyle='#12163B';for(let i=0;i<46;i++)x.fillRect(40+i*18,110,i%3?7:13,230);
 x.font='700 34px Arial';x.fillText('AWB 1234567890',40,390);x.font='34px Arial';['Ship To:','Sample Customer','12, Demo Street, Sample Nagar','Mumbai 400001','PREPAID · 0.50 kg'].forEach((t,i)=>x.fillText(t,40,460+i*52));x.strokeStyle='#12163B';x.lineWidth=4;x.strokeRect(20,90,860,770);
 if(p==='amazon'){x.fillRect(40,900,820,3);x.font='28px Arial';['Item: Cotton kurta, blue, M · Qty 1','Item: Steel bottle 1 L · Qty 2'].forEach((t,i)=>x.fillText(t,40,960+i*50))}return c}
/* ---------- Label crop tool ---------- */
function initCrop(p){if(cards().some(c=>c.qr))addJs('lib/qr.js').catch(()=>0);const PL={amazon:['am','Amazon'],flipkart:['fk','Flipkart'],meesho:['ms','Meesho'],auto:['*','']},[K,NM]=PL[p],S=LS.get('lk.set',{});let files=[],idx=0,t,stop=false,done=false,kept=[];
 $('#app').innerHTML=`<div class="box"><div class="body crop"><div class="in">
 <ol class="stp" id="stp"><li>Add PDF</li><li>Check preview</li><li>Print</li></ol><label class="drop" id="dz">${UP}<input id="file" type="file" accept="application/pdf" multiple><b>Drop ${NM?NM+' ':''}label PDFs here</b><span>or choose files from your device</span></label>
 <div id="fl"></div><p id="sum" aria-live="polite"></p><button class="btn s" id="smp" style="margin-top:12px">Try with a sample label</button></div>
 <div class="set"><div class="grp"><h4>Paper size</h4><select id="sz" aria-label="Paper size">${Object.keys(SZ).map(k=>`<option>${k}</option>`).join('')}</select>
 <div class="row" id="cu" hidden><div><label class="f" for="cw">Width (mm)</label><input id="cw" type="number" value="100"></div><div><label class="f" for="ch">Height (mm)</label><input id="ch" type="number" value="150"></div></div>
 <div id="nw" hidden><h4 style="margin-top:18px">Labels on each sheet</h4><select id="nup" aria-label="Labels on each sheet"><option value="1">1 label</option><option value="2">2 labels</option><option value="4">4 labels</option></select><div id="nx" hidden><label class="f" for="us">Stickers already used on the first sheet</label><input id="us" type="number" min="0" max="3" value="0"><label class="sw"><input id="cl" type="checkbox">Print cut lines (for plain paper)</label></div></div>
 <label class="f" for="k">Label size on page: <span id="kv">100</span>%</label><input id="k" type="range" min="60" max="180" value="100">
 ${p==='amazon'||p==='auto'?'<label class="sw"><input id="inv" type="checkbox" checked>Add item details under the label</label>':''}
 <label class="sw"><input id="inc" type="checkbox"${p==='meesho'?' checked':''}>Also include pages that are not recognised</label></div>
 <div class="grp"><h4>Print order</h4><select id="ord" aria-label="Print order"><option value="file">Same as the files</option><option value="item">Same items together</option><option value="plat">Group by marketplace</option></select></div><div class="grp"><h4>Invoices</h4><p class="tip">Save the invoices as a separate PDF, in the same order as your labels. Print them on plain paper and pack one in each parcel.</p><div class="acts" style="margin-top:10px"><button class="btn s" id="iv" disabled>Download invoices (PDF)</button></div></div><div class="grp"><h4>Pack list</h4><label class="sw"><input id="pl" type="checkbox">Print a pack list as the first page</label><div id="pk"></div><div class="acts"><button class="btn s" id="csv" disabled>Download pack list (CSV)</button></div></div><div class="grp"><h4>Thank-you card</h4><label class="sw"><input id="on" type="checkbox">Add my saved card under the label</label><div id="cf" hidden><label class="f" for="cs">Card</label><select id="cs"></select><p class="tip"><a href="card-maker.html">Create or edit cards</a>. They are saved in this browser.</p></div></div></div>
 <div class="side"><div class="pv"><img id="pv" alt="Print preview"><div class="nav2"><button class="btn s" id="pp" aria-label="Previous label">${ic('left')}</button><span id="pc"></span><button class="btn s" id="pq" aria-label="Next label">${ic('right')}</button></div><label class="sw"><input id="sk" type="checkbox">Skip this label</label><small id="pn"></small></div>
 <div class="acts"><button class="btn v" id="pr" disabled>Print</button><button class="btn" id="dl" disabled>Download PDF</button><button class="btn" id="cn" hidden>Cancel</button></div><div id="bar"><i></i></div><p class="tip" id="bt"></p><p class="tip">In the print window, set Margins to None and Scale to 100%, and pick the same paper size.</p></div></div></div>`;
 $('#cs').innerHTML=cards().map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');$('#cs').value=activeId();
 if(S.sz&&SZ[S.sz])$('#sz').value=S.sz;if(S.k)$('#k').value=S.k;if(S.cw)$('#cw').value=S.cw;if(S.ch)$('#ch').value=S.ch;if(S.nup)$('#nup').value=S.nup;if(S.cl)$('#cl').checked=true;if($('#inv')&&S.inv===false)$('#inv').checked=false;
 const all=()=>files.flatMap(f=>f.orders),match=o=>o.k!=='ot'||$('#inc').checked,vlist=()=>{let l=all().filter(match);const by=$('#ord').value;if(by==='plat'){const r={am:0,fk:1,ms:2,ot:3};l=[...l].sort((a,b)=>r[a.k]-r[b.k])}if(by==='item'){const r=o=>{const n=(o.items||[]).length;return n===1?0:n?1:2},k=o=>(o.items||[])[0]?.name||'';l=[...l].sort((a,b)=>r(a)-r(b)||k(a).localeCompare(k(b)))}return l},ready=async()=>{if($('#ord').value==='item')for(const o of all())if(!o.sample)await itemsOf(o)},cur=()=>vlist().filter(o=>!o.skip),withInv=()=>!$('#inv')||$('#inv').checked;
 const canNup=()=>['A4','Letter'].includes($('#sz').value);
 /* o = one label area, o.pw x o.ph = the sheet, o.n labels on it */
 function opts(){let[w,h]=SZ[$('#sz').value];if(!w){const cl=v=>Math.min(600,Math.max(30,+v||100))/25.4;w=cl($('#cw').value);h=cl($('#ch').value)}const n=canNup()?+$('#nup').value:1,o={dpi:Math.max(100,Math.min(300,Math.floor(Math.sqrt(36e6/(w*h))))),k:$('#k').value/100,card:$('#on').checked?cards().find(c=>c.id===$('#cs').value)||null:null,n,pw:w,ph:h,cols:1,rows:1,w,h,used:0,cl:$('#cl').checked};
  if(n===2)Object.assign(o,{pw:h,ph:w,cols:2,w:h/2,h:w,m:.2});if(n===4)Object.assign(o,{cols:2,rows:2,w:w/2,h:h/2,m:.2});if(n>1)o.used=Math.max(0,Math.min(n-1,+$('#us').value||0));return o}
 async function sheet(cells,o,dpi,hot=-1){if(o.n===1)return compose(cells[0],o,dpi);const W=Math.round(o.pw*dpi),H=Math.round(o.ph*dpi),c=mk(W,H),x=c.getContext('2d'),cw=W/o.cols,ch=H/o.rows;
  for(let i=0;i<o.n;i++){const cx=(i%o.cols)*cw,cy=Math.floor(i/o.cols)*ch;if(cells[i])x.drawImage(await compose(cells[i],o,dpi),cx,cy,cw,ch);if(i===hot){x.strokeStyle='#3D2BD6';x.lineWidth=3;x.strokeRect(cx+3,cy+3,cw-6,ch-6)}}
  if(o.cl){x.setLineDash([dpi*.08,dpi*.06]);x.strokeStyle='#777';x.lineWidth=Math.max(1,dpi/150);x.beginPath();x.moveTo(W/2,0);x.lineTo(W/2,H);if(o.rows>1){x.moveTo(0,H/2);x.lineTo(W,H/2)}x.stroke()}return c}
 const getPc=async o=>{if(o.pc===undefined){o.pc=await content(o,withInv());if(!o.pc)o.skip=true;kept.push(o);while(kept.length>10)delete kept.shift().pc}return o.pc};
 function ph(){const c=mk(800,1150),x=c.getContext('2d');x.fillStyle='#C6CADA';for(let i=0;i<40;i++)x.fillRect(40+i*17,40,i%3?6:12,230);x.fillStyle='#E4E7F0';[[320,420],[380,300],[440,520]].forEach(([y,w])=>x.fillRect(40,y,w,28));x.fillStyle='#565A73';x.font='600 44px '+FF;x.fillText((window.trHi||String)('Your label shows here'),40,600);x.fillStyle='#E4E7F0';x.fillRect(40,650,720,3);for(let y=700;y<1100;y+=50)x.fillRect(40,y,y%100?560:680,18);return c}
 const fl=()=>$('#fl').innerHTML=files.map((f,i)=>`<div class="fc"><span>${esc(f.name)}</span><em>${f.orders.length} label${f.orders.length===1?'':'s'}</em>${EX(i)}</div>`).join('');
 const PN={am:'Amazon',fk:'Flipkart',ms:'Meesho',ot:'Other'},pl=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
 function summ(){const n=cur().length,v=vlist().length,oth=all().length-v,sk=v>n?` ${v-n} skipped.`:'';let s='';if(files.length)s=n?`${pl(n,'label')} ready.${sk}${oth?` ${pl(oth,'other page')} left out.`:''}`:oth?`No marketplace labels found. Switch on “Also include pages that are not recognised” to use these ${pl(oth,'page')}.`:v?'All labels are skipped.':'No labels found in these files.';
  /* every page is tagged by itself: Amazon, Flipkart and Meesho PDFs all work on every label page */
  if(n){const c={};cur().forEach(o=>c[o.k]=(c[o.k]||0)+1);if(p==='auto'||Object.keys(c).some(k=>k!==K))s=`${pl(n,'label')} ready: ${Object.entries(c).map(([k,v])=>`${v} ${PN[k]}`).join(', ')}.${sk}${oth?` ${pl(oth,'other page')} left out.`:''}`}$('#sum').textContent=s;
  $('#pr').disabled=$('#dl').disabled=!n;$('#iv').disabled=!cur().some(o=>!o.sample&&o.k!=='ot');[...$('#stp').children].forEach((l,i)=>l.className=i<(n?1:0)+(done?2:0)?'done':i===(n?(done?3:1):0)?'on':'')}
 function save(){LS.set('lk.set',{sz:$('#sz').value,k:$('#k').value,cw:$('#cw').value,ch:$('#ch').value,nup:$('#nup').value,cl:$('#cl').checked,inv:$('#inv')?$('#inv').checked:S.inv})}
 let run=0;
 function prev(){clearTimeout(t);t=setTimeout(async()=>{const me=++run;await document.fonts.load('700 20px Hind');await ready();const v=vlist();idx=Math.max(0,Math.min(idx,v.length-1));const o=v[idx];if(o)await getPc(o);const op=opts(),l=cur(),at=o?l.indexOf(o):-1;let cv,cap=`${op.pw.toFixed(1)} × ${op.ph.toFixed(1)} in`;
  if(op.n>1&&at>=0){const s=Math.floor((at+op.used)/op.n),cells=[];for(let i=0;i<op.n;i++){const q=l[s*op.n+i-op.used];cells.push(q&&await getPc(q)||null)}cv=await sheet(cells,op,80,(at+op.used)%op.n);cap=`Sheet ${s+1} of ${Math.ceil((l.length+op.used)/op.n)}, ${cap}`}
  else if(op.n>1)cv=await sheet(Array.from({length:op.n},(_,i)=>i<op.used?null:o&&o.pc||ph()),op,80);else cv=await compose(o&&o.pc||ph(),op,80);
  if(me!==run)return;$('#pv').src=cv.toDataURL();$('#pv').style.opacity=o&&o.skip?.35:1;$('#pn').textContent=cap;$('#pc').textContent=v.length?`Label ${idx+1} of ${v.length}`:'Example layout';
  $('#sk').checked=!!(o&&o.skip);$('#sk').disabled=!o;$('#pp').disabled=idx<1;$('#pq').disabled=idx>=v.length-1;refreshPack();$('#kv').textContent=$('#k').value;$('#cu').hidden=$('#sz').value!=='Custom';$('#nw').hidden=!canNup();$('#nx').hidden=op.n<2;$('#us').max=op.n-1;$('#cf').hidden=!$('#on').checked;save();summ()},120)}
 async function load(list){$('#sum').textContent='Reading your PDFs…';
  for(const f of list){try{const d=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise,ks=[],orders=[];for(let i=1;i<=d.numPages;i++){ks.push(await kind(await d.getPage(i)));if(d.numPages>10)$('#sum').textContent=`Reading ${f.name}: page ${i} of ${d.numPages}`}
   for(let i=0;i<ks.length;i++){const k=ks[i];if(k==='ai'||k==='bl')continue;if(k==='al'){const b=ks[i+1]==='ai'?i+2:0;orders.push({d,a:i+1,b,k:'am'});if(b)i++}else orders.push({d,a:i+1,k})}files.push({name:f.name,orders})}
   catch(e){toast(e&&e.name==='PasswordException'?`${f.name} has a password. Remove the password first.`:`Could not read ${f.name}. The file may be damaged.`)}}
  done=false;idx=0;fl();prev()}
 async function itemsOf(o){if(o.items)return o.items;let t='';try{const pn=o.k==='am'?o.b:o.a;if(pn&&o.d){const pg=await o.d.getPage(pn);t=(await pg.getTextContent()).items.map(i=>i.str).join(' ').replace(/\s+/g,' ')}}catch(e){}
  const out=[];if(o.k==='fk'){const m=t.match(/SKU ID \| Description QTY (.*?) \d{10,}/);if(m){const re=/(?:^|\s)(\d{1,2}) (.+?) \| (.+?) (\d{1,3})(?=\s\d{1,2} .+? \||$)/g;let x;while(x=re.exec(m[1]))out.push({name:x[2].trim(),qty:+x[4]})}}
  else if(o.k==='am'&&t){const a=t.match(/\b(B0[A-Z0-9]{8})\b/),d=t.match(/Total Amount 1 (.+?) \|/),q=t.match(/₹[\d,]+\.\d\d\s+(?:-₹[\d,.]+\s+)?(\d+)\s+₹/);if(d)out.push({name:d[1].trim(),qty:q?+q[1]:1,id:a&&a[1]})}
  o.items=out;return out}
 async function packList(){const rows={};let miss=0;for(const o of cur()){if(o.sample)continue;const it=await itemsOf(o);if(!it.length)miss++;for(const x of it){const key=o.k+'|'+x.name,r=rows[key]||(rows[key]={plat:PN[o.k],name:x.name,id:x.id,qty:0,orders:0});r.qty+=x.qty;r.orders++}}return{rows:Object.values(rows).sort((a,b)=>b.qty-a.qty),miss}}
 function packCanvas(pk,o,dpi){const W=Math.round(o.w*dpi),H=Math.round(o.h*dpi),c=mk(W,H),x=c.getContext('2d'),m=Math.round(W*.07),n=pk.rows.length;let fs=Math.min(W*.045,H*.03);const cap=()=>Math.floor((H-2*m-fs*3.4)/(fs*1.7));while(cap()<n&&fs>W*.02)fs*=.94;
  x.fillStyle='#000';x.textBaseline='top';x.font=`800 ${fs*1.5}px ${FF}`;x.fillText('PACK LIST',m,m);x.font=`400 ${fs*.8}px ${FF}`;x.fillText(new Date().toLocaleDateString('en-IN')+' · '+cur().length+' orders',m,m+fs*1.7);
  let y=m+fs*3.2;x.lineWidth=Math.max(2,dpi/100);x.strokeStyle='#000';x.beginPath();x.moveTo(m,y-fs*.3);x.lineTo(W-m,y-fs*.3);x.stroke();let shown=0;
  for(const r of pk.rows){if(y>H-m-fs*1.7)break;shown++;x.textAlign='right';x.font=`800 ${fs}px ${FF}`;x.fillText('× '+r.qty,W-m,y);x.textAlign='left';x.font=`500 ${fs*.9}px ${FF}`;let nm=r.name;const mw=W-2*m-fs*3.6;if(x.measureText(nm).width>mw){while(x.measureText(nm+'…').width>mw&&nm.length>6)nm=nm.slice(0,-1);nm=nm.trimEnd()+'…'}x.fillText(nm,m,y);x.font=`400 ${fs*.6}px ${FF}`;x.fillText(r.plat+(r.id?' · '+r.id:''),m,y+fs*.98);y+=fs*1.7}
  if(shown<n){x.font=`600 ${fs*.8}px ${FF}`;x.fillText(`+ ${n-shown} more items. Download the CSV for the full list.`,m,Math.min(y,H-m-fs))}return c}
 let pkT;function refreshPack(){clearTimeout(pkT);pkT=setTimeout(async()=>{const box=$('#pk');if(!cur().length){box.innerHTML='';$('#csv').disabled=true;return}const pk=await packList();$('#csv').disabled=!pk.rows.length;
  box.innerHTML=pk.rows.length?`<table class="pt">${pk.rows.slice(0,6).map(r=>`<tr><td>${esc(r.name.slice(0,72))}<br><small>${r.plat}</small></td><td>× ${r.qty}</td></tr>`).join('')}</table>${pk.rows.length>6?`<p class="tip">+ ${pk.rows.length-6} more items</p>`:''}${pk.miss?`<p class="note bad">Items could not be read on ${pl(pk.miss,'label')}. Check ${pk.miss===1?'it':'them'} by hand.</p>`:''}`:'<p class="tip">Item names are read from Amazon invoices and Flipkart labels. None were found here.</p>'},250)}
 const png=c=>new Promise(r=>c.toBlob(r,'image/png'));
 async function pages(){await document.fonts.load('700 20px Hind');await ready();const o=opts(),l=cur(),out=[];stop=false;$('#cn').hidden=false;if($('#pl').checked){const pk=await packList();if(pk.rows.length)out.push(await png(packCanvas(pk,{w:o.pw,h:o.ph},o.dpi)));else toast('No item names were found, so the pack list is left out.')}
  let cells=Array(o.used).fill(null),lab=0;const flush=async()=>{while(cells.length<o.n)cells.push(null);out.push(await png(await sheet(cells,o,o.dpi)));cells=[]};
  for(let i=0;i<l.length&&!stop;i++){const ct=await content(l[i],withInv());if(ct){cells.push(ct);lab++;if(cells.length===o.n)await flush()}$('#bar i').style.width=(i+1)/l.length*100+'%';$('#bt').textContent=`Preparing label ${i+1} of ${l.length}`;await new Promise(r=>setTimeout(r))}
  if(!stop&&cells.some(Boolean))await flush();$('#cn').hidden=true;$('#bt').textContent='';$('#bar i').style.width='0';return stop?null:{o,out,lab}}
 $$('#sz,#k,#on,#cs,#cw,#ch,#inc,#ord,#pl,#nup,#us,#cl').forEach(e=>e.addEventListener('input',prev));
 if($('#inv'))$('#inv').addEventListener('input',()=>{all().forEach(o=>delete o.pc);kept=[];prev()});
 $('#csv').onclick=async()=>{const pk=await packList(),q=v=>'"'+String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';save1(new Blob(['\ufeff'+['Platform,Item,ID,Qty,Orders',...pk.rows.map(r=>[q(r.plat),q(r.name),q(r.id||''),r.qty,r.orders].join(','))].join('\n')],{type:'text/csv'}),'pack-list.csv')};
 $('#pp').onclick=()=>{idx--;prev()};$('#pq').onclick=()=>{idx++;prev()};$('#cn').onclick=()=>{stop=true};
 $('#sk').onchange=()=>{const o=vlist()[idx];if(o)o.skip=$('#sk').checked;prev()};
 $('#fl').onclick=e=>{const b=e.target.closest('[data-x]');if(b){files.splice(b.dataset.x,1);fl();prev()}};
 $('#smp').onclick=()=>{files=files.filter(f=>f.name!=='Sample');files.push({name:'Sample',orders:[{sample:true,p,k:K==='*'?'am':K}]});idx=0;fl();prev()};
 $('#file').onchange=e=>{load([...e.target.files]);e.target.value=''};dropZone($('#dz'),fs=>{const l=fs.filter(f=>f.type==='application/pdf'||/\.pdf$/i.test(f.name));l.length?load(l):toast('Please drop PDF files here.')});
 const save1=(b,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
 $('#dl').onclick=async()=>{const b=$('#dl');b.disabled=true;try{const r=await pages();if(r){const pdf=await PDFLib.PDFDocument.create();for(const bl of r.out){const img=await pdf.embedPng(new Uint8Array(await bl.arrayBuffer())),pg=pdf.addPage([r.o.pw*72,r.o.ph*72]);pg.drawImage(img,{x:0,y:0,width:r.o.pw*72,height:r.o.ph*72})}
   save1(new Blob([await pdf.save()],{type:'application/pdf'}),`${p==='auto'?'all':p}-labels.pdf`);done=true;toast(`PDF ready: ${pl(r.lab,'label')} on ${pl(r.out.length,'page')}`)}}catch(e){console.error(e);toast('Something went wrong while making the PDF.')}b.disabled=false;$('#cn').hidden=true;summ()};
 /* original invoice pages, not pictures, so they stay sharp */
 async function invoices(){await ready();const doc=await PDFLib.PDFDocument.create(),src=new Map();let n=0,miss=0;const l=cur().filter(o=>!o.sample&&o.k!=='ot');
  for(const[i,o]of l.entries()){$('#bar i').style.width=(i+1)/l.length*100+'%';$('#bt').textContent=`Collecting invoice ${i+1} of ${l.length}`;if(!src.has(o.d))src.set(o.d,await PDFLib.PDFDocument.load(await o.d.getData(),{ignoreEncryption:true}));const s=src.get(o.d);
   if(o.k==='am'){if(!o.b){miss++;continue}const[pg]=await doc.copyPages(s,[o.b-1]);doc.addPage(pg);n++}
   else{const A=await page2c(o.d,o.a),r=scan(A.c),cu=cutRow(r),low=cu>0?bbox(r,cu+4,r.H):null;if(!low||low.h<200){miss++;continue}const[pg]=await doc.copyPages(s,[o.a-1]),bx=pg.getCropBox();if(!pg.getRotation().angle)pg.setCropBox(bx.x,bx.y,bx.width,bx.height-cu/SC);doc.addPage(pg);n++}
   await new Promise(r=>setTimeout(r))}
  $('#bar i').style.width='0';$('#bt').textContent='';if(!n)return toast('No invoices were found in these files.');save1(new Blob([await doc.save()],{type:'application/pdf'}),'invoices.pdf');toast(`${pl(n,'invoice')} saved.${miss?` ${pl(miss,'label')} had no invoice.`:''}`)}
 $('#iv').onclick=async()=>{const b=$('#iv');b.disabled=true;try{await invoices()}catch(e){console.error(e);toast('Could not save the invoices from this file.')}b.disabled=false};
 $('#pr').onclick=async()=>{const b=$('#pr');b.disabled=true;try{const r=await pages();if(r){await printImgs(r.out,r.o.pw,r.o.ph);done=true}}catch(e){console.error(e);toast('Something went wrong while preparing the print.')}b.disabled=false;$('#cn').hidden=true;summ()};
 HD.take().then(fs=>{fs=fs.filter(f=>/pdf/i.test(f.type)||/\.pdf$/i.test(f.name));if(fs.length)load(fs)});
 /* LabelKaat installed as an app: "Open with" on a PDF file */
 if('launchQueue'in window)launchQueue.setConsumer(async l=>{if(l.files&&l.files.length)load(await Promise.all(l.files.map(f=>f.getFile())))});
 try{const u=sessionStorage.getItem('lk.us');if(u){$('#us').value=u;sessionStorage.removeItem('lk.us')}}catch(e){}segAll();prev()}

function printImgs(blobs,w,h){return new Promise(res=>{const urls=blobs.map(b=>URL.createObjectURL(b)),st=document.createElement('style'),pa=document.createElement('div');pa.id='pa';
 st.textContent=`#pa{display:none}@media print{@page{size:${w}in ${h}in;margin:0}html,body{margin:0!important;padding:0!important;background:#fff!important}body>*:not(#pa){display:none!important}#pa{display:block!important}#pa .p{width:${w}in;height:calc(${h}in - .02in);overflow:hidden;break-after:page;page-break-after:always}#pa .p:last-child{break-after:auto;page-break-after:auto}#pa img{display:block;width:100%;height:100%;max-width:none}}`;
 pa.innerHTML=urls.map(u=>`<div class="p"><img src="${u}" alt=""></div>`).join('');document.head.appendChild(st);document.body.appendChild(pa);
 const fin=()=>{removeEventListener('afterprint',fin);setTimeout(()=>{st.remove();pa.remove();urls.forEach(u=>URL.revokeObjectURL(u));res()},600)};addEventListener('afterprint',fin);
 Promise.all([...pa.querySelectorAll('img')].map(i=>i.decode().catch(()=>0))).then(()=>{try{window.print()}catch(e){fin()}})})}

function seg(id){const s=$(id);if(!s||s.tagName!=='SELECT'||s.dataset.seg)return;s.dataset.seg=1;const d=document.createElement('div');d.className='seg';d.setAttribute('role','radiogroup');d.setAttribute('aria-label',s.getAttribute('aria-label')||'Options');
 const draw=()=>[...d.children].forEach(b=>b.setAttribute('aria-checked',b.dataset.v===s.value));[...s.options].forEach(o=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','radio');b.dataset.v=o.value;b.textContent=o.textContent;b.onclick=()=>{s.value=o.value;s.dispatchEvent(new Event('input',{bubbles:true}));draw()};d.append(b)});
 s.after(d);s.hidden=true;s.addEventListener('input',draw);s._draw=draw;draw()}
const segAll=()=>['#sz','#nup','#md','#fm','#lv','#ps','#or','#mg','#ec','#al','#bd','#dot','#eye','#ord','#ct','#bl','#pp','#idsz','#idfit'].forEach(seg);

const HD={db:()=>new Promise((r,j)=>{const q=indexedDB.open('lk',1);q.onupgradeneeded=()=>q.result.createObjectStore('h');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)}),
 async put(fs){try{const d=await HD.db(),t=d.transaction('h','readwrite');t.objectStore('h').put(fs,'files');await new Promise((r,j)=>{t.oncomplete=r;t.onerror=j})}catch(e){}},
 async take(){try{const d=await HD.db();return await new Promise(r=>{const t=d.transaction('h','readwrite'),s=t.objectStore('h'),g=s.get('files');g.onsuccess=()=>{s.delete('files');r(g.result||[])};g.onerror=()=>r([])})}catch(e){return[]}}};
function initSmart(){const el=$('#smart');if(!el)return;
 el.innerHTML=`<label class="drop" id="dz">${UP}<input id="file" type="file" multiple accept="application/pdf,image/*"><b>Drop a label PDF or any file</b><span>or choose one from your device. Photos work too.</span></label><div id="sg" aria-live="polite"></div>`;
 const TL={pdf:[['labels.html','crop','Crop labels'],['merge-pdf.html','merge','Merge'],['split-pdf.html','split','Split'],['rotate-pdf.html','rotate','Rotate'],['sign-pdf.html','sign','Stamp & sign'],['compress-pdf.html','zip','Compress'],['pdf-to-image.html','img','To images'],['amazon.html','mk-a','Amazon only'],['flipkart.html','mk-f','Flipkart only']],img:[['image-resizer.html','resize','Resize photo'],['background-remover.html','bg','Remove background'],['compress-image.html','zip','Compress'],['image-converter.html','swap','Convert'],['image-to-pdf.html','i2p','To PDF'],['passport-photo-maker.html','user','Passport photo'],['id-card-print.html','id','ID card print']]};
 const go=u=>location.href=(document.documentElement.lang==='hi'&&!/^hi-/.test(u)?'hi-':'')+u;
 /* a marketplace label PDF needs no question: read the first pages and open the label crop at once */
 const mkts=async fs=>{const c={};if(!await needPdf())return c;for(const f of fs.slice(0,6)){try{const d=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise;for(let i=1;i<=Math.min(d.numPages,4);i++){const t=(await(await d.getPage(i)).getTextContent()).items.map(x=>x.str).join(' ');
   const k=/Tax Invoice\/Bill of Supply|Ship To:|amazon\.in/i.test(t)?'Amazon':/meesho/i.test(t)?'Meesho':(t.includes('Tax Invoice')&&t.includes('Order Id'))||/Ordered through/.test(t)?'Flipkart':'';if(k)c[k]=1}d.destroy()}catch(e){}}return c};
 const show=async fs=>{const pdf=fs.filter(f=>/pdf/i.test(f.type)||/\.pdf$/i.test(f.name)),img=fs.filter(f=>/^image\//.test(f.type));if(!pdf.length&&!img.length)return toast('Only PDF files and photos work here.');
  const kind=pdf.length>=img.length?'pdf':'img',use=kind==='pdf'?pdf:img,[m,...o]=TL[kind];
  if(kind==='pdf'&&!show.menu){$('#sg').innerHTML='<p class="tip">Checking your PDF…</p>';const c=Object.keys(await mkts(use));if(c.length){$('#sg').innerHTML=`<div class="grp found"><h4>${c.join(' + ')} labels found</h4><p class="tip">Opening the label crop…</p><button type="button" class="btn s" id="sgo">Not labels? Show other tools</button></div>`;await HD.put(use);const tm=setTimeout(()=>go('labels.html'),1500);$('#sgo').onclick=()=>{clearTimeout(tm);show.menu=1;show(use).then(()=>show.menu=0)};return}}
  $('#sg').innerHTML=`<div class="grp"><h4>${use.length===1?esc(use[0].name):use.length+(kind==='pdf'?' PDF files':' photos')}. What next?</h4><button type="button" class="btn v" data-u="${m[0]}">${ic(m[1])}${m[2]}</button><div class="tiles">${o.map(([u,i,l])=>`<button type="button" class="tile" data-u="${u}">${ic(i)}${l}</button>`).join('')}</div></div>`;
  $('#sg').onclick=async e=>{const b=e.target.closest('[data-u]');if(b){await HD.put(use);go(b.dataset.u)}}};
 $('#file').onchange=e=>{show([...e.target.files]);e.target.value=''};dropZone($('#dz'),show);
 if(/[?&]shared/.test(location.search))HD.take().then(fs=>fs.length?show(fs):toast('That file did not arrive. Choose it here instead.'))}

function initConnect(){const st=$('#cst');let got=false;const sorry=w=>{const M={none:'No PDF was found on that page.',block:'That website did not allow the PDF to be read.',file:'A PDF saved on your computer cannot be read by the bookmark button.'};$('h1').textContent='The PDF could not be opened';st.innerHTML=(M[w]||'Nothing arrived.')+(w==='file'?' Drop the file in the label tool instead.':' Download the PDF to your device, then drop it in the label tool.')+'<br><a class="btn v" style="margin-top:16px" href="labels.html">Open the label tool</a>'};
 const take=async d=>{if(got)return;got=true;try{let blob=d.blob;if(!blob&&d.b64){const bin=atob(d.b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);blob=new Blob([u],{type:d.type||'application/pdf'})}const f=new File([blob],d.name||'label.pdf',{type:d.type||'application/pdf'});await HD.put([f]);st.textContent='Got it. Opening your file…';location.replace(/^[a-z0-9-]+\.html$/.test(d.to||'')?d.to:'labels.html')}catch(e){got=false;st.textContent='Could not receive the file. Download the PDF and drop it on the next page.'}};
 addEventListener('message',e=>{const d=e.data;if(!d||!['file','none','wait'].includes(d.lk))return;if(e.source!==window&&e.source!==window.opener)return;if(d.lk==='wait'){if(!got)st.textContent='Reading the PDF from the other tab…';return}if(e.source&&e.source!==window){try{e.source.postMessage({lk:'ack'},e.origin)}catch(x){}}if(d.lk==='none'){if(!got){got=true;sorry(d.why)}return}take(d)});
 setTimeout(()=>{if(!got)sorry()},25000)}
/* ---------- Extension page: app install and bookmark button ---------- */
function initExt(){const bm=$('#bm'),say=$('#bms'),ua=navigator.userAgent,mac=/Macintosh|Mac OS X/.test(ua)&&!/iPhone|iPad/.test(ua),ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),android=/Android/i.test(ua),phone=ios||android||(matchMedia('(pointer:coarse)').matches&&!matchMedia('(hover:hover)').matches);
 if(mac)$$('#bookmark kbd').forEach(k=>{if(k.textContent==='Ctrl')k.textContent='⌘ Cmd'});
 const bk=$('#bmk');if(bk)bk.onclick=()=>{const t=$('#bmkt');t.textContent=ios?'In Safari, tap Share, then Add Bookmark. Or tap Add to Home Screen for an app icon.':android?'In Chrome, tap the ⋮ menu, then the star at the top. Or tap Add to Home screen for an app icon.':mac?'Press ⌘ Cmd + D now to bookmark LabelKaat. Choose Favourites or the bookmarks bar so it stays in sight.':'Press Ctrl + D now to bookmark LabelKaat. Choose the bookmarks bar so it stays in sight.';t.hidden=false};
 if(bm&&phone){$('#bmm').hidden=false;say.hidden=true}
 if(bm){bm.addEventListener('click',e=>{e.preventDefault();const d=$('#bmd');d.classList.remove('go');void d.offsetWidth;d.classList.add('go');say.textContent='Drag this button, do not click it. Hold it and drop it on the bookmarks bar at the top of Chrome.'});
  bm.addEventListener('dragend',()=>{say.textContent='If the button is on your bookmarks bar now, open a label PDF and click it there.'});
  $('#bmc').onclick=async()=>{const u=bm.href;try{await navigator.clipboard.writeText(u)}catch(e){const a=document.createElement('textarea');a.value=u;document.body.append(a);a.select();document.execCommand('copy');a.remove()}toast('Code copied. Paste it as the bookmark address.')}}}
/* ---------- Card Maker ---------- */
function initCards(){const SUG=[['Honest review','Enjoyed your order?','Please leave an honest review. Thank you!'],['Thank you','Thank you!','We pack every order with care.'],['Need help?','Need help?','Message us before returning. We will fix it.'],['Storage tip','Storage tip','Keep in a cool, dry place. Seal the pack after use.']];
 let cur={...(cards().find(c=>c.id===activeId())||cards()[0])},t;
 $('#app').innerHTML=`<div class="box"><div class="body"><div>
 <h4>Style</h4><div class="gal" id="gal"></div>
 <div class="grp"><h4>Words</h4><div class="chips" id="chips"></div>
 <label class="f" for="ti">Heading</label><input id="ti" type="text"><label class="f" for="ms">Message</label><input id="ms" type="text"><label class="f" for="br">Shop name (optional)</label><input id="br" type="text"><label class="f" for="of">Offer line (optional)</label><input id="of" type="text" placeholder="Use code THANKS10 on your next order">
 <div class="row"><div><label class="f" for="bd">Badge</label><select id="bd"><option value="">None</option><option>★</option><option>♥</option><option>✓</option></select></div><div><label class="f" for="al">Align</label><select id="al"><option value="center">Center</option><option value="left">Left</option></select></div></div>
 <label class="f" for="sz">Text size</label><input id="sz" type="range" min=".6" max="1.4" step=".05"><label class="f" for="h">Card height: <span id="hv"></span> in</label><input id="h" type="range" min=".7" max="2.5" step=".1"></div>
 <div class="grp"><h4>QR code on the card</h4><label class="f" for="qr">Link for the QR code (optional)</label><input id="qr" type="url" placeholder="https://" inputmode="url"><div class="chips" id="qch"><button type="button" data-q="https://wa.me/91">WhatsApp</button><button type="button" data-q="https://instagram.com/">Instagram</button><button type="button" data-q="https://">Review page</button></div><label class="f" for="qt">Words under the QR code</label><input id="qt" type="text" placeholder="Scan me"><p class="tip">Test the QR code with your phone camera before printing many cards. Colour designs print in shades of grey on thermal printers.</p></div>
 <div class="grp"><label class="sw"><input id="hm" type="checkbox">Use my own HTML code instead</label><div id="hw" hidden><textarea id="hc" aria-label="Your HTML code" spellcheck="false" placeholder='<div style="border:2px solid #000;border-radius:12px;padding:10px;text-align:center"><b>Thank you!</b><br>Please leave an honest review.</div>'></textarea><p class="tip">Use inline CSS only. Images must be data: URLs. Works best in Chrome.</p></div></div>
 <div class="grp"><label class="f" for="nm">Card name</label><input id="nm" type="text"><div class="acts"><button class="btn v" id="sv">Save changes</button><button class="btn" id="sn">Save as new</button></div></div></div>
 <div><div class="pv"><img id="pv" alt="Card preview"><small>Preview at 4 inch width. It is placed under the label.</small></div>
 <div class="grp"><h4>Saved cards</h4><div id="list"></div><div class="acts"><button class="btn s" id="ex">Export backup</button><label class="btn s" style="cursor:pointer">Import backup<input id="im" type="file" accept="application/json" hidden></label></div><p class="tip">Cards stay in this browser. The card marked Default is preselected in the crop tools. Amazon and Flipkart do not allow asking for only 5-star reviews or rewarding reviews, so keep the wording honest.</p></div></div></div></div>`;
 const F=['ti','ms','br','of','qr','qt','bd','al','sz','h','nm','hc'];addJs('lib/qr.js').then(()=>draw()).catch(()=>0);
 $('#qch').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;const i=$('#qr');i.value=b.dataset.q;if(!$('#qt').value)$('#qt').value=(window.trHi||String)(b.dataset.q==='https://'?'Scan to review':/wa\.me/.test(b.dataset.q)?'Chat with us':'Follow us');i.focus();i.setSelectionRange(i.value.length,i.value.length);read();draw()};
 const fill=()=>{F.forEach(i=>$('#'+i).value=cur[i==='nm'?'name':i==='hc'?'html':i]??'');['#al','#bd'].forEach(i=>$(i)&&$(i)._draw&&$(i)._draw());$('#hm').checked=cur.mode==='html';$('#hw').hidden=cur.mode!=='html'};
 const read=()=>{F.forEach(i=>{const v=$('#'+i).value,k=i==='nm'?'name':i==='hc'?'html':i;cur[k]=['sz','h'].includes(i)?+v:v});cur.mode=$('#hm').checked?'html':'design';$('#hw').hidden=cur.mode!=='html';$('#hv').textContent=cur.h};
 function draw(){clearTimeout(t);t=setTimeout(async()=>{await document.fonts.load('700 20px Hind');$('#pv').src=(await cardCanvas(cur,3.88,cur.h,150)).toDataURL();
  $('#gal').innerHTML='';Object.keys(STY).forEach(k=>{const c=mk(320,Math.round(320*cur.h/3.88)),x=c.getContext('2d');drawCard(x,c.width,c.height,{...cur,style:k},.27);if(k===cur.style&&cur.mode!=='html')c.className='on';const nm=(window.trHi||String)({classic:'Classic',dark:'Dark',soft:'Soft grey',lines:'Lines',kraft:'Kraft paper',gold:'Black & gold',confetti:'Confetti',band:'Side band'}[k]||k);c.title=nm;c.setAttribute('role','button');c.setAttribute('aria-label',nm);c.tabIndex=0;c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();c.click()}};c.onclick=()=>{cur.style=k;cur.mode='design';fill();draw()};$('#gal').appendChild(c)})},100)}
 function list(){const a=activeId();$('#list').innerHTML=cards().map(c=>`<div class="saved"><b>${esc(c.name)}</b>${c.id===a?'<em>Default</em>':`<button class="btn s" data-u="${c.id}">Make default</button>`}<button class="btn s" data-e="${c.id}">Edit</button><button class="btn s" data-d="${c.id}">Delete</button></div>`).join('')}
 $('#chips').innerHTML=SUG.map((s,i)=>`<button data-i="${i}">${s[0]}</button>`).join('');
 $('#chips').onclick=e=>{const s=SUG[e.target.dataset.i];if(s){cur.ti=s[1];cur.ms=s[2];fill();draw()}};
 document.querySelectorAll('#app input,#app select,#app textarea').forEach(e=>e.addEventListener('input',()=>{read();draw()}));
 const save=nw=>{read();if(cur.html)cur.html=cleanHtml(cur.html);cur.name=(cur.name||'').trim()||'My card';const all=cards();if(nw||!cur.id||!all.some(c=>c.id===cur.id)){cur.id='c'+Date.now();all.push({...cur})}else all[all.findIndex(c=>c.id===cur.id)]={...cur};cur.name=cur.name||'My card';LS.set('lk.cards',all);LS.set('lk.active',cur.id);list();fill();toast('Card saved')};
 $('#sv').onclick=()=>save(false);$('#sn').onclick=()=>save(true);
 $('#list').onclick=e=>{const d=e.target.dataset;let all=cards();if(d.u)LS.set('lk.active',d.u);if(d.e){cur={...all.find(c=>c.id===d.e)};fill();draw()}
  if(d.d&&all.length>1){all=all.filter(c=>c.id!==d.d);LS.set('lk.cards',all);if(activeId()===d.d)LS.set('lk.active',all[0].id)}list()};
 $('#ex').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(cards(),null,1)],{type:'application/json'}));a.download='labelkaat-cards.json';a.click()};
 $('#im').onchange=async e=>{try{const v=JSON.parse(await e.target.files[0].text());if(Array.isArray(v)&&v.length&&v.every(c=>c&&c.id&&c.name)){v.forEach(c=>{if(c.html)c.html=cleanHtml(c.html)});LS.set('lk.cards',v);LS.set('lk.active',v[0].id);list();toast('Cards imported')}else throw 0}catch(x){toast('That file is not a card backup.')}};
 segAll();fill();read();draw();list()}
/* Each engine is kept on this site. The internet copy is a spare, the same version, used only if the site's own file is missing */
const PDFJS=['./lib/','https://cdn.jsdelivr.net/npm/pdfjs-dist@6.2.108/build/'],LIBS={lib:['lib/pdf-lib.min.js','https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js','https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js']};
const addJs=u=>new Promise((r,j)=>{const e=document.createElement('script');e.src=u;e.onload=r;e.onerror=j;document.head.appendChild(e)});
async function needPdf(){if(window.pdfjsLib)return true;for(const b of PDFJS)try{const m=await import(b+'pdf.min.mjs');window.pdfjsLib=m;m.GlobalWorkerOptions.workerSrc=new URL(b+'pdf.worker.min.mjs',document.baseURI).href;return true}catch(e){}return false}
async function need(k){for(const u of LIBS[k])try{await addJs(u);return u}catch(e){}return null}
(async()=>{site();const fail=()=>{$('#app').innerHTML='<div class="box"><p><b>The PDF engine could not load.</b> Check your internet connection and reload this page.</p></div>'};
 if(['amazon','flipkart','meesho','labels'].includes(PAGE)){if(!await needPdf()||!await need('lib'))return fail();initCrop(PAGE==='labels'?'auto':PAGE);if(/from=extension/.test(location.search))toast('The extension could not read that PDF. Drop it here instead.')}
 if(PAGE==='home'||PAGE==='tools')initSmart();if(PAGE==='connect')initConnect();if(PAGE==='ext')initExt();if(PAGE==='cards')initCards()})();
