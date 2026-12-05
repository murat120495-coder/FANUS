// 1.1: kış eğlencesi (buz, kardan adam, kartopu) ve yeni hayvanlar (inek, at, kedi, ahır).

// Kullanım: node test2/yeni11.mjs [sayfa]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const SAYFA = process.argv[2] || '/home/claude/fanus/dist/Fanus.html';
const BOLUM = process.env.BOLUM || "";      // yalnızca bu bölümler (virgülle): buz,kardan,kartopu,inek,at,kedi,ahir,arayuz,kayit
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const bag = await b.newContext({ viewport: { width: 1100, height: 720 }, deviceScaleFactor: 1 });
await bag.addInitScript(() => { const R = Math.random; window.__zar = null; Math.random = () => window.__zar !== null ? window.__zar : R(); });
await bag.addInitScript(() => { try { if (!localStorage.getItem('fanus3b.tercih')) localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: Array.from({ length: 36 }, (_, n) => n), gordu: 1, surum: '1.1.0' })); } catch (_) {} });
const s = await bag.newPage();
const hatalar = [];
let gecen = 0, kalan = 0;
const bak = (ad, kosul, ek = '') => { if (kosul) gecen++; else kalan++; console.log((kosul ? '  ✓ ' : '  ✗ ') + ad + (ek ? '  ' + ek : '')); };
s.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
s.on('pageerror', e => hatalar.push('HATA: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]));
const F = (f, a) => s.evaluate(f, a);
const bolum = ad => !BOLUM || BOLUM.split(',').includes(ad);
const HAVA = 0, TAS = 4, TOPRAK = 15, YAPRAK = 17, TAHTA = 20, TUGLA = 21, KIREMIT = 24, PENCERE = 26, ESYA = 27, MERDIVEN = 30, KAPI = 31;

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
    window.__dur = (x, z, bakY, bakE, birinci, y) => { const k = F.kontrol(); if (birinci !== undefined && k.birinci !== birinci) document.getElementById('yonetBakis').click(); k.px = x; k.pz = z; k.py = y === undefined ? 15 : y; k.vy = 0; k.bas = 0; k.bakY = bakY; k.bakE = bakE; k.tus = Object.create(null); k.ilk = true; F.yonetAdim(); k.ilk = true; };
    window.__yuru = (tuslar, n) => { const k = F.kontrol(), ys = []; k.tus = Object.create(null); for (const t of tuslar) k.tus[t] = true; for (let q = 0; q < n; q++) { F.canlilar(); F.yonetAdim(); ys.push(+k.py.toFixed(3)); } k.tus = Object.create(null); return ys; };
    F.uyandir();
  });
  await s.waitForTimeout(300);
}
const kareBekle = () => s.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))));
const ekranP = async (x, y, z) => { await s.waitForTimeout(150); await kareBekle(); return F(([x, y, z]) => __fanus.ekranP(x, y, z), [x, y, z]); };
const dur = async (x, z, bakY, bakE, birinci, y) => { await F(([x, z, a, e, b, y]) => __dur(x, z, a, e, b, y === null ? undefined : y), [x, z, bakY, bakE, birinci, y === undefined ? null : y]); await s.waitForTimeout(300); await kareBekle(); };
const el = () => F(() => __fanus.el());
const g = (x, y, z) => F(([x, y, z]) => __g(x, y, z), [x, y, z]);
const dd = (x, y, z) => F(([x, y, z]) => __d(x, y, z), [x, y, z]);
const bekleKi = async (f, sure = 6000, a) => { const t0 = Date.now(); for (;;) { if (await F(f, a)) return true; if (Date.now() - t0 > sure) return false; await s.waitForTimeout(100); } };
const tost = () => F(() => { const e = document.getElementById('bildiri'); return e.hidden ? '' : e.textContent; });
const tostSil = () => F(() => { document.getElementById('bildiri').hidden = true; });
// Fareyi dünyadaki bir noktanın üstüne getirir (yönetirken); ardından iki kare bekler ki önizleme yazılsın
const gotur = async (x, y, z) => { const p = await ekranP(x, y, z); if (!p) return false; await s.mouse.move(p[0], p[1]); await s.waitForTimeout(200); await kareBekle(); await kareBekle(); return true; };
const tikla = async (x, y, z, tus) => { const p = await ekranP(x, y, z); if (!p) return false; await s.mouse.move(p[0], p[1]); await s.waitForTimeout(250); await s.mouse.click(p[0], p[1], { button: tus === 'orta' ? 'middle' : tus || 'left' }); await s.waitForTimeout(250); return true; };
const sec = id => F(id => __fanus.cantaKoy(id), id);
const blokIdAd = ad => F(ad => 'b' + __fanus.BLOK.findIndex(B => B.ad === ad), ad);
const oniz = () => F(() => { const q = __fanus.onizle(); return q ? { tip: q.tip, x: q.x, y: q.y, z: q.z, yuk: q.yuk, olur: q.olur, on: q.on, hay: q.hayalet || null, yon: q.yon, k: q.k } : null; });
let r;

