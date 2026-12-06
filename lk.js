'use strict';
const $=(s,r=document)=>r.querySelector(s),SC=4,FF='Hind,"Noto Sans Devanagari",Arial,sans-serif',PAGE=document.body.dataset.page;
const TOOLS=[
{id:'amazon',u:'amazon.html',n:'Amazon',s:'am',d:'Crop Amazon labels and print the item details under each label.'},
{id:'flipkart',u:'flipkart.html',n:'Flipkart',s:'fk',d:'Keep only the label and drop the invoice half of the page.'},
{id:'meesho',u:'meesho.html',n:'Meesho',s:'ms',d:'Automatic crop for Meesho label PDFs.'},
{id:'cards',u:'card-maker.html',n:'Card Maker',e:'🎴',d:'Design a review or thank-you card once, save it, reuse it on every label.'},
{id:'merge',u:'merge-pdf.html',n:'Merge PDF',e:'🧩',d:'Combine many PDFs into one file, right in your browser.'}];
const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function toast(m){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=m;t.className='show';clearTimeout(toast.t);toast.t=setTimeout(()=>t.className='',4000)}
const SYM='<svg width="0" height="0" style="position:absolute"><defs><symbol id="s-am" viewBox="0 0 40 40"><rect width="40" height="40" rx="10" fill="#fff" stroke="#E1E4F3"/><text x="20" y="21" text-anchor="middle" font-family="Arial" font-weight="700" font-size="10" fill="#111">amazon</text><path d="M9 27c7 5 15 5 22 0" stroke="#FF9900" stroke-width="3" fill="none" stroke-linecap="round"/></symbol><symbol id="s-fk" viewBox="0 0 40 40"><rect width="40" height="40" rx="10" fill="#2874F0"/><path d="M13 29V11h14l-2 5h-7v3h6l-2 5h-4v5z" fill="#FFE11B"/></symbol><symbol id="s-ms" viewBox="0 0 40 40"><rect width="40" height="40" rx="10" fill="#9F2089"/><text x="20" y="25" text-anchor="middle" font-family="Arial" font-weight="700" font-size="9" fill="#fff">meesho</text></symbol></defs></svg>';
function site(){document.head.insertAdjacentHTML('beforeend','<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800&family=Hind:wght@400;500;700&display=swap" rel="stylesheet">');
 document.body.insertAdjacentHTML('afterbegin',SYM);
 $('header').insertAdjacentHTML('afterbegin',`<div class="nv"><a class="logo" href="index.html">Label<i>Kaat</i></a><nav>${TOOLS.map(t=>`<a href="${t.u}"${t.id===PAGE?' class="on"':''}>${t.n}</a>`).join('')}</nav><button class="tg" id="tg" aria-label="Switch between dark and light mode"></button></div>`);
 const tg=$('#tg'),sy=()=>tg.textContent=document.documentElement.dataset.theme==='dark'?'☀️':'🌙';sy();tg.onclick=()=>{const n=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=n;try{localStorage.setItem('lk.theme',n)}catch(e){}sy()};
 document.body.insertAdjacentHTML('beforeend','<footer><div class="w">Created with ♥ in India by <a href="https://github.com/sureshbafana" rel="author">Suresh Bafana</a><br><a href="about.html">About</a> · <a href="privacy.html">Privacy</a> · <a href="contact.html">Contact</a><br>LabelKaat: free tools for Indian online sellers, new tools added regularly. Independent, not affiliated with Amazon, Flipkart or Meesho. Your files never leave your browser.</div></footer>');
 addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>e.preventDefault());const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('in')));document.querySelectorAll('.rv').forEach(e=>{if(e.getBoundingClientRect().top>innerHeight)e.classList.add('rvh');io.observe(e)});const st=$('.stage');if(st)addEventListener('mousemove',e=>{st.style.transform=`perspective(900px) rotateY(${(e.clientX/innerWidth-.5)*14}deg) rotateX(${-(e.clientY/innerHeight-.5)*10}deg)`});const g=$('#grid');if(g)g.innerHTML=TOOLS.map(t=>`<a class="c" href="${t.u}"><div class="ic">${t.s?`<svg><use href="#s-${t.s}"/></svg>`:t.e}</div><h3>${t.n}${t.s?' Label Crop':''}</h3><p>${t.d}</p></a>`).join('')}
