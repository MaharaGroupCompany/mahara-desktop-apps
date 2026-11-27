// BeBold Cashier: غلاف سطح مكتب بيفتح النظام المباشر (دايمًا آخر نسخة). مفيش أي بيانات أو أسرار جوّه البرنامج.
const { app, BrowserWindow, shell, Menu, session } = require('electron');
const path = require('path');
const HOME = 'https://bebold-cafe-pos.web.app/pos/';
const ORIGIN = 'https://bebold-cafe-pos.web.app';
if (!app.requestSingleInstanceLock()) app.quit();
let win;
function create() {
  // قائمة تحرير مخفية: من غيرها Ctrl+V/C/X/A مش بتشتغل في خانات الدخول
  Menu.setApplicationMenu(Menu.buildFromTemplate([{ label: 'Edit', submenu: [
    { role: 'undo' }, { role: 'redo' }, { type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'pasteAndMatchStyle' }, { role: 'selectAll' },
    { role: 'reload' }, { role: 'togglefullscreen' }] }]));
  win = new BrowserWindow({ width: 1280, height: 860, minWidth: 380, minHeight: 600, show: false, backgroundColor: '#f4f6fa', title: 'BeBold Cashier',
    icon: path.join(__dirname, 'build', 'icon.ico'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false, backgroundThrottling: false } });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.setMenuBarVisibility(false);
  // قائمة كليك يمين: قص/نسخ/لصق
  win.webContents.on('context-menu', (_e, p) => {
    const t = [];
    if (p.isEditable) t.push({ role: 'undo' }, { role: 'redo' }, { type: 'separator' }, { role: 'cut' });
    if (p.isEditable || p.selectionText) t.push({ role: 'copy' });
    if (p.isEditable) t.push({ role: 'paste' }, { role: 'selectAll' });
    if (t.length) Menu.buildFromTemplate(t).popup({ window: win });
  });
  win.loadURL(HOME);
  win.webContents.on('did-fail-load', (_e, code, _d, url, isMain) => { if (isMain && code !== -3) win.loadFile(path.join(__dirname, 'offline.html')); });
  // التنقل جوّه نطاق مهارا بس. أي رابط خارجي بيفتح في المتصفح العادي.
  const inside = u => { try { return new URL(u).origin === ORIGIN; } catch { return false; } };
  win.webContents.on('will-navigate', (e, u) => { if (!inside(u) && !u.startsWith('file:')) { e.preventDefault(); if (u.startsWith('https://')) shell.openExternal(u); } });
  win.webContents.setWindowOpenHandler(({ url }) => { if (inside(url)) return { action: 'allow' }; if (url.startsWith('https://')) shell.openExternal(url); return { action: 'deny' }; });
}
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_wc, perm, cb) => cb(['media', 'clipboard-sanitized-write'].includes(perm)));
  create();
  setInterval(() => { if (win && win.webContents.getURL().startsWith('file:') && require('electron').net.isOnline()) win.loadURL(HOME); }, 5000);
});
app.on('window-all-closed', () => app.quit());