const adimla = n => F(n => { const F = __fanus; for (let q = 0; q < n; q++) { F.canlilar(); if (F.kontrol()) F.yonetAdim(); } }, n);
const oyna = async () => { await F(() => document.getElementById('oynaBtn').click()); await s.waitForTimeout(500); };
const canliKoy = (tur, x, z, yas) => F(([tur, x, z, yas]) => { const F = __fanus, c = F.yuruyenBirak(tur, x, z, 15, 0); if (!c) return -1; if (yas !== null) c.yas = yas; return F.koy().yuruyenler.indexOf(c); }, [tur, x, z, yas === undefined ? null : yas]);
const ESYA_KARDAN = () => F(() => __fanus.koy().nesneler.filter(o => __fanus.ESYA_T[o.k].k === 'kardanadam').length);
// Gölet: x0..x1, z0..z1 arası iki küp derin su (zemin y = 14)
const golet = (x0, x1, z0, z1) => F(([x0, x1, z0, z1]) => { for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { __koy(x, 14, z, 3); __koy(x, 13, z, 3); } }, [x0, x1, z0, z1]);
const sayBuz = (x0, x1, z0, z1) => F(([x0, x1, z0, z1]) => { let n = 0; for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) if (__g(x, 14, z) === __fanus.BUZ) n++; return n; }, [x0, x1, z0, z1]);
const fizik = n => F(n => { for (let q = 0; q < n; q++) __fanus.adim(1); }, n);

/* ================= Açılış: 1.0'dan gelene yenilikler ================= */
if (bolum('arayuz')) {
  const bg = await b.newContext({ viewport: { width: 1100, height: 720 } });
  await bg.addInitScript(() => { try { localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: Array.from({ length: 36 }, (_, n) => n), gordu: 1, surum: '1.0.0' })); } catch (_) {} });
  const sg = await bg.newPage();
  await sg.goto('file://' + SAYFA);
  let yazi = '';
  for (let q = 0; q < 160 && !/Kışın göl/.test(yazi); q++) { await sg.waitForTimeout(250); yazi = await sg.evaluate(() => { const e = document.getElementById('bildiri'); return e ? e.textContent : ''; }).catch(() => ''); }
  bak('1.0\'dan gelene 1.1 (ve sonraki) yenilikleri', /Fanus 1\.\d+\.\d+/.test(yazi) && /Kışın göl.*kardan adam.*kartopu.*İnek \(İ\).*At \(V\).*kedi.*Ahır/.test(yazi) && !/Mevsimler dönüyor|Oyna düğmesi/.test(yazi), yazi.slice(0, 220));
  await bg.close();
}

/* ================= 1. Buz ================= */
if (bolum('buz')) {
  console.log('\n— Buz —');
  await kur();
  await golet(20, 24, 30, 34);
  await F(() => __fanus.mevsim({ sec: 3 }));
  await fizik(2500);
  for (let q = 0; q < 6 && await sayBuz(20, 24, 30, 34) < 25; q++) await fizik(500);      // donma olasılıklı: ortadaki küp en son donar
  r = await sayBuz(20, 24, 30, 34);
  bak('kışın küçük gölet bütünüyle donar', r === 25, r + '/25');
  await fizik(5);
  r = await F(() => { const o = []; for (let x = 20; x <= 24; x++) o.push(__d(x, 14, 32)); return o; });
  bak('buzun verisi kıyıya uzaklık (kenarda 0, ortada 2)', r.join() === '0,1,2,1,0', r.join());
  await golet(30, 44, 20, 34);
  await fizik(3000);
  for (let q = 0; q < 12 && await g(34, 14, 27) !== 33; q++) await fizik(500);      // donma halka halka ilerler (olasılıklı): beşinci halka biraz sürebilir
  r = await F(() => ({ kenar: __g(30, 14, 27), orta: __g(37, 14, 27), ic: __g(34, 14, 27), alt: __g(37, 13, 27) }));
  bak('geniş gölde buz kıyıdan beş küp içeri uzanır, ortası açık kalır', r.kenar === 33 && r.ic === 33 && r.orta === 3 && r.alt === 3, JSON.stringify(r));
  // Balık: üstü donan küpteki balık bir aşağı iner
  r = await F(() => { const F = __fanus, b = { x: 44.5, y: 14.5, z: 24.5 }, B = F.canli().baliklar; B.push(b); __koy(44, 14, 24, 3); const i = 14 * 4096 + 24 * 64 + 44; const ok = F.suDonar(i); B.splice(B.indexOf(b), 1); return { ok, y: b.y }; });
  bak('üstü donan balık aşağı iner', r.ok && r.y < 14, JSON.stringify(r));
  // Sığ su (bir küp): balığın olduğu küp donmaz, balık buzdaki delikte kalır; balık gidince donar
  r = await F(() => { const F = __fanus, b = { x: 50.5, y: 14.5, z: 40.5 }, B = F.canli().baliklar; B.push(b); __koy(50, 14, 40, 3); const i = 14 * 4096 + 40 * 64 + 50; const ilk = F.suDonar(i), y = b.y; B.splice(B.indexOf(b), 1); const son = F.suDonar(i); return { ilk, y, son }; });
  bak('sığ suda balığın küpü donmaz; balık gidince donar', !r.ilk && r.y === 14.5 && r.son, JSON.stringify(r));
  // Oyuncu buzda kayar
  await F(() => { for (let z = 30; z <= 34; z++) for (let x = 20; x <= 24; x++) __koy(x, 14, z, __fanus.BUZ); });
  await oyna();
  const kay = async (x, z) => { await dur(x, z, 0, -.3); await F(() => { const k = __fanus.kontrol(); k.yerde = true; }); await adimla(3); const ys = await F(() => { const k = __fanus.kontrol(); k.tus = { w: true }; return k.px; }); await adimla(40); const a = await F(() => { const k = __fanus.kontrol(); k.tus = Object.create(null); return k.px; }); await adimla(60); const b = await F(() => __fanus.kontrol().px); return { bas: +ys.toFixed(2), birak: +a.toFixed(2), son: +b.toFixed(2) }; };
  const buzda = await kay(20.5, 32.5), cimde = await kay(14.5, 20.5);
  bak('buzda tuşu bırakınca kayarak durur; çimende hemen durur', buzda.son - buzda.birak > .8 && cimde.son - cimde.birak < .1, JSON.stringify({ buzda, cimde }));
  bak('buzda yavaş hızlanır (aynı sürede çimendekinden az yol)', buzda.birak - buzda.bas < cimde.birak - cimde.bas, JSON.stringify({ buzda, cimde }));
  // Kırmak: sol tık buzu suya çevirir
  await dur(19.2, 32.5, 0, -.75);
  r = await tikla(20.5, 14.95, 32.5);
  await s.waitForTimeout(200);
  bak('sol tıkla kırılan buz suya döner', r && await g(20, 14, 32) === 3, String(await g(20, 14, 32)));
  // Mevsim dönünce ve ateşte erir
  await F(() => { const F = __fanus; F.yonetBitir(); __koy(24, 15, 34, 12, 20); });
  await fizik(30);
  bak('yanında ateş yanan buz erir', await g(24, 14, 34) === 3, String(await g(24, 14, 34)));
  await F(() => __fanus.mevsim({ sec: 0 }));
  await fizik(3000);
  for (let q = 0; q < 8 && await sayBuz(8, 55, 8, 55) > 0; q++) await fizik(1000);      // erime olasılıklı: son birkaç küp biraz sürebilir
  r = await sayBuz(8, 55, 8, 55);
  bak('baharda buzun hepsi çözülür', r === 0, String(r));
  r = await F(() => { __fanus.mevsim({ sec: 3 }); for (let z = 30; z <= 34; z++) for (let x = 20; x <= 24; x++) __koy(x, 14, z, __fanus.BUZ); return __fanus.ciz(); });
  bak('buz hatasız çizilir', r === 0, String(r));
}