const LS={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const DEF=[{id:'c1',name:'Honest review',mode:'design',style:'classic',ti:'Enjoyed your order?',ms:'Please leave an honest review. Thank you!',br:'',bd:'★',al:'center',sz:1,h:1.1},{id:'c2',name:'Thank you',mode:'design',style:'dark',ti:'Thank you!',ms:'We pack every order with care.',br:'',bd:'',al:'center',sz:1,h:1.1}];
const cards=()=>LS.get('lk.cards',DEF),activeId=()=>LS.get('lk.active','c1');
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,w,h);x.imageSmoothingQuality='high';return c};
const STY={classic:{bg:'#fff',fg:'#000',b:1,r:14},dark:{bg:'#000',fg:'#fff',b:0,r:14},soft:{bg:'#e9e9e9',fg:'#000',b:0,r:24},lines:{bg:'#fff',fg:'#000',b:2,r:0}};
function wrap(x,t,w){const out=[];let l='';for(const wd of t.split(' ')){const m=l?l+' '+wd:wd;if(x.measureText(m).width>w&&l){out.push(l);l=wd}else l=m}out.push(l);return out}
function drawCard(x,W,H,c,u){const s=STY[c.style]||STY.classic;x.save();x.fillStyle=s.bg;x.beginPath();x.roundRect(0,0,W,H,s.r*u);x.fill();x.strokeStyle=s.fg;x.lineWidth=2.5*u;
 if(s.b===1){x.beginPath();x.roundRect(1.5*u,1.5*u,W-3*u,H-3*u,s.r*u);x.stroke()}
 if(s.b===2){x.beginPath();x.moveTo(0,2*u);x.lineTo(W,2*u);x.moveTo(0,H-2*u);x.lineTo(W,H-2*u);x.stroke()}
 x.fillStyle=s.fg;const p=W*.05,tw=W-2*p,al=c.al||'center',X=al==='center'?W/2:p,ti=(c.bd?c.bd+' ':'')+(c.ti||'');x.textAlign=al;x.textBaseline='top';
 for(let f=Math.min(W*.07,H*.3)*(c.sz||1);f>8;f-=2){const m=f*.62;x.font=`700 ${f}px ${FF}`;const a=wrap(x,ti,tw);x.font=`400 ${m}px ${FF}`;const b=wrap(x,c.ms||'',tw),h=a.length*f*1.2+b.length*m*1.35+(c.br?m*1.7:0)+f*.3;
  if(h<=H-p||f<=10){let y=(H-h)/2;x.font=`700 ${f}px ${FF}`;a.forEach(l=>{x.fillText(l,X,y);y+=f*1.2});y+=f*.3;x.font=`400 ${m}px ${FF}`;b.forEach(l=>{x.fillText(l,X,y);y+=m*1.35});if(c.br){x.font=`700 ${m}px ${FF}`;x.fillText(c.br,X,y+m*.3)}break}}x.restore()}
async function cardCanvas(c,wi,hi,dpi){const W=Math.round(wi*dpi),H=Math.round(hi*dpi),cv=mk(W,H),x=cv.getContext('2d');
 if(c.mode!=='html'){drawCard(x,W,H,c,dpi/300);return cv}
 const d=document.createElement('div');d.innerHTML=c.html||'';d.setAttribute('style',`width:${wi*96}px;height:${hi*96}px;box-sizing:border-box;overflow:hidden;font-family:Arial,sans-serif;color:#000;background:#fff`);
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${wi*96} ${hi*96}"><foreignObject width="100%" height="100%">${new XMLSerializer().serializeToString(d)}</foreignObject></svg>`;
 await new Promise(r=>{const im=new Image();im.onload=()=>{x.drawImage(im,0,0,W,H);r()};im.onerror=r;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});return cv}
/* ---------- PDF label engine ---------- */
async function page2c(d,n){const p=await d.getPage(n),vp=p.getViewport({scale:SC}),c=mk(Math.ceil(vp.width),Math.ceil(vp.height));await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;return{c,p,vp}}
function scan(c){const W=c.width,H=c.height,d=c.getContext('2d').getImageData(0,0,W,H).data,cnt=new Int32Array(H),mn=new Int32Array(H).fill(W),mx=new Int32Array(H).fill(-1);
 for(let y=0;y<H;y++){let o=y*W*4;for(let x=0;x<W;x++,o+=4)if(d[o]+d[o+1]+d[o+2]<600){cnt[y]++;if(x<mn[y])mn[y]=x;if(x>mx[y])mx[y]=x}}return{W,H,cnt,mn,mx}}
