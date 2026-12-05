// 0.8.2: çantadaki süs "Kapı" gerçek kapı (Tahta kapı) oldu; eski dünyalarda oyuncunun koyduğu süs kapıları çevrilir.
// Köy evlerinin süs kapısı seçilir, kaldırılır. Ardından oyunun taraması: çantadaki her şey oynarken konur, kopyalanır, kaldırılır.
// Kullanım: node test2/yeni82.mjs [sayfa] [0.8.1 sayfası]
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

/* ================= 1. 0.8.1'de konan süs kapısı 0.8.2'de gerçek kapı olur ================= */
console.log('Süs kapısı (0.8.1 → 0.8.2)');
const bag81 = await b.newContext({ viewport: { width: 1100, height: 720 }, deviceScaleFactor: 1 });
await bag81.addInitScript(() => { try { localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: Array.from({ length: 32 }, (_, n) => n), gordu: 1, surum: '0.8.1' })); } catch (_) {} });
const s1 = await bag81.newPage();
const F1 = (f, a) => s1.evaluate(f, a);
await s1.goto('file://' + ESKI + '#test');
await s1.waitForFunction(() => window.__fanus && window.__fanus.say().yuz > 0, null, { timeout: 60000 });
await s1.waitForTimeout(800);
await F1(() => {
  const F = __fanus, g = F.g, d = F.d, NX = F.NX, SY = NX * F.NZ, k = F.koy(), c0 = F.canli();
  for (const o of k.nesneler.slice()) F.nesneKaldir(o);
  for (const r of k.yapilar.slice()) F.yapiKaldir(r);
  k.yuruyenler.length = 0; k.kuslar.length = 0; if (window.__fanus.benEv) window.__fanus.benEv(null); c0.yengecler.length = 0; c0.baliklar.length = 0; c0.kelebekler.length = 0; c0.agaclar.length = 0;
  for (let y = 1; y < F.NY - 1; y++) for (let z = 8; z < 56; z++) for (let x = 8; x < 56; x++) { const i = y * SY + z * NX + x; if (!F.ic[i]) continue; g[i] = y > 14 ? 0 : y < 14 ? 4 : 15; d[i] = 0; }
  F.ayarla({ zamanAkar: false, gun: .45, havaAcik: false });
  window.__koy = (x, y, z, t, dd) => { g[y * SY + z * NX + x] = t; d[y * SY + z * NX + x] = dd || 0; F.uyandir(); };
  for (let y = 15; y <= 17; y++) for (let z = 30; z <= 34; z++) for (let x = 30; x <= 34; x++) if ((x === 30 || x === 34 || z === 30 || z === 34) && !(x === 32 && z === 30 && y < 17)) __koy(x, y, z, 21, 0);
  for (let y = 15; y <= 17; y++) for (let x = 40; x <= 44; x++) if (!(x === 42 && y === 15)) __koy(x, y, 30, 21, 0);
  F.uyandir();
});
await s1.click('#oynaBtn'); await s1.waitForTimeout(500);
await F1(() => __fanus.cantaKoy('m:kapi'));
await F1(() => { const F = __fanus, k = F.kontrol(); if (!k.birinci) document.getElementById('yonetBakis').click(); k.px = 32.5; k.pz = 27.5; k.py = 15; k.vy = 0; k.bakY = Math.PI / 2; k.bakE = -.46; k.tus = Object.create(null); k.ilk = true; F.yonetAdim(); k.ilk = true; });
await s1.waitForTimeout(400);
{
  const p = await F1(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(__fanus.ekranP(32.5, 14.98, 30.5))))));
  await s1.mouse.move(p[0], p[1]); await s1.waitForTimeout(250); await s1.mouse.click(p[0], p[1], { button: 'right' }); await s1.waitForTimeout(300);
}
const eski = await F1(() => {
  const F = __fanus, kk = F.ESYA_NO.kapi;
  F.nesneKoy(kk, 42, 15, 30, 0, 0);            // tek küplük boşlukta: çevrilemez
  F.yapiKoy(F.YAPI_NO.ev, 12, 15, 42, 0, 0, 0);      // köy evi: süs kapısı ona aittir, çevrilmez
  const kapilar = F.koy().nesneler.filter(o => o.k === kk).map(o => [o.x, o.y, o.z, o.yon, o.sahip]);
  return { v: JSON.parse(JSON.stringify(F.durum())), goz: F.el().gozler || null, kapilar };
});
await bag81.close();
bak('0.8.1\'de çantadan konan süs kapısı kapı boşluğunda duvara dik durur (eski hata)', eski.kapilar.some(q => q[0] === 32 && q[2] === 30 && q[4] === 0), JSON.stringify(eski.kapilar));