/* ================= 2. Kardan adam ================= */
if (bolum('kardan')) {
  console.log('\n— Kardan adam —');
  await kur();
  await F(() => __fanus.mevsim({ sec: 3 }));
  await oyna();
  await dur(30.5, 30.5, 0, -.3);
  r = await F(() => { const e = __fanus.yonetIsNe(); return e ? e.ne : null; });
  bak('kar yokken E kardan adam yapmaz', r !== 'kardan', String(r));
  await F(() => { for (let z = 29; z <= 32; z++) for (let x = 31; x <= 33; x++) __koy(x, 15, z, 28); });
  r = await F(() => { const e = __fanus.yonetIsNe(); return e && e.ad; });
  bak('karlı yerde E: Kardan adam yap', r === 'Kardan adam yap', r);
  r = await F(() => { const F = __fanus, once = (() => { let n = 0; for (let z = 27; z <= 34; z++) for (let x = 29; x <= 35; x++) if (__g(x, 15, z) === 28) n++; return n; })(); F.yonetIs(); let sonra = 0; for (let z = 27; z <= 34; z++) for (let x = 29; x <= 35; x++) if (__g(x, 15, z) === 28) sonra++; const o = F.koy().nesneler.find(o => F.ESYA_T[o.k].k === 'kardanadam'); return { once, sonra, o: o ? [o.x, o.y, o.z] : null }; });
  bak('kardan adam önündeki küpe konur, yakındaki kardan üç küp alınır', r.o && Math.abs(r.o[0] - 30) <= 1 && Math.abs(r.o[2] - 30) <= 1 && r.once - r.sonra >= 3, JSON.stringify(r));
  r = await F(() => { const F = __fanus; F.ciz(); return F.ciz(); });
  bak('kardan adam hatasız çizilir', r === 0, String(r));
  r = await F(() => { const F = __fanus; return { canta: !!document.querySelector('#elCanta [data-id="m:kardanadam"]'), cekmece: F.ESYA_T.find(T => T.k === 'kardanadam').yapiya === 1 }; });
  bak('kardan adam çantada ve çekmecede yok', !r.canta && r.cekmece, JSON.stringify(r));
  // Çocuklar kışın kardan adam yapar
  r = await F(() => { const F = __fanus, y = F.koy().yuruyenler, c = F.yuruyenBirak(0, 40, 40, 15, 5); c.yas = 1000; for (let z = 38; z <= 42; z++) for (let x = 38; x <= 42; x++) if (!(x === 40 && z === 40)) __koy(x, 15, z, 28); const once = F.koy().nesneler.length; F.ayarla({ gun: .45 }); window.__zar = .95; F.cocukKarar(c); window.__zar = null; return { once, sonra: F.koy().nesneler.length, cocuk: c.yas < F.YAS_ERGEN }; });
  bak('kışın çocuk karlı yerde kardan adam yapar', r.cocuk && r.sonra === r.once + 1, JSON.stringify(r));
  // Mevsim dönünce erir
  r = await F(() => { const F = __fanus, o = F.koy().nesneler.find(o => F.ESYA_T[o.k].k === 'kardanadam'), i = [o.x, o.y, o.z]; F.mevsim({ sec: 0 }); return { kalan: F.koy().nesneler.filter(o => F.ESYA_T[o.k].k === 'kardanadam').length, su: __g(i[0], i[1], i[2]), ince: __d(i[0], i[1], i[2]) & 4 }; });
  bak('mevsim dönünce kardan adamlar erir, yerinde su birikintisi kalır', r.kalan === 0 && r.su === 3 && r.ince === 4, JSON.stringify(r));
}