function bbox(s,y0,y1){let a=s.W,b=-1,t=-1,u=-1;for(let y=y0;y<y1;y++)if(s.cnt[y]){if(t<0)t=y;u=y;a=Math.min(a,s.mn[y]);b=Math.max(b,s.mx[y])}return{x:a,y:t,w:b-a+1,h:u-t+1}}
function cut(c,b,p=6){const o=mk(b.w+2*p,b.h+2*p);o.getContext('2d').drawImage(c,b.x,b.y,b.w,b.h,p,p,b.w,b.h);return o}
async function blank(p){const vp=p.getViewport({scale:.4}),c=mk(Math.ceil(vp.width),Math.ceil(vp.height));await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]<600)n++;return n<30}
async function kind(p){const t=(await p.getTextContent()).items.map(i=>i.str).join(' ');if(t.includes('Tax Invoice/Bill of Supply'))return'ai';if(t.trim().length<40)return await blank(p)?'bl':'al';if(/Ship To:|amazon\.in/i.test(t)&&!t.includes('Tax Invoice'))return'al';if(/meesho/i.test(t))return'ms';return t.includes('Tax Invoice')&&t.includes('Order Id')?'fk':'ot'}
async function invBox(p,vp,s){const H=vp.height/SC;let top,bot;for(const it of(await p.getTextContent()).items){const q=it.str.trim();if(top==null&&q.startsWith('Sl.'))top=it.transform[5]+it.height;if(q.startsWith('Authorized Signatory'))bot=it.transform[5]-it.height*.2}
 if(top==null||bot==null)return bbox(s,0,s.H);return bbox(s,Math.max(0,(H-top-3)*SC|0),Math.min(s.H,(H-bot+7)*SC|0))}
async function content(o,withInv){if(o.sample)return sampleCanvas(o.p);const A=await page2c(o.d,o.a),s=scan(A.c);let b;
 if(o.k==='am'){const all=bbox(s,0,s.H);let cu=-1;for(let y=s.H*.35|0;y<s.H*.6;y++)if(s.cnt[y]>.85*all.w){cu=y;break}b=bbox(s,0,cu>0?cu-2:s.H)}
 else{let cu=-1;for(let y=0;y<s.H*.5;y++)if(s.cnt[y]&&s.mx[y]-s.mn[y]>.7*s.W){cu=y;break}b=bbox(s,0,cu>0?cu:s.H)}
 if(b.w<20||b.h<20)return null;const lab=cut(A.c,b);if(o.k!=='am'||!o.b||!withInv)return lab;
 const B=await page2c(o.d,o.b),inv=cut(B.c,await invBox(B.p,B.vp,scan(B.c)),4),w=lab.width,hi=Math.round(inv.height*w/inv.width),g=Math.round(w*.05),c=mk(w,lab.height+g+hi),x=c.getContext('2d');
 x.drawImage(lab,0,0);x.setLineDash([16,10]);x.lineWidth=3;x.beginPath();x.moveTo(0,lab.height+g/2);x.lineTo(w,lab.height+g/2);x.stroke();x.drawImage(inv,0,lab.height+g,w,hi);return c}
async function compose(ct,o,dpi){const W=Math.round(o.w*dpi),H=Math.round(o.h*dpi),m=Math.round(dpi*(o.w<5?.06:.25)),c=mk(W,H),x=c.getContext('2d'),ar=ct.height/ct.width,ch=o.card?Math.min((o.card.h||1.1)*dpi,H*.25)|0:0,avail=H-2*m-(ch?ch+m*.8:0);
 let w=Math.min(W-2*m,4*dpi*o.k),h=w*ar;if(h>avail){h=avail;w=h/ar}x.drawImage(ct,(W-w)/2,m,w,h);
 if(ch){const k=dpi+'|'+W+'|'+ch;o.cc=o.cc||{};o.cc[k]=o.cc[k]||await cardCanvas(o.card,(W-2*m)/dpi,ch/dpi,dpi);x.drawImage(o.cc[k],m,Math.min(H-m-ch,m+h+m*1.2))}return c}
