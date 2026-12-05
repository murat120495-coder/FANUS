// 0.8'in yenileri: yerinde duran toprak, bütün olarak kırılan çiçek, blok kopyalama, merdiven, tohum ekme ve sulama,
// oyuncunun kendi karakteri (Oyna), yalnızca onun açıp geçtiği kilitli kapı (0.8.1: E ya da sağ tıkla açılır, kapanır), çantadan eşya koyma.
// Kullanım: node test2/yeni8.mjs [sayfa] [0.7 sayfası]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const SAYFA = process.argv[2] || '/home/claude/fanus/dist/Fanus.html';
const ESKI = process.argv[3] || new URL('./eski/Fanus-0.7.0.html', import.meta.url).pathname;      // 0.7.0 sayfası: ada üretimi ve kayıt uyumu bununla karşılaştırılır
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const bag = await b.newContext({ viewport: { width: 1100, height: 720 }, deviceScaleFactor: 1 });
await bag.addInitScript(() => { try { if (!localStorage.getItem('fanus3b.tercih')) localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: Array.from({ length: 32 }, (_, n) => n), gordu: 1, surum: '0.8.1' })); } catch (_) {} });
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

/* ================= 1. Toprak yerinde durur ================= */
console.log('Toprak');
let p, e;
let r = await F(() => {
  const F = __fanus;
  // Uçurumun kenarı: (20..22, 14, 20) üç küplük derin çukur; kenardaki toprak eskiden kayardı
  for (let x = 20; x <= 22; x++) for (const y of [14, 13, 12]) __koy(x, y, 20, 0);
  // Havada duran toprak, altı boş; suyun üstünde duran toprak
  __koy(26, 18, 20, 15, 0); __koy(28, 16, 20, 15, 0); __koy(28, 15, 20, 3, 0);
  for (const y of [14, 13]) for (const [dx, dz] of [[0, 0]]) __koy(30 + dx, y, 20 + dz, 0);
  const once = __say(15, 8, 55, 8, 55, 1, 40);
  __adim(600);
  return { once, sonra: __say(15, 8, 55, 8, 55, 1, 40), kenar1: __g(19, 14, 20), kenar2: __g(23, 14, 20), cukur: __say(15, 20, 22, 20, 20, 12, 14), havada: __g(26, 18, 20), sudaUst: __g(28, 16, 20), komsuCukur: __g(30, 14, 20) };
});
bak('uçurumun kenarındaki toprak 600 adımda kaymaz', r.kenar1 === TOPRAK && r.kenar2 === TOPRAK && r.cukur === 0, JSON.stringify(r));
bak('altı boş toprak düşmez, suyun üstündeki batmaz; toprak sayısı değişmez', r.havada === TOPRAK && r.sudaUst === TOPRAK && r.once === r.sonra, r.once + ' → ' + r.sonra);
r = await F(() => {
  const F = __fanus;
  // Toprak aracıyla dökme: yere oturur, sonra yerleşir (veri 0), havada asılı kalmaz
  F.aracSec(F.A.toprak);
  const h = F.hedefYap(__i(40, 14, 40), __i(40, 15, 40), false);
  for (let q = 0; q < 12; q++) { F.firca(h, q === 0); __adim(2); }
  const dokulen = __say(15, 30, 50, 30, 50, 15, 40);
  let gevsekIlk = 0;
  for (let y = 15; y < 40; y++) for (let z = 30; z <= 50; z++) for (let x = 30; x <= 50; x++) if (__g(x, y, z) === 15 && __d(x, y, z) >= 8) gevsekIlk++;
  __adim(500);
  let gevsek = 0, asili = 0, n = 0;
  for (let y = 15; y < 40; y++) for (let z = 30; z <= 50; z++) for (let x = 30; x <= 50; x++) if (__g(x, y, z) === 15) { n++; if (__d(x, y, z) >= 8) gevsek++; const a = __g(x, y - 1, z); if (a === 0 || a === 3) asili++; }
  // Yerleşen yığının kenarını kaz: artık kaymaz
  const tepe = []; for (let y = 39; y >= 15 && !tepe.length; y--) for (let z = 30; z <= 50; z++) for (let x = 30; x <= 50; x++) if (__g(x, y, z) === 15) tepe.push([x, y, z]);
  const sayOnce = __say(15, 30, 50, 30, 50, 15, 40);
  __koy(40, 15, 40, 0); __adim(300);
  F.aracSec(0);
  return { dokulen, gevsekIlk, gevsek, asili, n, sayOnce, saySonra: __say(15, 30, 50, 30, 50, 15, 40) + 1, yuk: tepe.length ? tepe[0][1] : 0 };
});
bak('dökülen toprak düşer, yığılır; dökülürken gevşektir', r.dokulen > 20 && r.gevsekIlk > 0 && r.n === r.dokulen, JSON.stringify(r));
bak('yığın yerleşince gevşek toprak kalmaz, hiçbiri havada asılı değildir', r.gevsek === 0 && r.asili === 0 && r.yuk >= 16, JSON.stringify(r));
bak('yerleşen yığının altından bir küp alınınca gerisi kıpırdamaz', r.sayOnce === r.saySonra, r.sayOnce + ' → ' + r.saySonra);
r = await F(() => {
  // Su toprağı sürüklemez: basamaktan aşağı uzun süre su akıtılır
  for (let x = 12; x <= 16; x++) __koy(x, 14, 44, 0);                      // bir küp alçak yatak (toprağın içinde)
  for (const y of [13, 14]) __koy(17, y, 44, 0);                            // ucunda çukur
  const once = __say(15, 10, 20, 42, 46, 12, 14);
  for (let q = 0; q < 240; q++) { if ((q & 3) === 0) __koy(12, 15, 44, 3, 0); __adim(3); }
  return { once, sonra: __say(15, 10, 20, 42, 46, 12, 14), su: __say(3, 10, 20, 42, 46, 12, 16) };
});
bak('akan su toprağı sürüklemez (yatak oyulmaz)', r.once === r.sonra && r.su > 0, JSON.stringify(r));

/* ================= 2. Çiçek bütün olarak gider ================= */
console.log('Çiçek');
await kur();
r = await F(() => {
  const F = __fanus, out = {};
  // a) bitkiTopla: hangi parçasından tutulursa tutulsun bütün bitki
  const L = __cicek(20, 20, 3);
  out.n = L.length;
  out.saptan = F.bitkiTopla(L[1]).length; out.yapraktan = F.bitkiTopla(L[3]).length; out.tactan = F.bitkiTopla(L[6]).length; out.ortadan = F.bitkiTopla(L[4]).length;
  // yan yana ikinci çiçek karışmaz
  const L2 = __cicek(24, 20, 2);
  out.komsu = F.bitkiTopla(L2[0]).length === L2.length && F.bitkiTopla(L[0]).length === L.length;
  // b) dayanak: sapın ortası koparılınca üstü birkaç adımda yok olur, altı kalır
  __koy(20, 16, 20, 0);
  __adim(200);
  out.ustKalan = L.filter(i => F.g[i] !== 0 && ((i / (F.NX * F.NZ)) | 0) > 16).length; out.kok = __g(20, 15, 20); out.yaprak = __g(21, 16, 20);
  out.komsuSaglam = __kalan(L2) === L2.length;
  // c) altındaki toprak gidince bitki de gider
  __koy(24, 14, 20, 0); __adim(260);
  out.topraksiz = __kalan(L2);
  // d) kar çiçeği ezmez
  const L3 = __cicek(30, 20, 2);
  for (let q = 0; q < 6; q++) { __koy(30, 22, 20, 28, 0); __koy(31, 22, 20, 28, 0); __adim(12); }
  __adim(60);
  out.karda = __kalan(L3) === L3.length;
  // e) kürek bir ucuna değince bütünü kalkar
  const L4 = __cicek(36, 20, 4);
  F.aracSec(F.A.kurek);
  F.sec({}); document.getElementById('boy').value = 1; document.getElementById('boy').dispatchEvent(new Event('input'));
  F.firca(F.hedefYap(__i(36, 19, 20), __i(36, 20, 20), false), true);
  out.kurek = __kalan(L4); out.kurekZemin = __g(36, 14, 20);
  F.aracSec(0);
  return out;
});
bak('bitkinin bütünü bulunur: saptan, yapraktan, taç yaprağından, ortadan', r.saptan === r.n && r.yapraktan === r.n && r.tactan === r.n && r.ortadan === r.n && r.n === 9, JSON.stringify(r));
bak('yan yana duran iki çiçek birbirine karışmaz', r.komsu);
bak('sapı kopan bitkinin üstü havada kalmaz (kökü yerinde durur)', r.ustKalan === 0 && r.kok === BITKI && r.yaprak === HAVA && r.komsuSaglam, JSON.stringify(r));
bak('altındaki toprak gidince bitki de gider', r.topraksiz === 0, 'kalan ' + r.topraksiz);
bak('kar çiçeği ezmez', r.karda);
bak('kürek çiçeğin bir yerine değince bütünü kalkar', r.kurek === 0 && r.kurekZemin === TOPRAK, 'kalan ' + r.kurek);