/* ================= 3. Kartopu ================= */
if (bolum('kartopu')) {
  console.log('\n— Kartopu —');
  await kur();
  await oyna();
  r = await F(() => ({ arac: __fanus.ARACLAR.map(a => a.k).join(), canta: !!document.querySelector('#elCanta [data-id="kartopu"]') }));
  await s.keyboard.press('r'); await s.waitForTimeout(300);
  const varMi = await F(() => !!document.querySelector('#elCanta [data-id="kartopu"]'));
  bak('çantada Kartopu (Araçlar)', /kartopu/.test(r.arac) && varMi, JSON.stringify(r));
  await s.keyboard.press('r'); await s.waitForTimeout(200);
  await F(() => __fanus.cantaKoy('kartopu'));
  await F(() => __fanus.mevsim({ sec: 1 }));
  await dur(30.5, 30.5, 0, -.3);
  r = await F(() => { const F = __fanus; document.getElementById('bildiri').hidden = true; const ok = F.kartopuAt(null); return { ok, n: F.kartopu().length, t: document.getElementById('bildiri').textContent }; });
  bak('yazın kar yokken kartopu atılmaz, söylenir', !r.ok && r.n === 0 && /kar gerek/.test(r.t), JSON.stringify(r));
  const kn = await canliKoy(0, 36, 30);
  r = await F(kn => { const F = __fanus, c = F.koy().yuruyenler[kn]; c.yas = F.YAS_ERGEN + 100; c.kontrollu = false; c.bekle = 0; F.mevsim({ sec: 3 }); const k = F.kontrol(); k.bakY = 0; k.c.fyon = 0; const ok = F.kartopuAt(null); const n = F.kartopu().length; let vurdu = false; for (let q = 0; q < 120 && F.kartopu().length; q++) F.canlilar(); vurdu = c.selam > 0; return { ok, n, vurdu, kalan: F.kartopu().length }; }, kn);
  bak('kışın kartopu atılır, değdiği köylü el sallar', r.ok && r.n === 1 && r.vurdu && r.kalan === 0, JSON.stringify(r));
  r = await F(() => { const F = __fanus, ben = F.benBul(), c = F.yuruyenBirak(0, 34, 30, 15, 5); c.yas = 1000; const b = F.kartopuHedefe(ben, c.fx, c.fy + .7, c.fz); for (let q = 0; q < 90 && F.kartopu().length; q++) F.canlilar(); const at = !!c.atis; for (let q = 0; q < 120 && c.atis; q++) F.canlilar(); return { at, ucan: F.kartopu().length, hedef: F.kartopu()[0] ? F.kartopu()[0].atan === c : false }; });
  bak('kartopu değen çocuk karşılık verir', r.at && r.ucan === 1 && r.hedef, JSON.stringify(r));
  await adimla(120);
  r = await F(() => { const F = __fanus, y = F.koy().yuruyenler; for (const c of y.filter(c => c.tur === 0 && !c.ben)) y.splice(y.indexOf(c), 1); const a = F.yuruyenBirak(0, 24, 24, 15, 5), c2 = F.yuruyenBirak(0, 28, 24, 15, 11); a.yas = c2.yas = 1000; F.ayarla({ gun: .45 }); window.__zar = .1; F.cocukKarar(a); window.__zar = null; const b = F.kartopu()[0]; return { n: F.kartopu().length, atan: b && b.atan === a }; });
  bak('kışın çocuklar birbirine kartopu atar', r.n === 1 && r.atan, JSON.stringify(r));
  r = await F(() => { const F = __fanus; F.ciz(); const a = F.say().canli; F.kartopuFirlat(30, 20, 30, 0, 0, 0, null); const gl = F.ciz(); return { fark: F.say().canli - a, gl }; });
  bak('uçan kartopu çizilir', r.fark === 1 && r.gl === 0, JSON.stringify(r));
  r = await F(() => { const F = __fanus; F.kartopu().length = 0; const k = F.yuruyenBirak(1, 32, 36, 15, 0); k.urk = 0; const b = F.kartopuHedefe(F.benBul(), k.fx, k.fy + .5, k.fz); for (let q = 0; q < 90 && F.kartopu().length; q++) F.canlilar(); return { urk: k.urk > 0 }; });
  bak('kartopu değen hayvan kaçar', r.urk, JSON.stringify(r));
  r = await F(() => { const F = __fanus; F.kartopu().length = 0; const k = F.kontrol(); k.bakY = Math.PI / 2; let kar = 0; for (let q = 0; q < 12; q++) { F.kartopuHedefe(F.benBul(), 30.5 + (q % 4) - 1.5, 15, 36.5 + ((q / 4) | 0)); for (let t = 0; t < 80 && F.kartopu().length; t++) F.canlilar(); } for (let z = 33; z <= 40; z++) for (let x = 26; x <= 35; x++) if (__g(x, 15, z) === 28) kar++; return kar; });
  bak('kışın yere düşen kartopu biraz kar bırakır', r >= 1, String(r));
}

