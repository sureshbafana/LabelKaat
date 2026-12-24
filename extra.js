'use strict';
/* LabelKaat v15: stamp & sign PDF, background remover, premium QR studio. Everything runs in this browser; files are not uploaded. */
(()=>{
const imgOf=f=>new Promise((ok,no)=>{const u=URL.createObjectURL(f),i=new Image();i.onload=()=>{ok(i);setTimeout(()=>URL.revokeObjectURL(u),1000)};i.onerror=()=>{URL.revokeObjectURL(u);no('That image could not be opened.')};i.src=u});
const pngOf=c=>new Promise(r=>c.toBlob(r,'image/png'));
const clear=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* crops away empty (see-through) space around a drawing */
function trim(c,pad=4){const x=c.getContext('2d',{willReadFrequently:true}),{width:W,height:H}=c,d=x.getImageData(0,0,W,H).data;let a=W,b=-1,t=H,u=-1;for(let y=0;y<H;y++)for(let i=0;i<W;i++)if(d[(y*W+i)*4+3]>8){if(i<a)a=i;if(i>b)b=i;if(y<t)t=y;if(y>u)u=y}
 if(b<0)return null;a=Math.max(0,a-pad);t=Math.max(0,t-pad);b=Math.min(W-1,b+pad);u=Math.min(H-1,u+pad);const o=clear(b-a+1,u-t+1);o.getContext('2d').drawImage(c,a,t,b-a+1,u-t+1,0,0,b-a+1,u-t+1);return o}

/* ========== Stamp & sign PDF ========== */
async function initSign(){let file=null,bytes=null,pj=null,n=0,cur=1,mark=null,pos={x:.6,y:.8},sizes=[];
 const today=()=>{const d=new Date();return`${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`};
 const INK={blue:'#1D3FBF',black:'#111111',red:'#C8102E',green:'#1B7F3B'};
 $('#app').innerHTML=`<div class="box">${drop('Drop a PDF to sign or stamp','One PDF at a time. Nothing is uploaded.','application/pdf',false)}<div id="fl"></div>
 <div class="body" id="sgw" hidden><div>
  <div class="grp"><h4>What to add</h4><select id="smode" aria-label="What to add"><option value="draw">Draw signature</option><option value="img">Upload image</option><option value="text">Text stamp</option></select>
   <div id="p-draw"><canvas id="pad" class="pad" width="900" height="300" aria-label="Signature pad. Draw your signature here."></canvas><div class="acts"><button class="btn s" type="button" id="padc">Clear</button><select id="pink" aria-label="Ink colour"><option value="blue">Blue</option><option value="black">Black</option></select></div><p class="tip">Sign with your finger or mouse inside the box.</p></div>
   <div id="p-img" hidden><label class="btn s" style="cursor:pointer">Choose an image<input id="simg" type="file" accept="image/*" hidden></label><label class="sw"><input id="swhite" type="checkbox" checked>Remove white background</label><p class="tip">A photo of your signature or shop stamp on white paper works best.</p></div>
   <div id="p-text" hidden><div class="chips" id="stc"><button type="button">PAID</button><button type="button">RECEIVED</button><button type="button">ORIGINAL</button><button type="button">DUPLICATE</button><button type="button">COPY</button></div><label class="f" for="stt">Stamp text</label><input id="stt" type="text" value="PAID" maxlength="40"><label class="sw"><input id="std" type="checkbox" checked>Add today’s date</label><label class="f" for="stk">Colour</label><select id="stk"><option value="red">Red</option><option value="blue">Blue</option><option value="green">Green</option><option value="black">Black</option></select></div>
  </div>
  <div class="grp"><h4>Size and pages</h4><label class="f" for="ssz">Size: <span id="sszv"></span>% of the page width</label><input id="ssz" type="range" min="8" max="70" step="1" value="28">
   <label class="f" for="swh">Put it on</label><select id="swh"><option value="this">This page</option><option value="all">All pages</option><option value="first">First page</option><option value="last">Last page</option><option value="cus">Only these…</option></select><div id="srw" hidden><label class="f" for="srg">Pages (example: 1-3, 5)</label><input id="srg" type="text"></div></div>
  <div class="acts"><button class="btn v" id="go" disabled>Download signed PDF</button></div>${barHTML}</div>
  <div class="side"><div class="pv"><div class="stage" id="stg"><canvas id="pgc" aria-label="Page preview"></canvas><img id="mark" alt="Your signature or stamp. Drag it to move it." draggable="false" hidden></div><div class="nav2" id="spg"><button class="btn s" id="spp" type="button" aria-label="Previous">${ic('left')}</button><span id="spc"></span><button class="btn s" id="spq" type="button" aria-label="Next">${ic('right')}</button></div><small>Drag the signature or stamp to where it should go.</small></div></div>
 </div></div>`;
 seg('#smode');
 /* signature pad */
 const pad=$('#pad'),px=pad.getContext('2d');let inked=false,last=null;px.lineCap=px.lineJoin='round';
 const pt=e=>{const r=pad.getBoundingClientRect();return[(e.clientX-r.left)*pad.width/r.width,(e.clientY-r.top)*pad.height/r.height]};
 pad.onpointerdown=e=>{try{pad.setPointerCapture(e.pointerId)}catch(x){}last=pt(e);px.strokeStyle=INK[$('#pink').value];px.lineWidth=7;px.beginPath();px.arc(last[0],last[1],3.5,0,7);px.fillStyle=px.strokeStyle;px.fill();inked=true};
 pad.onpointermove=e=>{if(!last)return;const p=pt(e);px.beginPath();px.moveTo(...last);px.lineTo(...p);px.stroke();last=p};
 pad.onpointerup=pad.onpointercancel=()=>{if(last){last=null;build()}};
 $('#padc').onclick=()=>{px.clearRect(0,0,pad.width,pad.height);inked=false;build()};
 $('#pink').oninput=()=>{const d=px.getImageData(0,0,pad.width,pad.height),c=INK[$('#pink').value],[r,g,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));for(let i=0;i<d.data.length;i+=4)if(d.data[i+3]){d.data[i]=r;d.data[i+1]=g;d.data[i+2]=b}px.putImageData(d,0,0);build()};
 /* uploaded image */
 let upl=null;$('#simg').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{upl=await imgOf(f);build()}catch(x){toast(x)}};$('#swhite').oninput=()=>build();
 function fromImage(){if(!upl)return null;const k=Math.min(1,1600/Math.max(upl.width,upl.height)),c=clear(Math.round(upl.width*k),Math.round(upl.height*k)),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(upl,0,0,c.width,c.height);
  if($('#swhite').checked){const d=x.getImageData(0,0,c.width,c.height),p=d.data;for(let i=0;i<p.length;i+=4){const l=.299*p[i]+.587*p[i+1]+.114*p[i+2];p[i+3]=Math.round(p[i+3]*Math.max(0,Math.min(1,(232-l)/42)))}x.putImageData(d,0,0)}return trim(c)}
 /* text stamp */
 function fromText(){const t=$('#stt').value.trim();if(!t)return null;const col=INK[$('#stk').value],dt=$('#std').checked?today():'',f=96,c=clear(10,10);let x=c.getContext('2d');x.font=`700 ${f}px ${FF}`;const w1=x.measureText(t).width;x.font=`600 ${f*.42}px ${FF}`;const w2=dt?x.measureText(dt).width:0,W=Math.ceil(Math.max(w1,w2)+f*.9),H=Math.ceil(f*1.25+(dt?f*.55:0)+f*.35);
  c.width=W;c.height=H;x=c.getContext('2d');x.strokeStyle=x.fillStyle=col;x.globalAlpha=.92;x.lineWidth=f*.07;x.beginPath();x.roundRect(f*.06,f*.06,W-f*.12,H-f*.12,f*.18);x.stroke();x.lineWidth=f*.025;x.beginPath();x.roundRect(f*.17,f*.17,W-f*.34,H-f*.34,f*.12);x.stroke();
  x.textAlign='center';x.textBaseline='alphabetic';x.font=`700 ${f}px ${FF}`;x.fillText(t,W/2,f*.2+f*.98);if(dt){x.font=`600 ${f*.42}px ${FF}`;x.fillText(dt,W/2,f*1.2+f*.52)}return c}
 $('#stc').onclick=e=>{if(e.target.tagName==='BUTTON'){$('#stt').value=e.target.textContent;build()}};['#stt','#std','#stk'].forEach(i=>$(i).addEventListener('input',build));
 const pane=()=>{const m=$('#smode').value;['draw','img','text'].forEach(k=>$('#p-'+k).hidden=k!==m);build()};$('#smode').addEventListener('input',pane);
 async function build(){await document.fonts.load(`700 40px Hind`).catch(()=>0);const m=$('#smode').value;mark=m==='draw'?(inked?trim(pad,6):null):m==='img'?fromImage():fromText();const im=$('#mark');if(mark){im.src=mark.toDataURL();im.hidden=false}else im.hidden=true;place();$('#go').disabled=!(bytes&&mark)}
 /* where the mark sits on the preview */
 function place(){const im=$('#mark'),st=$('#stg'),cv=$('#pgc');if(!mark||!cv.width)return;const W=cv.clientWidth,H=cv.clientHeight,w=W*$('#ssz').value/100,h=w*mark.height/mark.width;pos.x=Math.min(Math.max(pos.x,0),Math.max(0,1-w/W));pos.y=Math.min(Math.max(pos.y,0),Math.max(0,1-h/H));Object.assign(im.style,{width:w+'px',height:h+'px',left:pos.x*W+'px',top:pos.y*H+'px'});$('#sszv').textContent=$('#ssz').value}
 $('#ssz').addEventListener('input',place);addEventListener('resize',place);
 const im=$('#mark');let drag=null;im.onpointerdown=e=>{e.preventDefault();try{im.setPointerCapture(e.pointerId)}catch(x){}drag={x:e.clientX,y:e.clientY,px:pos.x,py:pos.y}};
 im.onpointermove=e=>{if(!drag)return;const cv=$('#pgc');pos.x=drag.px+(e.clientX-drag.x)/cv.clientWidth;pos.y=drag.py+(e.clientY-drag.y)/cv.clientHeight;place()};im.onpointerup=im.onpointercancel=()=>drag=null;
 im.tabIndex=0;im.onkeydown=e=>{const s=e.shiftKey?.05:.01,k={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,-s],ArrowDown:[0,s]}[e.key];if(k){e.preventDefault();pos.x+=k[0];pos.y+=k[1];place()}};
 /* pages */
 $('#swh').addEventListener('input',()=>{$('#srw').hidden=$('#swh').value!=='cus'});seg('#swh');
 async function show(){if(!pj)return;const p=await pj.getPage(cur),v1=p.getViewport({scale:1}),box=Math.min(560,$('#stg').parentElement.clientWidth-40||520),k=box/v1.width,dpr=Math.min(2,devicePixelRatio||1),v=p.getViewport({scale:k*dpr}),cv=$('#pgc');cv.width=Math.ceil(v.width);cv.height=Math.ceil(v.height);cv.style.width=v.width/dpr+'px';cv.style.height=v.height/dpr+'px';
  const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);await p.render({canvasContext:x,viewport:v}).promise;$('#spc').textContent=`Page ${cur} of ${n}`;$('#spp').disabled=cur<2;$('#spq').disabled=cur>=n;$('#spg').hidden=n<2;place()}
 $('#spp').onclick=()=>{cur--;show()};$('#spq').onclick=()=>{cur++;show()};
 wire(/pdf/i,async fs=>{const f=fs[0];if(!f)return;if(!await pdfLib()||(!window.pdfjsLib&&!await needPdf()))return toast('Could not load the PDF engine. Check your internet and reload.');
  try{bytes=await readB(f);const d=await PDFLib.PDFDocument.load(bytes);pj=await pdfjsLib.getDocument({data:bytes.slice()}).promise;n=pj.numPages;cur=1;file=f;$('#fl').innerHTML=`<div class="fc"><span>${esc(f.name)}</span><em>${n===1?'1 page':n+' pages'}</em></div>`;$('#sgw').hidden=false;void d;await show();build()}
  catch(e){toast(/encrypt/i.test(e&&e.message)?'This PDF has a password. Remove the password first.':'Could not read this PDF. It may be damaged.')}});
 $('#go').onclick=async()=>{const b=$('#go');b.disabled=true;try{const d=await PDFLib.PDFDocument.load(bytes),ps=d.getPages(),w=$('#swh').value,N=ps.length;let idx=w==='all'?ps.map((_,i)=>i):w==='first'?[0]:w==='last'?[N-1]:w==='this'?[cur-1]:parseRanges($('#srg').value,N).flat();idx=[...new Set(idx)];if(!idx.length)throw'Type the pages you want';
   const img=await d.embedPng(await readB(await pngOf(mark))),fw=$('#ssz').value/100,ar=mark.height/mark.width;
   idx.forEach((i,k)=>{const pg=ps[i],cb=pg.getCropBox(),a=((pg.getRotation().angle%360)+360)%360,W=cb.width,H=cb.height,Wd=a%180?H:W,Hd=a%180?W:H,mw=Wd*fw,mh=mw*ar,L=Math.min(pos.x*Wd,Wd-mw),T=Math.min(pos.y*Hd,Hd-mh),bx=L,by=T+mh;
    const[X,Y]=a===90?[by,bx]:a===180?[W-bx,by]:a===270?[W-by,H-bx]:[bx,H-by];pg.drawImage(img,{x:cb.x+X,y:cb.y+Y,width:mw,height:mh,rotate:PDFLib.degrees(a)});if(k%10===0)prog(k+1,idx.length,`Page ${k+1} of ${idx.length}`)});
   dlBlob(new Blob([await d.save()],{type:'application/pdf'}),baseName(file.name)+'-signed.pdf');toast(idx.length>1?`Added to ${idx.length} pages`:'Done')}catch(e){console.error(e);toast(typeof e==='string'?e:'Something went wrong with this PDF.')}b.disabled=false;prog(0,1,'')};
 pane()}