/* ================= 3. Ekin: sulama ================= */
console.log('Ekin');
await kur();
r = await F(() => {
  const F = __fanus, out = {};
  // 40 sulanmış, 40 sulanmamış ekin; 420 adım sonra kaçı aşama atladı?
  for (let n = 0; n < 40; n++) { F.ekinEk(__i(12 + n, 15, 20), 0); F.ekinEk(__i(12 + n, 15, 30), 0); }
  let sulanan = 0;
  for (let n = 0; n < 40; n += 3) sulanan += F.ekinSula(__i(12 + n + 1, 15, 20));
  out.sulanan = sulanan; out.bayrak = (__d(13, 15, 20) & 16) !== 0 && (__d(13, 15, 30) & 16) === 0;
  __adim(420);
  let a = 0, c = 0;
  for (let n = 0; n < 40; n++) { if ((__d(12 + n, 15, 20) & 3) > 0) a++; if ((__d(12 + n, 15, 30) & 3) > 0) c++; }
  out.sulu = a; out.kuru = c;
  // aşama atlayan ekinin bayrağı düşer
  let bayrakli = 0; for (let n = 0; n < 40; n++) if ((__d(12 + n, 15, 20) & 3) > 0 && (__d(12 + n, 15, 20) & 16)) bayrakli++;
  out.bayrakli = bayrakli;
  // üstüne düşen su damlası da sular, su küpü kalmaz (ekin iki küp yüksek bir çitin içinde: damla yana kaçamaz)
  F.ekinEk(__i(20, 15, 40), 1);
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const y of [15, 16, 17]) __koy(20 + dx, y, 40 + dz, 4, 0);
  __koy(20, 18, 40, 3, 0); __adim(10);
  out.damla = (__d(20, 15, 40) & 16) !== 0 && __g(20, 16, 40) === 0 && __g(20, 17, 40) === 0 && __g(20, 18, 40) === 0 && ((__d(20, 15, 40) >> 2) & 3) === 1;
  // olgun ekin sulanmaz
  F.d[__i(22, 15, 40) ] = 0; F.ekinEk(__i(22, 15, 40), 2); F.d[__i(22, 15, 40)] |= 3;
  out.olgun = F.ekinSula(__i(22, 15, 40)) === 0;
  return out;
});
bak('sulama ekini ve bitişiğindekileri işaretler', r.sulanan === 40 && r.bayrak, JSON.stringify(r));
bak('sulanan ekin belirgin biçimde çabuk büyür', r.sulu >= r.kuru + 10 && r.sulu >= 22, 'sulanan ' + r.sulu + '/40, sulanmayan ' + r.kuru + '/40');
bak('aşama atlayan ekin yeniden sulanmayı bekler; damla da sular; olgun ekin sulanmaz', r.bayrakli === 0 && r.damla && r.olgun, JSON.stringify(r));

/* ================= 4. Merdiven: yükseklik, köylünün yolu ================= */
console.log('Merdiven');
r = await F(() => {
  const F = __fanus, out = {};
  const m = F.merdivenYuk;
  // yön 0: −z'ye iner (alçak yarı küçük z); 1: +z; 2: −x; 3: +x
  out.yuk = m(0, .5, .2) === .5 && m(0, .5, .8) === 1 && m(1, .5, .2) === 1 && m(1, .5, .8) === .5 && m(2, .2, .5) === .5 && m(2, .8, .5) === 1 && m(3, .2, .5) === 1 && m(3, .8, .5) === .5 && m(4 + 2, .2, .5) === .5;
  // Üç küp yüksek sahanlık (x 44..46), önünde +x'e çıkan (−x'e inen) üç basamaklı merdiven
  for (let y = 15; y <= 17; y++) for (let z = 43; z <= 45; z++) for (let x = 44; x <= 46; x++) __koy(x, y, z, 20, 0);
  return out;
});
bak('merdivenin basamak yüksekliği dört yönde doğru', r.yuk);
r = await F(() => {
  const F = __fanus, out = {};
  // Köylünün yürüyerek varabildiği yerler (odaTara): açık arazide sınırı aşar (null). Üç küp yüksek sahanlıktan inilemez: dokuz küplük kapalı bir alandır.
  const ust0 = F.odaTara(__i(45, 18, 44));
  out.once = F.odaTara(__i(38, 15, 44)) === null;
  out.ustKapali = Array.isArray(ust0) && ust0.length === 9;
  __koy(41, 15, 44, 30, 2); __koy(42, 15, 44, 20, 0); __koy(42, 16, 44, 30, 2); __koy(43, 15, 44, 20, 0); __koy(43, 16, 44, 20, 0); __koy(43, 17, 44, 30, 2);
  const ust1 = F.odaTara(__i(45, 18, 44));
  out.ustAcik = ust1 === null;                         // merdivenle aşağıya, açık araziye inilir
  return out;
});
bak('köylüler merdivenden çıkıp iner (merdivensiz sahanlık kapalı, merdivenle açık)', r.once && r.ustKapali && r.ustAcik, JSON.stringify(r));

/* ================= 5. Kilitli kapı: kapalı ev, köylü, eşya ================= */
console.log('Kilitli kapı');
await kur();
r = await F(() => {
  const F = __fanus, out = {};
  // 5×5 oda (x 20..24, z 20..24), duvar üç küp; kapı (22, 15..16, 20), ön yüzü −z
  const duvar = (t) => { for (let y = 15; y <= 17; y++) for (let z = 20; z <= 24; z++) for (let x = 20; x <= 24; x++) if (x === 20 || x === 24 || z === 20 || z === 24) __koy(x, y, z, t, 0); };
  duvar(21);
  __koy(22, 15, 20, 31, 0); __koy(22, 16, 20, 31, 0);
  out.alt = F.kapiAlt(__i(22, 15, 20)) && !F.kapiAlt(__i(22, 16, 20)) && F.kapiEsi(__i(22, 15, 20)) === __i(22, 16, 20) && F.kapiEsi(__i(22, 16, 20)) === __i(22, 15, 20);
  const icerde = __koylu(22, 22, 0), disarda = __koylu(22, 16, 1);
  const koyun = F.yuruyenBirak(1, 21, 22, 15, 0);
  F.nesneKoy(F.ESYA_NO.sandalye, 23, 15, 23, 0, 0); F.nesneKoy(F.ESYA_NO.sandalye, 30, 15, 16, 0, 0);
  const b1 = F.kapilarBak(true);
  out.b1 = b1; out.icYer = [icerde.x, icerde.z]; out.koyunYer = [koyun.x, koyun.z];
  const k = F.koy();
  out.ozelEsya = k.nesneler.map(o => !!o.ozel);
  out.ara = (() => { const a = F.esyaAra(disarda, 'otur', 60, 0); return a ? [a.o.x, a.o.z] : null; })();
  // duvarda bir delik: ev artık kapalı değil
  __koy(24, 15, 22, 0); __koy(24, 16, 22, 0);
  const b2 = F.kapilarBak(true);
  out.b2 = b2; out.ozelEsya2 = k.nesneler.map(o => !!o.ozel);
  // delik kapanınca yine kapalı
  __koy(24, 15, 22, 21); __koy(24, 16, 22, 21);
  out.b3 = F.kapilarBak(true);
  // kapı sökülünce iki yarısı da gider (kürek)
  window.__icerde = icerde; window.__disarda = disarda;
  return out;
});
bak('kapının alt ve üst yarısı birbirini bilir', r.alt);
bak('kapalı ev bulunur: içerideki köylü kapının önüne çıkarılır, koyun kalır', r.b1.kapi === 1 && r.b1.kapali === 1 && r.b1.ozel === 8 && r.b1.atilan === 1 && r.icYer[0] === 22 && r.icYer[1] === 19 && r.koyunYer[1] === 22, JSON.stringify(r));
bak('kapalı evdeki eşya özeldir: köylü dışarıdaki sandalyeyi seçer', r.ozelEsya[0] === true && r.ozelEsya[1] === false && r.ara && r.ara[0] === 30, JSON.stringify(r.ozelEsya) + ' ' + JSON.stringify(r.ara));
bak('duvarda delik açılınca ev kapalı sayılmaz, eşya özel olmaz; kapanınca yine kapalı', r.b2.kapali === 0 && r.b2.ozel === 0 && r.ozelEsya2[0] === false && r.b3.kapali === 1, JSON.stringify(r.b2) + JSON.stringify(r.b3));