/* ================= 4. İnek ================= */
if (bolum('inek')) {
  console.log('\n— İnek —');
  await kur();
  r = await F(() => { const F = __fanus, a = F.ARAC.find(a => a.k === 'inek'); return { var: !!a, tus: a && a.tus, grup: a && a.grup, dugme: !!document.querySelector('#grup2 + .grup [data-arac="' + F.A.inek + '"]') }; });
  bak('Canlı grubunda İnek aracı (İ)', r.var && r.tus === 'İ' && r.grup === 2 && r.dugme, JSON.stringify(r));
  for (const tus of ['i', 'ı']) {
    await F(() => __fanus.aracSec(0));
    await F(t => { document.getElementById('dunya').focus(); document.getElementById('dunya').dispatchEvent(new KeyboardEvent('keydown', { key: t, bubbles: true })); }, tus);
    r = await F(() => __fanus.say().arac === __fanus.A.inek);
    bak('"' + tus + '" tuşu İnek aracını seçer', r);
  }
  await F(() => __fanus.aracSec(0));
  await oyna();
  const k0 = await F(() => { const k = __fanus.kontrol(); return [k.px, k.pz]; });
  const ki = await canliKoy(4, Math.floor(k0[0]) + 1, Math.floor(k0[1]));
  await adimla(1);
  r = await F(() => { const e = __fanus.yonetIsNe(); return e && e.ad; });
  bak('ineğin yanında E: İneği sağ', r === 'İneği sağ', r);
  r = await F(ki => { const F = __fanus, q = F.koy().yuruyenler[ki]; F.sut(0); F.yonetIs(); return { sut: q.sut, ambar: F.sut(), t: document.getElementById('bildiri').textContent }; }, ki);
  bak('sağınca ambara bir süt girer', r.sut === 0 && r.ambar === 1 && /süt girdi/.test(r.t), JSON.stringify(r));
  await adimla(70);
  r = await F(() => { const e = __fanus.yonetIsNe(); return e && e.ad; });
  bak('sağılmış inek yeniden sağılmaz (sevilir)', r === 'İneği sev', r);
  r = await F(ki => { const F = __fanus, q = F.koy().yuruyenler[ki]; for (let n = 0; n < 90; n++) F.yasamAdim(); const yari = +q.sut.toFixed(2); for (let n = 0; n < 95; n++) F.yasamAdim(); return { yari, tam: q.sut }; }, ki);
  bak('sütü üç dakikada yeniden dolar', r.yari > .45 && r.yari < .55 && r.tam === 1, JSON.stringify(r));
  r = await F(ki => { const F = __fanus, q = F.koy().yuruyenler[ki], ben = F.benBul(); return { buzagi: F.sagilir({ ...q, yas: 10, sut: 1 }, ben), cocuk: F.sagilir(q, { tur: 0, yas: 100 }), yetiskin: F.sagilir(q, ben) }; }, ki);
  bak('buzağı sağılmaz, çocuk sağamaz', !r.buzagi && !r.cocuk && r.yetiskin, JSON.stringify(r));
  await s.waitForTimeout(700);
  r = await F(() => { const e = document.querySelector('#sayac [title*="süt"]'), i = document.querySelector('#sayac [title*="inek"]'); return [e ? e.getAttribute('title') : '', i ? i.getAttribute('title') : '']; });
  bak('sayaçta süt ve inek görünür', /süt/.test(r[0]) && /inek/.test(r[1]), JSON.stringify(r));
  r = await F(() => { const F = __fanus, y = F.koy().yuruyenler; for (const c of y) if (c.tur === 4) { c.x = 39; c.z = 41; c.fx = 39.5; c.fz = 41.5; } F.yuruyenBirak(4, 40, 40, 15, 1); F.yuruyenBirak(4, 41, 40, 15, 2); const once = y.filter(c => c.tur === 4).length; F.ayarla({ gun: .45 }); window.__zar = .01; F.yavruBak(); window.__zar = null; const sonra = y.filter(c => c.tur === 4); return { once, sonra: sonra.length, buzagi: sonra.some(c => c.yas < F.YAS_YAVRU[4]) }; });
  bak('iki inekten buzağı doğar', r.sonra === r.once + 1 && r.buzagi, JSON.stringify(r));
  r = await F(() => { const F = __fanus; for (const c of F.koy().yuruyenler) if (c.tur === 4) { c.renk = (c.renk + 1) % 4; c.durum = [0, 3, 5, 1][c.renk]; } F.ciz(); return F.ciz(); });
  bak('inekler (dört renk; yürürken, yatarken, otlarken) hatasız çizilir', r === 0, String(r));
}

