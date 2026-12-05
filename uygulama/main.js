'use strict';
// Fanus masaüstü uygulaması: pencereyi, masaüstü modunu, tepsi simgesini ve diske kaydı yönetir.
const { app, BrowserWindow, ipcMain, Tray, Menu, globalShortcut, screen, nativeImage, nativeTheme } = require('electron');
const path = require('path');
const fs = require('fs');

const TEST = process.argv.includes('--fanus-test');
const ILET = process.platform === 'win32' || process.platform === 'darwin';   // fare olaylarını iletme yalnızca bu ikisinde var
if (!app.requestSingleInstanceLock()) { app.quit(); process.exit(0); }

let win = null, tepsi = null, gecis = false, surukle = null, boyutla = null, kayitZ = null, sonOdak = 0;
// --fanus-test ile çalıştırılınca veri klasörüne kısa bir günlük yazar; uzaktan bakılamayan ortamlarda (ör. Wine) ne olduğunu görmek için.
function gunluk(m) {
  if (!TEST) return;
  try { fs.mkdirSync(app.getPath('userData'), { recursive: true }); fs.appendFileSync(path.join(app.getPath('userData'), 'test-gunluk.txt'), new Date().toISOString().slice(11, 23) + ' ' + m + '\n'); } catch (_) {}
}
// ustte: masaüstü modunda öbür pencerelerin üstünde kalsın mı. 0.5'ten beri kapalı gelir: başka bir pencere açılınca Fanus onun altında kalır.
// surum: ayar dosyasının biçimi (2: 'ustte' bir kez kapatıldı; eski kurulumlarda açık kayıtlıydı).
const ayar = { mod: 'masaustu', ustte: false, kilit: false, fps: 60, dunya: 'Dünya 1', sinir: null, pencereSinir: null, surum: 2 };

/* ---------- Dosyalar ---------- */
const veriKok = () => app.getPath('userData');
const ayarYolu = () => path.join(veriKok(), 'ayar.json');
const dunyaDizini = () => path.join(veriKok(), 'dunyalar');
const temizAd = ad => String(ad == null ? '' : ad).replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 40) || 'Dünya 1';
const dunyaYolu = ad => path.join(dunyaDizini(), temizAd(ad) + '.json');

function ayarOku() {
  try {
    const v = JSON.parse(fs.readFileSync(ayarYolu(), 'utf8'));
    for (const k of Object.keys(ayar)) if (v && k in v) ayar[k] = v[k];
    if (!v || !(v.surum >= 2)) ayar.ustte = false;      // eski sürümden kalan ayar: hep üstte durma artık kendiliğinden açık gelmez (tepsiden ya da Ayarlar'dan açılır)
  } catch (_) {}
  ayar.surum = 2;
  if (ayar.mod !== 'pencere') ayar.mod = 'masaustu';
  if (![15, 30, 60].includes(ayar.fps)) ayar.fps = 60;
  ayar.dunya = temizAd(ayar.dunya);
  ayar.ustte = !!ayar.ustte;
  ayar.kilit = false;                    // her açılışta kilitsiz başla
}
function ayarYazHemen() {
  clearTimeout(kayitZ);
  try { fs.mkdirSync(veriKok(), { recursive: true }); fs.writeFileSync(ayarYolu(), JSON.stringify(ayar)); } catch (_) {}
}
function ayarYaz() { clearTimeout(kayitZ); kayitZ = setTimeout(ayarYazHemen, 200); }

// Dünya dosyası önce geçici ada yazılır, sonra yerine taşınır: yarıda kesilirse eski kayıt bozulmaz.
function dunyaYaz(ad, veri) {
  if (typeof veri !== 'string' || !veri || veri.length > 16e6) return false;      // 1.6: büyük fanusun kaydı daha uzun
  try {
    fs.mkdirSync(dunyaDizini(), { recursive: true });
    const yol = dunyaYolu(ad), gecici = yol + '.yeni';
    fs.writeFileSync(gecici, veri);
    fs.renameSync(gecici, yol);
    return true;
  } catch (_) { return false; }
}
function dunyaOku(ad) { try { return fs.readFileSync(dunyaYolu(ad), 'utf8'); } catch (_) { return null; } }
function dunyaListe() { try { return fs.readdirSync(dunyaDizini()).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)); } catch (_) { return []; } }
function dunyaSil(ad) { try { fs.unlinkSync(dunyaYolu(ad)); } catch (_) {} }

/* ---------- Pencere ---------- */
const resim = ad => { try { return nativeImage.createFromPath(path.join(__dirname, 'build', ad)); } catch (_) { return nativeImage.createEmpty(); } };

