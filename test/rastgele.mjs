// Rastgele oyun taraması (yeni82.mjs'nin 6. bölümü tek başına): TOHUM ve FUZZ_SN ortam değişkenleriyle.
// Kullanım: TOHUM=7 FUZZ_SN=200 node test2/rastgele.mjs [sayfa]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const SAYFA = process.argv[2] || '/home/claude/fanus/dist/Fanus.html';
const ESKI = process.argv[3] || new URL('./eski/Fanus-0.8.1.html', import.meta.url).pathname;      // 0.8.1: süs kapısı onunla konur
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const bag = await b.newContext({ viewport: { width: 1100, height: 720 }, deviceScaleFactor: 1 });
await bag.addInitScript(() => { try { if (!localStorage.getItem('fanus3b.tercih')) localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: Array.from({ length: 32 }, (_, n) => n), gordu: 1, surum: '0.8.2' })); } catch (_) {} });
const s = await bag.newPage();
const hatalar = [];
let gecen = 0, kalan = 0;
const bak = (ad, kosul, ek = '') => { if (kosul) gecen++; else kalan++; console.log((kosul ? '  ✓ ' : '  ✗ ') + ad + (ek ? '  ' + ek : '')); };
s.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
s.on('pageerror', e => hatalar.push('HATA: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]));
const F = (f, a) => s.evaluate(f, a);
const HAVA = 0, KUM = 2, SU = 3, TAS = 4, LAV = 5, TOHUM = 7, BITKI = 8, FILIZ = 9, CICEK = 10, YOSUN = 11, TOPRAK = 15, TAHTA = 20, TUGLA = 21, ESYA = 27, KAR = 28, EKIN = 29, MERDIVEN = 30, KAPI = 31;
const D_DUR = 1, D_OTUR = 2, D_UYU = 3;

// Düz deneme alanı: taban taş, en üst kat (y = 14) toprak. Köylü, hayvan, yapı, eşya yok.
let acildi = false;
async function kur() {
  if (acildi) await s.reload(); else await s.goto('file://' + SAYFA + '#test');
  acildi = true;
  await s.waitForFunction(() => window.__fanus && window.__fanus.say().yuz > 0, null, { timeout: 60000 });
  await s.waitForTimeout(800);
  await F(() => {
    const F = __fanus, g = F.g, d = F.d, NX = F.NX, SY = NX * F.NZ, k = F.koy(), c0 = F.canli();
    if (F.kontrol()) F.yonetBitir();
    for (const o of k.nesneler.slice()) F.nesneKaldir(o);
    for (const r of k.yapilar.slice()) F.yapiKaldir(r);
    k.yuruyenler.length = 0; k.kuslar.length = 0; if (window.__fanus.benEv) window.__fanus.benEv(null); c0.yengecler.length = 0; c0.baliklar.length = 0; c0.kelebekler.length = 0; c0.agaclar.length = 0;
    for (let y = 1; y < F.NY - 1; y++) for (let z = 8; z < 56; z++) for (let x = 8; x < 56; x++) {
      const i = y * SY + z * NX + x; if (!F.ic[i]) continue;
      g[i] = y > 14 ? 0 : y < 14 ? 4 : 15; d[i] = 0;
    }
    F.ayarla({ zamanAkar: false, gun: .45, havaAcik: false });
    window.__i = (x, y, z) => y * SY + z * NX + x;
    window.__g = (x, y, z) => g[y * SY + z * NX + x];
    window.__d = (x, y, z) => d[y * SY + z * NX + x];
    window.__koy = (x, y, z, t, dd) => { g[y * SY + z * NX + x] = t; d[y * SY + z * NX + x] = dd || 0; F.uyandir(); };
    window.__say = (t, x0, x1, z0, z1, y0, y1) => { let n = 0; for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) if (g[y * SY + z * NX + x] === t) n++; return n; };
    window.__adim = n => { for (let q = 0; q < n; q++) F.adim(1); };
    window.__koylu = (x, z, renk) => { const c = F.yuruyenBirak(0, x, z, 15, renk || 0); c.yas = F.YAS_ERGEN + 100; c.cins = 0; return c; };
    // Yönetilen canlıyı bir yere koyar, bakışını ayarlar
    window.__dur = (x, z, bakY, bakE, birinci, y) => { const k = F.kontrol(); if (birinci !== undefined && k.birinci !== birinci) document.getElementById('yonetBakis').click(); k.px = x; k.pz = z; k.py = y === undefined ? 15 : y; k.vy = 0; k.bas = 0; k.bakY = bakY; k.bakE = bakE; k.tus = Object.create(null); k.ilk = true; F.yonetAdim(); k.ilk = true; };
    // Tuşlar basılıyken n adım yürütür; her adımdaki yüksekliği döndürür
    window.__yuru = (tuslar, n) => { const k = F.kontrol(), ys = []; k.tus = Object.create(null); for (const t of tuslar) k.tus[t] = true; for (let q = 0; q < n; q++) { F.canlilar(); F.yonetAdim(); ys.push(+k.py.toFixed(3)); } k.tus = Object.create(null); return ys; };
    // Bir çiçek kurar: sap (boy küp), ortada bir yan yaprak, tepede çiçek ve dört taç yaprağı. Küplerin yerlerini döndürür.
    window.__cicek = (x, z, boy) => { const L = []; for (let q = 0; q < boy; q++) { __koy(x, 15 + q, z, 8, 0); L.push(__i(x, 15 + q, z)); } __koy(x + 1, 16, z, 8, 2); L.push(__i(x + 1, 16, z)); const t = 15 + boy; __koy(x, t, z, 10, 5); L.push(__i(x, t, z)); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { __koy(x + dx, t, z + dz, 10, 2); L.push(__i(x + dx, t, z + dz)); } return L; };
    window.__kalan = L => L.filter(i => g[i] !== 0).length;
    F.uyandir();
  });
  await s.waitForTimeout(300);
}
await kur();
const kareBekle = () => s.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))));
const ekranP = async (x, y, z) => { await s.waitForTimeout(200); await kareBekle(); return F(([x, y, z]) => __fanus.ekranP(x, y, z), [x, y, z]); };
const dur = async (x, z, bakY, bakE, birinci, y) => { await F(([x, z, a, e, b, y]) => __dur(x, z, a, e, b, y === null ? undefined : y), [x, z, bakY, bakE, birinci, y === undefined ? null : y]); await s.waitForTimeout(300); await kareBekle(); };
const el = () => F(() => __fanus.el());
const g = (x, y, z) => F(([x, y, z]) => __g(x, y, z), [x, y, z]);
const dd = (x, y, z) => F(([x, y, z]) => __d(x, y, z), [x, y, z]);
const gecmis = () => F(() => __fanus.blokDurum().gecmis);
const bekleKi = async (f, sure = 6000, a) => { const t0 = Date.now(); for (;;) { if (await F(f, a)) return true; if (Date.now() - t0 > sure) return false; await s.waitForTimeout(100); } };
const tost = () => F(() => { const e = document.getElementById('bildiri'); return e.hidden ? '' : e.textContent; });
// Dünyadaki bir noktaya fareyle tıklar (yönetirken)
const tikla = async (x, y, z, tus) => { const p = await ekranP(x, y, z); if (!p) return false; await s.mouse.move(p[0], p[1]); await s.waitForTimeout(250); await s.mouse.click(p[0], p[1], { button: tus === 'orta' ? 'middle' : tus || 'left' }); await s.waitForTimeout(250); return true; };