/* ================= 6. Oyna: oyuncunun kendi karakteri ================= */
console.log('Oyna');
await kur();
await F(() => { window.__a = __koylu(28, 36, 0); window.__b = __koylu(36, 36, 1); });
await s.waitForTimeout(700);
bak('Oyna düğmesi üst çubukta görünür', await F(() => { const e = document.getElementById('oynaBtn'), k = e.getBoundingClientRect(); return getComputedStyle(e).display !== 'none' && k.width > 30 && k.top < 60 && /Oyna/.test(e.textContent); }));
await s.click('#oynaBtn'); await s.waitForTimeout(500);
r = await F(() => { const F = __fanus, k = F.kontrol(), ben = F.benBul(); return { kontrol: !!k, ben: !!ben && k && k.c === ben, ad: document.getElementById('yonetAd').textContent, sayac: document.getElementById('sayac').getAttribute('aria-label'), dugme: getComputedStyle(document.getElementById('oynaBtn')).display, yer: ben ? [ben.x, ben.y, ben.z] : null, yas: ben && ben.yas, tost: document.getElementById('bildiri').textContent, koylu: F.say().koylu }; });
bak('Oyna: yeni bir karakter belirir ve ona geçilir; adı "Sen"', r.kontrol && r.ben && r.ad === 'Sen' && r.yer && r.yer[1] === 15, JSON.stringify(r));
bak('karakter köylü sayılmaz (sayaçta iki köylü); yönetirken Oyna düğmesi görünmez', /^2 köylü/.test(r.sayac) && r.koylu === 3 && r.dugme === 'none', r.sayac);
{
  // 1.0: köpek ilk gelince önce keşif bildirimi çıkar, karşılama altı saniye sonra gelir
  let t = r.tost;
  for (let q = 0; q < 40 && !/senin karakterin/.test(t); q++) { await s.waitForTimeout(250); t = await F(() => document.getElementById('bildiri').textContent); }
  bak('ilk seferde karşılama yazısı çıkar', /senin karakterin/.test(t), t);
}
await s.keyboard.press('x'); await s.waitForTimeout(300);
r = await F(() => { const F = __fanus, ben = F.benBul(); window.__ben = ben; return { kontrol: !!F.kontrol(), var_: F.koy().yuruyenler.includes(ben), dugme: getComputedStyle(document.getElementById('oynaBtn')).display }; });
bak('X ile çıkınca karakter yerinde kalır, Oyna düğmesi geri gelir', !r.kontrol && r.var_ && r.dugme !== 'none', JSON.stringify(r));
await s.keyboard.press('j'); await s.waitForTimeout(400);
r = await F(() => { const F = __fanus, k = F.kontrol(); return { ayni: !!k && k.c === __ben, benSay: F.koy().yuruyenler.filter(c => c.ben).length }; });
bak('J aynı karaktere geri geçirir (ikincisi oluşmaz)', r.ayni && r.benSay === 1, JSON.stringify(r));
await s.keyboard.press('x'); await s.waitForTimeout(300);
r = await F(() => {
  const F = __fanus, ben = __ben, out = {}, yer0 = [ben.x, ben.y, ben.z], yas0 = ben.yas;
  for (let q = 0; q < 900; q++) F.canlilar();
  for (let q = 0; q < 40; q++) F.yasamAdim();
  out.bekler = ben.x === yer0[0] && ben.y === yer0[1] && ben.z === yer0[2]; out.yas = ben.yas === yas0; out.ev = ben.ev; out.es = ben.es;
  // kürek silmez
  F.aracSec(F.A.kurek); document.getElementById('boy').value = 2; document.getElementById('boy').dispatchEvent(new Event('input'));
  F.firca(F.hedefYap(__i(ben.x, ben.y, ben.z), __i(ben.x, ben.y + 1, ben.z), false), true);
  out.kurek = F.koy().yuruyenler.includes(ben);
  for (let y = 12; y <= 16; y++) for (let z = ben.z - 3; z <= ben.z + 3; z++) for (let x = ben.x - 3; x <= ben.x + 3; x++) if (y <= 14) __koy(x, y, z, y < 14 ? 4 : 15, 0); else __koy(x, y, z, 0);
  F.aracSec(0);
  for (let q = 0; q < 60; q++) F.canlilar();
  // lav: yanmaz, güvenli bir yere konur
  const once = [ben.x, ben.y, ben.z];
  __koy(ben.x, ben.y, ben.z, 5, 0);
  for (let q = 0; q < 3; q++) F.canlilar();
  out.lav = F.koy().yuruyenler.includes(ben) && (ben.x !== once[0] || ben.z !== once[2]) && F.g[__i(ben.x, ben.y, ben.z)] === 0;
  out.tost = document.getElementById('bildiri').textContent;
  __koy(once[0], once[1], once[2], 0);
  // köylü lavda yanar (eskisi gibi)
  const k2 = __koylu(44, 44, 2); __koy(k2.x, k2.y, k2.z, 5, 0); for (let q = 0; q < 3; q++) F.canlilar();
  out.koyluYanar = !F.koy().yuruyenler.includes(k2);
  __koy(44, 15, 44, 0); for (let y = 15; y < 20; y++) for (let z = 42; z <= 46; z++) for (let x = 42; x <= 46; x++) if (F.g[__i(x, y, z)] === 5 || F.g[__i(x, y, z)] === 12 || F.g[__i(x, y, z)] === 14) __koy(x, y, z, 0);
  return out;
});
bak('yönetilmezken bıraktığın yerde bekler, yaşlanmaz, ev ve eş edinmez', r.bekler && r.yas && r.ev === 0 && r.es === 0, JSON.stringify(r));
bak('kürek karakteri silmez', r.kurek);
bak('lava düşünce yanmaz, güvenli bir yere konur (köylü yanar)', r.lav && /Yandın/.test(r.tost) && r.koyluYanar, JSON.stringify(r));
// El aracı: karakter tutulup taşınır ama silinmez
await F(() => { __fanus.aracSec(__fanus.A.el); __fanus.kam(.62, .9, 2.2, 0, 0); });
await s.waitForTimeout(400); await kareBekle();
p = await F(() => { __fanus.ciz(); return __fanus.ekran(__ben.fx, __ben.fy + 1, __ben.fz); });
await s.mouse.click(p[0], p[1]); await s.waitForTimeout(300);
const tuttu = await F(() => { const e = __fanus.eldeki(); return !!e && e.tip === 'canli' && e.c === __ben; });
await s.keyboard.press('Delete'); await s.waitForTimeout(200);
r = await F(() => { const e = __fanus.eldeki(); return { elde: !!e && e.c === __ben, tost: document.getElementById('bildiri').textContent, ad: document.getElementById('secili').textContent }; });
await F(() => { __fanus.elGeriKoy(); __fanus.aracSec(0); __fanus.kam(.62, .5, 1, 0, 0); });
bak('El aracı karakteri tutar; Delete onu silmez, geri konur', tuttu && r.elde && /silinmez/.test(r.tost) && /Karakterin/.test(r.ad) && await F(() => __fanus.koy().yuruyenler.includes(__ben) && !__fanus.eldeki()), JSON.stringify(r));

// Köylü, bekleyen karakterin yanına gelip konuşur; sohbet bitince karakter yine bekler
r = await F(() => {
  const F = __fanus, ben = __ben, k = __a, out = {};
  for (let i = 0; i < F.g.length; i++) if (F.g[i] === 12 || F.g[i] === 19) { F.g[i] = 0; F.d[i] = 0; }      // 1.4: önceki denetimin lavından yayılan yangın köylüyü söndürmeye çağırmasın
  F.adim(1); k.itfaiye = null; k.kova = 0;
  for (let y = 12; y <= 17; y++) for (let x = ben.x - 1; x <= ben.x + 2; x++) __koy(x, y, ben.z, y < 14 ? 4 : y === 14 ? 15 : 0, 0);
  ben.y = 15; ben.fy = 15; ben.durum = 1; ben.poz = null;
  k.x = ben.x + 1; k.z = ben.z; k.y = 15; k.fx = k.x + .5; k.fz = k.z + .5; k.fy = 15; k.yol = []; k.hed = { tip: 'konus', o: ben }; k.durum = 0; k.bekle = 0; k.poz = null;
  k.urk = 20;      // imleç yakındaysa köylü önce ona el sallayıp beklerdi (ayrı bir davranış): bu denetimde araya girmesin
  for (let q = 0; q < 3; q++) F.canlilar();
  out.konusur = ben.durum === 6 && k.durum === 6;
  // Sohbet bitince karakter yine bekler (sonra başka bir köylü yeniden konuşmaya gelebilir: bitişin bir kez görülmesi yeter)
  out.biter = false;
  for (let q = 0; q < 700 && !out.biter; q++) { F.canlilar(); if (ben.durum === 1) out.biter = true; }
  return out;
});
bak('köylü bekleyen karakterin yanına gelip konuşur; sohbet bitince karakter yine bekler', r.konusur && r.biter, JSON.stringify(r));