/* ========== Background remover ========== */
async function initBg(){let items=[],sess=null;
 $('#app').innerHTML=`<div class="box">${drop('Drop product photos here','JPG, PNG or WebP. Nothing is uploaded.','image/*')}
 <div class="grp"><h4>How to cut</h4><select id="bmode" aria-label="How to cut"><option value="ai">Smart cut-out</option><option value="plain">Plain background</option></select><div id="btw" hidden><label class="f" for="btol">How much colour to remove: <span id="btolv"></span></label><input id="btol" type="range" min="8" max="120" value="42"></div><p class="tip" id="bmt"></p></div>
 <div class="grp"><h4>New background</h4><select id="bout" aria-label="New background"><option value="clear">Clear (PNG)</option><option value="white">White</option><option value="sq">White, square 1000 × 1000</option><option value="col">Colour</option></select><div id="bcw" hidden><label class="f" for="bcol">Colour</label><input id="bcol" type="color" value="#F3E9D2"></div></div>
 <div class="acts"><button class="btn v" id="go" disabled>Remove background</button><button class="btn" id="za" disabled>Download all (ZIP)</button></div>${barHTML}<div id="res" class="bgres"></div>
 <p class="tip">Smart cut-out uses the U²-Net model (Apache 2.0) with ONNX Runtime (MIT), running on this device.</p></div>`;
 seg('#bmode');seg('#bout');
 const tip=()=>{const ai=$('#bmode').value==='ai';$('#btw').hidden=ai;$('#bmt').textContent=ai?'Finds the main product or person by itself. The first time, about 20 MB of tool files load from this website.':'Removes the colour around the edges of the photo. Best for a white or one-colour backdrop.';$('#btolv').textContent=$('#btol').value};
 $('#bmode').addEventListener('input',tip);$('#btol').addEventListener('input',tip);$('#bout').addEventListener('input',()=>{$('#bcw').hidden=$('#bout').value!=='col';again()});$('#bcol').addEventListener('input',again);tip();
 wire(/^image\/|\.(jpe?g|png|webp)$/i,fs=>{items.push(...fs.map(f=>({f,cut:null})));list();$('#go').disabled=!items.length});
 function list(){$('#res').innerHTML=items.map((it,i)=>`<figure class="bgi" data-i="${i}"><div class="bgv chk">${it.cut?'<img alt="Result">':'<span>'+esc(it.f.name)+'</span>'}</div><figcaption><b>${esc(it.f.name)}</b>${it.cut?`<button class="btn s" type="button" data-d="${i}">Download</button>`:''}<button class="btn s" type="button" data-x="${i}" aria-label="Remove">${ic('x')}</button></figcaption></figure>`).join('');
  items.forEach((it,i)=>{if(it.cut){const im=$(`.bgi[data-i="${i}"] img`);out(it).then(c=>{im.src=c.toDataURL(it.ext==='png'?'image/png':'image/jpeg',.92)})}});$('#za').disabled=!items.some(i=>i.cut)}
 $('#res').onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x!=null){items.splice(+b.dataset.x,1);list();$('#go').disabled=!items.length;return}const it=items[+b.dataset.d];if(it){const c=await out(it);dlBlob(await new Promise(r=>c.toBlob(r,it.ext==='png'?'image/png':'image/jpeg',.92)),name(it))}};
 const name=it=>baseName(it.f.name)+(it.ext==='png'?'-cutout.png':$('#bout').value==='col'?'-colour.jpg':'-white.jpg');
 /* the AI model, loaded once */
 async function model(){if(sess)return sess;$('#bt').textContent='Loading the cut-out tool. The first time this takes a little while…';if(!window.ort)await addJs('lib/ort/ort.wasm.min.js');ort.env.wasm.wasmPaths=new URL('lib/ort/',document.baseURI).href;ort.env.wasm.numThreads=self.crossOriginIsolated?Math.min(4,navigator.hardwareConcurrency||2):1;
  sess=await ort.InferenceSession.create(new URL('lib/ort/u2netp.onnx',document.baseURI).href,{executionProviders:['wasm'],graphOptimizationLevel:'all'});return sess}
 async function aiMask(src){const S=320,c=mk(S,S),x=c.getContext('2d');x.drawImage(src,0,0,S,S);const p=x.getImageData(0,0,S,S).data;let mx=1;for(let i=0;i<p.length;i+=4)mx=Math.max(mx,p[i],p[i+1],p[i+2]);
  const M=[.485,.456,.406],D=[.229,.224,.225],t=new Float32Array(3*S*S);for(let i=0,j=0;i<p.length;i+=4,j++)for(let k=0;k<3;k++)t[k*S*S+j]=(p[i+k]/mx-M[k])/D[k];
  const s=await model(),r=await s.run({[s.inputNames[0]]:new ort.Tensor('float32',t,[1,3,S,S])}),o=r[s.outputNames[0]].data;let lo=Infinity,hi=-Infinity;for(const v of o){if(v<lo)lo=v;if(v>hi)hi=v}
  const m=clear(S,S),mx2=m.getContext('2d'),d=mx2.createImageData(S,S);for(let j=0;j<S*S;j++){const v=(o[j]-lo)/((hi-lo)||1),a=Math.max(0,Math.min(1,(v-.2)/.6));d.data[j*4+3]=Math.round(a*255)}mx2.putImageData(d,0,0);return m}
 function plainMask(c){const W=c.width,H=c.height,p=c.getContext('2d').getImageData(0,0,W,H).data,tol=+$('#btol').value,seen=new Uint8Array(W*H),q=new Int32Array(W*H);let r=0,g=0,b=0,n=0,h=0,tl=0;
  const edge=[];for(let i=0;i<W;i++)edge.push(i,(H-1)*W+i);for(let y=0;y<H;y++)edge.push(y*W,y*W+W-1);for(const e of edge){r+=p[e*4];g+=p[e*4+1];b+=p[e*4+2];n++}r/=n;g/=n;b/=n;
  const far=j=>{const dr=p[j*4]-r,dg=p[j*4+1]-g,db=p[j*4+2]-b;return Math.sqrt(dr*dr+dg*dg+db*db)};for(const e of edge)if(!seen[e]&&far(e)<tol){seen[e]=1;q[tl++]=e}
  while(h<tl){const j=q[h++],x=j%W,y=(j-x)/W;for(const k of[x>0?j-1:-1,x<W-1?j+1:-1,y>0?j-W:-1,y<H-1?j+W:-1])if(k>=0&&!seen[k]&&far(k)<tol){seen[k]=1;q[tl++]=k}}
  const m=clear(W,H),x=m.getContext('2d'),d=x.createImageData(W,H);for(let j=0;j<W*H;j++)d.data[j*4+3]=seen[j]?0:255;x.putImageData(d,0,0);const s=clear(W,H),sx=s.getContext('2d');sx.filter='blur(1px)';sx.drawImage(m,0,0);return s}
 /* photo with the mask applied: see-through where the background was */
 async function cutOut(f){const im=await imgOf(f),k=Math.min(1,2400/Math.max(im.width,im.height)),W=Math.round(im.width*k),H=Math.round(im.height*k),c=clear(W,H),x=c.getContext('2d');x.drawImage(im,0,0,W,H);
  const m=$('#bmode').value==='ai'?await aiMask(c):plainMask(c);x.globalCompositeOperation='destination-in';x.imageSmoothingQuality='high';x.drawImage(m,0,0,W,H);x.globalCompositeOperation='source-over';return c}
 async function out(it){const v=$('#bout').value,c=it.cut;it.ext=v==='clear'?'png':'jpg';if(v==='clear')return c;
  if(v==='sq'){const t=trim(c,0)||c,S=1000,in_=S*.86,k=Math.min(in_/t.width,in_/t.height),o=mk(S,S),x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(t,(S-t.width*k)/2,(S-t.height*k)/2,t.width*k,t.height*k);return o}
  const o=mk(c.width,c.height),x=o.getContext('2d');if(v==='col'){x.fillStyle=$('#bcol').value;x.fillRect(0,0,o.width,o.height)}x.drawImage(c,0,0);return o}
 function again(){if(items.some(i=>i.cut))list()}
 $('#go').onclick=async()=>{const b=$('#go');b.disabled=true;let done=0;try{for(let i=0;i<items.length;i++){prog(i,items.length,`Photo ${i+1} of ${items.length}`);items[i].cut=await cutOut(items[i].f);done++;await new Promise(r=>setTimeout(r))}list();prog(1,1,'');toast(done>1?`${done} photos done`:'Done. Check the edges before you use it.')}
  catch(e){console.error(e);prog(0,1,'');toast(typeof e==='string'?e:sess||$('#bmode').value!=='ai'?'Something went wrong with this photo.':'The cut-out tool could not load. Check your internet and try again, or use Plain background.')}b.disabled=false};
 $('#za').onclick=async()=>{const fs=[];for(const it of items)if(it.cut){const c=await out(it);fs.push({name:name(it),data:await readB(await new Promise(r=>c.toBlob(r,it.ext==='png'?'image/png':'image/jpeg',.92)))})}dlBlob(makeZip(fs),'photos-no-background.zip')}}

