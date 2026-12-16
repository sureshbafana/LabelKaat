'use strict';
/* LabelKaat home page: the packing belt and the paper picker. Both are plain SVG. */
(()=>{const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Packing belt ---------- */
const sc=q('#scene');if(sc){const all=()=>sc.getAnimations({subtree:true}),speed=r=>all().forEach(a=>a.updatePlaybackRate(r)),sb=q('#stopb');
 sb.onclick=()=>{const s=sc.classList.toggle('still');sb.setAttribute('aria-pressed',s)};if(calm)sb.hidden=true;
 /* tap a parcel: its packing slip pops out */
 qa('.pk1',sc).forEach(g=>g.onclick=()=>{g.classList.toggle('up');clearTimeout(g._t);g._t=setTimeout(()=>g.classList.remove('up'),2600)});
 /* and one shows its slip now and then, when it is clear of the machine */
 if(!calm)setInterval(()=>{if(document.hidden||sc.classList.contains('still')||q('.pk1.up',sc))return;const w=sc.getBoundingClientRect(),g=qa('.pk1',sc).find(x=>{const b=x.getBoundingClientRect(),c=(b.left+b.width/2-w.left-w.width/2)/(w.height/330);return c>215&&c<330});g&&g.onclick()},1500);
 /* the lamp is a second light switch */
 q('#lamp',sc).onclick=()=>q('#tg').click();
 /* the belt hurries when a file is held over the page */
 let t;addEventListener('dragover',()=>{if(!t)speed(4);clearTimeout(t);t=setTimeout(()=>{t=0;speed(1)},350)});
 /* rest when out of sight */
 if('IntersectionObserver'in window)new IntersectionObserver(l=>{const v=l[0].isIntersecting;sc.classList.toggle('still',!v||sb.getAttribute('aria-pressed')==='true')}).observe(sc)}

/* ---------- Paper picker ---------- */
const pp=q('#paper');if(pp){const bars=(x,y,w,h,n)=>{let o='',k=x;while(k<x+w-3){n=(n*73+41)%101;const b=1+n%3,g=1+(n>>2)%3;o+=`<rect x="${k}" y="${y}" width="${b}" height="${h}"/>`;k+=b+g}return`<g fill="#15162C">${o}</g>`},ln=(x,y,w,c='#D5D8E4',h=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}"/>`;
 const lab=(x,y,w,h,s)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#fff" stroke="#15162C" stroke-width="1.2"/>${bars(x+w*.08,y+h*.07,w*.84,h*.2,s)}${ln(x+w*.08,y+h*.36,w*.5,'#15162C',5)}${ln(x+w*.08,y+h*.46,w*.74)}${ln(x+w*.08,y+h*.54,w*.62)}${ln(x+w*.08,y+h*.7,w*.84,'#15162C',1.2)}${ln(x+w*.08,y+h*.77,w*.56)}${ln(x+w*.08,y+h*.85,w*.4)}`;
 const M={roll:{sz:'4×6 in',n:1,t:'One label on each sticker, ready to peel. 100 × 150 mm rolls work too.'},a4:{sz:'A4',n:4,t:''},two:{sz:'A4',n:2,t:''},a5:{sz:'A5',n:1,t:'One large label. Your thank-you card can print under it.'}};let cur='a4',used=1;
 const cells=k=>k==='a4'?[[118,14],[203,14],[118,135],[203,135]].map(([x,y])=>[x+5,y+5,75,111]):k==='two'?[[80,55,113,162],[207,55,113,162]]:[];
 function draw(anim){const m=M[cur],svg=q('svg',pp);let s='';
  if(cur==='roll')s=`<defs><clipPath id="rc"><rect x="110" y="0" width="180" height="212"/></clipPath></defs><g clip-path="url(#rc)"><g class="feed"><rect x="134" y="-190" width="132" height="640" fill="#fff" stroke="#C9CDDC"/>${[-176,8,192].map((y,i)=>lab(142,y,116,174,5+i*4)).join('')}</g></g><path d="M96 212h208a12 12 0 0112 12v34a12 12 0 01-12 12H96a12 12 0 01-12-12v-34a12 12 0 0112-12z" fill="#2A2C49"/><rect x="122" y="209" width="156" height="7" rx="3.500" fill="#0C0D18"/><circle cx="292" cy="242" r="5" fill="#34D3A6"/>`;
  else if(cur==='a5')s=`<rect x="114" y="14" width="172" height="244" rx="3" fill="#fff" stroke="#C9CDDC"/>${lab(130,28,140,170,8)}<rect x="130" y="208" width="140" height="38" rx="7" fill="#15162C"/><text x="200" y="232" font-size="15" font-weight="700" text-anchor="middle" fill="#fff">Thank you!</text>`;
  else{const c=cells(cur);s=cur==='a4'?'<rect x="113" y="9" width="174" height="246" rx="3" fill="#fff" stroke="#C9CDDC"/>':'<rect x="70" y="45" width="260" height="182" rx="3" fill="#fff" stroke="#C9CDDC"/>';
   c.forEach(([x,y,w,h],i)=>{const u=i<used;s+=`<g class="slot" data-i="${i}">${u?`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#ECEEF5" stroke="#8A90AB" stroke-dasharray="4 4"/><text x="${x+w/2}" y="${y+h/2+5}" font-size="13" text-anchor="middle" fill="#565A73">Used</text>`:lab(x,y,w,h,3+i*5)}</g>`})}
  svg.innerHTML=s;svg.classList.toggle('swp',!!anim);q('#pus',pp).hidden=m.n<2;q('#puv',pp).textContent=used;q('#pum',pp).disabled=used<1;q('#pup',pp).disabled=used>=m.n-1;
  q('#pt',pp).textContent=m.n>1?(used?`${used} sticker${used>1?'s are':' is'} already used, so printing starts from sticker ${used+1}.`:`${m.n} labels on every sheet. Cut lines can be printed for plain paper.`):m.t}
 qa('#ppk button',pp).forEach(b=>b.onclick=()=>{cur=b.dataset.p;used=M[cur].n>1?Math.min(used,M[cur].n-1):used;qa('#ppk button',pp).forEach(x=>x.setAttribute('aria-checked',x===b));const s=q('svg',pp);s.classList.remove('swp');void s.getBoundingClientRect();draw(true)});
 q('svg',pp).onclick=e=>{const g=e.target.closest('.slot');if(!g)return;const i=+g.dataset.i,n=M[cur].n;used=i<used?i:Math.min(i+1,n-1);draw()};
 q('#pum',pp).onclick=()=>{used--;draw()};q('#pup',pp).onclick=()=>{used++;draw()};
 q('#pgo',pp).onclick=()=>{const m=M[cur];try{const s=JSON.parse(localStorage.getItem('lk.set')||'{}');s.sz=m.sz;if(m.sz==='A4')s.nup=String(m.n);localStorage.setItem('lk.set',JSON.stringify(s));m.n>1&&used?sessionStorage.setItem('lk.us',used):sessionStorage.removeItem('lk.us')}catch(e){}};
 draw()}
})();
