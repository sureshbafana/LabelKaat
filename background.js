// LabelKaat extension. Hands a PDF from the browser to the LabelKaat page in a new tab.
// The file stays on this computer. It is read only when you click, press the shortcut or use the right-click menu.
const SITE = 'https://sureshbafana.github.io/LabelKaat/';

const toB64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const fromB64 = b => Uint8Array.from(atob(b), c => c.charCodeAt(0));
const isPdf = u8 => new TextDecoder('latin1').decode(u8.subarray(0, 1024)).includes('%PDF-');

// Runs inside the page: needed for blob: addresses and for files behind a login
async function readInPage(u) {
  try {
    const r = await fetch(u, { credentials: 'include' });
    if (!r.ok) return null;
    const a = new Uint8Array(await r.arrayBuffer());
    let s = '';
    for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000));
    return btoa(s);
  } catch (e) { return null; }
}

async function getPdf(url, tabId) {
  if (!/^blob:/i.test(url)) {
    try {
      const r = await fetch(url, { credentials: 'include' });
      const b = new Uint8Array(await r.arrayBuffer());
      if (isPdf(b)) return b;
    } catch (e) { /* try inside the page */ }
  }
  if (tabId != null && !/^file:/i.test(url)) {
    try {
      const [x] = await Promise.race([chrome.scripting.executeScript({ target: { tabId }, func: readInPage, args: [url] }), new Promise(ok => setTimeout(() => ok([]), 20000))]);
      if (x && x.result) { const b = fromB64(x.result); if (isPdf(b)) return b; }
    } catch (e) { /* page does not allow scripts */ }
  }
  return null;
}

function nameOf(url) {
  let n = '';
  if (!/^blob:/i.test(url)) try { n = decodeURIComponent(new URL(url).pathname.split('/').pop()); } catch (e) { /* keep default */ }
  n = n || 'label';
  return /\.pdf$/i.test(n) ? n : n + '.pdf';
}

async function loaded(tabId) {
  for (let i = 0; i < 100; i++) {
    const t = await chrome.tabs.get(tabId);
    if (t.status === 'complete') return;
    await new Promise(r => setTimeout(r, 150));
  }
}

async function send(url, tabId, to) {
  if (!/^(https?|file|blob|ftp):/i.test(url || '')) return { ok: false, why: 'none' };
  if (/^file:/i.test(url) && !await chrome.extension.isAllowedFileSchemeAccess()) return { ok: false, why: 'file' };
  const b = await getPdf(url, tabId);
  if (!b) return { ok: false, why: 'read' };
  const tab = await chrome.tabs.create({ url: SITE + 'connect.html' });
  await loaded(tab.id);
  await chrome.scripting.executeScript({
    target: { tabId: tab.id }, world: 'MAIN',
    func: (name, b64, page) => {
      const go = () => window.postMessage({ lk: 'file', name, to: page, type: 'application/pdf', b64 }, location.origin);
      go(); setTimeout(go, 900);
    },
    args: [nameOf(url), toB64(b), to || 'labels.html'],
  });
  return { ok: true };
}

// Without the popup there is nowhere to show an error, so open the tool with a message instead
async function sendOrOpen(url, tabId) {
  const r = await send(url, tabId);
  if (!r.ok) chrome.tabs.create({ url: SITE + 'labels.html?from=extension' });
}

chrome.runtime.onMessage.addListener((m, from, reply) => {
  if (from.id !== chrome.runtime.id || m.do !== 'send') return;
  send(m.url, m.tabId, m.to).then(reply, () => reply({ ok: false, why: 'read' }));
  return true;
});

chrome.commands.onCommand.addListener(async c => {
  if (c !== 'crop-now') return;
  const [t] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (t) sendOrOpen(t.url, t.id);
});

chrome.runtime.onInstalled.addListener(() => chrome.contextMenus.removeAll(() => {
  chrome.contextMenus.create({ id: 'link', title: 'Crop this PDF label in LabelKaat', contexts: ['link'], targetUrlPatterns: ['*://*/*.pdf*', '*://*/*label*', '*://*/*Label*', 'file:///*.pdf'] });
  chrome.contextMenus.create({ id: 'page', title: 'Crop the PDF in this tab', contexts: ['page'], documentUrlPatterns: ['*://*/*.pdf*', 'file:///*.pdf', 'blob:*'] });
  chrome.contextMenus.create({ id: 'text', title: 'Make a QR code or barcode from “%s”', contexts: ['selection'] });
}));

chrome.contextMenus.onClicked.addListener((i, tab) => {
  if (i.menuItemId === 'link') return sendOrOpen(i.linkUrl, tab && tab.id);
  if (i.menuItemId === 'page') return sendOrOpen(i.pageUrl || (tab && tab.url), tab && tab.id);
  const t = i.selectionText.trim(), bar = /^[\x21-\x7e]{1,40}$/.test(t) && !/^https?:/i.test(t);
  chrome.tabs.create({ url: `${SITE}barcode-qr-generator.html#type=${bar ? '128' : 'qr'}&text=${encodeURIComponent(t.slice(0, 900))}` });
});
