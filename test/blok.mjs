// Blok aracı: fareyle tek küp, sürükleyerek düz sıra, alan, kat, sök modu, sağ tık, malzeme seçme, geri al / yinele; Tab ile araç şeridi.
// Kullanım: node test2/blok.mjs [sayfa]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const SAYFA = process.argv[2] || '/home/claude/fanus/dist/Fanus.html';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const bag = await b.newContext({ viewport: { width: 1100, height: 720 }, deviceScaleFactor: 1 });
await bag.addInitScript(() => { try { if (!localStorage.getItem('fanus3b.tercih')) localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: [] })); } catch (_) {} });
const s = await bag.newPage();
const hatalar = [];
let gecen = 0, kalan = 0;
const bak = (ad, kosul, ek = '') => { if (kosul) gecen++; else kalan++; console.log((kosul ? '  ✓ ' : '  ✗ ') + ad + (ek ? '  ' + ek : '')); };
s.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
s.on('pageerror', e => hatalar.push('HATA: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]));
await s.goto('file://' + SAYFA + '#test');
await s.waitForTimeout(1500);
const F = (f, a) => s.evaluate(f, a);
// Düz deneme alanı: y 14'e kadar toprak, üstü boş
await F(() => {
  const F = __fanus, g = F.g, d = F.d, NX = F.NX, SY = NX * F.NZ, k = F.koy();
  for (const o of k.nesneler.slice()) F.nesneKaldir(o);
  for (const r of k.yapilar.slice()) F.yapiKaldir(r);
  k.yuruyenler.length = 0; k.kuslar.length = 0; if (window.__fanus.benEv) window.__fanus.benEv(null);
  for (let y = 1; y < F.NY - 1; y++) for (let z = 8; z < 56; z++) for (let x = 8; x < 56; x++) { const i = y * SY + z * NX + x; if (!F.ic[i]) continue; g[i] = y <= 14 ? 15 : 0; d[i] = 0; }
  F.ayarla({ zamanAkar: false, gun: .45, havaAcik: false });
  F.kam(.6, .9, 1.25);
  F.aracSec(F.A.blok); F.sec({ blok: 1, boyBlok: 1, sok: false, alan: false });
  window.__say = t => { let n = 0; for (let y = 15; y < 40; y++) for (let z = 8; z < 56; z++) for (let x = 8; x < 56; x++) if (g[y * SY + z * NX + x] === t) n++; return n; };
  window.__kutu = t => { let a = [99, 99, 99, -1, -1, -1], n = 0; for (let y = 15; y < 40; y++) for (let z = 8; z < 56; z++) for (let x = 8; x < 56; x++) if (g[y * SY + z * NX + x] === t) { n++; a = [Math.min(a[0], x), Math.min(a[1], y), Math.min(a[2], z), Math.max(a[3], x), Math.max(a[4], y), Math.max(a[5], z)]; } return { n, kutu: a }; };
});
await s.waitForTimeout(500);
// Bir küpün üst yüzünün ortasının ekrandaki yeri
const ekran = (x, y, z) => F(([x, y, z]) => __fanus.ekran(x + .5, y, z + .5), [x, y, z]);
const TUGLA = 21, TAHTA = 20;
const say = t => F(t => __say(t), t), kutu = t => F(t => __kutu(t), t), durum = () => F(() => __fanus.blokDurum());

// 1) Tek tık: yerdeki küpün üstüne bir tuğla
let p = await ekran(30, 15, 30);
await s.mouse.click(p[0], p[1]);
await s.waitForTimeout(150);
let k = await kutu(TUGLA);
bak('tek tık bir küp koyar (yerin hemen üstüne)', k.n === 1 && k.kutu[1] === 15, JSON.stringify(k));
const ilk = k.kutu.slice(0, 3);

// 2) Sürükle: düz sıra, aynı kotta
p = await ekran(24, 15, 36);
let q = await ekran(33, 15, 36);
await s.mouse.move(p[0], p[1]); await s.mouse.down();
for (let n = 1; n <= 12; n++) await s.mouse.move(p[0] + (q[0] - p[0]) * n / 12, p[1] + (q[1] - p[1]) * n / 12);
let ara = await durum();
await s.mouse.up();
await s.waitForTimeout(150);
k = await kutu(TUGLA);
bak('sürükleyince düz sıra: 10 küp, tek satır, tek kot', k.n === 11 && ara.cizim === 10, JSON.stringify(k) + ' sürerken ' + ara.cizim);
let d1 = await durum();
bak('iki işlem geçmişte', d1.gecmis === 2 && d1.ileri === 0, JSON.stringify(d1));

// 3) Eğri sürükleme de düz sıra verir (baskın eksene oturur)
p = await ekran(24, 15, 40); q = await ekran(31, 15, 42);
await s.mouse.move(p[0], p[1]); await s.mouse.down();
for (let n = 1; n <= 10; n++) await s.mouse.move(p[0] + (q[0] - p[0]) * n / 10, p[1] + (q[1] - p[1]) * n / 10);
await s.mouse.up(); await s.waitForTimeout(120);
let onceki = k.n; k = await kutu(TUGLA);
bak('çapraz sürükleme: yine tek sıra (8 küp)', k.n - onceki === 8, 'eklenen ' + (k.n - onceki));

// 4) Geri al, yinele (Ctrl+Z, Ctrl+Y)
await s.keyboard.press('Control+z'); await s.waitForTimeout(120);
let n1 = await say(TUGLA);
await s.keyboard.press('Control+z'); await s.waitForTimeout(120);
let n2 = await say(TUGLA);
await s.keyboard.press('Control+y'); await s.waitForTimeout(120);
let n3 = await say(TUGLA);
d1 = await durum();
bak('Ctrl+Z iki kez geri alır, Ctrl+Y yineler', n1 === 11 && n2 === 1 && n3 === 11 && d1.gecmis === 2 && d1.ileri === 1, [n1, n2, n3].join(' → ') + ' ' + JSON.stringify(d1));

// 5) Alan + kat: 4×3 döşeme, 2 kat
await F(() => { __fanus.sec({ blok: 0, alan: true, boyBlok: 2 }); });
p = await ekran(40, 15, 24); q = await ekran(43, 15, 26);
await s.mouse.move(p[0], p[1]); await s.mouse.down();
for (let n = 1; n <= 10; n++) await s.mouse.move(p[0] + (q[0] - p[0]) * n / 10, p[1] + (q[1] - p[1]) * n / 10);
await s.mouse.up(); await s.waitForTimeout(120);
k = await kutu(TAHTA);
bak('alan modu, iki kat: 4×3×2 = 24 tahta', k.n === 24 && k.kutu[4] - k.kutu[1] === 1, JSON.stringify(k));
d1 = await durum();
bak('yeni işlem yineleme yığınını boşaltır', d1.ileri === 0 && d1.gecmis === 3, JSON.stringify(d1));

// 6) Duvar: sıranın üstüne tıklayıp sürükle (ikinci sıra)
await F(() => { __fanus.sec({ blok: 1, alan: false, boyBlok: 3 }); });
p = await ekran(24, 16, 36); q = await ekran(33, 16, 36);
onceki = await say(TUGLA);
await s.mouse.move(p[0], p[1]); await s.mouse.down();
for (let n = 1; n <= 12; n++) await s.mouse.move(p[0] + (q[0] - p[0]) * n / 12, p[1] + (q[1] - p[1]) * n / 12);
await s.mouse.up(); await s.waitForTimeout(120);
k = await kutu(TUGLA);
bak('sıranın üstünde sürükle, kat 3: duvar 4 sıra yüksek', (await say(TUGLA)) - onceki === 30 && k.kutu[4] === 18, JSON.stringify(k));

// 7) Sağ tık: tek küp söker; sağ tuşla sürüklemek sökmez (görüşü çevirir)
p = await ekran(24, 19, 36);
onceki = await say(TUGLA);
await s.mouse.click(p[0], p[1], { button: 'right' }); await s.waitForTimeout(120);
let sonra = await say(TUGLA);
bak('sağ tık tek küp söker (kat 3 olsa da)', onceki - sonra === 1, onceki + ' → ' + sonra);
const aci0 = await F(() => __fanus.say().yakin);
await s.mouse.move(p[0] + 60, p[1]); await s.mouse.down({ button: 'right' }); await s.mouse.move(p[0] + 120, p[1] + 10, { steps: 4 }); await s.mouse.up({ button: 'right' });
await s.waitForTimeout(120);
bak('sağ tuşla sürüklemek sökmez', (await say(TUGLA)) === sonra);
await F(() => __fanus.kam(.6, .9, 1.25));
await s.waitForTimeout(200);

// 8) Sök modu (X): sürükleyerek sıra söker; geri al hepsini yerine koyar
await F(() => { __fanus.sec({ boyBlok: 1 }); });
await s.mouse.move(600, 300);
await s.keyboard.press('x'); await s.waitForTimeout(80);
d1 = await durum();
p = await ekran(26, 19, 36); q = await ekran(31, 19, 36);
onceki = await say(TUGLA);
await s.mouse.move(p[0], p[1]); await s.mouse.down();
for (let n = 1; n <= 8; n++) await s.mouse.move(p[0] + (q[0] - p[0]) * n / 8, p[1] + (q[1] - p[1]) * n / 8);
await s.mouse.up(); await s.waitForTimeout(120);
sonra = await say(TUGLA);
bak('X sök modunu açar; sürükleyince 6 küp kalkar', d1.sok === true && onceki - sonra === 6, JSON.stringify(d1) + ' ' + onceki + ' → ' + sonra);
await s.keyboard.press('Control+z'); await s.waitForTimeout(120);
bak('sökme geri alınır: küpler yerine gelir', (await say(TUGLA)) === onceki);
await s.keyboard.press('x'); await s.waitForTimeout(80);
bak('X yine basınca sök modu kapanır', (await durum()).sok === false);

// 9) Malzeme seçme: Alt + tık tahtaya
p = await ekran(41, 17, 25);
await s.keyboard.down('Alt'); await s.mouse.click(p[0], p[1]); await s.keyboard.up('Alt'); await s.waitForTimeout(120);
d1 = await durum();
bak('Alt + tık dünyadaki malzemeyi seçer (tahta), küp koymaz', d1.blok === 0 && (await say(TAHTA)) === 24, JSON.stringify(d1));

// 10) Düğmeler: Alan, Sök, Seç görünür ve işler; geri al düğmesi
const dg = await F(() => ['blokAlan', 'blokSok', 'blokSec', 'gecmisGeri', 'gecmisIleri'].map(id => { const e = document.getElementById(id); return !e.hidden && e.getBoundingClientRect().width > 0 && !e.disabled || id === 'gecmisIleri'; }));
bak('Alan, Sök, Seç ve geri al düğmeleri görünür', dg.every(Boolean), dg.join());
await s.click('#blokSok'); await s.waitForTimeout(80);
const sokAcik = (await durum()).sok;
await s.click('#blokSok'); await s.waitForTimeout(80);
onceki = await say(TUGLA);
await s.click('#gecmisGeri'); await s.waitForTimeout(120);
bak('Sök düğmesi modu açıp kapar; geri al düğmesi çalışır', sokAcik && !(await durum()).sok && (await say(TUGLA)) !== onceki);

// 11) Tab: araç şeridi gizlenir, fanus alanı büyür; yeniden Tab geri getirir
const b0 = await F(() => __fanus.say().bosluk);
await s.mouse.move(600, 320);
await s.keyboard.press('Tab'); await s.waitForTimeout(250);
const b1 = await F(() => ({ ...__fanus.say().bosluk, sinif: document.documentElement.className, gorunur: document.getElementById('pano').getBoundingClientRect().width, dugme: !document.getElementById('aracAc').hidden }));
await s.keyboard.press('d'); await s.waitForTimeout(120);
const bildiri = await F(() => document.getElementById('bildiri').textContent);
await s.keyboard.press('Tab'); await s.waitForTimeout(250);
const b2 = await F(() => ({ ...__fanus.say().bosluk, sinif: document.documentElement.className, gorunur: document.getElementById('pano').getBoundingClientRect().width }));
bak('Tab araç şeridini gizler, fanusa yer açar', b1.sinif.includes('aracsiz') && b1.gorunur === 0 && b1.dugme && b1.sol < b0.sol && b1.alt <= b0.alt, JSON.stringify(b0) + ' → ' + JSON.stringify(b1));
bak('şerit gizliyken araç tuşu çalışır, seçilen araç bildirilir', bildiri.includes('Blok'), bildiri);
bak('Tab yeniden basınca şerit geri gelir', !b2.sinif.includes('aracsiz') && b2.gorunur > 0 && b2.sol === b0.sol, JSON.stringify(b2));

await s.screenshot({ path: '/tmp/blok_test.png' });
bak('sayfa hatası yok', hatalar.length === 0, hatalar.slice(0, 3).join(' | '));
console.log(`\n${gecen} geçti, ${kalan} kaldı`);
await b.close();
process.exit(kalan ? 1 : 0);