function gorunurMu(b) {
  if (!b || !Number.isFinite(b.x + b.y + b.width + b.height) || b.width < 200 || b.height < 200) return false;
  return screen.getAllDisplays().some(d => {
    const a = d.workArea;
    return b.x + 80 < a.x + a.width && b.x + b.width - 80 > a.x && b.y + 40 < a.y + a.height && b.y + b.height - 80 > a.y;
  });
}
function varsayilanSinir(masa) {
  const a = screen.getPrimaryDisplay().workArea;
  if (masa) {
    const w = Math.min(460, a.width - 40), h = Math.min(600, a.height - 40);
    return { x: a.x + a.width - w - 24, y: a.y + a.height - h - 24, width: w, height: h };
  }
  const w = Math.min(1180, a.width - 80), h = Math.min(780, a.height - 80);
  return { x: a.x + Math.round((a.width - w) / 2), y: a.y + Math.round((a.height - h) / 2), width: w, height: h };
}
function sinirSakla() {
  if (!win || win.isDestroyed() || win.isMinimized()) return;
  if (ayar.mod === 'masaustu') ayar.sinir = win.getBounds(); else ayar.pencereSinir = win.getBounds();
  ayarYaz();
}

function pencereAc() {
  const masa = ayar.mod === 'masaustu';
  const kayitli = masa ? ayar.sinir : ayar.pencereSinir;
  const s = gorunurMu(kayitli) ? kayitli : varsayilanSinir(masa);
  gunluk('pencere kuruluyor: ' + JSON.stringify(s));
  win = new BrowserWindow({
    x: s.x, y: s.y, width: s.width, height: s.height,
    minWidth: masa ? 280 : 560, minHeight: masa ? 340 : 460,
    show: false, title: 'Fanus', icon: resim('simge.png'),
    // Masaüstü modu: çerçevesiz ve saydam. Saydam pencere Windows'ta kullanıcı tarafından boyutlandırılamaz; boyutu köşedeki tutamak değiştirir.
    frame: !masa, transparent: masa, backgroundColor: masa ? '#00000000' : nativeTheme.shouldUseDarkColors ? '#0e1513' : '#dfe7e2',
    resizable: !masa, maximizable: !masa, fullscreenable: false, hasShadow: !masa,
    alwaysOnTop: masa && ayar.ustte, autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true,
      backgroundThrottling: false,       // başka programla çalışırken de sürsün
      spellcheck: false, devTools: TEST,
    },
  });
  gunluk('pencere nesnesi oluştu');
  win.setMenuBarVisibility(false);
  if (masa && ayar.ustte) win.setAlwaysOnTop(true, 'floating');
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.loadFile(path.join(__dirname, 'app', 'fanus.html'));
  win.once('ready-to-show', () => { if (win && !win.isDestroyed()) win.show(); gunluk('pencere gösterildi'); });
  if (TEST) {
    const wc = win.webContents;
    wc.on('render-process-gone', (_e, d) => gunluk('sayfa süreci gitti: ' + JSON.stringify(d)));
    wc.on('console-message', (_e, duzey, mesaj) => { if (duzey >= 2) gunluk('sayfa: ' + String(mesaj).slice(0, 300)); });
    wc.on('did-fail-load', (_e, kod, ne) => gunluk('yüklenemedi: ' + kod + ' ' + ne));
    wc.on('did-finish-load', () => {
      gunluk('sayfa yüklendi; pencere ' + JSON.stringify(win.getBounds()) + ' üstte=' + win.isAlwaysOnTop());
      const yokla = () => wc.executeJavaScript(`(() => { const k = document.getElementById('dunya'), g = k && k.getContext('webgl2'); const e = g && g.getExtension('WEBGL_debug_renderer_info'); return JSON.stringify({ sinif: document.documentElement.className, cizim: document.getElementById('yok').hidden, gl: g ? (e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'var') : null, say: window.__fanus ? __fanus.say() : null, gizli: document.hidden }); })()`).then(r => gunluk('yoklama: ' + r)).catch(e => gunluk('yoklama hatası: ' + e.message));
      setTimeout(yokla, 2500);
      setTimeout(() => { yokla(); wc.executeJavaScript(`window.__fanus && __fanus.kaydetEs()`).then(r => gunluk('kayıt: ' + r + ' → ' + JSON.stringify(dunyaListe()))).catch(() => {}); }, 6000);
      if (process.argv.includes('--fanus-test-cik')) setTimeout(() => { gunluk('çıkılıyor'); cik(); }, 9000);
    });
  }
  win.on('moved', sinirSakla);
  win.on('resized', sinirSakla);
  for (const olay of ['show', 'hide', 'minimize', 'restore']) win.on(olay, () => { tepsiGuncelle(); durumBildir(); });
  win.on('blur', () => { sonOdak = Date.now(); });
  win.on('closed', () => {
    win = null; surukle = boyutla = null;
    if (gecis) { gecis = false; pencereAc(); }
  });
  tepsiGuncelle();
}