const SZ={'4×6 in (thermal)':[4,6],'100×150 mm':[3.937,5.906],'A6':[4.13,5.83],'A5':[5.83,8.27],'A4':[8.27,11.69],'Letter':[8.5,11],'Custom size':[0,0]};
function sampleCanvas(p){const c=mk(900,p==='amazon'?1250:1100),x=c.getContext('2d'),N={amazon:'#FF9900',flipkart:'#2874F0',meesho:'#9F2089'}[p];x.fillStyle=N;x.fillRect(0,0,900,70);x.fillStyle='#fff';x.font='700 38px Arial';x.fillText('SAMPLE · '+p.toUpperCase(),30,50);x.fillStyle='#12163B';for(let i=0;i<46;i++)x.fillRect(40+i*18,110,i%3?7:13,230);
 x.font='700 34px Arial';x.fillText('AWB 1234567890',40,390);x.font='34px Arial';['Ship To:','Sample Customer','12, Demo Street, Bikaner','Rajasthan 334001','PREPAID · 0.50 kg'].forEach((t,i)=>x.fillText(t,40,460+i*52));x.strokeStyle='#12163B';x.lineWidth=4;x.strokeRect(20,90,860,770);
 if(p==='amazon'){x.fillRect(40,900,820,3);x.font='28px Arial';['Item: Bikaneri Bhujia 500g · Qty 1','Item: Papad 400g · Qty 2'].forEach((t,i)=>x.fillText(t,40,960+i*50))}return c}