/* ================= 7. Oynarken: kopyalama, merdiven, kapı, tarla, eşya ================= */
console.log('Kopyalama');
await kur();
await F(() => {
  const F = __fanus;
  // Kopyalanacak şeyler: x = 23'te yan yana küpler
  __koy(23, 15, 28, 21, 2);       // gri tuğla (çeşit 2)
  __koy(23, 15, 30, 30, 4 | 2);   // taş merdiven
  for (const [x, z] of [[22, 32], [25, 32], [23, 31], [24, 31], [23, 33], [24, 33]]) __koy(x, 15, z, 4, 0); __koy(23, 15, 32, 3, 0); __koy(24, 15, 32, 3, 0);      // taş havuzda iki küp su (tek damla buharlaşırdı)
  F.ekinEk(__i(23, 15, 35), 2);
  F.nesneKoy(F.ESYA_NO.sandalye, 23, 15, 38, 0, 0);
  __koy(23, 15, 26, 16, 0);       // kütük
});
await s.click('#oynaBtn'); await s.waitForTimeout(500);
// Çanta: dört başlık (malzemeler, doğa, tohumlar, eşyalar); pencerenin beşte üçünü geçmez, gerisi kaydırılır
await s.keyboard.press('r'); await s.waitForTimeout(300);
await s.waitForFunction(() => document.getElementById('elCanta').getAnimations().every(a => a.playState === 'finished'), null, { timeout: 8000 }).catch(() => {});
r = await F(() => { const F = __fanus, a = document.getElementById('elCanta'), k = a.getBoundingClientRect(); return { acik: !a.hidden, oge: a.querySelectorAll('.canta-oge').length, beklenen: F.BLOK.length + 7 + F.ARACLAR.length + 4 + F.ESYA_T.filter(T => !T.gizli && !T.yapiya && !F.pazarKilitli(T.k)).length, grup: [...a.querySelectorAll('.canta-grup')].map(e => e.textContent).join(), yuk: Math.round(k.height), pencere: innerHeight, kayar: a.scrollHeight > a.clientHeight + 4, kapi: !!a.querySelector('[data-id="b' + F.BLOK.findIndex(B => B.ad === 'Kilitli kapı') + '"]'), tohum: !!a.querySelector('[data-id="t3"]'), yatak: !!a.querySelector('[data-id="m:yatak"]') }; });
bak('çantada malzemeler, doğa, araçlar (0.9), tohumlar ve eşyalar var; kilitli kapı, tohum ve yatak içinde', r.acik && r.oge === r.beklenen && r.grup === 'Yapı malzemeleri,Doğa,Araçlar,Tohumlar,Eşyalar' && r.kapi && r.tohum && r.yatak, JSON.stringify(r));
bak('çanta pencerenin beşte üçünü geçmez, gerisi kaydırılır', r.yuk <= r.pencere * .62 + 2 && r.yuk > 300 && r.kayar, r.yuk + ' / ' + r.pencere);
await s.click('#elCanta .canta-oge[data-id="t3"]'); await s.waitForTimeout(150);
e = await el();
bak('çantadan tohum seçilir (ayçiçeği tohumu), adı ipucunda yazar', e.gozler[e.secili] === 't3' && e.istem === 'Ayçiçeği tohumu', e.gozler[e.secili] + ' ' + e.istem);
await s.keyboard.press('r'); await s.waitForTimeout(200);
await F(() => __fanus.gozlerAyarla(null));
const sec = id => F(id => __fanus.cantaKoy(id), id);
const blokId = ad => F(ad => 'b' + __fanus.BLOK.findIndex(B => B.ad === ad), ad);
await s.keyboard.press('1'); await s.waitForTimeout(100);
await dur(20.5, 28.5, 0, -.25, true);
await tikla(23.02, 15.5, 28.5, 'orta');
e = await el();
bak('orta tık: bakılan küpün malzemesi seçili göze gelir (gri tuğla)', e.gozler[e.secili] === await blokId('Gri tuğla') && e.secili === 0, e.gozler[e.secili]);
bak('kopyalanan malzemenin adı ipucunda yazar', e.istem === 'Gri tuğla', e.istem);
await dur(20.5, 30.5, 0, -.25, true);
await s.keyboard.press('2'); await s.waitForTimeout(100);
p = await ekranP(23.02, 15.3, 30.5);
await s.mouse.move(p[0], p[1]); await s.waitForTimeout(300);
await s.keyboard.press('c'); await s.waitForTimeout(200);
e = await el();
bak('C tuşu imlecin gösterdiği küpü kopyalar (taş merdiven)', e.gozler[e.secili] === await blokId('Taş merdiven') && e.secili === 1, e.gozler[e.secili]);
await dur(20.5, 32.5, 0, -.45, true);
await s.keyboard.press('3'); await s.waitForTimeout(100);
await tikla(23.5, 16.0, 32.5, 'orta');
e = await el();
bak('su kopyalanır (çubukta zaten varsa o göz seçilir)', e.gozler[e.secili] === 'su' && e.secili === 9, e.gozler[e.secili] + ' göz ' + e.secili);
await dur(20.5, 35.5, 0, -.45, true);
await s.keyboard.press('3'); await s.waitForTimeout(100);
await tikla(23.5, 15.15, 35.5, 'orta');
e = await el();
bak('ekin kopyalanınca tohumu gelir (balkabağı)', e.gozler[e.secili] === 't2' && e.istem === 'Balkabağı tohumu', e.gozler[e.secili] + ' ' + e.istem);
await dur(20.5, 38.5, 0, -.3, true);
await s.keyboard.press('4'); await s.waitForTimeout(100);
await s.keyboard.down('Shift'); await tikla(23.3, 15.45, 38.5, 'orta'); await s.keyboard.up('Shift');      // 1.3: eşyada orta tık taşır; Shift ile kopyalar
e = await el();
bak('Shift ile orta tık eşyayı kopyalar (sandalye yerinde kalır)', e.gozler[e.secili] === 'm:sandalye' && e.istem === 'Sandalye' && await F(() => __fanus.koy().nesneler.some(o => __fanus.ESYA_T[o.k].k === 'sandalye') && !__fanus.kontrol().tasi), e.gozler[e.secili] + ' ' + e.istem);
await dur(20.5, 26.5, 0, -.25, true);
await s.keyboard.press('5'); await s.waitForTimeout(100);
// sürükleme kopyalama sayılmaz
p = await ekranP(23.02, 15.5, 26.5);
await s.mouse.move(p[0], p[1]); await s.mouse.down({ button: 'middle' }); await s.mouse.move(p[0] + 40, p[1], { steps: 4 }); await s.mouse.up({ button: 'middle' }); await s.waitForTimeout(200);
e = await el();
const suruk = e.gozler[e.secili];
await dur(20.5, 26.5, 0, -.25, true);
await tikla(23.02, 15.5, 26.5, 'orta');
e = await el();
bak('orta tuşla sürüklemek kopyalamaz; tıklamak kopyalar (kütük)', suruk !== await blokId('Kütük') && e.gozler[e.secili] === await blokId('Kütük'), suruk + ' → ' + e.gozler[e.secili]);
bak('gözler tercihlere yazılır', await F(() => { const t = JSON.parse(localStorage.getItem('fanus3b.tercih')); return Array.isArray(t.goz) && t.goz.includes('m:sandalye') && t.goz.includes('t2'); }));
await F(() => __fanus.gozlerAyarla(null));

console.log('Merdiven (oynarken)');
await F(() => { for (let z = 24; z <= 40; z++) for (let x = 22; x <= 25; x++) for (let y = 15; y <= 17; y++) __koy(x, y, z, 0); for (const o of __fanus.koy().nesneler.slice()) __fanus.nesneKaldir(o); __koy(23, 14, 35, 15, 0); });
await sec(await blokId('Tahta merdiven'));
await dur(21.5, 30.5, 0, -.5, true);
let g0 = await gecmis();
await tikla(24.5, 15.0, 30.5, 'right');
bak('merdiven sağ tıkla konur, sana doğru iner', await g(24, 15, 30) === MERDIVEN && (await dd(24, 15, 30) & 3) === 2 && await gecmis() === g0 + 1, 'küp ' + await g(24, 15, 30) + ' veri ' + await dd(24, 15, 30));
p = await ekranP(24.3, 15.52, 30.5);
await s.mouse.move(p[0], p[1]); await s.waitForTimeout(300);
await s.keyboard.press('Shift+T'); await s.waitForTimeout(150);      // 0.9: elde merdiven varken T konacak olanı çevirir; Shift+T baktığını
const don1 = await dd(24, 15, 30) & 3;
for (let q = 0; q < 3; q++) { await s.keyboard.press('Shift+T'); await s.waitForTimeout(120); }
bak('Shift+T baktığın merdiveni çeyrek tur çevirir; dört kez basınca eski yönüne döner', don1 === 0 && (await dd(24, 15, 30) & 3) === 2, 'ilk ' + don1);
// İki basamaklı merdiven ve sahanlık
await F(() => { __koy(25, 15, 30, 20, 0); __koy(25, 16, 30, 30, 2); for (let x = 26; x <= 29; x++) for (const y of [15, 16]) __koy(x, y, 30, 20, 0); });
await dur(22.5, 30.5, 0, -.2, false);
let ys = await F(() => __yuru(['w'], 70));
const ugrak = v => ys.some(y => Math.abs(y - v) < .011);
r = await F(() => { const k = __fanus.kontrol(); return { x: +k.px.toFixed(2), y: k.py, yerde: k.yerde, cy: k.c.y }; });
bak('merdivenden yarım basamak yarım basamak çıkılır (15 → 15,5 → 16 → 16,5 → 17)', ugrak(15.5) && ugrak(16) && ugrak(16.5) && r.y === 17 && r.x > 27 && ys.every((y, n) => n === 0 || y >= ys[n - 1] - .03), JSON.stringify(r) + ' ' + [...new Set(ys.map(y => Math.round(y * 2) / 2))].join(' '));
await F(() => { __fanus.kontrol().bakY = Math.PI; });
ys = await F(() => __yuru(['w'], 75));
r = await F(() => { const k = __fanus.kontrol(); return { x: +k.px.toFixed(2), y: k.py }; });
bak('merdivenden yumuşak bir inişle inilir (bir anda düşülmez), yere varılır', r.y === 15 && r.x < 23.6 && ys.every((y, n) => n === 0 || y <= ys[n - 1] + .001) && new Set(ys).size >= 12 && Math.max(...ys.map((y, n) => n ? ys[n - 1] - y : 0)) < .26, JSON.stringify(r) + ' ' + new Set(ys).size + ' ara yükseklik');
// Basamağın üstünde durunca yükseklik yarım küptür; köylü de merdivenin üstünde basamağa basar
await dur(24.2, 30.5, 0, -.2, false, 15.5);
r = await F(() => { const F = __fanus, k = F.kontrol(); for (let q = 0; q < 30; q++) { F.canlilar(); F.yonetAdim(); } const c = __koylu(24, 30, 0); c.x = 25; c.y = 17; c.z = 30; c.fy = 17; c.durum = 1; c.sure = 9999; for (let q = 0; q < 60; q++) F.canlilar(); const fy = c.fy; F.koy().yuruyenler.splice(F.koy().yuruyenler.indexOf(c), 1); return { py: k.py, yerde: k.yerde, fy: +fy.toFixed(2) }; });
bak('alt basamakta durulur (yükseklik 15,5); köylü merdivenin üstünde basamağa basar', r.py === 15.5 && r.yerde && Math.abs(r.fy - 16.75) < .03, JSON.stringify(r));