function kilitAyarla(v) {
  ayar.kilit = !!v;
  if (!win || win.isDestroyed()) return;
  if (ayar.mod === 'masaustu') {
    // Kilitliyken pencere hiçbir tıklamayı almaz; kilit açılınca yine yalnızca fanusun üstünde alır.
    if (ayar.kilit) win.setIgnoreMouseEvents(true);
    else if (ILET) win.setIgnoreMouseEvents(true, { forward: true });
    else win.setIgnoreMouseEvents(false);
  }
}
// Pencere gizliyken ya da simge durumundayken sayfa çizmeyi bırakır; dünya çok az işlemciyle yavaşça yaşar.
const gorunurMuSu = () => !!win && !win.isDestroyed() && win.isVisible() && !win.isMinimized();
function durumBildir() { if (win && !win.isDestroyed()) win.webContents.send('durum', { kilit: ayar.kilit, ustte: ayar.ustte, gorunur: gorunurMuSu() }); }

function ayarUygula(y) {
  if (!y || typeof y !== 'object') return;
  if (typeof y.dunya === 'string') ayar.dunya = temizAd(y.dunya);
  if ([15, 30, 60].includes(y.fps)) ayar.fps = y.fps;
  if ('ustte' in y) {
    ayar.ustte = !!y.ustte;
    if (win && !win.isDestroyed() && ayar.mod === 'masaustu') win.setAlwaysOnTop(ayar.ustte, 'floating');
  }
  if ('kilit' in y) kilitAyarla(y.kilit);
  const modDegisti = (y.mod === 'pencere' || y.mod === 'masaustu') && y.mod !== ayar.mod;
  if (modDegisti) { ayar.mod = y.mod; ayar.kilit = false; }
  ayarYaz(); tepsiGuncelle(); durumBildir();
  if (modDegisti) {
    // Pencere türü sonradan değiştirilemez: kapat (sayfa kapanırken dünyayı kaydeder), yenisini aç.
    if (win && !win.isDestroyed()) { gecis = true; win.close(); } else pencereAc();
  }
}

// Ctrl+Alt+F: görünüyorsa hemen gizler, gizliyse geri getirir.
function gosterGizle() {
  if (!win || win.isDestroyed()) { pencereAc(); return; }
  if (win.isVisible()) win.hide(); else { win.show(); win.focus(); }
}
// Pencereyi öne getirir (başka pencerelerin altında kalmış olabilir).
function oneGetir() {
  if (!win || win.isDestroyed()) { pencereAc(); return; }
  if (win.isMinimized()) win.restore();
  win.show(); win.moveTop(); win.focus();
}
// Tepsi simgesine tıklama: Fanus arkada kalmışsa ya da gizliyse öne getirir; zaten öndeyse gizler.
// (Tepsiye tıklamak odağı pencereden alır; az önce odaktaysa "öndeydi" sayılır.)
function tepsiTik() {
  if (!win || win.isDestroyed()) { pencereAc(); return; }
  const ondeydi = win.isVisible() && !win.isMinimized() && (win.isFocused() || Date.now() - sonOdak < 500);
  if (ondeydi) win.hide(); else oneGetir();
}
// Alttaki araç ve malzeme şeridini gizle ya da göster (pencere odakta olmasa da; sayfada Tab aynı işi görür)
function aracDegis() { if (win && !win.isDestroyed() && win.isVisible()) win.webContents.send('durum', { aracDegis: true }); }
function cik() { ayarYazHemen(); gecis = false; app.quit(); }

/* ---------- Tepsi simgesi ---------- */
function tepsiGuncelle() {
  if (!tepsi) return;
  const gorunur = !!win && !win.isDestroyed() && win.isVisible();
  tepsi.setContextMenu(Menu.buildFromTemplate([
    { label: gorunur ? 'Gizle' : 'Göster', accelerator: 'Control+Alt+F', click: gosterGizle },
    { label: 'Öne getir', enabled: gorunur, click: oneGetir },
    { label: 'Araç şeridini gizle ya da göster', enabled: gorunur, accelerator: 'Control+Alt+A', click: aracDegis },
    { type: 'separator' },
    { label: 'Kilitli: tıklamalar fanusun içinden geçer', type: 'checkbox', checked: ayar.kilit, accelerator: 'Control+Alt+K', click: m => ayarUygula({ kilit: m.checked }) },
    { label: 'Öbür pencerelerin üstünde kal', type: 'checkbox', checked: ayar.ustte, enabled: ayar.mod === 'masaustu', click: m => ayarUygula({ ustte: m.checked }) },
    { type: 'separator' },
    { label: 'Masaüstü modu', type: 'radio', checked: ayar.mod === 'masaustu', click: () => ayarUygula({ mod: 'masaustu' }) },
    { label: 'Normal pencere', type: 'radio', checked: ayar.mod === 'pencere', click: () => ayarUygula({ mod: 'pencere' }) },
    { type: 'separator' },
    { label: 'Çık', click: cik },
  ]));
}
function tepsiKur() {
  try {
    tepsi = new Tray(resim('tepsi.png'));
    tepsi.setToolTip('Fanus');
    tepsi.on('click', tepsiTik);
    tepsiGuncelle();
  } catch (_) { tepsi = null; }
}

