// 1.6 masaüstü uygulaması (Linux'ta Electron, sınama kipi dışında, gerçek açılış): ilk açılışta ada 96; 1.5'ten kalan 64'lük dünya kendi boyunda açılır
// (sayfa bir kez yeniden açılır); Yeni ada ile 96'ya, Dünyalar'dan 64'e geçiş (sayfa uygulamanın yeniden açma çağrısıyla açılır); kayıtlar diskte.
// Kullanım: xvfb-run -a -s "-screen 0 1600x1000x24" node test2/uyg16.mjs
import { _electron as electron, chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { mkdtempSync, readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
const ESKI = new URL('./eski/Fanus-1.5.0.html', import.meta.url).pathname;
const ac = dizin => electron.launch({ executablePath: '/home/claude/fanus-app/node_modules/electron/dist/electron', args: ['/home/claude/fanus-app', '--no-sandbox', `--user-data-dir=${dizin}`] });
const bekle = ms => new Promise(c => setTimeout(c, ms));
let gecen = 0, kalan = 0;
const bak = (ad, kosul, ek = '') => { if (kosul) gecen++; else kalan++; console.log((kosul ? '  ✓ ' : '  ✗ ') + ad + (ek ? '  ' + ek : '')); };
const hatalar = [];
const adres = app => app.evaluate(({ BrowserWindow }) => { const w = BrowserWindow.getAllWindows()[0]; return w ? w.webContents.getURL() : ''; });
const kare = u => (u.split('#')[1] || '');
const dosya = (dizin, ad) => { try { return JSON.parse(readFileSync(`${dizin}/dunyalar/${ad}.json`, 'utf8')); } catch (_) { return null; } };
const dosyalar = dizin => { try { return readdirSync(dizin + '/dunyalar').filter(f => f.endsWith('.json')).sort(); } catch (_) { return []; } };
const ayar = dizin => { try { return JSON.parse(readFileSync(dizin + '/ayar.json', 'utf8')); } catch (_) { return null; } };
// Sayfa yüklemelerini say (yeniden açılmalar)
function dinle(app, s) {
  // Yeniden açılan sayfada duyuruların günlüğü (bildirim kısa sürede değişebilir: ör. bir keşif)
  s.addInitScript(() => { window.__duyurular = []; document.addEventListener('DOMContentLoaded', () => { const e = document.getElementById('duyuru'); if (e) { if (e.textContent) window.__duyurular.push(e.textContent); new MutationObserver(() => window.__duyurular.push(e.textContent)).observe(e, { childList: true, characterData: true, subtree: true }); } }); }).catch(() => {});
  s.yukleme = 0;
  s.on('load', () => { s.yukleme++; });
  s.on('pageerror', e => hatalar.push('HATA: ' + e.message));
  s.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
}
// Dosya beklenen hâle gelene dek bekle
async function bekleDosya(dizin, ad, kosul, sure = 25000) {
  const t0 = Date.now();
  while (Date.now() - t0 < sure) { const v = dosya(dizin, ad); if (v && kosul(v)) return v; await bekle(300); }
  return dosya(dizin, ad);
}
// Sayfa hazır: dünya adı yazılmış, çizim başlamış
const hazir = async (s, sure = 30000) => { const t0 = Date.now(); while (Date.now() - t0 < sure) { const ok = await s.evaluate(() => document.getElementById('yok').hidden && !!document.getElementById('dunyaAd').textContent).catch(() => false); if (ok) return true; await bekle(250); } return false; };

/* ---- 1) İlk açılış: ada 96 ---- */
{
  console.log('\n— İlk açılış —');
  const dizin = mkdtempSync('/tmp/fanus-u16a-');
  const app = await ac(dizin), s = await app.firstWindow();
  dinle(app, s);
  await hazir(s);
  const d1 = await bekleDosya(dizin, 'Dünya 1', v => v.nx > 0);
  bak('ilk açılışta ada 96 kurulur ve diske 96 yazılır; sayfa yeniden açılmaz', d1 && d1.nx === 96 && d1.ny === 56 && kare(await adres(app)) === '' && s.yukleme <= 1, JSON.stringify({ nx: d1 && d1.nx, yp: d1 && d1.yp.length, adres: kare(await adres(app)), yukleme: s.yukleme }));
  await app.close();
}

/* ---- 2) 1.5'ten geçiş ve boy geçişleri ---- */
{
  console.log('\n— 1.5’ten geçiş, boy geçişleri —');
  // 1.5.0'da bir ada kurup kaydını al (tarayıcıda, sınama kipinde)
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const se = await (await b.newContext()).newPage();
  await se.goto('file://' + ESKI + '#test');
  await se.waitForFunction(() => window.__fanus && __fanus.say().yuz > 0, null, { timeout: 60000 });
  const k15 = await se.evaluate(() => { __fanus.yeniDunya(4242); return JSON.stringify(__fanus.durum()); });
  await b.close();
  const v15 = JSON.parse(k15);
  const dizin = mkdtempSync('/tmp/fanus-u16b-');
  mkdirSync(dizin + '/dunyalar', { recursive: true });
  writeFileSync(dizin + '/dunyalar/Dünya 1.json', k15);
  writeFileSync(dizin + '/ayar.json', JSON.stringify({ mod: 'masaustu', ustte: false, kilit: false, fps: 60, dunya: 'Dünya 1', sinir: null, pencereSinir: null, surum: 2 }));
  let app = await ac(dizin), s = await app.firstWindow();
  dinle(app, s);
  await hazir(s); await bekle(2500);
  let d1 = await bekleDosya(dizin, 'Dünya 1', v => v.z > v15.z, 20000);
  bak('1.5’ten kalan 64’lük dünya 64’te açılır (sayfa bir kez #b64 ile yeniden açılır), diskteki kaydı 64 kalır, yapıları yerinde', kare(await adres(app)) === 'b64' && s.yukleme >= 1 && s.yukleme <= 2 && d1 && d1.nx === 64 && d1.z > v15.z && d1.yp.length === v15.yp.length && dosyalar(dizin).join() === 'Dünya 1.json',
    JSON.stringify({ adres: kare(await adres(app)), yeniden: s.yukleme, nx: d1 && d1.nx, yeni: d1 && d1.z > v15.z, yp: [d1 && d1.yp.length, v15.yp.length], dosyalar: dosyalar(dizin) }));
  // Üç kez gidip gelme: Yeni ada (96) → Dünya 1 (64) → Dünya 2 (96) → Dünya 1 (64)
  const gec = async (fn, arg) => { const y0 = s.yukleme; await s.evaluate(fn, arg).catch(() => {}); const t0 = Date.now(); while (s.yukleme === y0 && Date.now() - t0 < 15000) await bekle(100); await hazir(s); await bekle(1200); return s.yukleme - y0; };
  const satir = ad => { document.getElementById('dunyaBtn').click(); const b = [...document.querySelectorAll('.dunya-satir')].find(b => b.textContent.includes(ad)); if (b) b.click(); };
  let n = await gec(() => document.getElementById('dunyaAda').click());
  let d2 = await bekleDosya(dizin, 'Dünya 2', v => v.nx > 0, 8000);
  let ay = ayar(dizin), duyuru = await s.evaluate(() => (window.__duyurular || []).join(' | ')).catch(() => '');
  bak('Yeni ada: sayfa bir kez yeniden açılır (#b96), Dünya 2 hemen 96 yazılır, ayar Dünya 2', n === 1 && kare(await adres(app)) === 'b96' && d2 && d2.nx === 96 && ay && ay.dunya === 'Dünya 2' && /Dünya 2 açıldı: yeni bir ada/.test(duyuru), JSON.stringify({ yeniden: n, adres: kare(await adres(app)), nx: d2 && d2.nx, ayar: ay && ay.dunya, duyuru }));
  d1 = dosya(dizin, 'Dünya 1');
  bak('Dünya 1 kaydı 64 kaldı', d1 && d1.nx === 64 && d1.yp.length === v15.yp.length);
  for (const [ad, boy] of [['Dünya 1', 64], ['Dünya 2', 96], ['Dünya 1', 64]]) {
    n = await gec(satir, ad);
    ay = ayar(dizin); duyuru = await s.evaluate(() => (window.__duyurular || []).join(' | ')).catch(() => '');
    const ac_ = await s.evaluate(() => document.getElementById('dunyaAd').textContent).catch(() => '');
    const f1 = dosya(dizin, 'Dünya 1'), f2 = dosya(dizin, 'Dünya 2');
    bak(`Dünyalar’dan ${ad} (${boy}): bir kez yeniden açılır, “açıldı” yazılır, ayar ve kayıtlar doğru`, n === 1 && kare(await adres(app)) === 'b' + boy && ac_ === ad && ay && ay.dunya === ad && duyuru.split(' | ').includes(ad + ' açıldı.') && f1 && f1.nx === 64 && f1.yp.length === v15.yp.length && f2 && f2.nx === 96 && dosyalar(dizin).join() === 'Dünya 1.json,Dünya 2.json',
      JSON.stringify({ yeniden: n, adres: kare(await adres(app)), acik: ac_, ayar: ay && ay.dunya, duyuru, dosyalar: dosyalar(dizin) }));
  }
  await app.close();
  // Yeniden açılış: son dünya (64) doğrudan 64'le açılır, sayfa yeniden açılmaz
  app = await ac(dizin); s = await app.firstWindow();
  dinle(app, s);
  await hazir(s); await bekle(4000);
  const acik = await s.evaluate(() => [document.getElementById('dunyaAd').textContent, localStorage.getItem('fanus3b.boy')]).catch(() => []);
  bak('uygulama yeniden açılınca Dünya 1 doğrudan 64’le açılır (adreste # yok, yeniden açılma yok)', kare(await adres(app)) === '' && s.yukleme <= 1 && acik[0] === 'Dünya 1' && acik[1] === '64', JSON.stringify({ adres: kare(await adres(app)), yukleme: s.yukleme, acik }));
  await app.close();
}

console.log('\nsayfa hataları: ' + hatalar.length + (hatalar.length ? '\n' + hatalar.slice(0, 6).join('\n') : ''));
console.log(`\nuyg16: ${gecen} geçti, ${kalan} kaldı`);
process.exit(kalan || hatalar.length ? 1 : 0);