console.log('Kilitli kapı (oynarken)');
await F(() => {
  for (let z = 24; z <= 40; z++) for (let x = 22; x <= 36; x++) for (let y = 15; y <= 18; y++) __koy(x, y, z, 0);
  // Oda: x 30..34, z 30..34; kapı boşluğu (32, 15..16, 30)
  for (let y = 15; y <= 17; y++) for (let z = 30; z <= 34; z++) for (let x = 30; x <= 34; x++) if ((x === 30 || x === 34 || z === 30 || z === 34) && !(x === 32 && z === 30 && y < 17)) __koy(x, y, z, 21, 0);
  window.__koyluIc = __koylu(32, 32, 3);
  // 1.5: köylü kapı konana dek odanın ortasında dursun (gezerken kapı boşluğuna, z = 30'a varabiliyordu: ne içeride ne dışarıda)
  __koyluIc.durum = 1; __koyluIc.sure = 3600; __koyluIc.yol = null; __koyluIc.hed = null;
});
await sec(await blokId('Kilitli kapı'));
await dur(32.5, 27.5, Math.PI / 2, -.46, true);
g0 = await gecmis();
await tikla(32.5, 15.0, 30.5, 'right');
r = await F(() => ({ alt: __g(32, 15, 30), ust: __g(32, 16, 30), yon: __d(32, 15, 30) & 3, acik: __d(32, 15, 30) & 48, tost: document.getElementById('bildiri').textContent, ic: [__koyluIc.x, __koyluIc.z], kapi: __fanus.kapi().durum }));
bak('kilitli kapı iki küp yüksekliğinde, kapalı konur, yüzü sana bakar; tek işlemdir', r.alt === KAPI && r.ust === KAPI && r.yon === 0 && r.acik === 0 && await gecmis() === g0 + 1, JSON.stringify(r));
bak('kapı konunca nasıl açılacağı ve evin kapalı olduğu söylenir; içerideki köylü dışarı çıkarılır', /E ya da sağ tık/.test(r.tost) && /Evin kapalı/.test(r.tost) && r.ic[1] < 30 && r.kapi.length === 1 && r.kapi[0][1] === true, r.tost + ' ' + JSON.stringify(r.ic));
// Kapalı kapıdan sen de geçemezsin
ys = await F(() => { __fanus.kontrol().bakE = -.2; return __yuru(['w'], 60); });
r = await F(() => { const k = __fanus.kontrol(); return { z: +k.pz.toFixed(2), y: k.py }; });
bak('kapalı kapıdan karakterin de geçemez, üstünden aşamaz', r.z < 29.8 && r.y === 15, JSON.stringify(r));
// E: yanı başındaki kapıyı açar; kanat senden öteye (içeri) açılır
await dur(32.5, 29.2, Math.PI / 2, -.2, false);
await s.mouse.move(3, 3); await s.waitForTimeout(150);
r = await F(() => { const k = __fanus.kontrol(); k.imlec = null; k.hedef = null; const e = __fanus.yonetIsNe(); __fanus.yonetIstemYaz(); return { ne: e && e.ne, ad: e && e.ad, istem: document.getElementById('yonetIstem').textContent }; });
bak('kapının önünde E ipucu: Kapıyı aç', r.ne === 'kapi' && r.ad === 'Kapıyı aç' && /Kapıyı aç/.test(r.istem), JSON.stringify(r));
const gK = await gecmis();
await s.keyboard.press('e'); await s.waitForTimeout(250);
r = await F(() => ({ alt: __d(32, 15, 30) & 48, ust: __d(32, 16, 30) & 48, yon: __d(32, 15, 30) & 3, ipucu: __fanus.yonetIsNe() }));
bak('E kapıyı açar (iki yarısı birlikte, yönü bozulmadan), geçmişe yazılmaz; ipucu Kapıyı kapat olur', r.alt === 48 && r.ust === 48 && r.yon === 0 && r.ipucu && r.ipucu.ad === 'Kapıyı kapat' && await gecmis() === gK, JSON.stringify(r));
bak('kanat senden öteye açılır', await bekleKi(() => { const a = __fanus.kapi().aci; return a.length === 1 && a[0][1] > .9 && a[0][2] === -1; }, 8000), JSON.stringify(await F(() => __fanus.kapi().aci)));
ys = await F(() => __yuru(['w'], 60));
r = await F(() => { const k = __fanus.kontrol(); return { z: +k.pz.toFixed(2), y: k.py }; });
bak('açık kapıdan karakterin geçer', r.z > 31.2 && r.z < 34 && r.y === 15, JSON.stringify(r));
// Kapının arasındayken kapanmaz
await dur(32.5, 30.5, Math.PI / 2, -.2, false);
await F(() => { const k = __fanus.kontrol(); k.imlec = null; k.hedef = null; });
await s.keyboard.press('e'); await s.waitForTimeout(250);
r = await F(() => ({ d: __d(32, 15, 30) & 48, tost: document.getElementById('bildiri').textContent }));
bak('kapının arasındayken kapanmaz, söylenir', r.d === 48 && /arasındasın/.test(r.tost), JSON.stringify(r));
// İçeriden E ile kapanır; kapalıyken içeriden de çıkılamaz
await dur(32.5, 31.6, -Math.PI / 2, -.2, false);
await F(() => { const k = __fanus.kontrol(); k.imlec = null; k.hedef = null; });
await s.keyboard.press('e'); await s.waitForTimeout(250);
r = await F(() => ({ d: __d(32, 15, 30) & 48, du: __d(32, 16, 30) & 48 }));
bak('içeriden E ile kapanır', r.d === 32 && r.du === 32, JSON.stringify(r));
bak('kanat aynı yoldan kapanır', await bekleKi(() => { const a = __fanus.kapi().aci; return a.length === 1 && a[0][1] < .01 && a[0][2] === -1; }, 8000), JSON.stringify(await F(() => __fanus.kapi().aci)));
ys = await F(() => __yuru(['w'], 60));
r = await F(() => { const k = __fanus.kontrol(); return { z: +k.pz.toFixed(2) }; });
bak('kapalı kapıdan içeriden de çıkılamaz', r.z > 31.2, JSON.stringify(r));
// Sağ tık da açar ve kapatır; içeriden açınca kanat dışarı açılır. Kapıya bir şey konmaz.
await dur(32.5, 32.4, -Math.PI / 2, -.3, true);
await tikla(32.5, 15.6, 30.5, 'right');
r = await F(() => ({ d: __d(32, 15, 30) & 48, alt: __g(32, 15, 30), on: __g(32, 15, 31), ust: __g(32, 17, 30) }));
bak('sağ tık kapıyı açar (içeriden açınca kanat dışarı açılır); bir şey konmaz', r.d === 16 && r.alt === KAPI && r.on === HAVA && r.ust === TUGLA && await gecmis() === gK, JSON.stringify(r));
await tikla(32.5, 15.6, 30.5, 'right');
r = await F(() => ({ d: __d(32, 15, 30) & 48 }));
bak('sağ tık yeniden kapatır', r.d === 0, JSON.stringify(r));
// Açık kanat küpünün dışına taşar: kanada tıklamak arkadaki duvarı değil kapıyı seçer. Sol tık kapıyı kırar; geri alınca açık hâliyle gelir.
await tikla(32.5, 15.6, 30.5, 'right');
await bekleKi(() => __fanus.kapi().aci[0][1] > .98, 8000);
await dur(33.9, 27.4, 2.2, -.25, true);
const kanatP = await F(() => { const F = __fanus, [i, a, s_] = F.kapi().aci[0], K = F.kanatYeri(i, { a, s: s_ }); return [K.mx + K.lx * .72 + K.nx * .06, K.cy + .25, K.mz + K.lz * .72 + K.nz * .06]; });
r = await F(P => { const F = __fanus, k = F.kontrol(), e = F.ekranP(P[0], P[1], P[2]), h = e && F.yonetHedef({ clientX: e[0], clientY: e[1] }); return { e, h: h && [h.x, h.y, h.z], uzak: h && h.uzak, disari: P[2] < 30 }; }, kanatP);
bak('açık kanadın küpün dışında kalan yerine tıklayınca kapı seçilir', r.h && r.h[0] === 32 && r.h[2] === 30 && (r.h[1] === 15 || r.h[1] === 16) && !r.uzak && r.disari, JSON.stringify(r) + ' ' + JSON.stringify(kanatP));
await s.mouse.move(r.e[0], r.e[1]); await s.waitForTimeout(400);
r = await F(() => { const o = __fanus.onizle(); return o && { x: o.x, y: o.y, z: o.z, yuk: o.yuk, yuz: o.yuz }; });
bak('kapının çerçevesi iki yarısını birden sarar', r && r.x === 32 && r.y === 15 && r.z === 30 && r.yuk === 2 && r.yuz === null, JSON.stringify(r));
g0 = await gecmis();
await tikla(kanatP[0], kanatP[1], kanatP[2]);
r = await F(() => ({ alt: __g(32, 15, 30), ust: __g(32, 16, 30), duvar: [__g(31, 15, 30), __g(31, 16, 30), __g(33, 16, 30)] }));
const kirildi = r.alt === HAVA && r.ust === HAVA && r.duvar.every(t => t === TUGLA) && await gecmis() === g0 + 1;
bak('kanada sol tık kapıyı kırar (iki yarısı birden), duvara dokunmaz', kirildi, JSON.stringify(r));
await s.keyboard.press('Control+z'); await s.waitForTimeout(250);
r = await F(() => ({ alt: __g(32, 15, 30), ust: __g(32, 16, 30), d: __d(32, 15, 30) & 48, du: __d(32, 16, 30) & 48 }));
bak('geri alınca iki yarısı da açık hâliyle gelir', r.alt === KAPI && r.ust === KAPI && r.d === 16 && r.du === 16, JSON.stringify(r));
// Kapalı kapının ortasına sol tık da kırar (dışarıdan)
await tikla(32.5, 15.6, 30.5, 'right');      // kapat
await dur(32.5, 27.5, Math.PI / 2, -.3, true);
g0 = await gecmis();
await tikla(32.5, 16.3, 30.45);
r = await F(() => ({ alt: __g(32, 15, 30), ust: __g(32, 16, 30) }));
const kirildi2 = r.alt === HAVA && r.ust === HAVA && await gecmis() === g0 + 1;
await s.keyboard.press('Control+z'); await s.waitForTimeout(250);
r = await F(() => ({ alt: __g(32, 15, 30), ust: __g(32, 16, 30), d: __d(32, 15, 30) & 48 }));
bak('kapalı kapı da sol tıkla kırılır; geri alınca kapalı gelir', kirildi2 && r.alt === KAPI && r.ust === KAPI && r.d === 0, JSON.stringify(r));
// Konan kapı açıldıktan sonra da geri alınabilir (köylü bu sırada uzakta: tarla ekip yeri doldurmasın)
await F(() => { const L = __fanus.koy().yuruyenler; L.splice(L.indexOf(__koyluIc), 1); for (let z = 28; z <= 33; z++) for (let y = 15; y <= 16; y++) __koy(36, y, z, 0); });
await dur(36.5, 27.5, Math.PI / 2, -.4, true);
g0 = await gecmis();
await tikla(36.5, 14.98, 30.5, 'right');      // zemine: kapı konur
const konan = await F(() => [__g(36, 15, 30), __g(36, 16, 30)]);
await tikla(36.5, 15.6, 30.5, 'right');      // kapıya: açılır
const acilan = await F(() => __d(36, 15, 30) & 16);
await s.keyboard.press('Control+z'); await s.waitForTimeout(250);
r = await F(() => ({ alt: __g(36, 15, 30), ust: __g(36, 16, 30) }));
bak('konup açılan kapı geri alınınca iki yarısıyla kalkar', konan[0] === KAPI && konan[1] === KAPI && acilan === 16 && r.alt === HAVA && r.ust === HAVA && await gecmis() === g0, JSON.stringify({ konan, acilan, r }));
await F(() => { __fanus.koy().yuruyenler.push(__koyluIc); });
// Kapalı kapının içinde kalmış gövde dışarı çıkabilir (örneğin kapı kurarken içinde bekliyordu)
await F(() => __fanus.kapiKur(__i(32, 15, 30), true, false));
await dur(32.5, 30.5, Math.PI / 2, -.2, false);
await F(() => __fanus.kapiKur(__i(32, 15, 30), false, false));
ys = await F(() => __yuru(['w'], 40));
r = await F(() => { const k = __fanus.kontrol(); return { z: +k.pz.toFixed(2), y: k.py }; });
bak('kapalı kapının içinde kalan karakter çıkabilir', r.z > 31.2 && r.y === 15, JSON.stringify(r));
// Kapı açıkken de köylü (yönetilse de) geçemez; köylü kapıyı açamaz
await F(() => __fanus.kapiKur(__i(32, 15, 30), true, false));
await s.keyboard.press('x'); await s.waitForTimeout(250);
await F(() => { __koyluIc.x = 32; __koyluIc.z = 27; __koyluIc.y = 15; __koyluIc.fx = 32.5; __koyluIc.fz = 27.5; __koyluIc.fy = 15; __koyluIc.fyon = Math.PI / 2; __fanus.yonetBasla({ tip: 'yuruyen', c: __koyluIc }); });
await dur(32.5, 27.5, Math.PI / 2, -.2, false);
ys = await F(() => __yuru(['w'], 60));
r = await F(() => { const k = __fanus.kontrol(); return { z: +k.pz.toFixed(2), ad: document.getElementById('yonetAd').textContent, ipucu: (k.imlec = null, k.hedef = null, __fanus.yonetIsNe()) }; });
bak('yönetilen köylü açık kapıdan da geçemez; E ona kapıyı göstermez', r.z < 29.8 && r.ad === 'Köylü' && !(r.ipucu && r.ipucu.ne === 'kapi'), JSON.stringify(r));
await dur(32.5, 28.0, Math.PI / 2, -.3, true);
await tikla(32.5, 15.6, 30.5, 'right');
r = await F(() => ({ d: __d(32, 15, 30) & 48, tost: document.getElementById('bildiri').textContent }));
bak('köylüyle sağ tık kapıyı açıp kapatmaz: kilitli olduğu söylenir', r.d === 16 && /kilitli/.test(r.tost), JSON.stringify(r));
await s.keyboard.press('x'); await s.waitForTimeout(250);
// Kendi kendine gezen köylü de giremez (kapı açıkken bile)
r = await F(() => { const F = __fanus; let girdi = false; for (let q = 0; q < 2400; q++) { F.canlilar(); if (__koyluIc.z > 30 && __koyluIc.z < 34 && __koyluIc.x > 30 && __koyluIc.x < 34) girdi = true; } return { girdi, yer: [__koyluIc.x, __koyluIc.z], acik: __d(32, 15, 30) & 16 }; });
bak('kendi başına gezen köylü kapı açıkken de 40 saniyede eve giremez', !r.girdi && r.acik === 16, JSON.stringify(r));
bak('kapının kanadı kutulardan çizilir', await F(() => __fanus.kutular(() => __fanus.kapilarCiz()).length === 9));
// Kapının sesi: açılış ve kapanış ayrı, ikisi de duyulur, taşmaz
r = await F(async () => ({ ac: await __fanus.sesOlc('kapi', 1), kapa: await __fanus.sesOlc('kapi', 0) }));
bak('kapı açılırken ve kapanırken ses çıkar (taşmadan)', r.ac.tepe > .004 && r.ac.tepe <= 1 && r.ac.sonlu && r.kapa.tepe > .004 && r.kapa.tepe <= 1 && r.kapa.sonlu, JSON.stringify(r));
await s.keyboard.press('j'); await s.waitForTimeout(400);
await F(() => __fanus.kapiKur(__i(32, 15, 30), false, false));

