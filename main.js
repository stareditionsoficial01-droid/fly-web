const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const path = require('path');

const dec = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

function parse(xml) {
  const items = [], re = /<item>([\s\S]*?)<\/item>/g;
  let m;
  while ((m = re.exec(xml)) && items.length < 30) {
    const b = m[1];
    const get = (t) => { const r = new RegExp('<' + t + '[^>]*>([\\s\\S]*?)</' + t + '>').exec(b); return r ? dec(r[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim()) : ''; };
    const s = /<source url="([^"]+)"[^>]*>([\s\S]*?)<\/source>/.exec(b);
    let title = get('title');
    const source = s ? dec(s[2]) : '';
    if (source && title.endsWith(' - ' + source)) title = title.slice(0, -(source.length + 3));
    items.push({ title, link: get('link'), date: get('pubDate'), source, sourceUrl: s ? s[1] : '' });
  }
  return items;
}

// notícias via Google News (RSS), buscadas aqui no processo principal para evitar bloqueio de CORS
ipcMain.handle('news', async (_, topic) => {
  if (!/^[A-Z]*$/.test(topic || '')) return { items: [] };
  const base = topic ? 'https://news.google.com/rss/headlines/section/topic/' + topic : 'https://news.google.com/rss';
  try {
    const res = await fetch(base + '?hl=pt-BR&gl=BR&ceid=BR:pt-419', { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(10000) });
    return { items: parse(await res.text()) };
  } catch (e) { return { items: [] }; }
});

function create() {
  Menu.setApplicationMenu(null);
  const win = new BrowserWindow({
    width: 1300, height: 850, title: 'Fly Browser', icon: path.join(__dirname, 'icon.png'), backgroundColor: '#121216',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), webviewTag: true }
  });
  win.loadFile('index.html');
  win.webContents.on('did-attach-webview', (e, wc) => {
    wc.setWindowOpenHandler(({ url }) => { win.webContents.send('open-url', url); return { action: 'deny' }; });
  });
}
app.whenReady().then(create);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