await kur();
r = await F(v => { const F = __fanus, ok = F.yukle(v), kk = F.ESYA_NO.kapi; window.__yapiId = (F.koy().yapilar[0] || {}).id; return { ok, yapi: window.__yapiId, n: F.kapiCevrilen(), alt: __g(32, 15, 30), ust: __g(32, 16, 30), d: __d(32, 15, 30), du: __d(32, 16, 30), kalan: F.koy().nesneler.filter(o => o.k === kk).map(o => [o.x, o.y, o.z, o.sahip]) }; }, eski.v);
bak('0.8.2 açınca oyuncunun süs kapısı aynı yerde Tahta kapı olur (iki küp, kapalı, yüzü konduğu yöne)', r.ok && r.n === 1 && r.kalan.length === 2 && r.alt === KAPI && r.ust === KAPI && (r.d & 12) === 4 && (r.d & 3) === 0 && (r.d & 48) === 0 && r.du === r.d, JSON.stringify(r));
bak('tek küplük boşluktaki ve köy evine ait süs kapısı olduğu gibi kalır', r.kalan.length === 2 && r.kalan.some(q => q[0] === 42 && q[3] === 0) && r.kalan.some(q => q[3] === r.yapi && r.yapi > 0), JSON.stringify(r.kalan) + ' ev ' + r.yapi);