console.log('Tarla (oynarken)');
await sec('t1');
await dur(20.5, 44.5, 0, -.55, true);
await tikla(22.5, 15.0, 44.5, 'right');
bak('tohum sağ tıkla toprağa ekilir (havuç), toprak sürülür', await g(22, 15, 44) === EKIN && ((await dd(22, 15, 44) >> 2) & 3) === 1 && await dd(22, 14, 44) === 13, 'küp ' + await g(22, 15, 44) + ' veri ' + await dd(22, 15, 44));
await tikla(22.5, 15.1, 44.5, 'right');
bak('ekinin üstüne yeniden ekilmez', /zaten ekin var/.test(await tost()), await tost());
await F(() => { __fanus.ekinEk(__i(23, 15, 44), 1); __fanus.ekinEk(__i(22, 15, 45), 1); });
await sec('su');
const suOnce = await F(() => __say(3, 15, 30, 38, 50, 14, 18));
await tikla(22.5, 15.1, 44.5, 'right');
r = await F(() => ({ a: __d(22, 15, 44) & 16, b: __d(23, 15, 44) & 16, c: __d(22, 15, 45) & 16, su: __say(3, 15, 30, 38, 50, 14, 18) }));
bak('su ile sağ tık ekini sular (bitişiğindekileri de); su küpü konmaz', r.a === 16 && r.b === 16 && r.c === 16 && r.su === suOnce, JSON.stringify(r));
await tikla(22.5, 15.1, 44.5);
bak('olgunlaşmamış ekin sol tıkla sökülmez', await g(22, 15, 44) === EKIN && /büyüyor|olgunlaşmadı/.test(await tost()), await tost());
const erzak0 = await F(() => { __fanus.d[__i(22, 15, 44)] |= 3; __fanus.uyandir(); return __fanus.yasam().erzak; });
await s.waitForTimeout(300);
await tikla(22.5, 15.3, 44.5);
bak('olgun ekin sol tıkla biçilir, ürün ambara girer', await g(22, 15, 44) === HAVA && await F(() => __fanus.yasam().erzak) === erzak0 + 2 && /Biçildi/.test(await tost()), await tost());