/* ================= 5. At ================= */
if (bolum('at')) {
  console.log('\n— At —');
  await kur();
  r = await F(() => { const a = __fanus.ARAC.find(a => a.k === 'at'); return a && a.tus; });
  bak('Canlı grubunda At aracı (V)', r === 'V', r);
  await oyna();
  const k0 = await F(() => { const k = __fanus.kontrol(); return [k.px, k.pz]; });
  const ai = await canliKoy(5, Math.floor(k0[0]) + 1, Math.floor(k0[1]));
  await adimla(1);
  r = await F(() => { const e = __fanus.yonetIsNe(); return e && e.ad; });
  bak('atın yanında E: Ata bin', r === 'Ata bin', r);
  r = await F(() => { const F = __fanus; F.yonetIs(); const k = F.kontrol(), e = F.yonetIsNe(); return { at: !!k.at, binek: !!k.c.binek, e: e && e.ad, kontrollu: k.at && k.at.kontrollu }; });
  bak('ata binilir; ipucu "Attan in"', r.at && r.binek && r.e === 'Attan in' && r.kontrollu, JSON.stringify(r));
  const yol = async () => { const a = await F(() => { const k = __fanus.kontrol(); k.bakY = 0; k.tus = { w: true }; return k.px; }); await adimla(60); return F(a => { const k = __fanus.kontrol(); k.tus = Object.create(null); return k.px - a; }, a); };
  await dur(16.5, 20.5, 0, -.3);
  const atla = await yol();
  r = await F(() => { const k = __fanus.kontrol(); return { atX: +k.at.fx.toFixed(2), px: +k.px.toFixed(2) }; });
  bak('at binicinin altında gider', Math.abs(r.atX - r.px) < .01, JSON.stringify(r));
  // Su: atla girilmez
  // 1.5: kanal düz alanın kıyısına değmesin: alanın dışında bir mağara varsa su oraya akıp kanal boşalıyordu
  await F(() => { for (let z = 16; z < 48; z++) { __koy(40, 14, z, 3); __koy(41, 14, z, 3); __koy(40, 15, z, 0); } });
  await dur(36.5, 30.5, 0, -.3);
  await F(() => { const k = __fanus.kontrol(); k.tus = { w: true }; });
  await adimla(120);
  r = await F(() => { const k = __fanus.kontrol(); k.tus = Object.create(null); return { px: +k.px.toFixed(2), at: !!k.at }; });
  bak('atla suya girilmez', r.at && r.px < 40, JSON.stringify(r));
  // Zıplama yüksek
  r = await F(() => { const F = __fanus, k = F.kontrol(); k.py = 15; k.yerde = true; k.vy = 0; k.zipla = 10; let en = 0; for (let q = 0; q < 50; q++) { F.yonetAdim(); en = Math.max(en, k.py); } return +(en - 15).toFixed(2); });
  bak('atla daha yüksek zıplanır (iki küpe yakın)', r > 1.8, String(r));
  // İnmek
  r = await F(() => { const F = __fanus; F.yonetIs(); const k = F.kontrol(), at = F.koy().yuruyenler.find(c => c.tur === 5); return { at: !!k.at, binek: !!k.c.binek, kontrollu: at.kontrollu, uzak: +Math.hypot(at.fx - k.px, at.fz - k.pz).toFixed(2) }; });
  bak('E ile atın yanına inilir', !r.at && !r.binek && !r.kontrollu && r.uzak > .8 && r.uzak < 1.3, JSON.stringify(r));
  // Yürüyerek aynı sürede alınan yol
  await dur(16.5, 20.5, 0, -.3);
  const yaya = await yol();
  bak('atla iki kattan hızlı gidilir', atla > yaya * 1.9, atla.toFixed(2) + ' / ' + yaya.toFixed(2));
  // İndikten sonra yürürken duruş "gezer" olur; iş yaparken "çalışır" (attan inince oturur kalmaz)
  r = await F(() => { const F = __fanus, k = F.kontrol(); k.tus = { w: true }; for (let q = 0; q < 10; q++) F.yonetAdim(); const gez = k.c.durum; k.tus = Object.create(null); k.is = 20; F.yonetAdim(); const calis = k.c.durum; k.is = 0; F.yonetAdim(); return { gez, calis, son: k.c.durum, binek: !!k.c.binek }; });
  bak('inince yürüyüş ve iş duruşu yerinde', r.gez === 0 && r.calis === 7 && r.son === 0 && !r.binek, JSON.stringify(r));
  // Dar yerde binilmez
  r = await F(() => { const F = __fanus, k = F.kontrol(), at = F.koy().yuruyenler.find(c => c.tur === 5); at.x = 20; at.z = 40; at.y = 15; at.fx = 20.5; at.fz = 40.5; at.fy = 15; __koy(20, 17, 40, 4); document.getElementById('bildiri').hidden = true; const ok = F.atBin(at); __koy(20, 17, 40, 0); return { ok, at: !!k.at, t: document.getElementById('bildiri').textContent }; });
  bak('üstü dar yerde ata binilmez', !r.ok && !r.at && /dar/.test(r.t), JSON.stringify(r));
  // Oyundan çıkınca iner
  r = await F(() => { const F = __fanus, at = F.koy().yuruyenler.find(c => c.tur === 5), k = F.kontrol(); k.px = at.fx; k.pz = at.fz; F.atBin(at); F.yonetBitir(); return { kontrollu: at.kontrollu, binek: !!F.benBul().binek }; });
  bak('atın üstündeyken oyundan çıkınca iner', !r.kontrollu && !r.binek, JSON.stringify(r));
  r = await F(() => { const F = __fanus; for (const c of F.koy().yuruyenler) if (c.tur === 5) for (const [renk, durum] of [[0, 0], [1, 3], [2, 5], [3, 1]]) { c.renk = renk; c.durum = durum; F.ciz(); } return F.ciz(); });
  bak('atlar (dört renk, dört duruş) hatasız çizilir', r === 0, String(r));
}

