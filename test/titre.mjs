// Yönetme modunda titreme ölçümü. Sayfanın kendi döngüsü durdurulur; ekran hızı (60, 75, 144, 50 Hz ve düzensiz) elle taklit edilir,
// her karede canlının ekrandaki yeri (kameraya göre, piksel) hesaplanır. Düz yürürken bu yer sabit kalmalıdır.
// Kullanım: node test2/titre.mjs [sayfa] [etiket]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const SAYFA = process.argv[2] || '/home/claude/fanus/dist/Fanus.html', ETIKET = process.argv[3] || 'yeni';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const bag = await b.newContext({ viewport: { width: 420, height: 320 }, deviceScaleFactor: 1 });
await bag.addInitScript(() => {
  try { if (!localStorage.getItem('fanus3b.tercih')) localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: [] })); } catch (_) {}
  window.requestAnimationFrame = () => 0;      // sayfanın döngüsü çalışmasın: kareleri test sürer
});
const s = await bag.newPage();
const hatalar = [];
s.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
s.on('pageerror', e => hatalar.push('HATA: ' + e.message));
await s.goto('file://' + SAYFA + '#test');
await s.waitForTimeout(1200);
const sonuc = await s.evaluate(() => {
  const F = __fanus, g = F.g, d = F.d, NX = F.NX, SY = NX * F.NZ, k = F.koy();
  const W = 420, H = 320;
  const yeni = typeof F.kare === 'function';
  function kur() {
    if (F.kontrol()) F.yonetBitir();
    for (const o of k.nesneler.slice()) F.nesneKaldir(o);
    for (const r of k.yapilar.slice()) F.yapiKaldir(r);
    k.yuruyenler.length = 0; k.kuslar.length = 0; if (window.__fanus.benEv) window.__fanus.benEv(null);
    for (let y = 1; y < F.NY - 1; y++) for (let z = 8; z < 56; z++) for (let x = 8; x < 56; x++) { const i = y * SY + z * NX + x; if (!F.ic[i]) continue; g[i] = y <= 14 ? 15 : 0; d[i] = y === 14 ? 1 : 0; }
    for (let z = 8; z < 56; z++) for (let x = 44; x < 47; x++) { const i = 15 * SY + z * NX + x; if (F.ic[i]) { g[i] = 4; d[i] = 0; } }      // x 44–46: bir basamak yüksek taş
    F.ayarla({ zamanAkar: false, gun: .45, havaAcik: false });
    const c = F.yuruyenBirak(0, 16, 32, 15, 0);
    F.yonetBasla({ tip: 'yuruyen', c });
    const kk = F.kontrol(); kk.bakY = 0; kk.bakE = -.3;
    return kk;
  }
  // Bir kare: dt kadar ilerlet, kamerayı kur; canlının ekrandaki yerini (piksel) döndür.
  let bir = 0, kareNo = 0;
  function kare(dt) {
    let kam;
    if (yeni) kam = F.kare(dt);
    else {
      bir += dt; let n = 0;
      while (bir >= 16.6 && n < 6) { bir -= 16.6; n++; kareNo++; F.canlilar(); if (F.kontrol()) F.yonetAdim(); if (kareNo & 1) F.adim(1); }
      if (bir > 100) bir = 0;
      F.ciz();      // 0.4'te kamera ancak çizimle güncellenir
      const q = F.kontrol(), cy = Math.cos(q.bakY), sy = Math.sin(q.bakY), cp = Math.cos(q.bakE), sp = Math.sin(q.bakE), t = 1 / Math.tan(.56);
      kam = { goz: [q.kx, q.ky, q.kz], r0: [-sy, 0, cy], r1: [-cy * sp, cp, -sy * sp], r2: [-cy * cp, -sp, -sy * cp], px: t * H / W, py: t };
    }
    const q = F.kontrol(), c = q.c, v = [c.fx - kam.goz[0], c.fy + .9 - kam.goz[1], c.fz - kam.goz[2]];
    const dot = r => v[0] * r[0] + v[1] * r[1] + v[2] * r[2], derin = -dot(kam.r2);
    return { ex: dot(kam.r0) * kam.px / derin * W / 2, ey: dot(kam.r1) * kam.py / derin * H / 2, derin, x: c.fx, y: c.fy, z: c.fz, py: q.py, faz: c.faz, kosar: c.kosar || 0 };
  }
  const olc = a => { const n = a.length, ort = a.reduce((x, y) => x + y, 0) / n; return { ort, sapma: Math.sqrt(a.reduce((x, y) => x + (y - ort) ** 2, 0) / n), aralik: Math.max(...a) - Math.min(...a) }; };
  const cikti = {};
  const HIZLAR = yeni ? { '60 Hz': () => 1000 / 60, '75 Hz': () => 1000 / 75, '144 Hz': () => 1000 / 144, '50 Hz': () => 20, 'düzensiz': n => [14, 19, 16, 23, 12, 17, 31, 15][n & 7] } : { '60 Hz': () => 1000 / 60, '144 Hz': () => 1000 / 144 };
  const KISA = !yeni;      // eski sürümde her kare çizilmek zorunda: daha az kare, basamak ölçümü yok
  for (const ad in HIZLAR) {
    const kk = kur(), dtF = HIZLAR[ad];
    bir = 0; kareNo = 0;
    // 1) dururken 90 kare
    let r = []; for (let n = 0; n < (KISA ? 50 : 90); n++) r.push(kare(dtF(n)));
    const dur = { y: olc(r.slice(20).map(e => e.y)).aralik, ey: olc(r.slice(20).map(e => e.ey)).aralik };
    // 2) düz yürürken: 60 kare ısınma, sonra 150 kare ölçüm
    kk.tus.w = true;
    for (let n = 0; n < (KISA ? 45 : 60); n++) kare(dtF(n));
    r = []; for (let n = 0; n < (KISA ? 90 : 150); n++) r.push(kare(dtF(n)));
    const eyF = r.slice(1).map((e, n) => e.ey - r[n].ey), derF = r.slice(1).map((e, n) => e.derin - r[n].derin);
    const yur = { ey: olc(r.map(e => e.ey)).aralik, eyKare: olc(eyF).sapma, derin: olc(r.map(e => e.derin)).aralik, derinKare: olc(derF).sapma, x: r[r.length - 1].x };
    // 3) basamağa kadar yürü, çıkışta tek karede en büyük yükselme
    r = []; for (let n = 0; n < (KISA ? 2 : 900) && (r.length === 0 || r[r.length - 1].x < 45.5); n++) r.push(kare(dtF(n)));
    const yF = r.slice(1).map((e, n) => e.y - r[n].y), eyB = r.slice(1).map((e, n) => Math.abs(e.ey - r[n].ey));
    const bas = { cikti: r[r.length - 1].y, sicrama: Math.max(...yF), ekranSicrama: Math.max(...eyB) };
    // 4) bırakınca
    kk.tus.w = false;
    r = []; for (let n = 0; n < (KISA ? 45 : 80); n++) r.push(kare(dtF(n)));
    const son = { y: olc(r.slice(KISA ? 20 : 40).map(e => e.y)).aralik, kosar: r[r.length - 1].kosar };
    cikti[ad] = { dur, yur, bas, son };
  }
  F.yonetBitir();
  return cikti;
});
const f = (x, n = 3) => (+x).toFixed(n);
for (const ad in sonuc) {
  const r = sonuc[ad];
  console.log(`[${ETIKET}] ${ad.padEnd(8)} dururken y oynaması ${f(r.dur.y, 4)} küp, ekranda ${f(r.dur.ey, 2)} px | yürürken ekranda dikey ${f(r.yur.ey, 2)} px (kare başı ${f(r.yur.eyKare, 3)}), kameraya uzaklık oynaması ${f(r.yur.derin)} (kare başı ${f(r.yur.derinKare, 4)}) | basamak: tek karede +${f(r.bas.sicrama)} küp, ekranda ${f(r.bas.ekranSicrama, 1)} px | durunca y ${f(r.son.y, 4)}`);
}
// Ölçütler (yalnızca yeni sayfada): dururken hiç oynamaz; yürürken ekrandaki yeri yarım pikselden az oynar; basamağı tek karede sıçramadan çıkar.
let gecen = 0, kalan = 0;
const bak = (ad, kosul, ek = '') => { if (kosul) gecen++; else kalan++; console.log((kosul ? '  ✓ ' : '  ✗ ') + ad + (ek ? '  ' + ek : '')); };
const hizlar = Object.keys(sonuc), R = Object.values(sonuc);
if (R[0].bas.cikti > 15.5) {
  bak('dururken köylü hiç oynamaz (her ekran hızında)', R.every(r => r.dur.y < 1e-6 && r.dur.ey < .01 && r.son.y < 1e-6), hizlar.map((h, n) => h + ' ' + f(R[n].dur.ey, 2) + ' px').join(', '));
  bak('düz yürürken ekrandaki yeri yarım pikselden az oynar', R.every(r => r.yur.ey < .5 && r.yur.derin < .03), hizlar.map((h, n) => h + ' ' + f(R[n].yur.ey, 2) + ' px').join(', '));
  bak('basamağı çıkar, tek karede en çok çeyrek küp yükselir', R.every(r => r.bas.cikti > 15.9 && r.bas.sicrama < .26), hizlar.map((h, n) => h + ' +' + f(R[n].bas.sicrama)).join(', '));
  bak('bırakınca canlandırma yumuşakça durur', R.every(r => r.son.kosar < .05), R.map(r => f(r.son.kosar)).join(' '));
  bak('sayfa hatası yok', hatalar.length === 0, hatalar.slice(0, 3).join(' | '));
  console.log(`\n${gecen} geçti, ${kalan} kaldı`);
} else console.log('(eski sayfa: yalnızca ölçüm, ölçüt uygulanmadı)');
if (hatalar.length) console.log('HATALAR:\n' + hatalar.slice(0, 5).join('\n'));
await b.close();
process.exit(kalan ? 1 : 0);
