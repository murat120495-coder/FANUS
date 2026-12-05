// WebGL bağlamı kaybolup geri gelince çizim sürüyor mu? (sürücü sıfırlanması, uzak masaüstü, uykudan dönüş)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await (await b.newContext({ viewport: { width: 1100, height: 720 } })).newPage();
const hatalar = []; s.on('pageerror', e => hatalar.push(e.message)); s.on('console', m => { if (m.type() === 'error') hatalar.push(m.text().slice(0, 200)); });
await s.goto('file://' + (process.argv[2] || '/home/claude/fanus/dist/Fanus.html') + '#test');
await s.waitForTimeout(1500);
const oku = () => s.evaluate(() => {
  const k = document.getElementById('dunya'), g = k.getContext('webgl2'), hata = __fanus.ciz(), hata2 = __fanus.ciz();
  const p = new Uint8Array(4 * 9); let dolu = 0;
  for (let n = 0; n < 9; n++) { g.readPixels((k.width * (.3 + (n % 3) * .2)) | 0, (k.height * (.35 + ((n / 3) | 0) * .15)) | 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, p.subarray(n * 4)); if (p[n * 4 + 3] > 0 && p[n * 4] + p[n * 4 + 1] + p[n * 4 + 2] > 30) dolu++; }
  return { kayip: g.isContextLost(), hata, hata2, dolu, say: { yuz: __fanus.say().yuz, kutu: __fanus.say().kutu } };
});
console.log('önce    ', JSON.stringify(await oku()));
for (let tur = 1; tur <= 2; tur++) {
  await s.evaluate(() => { const g = document.getElementById('dunya').getContext('webgl2'); window.__kayipExt = g.getExtension('WEBGL_lose_context'); window.__kayipExt.loseContext(); });
  await s.waitForTimeout(600);
  console.log('kayıpken', JSON.stringify(await s.evaluate(() => { let e = null; try { __fanus.ciz(); } catch (x) { e = String(x); } return { kayip: document.getElementById('dunya').getContext('webgl2').isContextLost(), istisna: e }; })));
  await s.evaluate(() => window.__kayipExt.restoreContext());
  await s.waitForTimeout(1500);
  console.log('geri ' + tur + '  ', JSON.stringify(await oku()));
}
// Geri geldikten sonra oyun sürüyor mu: çatı gizle, gece, yönetme
console.log('sonra   ', JSON.stringify(await s.evaluate(() => { const F = __fanus; F.catiAyarla(true); const a = F.ciz(); F.catiAyarla(false); F.ayarla({ gun: .95 }); const b = F.ciz(); F.ayarla({ gun: .45 }); const c = F.koy().yuruyenler.find(c => c.tur === 0); F.yonetBasla({ tip: 'yuruyen', c }); F.yonetAdim(); const e = F.ciz(); F.yonetBitir(); return [a, b, e, F.ciz()]; })));
console.log(hatalar.length ? 'konsol: ' + hatalar.slice(0, 6).join(' | ') : 'konsolda hata yok');
await b.close();