// Gerçek açılış (sınama kipi olmadan): 0.8.1'den gelen dünyada süs kapısı çevrilince bunu söyleyen yazı çıkar
{
  const bg = await b.newContext({ viewport: { width: 1100, height: 720 } });
  await bg.addInitScript(v => { try { if (!sessionStorage.getItem('kuruldu')) { sessionStorage.setItem('kuruldu', '1'); localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: Array.from({ length: 32 }, (_, n) => n), gordu: 1, surum: '0.8.1' })); localStorage.setItem('fanus3b.ayar', JSON.stringify({ dunya: 'Dünya 1' })); localStorage.setItem('fanus3b.dunya.Dünya 1', v); } } catch (_) {} }, JSON.stringify(eski.v));
  const sg = await bg.newPage(), hg = [];
  sg.on('pageerror', e => hg.push(e.message));
  await sg.goto('file://' + SAYFA);
  let yazi = '';
  for (let q = 0; q < 120 && !/gerçek kapıya çevrildi/.test(yazi); q++) { await sg.waitForTimeout(250); yazi = await sg.evaluate(() => { const e = document.getElementById('bildiri'); return e && !e.hidden ? e.textContent : ''; }).catch(() => ''); }
  bak('açılışta "Süs kapın gerçek kapıya çevrildi" yazısı çıkar', /Süs kapın gerçek kapıya çevrildi/.test(yazi) && /E ya da sağ tık/.test(yazi) && hg.length === 0, yazi.slice(0, 160) + ' ' + hg.join());
  await bg.close();
}
// Çubuktaki eski "Kapı" gözü Tahta kapıyı koyar; çantada süs kapısı yok, Tahta kapı yapı malzemelerinde
r = await F(goz => { const F = __fanus; F.gozlerAyarla(goz); return { gozler: F.el().gozler, tahta: 'b' + F.KAPI_TAHTA_NO, ad: F.BLOK[F.KAPI_TAHTA_NO].ad }; }, eski.goz);
bak('çubuktaki eski "Kapı" gözü Tahta kapı olur', eski.goz.includes('m:kapi') && r.gozler.includes(r.tahta) && !r.gozler.includes('m:kapi') && r.ad === 'Tahta kapı', JSON.stringify(eski.goz) + ' → ' + JSON.stringify(r.gozler));
await s.click('#oynaBtn'); await s.waitForTimeout(500);
await s.keyboard.press('r'); await s.waitForTimeout(400);
r = await F(() => { const a = document.getElementById('elCanta'), ids = [...a.querySelectorAll('.canta-oge')].map(b => b.dataset.id); return { n: ids.length, susKapi: ids.includes('m:kapi'), tahta: ids.includes('b' + __fanus.KAPI_TAHTA_NO), kilitli: ids.includes('b' + __fanus.BLOK.findIndex(B => B.ad === 'Kilitli kapı')) }; });
bak('çantada süs kapısı yok; Kilitli kapı ve Tahta kapı yapı malzemelerinde (1.6: 125 seçenek, Alan kopyala, Kartopu, Kazma, Fener, beyaz ve koyu çit, paratoner, kumdan kale, sıcak hava balonu dahil)', r.n === 125 && !r.susKapi && r.tahta && r.kilitli, JSON.stringify(r));
await s.keyboard.press('r'); await s.waitForTimeout(300);
// Çevrilen kapı: kapalıyken geçilmez; E ile açılır, geçilir; içeriden kapanır; sol tıkla kırılır, geri alınır
await dur(32.5, 27.5, Math.PI / 2, -.2, false);
ys = await F(() => __yuru(['w'], 60));
r = await F(() => { const k = __fanus.kontrol(); return { z: +k.pz.toFixed(2) }; });
bak('çevrilen kapı kapalıyken geçilmez', r.z < 29.8, JSON.stringify(r));
await s.mouse.move(3, 3); await s.waitForTimeout(150);
await F(() => { const k = __fanus.kontrol(); k.imlec = null; k.hedef = null; });
r = await F(() => __fanus.yonetIsNe());
await s.keyboard.press('e'); await s.waitForTimeout(250);
const acik = await F(() => __d(32, 15, 30) & 16);
ys = await F(() => __yuru(['w'], 60));
r = { ipucu: r && r.ad, acik, z: await F(() => +__fanus.kontrol().pz.toFixed(2)) };
bak('önünde E "Kapıyı aç": açılır, içeri girilir', r.ipucu === 'Kapıyı aç' && r.acik === 16 && r.z > 31.2, JSON.stringify(r));
await dur(32.5, 32.2, -Math.PI / 2, -.2, false);
await F(() => { const k = __fanus.kontrol(); k.imlec = null; k.hedef = null; });
await s.keyboard.press('e'); await s.waitForTimeout(250);
r = await F(() => ({ d: __d(32, 15, 30) & 16 }));
bak('içeriden E ile kapanır', r.d === 0, JSON.stringify(r));
r = await F(() => ({ kutu: __fanus.kutular(() => __fanus.kapilarCiz()).length, kapi: __fanus.kapi().cizim.length }));
bak('Tahta kapının kanadı tahta, kuşak, menteşe ve mandalla çizilir (kapı başına 14 kutu)', r.kapi >= 1 && r.kutu === 14 * r.kapi, JSON.stringify(r));
await dur(32.5, 32.6, -Math.PI / 2, -.3, true);
g0 = await gecmis();
await tikla(32.5, 16.2, 30.5);
r = await F(() => ({ alt: __g(32, 15, 30), ust: __g(32, 16, 30) }));
const kirildi = r.alt === HAVA && r.ust === HAVA && await gecmis() === g0 + 1;
await s.keyboard.press('Control+z'); await s.waitForTimeout(250);
r = await F(() => ({ alt: __g(32, 15, 30), ust: __g(32, 16, 30), d: __d(32, 15, 30) }));
bak('çevrilen kapı sol tıkla kırılır, geri alınca Tahta kapı olarak gelir', kirildi && r.alt === KAPI && r.ust === KAPI && (r.d & 12) === 4, JSON.stringify(r));
// Çantadan Tahta kapı: oynarken konur, açılır
await F(() => { for (let y = 15; y <= 16; y++) __koy(36, y, 30, 0); for (let y = 15; y <= 17; y++) for (const x of [35, 37]) __koy(x, y, 30, 21, 0); __koy(36, 17, 30, 21, 0); });
await sec(await F(() => 'b' + __fanus.KAPI_TAHTA_NO));
await dur(36.5, 27.5, Math.PI / 2, -.4, true);
g0 = await gecmis();
await tikla(36.5, 14.98, 30.5, 'right');
r = await F(() => ({ alt: __g(36, 15, 30), ust: __g(36, 16, 30), d: __d(36, 15, 30), tost: document.getElementById('bildiri').textContent }));
bak('çantadan Tahta kapı konur: iki küp, yüzü sana bakar; nasıl açılacağı söylenir', r.alt === KAPI && r.ust === KAPI && (r.d & 12) === 4 && (r.d & 3) === 0 && /E ya da sağ tık/.test(r.tost) && await gecmis() === g0 + 1, JSON.stringify(r));
await tikla(36.5, 15.6, 30.5, 'right');
bak('sağ tık Tahta kapıyı açar', await F(() => (__d(36, 15, 30) & 16) === 16 && (__d(36, 16, 30) & 16) === 16));
// Köy evinin süs kapısı (yapıya ait): imleçle seçilir; sağ tık bir şey koymaz; orta tık Tahta kapıyı seçer; sol tık kaldırır, geri alınır
await F(() => { const F = __fanus; window.__susKapi = F.nesneKoy(F.ESYA_NO.kapi, 26, 15, 31, 1, __yapiId); });      // köy evine ait bir süs kapısı (yüzü −z'ye)
await dur(26.5, 28.2, Math.PI / 2 - .15, -.3, true);
const susP = await F(() => { const F = __fanus, o = F.koy().nesneler.find(q => q === __susKapi); const k = []; F.esyaKutular(o.k, o.x, o.y, o.z, o.yon, (cx, cy, cz) => k.push([cx, cy, cz])); return k[1]; });
r = await F(P => { const F = __fanus, e = F.ekranP(P[0], P[1] + .3, P[2]), h = e && F.yonetHedef({ clientX: e[0], clientY: e[1] }); return { e, h: h && [h.x, h.y, h.z], esya: !!(h && h.esya), uzak: h && h.uzak }; }, susP);
bak('köy evinin süs kapısı imleçle seçilir', r.esya && r.h && r.h[0] === 26 && r.h[2] === 31 && !r.uzak, JSON.stringify(r));
await s.mouse.move(r.e[0], r.e[1]); await s.waitForTimeout(400);
r = await F(() => { const o = __fanus.onizle(); return o && { x: o.x, y: o.y, z: o.z, yuk: o.yuk }; });
bak('süs kapısının çerçevesi iki küp yüksekliğindedir', r && r.x === 26 && r.y === 15 && r.z === 31 && r.yuk === 2, JSON.stringify(r));
const ne = await F(() => __fanus.koy().nesneler.length);
await tikla(susP[0], susP[1] + .3, susP[2], 'right');
r = await F(() => ({ tost: document.getElementById('bildiri').textContent, n: __fanus.koy().nesneler.length, g: __g(26, 15, 31) }));
bak('süs kapısına sağ tık bir şey koymaz, ne olduğunu söyler', /süs kapısı/.test(r.tost) && r.n === ne && r.g === HAVA, JSON.stringify(r));
await tikla(susP[0], susP[1] + .3, susP[2], 'orta');
r = await F(() => { const e = __fanus.el(); return e.gozler[e.secili]; });
bak('süs kapısını kopyalamak Tahta kapıyı seçer', r === await F(() => 'b' + __fanus.KAPI_TAHTA_NO), r);
g0 = await gecmis();
await tikla(susP[0], susP[1] + .3, susP[2]);
r = await F(() => ({ var_: __fanus.koy().nesneler.includes(__susKapi) }));
const kalkti = !r.var_ && await gecmis() === g0 + 1;
await s.keyboard.press('Control+z'); await s.waitForTimeout(250);
r = await F(() => ({ var_: __fanus.koy().nesneler.some(q => q.k === __fanus.ESYA_NO.kapi && q.sahip === __yapiId && q.x === 26 && q.z === 31) }));
bak('süs kapısı sol tıkla kaldırılır; geri alınınca yapısına ait olarak gelir', kalkti && r.var_, JSON.stringify(r));

