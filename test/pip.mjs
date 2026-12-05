// Tarayıcıdaki köşe penceresi (Document Picture-in-Picture): fanus başka pencereye taşınınca çizim ve oyun sürüyor mu?
// Kullanım: xvfb-run -a -s "-screen 0 1400x900x24" node test2/pip.mjs
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { execSync } from 'node:child_process';
const t = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: false, args: ['--no-sandbox', '--window-size=1200,800', '--window-position=0,0'] });
const b = await t.newContext({ viewport: null });
const s = await b.newPage();
const hatalar = []; s.on('pageerror', e => hatalar.push(e.message)); s.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
await s.goto('file:///home/claude/fanus/dist/Fanus.html#test');
await s.waitForTimeout(1500);
const renkOku = () => s.evaluate(() => {
  const k = (documentPictureInPicture.window || window).document.getElementById('dunya') || document.getElementById('dunya');
  const g = k.getContext('webgl2'), hata = __fanus.ciz();
  const p = new Uint8Array(4); g.readPixels(k.width >> 1, (k.height * .55) | 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, p);
  return { kayip: g.isContextLost(), hata, boyut: [k.width, k.height], piksel: Array.from(p) };
});
console.log('sekmede:', JSON.stringify(await renkOku()));
await s.click('#ayarBtn'); await s.waitForTimeout(300);
console.log('köşe düğmesi görünür:', await s.isVisible('#kose'));
await s.click('#kose'); await s.waitForTimeout(2200);
const d1 = await s.evaluate(() => { const p = documentPictureInPicture.window; return p ? { pip: true, boyut: [p.innerWidth, p.innerHeight], sinif: p.document.documentElement.className, kaydirma: [p.document.documentElement.scrollWidth, p.document.documentElement.scrollHeight], say: __fanus.say().bosluk, yertutucu: !document.getElementById('yertutucu').hidden } : { pip: false }; });
console.log('köşe penceresi:', JSON.stringify(d1));
console.log('köşede çizim:', JSON.stringify(await renkOku()));
try { execSync('import -window root /tmp/pip-ekran.png'); } catch (e) { console.log('ekran alınamadı'); }
const d2 = await s.evaluate(async () => {
  const p = documentPictureInPicture.window, k = p.document.getElementById('dunya'), r = k.getBoundingClientRect();
  const say = () => { let n = 0; for (const v of __fanus.g) if (v === 2) n++; return n; };
  const once = say(), tik0 = __fanus.say().tik, aci0 = __fanus.durum().ac;
  const ev = (tip, x, y) => k.dispatchEvent(new p.PointerEvent(tip, { bubbles: true, clientX: r.left + r.width * x, clientY: r.top + r.height * y, button: 0, pointerId: 77, pointerType: 'mouse', isPrimary: true }));
  ev('pointermove', .5, .4); const hedef = JSON.stringify(__fanus.hedef());
  ev('pointerdown', .5, .4);
  await new Promise(z => setTimeout(z, 900));
  ev('pointerup', .5, .4);
  p.document.dispatchEvent(new p.KeyboardEvent('keydown', { key: 'q', bubbles: true }));
  await new Promise(z => setTimeout(z, 700));
  p.document.querySelector('.arac[data-arac="4"]').click();
  return { hedef, kumArtti: say() - once, tikArtti: __fanus.say().tik - tik0, aci: [aci0, __fanus.durum().ac], arac: __fanus.say().arac };
});
console.log('köşede oynama:', JSON.stringify(d2));
await s.evaluate(() => documentPictureInPicture.window.close()); await s.waitForTimeout(1000);
console.log('kapanınca sekmede:', JSON.stringify(await renkOku()), JSON.stringify(await s.evaluate(async () => { const t0 = __fanus.say().tik; await new Promise(z => setTimeout(z, 600)); return { anaSayfadaUyg: !!document.getElementById('uyg'), yertutucu: !document.getElementById('yertutucu').hidden, sinif: document.documentElement.className, tikArtti: __fanus.say().tik - t0 }; })));
await s.click('#ayarBtn'); await s.click('#kose'); await s.waitForTimeout(1200);
await s.evaluate(() => { const p = documentPictureInPicture.window; p.document.dispatchEvent(new p.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
await s.waitForTimeout(700);
console.log('köşede Esc:', JSON.stringify(await s.evaluate(() => ({ pip: !!documentPictureInPicture.window, gizli: document.documentElement.classList.contains('gizli'), baslik: document.title }))));
console.log(hatalar.length ? 'HATALAR:\n' + hatalar.join('\n') : 'hata yok');
await t.close();