function initCrop(p){const PL={amazon:['am','Amazon'],flipkart:['fk','Flipkart'],meesho:['ms','Meesho']},[K,NM]=PL[p],S=LS.get('lk.set',{});let files=[],idx=0,t,stop=false,done=false;
 $('#app').innerHTML=`<div class="box"><div class="body"><div>
 <ol class="stp" id="stp"><li>1 Add PDF</li><li>2 Check preview</li><li>3 Print</li></ol><label class="drop" id="dz"><svg class="up" viewBox="0 0 48 48" width="46" height="46"><path d="M12 6h18l8 8v28H12z" fill="#fff" stroke="#6A4CFF" stroke-width="2.5"/><path d="M24 36V22m-6 6l6-6 6 6" stroke="#22E3A5" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><input id="file" type="file" accept="application/pdf" multiple><b>Drop ${NM} PDF labels here</b><span>or click to choose files. Nothing is uploaded.</span></label>
 <div id="fl"></div><p id="sum" aria-live="polite"></p><button class="btn o s" id="smp">Try with a sample label</button>
 <div class="grp"><h4>Paper</h4><label class="f" for="sz">Print size</label><select id="sz">${Object.keys(SZ).map(k=>`<option>${k}</option>`).join('')}</select>
 <div class="row" id="cu" hidden><div><label class="f" for="cw">Width (mm)</label><input id="cw" type="number" value="100"></div><div><label class="f" for="ch">Height (mm)</label><input id="ch" type="number" value="150"></div></div>
 <label class="f" for="k">Label size on page: <span id="kv">100</span>%</label><input id="k" type="range" min="60" max="180" value="100" style="width:100%;accent-color:#6A4CFF">
 ${p==='amazon'?'<label class="sw"><input id="inv" type="checkbox" checked>Add item details under the label</label>':''}
 <label class="sw"><input id="inc" type="checkbox"${p==='meesho'?' checked':''}>Also include pages I don’t recognise (auto crop)</label></div>
 <div class="grp"><label class="sw"><input id="on" type="checkbox">Add my saved card under the label</label><div id="cf" hidden><label class="f" for="cs">Card</label><select id="cs"></select><p class="tip"><a href="card-maker.html">Create or edit cards</a>. They are saved in this browser.</p></div></div>
 <div class="acts"><button class="btn v" id="pr" disabled>Print now</button><button class="btn" id="dl" disabled>Download PDF</button><button class="btn o" id="cn" hidden>Cancel</button></div><div id="bar"><i></i></div><p class="tip" id="bt"></p><p class="tip">Print dialog tip: set Margins to None, Scale to 100%, and pick the same paper size you chose here.</p></div>
 <div class="pv"><img id="pv" alt="Print preview"><div class="nav2"><button class="btn o s" id="pp" aria-label="Previous label">◀</button><span id="pc"></span><button class="btn o s" id="pq" aria-label="Next label">▶</button></div><label class="sw" style="justify-content:center"><input id="sk" type="checkbox">Skip this label</label><small id="pn"></small></div></div></div>`;
 $('#cs').innerHTML=cards().map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('');$('#cs').value=activeId();
 if(S.sz&&SZ[S.sz])$('#sz').value=S.sz;if(S.k)$('#k').value=S.k;if(S.cw)$('#cw').value=S.cw;if(S.ch)$('#ch').value=S.ch;if($('#inv')&&S.inv===false)$('#inv').checked=false;
 const all=()=>files.flatMap(f=>f.orders),match=o=>o.k===K||($('#inc').checked&&o.k==='ot'),vlist=()=>all().filter(match),cur=()=>vlist().filter(o=>!o.skip),withInv=()=>!$('#inv')||$('#inv').checked;
 function opts(){let[w,h]=SZ[$('#sz').value];if(!w){w=($('#cw').value||100)/25.4;h=($('#ch').value||150)/25.4}return{w,h,k:$('#k').value/100,card:$('#on').checked?cards().find(c=>c.id===$('#cs').value)||null:null}}
 function ph(){const c=mk(800,1150),x=c.getContext('2d');x.fillStyle='#12163B';for(let i=0;i<40;i++)x.fillRect(40+i*17,40,i%3?6:12,230);x.fillStyle='#E1E4F3';[[320,420],[380,300],[440,520]].forEach(([y,w])=>x.fillRect(40,y,w,28));x.fillStyle='#5B6286';x.font='700 44px Arial';x.fillText('Your label',40,330);x.fillRect(40,640,720,3);for(let y=690;y<1100;y+=50)x.fillRect(40,y,y%100?560:680,18);return c}
 const fl=()=>$('#fl').innerHTML=files.map((f,i)=>`<div class="fc"><span>${esc(f.name)}</span><em>${f.orders.length}</em><button data-x="${i}" aria-label="Remove file">✕</button></div>`).join('');
 function summ(){const n=cur().length,v=vlist().length,oth=all().length-v;$('#sum').textContent=!files.length?'':n?`${n} ${NM} labels ready${v>n?` (${v-n} skipped)`:''}.${oth?` ${oth} other pages ignored.`:''}`:oth?`No ${NM} labels found. ${oth} pages look like another marketplace: use that tool from the menu.`:'No labels found in these files.';$('#pr').disabled=$('#dl').disabled=!n;$('#pr').classList.toggle('pulse',!!n&&!done);[...$('#stp').children].forEach((l,i)=>l.className=i<(n?1:0)+(done?1:0)?'done':i===(n?(done?2:1):0)?'on':'')}
 function save(){LS.set('lk.set',{sz:$('#sz').value,k:$('#k').value,cw:$('#cw').value,ch:$('#ch').value,inv:$('#inv')?$('#inv').checked:true})}
 function prev(){clearTimeout(t);t=setTimeout(async()=>{await document.fonts.load('700 20px Hind');const v=vlist();idx=Math.max(0,Math.min(idx,v.length-1));const o=v[idx];if(o&&o.pc===undefined){o.pc=await content(o,withInv());if(!o.pc)o.skip=true}const op=opts();
  $('#pv').src=(await compose(o&&o.pc?o.pc:ph(),op,80)).toDataURL();$('#pn').textContent=`${op.w.toFixed(1)} × ${op.h.toFixed(1)} in`;$('#pc').textContent=v.length?`Label ${idx+1} of ${v.length}`:'Sample layout';
  $('#sk').checked=!!(o&&o.skip);$('#sk').disabled=!o;$('#pp').disabled=idx<1;$('#pq').disabled=idx>=v.length-1;$('#kv').textContent=$('#k').value;$('#cu').hidden=$('#sz').value!=='Custom size';$('#cf').hidden=!$('#on').checked;save();summ()},120)}
 async function load(list){$('#sum').textContent='Reading your PDFs…';
  for(const f of list){try{const d=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise,ks=[],orders=[];for(let i=1;i<=d.numPages;i++)ks.push(await kind(await d.getPage(i)));
   for(let i=0;i<ks.length;i++){const k=ks[i];if(k==='ai'||k==='bl')continue;if(k==='al'){const b=ks[i+1]==='ai'?i+2:0;orders.push({d,a:i+1,b,k:'am'});if(b)i++}else orders.push({d,a:i+1,k})}files.push({name:f.name,orders})}
   catch(e){toast(`Could not read ${f.name}. It may be damaged or password protected.`)}}
  done=false;idx=0;fl();prev()}
 async function pages(){await document.fonts.load('700 20px Hind');const o=opts(),l=cur(),out=[];stop=false;$('#cn').hidden=false;
  for(let i=0;i<l.length&&!stop;i++){const ct=await content(l[i],withInv());if(!ct)continue;const c=await compose(ct,o,300);out.push(await new Promise(r=>c.toBlob(r,'image/png')));$('#bar i').style.width=(i+1)/l.length*100+'%';$('#bt').textContent=`Cropping ${i+1} of ${l.length}`;await new Promise(r=>setTimeout(r))}
  $('#cn').hidden=true;$('#bt').textContent='';$('#bar i').style.width='0';return stop?null:{o,out}}
 document.querySelectorAll('#sz,#k,#on,#cs,#cw,#ch,#inc').forEach(e=>e&&e.addEventListener('input',prev));
 if($('#inv'))$('#inv').addEventListener('input',()=>{all().forEach(o=>delete o.pc);prev()});
 $('#pp').onclick=()=>{idx--;prev()};$('#pq').onclick=()=>{idx++;prev()};$('#cn').onclick=()=>{stop=true};
 $('#sk').onchange=()=>{const o=vlist()[idx];if(o)o.skip=$('#sk').checked;prev()};
 $('#fl').onclick=e=>{const i=e.target.dataset.x;if(i!=null){files.splice(i,1);fl();prev()}};
 $('#smp').onclick=()=>{files=files.filter(f=>f.name!=='Sample');files.push({name:'Sample',orders:[{sample:true,p,k:K}]});idx=0;fl();prev()};
 $('#file').onchange=e=>{load([...e.target.files]);e.target.value=''};const dz=$('#dz');['dragover','dragenter'].forEach(v=>dz.addEventListener(v,e=>{e.preventDefault();dz.classList.add('on')}));['dragleave','drop'].forEach(v=>dz.addEventListener(v,e=>{e.preventDefault();dz.classList.remove('on')}));
 dz.addEventListener('drop',e=>load([...e.dataTransfer.files].filter(f=>f.type==='application/pdf')));
 $('#dl').onclick=async()=>{const b=$('#dl');b.disabled=true;try{const r=await pages();if(r){const pdf=await PDFLib.PDFDocument.create();for(const bl of r.out){const img=await pdf.embedPng(new Uint8Array(await bl.arrayBuffer())),pg=pdf.addPage([r.o.w*72,r.o.h*72]);pg.drawImage(img,{x:0,y:0,width:r.o.w*72,height:r.o.h*72})}
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([await pdf.save()],{type:'application/pdf'}));a.download=`${p}-labels.pdf`;a.click();done=true;summ();toast(`✓ ${r.out.length} labels ready`)}}catch(e){toast('Something went wrong while making the PDF.')}b.disabled=false};
 $('#pr').onclick=async()=>{const w=window.open('','_blank');if(!w){toast('Pop-ups are blocked. Allow them, or use Download PDF.');return}w.document.write('<p style="font:18px sans-serif;padding:20px">Preparing labels…</p>');
  try{const r=await pages();if(!r){w.close();return}const urls=r.out.map(b=>URL.createObjectURL(b));w.document.open();w.document.write(`<!doctype html><title>Labels</title><style>@page{size:${r.o.w}in ${r.o.h}in;margin:0}html,body{margin:0}html,body{padding:0}.p{width:${r.o.w}in;height:calc(${r.o.h}in - .02in);overflow:hidden;break-after:page;page-break-after:always}.p:last-child{break-after:auto;page-break-after:auto}.p img{display:block;width:100%;height:100%}</style>`+urls.map(u=>`<div class="p"><img src="${u}"></div>`).join(''));w.document.close();await Promise.all([...w.document.images].map(i=>i.decode().catch(()=>0)));w.focus();w.print();done=true;summ();toast(`✓ ${r.out.length} labels ready`)}catch(e){w.close();toast('Something went wrong while preparing the print.')}};
 prev()}
