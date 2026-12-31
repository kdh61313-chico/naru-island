'use strict';
const { app, BrowserWindow, Menu, protocol, net, shell } = require('electron'), path = require('path'), { pathToFileURL } = require('url');
const WWW = path.join(__dirname, 'www'), HOME = 'app://naru/index.html';
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
let win = null;
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    protocol.handle('app', r => { const f = path.normalize(path.join(WWW, decodeURIComponent(new URL(r.url).pathname))); return f.startsWith(WWW + path.sep) ? net.fetch(pathToFileURL(f).href) : new Response('', { status: 404 }); });
    win = new BrowserWindow({ width: 1600, height: 900, minWidth: 480, minHeight: 480, backgroundColor: '#17506b', title: '나루섬', icon: path.join(WWW, 'icons/icon-512.png'), webPreferences: { preload: path.join(__dirname, 'preload.js'), sandbox: true, contextIsolation: true, nodeIntegration: false } });
    const wc = win.webContents, out = u => { if (u.startsWith('https://')) shell.openExternal(u); };
    wc.setWindowOpenHandler(({ url }) => { out(url); return { action: 'deny' }; }); wc.on('will-navigate', (e, url) => { if (!url.startsWith('app://naru/')) { e.preventDefault(); out(url); } });
    wc.session.setPermissionRequestHandler((_, p, ok) => ok(p === 'clipboard-sanitized-write' || p === 'fullscreen'));
    wc.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && (i.key === 'F11' || (i.alt && i.key === 'Enter'))) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
    let bye = false; win.on('close', e => { if (bye) return; e.preventDefault(); bye = true; Promise.race([wc.executeJavaScript('typeof save === "function" && save()').catch(() => {}), new Promise(r => setTimeout(r, 1500))]).then(() => { wc.session.flushStorageData(); win.close(); }); });
    win.loadURL(HOME);
  });
  app.on('window-all-closed', () => app.quit());
}