/* ---------- Sayfayla konuşma ---------- */
const bizden = e => !!win && !win.isDestroyed() && e.sender === win.webContents;
ipcMain.on('baslangic', e => { e.returnValue = { mod: ayar.mod, ustte: ayar.ustte, kilit: ayar.kilit, fps: ayar.fps, dunya: ayar.dunya, surum: app.getVersion(), test: TEST }; });
ipcMain.on('dunya-liste', e => { e.returnValue = bizden(e) ? dunyaListe() : []; });
ipcMain.on('dunya-oku', (e, ad) => { e.returnValue = bizden(e) ? dunyaOku(ad) : null; });
ipcMain.on('dunya-yaz', (e, ad, veri) => { if (bizden(e)) dunyaYaz(ad, veri); });
ipcMain.on('dunya-yaz-es', (e, ad, veri) => { e.returnValue = bizden(e) ? dunyaYaz(ad, veri) : false; });
ipcMain.on('dunya-sil', (e, ad) => { if (bizden(e)) dunyaSil(ad); });
ipcMain.on('ayar', (e, yama) => { if (bizden(e)) ayarUygula(yama); });
ipcMain.on('gizle', e => { if (bizden(e)) win.hide(); });
ipcMain.on('cik', e => { if (bizden(e)) cik(); });
ipcMain.on('yeniden', e => { if (bizden(e)) win.webContents.reload(); });      // 1.6
// Fanusun dışındaki tıklamalar arkadaki programa geçsin: sayfa, imleç fanusun üstünde mi diye haber verir.
ipcMain.on('fare', (e, yoksay) => {
  if (!bizden(e) || ayar.mod !== 'masaustu' || ayar.kilit || !ILET) return;
  win.setIgnoreMouseEvents(!!yoksay, { forward: true });
});
// Ahşap tabandan tutup taşıma. Boyut her adımda yeniden verilir; ölçekli ekranlarda pencerenin kayarak büyümesini önler.
ipcMain.on('tasi', (e, asama) => {
  if (!bizden(e)) return;
  const p = screen.getCursorScreenPoint();
  if (asama === 'basla') { const b = win.getBounds(); surukle = { px: p.x, py: p.y, x: b.x, y: b.y, w: b.width, h: b.height }; }
  else if (asama === 'sur' && surukle) win.setBounds({ x: surukle.x + p.x - surukle.px, y: surukle.y + p.y - surukle.py, width: surukle.w, height: surukle.h });
  else if (asama === 'bitir') { surukle = null; sinirSakla(); }
});
ipcMain.on('boyut', (e, asama) => {
  if (!bizden(e)) return;
  const p = screen.getCursorScreenPoint();
  if (asama === 'basla') boyutla = { px: p.x, py: p.y, b: win.getBounds() };
  else if (asama === 'sur' && boyutla) {
    const b = boyutla.b;
    win.setBounds({ x: b.x, y: b.y, width: Math.max(280, Math.min(1600, b.width + p.x - boyutla.px)), height: Math.max(340, Math.min(1600, b.height + p.y - boyutla.py)) });
  } else if (asama === 'bitir') { boyutla = null; sinirSakla(); }
});

/* ---------- Uygulama ---------- */
app.on('second-instance', oneGetir);
app.on('window-all-closed', () => { if (!gecis) cik(); });
app.on('will-quit', () => { try { globalShortcut.unregisterAll(); } catch (_) {} });
app.whenReady().then(() => {
  gunluk('hazır; platform=' + process.platform + ' sürüm=' + app.getVersion());
  Menu.setApplicationMenu(null);
  ayarOku();
  tepsiKur();
  gunluk('tepsi ' + (tepsi ? 'kuruldu' : 'kurulamadı'));
  pencereAc();
  gunluk('pencere açıldı; mod=' + ayar.mod);
  try {
    globalShortcut.register('Control+Alt+F', gosterGizle);
    globalShortcut.register('Control+Alt+K', () => ayarUygula({ kilit: !ayar.kilit }));
    globalShortcut.register('Control+Alt+A', aracDegis);
  } catch (_) {}
});