/* ================= 2. Tarama: çantadaki her şey oynarken konur, kopyalanır, kaldırılır, geri alınır ================= */
// Hız için her seçenek tek seferde denenir; tıklamalar fare olayı yerine yönetirken tıklamayı işleyen yere (yonetTikla, yonetKopyala) verilir.
// Gerçek fareyle tıklama öbür bölümlerde sınanır.
console.log('Tarama: çantadaki her şey');
await kur();
await F(() => {
  // Duvar (asılan eşyalar için): (28, 15..16, 31) taş; havuz (sandal için): x 34..36, z 29..35, y 13..14 su, çevresi taş
  __koy(28, 15, 31, 4, 0); __koy(28, 16, 31, 4, 0);
  for (let z = 29; z <= 35; z++) for (let x = 34; x <= 36; x++) { __koy(x, 13, z, 3, 0); __koy(x, 14, z, 3, 0); }
  for (let z = 28; z <= 36; z++) for (const x of [33, 37]) __koy(x, 14, z, 4, 0);
  for (const z of [28, 36]) for (let x = 33; x <= 37; x++) __koy(x, 14, z, 4, 0);
});
await s.click('#oynaBtn'); await s.waitForTimeout(500);
const idler = await F(() => { for (const T of __fanus.ESYA_T) if (T.pazar) __fanus.pazarAlinan().add(T.k); return [...__fanus.BLOK.map((B, n) => 'b' + n), ...__fanus.DOGA.map(D => D.k), 't0', 't1', 't2', 't3', ...__fanus.ESYA_T.filter(T => !T.gizli && !T.yapiya).map(T => 'm:' + T.k)]; });      // 1.2: pazara özgü eşyalar da (alınmış sayılarak) taranır
const ISTASYON = { duvar: { px: 28.5, pz: 27.6, hed: [28.5, 15.5, 30.99], yer: [28, 15, 30] }, havuz: { px: 35.5, pz: 27.7, hed: [35.5, 14.98, 31.5], yer: [35, 15, 31] }, zemin: { px: 24.5, pz: 27.6, hed: [24.5, 14.98, 30.5], yer: [24, 15, 30] } };
const istAdi = await F(idler => idler.map(id => { if (!id.startsWith('m:')) return 'zemin'; const T = __fanus.ESYA_T[__fanus.ESYA_NO[id.slice(2)]]; return T.duvar ? 'duvar' : T.yuzer ? 'havuz' : 'zemin'; }), idler);
const sonuc = [], t0 = Date.now();
for (const ad of ['zemin', 'duvar', 'havuz']) {
  const ist = ISTASYON[ad], liste = idler.filter((id, n) => istAdi[n] === ad);
  await dur(ist.px, ist.pz, Math.PI / 2, -.5, true);
  for (const id of liste) {
    sonuc.push(await F(([id, ist]) => {
      const F = __fanus, g = F.g, d = F.d, NX = F.NX, SY = NX * F.NZ, k = F.kontrol(), [x, y, z] = ist.yer, out = { id };
      const I = (x, y, z) => y * SY + z * NX + x;
      // Temizle
      for (const o of F.koy().nesneler.slice()) if (o.x >= 20 && o.x <= 38 && o.z >= 26 && o.z <= 37) F.nesneKaldir(o);
      for (let zz = 27; zz <= 36; zz++) for (let xx = 21; xx <= 38; xx++) for (let yy = 15; yy <= 18; yy++) { if (xx === 28 && zz === 31 && yy <= 16) continue; g[I(xx, yy, zz)] = 0; d[I(xx, yy, zz)] = 0; }
      for (let zz = 27; zz <= 33; zz++) for (let xx = 21; xx <= 27; xx++) { g[I(xx, 14, zz)] = 15; d[I(xx, 14, zz)] = 0; }
      F.canli().agaclar.length = 0; F.uyandir();
      F.gecmisSil();      // geçmişin sınırı (60) dolmasın: her seçenek boş geçmişle başlar
      k.px = ist.px; k.pz = ist.pz; k.py = 15; k.vy = 0; k.otur = null;
      const tur = id[0] === 'b' ? 'blok' : id.startsWith('m:') ? 'esya' : id[0] === 't' && id.length === 2 ? 'tohum' : 'doga';
      const B = tur === 'blok' ? F.BLOK[+id.slice(1)] : null, T = tur === 'esya' ? F.ESYA_T[F.ESYA_NO[id.slice(2)]] : null, kk = T && F.ESYA_NO[id.slice(2)];
      const tik = (P, tus) => { const e = F.ekranP(P[0], P[1], P[2]); if (!e) return 'ekran dışı'; const ev = { clientX: e[0], clientY: e[1] }; return tus === 'orta' ? F.yonetKopyala(ev, true) : F.yonetTikla(ev, tus === 'sag' ? 2 : 0); };      // 1.3: eşyada orta tık taşır; kopyalamak Shift ile
      const gecmis = () => F.blokDurum().gecmis, tost = () => { const e = document.getElementById('bildiri'); return e.hidden ? '' : e.textContent; };
      const esyaBul = () => F.koy().nesneler.find(o => o.k === kk);
      const varMi = () => {
        if (tur === 'esya') return !!esyaBul();
        if (tur === 'blok') return g[I(x, y, z)] === B.t && (B.t !== 31 || (B.v & 12) === 8 || g[I(x, y + 1, z)] === 31);      // çit kapısı (0.9) tek küp
        if (tur === 'tohum') return g[I(x, y, z)] === 29;
        if (id === 'fidan') return F.canli().agaclar.some(a => Math.abs(a.x - x) <= 1 && Math.abs(a.z - z) <= 1);
        return g[I(x, y, z)] === { su: 3, kum: 2, toprak: 15, kar: 28, lav: 5, tohum: 7 }[id];
      };
      F.cantaKoy(id);
      let gc = gecmis();
      out.koyRes = tik(ist.hed, 'sag');
      out.kondu = varMi();
      out.koyGecmis = gecmis() - gc;
      if (tur === 'tohum') out.kondu = out.kondu && ((d[I(x, y, z)] >> 2) & 3) === +id[1];
      if (!out.kondu) { out.tost = tost(); out.g = g[I(x, y, z)]; return out; }
      const o = esyaBul();
      let kh = [x + .5, y + .45, z + .5];
      if (tur === 'tohum') kh = [x + .5, y + .15, z + .5];
      if (o) kh = T.duvar ? [o.x + .5, o.y + .5, o.z + .99] : T.yuzer ? [o.x + .5, o.y + .25, o.z + 1.5] : T.yuk > 0 ? [o.x + .5, o.y + .45, o.z + .5] : [o.x + .5, o.y - .02, o.z + .5];
      if (id === 'fidan') kh = [x + .5, y + .3, z + .5];
      F.cantaKoy('b0');
      out.kopyaRes = tik(kh, 'orta');
      const e = F.el(); out.kopya = e.gozler[e.secili];
      gc = gecmis();
      out.kirRes = tik(kh, 'sol');
      if (id === 'fidan') for (let q = 0; q < 4; q++) F.canlilar();      // ağacın kaydı canlı adımında düşer
      out.kalkti = !varMi();
      out.kalkGecmis = gecmis() - gc;
      out.tost = tost();
      if (out.kalkti && out.kalkGecmis === 1) { F.gecmisGeri(); out.geri = varMi(); }
      return out;
    }, [id, ist]));
  }
}
// Olgunlaşmamış ekin sol tıkla sökülmez (bile bile: yanlışlıkla sökülmesin); kaldırmak için altındaki toprak kırılır
const hamEkin = q => /^t[0-3]$/.test(q.id) && !q.kalkti && /Henüz olgunlaşmadı/.test(q.tost);
const sorun = sonuc.filter(q => !q.kondu || q.kopya !== q.id || (!q.kalkti && !hamEkin(q)) || q.geri === false);
console.log('  ' + sonuc.length + ' seçenek denendi (' + Math.round((Date.now() - t0) / 1000) + ' sn); sorunlu: ' + sorun.length);
for (const q of sorun) console.log('    · ' + JSON.stringify(q).slice(0, 320));
bak('çantadaki seçeneklerin hepsi oynarken konur (1.6: 126, pazardan alınan beş eşya, lavabo, klozet, beyaz ve koyu çit, paratoner, kumdan kale, sıcak hava balonu dahil; Alan kopyala, Kazma, Fener araçtır, ayrıca sınanır)', sonuc.length === 126 && sonuc.every(q => q.kondu), sonuc.filter(q => !q.kondu).map(q => q.id).join(' '));
bak('her biri kopyalanınca aynısı seçilir (fidanın gövdesi ya da yaprağı fidan, sandal sandal)', sonuc.every(q => q.kopya === q.id), sonuc.filter(q => q.kopya !== q.id).map(q => q.id + '→' + q.kopya).join(' '));
bak('her biri sol tıkla kalkar (olgunlaşmamış ekin bile bile kalmaz); fidan bütünüyle gider', sonuc.every(q => q.kalkti || hamEkin(q)), sonuc.filter(q => !q.kalkti && !hamEkin(q)).map(q => q.id).join(' '));
bak('küpler ve eşyalar geri alınınca yerine gelir', sonuc.filter(q => q.id[0] === 'b' || q.id.startsWith('m:')).every(q => q.geri === true), sonuc.filter(q => (q.id[0] === 'b' || q.id.startsWith('m:')) && q.geri !== true).map(q => q.id).join(' '));