/* ================= 6. Kedi ================= */
if (bolum('kedi')) {
  console.log('\n— Kedi —');
  await kur();
  await oyna();
  r = await F(() => { const F = __fanus; for (let n = 0; n < 60; n++) F.yasamAdim(); return !!F.kediBul(); });
  bak('evin yokken kedi gelmez', !r);
  r = await F(() => { const F = __fanus; F.benEv([30.5, 15, 30.5]); document.getElementById('bildiri').hidden = true; let n = 0; for (; n < 600 && !F.kediBul(); n++) F.yasamAdim(); const c = F.kediBul(); return { var: !!c, n, uzak: c ? +Math.hypot(c.fx - 30.5, c.fz - 30.5).toFixed(2) : -1, t: document.getElementById('bildiri').textContent }; });
  bak('evin olunca evine bir kedi yerleşir, bildirilir', r.var && r.uzak < 2 && /kedi yerleşti/.test(r.t), JSON.stringify(r));
  r = await F(() => { const F = __fanus; for (let n = 0; n < 200; n++) F.yasamAdim(); return F.koy().yuruyenler.filter(c => c.tur === F.Y_KEDI).length; });
  bak('dünyada tek kedi olur', r === 1, String(r));
  r = await F(() => { const F = __fanus, c = F.kediBul(); F.ayarla({ gun: .45 }); let en = 0; for (let q = 0; q < 6000; q++) { F.canlilar(); en = Math.max(en, Math.hypot(c.x + .5 - 30.5, c.z + .5 - 30.5)); } return +en.toFixed(2); });
  bak('kedi evinin yakınında dolaşır', r <= 7.5, String(r));
  r = await F(() => { const F = __fanus, c = F.kediBul(); c.x = 50; c.z = 50; c.fx = 50.5; c.fz = 50.5; c.yol = null; c.hed = null; c.bekle = 0; c.durum = 0; c.sure = 0; for (let q = 0; q < 200; q++) F.canlilar(); return +Math.hypot(c.x + .5 - 30.5, c.z + .5 - 30.5).toFixed(2); });
  bak('evinden uzağa düşen kedi evine döner', r < 5, String(r));
  r = await F(() => { const F = __fanus, c = F.kediBul(); F.ayarla({ gun: .02 }); for (let q = 0; q < 1500; q++) F.canlilar(); const sonuc = { durum: c.durum, uzak: +Math.hypot(c.x + .5 - 30.5, c.z + .5 - 30.5).toFixed(2) }; F.ayarla({ gun: .45 }); return sonuc; });
  bak('gece evinde uyur', r.durum === 3 && r.uzak < 3, JSON.stringify(r));
  r = await F(() => { const F = __fanus, c = F.kediBul(), k = F.kontrol(); c.kalp = 0; k.px = c.fx + .9; k.pz = c.fz; k.py = c.fy; F.yonetAdim(); const e = F.yonetIsNe(); if (e && e.ne === 'sev') F.yonetIs(); return { ad: e && e.ad, kalp: c.kalp }; });
  bak('E: Kediyi sev', r.ad === 'Kediyi sev' && r.kalp > 100, JSON.stringify(r));
  r = await F(() => { const F = __fanus, c = F.kediBul(); for (const [renk, durum] of [[0, 0], [1, 2], [2, 3], [3, 1]]) { c.renk = renk; c.durum = durum; F.ciz(); } return F.ciz(); });
  bak('kedi (dört renk, üç duruş) hatasız çizilir', r === 0, String(r));
}

/* ================= 7. Ahır ================= */
if (bolum('ahir')) {
  console.log('\n— Ahır —');
  await kur();
  r = await F(() => { const F = __fanus, T = F.YAPI_T.find(t => t.k === 'ahir'); return { var: !!T, ahir: T && T.ahir, cekmece: !!document.querySelector('[data-yapi="ahir"], [data-id="y:ahir"]') || F.YAPI_T.indexOf(T) >= 0 }; });
  bak('Yapı aracında Ahır var', r.var && r.ahir === 1, JSON.stringify(r));
  r = await F(() => {
    const F = __fanus;
    F.yapiKoy(F.YAPI_NO.ahir, 36, 15, 26, 0);
    const r = F.koy().yapilar[F.koy().yapilar.length - 1], ic = F.yapiNokta(r, 'ic');
    const hayvan = [F.yuruyenBirak(F.Y_AT, 30, 20, 15, 2), F.yuruyenBirak(F.Y_INEK, 33, 21, 15, 0), F.yuruyenBirak(1, 31, 19, 15, 0), F.yuruyenBirak(2, 29, 22, 15, 0)];
    F.ayarla({ gun: .02 });
    for (let q = 0; q < 3200; q++) F.canlilar();
    const icinde = c => Math.abs(c.x - ic[0]) <= 2 && Math.abs(c.z - ic[2]) <= 2 && Math.abs(c.y - ic[1]) <= 1;
    const o = hayvan.map(c => [c.tur, icinde(c), c.durum]);
    F.ayarla({ gun: .45 });
    for (let q = 0; q < 2400; q++) F.canlilar();
    return { o, sabah: hayvan.filter(c => c.durum !== 3).length };
  });
  bak('gece at, inek, koyun ve tavuk ahıra girip uyur', r.o.every(a => a[1] && a[2] === 3), JSON.stringify(r.o));
  bak('sabah uyanırlar', r.sabah === 4, String(r.sabah));
  r = await F(() => { const F = __fanus, y = F.koy().yuruyenler; y.length = 0; for (const r of F.koy().yapilar.slice()) F.yapiKaldir(r); const k = F.yuruyenBirak(1, 30, 30, 15, 0); F.ayarla({ gun: .02 }); for (let q = 0; q < 300; q++) F.canlilar(); return { durum: k.durum, yer: [k.x, k.z] }; });
  bak('ahır yoksa hayvan olduğu yerde uyur', r.durum === 3, JSON.stringify(r));
  r = await F(() => { const F = __fanus; F.ayarla({ gun: .45 }); F.yapiKoy(F.YAPI_NO.ahir, 30, 15, 30, 1); F.ciz(); return F.ciz(); });
  bak('ahır hatasız çizilir', r === 0, String(r));
}