/* ---------- Card Maker ---------- */
function initCards(){const SUG=[['Honest review','Enjoyed your order?','Please leave an honest review. Thank you!'],['Thank you','Thank you!','We pack every order with care.'],['Need help?','Need help?','Message us before returning. We will fix it.'],['Storage tip','Storage tip','Keep in a cool, dry place. Seal the pack after use.']];
 let cur={...(cards().find(c=>c.id===activeId())||cards()[0])},t;
 $('#app').innerHTML=`<div class="box"><div class="body"><div>
 <h4>1. Pick a style</h4><div class="gal" id="gal"></div>
 <div class="grp"><h4>2. Write your card</h4><div class="chips" id="chips"></div>
 <label class="f" for="ti">Heading</label><input id="ti" type="text"><label class="f" for="ms">Message</label><input id="ms" type="text"><label class="f" for="br">Shop name (optional)</label><input id="br" type="text">
 <div class="row"><div><label class="f" for="bd">Badge</label><select id="bd"><option value="">None</option><option>★</option><option>♥</option><option>✓</option></select></div><div><label class="f" for="al">Align</label><select id="al"><option value="center">Center</option><option value="left">Left</option></select></div></div>
 <label class="f" for="sz">Text size</label><input id="sz" type="range" min=".6" max="1.4" step=".05" style="width:100%;accent-color:#6A4CFF"><label class="f" for="h">Card height: <span id="hv"></span> in</label><input id="h" type="range" min=".7" max="2.5" step=".1" style="width:100%;accent-color:#6A4CFF"></div>
 <div class="grp"><label class="sw"><input id="hm" type="checkbox">Use my own HTML code instead</label><div id="hw" hidden><textarea id="hc" spellcheck="false" placeholder='<div style="border:2px solid #000;border-radius:12px;padding:10px;text-align:center"><b>Thank you!</b><br>Please leave an honest review.</div>'></textarea><p class="tip">Use inline CSS only. Images must be data: URLs. Works best in Chrome.</p></div></div>
 <div class="grp"><label class="f" for="nm">Card name</label><input id="nm" type="text"><div class="acts"><button class="btn v" id="sv">Save changes</button><button class="btn o" id="sn">Save as new</button></div></div></div>
 <div><div class="pv"><img id="pv" alt="Card preview"><small>Preview at 4 inch width. It is placed under the label.</small></div>
 <div class="grp"><h4>Saved cards</h4><div id="list"></div><div class="acts"><button class="btn o s" id="ex">Export backup</button><label class="btn o s" style="cursor:pointer">Import backup<input id="im" type="file" accept="application/json" hidden></label></div><p class="tip">Cards stay in this browser. The card marked Default is preselected in the crop tools. Amazon and Flipkart do not allow asking for only 5-star reviews or rewarding reviews, so keep the wording honest.</p></div></div></div></div>`;
 const F=['ti','ms','br','bd','al','sz','h','nm','hc'];
 const fill=()=>{F.forEach(i=>$('#'+i).value=cur[i==='nm'?'name':i==='hc'?'html':i]??'');$('#hm').checked=cur.mode==='html';$('#hw').hidden=cur.mode!=='html'};
 const read=()=>{F.forEach(i=>{const v=$('#'+i).value,k=i==='nm'?'name':i==='hc'?'html':i;cur[k]=['sz','h'].includes(i)?+v:v});cur.mode=$('#hm').checked?'html':'design';$('#hw').hidden=cur.mode!=='html';$('#hv').textContent=cur.h};
 function draw(){clearTimeout(t);t=setTimeout(async()=>{await document.fonts.load('700 20px Hind');$('#pv').src=(await cardCanvas(cur,3.88,cur.h,150)).toDataURL();
  $('#gal').innerHTML='';Object.keys(STY).forEach(k=>{const c=mk(320,Math.round(320*cur.h/3.88)),x=c.getContext('2d');drawCard(x,c.width,c.height,{...cur,style:k},.27);if(k===cur.style&&cur.mode!=='html')c.className='on';c.title=k;c.onclick=()=>{cur.style=k;cur.mode='design';fill();draw()};$('#gal').appendChild(c)})},100)}
 function list(){const a=activeId();$('#list').innerHTML=cards().map(c=>`<div class="saved"><b>${esc(c.name)}</b>${c.id===a?'<em>Default</em>':`<button class="btn o s" data-u="${c.id}">Make default</button>`}<button class="btn o s" data-e="${c.id}">Edit</button><button class="btn o s" data-d="${c.id}">Delete</button></div>`).join('')}
 $('#chips').innerHTML=SUG.map((s,i)=>`<button data-i="${i}">${s[0]}</button>`).join('');
 $('#chips').onclick=e=>{const s=SUG[e.target.dataset.i];if(s){cur.ti=s[1];cur.ms=s[2];fill();draw()}};
 document.querySelectorAll('#app input,#app select,#app textarea').forEach(e=>e.addEventListener('input',()=>{read();draw()}));
 const save=nw=>{read();const all=cards();if(nw||!cur.id||!all.some(c=>c.id===cur.id)){cur.id='c'+Date.now();all.push({...cur})}else all[all.findIndex(c=>c.id===cur.id)]={...cur};cur.name=cur.name||'My card';LS.set('lk.cards',all);LS.set('lk.active',cur.id);list()};
 $('#sv').onclick=()=>save(false);$('#sn').onclick=()=>save(true);
 $('#list').onclick=e=>{const d=e.target.dataset;let all=cards();if(d.u)LS.set('lk.active',d.u);if(d.e){cur={...all.find(c=>c.id===d.e)};fill();draw()}
  if(d.d&&all.length>1){all=all.filter(c=>c.id!==d.d);LS.set('lk.cards',all);if(activeId()===d.d)LS.set('lk.active',all[0].id)}list()};
 $('#ex').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(cards(),null,1)],{type:'application/json'}));a.download='labelkaat-cards.json';a.click()};
 $('#im').onchange=async e=>{try{const v=JSON.parse(await e.target.files[0].text());if(Array.isArray(v)&&v.length&&v.every(c=>c.id&&c.name)){LS.set('lk.cards',v);LS.set('lk.active',v[0].id);list();toast('Cards imported')}else throw 0}catch(x){toast('That file is not a card backup.')}};
 fill();read();draw();list()}