/* ================= 3. Tarama: oturulan ve yatılan her eşya ================= */
console.log('Tarama: oturmak ve yatmak');
await kur();
await s.click('#oynaBtn'); await s.waitForTimeout(500);
const oturaklar = await F(() => __fanus.ESYA_T.filter(T => !T.gizli && !T.yapiya && (T.otur || T.yat)).map(T => T.k));
const oturSonuc = [];
for (const k of oturaklar) {
  r = await F(k => {
    const F = __fanus, kk = F.ESYA_NO[k];
    for (const o of F.koy().nesneler.slice()) F.nesneKaldir(o);
    for (let z = 26; z <= 36; z++) for (let x = 18; x <= 30; x++) for (let y = 15; y <= 18; y++) __koy(x, y, z, 0);
    const o = F.nesneKoy(kk, 24, 15, 30, 0, 0);
    if (!o) return { k, kondu: false };
    const T = F.ESYA_T[kk], yerler = T.yat ? [T.yat] : T.otur, p = F.nesneNokta(o, yerler[0]);
    const kk2 = F.kontrol();
    kk2.px = p[0] - 1.25; kk2.pz = p[2]; kk2.py = 15; kk2.vy = 0; kk2.bakY = 0; kk2.bakE = -.3; kk2.imlec = null; kk2.hedef = null; kk2.tus = Object.create(null); kk2.ilk = true; F.yonetAdim(); kk2.ilk = true;
    const e = F.yonetIsNe();
    return { k, kondu: true, p, ipucu: e && e.ne, tip: T.yat ? 'yat' : 'otur' };
  }, k);
  if (!r.kondu) { oturSonuc.push({ k, sorun: 'konmadı' }); continue; }
  await s.keyboard.press('e'); await s.waitForTimeout(200);
  const o1 = await F(() => { const k = __fanus.kontrol(); return k.otur ? { tip: k.otur.tip, p: [k.px, k.py, k.pz] } : null; });
  await s.keyboard.press('e'); await s.waitForTimeout(200);
  const o2 = await F(() => { const k = __fanus.kontrol(); return { otur: !!k.otur, p: [k.px, k.py, k.pz] }; });
  ys = await F(() => { const F = __fanus, k = F.kontrol(), a = [k.px, k.pz]; __yuru(['s'], 40); return Math.hypot(k.px - a[0], k.pz - a[1]); });
  const tamam = r.ipucu === r.tip && o1 && o1.tip === r.tip && Math.abs(o1.p[0] - r.p[0]) < .01 && Math.abs(o1.p[2] - r.p[2]) < .01 && !o2.otur && ys > .5;
  oturSonuc.push({ k, tamam, ipucu: r.ipucu, o1: !!o1, kalkti: !o2.otur, yurudu: +ys.toFixed(2) });
}
const oturSorun = oturSonuc.filter(q => !q.tamam);
console.log('  ' + oturSonuc.length + ' eşya denendi; sorunlu: ' + oturSorun.length);
for (const q of oturSorun) console.log('    · ' + JSON.stringify(q));
bak('oturulan ve yatılan her eşyada E ipucu çıkar, E oturtur ya da yatırır, yeniden E kaldırır, sonra yürünür', oturSorun.length === 0, oturSonuc.map(q => q.k).join(' '));