const sec = id => F(id => __fanus.cantaKoy(id), id);
const blokId = ad => F(ad => 'b' + __fanus.BLOK.findIndex(B => B.ad === ad), ad);
let r, g0, ys;
const ODA = () => F(() => {
  for (let z = 24; z <= 40; z++) for (let x = 22; x <= 46; x++) for (let y = 15; y <= 18; y++) __koy(x, y, z, 0);
  // Oda: x 30..34, z 30..34, tuğla duvar üç küp; kapı boşluğu (32, 15..16, 30)
  for (let y = 15; y <= 17; y++) for (let z = 30; z <= 34; z++) for (let x = 30; x <= 34; x++) if ((x === 30 || x === 34 || z === 30 || z === 34) && !(x === 32 && z === 30 && y < 17)) __koy(x, y, z, 21, 0);
  // Bir küp yüksekliğinde boşluklu duvar (42, 15, 30): orada süs kapısı çevrilemez
  for (let y = 15; y <= 17; y++) for (let x = 40; x <= 44; x++) if (!(x === 42 && y === 15)) __koy(x, y, 30, 21, 0);
});

const idler = await F(() => { for (const T of __fanus.ESYA_T) if (T.pazar && __fanus.pazarAlinan) __fanus.pazarAlinan().add(T.k); return [...__fanus.BLOK.map((B, n) => 'b' + n), ...__fanus.DOGA.map(D => D.k), ...(__fanus.ARACLAR || []).map(A => A.k), 't0', 't1', 't2', 't3', ...__fanus.ESYA_T.filter(T => !T.gizli && !T.yapiya).map(T => 'm:' + T.k)]; });      // 0.9: Alan kopyala da; 1.2: pazara özgü eşyalar da (alınmış sayılarak)
await s.click('#oynaBtn'); await s.waitForTimeout(500);
/* ================= 6. Tarama: rastgele oyun ================= */
// Tohumlu rastgele eylemler: yürü, zıpla, dön, çantadan bir şey seç, ekranın rastgele bir yerine sağ/sol/orta tık, E, F, T, Q, V, R,
// geri al, yinele, çık ve yeniden gir. Her eylemden sonra: hata yok, karakterin yeri sonlu ve fanusun içinde, bir küpün içine gömülmemiş.
console.log('Tarama: rastgele oyun');
const RTOHUM = +(process.env.TOHUM || 20261120);
const rs32 = (a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(RTOHUM);
const sec1 = a => a[Math.floor(rs32() * a.length)];
await F(() => { for (const o of __fanus.koy().nesneler.slice()) __fanus.nesneKaldir(o); for (let z = 20; z <= 44; z++) for (let x = 16; x <= 44; x++) for (let y = 15; y <= 20; y++) __koy(x, y, z, 0); __fanus.ayarla({ zamanAkar: true }); });
await F(() => { const k = __fanus.kontrol(); if (k.birinci) document.getElementById('yonetBakis').click(); });
await dur(30.5, 30.5, 0, -.3, false);
const hata0 = hatalar.length, gomulme = [], tuhaf = [];
let eylemSay = 0;
const EYLEM = ['yuru', 'yuru', 'yuru', 'yuru', 'zipla', 'don', 'sec', 'sec', 'sag', 'sag', 'sag', 'sol', 'sol', 'orta', 'e', 'e', 'f', 't', 'q', 'v', 'r', 'geri', 'ileri', 'cik', 'm', 'h', 'T'];      // 0.9: harita, eve dön, Shift+T
const fuzzBas = Date.now(), FUZZ_SURE = +(process.env.FUZZ_SN || 200) * 1000;
for (let n = 0; n < 1000 && Date.now() - fuzzBas < FUZZ_SURE; n++) {
  const e = sec1(EYLEM), hc = hatalar.length;
  eylemSay++;
  try {
    if (e === 'yuru') { const t = [sec1(['w', 'w', 'a', 's', 'd'])]; if (rs32() < .4) t.push(sec1(['a', 'd'])); if (rs32() < .2) t.push('bosluk'); const m = 10 + Math.floor(rs32() * 80); await F(([t, m]) => __yuru(t, m), [t, m]); }
    else if (e === 'zipla') await F(() => __yuru(['bosluk', 'w'], 30));
    else if (e === 'don') await F(([a, b]) => { const k = __fanus.kontrol(); k.bakY += a; k.bakE = Math.max(-1.2, Math.min(1.2, b)); }, [(rs32() - .5) * 3, (rs32() - .7) * 1.6]);
    else if (e === 'sec') await sec(sec1(idler));
    else if (e === 'sag' || e === 'sol' || e === 'orta') { const x = 160 + rs32() * 780, y = 120 + rs32() * 480; await s.mouse.move(x, y); await s.waitForTimeout(60); await s.mouse.click(x, y, { button: e === 'sag' ? 'right' : e === 'orta' ? 'middle' : 'left' }); await s.waitForTimeout(80); }
    else if (e === 'T') { await s.keyboard.press('Shift+T'); await s.waitForTimeout(80); }
    else if (e === 'e' || e === 'f' || e === 't' || e === 'q' || e === 'v' || e === 'r' || e === 'm' || e === 'h') { await s.keyboard.press(e); await s.waitForTimeout(80); if (e === 'r' && await F(() => __fanus.el().canta)) { await s.keyboard.press('r'); await s.waitForTimeout(60); } }
    else if (e === 'geri') { await s.keyboard.press('Control+z'); await s.waitForTimeout(60); }
    else if (e === 'ileri') { await s.keyboard.press('Control+y'); await s.waitForTimeout(60); }
    else if (e === 'cik') { await s.keyboard.press('x'); await s.waitForTimeout(150); await F(() => { for (let q = 0; q < 30; q++) __fanus.canlilar(); }); await s.keyboard.press('j'); await s.waitForTimeout(250); }
  } catch (err) { tuhaf.push(n + ' ' + e + ' ' + String(err).slice(0, 120)); }
  const d = await F(() => {
    const F = __fanus, k = F.kontrol();
    if (!k) return { yok: true };
    const boy = 2, sonlu = [k.px, k.py, k.pz].every(Number.isFinite), ic = k.px > 1 && k.px < F.NX - 1 && k.pz > 1 && k.pz < F.NZ - 1 && k.py >= 1 && k.py < F.NY - 1;
    const bos = k.otur || k.tekne ? true : F.yonetBos(k.px, k.py, k.pz, boy, true);
    return { sonlu, ic, bos, p: [+k.px.toFixed(2), +k.py.toFixed(2), +k.pz.toFixed(2)], otur: !!k.otur, tekne: !!k.tekne, ad: document.getElementById('yonetAd').textContent };
  });
  if (d.yok) { tuhaf.push(n + ' ' + e + ' yönetim bitti'); await s.keyboard.press('j'); await s.waitForTimeout(300); continue; }
  if (!d.sonlu || !d.ic) tuhaf.push(n + ' ' + e + ' yer bozuk ' + JSON.stringify(d.p));
  if (!d.bos) { gomulme.push(n + ' ' + e + ' ' + JSON.stringify(d.p)); await F(() => __yuru([], 4)); }
  if (hatalar.length > hc) tuhaf.push(n + ' ' + e + ' hata: ' + hatalar.slice(hc).join(' | ').slice(0, 200));
}
// Gömülme bir sonraki adımda kendiliğinden düzeliyor mu? (karakter küpün içinde kalıp sıkışmamalı)
const sonDurum = await F(() => { const F = __fanus, k = F.kontrol(); __yuru([], 10); return k ? { bos: k.otur || k.tekne ? true : F.yonetBos(k.px, k.py, k.pz, 2, true), p: [k.px, k.py, k.pz].map(v => +v.toFixed(2)) } : null; });
console.log('  ' + eylemSay + ' eylem, ' + Math.round((Date.now() - fuzzBas) / 1000) + ' sn (tohum ' + RTOHUM + '); gömülme anı: ' + gomulme.length + ', tuhaflık: ' + tuhaf.length);
for (const q of gomulme.slice(0, 10)) console.log('    gömülme · ' + q);
for (const q of tuhaf.slice(0, 10)) console.log('    tuhaflık · ' + q);
bak('rastgele oyunda hata çıkmaz, karakterin yeri bozulmaz', tuhaf.length === 0 && hatalar.length === hata0, tuhaf.slice(0, 3).join(' / '));
bak('rastgele oyunun sonunda karakter bir küpün içinde değil', sonDurum && sonDurum.bos, JSON.stringify(sonDurum));

console.log('\nkonsol hataları: ' + hatalar.length + (hatalar.length ? '\n' + hatalar.slice(0, 8).join('\n') : ''));
console.log(`\nrastgele: ${gecen} geçti, ${kalan} kaldı`);
await b.close();
process.exit(kalan || hatalar.length ? 1 : 0);
