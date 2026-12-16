// TOOLS, ICONS and SITE come from tools.js, written by build.mjs
const $ = s => document.querySelector(s);
const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
const open = u => { chrome.tabs.create({ url: u }); window.close(); };
let tab;

// Runs inside the page: is this a PDF, and which PDFs does it link to?
function look() {
  const seen = new Map(), add = (u, n) => { if (u && !seen.has(u)) seen.set(u, (n || '').replace(/\s+/g, ' ').trim().slice(0, 60)); };
  const pdf = document.contentType === 'application/pdf';
  if (!pdf) {
    document.querySelectorAll('embed,iframe,object').forEach(e => { const u = e.src || e.data || ''; if (/\.pdf(\?|#|$)/i.test(u) || e.type === 'application/pdf' || /^blob:/.test(u)) add(u, 'PDF shown on this page'); });
    document.querySelectorAll('a[href]').forEach(a => { if (/\.pdf(\?|#|$)/i.test(a.href)) add(a.href, a.textContent); });
  }
  return { pdf, list: [...seen].slice(0, 12) };
}
const fname = u => { try { return decodeURIComponent(new URL(u).pathname.split('/').pop()) || 'PDF'; } catch (e) { return 'PDF'; } };
const WHY = { read: 'This website did not allow the PDF to be read. Download it, then drop it in LabelKaat.', none: 'There is no PDF in this tab.' };

async function send(url, to, btn) {
  const box = $('#now'); box.querySelector('.err')?.remove();
  btn.disabled = true; const was = btn.innerHTML; btn.textContent = 'Reading the PDF…';
  const r = await chrome.runtime.sendMessage({ do: 'send', url, tabId: tab.id, to });
  if (r && r.ok) return window.close();
  btn.disabled = false; btn.innerHTML = was;
  if (r && r.why === 'file') return needFile();
  const p = document.createElement('p'); p.className = 'err'; p.textContent = WHY[r && r.why] || WHY.read; box.append(p);
}
function needFile() {
  $('#now').innerHTML = '<h1>Allow PDFs from this computer</h1><p>Chrome needs one setting for saved files. Switch on “Allow access to file URLs”, then open this again.</p><button class="btn v" type="button">Open the setting</button>';
  $('#now button').onclick = () => open('chrome://extensions/?id=' + chrome.runtime.id);
}

function showPdf() {
  const n = /^blob:/.test(tab.url) ? 'PDF in this tab' : fname(tab.url);
  $('#now').innerHTML = `<h1>${esc(n)}</h1><p>This tab has a PDF.</p><button class="btn v" id="go" type="button">${ic('crop')}Crop labels</button><div class="also"><button class="btn" type="button" data-to="split-pdf.html">Split</button><button class="btn" type="button" data-to="compress-pdf.html">Compress</button><button class="btn" type="button" data-to="pdf-to-image.html">To image</button></div>`;
  $('#go').onclick = e => send(tab.url, 'labels.html', e.currentTarget); $('#go').focus();
  document.querySelectorAll('[data-to]').forEach(b => b.onclick = () => send(tab.url, b.dataset.to, b));
  if ($('#auto').checked) $('#go').click();
}
function showList(list) {
  $('#now').innerHTML = `<h1>${list.length === 1 ? '1 PDF' : list.length + ' PDFs'} on this page</h1><ul class="pdfs">${list.map(([u, n], i) => `<li><span title="${esc(fname(u))}">${esc(n || fname(u))}</span><button class="btn" type="button" data-i="${i}">Crop</button></li>`).join('')}</ul>`;
  document.querySelectorAll('[data-i]').forEach(b => b.onclick = () => send(list[b.dataset.i][0], 'labels.html', b));
}
function showNone() {
  $('#now').innerHTML = `<h1>No PDF in this tab</h1><p>Open a label PDF in Chrome and click the LabelKaat icon, or choose a saved file.</p><button class="btn v" type="button">${ic('crop')}Choose label PDFs</button>`;
  $('#now button').onclick = () => open(SITE + 'labels.html');
}

function tools() {
  $('#tools').innerHTML = TOOLS.map(([u, i, n]) => `<a href="${SITE}${u}">${ic(i)}${esc(n)}</a>`).join('');
  $('#tools').onclick = e => { const a = e.target.closest('a'); if (a) { e.preventDefault(); open(a.href); } };
  const links = [...document.querySelectorAll('#tools a')];
  $('#q').oninput = () => { const w = $('#q').value.toLowerCase().split(/\s+/).filter(Boolean); let n = 0; links.forEach((a, i) => { a.hidden = !w.every(x => (TOOLS[i][2] + ' ' + TOOLS[i][3]).toLowerCase().includes(x)); if (!a.hidden) n++; }); $('#no').hidden = n > 0; };
  $('#q').onkeydown = e => { if (e.key === 'Enter') { const a = links.find(x => !x.hidden); if (a) open(a.href); } };
}
function qr() {
  let code; const t = unescape(encodeURIComponent(tab.url));
  for (let n = 1; n <= 40 && !code; n++) try { const x = new QRCodeLib(n, QRECL.M); x.addData(t); x.make(); code = x; } catch (e) { /* next size */ }
  if (!code) return false;
  const m = code.getModuleCount(), k = Math.floor(440 / (m + 8)), o = Math.floor((440 - m * k) / 2), x = $('#qc').getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, 440, 440); x.fillStyle = '#000';
  for (let r = 0; r < m; r++) for (let c = 0; c < m; c++) if (code.isDark(r, c)) x.fillRect(o + c * k, o + r * k, k, k);
  return true;
}

(async () => {
  tools();
  $('#auto').checked = localStorage.getItem('auto') === '1';
  $('#auto').onchange = e => localStorage.setItem('auto', e.target.checked ? '1' : '0');
  $('#home').onclick = e => { e.preventDefault(); open(SITE); };
  $('#qb').innerHTML = ic('qr') + 'Page QR';
  [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = (tab && tab.url) || '', web = /^https?:/.test(url);
  $('#qb').hidden = !web;
  $('#qb').onclick = () => { const s = $('#qr'); s.hidden = !s.hidden; $('#qb').setAttribute('aria-expanded', !s.hidden); if (!s.hidden && !qr()) { s.hidden = true; $('#qb').textContent = 'Address too long'; } };
  $('#qd').onclick = () => { const a = document.createElement('a'); a.href = $('#qc').toDataURL(); a.download = 'page-qr.png'; a.click(); };
  if (/^file:.*\.pdf$/i.test(url.split(/[?#]/)[0])) return await chrome.extension.isAllowedFileSchemeAccess() ? showPdf() : needFile();
  if (/\.pdf$/i.test(url.split(/[?#]/)[0])) return showPdf();
  // PDF viewer tabs can leave this call waiting, so give up after a moment
  let r = null, late = false;
  if (/^(https?|blob):/.test(url)) try {
    r = await Promise.race([
      chrome.scripting.executeScript({ target: { tabId: tab.id }, func: look }).then(x => x[0].result),
      new Promise(ok => setTimeout(() => { late = true; ok(null); }, 1200)),
    ]);
  } catch (e) { /* page does not allow scripts */ }
  if (late || (r && r.pdf)) return showPdf();
  r && r.list.length ? showList(r.list) : showNone();
})();