/* ================= 4. Gece yatağa yatınca sabah olur ================= */
console.log('Uyku');
r = await F(() => {
  const F = __fanus;
  for (const o of F.koy().nesneler.slice()) F.nesneKaldir(o);
  F.ayarla({ zamanAkar: true });
  const o = F.nesneKoy(F.ESYA_NO.yatak, 24, 15, 30, 0, 0), p = F.nesneNokta(o, F.ESYA_T[F.ESYA_NO.yatak].yat);
  const k = F.kontrol(); k.px = p[0] - 1.25; k.pz = p[2]; k.py = 15; k.imlec = null; k.hedef = null; k.ilk = true; F.yonetAdim(); k.ilk = true;
  F.ayarla({ gun: .5 });      // öğle
  return { gun: F.saat().gun };
});
await s.keyboard.press('e'); await s.waitForTimeout(250);
r = await F(() => { const F = __fanus, k = F.kontrol(); return { yat: k.otur && k.otur.tip, uyku: !!k.uyku, tost: document.getElementById('bildiri').textContent, gun: +F.saat().gun.toFixed(3), perde: document.getElementById('uykuPerde').classList.contains('acik') }; });
bak('gündüz yatınca uyunmaz, gece yatınca sabah olacağı söylenir', r.yat === 'yat' && !r.uyku && !r.perde && /Gece burada yatarsan/.test(r.tost) && Math.abs(r.gun - .5) < .01, JSON.stringify(r));
await s.keyboard.press('e'); await s.waitForTimeout(200);
await F(() => __fanus.ayarla({ gun: 22 / 24 }));      // gece 22.00
await s.keyboard.press('e'); await s.waitForTimeout(250);
r = await F(() => { const F = __fanus, k = F.kontrol(); return { yat: k.otur && k.otur.tip, uyku: !!k.uyku, perde: document.getElementById('uykuPerde').classList.contains('acik'), tost: document.getElementById('bildiri').textContent }; });
bak('gece yatınca uyunur, ekran kararır', r.yat === 'yat' && r.uyku && r.perde && /İyi geceler/.test(r.tost), JSON.stringify(r));
r = await F(() => { const F = __fanus, k = F.kontrol(); let n = 0; while (k.uyku && n < 2000) { F.canlilar(); F.yonetAdim(); n++; } return { n, gun: +(F.saat().gun * 24).toFixed(2), gece: +F.saat().gece.toFixed(2), uyku: !!k.uyku, otur: !!k.otur, tost: document.getElementById('bildiri').textContent }; });
bak('zaman hızla sabaha akar (dört saniyeden kısa), sabah olunca karakter kalkar', !r.uyku && !r.otur && r.gun >= 5.9 && r.gun < 7 && r.gece < .5 && r.n < 300 && /Günaydın/.test(r.tost), JSON.stringify(r));
await s.waitForTimeout(1200);
bak('sabah perde kalkar', await F(() => !document.getElementById('uykuPerde').classList.contains('acik')));
// Uyurken E: hemen kalkılır, zaman normal akar
await F(() => __fanus.ayarla({ gun: 23 / 24 }));
await s.keyboard.press('e'); await s.waitForTimeout(250);
const uyudu = await F(() => !!__fanus.kontrol().uyku);
await F(() => { for (let n = 0; n < 30; n++) { __fanus.canlilar(); __fanus.yonetAdim(); } });
await s.keyboard.press('e'); await s.waitForTimeout(250);
r = await F(() => { const F = __fanus, k = F.kontrol(); const g0 = F.saat().gun; for (let n = 0; n < 60; n++) { F.canlilar(); F.yonetAdim(); } return { uyku: !!k.uyku, otur: !!k.otur, perde: document.getElementById('uykuPerde').classList.contains('acik'), adim: +((F.saat().gun - g0) * 36000).toFixed(2) }; });
bak('uyurken E ile kalkılır; zaman yine olağan hızda akar', uyudu && !r.uyku && !r.otur && !r.perde && Math.abs(r.adim - 60) < 1, JSON.stringify(r));
await F(() => __fanus.ayarla({ zamanAkar: false, gun: .45 }));