r = await F(() => {
  const F = __fanus, out = {};
  // Oyuncunun ektiği olgun ekin köylülerin işi değildir; köylünün (aracın) ektiği olgun ekin öyledir
  const benim = __i(42, 15, 30), koyun = __i(46, 15, 30);
  F.ekinEk(benim, 0, true); F.d[benim] |= 3; __adim(3);
  out.isaret = (F.d[benim] & 32) !== 0 && F.d[benim - F.NX * F.NZ] === 12;
  out.olgun0 = F.yasam().olgun;
  const c = __koylu(44, 32, 2);
  F.tarlaIsi(c);
  out.gitmez = !(c.hed && c.hed.i === benim);
  c.yol = null; c.hed = null;
  F.ekinEk(koyun, 0); F.d[koyun] |= 3; __adim(3);
  out.olgun1 = F.yasam().olgun; out.is1 = F.tarlaIsi(c); out.gider = !!c.hed && c.hed.i === koyun && c.hed.is === 0;
  // büyürken ve sulanırken sahiplik yitmez
  const filiz = __i(42, 15, 34); F.ekinEk(filiz, 1, true); F.ekinSula(filiz); __adim(900);
  out.buyur = (F.d[filiz] & 32) !== 0 && (F.d[filiz] & 3) > 0 && ((F.d[filiz] >> 2) & 3) === 1;
  F.koy().yuruyenler.splice(F.koy().yuruyenler.indexOf(c), 1);
  for (const i of [benim, koyun, filiz]) { F.g[i] = 0; F.d[i] = 0; F.d[i - F.NX * F.NZ] = 0; }
  return out;
});
bak('senin ektiğin ekini köylüler biçmez (kendi ektiklerini biçerler); sahiplik büyürken yitmez', r.isaret && r.olgun0 === 0 && r.gitmez && r.olgun1 === 1 && r.is1 === true && r.gider && r.buyur, JSON.stringify(r));

console.log('Eşya (oynarken)');
await sec('m:sandalye');
await dur(20.5, 48.5, 0, -.55, true);
g0 = await gecmis();
await tikla(22.5, 15.0, 48.5, 'right');
r = await F(() => __fanus.koy().nesneler.map(o => ({ k: __fanus.ESYA_T[o.k].k, x: o.x, y: o.y, z: o.z, yon: o.yon })));
bak('çantadaki eşya sağ tıkla konur, yüzü sana bakar; geri alınabilir', r.length === 1 && r[0].k === 'sandalye' && r[0].x === 22 && r[0].z === 48 && r[0].yon === 3 && await gecmis() === g0 + 1, JSON.stringify(r));
p = await ekranP(22.3, 15.45, 48.5);
await s.mouse.move(p[0], p[1]); await s.waitForTimeout(300);
await s.keyboard.press('Shift+T'); await s.waitForTimeout(200);
bak('Shift+T baktığın eşyayı çevirir (elde aynı eşya varken)', await F(() => __fanus.koy().nesneler[0].yon) === 0);
await s.keyboard.press('e'); await s.waitForTimeout(250);
bak('E: sandalyeye oturulur', await F(() => { const k = __fanus.kontrol(); return !!k.otur && k.otur.tip === 'otur' && k.c.durum === 2; }));
await s.keyboard.press('x'); await s.waitForTimeout(300);
r = await F(() => { const b = __fanus.benBul(); for (let q = 0; q < 200; q++) __fanus.canlilar(); return { poz: !!b.poz, durum: b.durum, fx: +b.fx.toFixed(2), fz: +b.fz.toFixed(2), x: b.x, z: b.z }; });
bak('çıkınca karakter oturduğu yerde kalır', r.poz && r.durum === D_OTUR && Math.abs(r.fx - 22.5) < .3 && Math.abs(r.fz - 48.5) < .3, JSON.stringify(r));
await s.keyboard.press('j'); await s.waitForTimeout(400);
r = await F(() => { const k = __fanus.kontrol(); return { otur: !!k.otur, px: +k.px.toFixed(2) }; });
bak('geri dönünce hâlâ oturuyor', r.otur && Math.abs(r.px - 22.5) < .3, JSON.stringify(r));
ys = await F(() => __yuru(['s'], 20));
bak('yürüyünce kalkar', await F(() => { const k = __fanus.kontrol(); return !k.otur && k.c.durum !== 2 && !k.c.poz; }));
await sec('m:yatak');
await dur(20.5, 52.5, 0, -.55, true);
await tikla(22.5, 15.0, 52.5, 'right');
await dur(21.4, 52.5, 0, -.3, false);
bak('yatağın yanında ipucu "E Yat" yazar (0.9: elde eşya varken yanında "T Çevir")', /^E.*Yat(TÇevir)?$/.test((await F(() => { __fanus.kontrol().etiket = null; __fanus.yonetIstemYaz(); return __fanus.el().istem; }))), (await el()).istem);
await s.keyboard.press('e'); await s.waitForTimeout(250);
r = await F(() => { const k = __fanus.kontrol(); return { yat: !!k.otur && k.otur.tip, durum: k.c.durum, esya: __fanus.koy().nesneler.map(o => __fanus.ESYA_T[o.k].k).join() }; });
bak('yatak konur; E: yatılır', r.yat === 'yat' && r.durum === D_UYU && /yatak/.test(r.esya), JSON.stringify(r));
await s.keyboard.press('x'); await s.waitForTimeout(300);
bak('çıkınca karakter yatakta uyur', await F(() => { const b = __fanus.benBul(); for (let q = 0; q < 120; q++) __fanus.canlilar(); return !!b.poz && b.durum === 3; }));
await s.keyboard.press('j'); await s.waitForTimeout(400);
await F(() => __yuru(['s'], 20));
// Eşyayı sol tıkla kaldır, geri al
await dur(20.5, 48.5, 0, -.55, true);
g0 = await gecmis();
await tikla(22.3, 15.45, 48.5);
const kalkti = await F(() => !__fanus.koy().nesneler.some(o => __fanus.ESYA_T[o.k].k === 'sandalye')) && await gecmis() === g0 + 1;
await s.keyboard.press('Control+z'); await s.waitForTimeout(250);
bak('eşya sol tıkla kaldırılır; geri alınca yerine gelir', kalkti && await F(() => __fanus.koy().nesneler.some(o => __fanus.ESYA_T[o.k].k === 'sandalye')));

console.log('Çiçek (oynarken)');
await F(() => { for (const o of __fanus.koy().nesneler.slice()) __fanus.nesneKaldir(o); window.__L = __cicek(23, 40, 3); });
await dur(20.5, 40.5, 0, -.2, true);
g0 = await gecmis();
await tikla(23.42, 16.5, 40.5);
r = await F(() => ({ kalan: __kalan(__L), n: __L.length }));
const hepsi = r.kalan === 0 && await gecmis() === g0 + 1;
await s.keyboard.press('Control+z'); await s.waitForTimeout(250);
r = await F(() => ({ kalan: __kalan(__L), n: __L.length, orta: [__g(23, 18, 40), __d(23, 18, 40)], tac: [__g(24, 18, 40), __d(24, 18, 40)] }));
bak('çiçeğin sapı kırılınca sapı, yaprağı, çiçeği birlikte gider; geri alınca bütünüyle gelir', hepsi && r.kalan === r.n && r.orta[0] === CICEK && r.orta[1] === 5 && r.tac[0] === CICEK && r.tac[1] === 2, JSON.stringify(r));
await dur(20.5, 40.5, 0, .35, true);
await tikla(24.2, 18.66, 40.5);
bak('taç yaprağından kırılınca da bütün çiçek gider', await F(() => __kalan(__L)) === 0, 'kalan ' + await F(() => __kalan(__L)));
// Altındaki toprağı kırınca üstündeki çiçek de gider (aynı işlem)
await F(() => { window.__L = __cicek(23, 42, 2); __koy(22, 14, 42, 0); });      // yandaki küp yok: toprağın yan yüzü açıkta
await dur(20.5, 42.5, 0, -.6, true);
g0 = await gecmis();
await tikla(23.02, 14.5, 42.5);
r = await F(() => ({ kalan: __kalan(__L), zemin: __g(23, 14, 42) }));
bak('toprağı kırınca üstündeki çiçek de bütünüyle gider', r.kalan === 0 && r.zemin === HAVA && await gecmis() === g0 + 1, JSON.stringify(r));