/* ========== Premium QR studio ========== */
/* alignment pattern centres for QR versions 1 to 40 */
const ALN=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]];
/* modules a scanner needs whole: finders, timing, alignment, format and version areas */
function fnMask(n){const v=(n-17)/4,m=Array.from({length:n},()=>new Uint8Array(n)),set=(r,c)=>{if(r>=0&&c>=0&&r<n&&c<n)m[r][c]=1};
 for(const[r0,c0]of[[0,0],[0,n-7],[n-7,0]])for(let r=-1;r<8;r++)for(let c=-1;c<8;c++)set(r0+r,c0+c);
 for(let i=0;i<n;i++){set(6,i);set(i,6)}for(let i=0;i<9;i++){set(8,i);set(i,8)}for(let i=0;i<8;i++){set(8,n-1-i);set(n-1-i,8)}
 if(v>=7)for(let a=0;a<6;a++)for(let b=0;b<3;b++){set(a,n-11+b);set(n-11+b,a)}
 const P=ALN[v-1]||[];for(const r of P)for(const c of P){if((r<=8&&c<=8)||(r<=8&&c>=n-9)||(r>=n-9&&c<=8))continue;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)set(r+a,c+b)}return m}
async function initPremium(){await addJs('lib/qr.js');let photo=null,t,txt='',q=null,look='royal';
 const TY=['qr','upi','wa','wifi','vcard','tel','mail'];
 const LOOK={photo:{n:'Photo QR',photo:1,bg:'#fff'},badge:{n:'Photo in the middle',badge:1,fg:'#15162C',ey:'#15162C',bg:'#fff',dot:'dots',eye:'rd'},
  gold:{n:'Black & gold',fg:'#1A1408',ey:'#8C6A12',bg:'#FFF8E6',dot:'dots',eye:'leaf',frame:'#0E0E10',fc:'#D4AF37'},royal:{n:'Royal',fg:'#2A1B8F',fg2:'#7A2BD6',ey:'#2A1B8F',bg:'#fff',dot:'round',eye:'rd',frame:'#2A1B8F',fc:'#F2D27A'},
  liquid:{n:'Liquid',fg:'#111',ey:'#111',bg:'#fff',dot:'liquid',eye:'rd'},ocean:{n:'Ocean',fg:'#05668D',fg2:'#0B2545',ey:'#0B2545',bg:'#F0FAFB',dot:'dots',eye:'ci',frame:'#0B2545',fc:'#9EE6F2'},
  sunset:{n:'Sunset',fg:'#C1121F',fg2:'#6A0572',ey:'#6A0572',bg:'#FFF6EC',dot:'dia',eye:'leaf',frame:'#6A0572',fc:'#FFD6A5'},pearl:{n:'Pearl',fg:'#222',ey:'#222',bg:'#fff',dot:'pearl',eye:'ci'}};
 $('#app').innerHTML=`<div class="box"><div class="body pq"><div>
 <div class="grp"><h4>What the QR code opens</h4><select id="pty" aria-label="What the QR code opens">${TY.map(k=>`<option value="${k}">${QT[k][0]}</option>`).join('')}</select><div id="pf"></div></div>
 <div class="grp"><h4>Look</h4><div class="pgal" id="pgal" role="radiogroup" aria-label="Look"></div></div>
 <div class="grp" id="phw" hidden><h4>Your photo</h4><label class="btn s" style="cursor:pointer">Choose a photo<input id="pph" type="file" accept="image/*" hidden></label> <span id="phn" class="tip"></span>
  <div id="pcl"><label class="f" for="pdot">Photo clarity: <span id="pdv"></span></label><input id="pdot" type="range" min="0" max="100" value="45"><label class="sw"><input id="pbw" type="checkbox">Black and white photo</label></div>
  <p class="tip">A bright, simple photo with a plain background scans best. Your photo stays on this device.</p></div>
 <div class="grp"><h4>Frame</h4><select id="pfr" aria-label="Frame"><option value="none">No frame</option><option value="tag">Scan me label</option><option value="card">Card with title</option></select><div id="pcw" hidden><label class="f" for="pcap">Words on the frame</label><input id="pcap" type="text" maxlength="36"></div></div></div>
 <div><div class="pv pqv"><canvas id="pcv" width="600" height="600" aria-label="QR code preview"></canvas></div><p id="pchk" class="qchk" role="status"></p>
 <div class="acts"><button class="btn v" id="pdl" disabled>Download PNG</button><select id="psz" aria-label="Download size"><option value="1200">1200 px</option><option value="2400">2400 px, for print</option></select></div>
 <p class="tip">Every change is test-scanned on this device. Still, scan the printed code with two or three phones before you print many.</p><p class="tip">The scan check uses jsQR (Apache 2.0).</p></div></div></div>`;
 seg('#pty');seg('#pfr');
 const fields=()=>{const k=$('#pty').value;$('#pf').innerHTML=QT[k][1].map(([l,d],i)=>{const[lab,opt]=l.split('|');return`<label class="f" for="pf${i}">${lab}</label>`+(opt?`<select id="pf${i}">${opt.split(',').map(o=>`<option${o===d?' selected':''}>${o}</option>`).join('')}</select>`:`<input id="pf${i}" type="text" value="${esc(d)}">`)}).join('');if(!$('#pcap').dataset.own)$('#pcap').value=(window.trHi||String)(QT[k][2]||'Scan me');$$('#pf input,#pf select').forEach(e=>e.addEventListener('input',again))};
 const val=()=>QT[$('#pty').value][1].map((_,i)=>$('#pf'+i).value);
 const cover=(x,im,X,Y,W,H)=>{const k=Math.max(W/im.width,H/im.height),w=W/k,h=H/k;x.drawImage(im,(im.width-w)/2,(im.height-h)/2,w,h,X,Y,W,H)};
 const shape=(p,X,Y,w,e)=>{if(e==='ci'){p.moveTo(X+w,Y+w/2);p.arc(X+w/2,Y+w/2,w/2,0,Math.PI*2)}else if(e==='leaf')p.roundRect(X,Y,w,w,[w*.45,w*.1,w*.45,w*.1]);else if(e==='rd')p.roundRect(X,Y,w,w,w*.28);else p.rect(X,Y,w,w)};
 /* the code itself, square, with its quiet zone */
 function qrC(S,o){const L=LOOK[o.look],n=q.getModuleCount(),qz=4,s=S/(n+2*qz),O=qz*s,fn=fnMask(n),D=(r,k)=>r>=0&&k>=0&&r<n&&k<n&&q.isDark(r,k),c=mk(S,S),x=c.getContext('2d'),fin=(r,k)=>(r<7&&k<7)||(r<7&&k>=n-7)||(r>=n-7&&k<7);
  x.fillStyle=L.bg||'#fff';x.fillRect(0,0,S,S);let fill=L.fg||'#000';if(L.fg2){const g=x.createLinearGradient(O,O,S-O,S-O);g.addColorStop(0,L.fg);g.addColorStop(1,L.fg2);fill=g}
  if(L.photo){if(o.photo){x.save();x.beginPath();x.rect(O,O,n*s,n*s);x.clip();x.filter=o.bw?'grayscale(1) contrast(1.08)':'saturate(1.08)';cover(x,o.photo,O,O,n*s,n*s);x.restore()}else{x.fillStyle='#DADCE8';x.fillRect(O,O,n*s,n*s)}
   const d=s*o.dot,f=(s-d)/2;for(let r=0;r<n;r++)for(let k=0;k<n;k++){if(fin(r,k))continue;const X=O+k*s,Y=O+r*s;x.fillStyle=D(r,k)?'#000':'#fff';if(fn[r][k])x.fillRect(X,Y,s+.5,s+.5);else{x.beginPath();x.roundRect(X+f,Y+f,d,d,d*.22);x.fill()}}
   for(const[ex,ey]of[[0,0],[n-7,0],[0,n-7]]){x.fillStyle='#fff';x.fillRect(O+(ex-(ex?1:0))*s,O+(ey-(ey?1:0))*s,8*s,8*s)}}
  else{const p=new Path2D(),R=L.badge?n*s*.15:0,cx=S/2,cy=S/2;for(let r=0;r<n;r++)for(let k=0;k<n;k++){if(!D(r,k)||fin(r,k))continue;const X=O+k*s,Y=O+r*s;if(R&&!fn[r][k]&&Math.hypot(X+s/2-cx,Y+s/2-cy)<R+s*.9)continue;
    if(L.dot==='liquid'){p.moveTo(X+s,Y+s/2);p.arc(X+s/2,Y+s/2,s/2,0,Math.PI*2);if(D(r,k+1)&&!fin(r,k+1))p.rect(X+s/2,Y,s,s);if(D(r+1,k)&&!fin(r+1,k))p.rect(X,Y+s/2,s,s)}
    else if(L.dot==='dots'||L.dot==='pearl'){const a=s*(L.dot==='dots'?.47:.43);p.moveTo(X+s/2+a,Y+s/2);p.arc(X+s/2,Y+s/2,a,0,Math.PI*2)}else if(L.dot==='round')p.roundRect(X+.3,Y+.3,s-.6,s-.6,s*.34);
    else if(L.dot==='dia'){p.moveTo(X+s/2,Y-s*.08);p.lineTo(X+s*1.08,Y+s/2);p.lineTo(X+s/2,Y+s*1.08);p.lineTo(X-s*.08,Y+s/2);p.closePath()}else p.rect(X,Y,s,s)}
   x.fillStyle=fill;x.fill(p);
   if(R){x.fillStyle=L.bg;x.beginPath();x.arc(cx,cy,R+s*.35,0,7);x.fill();if(o.photo){x.save();x.beginPath();x.arc(cx,cy,R,0,7);x.clip();cover(x,o.photo,cx-R,cy-R,2*R,2*R);x.restore()}else{x.fillStyle='#DADCE8';x.beginPath();x.arc(cx,cy,R,0,7);x.fill()}x.strokeStyle=L.fg;x.lineWidth=s*.35;x.beginPath();x.arc(cx,cy,R,0,7);x.stroke()}}
  const e=L.eye||'sq',ey=L.photo?'#000':L.ey;for(const[ex,ey2]of[[0,0],[n-7,0],[0,n-7]]){const X=O+ex*s,Y=O+ey2*s,a=new Path2D();shape(a,X,Y,7*s,e);shape(a,X+s,Y+s,5*s,e);x.fillStyle=ey;x.fill(a,'evenodd');const b=new Path2D();shape(b,X+2*s,Y+2*s,3*s,e);x.fill(b)}return c}
 /* the code with its frame */
 function art(S,o){const L=LOOK[o.look];if(o.frame==='none')return qrC(S,o);const dark=L.frame||'#15162C',acc=L.fc||'#fff',cap=o.cap||(window.trHi||String)('Scan me'),HF=`"Anek Latin",${FF}`;
  if(o.frame==='tag'){const W=S,H=Math.round(S*1.19),c=mk(W,H),x=c.getContext('2d'),m=Math.round(W*.05);x.clearRect(0,0,W,H);x.fillStyle=dark;x.beginPath();x.roundRect(0,0,W,H,W*.06);x.fill();const Q=qrC(W-2*m,o);x.save();x.beginPath();x.roundRect(m,m,W-2*m,W-2*m,W*.035);x.clip();x.drawImage(Q,m,m);x.restore();
   x.fillStyle=acc;x.font=`800 ${Math.round(W*.085)}px ${HF}`;x.textAlign='center';x.textBaseline='middle';x.fillText(cap,W/2,W-m+(H-W+m)/2,W*.88);return c}
  const W=S,H=Math.round(S*1.3),c=mk(W,H),x=c.getContext('2d'),m=Math.round(W*.11),bg=L.frame?dark:'#fff',ln=L.frame?acc:'#15162C';x.clearRect(0,0,W,H);x.fillStyle=bg;x.beginPath();x.roundRect(0,0,W,H,W*.05);x.fill();
  x.strokeStyle=ln;x.lineWidth=W*.008;x.beginPath();x.roundRect(W*.025,W*.025,W*.95,H-W*.05,W*.04);x.stroke();x.lineWidth=W*.003;x.beginPath();x.roundRect(W*.045,W*.045,W*.91,H-W*.09,W*.03);x.stroke();
  x.fillStyle=ln;x.font=`800 ${Math.round(W*.08)}px ${HF}`;x.textAlign='center';x.textBaseline='middle';x.fillText(cap,W/2,H*.13,W*.8);x.fillRect(W*.42,H*.185,W*.16,W*.006);
  const Q=qrC(W-2*m,o),qy=Math.round(H*.225);x.save();x.beginPath();x.roundRect(m,qy,W-2*m,W-2*m,W*.03);x.clip();x.drawImage(Q,m,qy);x.restore();return c}
 const opts=()=>({look,photo,bw:$('#pbw').checked,dot:.62-$('#pdot').value*.004,frame:$('#pfr').value,cap:$('#pcap').value.trim()});
 /* test-scan the picture: it must read back exactly, at two sizes */
 async function scan(c){if(!window.jsQR)try{await addJs('lib/jsqr.js')}catch(e){return null}const want=new TextEncoder().encode(txt);
  /* two sizes, sharp and slightly soft like a phone camera sees it; it must read back exactly at least twice */
  let good=0;const mod=n=>n/(q.getModuleCount()+8);for(const w of[640,400])for(const bl of[0,.35]){const k=w/c.width,v=mk(w,Math.round(c.height*k)),x=v.getContext('2d');if(bl)x.filter=`blur(${(mod(w)*bl).toFixed(2)}px)`;x.drawImage(c,0,0,v.width,v.height);const d=x.getImageData(0,0,v.width,v.height),r=jsQR(d.data,v.width,v.height,{inversionAttempts:'attemptBoth'});
   if(r&&r.binaryData.length===want.length&&!r.binaryData.some((b,i)=>b!==want[i]))good++;await new Promise(r=>setTimeout(r))}return good>=2}
 function gal(){$('#pgal').innerHTML=Object.entries(LOOK).map(([k,L])=>`<button type="button" role="radio" aria-checked="${k===look}" data-k="${k}"><canvas width="132" height="132"></canvas><span>${L.n}</span></button>`).join('');
  const keep=q;if(!q){const sp=spec('https://example.com','qr','H');q={getModuleCount:()=>sp.w,isDark:(r,k)=>sp.m[r][k]}}
  $$('#pgal canvas').forEach((cv,i)=>{const k=Object.keys(LOOK)[i];cv.getContext('2d').drawImage(qrC(264,{...opts(),look:k,frame:'none'}),0,0,132,132)});q=keep}
 $('#pgal').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;look=b.dataset.k;$$('#pgal button').forEach(x=>x.setAttribute('aria-checked',x===b));show()};
 function show(){const L=LOOK[look];$('#phw').hidden=!(L.photo||L.badge);$('#pcl').hidden=!L.photo;$('#pdv').textContent=$('#pdot').value+'%';$('#pcw').hidden=$('#pfr').value==='none';
  if(!q)return;const a=art(1000,opts()),cv=$('#pcv');cv.width=a.width;cv.height=a.height;cv.getContext('2d').drawImage(a,0,0);$('#pdl').disabled=false;
  const me=++show.n;$('#pchk').className='qchk';$('#pchk').textContent='Checking that it scans…';scan(a).then(ok=>{if(me!==show.n)return;$('#pchk').className='qchk '+(ok?'ok':ok===false?'bad':'');$('#pchk').textContent=ok?'✓ Scans well on this device.':ok===false?(L.photo?'This may not scan. Move Photo clarity to the left, or pick a brighter photo.':'This may not scan. Try another look or a shorter link.'):'Could not run the scan check. Test with your phone.'})}
 show.n=0;
 function again(){clearTimeout(t);t=setTimeout(()=>{try{txt=payload($('#pty').value,val());q=null;if(txt){const sp=spec(txt,'qr','H');if(sp){q={getModuleCount:()=>sp.w,isDark:(r,k)=>sp.m[r][k]}}}if(!q){$('#pchk').className='qchk';$('#pchk').textContent='Type what the QR code should open.';$('#pdl').disabled=true;const cv=$('#pcv'),x=cv.getContext('2d');x.fillStyle='#F1F2F7';x.fillRect(0,0,cv.width,cv.height)}gal();show()}catch(e){q=null;++show.n;$('#pdl').disabled=true;const cv=$('#pcv'),x=cv.getContext('2d');x.fillStyle='#F1F2F7';x.fillRect(0,0,cv.width,cv.height);$('#pchk').className='qchk bad';$('#pchk').textContent=typeof e==='string'?e:'Something went wrong. Please try again.'}},180)}
 $('#pty').addEventListener('input',()=>{fields();again()});$('#pfr').addEventListener('input',show);$('#pcap').addEventListener('input',()=>{$('#pcap').dataset.own=1;show()});$('#pdot').addEventListener('input',show);$('#pbw').addEventListener('input',()=>{gal();show()});
 $('#pph').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{photo=await imgOf(f);$('#phn').textContent=f.name;gal();show()}catch(m){toast(m)}};
 $('#pdl').onclick=async()=>{if(!q)return;const S=+$('#psz').value,c=art(S,opts());dlBlob(await pngOf(c),`qr-${look}.png`);toast('Downloaded')};
 await document.fonts.load('800 40px "Anek Latin"').catch(()=>0);fields();$('#pf0').value='https://';again()}

({signpdf:initSign,bgremove:initBg,premiumqr:initPremium})[PAGE]?.();
})();