/* ================= 5. Dar odada kamera kafaya yaklaşınca karakter gizlenir ================= */
console.log('Kamera');
await F(() => {
  for (const o of __fanus.koy().nesneler.slice()) __fanus.nesneKaldir(o);
  for (let z = 26; z <= 36; z++) for (let x = 18; x <= 30; x++) for (let y = 15; y <= 18; y++) __koy(x, y, z, 0);
  // 1×1 kuyu: dört yanı ve üstü taş
  for (let y = 15; y <= 18; y++) for (const [x, z] of [[23, 30], [25, 30], [24, 29], [24, 31]]) __koy(x, y, z, 4, 0);
  __koy(24, 18, 30, 4, 0);
});
await dur(24.5, 30.5, Math.PI / 2, -.1, false);
await s.waitForTimeout(600); await kareBekle();
r = await F(() => { const k = __fanus.kontrol(); return { yakin: !!k.yakin, gizle: !!k.c.gizle, birinci: k.birinci }; });
bak('üçüncü şahısta kamera kafaya çok yaklaşınca karakter gizlenir', !r.birinci && r.yakin && r.gizle, JSON.stringify(r));
await dur(20.5, 33.5, Math.PI / 2, -.1, false);
await s.waitForTimeout(600); await kareBekle();
r = await F(() => { const k = __fanus.kontrol(); return { yakin: !!k.yakin, gizle: !!k.c.gizle }; });
bak('açıkta karakter yine görünür', !r.yakin && !r.gizle, JSON.stringify(r));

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
const EYLEM = ['yuru', 'yuru', 'yuru', 'yuru', 'zipla', 'don', 'sec', 'sec', 'sag', 'sag', 'sag', 'sol', 'sol', 'orta', 'e', 'e', 'f', 't', 'q', 'v', 'r', 'geri', 'ileri', 'cik'];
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
    else if (e === 'e' || e === 'f' || e === 't' || e === 'q' || e === 'v' || e === 'r') { await s.keyboard.press(e); await s.waitForTimeout(80); if (e === 'r' && await F(() => __fanus.el().canta)) { await s.keyboard.press('r'); await s.waitForTimeout(60); } }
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
console.log(`\nyeni82: ${gecen} geçti, ${kalan} kaldı`);
await b.close();
process.exit(kalan || hatalar.length ? 1 : 0);