/* ================= 8. Keşifler ve kayıt ================= */
if (bolum('kayit')) {
  console.log('\n— Keşifler ve kayıt —');
  await kur();
  r = await F(() => { const F = __fanus; return { n: F.KESIF.length, yeni: F.KESIF.filter(e => e.k >= 36 && e.k <= 42).map(e => e.ad).join() }; });
  bak('keşif defterinde 1.1\'in yedi keşfi (1.2: 50 keşif)', r.n >= 43 && r.yeni === 'Buz,Kardan adam,Kartopu,Süt,Binicilik,Ev kedisi,Ahır', JSON.stringify(r));
  await oyna();
  r = await F(() => {
    const F = __fanus;
    F.mevsim({ sec: 3 });
    __koy(20, 14, 20, F.BUZ, 2);
    for (const [x, z] of [[24, 24], [25, 24], [26, 24]]) __koy(x, 15, z, 28);
    const j = F.kardanYeri(25, 15, 25); F.kardanAdamKoy(j, 1);
    const inek = F.yuruyenBirak(F.Y_INEK, 33, 33, 15, 2); inek.sut = .4;
    const at = F.yuruyenBirak(F.Y_AT, 36, 33, 15, 1);
    F.benEv([30.5, 15, 30.5]); F.kediYarat();
    F.sut(5);
    F.aracSec(F.A.at);
    const v = JSON.parse(JSON.stringify(F.durum()));
    F.yeniDunya(9);
    const ok = F.yukle(v), y = F.koy().yuruyenler;
    const i2 = y.find(c => c.tur === F.Y_INEK && c.x === inek.x && c.z === inek.z);
    return { ok, buz: [__g(20, 14, 20), __d(20, 14, 20)], kardan: F.koy().nesneler.filter(o => F.ESYA_T[o.k].k === 'kardanadam').length, sut: i2 ? i2.sut : null, at: y.filter(c => c.tur === F.Y_AT).length, kedi: y.filter(c => c.tur === F.Y_KEDI).length, ambar: F.sut(), arac: F.say().arac === F.A.at };
  });
  bak('kayıt: buz, kardan adam, ineğin sütü, at, kedi, ambardaki süt ve seçili araç saklanır', r.ok && r.buz[0] === await F(() => __fanus.BUZ) && r.buz[1] === 2 && r.kardan === 1 && r.sut === .4 && r.at === 1 && r.kedi === 1 && r.ambar === 5 && r.arac, JSON.stringify(r));
  const v11 = await F(() => JSON.parse(JSON.stringify(__fanus.durum())));
  const s10 = await bag.newPage(), hata10 = [];
  s10.on('pageerror', e => hata10.push(e.message)); s10.on('console', m => { if (m.type() === 'error') hata10.push(m.text()); });
  await s10.goto('file://' + new URL('./eski/Fanus-1.0.0.html', import.meta.url).pathname + '#test');
  await s10.waitForFunction(() => window.__fanus && window.__fanus.say().yuz > 0, null, { timeout: 60000 });
  const r10 = await s10.evaluate(v => { const F = __fanus, ok = F.yukle(v); let buz = 0; for (let i = 0; i < F.g.length; i++) if (F.g[i] > 32) buz++; return { ok, buz, yeni: F.koy().yuruyenler.filter(c => c.tur > 3).length, kardan: F.koy().nesneler.length, gl: F.ciz() }; }, v11);
  bak('1.1 kaydı 1.0\'da açılır: buz, yeni hayvanlar ve kardan adam düşer, hata çıkmaz', r10.ok && r10.buz === 0 && r10.yeni === 0 && r10.gl === 0 && hata10.length === 0, JSON.stringify(r10) + ' ' + hata10.join());
  await s10.close();
}

console.log('\nkonsol hataları: ' + hatalar.length + (hatalar.length ? '\n' + hatalar.slice(0, 8).join('\n') : ''));
console.log(`\nyeni11: ${gecen} geçti, ${kalan} kaldı`);
await b.close();
process.exit(kalan || hatalar.length ? 1 : 0);