/* ---------- Merge PDF ---------- */
function initMerge(){let files=[];$('#app').innerHTML=`<div class="box"><label class="drop" id="dz"><input id="file" type="file" accept="application/pdf" multiple><b>Drop PDF files here</b><span>Add as many as you need, then arrange the order.</span></label><div id="list"></div><div class="acts"><button class="btn v" id="go" disabled>Merge and download</button></div></div>`;
 const show=()=>{$('#list').innerHTML=files.map((f,i)=>`<div class="saved"><b>${i+1}. ${f.name}</b><button class="btn o s" data-u="${i}">↑</button><button class="btn o s" data-d="${i}">↓</button><button class="btn o s" data-x="${i}">Remove</button></div>`).join('');$('#go').disabled=files.length<2};
 const add=l=>{files.push(...l.filter(f=>f.type==='application/pdf'));show()};$('#file').onchange=e=>add([...e.target.files]);
 $('#dz').addEventListener('dragover',e=>e.preventDefault());$('#dz').addEventListener('drop',e=>{e.preventDefault();add([...e.dataTransfer.files])});
 $('#list').onclick=e=>{const d=e.target.dataset,sw=(a,b)=>{if(files[b])[files[a],files[b]]=[files[b],files[a]]};if(d.u>0)sw(+d.u,d.u-1);if(d.d!=null)sw(+d.d,+d.d+1);if(d.x!=null)files.splice(d.x,1);show()};
 $('#go').onclick=async()=>{const out=await PDFLib.PDFDocument.create();for(const f of files){const s=await PDFLib.PDFDocument.load(await f.arrayBuffer());(await out.copyPages(s,s.getPageIndices())).forEach(p=>out.addPage(p))}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([await out.save()],{type:'application/pdf'}));a.download='merged.pdf';a.click()}}
