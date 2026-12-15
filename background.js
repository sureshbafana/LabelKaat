// LabelKaat extension: sends the PDF you are viewing to the LabelKaat website.
// The file goes straight from your browser to the LabelKaat tab. Nothing is uploaded to any server.
const SITE = 'https://sureshbafana.github.io/LabelKaat/';

function toB64(u8) {
  let s = '';
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s);
}

function waitComplete(tabId, ms = 15000) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const tick = async () => {
      try {
        const t = await chrome.tabs.get(tabId);
        if (t.status === 'complete' || Date.now() - t0 > ms) return resolve();
      } catch (e) { return resolve(); }
      setTimeout(tick, 150);
    };
    tick();
  });
}

async function openTool(url) {
  const tab = await chrome.tabs.create({ url });
  return tab;
}

async function sendPdf(url) {
  if (!/^(https?|file|ftp):/i.test(url || '')) return openTool(SITE + 'labels.html');
  try {
    const r = await fetch(url, { credentials: 'include' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const buf = new Uint8Array(await r.arrayBuffer());
    const head = String.fromCharCode(...buf.subarray(0, 5));
    if (head !== '%PDF-') throw new Error('not a pdf');
    let name = 'label.pdf';
    try { name = decodeURIComponent(url.split('#')[0].split('?')[0].split('/').pop()) || name; } catch (e) {}
    if (!/\.pdf$/i.test(name)) name += '.pdf';
    const tab = await openTool(SITE + 'connect.html');
    await waitComplete(tab.id);
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      world: 'MAIN',
      func: (n, b) => {
        const go = () => window.postMessage({ lk: 'file', name: n, type: 'application/pdf', b64: b }, location.origin);
        go();
        setTimeout(go, 900);
      },
      args: [name, toB64(buf)]
    });
  } catch (e) {
    chrome.action.setBadgeText({ text: '!' });
    setTimeout(() => chrome.action.setBadgeText({ text: '' }), 4000);
    openTool(SITE + 'labels.html?from=extension');
  }
}

chrome.action.onClicked.addListener((tab) => sendPdf(tab.url));

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({ id: 'lk-link', title: 'Open this PDF in LabelKaat', contexts: ['link'] });
  chrome.contextMenus.create({ id: 'lk-page', title: 'Open this page’s PDF in LabelKaat', contexts: ['page'] });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  sendPdf(info.menuItemId === 'lk-link' ? info.linkUrl : (info.pageUrl || (tab && tab.url)));
});