/* ================= 8. Çizim ================= */
console.log('Çizim');
r = await F(() => {
  const F = __fanus, out = {};
  if (F.kontrol()) F.yonetBitir();
  for (const x of [40, 42, 44]) { __koy(x, 14, 20, 15, 3); __koy(x, 15, 20, 0); __koy(x, 16, 20, 0); }      // patika: üstünde ot süsü yok
  out.k0 = (F.ciz(), F.say().kutu);
  __koy(40, 15, 20, 30, 0); out.k1 = (F.ciz(), F.say().kutu);
  __koy(42, 15, 20, 31, 0); __koy(42, 16, 20, 31, 0); out.gl = F.ciz(); out.k2 = F.say().kutu;
  F.ekinEk(__i(44, 15, 20), 0); out.k3 = (F.ciz(), F.say().kutu); F.ekinSula(__i(44, 15, 20)); out.k4 = (F.ciz(), F.say().kutu);
  out.cizimKapi = F.kapi().cizim.length;
  return out;
});
bak('merdiven dört, kapı kasası beş kutudur; sulanan ekinde ıslak toprak ve damlalar çizilir; çizim hatasız', r.k1 === r.k0 + 4 && r.k2 === r.k1 + 5 && r.k4 === r.k3 + 4 && r.gl === 0 && r.cizimKapi === 2, JSON.stringify(r));

/* ================= 9. Kayıt ================= */
console.log('Kayıt');
r = await F(() => {
  const F = __fanus, out = {};
  __koy(40, 15, 22, 30, 8 | 3); __koy(40, 15, 24, 15, 9);      // tuğla merdiven; gevşek toprak
  F.kapiKur(__i(42, 15, 20), true, true);      // açık kapı
  const ben = F.benBul(), v = JSON.parse(JSON.stringify(F.durum()));
  out.benAlan = v.ben === ben.kimlik && v.v === 6;
  const yer = [ben.x, ben.y, ben.z], n = F.koy().yuruyenler.length;
  out.tamam = F.yukle(v);
  const b2 = F.benBul();
  out.ben = !!b2 && b2.x === yer[0] && b2.y === yer[1] && b2.z === yer[2] && b2.ev === 0 && F.koy().yuruyenler.filter(c => c.ben).length === 1 && F.koy().yuruyenler.length === n;
  out.kup = [__g(40, 15, 20), __g(40, 15, 22), __d(40, 15, 22), __g(42, 15, 20), __g(42, 16, 20), __d(42, 15, 20) & 48, __d(44, 15, 20) & 16, __d(42, 16, 20) & 48];
  window.__kayit = v;
  return out;
});
bak('kayıtta karakter saklanır, açılınca yine senin karakterindir', r.benAlan && r.tamam && r.ben, JSON.stringify(r));
bak('merdiven, kapı (açıklığı ve kanadının yanıyla) ve sulanmış ekin kayıtla gelir', r.kup[0] === MERDIVEN && r.kup[1] === MERDIVEN && r.kup[2] === 11 && r.kup[3] === KAPI && r.kup[4] === KAPI && r.kup[5] === 48 && r.kup[7] === 48 && r.kup[6] === 16, JSON.stringify(r.kup));
const kayit08 = await F(() => __kayit);

// Aynı tohumdan aynı ada: 0.7 ile karşılaştır; 0.7 ↔ 0.8 kayıt uyumu
const s7 = await bag.newPage();
const hata7 = [];
s7.on('pageerror', e => hata7.push(e.message));
await s7.goto('file://' + ESKI + '#test');
await s7.waitForFunction(() => window.__fanus && window.__fanus.say().yuz > 0, null, { timeout: 60000 });
// (Ağaçların yaprakları ve suyun akış yönü her kuruluşta rastgeledir; onlar dışında her küp aynı olmalı. Karşılaştırma taze açılmış iki sayfada yapılır.)
const s8 = await bag.newPage();
await s8.goto('file://' + SAYFA + '#test');
await s8.waitForFunction(() => window.__fanus && window.__fanus.say().yuz > 0, null, { timeout: 60000 });
// Kuruluş, benzetimin o anki adım sayısının tekliğine de bağlıdır (tarama yönü ondan çıkar): dört durumun dördü de denenir, kümeler karşılaştırılır.
const ozet = () => { const F = __fanus, out = []; for (let n = 0; n < 4; n++) { if (n === 2) { F.bosalt(); F.adim(1); } F.yeniDunya(424242); let a = 0, c = 0, toprak = 0; for (let i = 0; i < F.g.length; i++) { const t = F.g[i] === 17 ? 0 : F.g[i]; a = (Math.imul(a, 31) + t) | 0; if (t === 15) { toprak++; c = (Math.imul(c, 31) + F.d[i]) | 0; } } out.push([a, c, toprak, F.koy().yapilar.length].join(':')); } return out; };
// 1.3: stok ada bilerek değişti (daha büyük ada, senin evin, zengin köy): aynı tohum artık 0.7'nin adasını vermez.
// Denetlenen: bu sürümde aynı tohum, taze açılmış başka bir sayfada da aynı adaları verir.
await s7.evaluate(ozet);      // 0.7 sayfası da aynı tohumun adasını kursun: aşağıdaki kayıt uyumu sınaması o adanın köyüyle yapılır
const o8 = await s8.evaluate(ozet);
await s8.close();
const s8b = await bag.newPage();
await s8b.goto('file://' + SAYFA + '#test');
await s8b.waitForFunction(() => window.__fanus && window.__fanus.say().yuz > 0, null, { timeout: 60000 });
const o8b = await s8b.evaluate(ozet);
await s8b.close();
const ortak = o8.filter(h => o8b.includes(h));
bak('aynı tohum (bu sürümde) yine aynı adaları verir (yapraklar dışında her küp, toprağın verisi, yapılar)', ortak.length >= 2, ortak.length + '/4 ortak  ' + o8.join(' ') + '  /  ' + o8b.join(' '));
const kayit07 = await s7.evaluate(() => JSON.parse(JSON.stringify(__fanus.durum())));
r = await F(v => { const F = __fanus, ok = F.yukle(v); return { ok, ben: !!F.benBul(), koylu: F.say().koylu, yapi: F.say().yapi }; }, kayit07);
bak('0.7 kaydı 0.8\'de açılır (karakter yok, köy yerinde)', r.ok && !r.ben && r.koylu > 0 && r.yapi > 0, JSON.stringify(r));
const r7 = await s7.evaluate(v => { const F = __fanus, ok = F.yukle(v), NX = F.NX, SY = NX * F.NZ; let yeni = 0; for (let i = 0; i < F.g.length; i++) if (F.g[i] > 29) yeni++; return { ok, yeni, koylu: F.say().koylu, gl: F.ciz() }; }, kayit08);
bak('0.8 kaydı 0.7\'de açılır: merdiven ve kapı boşluk olur, karakter sıradan köylü sayılır, hata çıkmaz', r7.ok && r7.yeni === 0 && r7.koylu >= 1 && r7.gl === 0 && hata7.length === 0, JSON.stringify(r7) + ' ' + hata7.join());
await s7.close();
// 0.8.1 kaydı 0.8.0'da açılır: kapılar (açık kapı dahil) ve karakter yerinde, hata çıkmaz
{
  const s80 = await bag.newPage(), hata80 = [];
  s80.on('pageerror', e => hata80.push(e.message));
  s80.on('console', m => { if (m.type() === 'error') hata80.push(m.text()); });
  await s80.goto('file://' + new URL('./eski/Fanus-0.8.0.html', import.meta.url).pathname + '#test');
  await s80.waitForFunction(() => window.__fanus && window.__fanus.say().yuz > 0, null, { timeout: 60000 });
  const r80 = await s80.evaluate(v => { const F = __fanus, ok = F.yukle(v); let kapi = 0; for (let i = 0; i < F.g.length; i++) if (F.g[i] === 31) kapi++; return { ok, kapi, ben: !!F.benBul(), gl: F.ciz() }; }, kayit08);
  bak('0.8.1 kaydı 0.8.0\'da açılır: kapılar ve karakter yerinde, hata çıkmaz', r80.ok && r80.kapi >= 2 && r80.ben && r80.gl === 0 && hata80.length === 0, JSON.stringify(r80) + ' ' + hata80.join());
  await s80.close();
}

// Yenilikler yazısı: 0.8.x'ten gelene kapıların gerçek olduğu, daha eskiden gelene 0.8'in hepsi (kapının açılışıyla) söylenir
for (const [eski, bek] of [['0.8.2', /^(?!.*Oyna düğmesi).*Mevsimler dönüyor.*köpek/], ['0.7.0', /Oyna düğmesi.*Mevsimler dönüyor/]]) {      // 1.0 yenilikleri
  const bg = await b.newContext({ viewport: { width: 1100, height: 720 } });
  await bg.addInitScript(v => { try { localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: Array.from({ length: 32 }, (_, n) => n), gordu: 1, surum: v })); } catch (_) {} }, eski);
  const sg = await bg.newPage();
  await sg.goto('file://' + SAYFA);      // sınama kipinde (#test) açılış yazıları çıkmaz: sayfa olduğu gibi açılır
  let yazi = '';
  for (let q = 0; q < 160 && !bek.test(yazi); q++) { await sg.waitForTimeout(250); yazi = await sg.evaluate(() => { const e = document.getElementById('bildiri'); return e ? e.textContent : ''; }).catch(() => ''); }
  bak(eski + ' sürümünden gelene yenilikler yazısı', bek.test(yazi), yazi.slice(0, 160));
  await bg.close();
}

console.log('\nkonsol hataları: ' + hatalar.length + (hatalar.length ? '\n' + hatalar.slice(0, 8).join('\n') : ''));
console.log(`\nyeni8: ${gecen} geçti, ${kalan} kaldı`);
await b.close();
process.exit(kalan || hatalar.length ? 1 : 0);