const LIBS={pdf:['https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js','https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js'],lib:['lib/pdf-lib.min.js','https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js','https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js']};
const addJs=u=>new Promise((r,j)=>{const e=document.createElement('script');e.src=u;e.onload=r;e.onerror=j;document.head.appendChild(e)});
async function needPdf(){try{const m=await import('./lib/pdf.min.mjs');window.pdfjsLib=m;m.GlobalWorkerOptions.workerSrc=new URL('lib/pdf.worker.min.mjs',document.baseURI).href;return true}catch(e){}
 for(const u of LIBS.pdf)try{await addJs(u);pdfjsLib.GlobalWorkerOptions.workerSrc=u.replace('pdf.min.js','pdf.worker.min.js');return true}catch(e){}return false}
async function need(k){for(const u of LIBS[k])try{await addJs(u);return u}catch(e){}return null}
(async()=>{site();const fail=()=>{$('#app').innerHTML='<div class="box"><b>The PDF engine could not load.</b><p>Please check your internet connection and reload this page.</p></div>'};
 if(['amazon','flipkart','meesho'].includes(PAGE)){if(!await needPdf()||!await need('lib'))return fail();initCrop(PAGE)}
 if(PAGE==='cards')initCards();if(PAGE==='merge'){if(!await need('lib'))return fail();initMerge()}})();
