// 0.9: kamera (yanındaki yaprak, duvar ekranı kapatmaz), koymadan önce önizleme ve T ile çevirme,
// alan kopyala-yapıştır, yeni parçalar (yarım küp, köşe merdiven, çit kapısı, açılır pencere), harita ve eve dönüş.
// Kullanım: node test2/yeni9.mjs [sayfa]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const SAYFA = process.argv[2] || '/home/claude/fanus/dist/Fanus.html';
const BOLUM = process.env.BOLUM || '';      // yalnızca bu bölümler (virgülle): kamera,hayalet,alan,parca,harita
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const bag = await b.newContext({ viewport: { width: 1100, height: 720 }, deviceScaleFactor: 1 });
await bag.addInitScript(() => { try { if (!localStorage.getItem('fanus3b.tercih')) localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: Array.from({ length: 32 }, (_, n) => n), gordu: 1, surum: '0.9.0' })); } catch (_) {} });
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

await kur();
await s.click('#oynaBtn'); await s.waitForTimeout(600);

/* ================= 1. Kamera: yanındaki yaprak ekranı kapatmaz ================= */
if (bolum('kamera')) {
  console.log('Kamera');
  // Karakter (32.5, 15, 32.5) +x'e bakıyor; arkasında, kameranın yolunun hemen yanında (z ≤ 31) bir tuğla duvar
  // (yaprak kullanılmaz: ağaca bağlı olmayan yaprak zamanla dökülür)
  await F(() => { for (let x = 20; x <= 30; x++) for (let y = 15; y <= 20; y++) for (let z = 27; z <= 31; z++) __koy(x, y, z, 21); });
  await dur(32.5, 32.5, 0, -.2, false);
  await s.waitForTimeout(500); await kareBekle();
  r = await F(() => {
    const F = __fanus, k = F.kontrol(), goz = [k.kx, k.ky, k.kz], ku = Math.hypot(k.kx - k.gx, k.ky - k.gy - F.yonetGoz(k), k.kz - k.gz);
    return { silik: F.kamSilik(), ku, goz, hucre: __g(Math.floor(goz[0]), Math.floor(goz[1]), Math.floor(goz[2])), uzak: k.uzak, gizle: k.c.gizle };
  });
  bak('kamera duvarın içine girmez, karakter görünür', r.hucre === HAVA && !r.gizle && r.ku > 4, JSON.stringify(r));
  bak('kameranın yanındaki küpler seyrelir: seyrelme 2.2 küpe kadar uzanır', Math.abs(r.silik - Math.min(2.2, r.ku * .45)) < .02 && r.silik > 2, r.silik.toFixed(3));
  // Kameranın hemen yanındaki, neredeyse görünmeyen küp hedef olmaz: ışın onun ardından devam eder
  r = await F(() => {
    const F = __fanus, k = F.kontrol(), c = [k.kx, k.ky, k.kz], cy = Math.cos(k.bakY), sy = Math.sin(k.bakY), cp = Math.cos(k.bakE), sp = Math.sin(k.bakE), f = [cy * cp, sp, sy * cp], r0 = [-sy, 0, cy];
    const P = [c[0] + f[0] * .9 - r0[0] * .53, c[1] + f[1] * .9, c[2] + f[2] * .9 - r0[2] * .53], hp = [Math.floor(P[0]), Math.floor(P[1]), Math.floor(P[2])];
    const e = F.ekranP(P[0], P[1], P[2]);
    if (!e) return { ekran: null };
    const h = F.yonetHedef({ clientX: e[0], clientY: e[1] });
    const dx = P[0] - c[0], dy = P[1] - c[1], dz = P[2] - c[2], L = Math.hypot(dx, dy, dz);
    const t = h ? F.hucreT(c[0], c[1], c[2], dx / L, dy / L, dz / L, h.y * F.NX * F.NZ + h.z * F.NX + h.x) : -1;
    return { yakin: __g(hp[0], hp[1], hp[2]), hp, uzaklik: L, h: h ? [h.x, h.y, h.z] : null, t, esik: F.kamSilik() * .6 };
  });
  bak('göze çok yakın duvar küpü seçilmez, ışın ardındakine gider', r.yakin === TUGLA && r.uzaklik < r.esik && r.h && (r.h[0] !== r.hp[0] || r.h[1] !== r.hp[1] || r.h[2] !== r.hp[2]) && r.t >= r.esik - .01, JSON.stringify(r));
  // Gözünden bakarken seyrelme yok
  await dur(32.5, 32.5, 0, -.2, true);
  await s.waitForTimeout(300); await kareBekle();
  r = await F(() => __fanus.kamSilik());
  bak('gözünden bakarken hiçbir şey seyrelmez', r === 0, String(r));
  await dur(32.5, 32.5, 0, -.2, false);
  await F(() => { for (let x = 20; x <= 30; x++) for (let y = 15; y <= 20; y++) for (let z = 27; z <= 31; z++) __koy(x, y, z, 0); });
  bak('(duvar kalktı)', (await F(() => __say(21, 20, 30, 27, 31, 15, 20))) === 0);
  // Fanusa dışarıdan bakarken de seyrelme yok
  await s.keyboard.press('x'); await s.waitForTimeout(500); await kareBekle();
  r = await F(() => ({ s: __fanus.kamSilik(), persp: !!__fanus.kontrol() }));
  bak('fanusa dışarıdan bakarken seyrelme kapalı', r.s === 0 || !r.persp, JSON.stringify(r));
  await s.click('#oynaBtn'); await s.waitForTimeout(600);
}

/* ================= 2. Koymadan önce önizleme, T ile çevirme ================= */
if (bolum('hayalet')) {
  console.log('Önizleme ve çevirme');
  await dur(32.5, 32.5, 0, -.35, false);
  await sec('b30');      // Tahta merdiven
  await gotur(35.5, 14.98, 32.5);
  r = await oniz();
  bak('elde merdiven: hedefte yarı saydam önizleme, sana doğru iner', r && r.tip === 'blok' && r.hay && r.hay.t === MERDIVEN && r.x === 35 && r.y === 15 && r.z === 32 && r.hay.kod === 2 && r.olur, JSON.stringify(r));
  r = await F(() => __fanus.yariSaydam());
  bak('önizlemenin dört basamak kutusu yarı saydam çizilir', r === 4, String(r));
  await bekleKi(() => /Çevir/.test(__fanus.el().istem), 3000);
  r = await el();
  bak('alttaki ipucunda T Çevir yazar', /Çevir/.test(r.istem), r.istem);
  const sira = [];
  for (let q = 0; q < 4; q++) { await s.keyboard.press('t'); await kareBekle(); await kareBekle(); const o = await oniz(); sira.push(o.hay.kod); }
  bak('T önizlemeyi çeyrek çeyrek çevirir (−x → −z → +x → +z → −x)', sira.join() === '0,3,1,2', sira.join());
  await s.keyboard.press('t'); await kareBekle(); await kareBekle();
  const once = await oniz();
  await tikla(35.5, 14.98, 32.5, 'right');
  r = { g: await g(35, 15, 32), d: (await dd(35, 15, 32)) & 3 };
  bak('sağ tık önizlemede görünen yönde koyar', r.g === MERDIVEN && r.d === once.hay.kod && once.hay.kod === 0, JSON.stringify(r) + ' önizleme ' + once.hay.kod);
  r = await F(() => __fanus.kontrol().donus);
  bak('çevirme sonraki konuşlar için kalır', r === 1, String(r));
  // Aynı yönde ikinci merdiven (başka bir yere: ilki ışını kesmesin)
  await F(() => __koy(35, 15, 32, 0));
  await gotur(35.5, 14.98, 34.5);
  const o2 = await oniz();
  await tikla(35.5, 14.98, 34.5, 'right');
  r = [await g(o2.x, o2.y, o2.z), (await dd(o2.x, o2.y, o2.z)) & 3];
  bak('ikinci merdiven de önizlemesi gibi konur', o2.x === 35 && o2.z === 34 && r[0] === MERDIVEN && r[1] === o2.hay.kod, JSON.stringify(r) + ' / ' + JSON.stringify(o2));
  await F(([x, y, z]) => __koy(x, y, z, 0), [o2.x, o2.y, o2.z]);
  // Eşya: sandalye
  await sec('m:sandalye');
  await gotur(34.5, 14.98, 34.5);
  r = await oniz();
  const ilkYon = r && r.yon;
  bak('elde eşya değişince çevirme sıfırlanır; sandalye önizlemesi', r && r.tip === 'esya' && r.hay && r.olur && (await F(() => __fanus.kontrol().donus)) === 0, JSON.stringify(r));
  r = await F(() => __fanus.yariSaydam());
  bak('sandalye önizlemesi yarı saydam kutulardan', r >= 4, String(r));
  await s.keyboard.press('t'); await kareBekle(); await kareBekle();
  const o3 = await oniz();
  bak('T sandalyenin önizlemesini çevirir', o3.yon === ((ilkYon + 1) & 3), ilkYon + ' → ' + o3.yon);
  await tikla(34.5, 14.98, 34.5, 'right');
  r = await F(([x, y, z]) => { const o = __fanus.koy().nesneler.find(o => o.x === x && o.y === y && o.z === z); return o ? { k: __fanus.ESYA_T[o.k].k, yon: o.yon } : null; }, [o3.x, o3.y, o3.z]);
  bak('sandalye önizlemedeki yönle konur', r && r.k === 'sandalye' && r.yon === o3.yon, JSON.stringify(r));
  await F(() => { for (const o of __fanus.koy().nesneler.slice()) __fanus.nesneKaldir(o); __fanus.uyandir(); });
  // Kapı: iki küp yüksekliğinde önizleme
  await sec('b35');
  await gotur(35.5, 14.98, 34.5);
  r = await oniz();
  bak('kapının önizlemesi iki küp boyunda', r && r.hay && r.hay.t === KAPI && r.yuk === 2 && r.y === 15 && r.olur, JSON.stringify(r));
  await s.keyboard.press('t'); await kareBekle(); await kareBekle();
  const o4 = await oniz();
  await tikla(35.5, 14.98, 34.5, 'right');
  r = [await g(35, 15, 34), await g(35, 16, 34), (await dd(35, 15, 34)) & 3, (await dd(35, 16, 34)) & 3];
  bak('kapı önizlemedeki yönle konur (iki yarısı da)', r[0] === KAPI && r[1] === KAPI && r[2] === o4.hay.kod && r[3] === o4.hay.kod, JSON.stringify(r) + ' / ' + o4.hay.kod);
  await tostSil();
  await F(() => { __koy(35, 15, 34, 0); __koy(35, 16, 34, 0); });
  // Kiremit
  await sec('b4');
  await gotur(35.5, 14.98, 30.5);
  const o5a = await oniz();
  await s.keyboard.press('t'); await kareBekle(); await kareBekle();
  const o5 = await oniz();
  await tikla(35.5, 14.98, 30.5, 'right');
  r = [await g(35, 15, 30), (await dd(35, 15, 30)) & 3];
  bak('kiremit önizlemesi döner ve öyle konur', o5a.hay.t === KIREMIT && o5.hay.kod !== o5a.hay.kod && r[0] === KIREMIT && r[1] === o5.hay.kod, JSON.stringify(r) + ' ' + o5a.hay.kod + '→' + o5.hay.kod);
  await F(() => __koy(35, 15, 30, 0));
  // Kendi durduğu yere: kırmızı, konmaz
  await sec('b30');
  await gotur(32.5, 14.98, 32.5);
  r = await oniz();
  bak('kendi durduğun yerde önizleme kırmızı (konamaz)', r && r.hay && r.x === 32 && r.y === 15 && r.z === 32 && !r.olur, JSON.stringify(r));
  await tikla(32.5, 14.98, 32.5, 'right');
  r = { g: await g(32, 15, 32), t: await tost() };
  bak('oraya koymaz, nedenini söyler', r.g === HAVA && /Kendi durduğun yere/.test(r.t), JSON.stringify(r));
  await tostSil();
  // Shift+T: önizleme görünürken bile baktığın merdiveni çevirir
  await F(() => __koy(35, 15, 32, 30, 0));
  const eskiD = (await dd(35, 15, 32)) & 3, eskiDonus = await F(() => __fanus.kontrol().donus);
  await gotur(35.5, 15.6, 32.5);
  r = await oniz();
  await s.keyboard.press('Shift+T'); await kareBekle();
  const yeniD = (await dd(35, 15, 32)) & 3;
  bak('Shift+T baktığın merdiveni çevirir (önizleme olduğu gibi kalır)', r && r.hay && yeniD === [3, 2, 0, 1][eskiD] && (await F(() => __fanus.kontrol().donus)) === eskiDonus, eskiD + ' → ' + yeniD);
  // Elde yönsüz bir şey varken T baktığını çevirir
  await sec('b0');
  await gotur(35.5, 15.6, 32.5);
  r = await oniz();
  await s.keyboard.press('t'); await kareBekle();
  const d3 = (await dd(35, 15, 32)) & 3;
  bak('elde tahta varken önizleme yok, T baktığın merdiveni çevirir', r && !r.hay && d3 === [3, 2, 0, 1][yeniD], yeniD + ' → ' + d3);
  r = await F(() => __fanus.yariSaydam());
  bak('önizleme yokken yarı saydam kutu kalmaz', r === 0, String(r));
  // Kapıya bakarken (elde merdiven) önizleme yok: T kapıyı çevirir
  await F(() => { __koy(35, 15, 32, 0); __koy(35, 15, 34, 31, 4); __koy(35, 16, 34, 31, 4); });
  await sec('b30');
  await gotur(35.5, 16.2, 34.5);
  r = await oniz();
  const kd0 = (await dd(35, 15, 34)) & 3;
  await s.keyboard.press('t'); await kareBekle();
  const kd1 = (await dd(35, 15, 34)) & 3;
  bak('kapıya bakarken önizleme çıkmaz, T kapıyı çevirir', r && !r.hay && kd1 === [3, 2, 0, 1][kd0], JSON.stringify(r && { tip: r.tip, yuk: r.yuk }) + ' ' + kd0 + '→' + kd1);
}

/* ================= 3. Alan kopyala ve yapıştır ================= */
if (bolum('alan')) {
  console.log('Alan kopyala');
  await kur();
  await s.click('#oynaBtn'); await s.waitForTimeout(600);
  // Küçük bir ev: x 40..44, z 40..44; tuğla duvar (y 15..17), kuzeyde tahta kapı (42, 15..16, 40) −z'ye bakar, içeride +x'e inen merdiven,
  // çatı (y 18) kiremit: kuzey yarısı −z'ye, güney yarısı +z'ye iner; içeride sandalye (yön 1); doğu duvarında köy evinin süs kapısı (44, 15, 42)
  const EV = await F(() => {
    const F = __fanus;
    for (let y = 15; y <= 17; y++) for (let z = 40; z <= 44; z++) for (let x = 40; x <= 44; x++) if (x === 40 || x === 44 || z === 40 || z === 44) __koy(x, y, z, 21, 0);
    for (let z = 40; z <= 44; z++) for (let x = 40; x <= 44; x++) __koy(x, 18, z, 24, z <= 42 ? 0 : 1);
    __koy(42, 15, 40, 31, 4 | 0); __koy(42, 16, 40, 31, 4 | 0);
    __koy(41, 15, 41, 30, 4 | 3);
    __koy(44, 15, 42, 0); __koy(44, 16, 42, 0);
    const kk = F.ESYA_NO.kapi, sk = F.ESYA_NO.sandalye;
    const a = F.nesneKoy(kk, 44, 15, 42, 1, 999), b = F.nesneKoy(sk, 43, 15, 43, 1, 0);
    F.uyandir();
    return { sus: !!a, sandalye: !!b, susYon: F.susKapiYonu(F.koy().nesneler.find(o => o.k === kk)) };
  });
  bak('(ev kuruldu: süs kapısı ve sandalye yerinde)', EV.sus && EV.sandalye, JSON.stringify(EV));
  await dur(20.5, 20.5, 0, -.3, false);      // karakter yapıştırılan yerlerden uzakta dursun
  // Çantada Araçlar bölümü
  await s.keyboard.press('r'); await s.waitForTimeout(300);
  r = await F(() => { const b = document.querySelector('#elCantaIc .canta-oge[data-id="alan"]'), gr = [...document.querySelectorAll('#elCantaIc .canta-grup')].map(e => e.textContent); return { var: !!b, ad: b && b.title, gruplar: gr }; });
  bak('çantada "Araçlar" bölümünde Alan kopyala', r.var && r.ad === 'Alan kopyala' && r.gruplar.includes('Araçlar'), JSON.stringify(r));
  await F(() => document.querySelector('#elCantaIc .canta-oge[data-id="alan"]').click());
  await s.keyboard.press('r'); await s.waitForTimeout(200);
  r = await el();
  bak('alan aracı seçili göze geldi', r.gozler[r.secili] === 'alan', r.gozler[r.secili]);
  // Doğrudan: iki köşe → kalıp
  const H = (x, y, z, dy = 1) => ({ x, y, z, bx: x, by: y + dy, bz: z, hava: false });
  r = await F(([a, b]) => { const F = __fanus; F.alanTikla(a, false, false); const k1 = F.alan().kose; F.alanTikla(b, false, false); const A = F.alan(); return { k1: k1 && k1.p, kose: A.kose, s: A.sablon && { W: A.sablon.W, H: A.sablon.H, D: A.sablon.D, n: A.sablon.hucre.length / 5, esya: A.sablon.esya.map(e => [F.ESYA_T[e[0]].k, e[1], e[2], e[3], e[4]]) } }; }, [H(40, 15, 40), H(44, 18, 44)]);
  bak('iki köşe: 5×4×5 kalıp', r.k1 && r.k1.join() === '40,15,40' && !r.kose && r.s && r.s.W === 5 && r.s.H === 4 && r.s.D === 5, JSON.stringify(r).slice(0, 200));
  bak('kalıpta sandalye eşya olarak (yeri, yönüyle); süs kapısı gerçek kapıya döner', r.s.esya.length === 1 && r.s.esya[0].join() === 'sandalye,3,0,3,1', JSON.stringify(r.s.esya));
  const nKalip = r.s.n;
  r = await F(() => { const s = __fanus.alan().sablon, L = []; for (let q = 0; q < s.hucre.length; q += 5) if (s.hucre[q + 3] === 31) L.push(s.hucre.slice(q, q + 5).join()); return L; });
  bak('kalıpta iki tahta kapı: kuzeydeki ve süs kapısından dönen', r.length === 4 && r.includes('2,0,0,31,4') && r.includes('4,0,2,31,' + (4 | EV.susYon)), JSON.stringify(r));
  // Yapıştır: (48, 14, 42) zeminine → köşe (46, 15, 40)
  const kaynak = await F(() => { const L = []; for (let y = 15; y <= 18; y++) for (let z = 40; z <= 44; z++) for (let x = 40; x <= 44; x++) L.push([__g(x, y, z), __d(x, y, z)]); return L; });
  r = await F(h => { const F = __fanus; return F.alanTikla(h, true, false); }, H(48, 14, 42));
  const hedefL = await F(() => { const L = []; for (let y = 15; y <= 18; y++) for (let z = 40; z <= 44; z++) for (let x = 46; x <= 50; x++) L.push([__g(x, y, z), __d(x, y, z)]); return L; });
  let fark = 0, ornek = '';
  for (let q = 0; q < kaynak.length; q++) {
    let [t, v] = kaynak[q];
    if (t === 27) t = 0;      // eşya hücresi: sandalye ayrıca bakılır
    const [t2, v2] = hedefL[q];
    // süs kapısının yeri: kopyada tahta kapı
    const x = q % 5, z = ((q / 5) | 0) % 5, y = (q / 25) | 0;
    let bt = t, bv = v;
    if (x === 4 && z === 2 && y <= 1) { bt = 31; bv = 4 | EV.susYon; }
    if (t2 === 27 && bt === 0) continue;
    if (t2 !== bt || (bt && v2 !== bv)) { fark++; if (!ornek) ornek = [x, y, z, bt, bv, t2, v2].join(); }
  }
  bak('yapıştırılan ev küp küp aynısı (süs kapısı tahta kapı oldu)', r === true && fark === 0, 'fark ' + fark + ' ' + ornek);
  r = await F(() => { const o = __fanus.koy().nesneler.find(o => o.x === 49 && o.y === 15 && o.z === 43); return o ? [__fanus.ESYA_T[o.k].k, o.yon, o.sahip] : null; });
  bak('sandalye de yerinde, aynı yönde (sahibi yok)', r && r.join() === 'sandalye,1,0', JSON.stringify(r));
  // Geri al: hepsi gider; yinele: geri gelir
  await s.keyboard.press('Control+z'); await s.waitForTimeout(300);
  r = await F(() => ({ n: __say(21, 46, 50, 40, 44, 15, 18) + __say(24, 46, 50, 40, 44, 15, 18) + __say(31, 46, 50, 40, 44, 15, 18) + __say(30, 46, 50, 40, 44, 15, 18), esya: __fanus.koy().nesneler.filter(o => o.x >= 46).length }));
  bak('Ctrl+Z yapıştırmayı tek seferde geri alır (küpler ve eşya)', r.n === 0 && r.esya === 0, JSON.stringify(r));
  await s.keyboard.press('Control+y'); await s.waitForTimeout(300);
  r = await F(() => ({ n: __say(21, 46, 50, 40, 44, 15, 18) + __say(24, 46, 50, 40, 44, 15, 18) + __say(31, 46, 50, 40, 44, 15, 18) + __say(30, 46, 50, 40, 44, 15, 18), esya: __fanus.koy().nesneler.filter(o => o.x >= 46).length }));
  bak('Ctrl+Y geri getirir', r.n === nKalip && r.esya === 1, JSON.stringify(r) + ' / ' + nKalip);
  await s.keyboard.press('Control+z'); await s.waitForTimeout(300);
  // Çevrilmiş yapıştırma: bir çeyrek (−z → +x)
  await F(() => __fanus.alanAyarla({ donus: 1 }));
  r = await F(h => __fanus.alanTikla(h, true, false), H(30, 14, 30));
  const cev = await F(() => {
    const L = {};
    // döndürülmüş kalıp 5×4×5; köşe (28, 15, 28)
    L.kapiKuzey = [__g(28 + 4, 15, 28 + 2), __d(28 + 4, 15, 28 + 2) & 3];      // (2,0,0) → (4,0,2), −z → +x (3)
    L.merdiven = [__g(28 + 3, 15, 28 + 1), __d(28 + 3, 15, 28 + 1) & 3];    // (1,0,1) → (3,0,1), +x → +z (1)
    L.catiKuzey = [__g(28 + 4, 18, 28), __d(28 + 4, 18, 28) & 3];          // (0,3,0) → (4,3,0): −z → +x (3)
    L.catiGuney = [__g(28, 18, 28), __d(28, 18, 28) & 3];                  // (0,3,4) → (0,3,0): +z → −x (2)
    const o = __fanus.koy().nesneler.find(o => o.x >= 28 && o.x <= 32 && o.z >= 28 && o.z <= 32);
    L.sandalye = o ? [__fanus.ESYA_T[o.k].k, o.x - 28, o.y, o.z - 28, o.yon] : null;      // (3,0,3) yön 1 → (5-3-1=1, 0, 3) yön 2
    return L;
  });
  bak('çevrilmiş kalıp: kapı +x\'e bakar', r === true && cev.kapiKuzey.join() === '31,3', JSON.stringify(cev.kapiKuzey));
  bak('çevrilmiş kalıp: merdiven +z\'ye iner', cev.merdiven.join() === '30,1', JSON.stringify(cev.merdiven));
  bak('çevrilmiş kalıp: çatının iki yarısı da döner', cev.catiKuzey.join() === '24,3' && cev.catiGuney.join() === '24,2', JSON.stringify([cev.catiKuzey, cev.catiGuney]));
  bak('çevrilmiş kalıp: sandalye yerini ve yönünü değiştirir', cev.sandalye && cev.sandalye.join() === 'sandalye,1,15,3,2', JSON.stringify(cev.sandalye));
  await s.keyboard.press('Control+z'); await s.waitForTimeout(300);
  await F(() => __fanus.alanAyarla({ donus: 0 }));
  // Önizleme: fareyle zemine bakınca kalıbın yarı saydam önizlemesi; T çevirir
  await dur(38.5, 50.5, -Math.PI / 2, -.5, false);
  await gotur(36.5, 14.98, 47.5);
  r = await oniz();
  const ys0 = await F(() => __fanus.yariSaydam());
  bak('elde alan aracı ve kalıp: yarı saydam kalıp önizlemesi', r && r.tip === 'alan' && r.olur && ys0 > 20, JSON.stringify(r && { tip: r.tip, x: r.x, y: r.y, z: r.z, olur: r.olur }) + ' kutu ' + ys0);
  await bekleKi(() => /Yapıştır/.test(__fanus.el().istem) && /Çevir/.test(__fanus.el().istem), 3000);
  r = await el();
  bak('ipucu: Yeni alan, Yapıştır, Çevir', /Yeni alan/.test(r.istem) && /Yapıştır/.test(r.istem) && /Çevir/.test(r.istem), r.istem);
  await s.keyboard.press('t'); await kareBekle(); await kareBekle();
  r = await F(() => __fanus.alan().donus);
  bak('T kalıbı çevirir', r === 1, String(r));
  await s.keyboard.press('t'); await s.keyboard.press('t'); await s.keyboard.press('t'); await kareBekle();
  // Kendi üstüne yapıştırılmaz (dolu bir kalıpla: evin ortası boş, karakter içine sığar)
  await F(() => { const h = []; for (let y = 0; y < 2; y++) for (let z = 0; z < 3; z++) for (let x = 0; x < 3; x++) h.push(x, y, z, 21, 0); __fanus.alanAyarla({ sablon: { W: 3, H: 2, D: 3, hucre: h, esya: [] }, donus: 0 }); });
  await gotur(38.5, 14.98, 50.5);
  r = await oniz();
  await tikla(38.5, 14.98, 50.5, 'right');
  r = { o: r && r.olur, t: await tost(), n: await F(() => __say(21, 35, 41, 47, 54, 15, 17)) };
  bak('karakterin üstüne gelen kalıp kırmızı, yapıştırılmaz', r.o === false && /üstüne geliyor/.test(r.t) && r.n === 0, JSON.stringify(r));
  await tostSil();
  // Fareyle: köşeler sol tık, yapıştırma sağ tık (güney duvarı)
  await F(() => __fanus.alanAyarla({ sablon: null, kose: null, donus: 0 }));
  await dur(42.5, 49.5, -Math.PI / 2, -.3, false);
  const k1 = await tikla(40.5, 15.5, 44.97);
  r = await F(() => { const A = __fanus.alan(); return A.kose && A.kose.p; });
  bak('sol tık ilk köşeyi seçer', k1 && r && r.join() === '40,15,44', JSON.stringify(r));
  await gotur(44.5, 17.5, 44.97);
  r = await oniz();
  bak('ikinci köşeye giderken seçim çerçevesi görünür (5×3×1)', r && r.tip === 'blok' && r.yuk === 3 && r.x === 40 && r.z === 44, JSON.stringify(r));
  await tikla(44.5, 17.5, 44.97);
  r = await F(() => { const A = __fanus.alan(); return A.sablon && [A.sablon.W, A.sablon.H, A.sablon.D, A.sablon.hucre.length / 5]; });
  const t1 = await tost();
  bak('ikinci sol tık kopyalar, ne kopyalandığını söyler', r && r.join() === '5,3,1,15' && /Kopyalandı: 5×3×1/.test(t1), JSON.stringify(r) + ' ' + t1);
  await tostSil();
  await tikla(44.5, 14.98, 47.5, 'right');
  r = await F(() => __say(21, 40, 50, 45, 50, 15, 17));
  bak('sağ tık kalıbı yapıştırır', r === 15, String(r));
  // Dolu yere denk gelen küpler konmaz
  await F(() => { __fanus.alanAyarla({ kose: null }); });
  r = await F(h => { const F = __fanus; __koy(30, 15, 30, 4); const ok = F.alanTikla(h, true, false); return { ok, g: __g(30, 15, 30) }; }, H(32, 14, 30));
  r.e = await F(() => __fanus.el().istem);
  bak('dolu yere denk gelen küp yerinde kalır, ipucu söyler', r.ok && r.g === 4 && /dolu yere/.test(r.e), JSON.stringify(r));
  // Çok büyük alan, boş alan
  r = await F(([a, b]) => { const F = __fanus, once = F.alan().sablon; F.alanTikla(a, false, false); F.alanTikla(b, false, false); return { ayni: F.alan().sablon === once, t: document.getElementById('bildiri').textContent }; }, [H(10, 15, 10), H(27, 15, 12)]);
  bak('16 küpten büyük alan kopyalanmaz', r.ayni && /Alan çok büyük/.test(r.t), r.t);
  r = await F(([a, b]) => { const F = __fanus, once = F.alan().sablon; F.alanTikla(a, false, false); F.alanTikla(b, false, false); return { ayni: F.alan().sablon === once, t: document.getElementById('bildiri').textContent }; }, [H(12, 20, 12), H(14, 22, 14)]);
  bak('boş alan kopyalanmaz, nedeni söylenir', r.ayni && /kopyalanacak bir şey yok/.test(r.t), r.t);
  // Göz değişince yarım kalan seçim unutulur
  r = await F(h => { const F = __fanus; F.alanTikla(h, false, false); const once = !!F.alan().kose; F.elSec(1); F.alanHayalet(h); return { once, sonra: F.alan().kose }; }, H(40, 15, 40));
  bak('başka göze geçince ilk köşe unutulur', r.once && r.sonra === null, JSON.stringify(r));
}

/* ================= 4. Yeni parçalar: yarım küp, köşe merdiven, çit kapısı, açılır pencere ================= */
if (bolum('parca')) {
  console.log('Yeni parçalar');
  await kur();
  await s.click('#oynaBtn'); await s.waitForTimeout(600);
  const YARIM = 32, YUST = 16;
  r = await F(() => { const F = __fanus; return { yarim: F.BLOK.filter(B => B.t === 32).map(B => B.ad), cit: F.BLOK.findIndex(B => B.ad === 'Çit kapısı'), tam: F.YARIM_TAM.length }; });
  bak('çantada sekiz yarım küp ve çit kapısı', r.yarim.length === 8 && r.yarim[0] === 'Yarım tahta' && r.cit > 0 && r.tam === 8, JSON.stringify(r));
  const yTahta = await blokIdAd('Yarım tahta'), yTugla = await blokIdAd('Yarım tuğla'), cit = await blokIdAd('Çit kapısı');
  // Alt yarım: zeminin üstüne
  await dur(32.5, 32.5, 0, -.35, false);
  await sec(yTahta);
  await gotur(34.5, 14.98, 32.5);
  r = await oniz();
  bak('yarım küp önizlemesi alt yarıda, çevrilemez (T ipucu yok)', r && r.hay && r.hay.t === YARIM && r.hay.ust === 0 && r.x === 34 && r.y === 15 && r.olur, JSON.stringify(r));
  await tikla(34.5, 14.98, 32.5, 'right');
  r = [await g(34, 15, 32), await dd(34, 15, 32)];
  bak('zemine sağ tık: alt yarım küp', r[0] === YARIM && r[1] === 0, JSON.stringify(r));
  // Aynı malzemeden yarım küpün üstüne: birleşip tam tahta küp olur
  await gotur(34.5, 15.49, 32.5);
  r = await oniz();
  const birOn = r && r.hay && r.hay.ust;
  await tikla(34.5, 15.49, 32.5, 'right');
  r = [await g(34, 15, 32), await dd(34, 15, 32), await g(34, 16, 32)];
  bak('yarım küpün üstüne aynısı: tam küp olur (önizleme tam küp gösterir)', birOn === 2 && r[0] === TAHTA && r[1] === 0 && r[2] === HAVA, JSON.stringify(r) + ' önizleme ' + birOn);
  await s.keyboard.press('Control+z'); await s.waitForTimeout(250);
  r = [await g(34, 15, 32), await dd(34, 15, 32)];
  bak('geri al: yine yarım küp', r[0] === YARIM && r[1] === 0, JSON.stringify(r));
  // Başka malzemeden yarım küp birleşmez: üstteki küpe alt yarım olarak konur
  await sec(yTugla);
  await gotur(34.5, 15.49, 32.5);
  await tikla(34.5, 15.49, 32.5, 'right');
  r = [await g(34, 15, 32), await dd(34, 15, 32), await g(34, 16, 32), await dd(34, 16, 32)];
  bak('başka malzeme birleşmez: üstüne ayrı yarım küp', r[0] === YARIM && r[1] === 0 && r[2] === YARIM && r[3] === 3, JSON.stringify(r));
  await F(() => { __koy(34, 16, 32, 0); });
  // Üst yarım: bir duvarın yan yüzünün üst yarısına
  await F(() => { __koy(35, 15, 34, 21); __koy(35, 16, 34, 21); });
  await sec(yTahta);
  await gotur(34.98, 15.8, 34.5);
  r = await oniz();
  await tikla(34.98, 15.8, 34.5, 'right');
  const ust = [await g(34, 15, 34), await dd(34, 15, 34)];
  bak('duvarın yan yüzünün üst yarısına: üst yarım küp', r && r.hay && r.hay.ust === 1 && ust[0] === YARIM && ust[1] === YUST, JSON.stringify(ust) + ' ' + JSON.stringify(r && r.hay));
  // Üst yarım küpün altındaki boşluktan zemine bakınca: boş alt yarısına konacak yarım küp onunla birleşir
  await gotur(34.6, 15.02, 34.5);
  r = await oniz();
  bak('üst yarım küpün boş alt yarısına (zemin üstü): önizleme tam küp', r && r.hay && r.hay.ust === 2 && r.x === 34 && r.y === 15 && r.z === 34, JSON.stringify(r && { x: r.x, y: r.y, z: r.z, hay: r.hay }));
  await tikla(34.6, 15.02, 34.5, 'right');
  r = [await g(34, 15, 34), await dd(34, 15, 34)];
  bak('alt ve üst yarım birleşip tam tahta olur', r[0] === TAHTA && r[1] === 0, JSON.stringify(r));
  await F(() => __koy(34, 15, 34, 32, 16));
  // Yürüme: alt yarım küpün üstüne yarım basamakla çıkılır; üst yarım küp tam küp gibi engeldir
  r = await F(() => { const F = __fanus; return { alt: F.yonetBos(34.5, 15, 32.5, 2, true), altUst: F.yonetBos(34.5, 15.5, 32.5, 2, true), ust: F.yonetBos(34.5, 15, 34.5, 2, true), ustUstu: F.yonetBos(34.5, 16, 34.5, 2, true) }; });
  bak('alt yarım: içine girilmez, üstünde (15.5) durulur; üst yarım: gövdeyi engeller, üstünde durulur', !r.alt && r.altUst && !r.ust && r.ustUstu, JSON.stringify(r));
  await F(() => { for (let x = 30; x <= 36; x++) for (let z = 30; z <= 36; z++) for (let y = 15; y <= 17; y++) __koy(x, y, z, 0); __koy(34, 15, 32, 32, 0); __koy(35, 15, 32, 20, 0); });
  await dur(32.5, 32.5, 0, -.2, false);
  r = await F(() => { const ys = __yuru(['w'], 40), k = __fanus.kontrol(); return { ys: ys.filter((v, n) => n % 5 === 4), x: +k.px.toFixed(2), y: k.py }; });
  bak('yürüyerek alt yarım küpe çıkar (15.5), sonra tam küpe (16)', r.ys.includes(15.5) && r.y === 16 && r.x > 35, JSON.stringify(r));
  // Köylü alt yarım küpün üstünde yarım küp aşağıda durur (görünüşte)
  await F(() => { for (let x = 30; x <= 36; x++) for (let z = 30; z <= 36; z++) for (let y = 15; y <= 17; y++) __koy(x, y, z, 0); });

  // Köşe merdivenler
  r = await F(() => {
    const F = __fanus, M = 30, i = (x, y, z) => __i(x, y, z), out = {};
    // Düz: tek merdiven
    __koy(20, 15, 20, M, 0); out.duz = F.merdivenBicim(i(20, 15, 20));
    // Dış köşe: (22,15,22) −z'ye iner (yüksek yanı +z); arkasında (22,15,23) −x'e inen merdiven
    __koy(22, 15, 22, M, 0); __koy(22, 15, 23, M, 2); out.dis = F.merdivenBicim(i(22, 15, 22));
    // İç köşe: (26,15,22) −z'ye iner; önünde (26,15,21) −x'e inen merdiven
    __koy(26, 15, 22, M, 0); __koy(26, 15, 21, M, 2); out.ic = F.merdivenBicim(i(26, 15, 22));
    // Yan yana aynı yönde: köşe olmaz. (30,15,22) −z, arkasında (30,15,23) −x, ama sağında (31,15,22) yine −z... MC kuralı: ub yönündeki komşu aynı yöndeyse düz
    __koy(30, 15, 22, M, 0); __koy(30, 15, 23, M, 2); __koy(29, 15, 22, M, 0); out.yanYana = F.merdivenBicim(i(30, 15, 22));
    // Yükseklikler: dış köşede yalnızca (−u ∩ s) çeyreği yüksek
    const I = i(22, 15, 22);
    out.disYuk = [[.25, .75], [.75, .75], [.25, .25], [.75, .25]].map(([lx, lz]) => F.merdivenYukI(I, lx, lz));
    const J = i(26, 15, 22);
    out.icYuk = [[.25, .75], [.75, .75], [.25, .25], [.75, .25]].map(([lx, lz]) => F.merdivenYukI(J, lx, lz));
    out.duzYuk = [[.5, .75], [.5, .25]].map(([lx, lz]) => F.merdivenYukI(i(20, 15, 20), lx, lz));
    F.uyandir();
    return out;
  });
  bak('tek merdiven düz', r.duz === null, JSON.stringify(r.duz));
  bak('yüksek yanının ardında dik merdiven: dış köşe, çeyrek −x yanında', r.dis && r.dis.tip === 1 && r.dis.sx === 1 && r.dis.sz === 0, JSON.stringify(r.dis));
  bak('alçak yanının önünde dik merdiven: iç köşe', r.ic && r.ic.tip === 2 && r.ic.sx === 1 && r.ic.sz === 0, JSON.stringify(r.ic));
  bak('yan yana aynı yöne inen merdivenler köşe yapmaz', r.yanYana === null, JSON.stringify(r.yanYana));
  bak('dış köşede yalnızca bir çeyrek yüksek, iç köşede üç çeyrek', r.disYuk.join() === '0.5,1,0.5,0.5' && r.icYuk.join() === '1,1,0.5,1' && r.duzYuk.join() === '1,0.5', JSON.stringify([r.disYuk, r.icYuk, r.duzYuk]));
  await F(() => { for (let x = 18; x <= 32; x++) for (let z = 18; z <= 25; z++) __koy(x, 15, z, 0); });

  // Çit kapısı: tek küp, üstünden atlanmaz, E ile açılır
  await dur(32.5, 32.5, 0, -.35, false);
  await sec(cit);
  await gotur(34.5, 14.98, 32.5);
  r = await oniz();
  bak('çit kapısının önizlemesi tek küp', r && r.hay && r.hay.t === KAPI && r.yuk === 1, JSON.stringify(r));
  await tikla(34.5, 14.98, 32.5, 'right');
  r = [await g(34, 15, 32), (await dd(34, 15, 32)) & 12, await g(34, 16, 32)];
  bak('çit kapısı tek küp konur', r[0] === KAPI && r[1] === 8 && r[2] === HAVA, JSON.stringify(r));
  await tostSil();
  r = await F(() => { const F = __fanus, I = __i(34, 15, 32); return { alt: F.kapiAlt(I), es: F.kapiEsi(I), gecer: F.yonetBos(34.5, 15, 32.5, 2, true), ustune: F.yonetBos(34.5, 16, 32.5, 2, true), ustYarim: F.yonetBos(34.5, 16.5, 32.5, 2, true) }; });
  bak('kapalı çit kapısından geçilmez, üstüne çıkılmaz (yarım küp boyu yukarısı da kapalı)', r.alt && r.es === -1 && !r.gecer && !r.ustune && r.ustYarim, JSON.stringify(r));
  r = await F(() => { const ys = __yuru(['w', 'bosluk'], 70), k = __fanus.kontrol(); return { x: +k.px.toFixed(2), y: +k.py.toFixed(2), en: Math.max(...ys) }; });
  bak('zıplayarak da aşılmaz', r.x < 34.2, JSON.stringify(r));
  await dur(32.5, 32.5, 0, -.35, false);
  await gotur(34.5, 15.5, 32.5);
  await s.keyboard.press('e'); await s.waitForTimeout(200);
  r = await F(() => ({ d: __d(34, 15, 32), gecer: __fanus.yonetBos(34.5, 15, 32.5, 2, true) }));
  bak('E çit kapısını açar; açıkken geçilir', (r.d & 16) && r.gecer, JSON.stringify(r));
  r = await F(() => { const ys = __yuru(['w'], 60), k = __fanus.kontrol(); return { x: +k.px.toFixed(2), y: k.py }; });
  bak('açık çit kapısından yürüyerek geçer', r.x > 35 && r.y === 15, JSON.stringify(r));
  r = await F(() => { const F = __fanus; F.koyKur && 0; return F.yonetBos(34.5, 16, 32.5, 2, true); });
  // Koyun çit kapısının üstüne çıkamaz
  r = await F(() => { const F = __fanus, I = __i(34, 16, 32); return { koyun: F.durulur ? F.durulur(I, 1) : null }; });
  if (r.koyun !== null) bak('koyun çit kapısının üstünde duramaz', r.koyun === false, JSON.stringify(r));

  // Pencere: E ile açılır, kapanır; kayıtta kalır
  await F(() => { for (let x = 36; x <= 40; x++) for (let y = 15; y <= 17; y++) __koy(x, y, 38, 23, 1); __koy(38, 16, 38, 26, 0); });
  await dur(38.5, 35.5, Math.PI / 2, -.1, false);
  await gotur(38.5, 16.5, 37.98);
  await bekleKi(() => /Pencereyi aç/.test(__fanus.el().istem), 3000);
  r = await el();
  bak('pencereye bakınca ipucu: E Pencereyi aç', /Pencereyi aç/.test(r.istem), r.istem);
  await s.keyboard.press('e'); await s.waitForTimeout(250);
  r = await F(() => ({ d: __d(38, 16, 38), yuz: __fanus.pencereYuz(__i(38, 16, 38)) }));
  bak('E pencereyi açar; kanatlar açandan öteye (duvar z boyunca: yüz ±z)', (r.d & 16) && !(r.d & 32) && r.yuz.join() === '0,1', JSON.stringify(r));
  r = await F(() => { const v = __fanus.durum(); __koy(38, 16, 38, 26, 0); const ok = __fanus.yukle(v); return { ok, d: __d(38, 16, 38) }; });
  bak('açık pencere kayıtta açık kalır', r.ok !== false && (r.d & 16), JSON.stringify(r));
  if (!(await F(() => !!__fanus.kontrol()))) { await s.click('#oynaBtn'); await s.waitForTimeout(600); }      // yükleme oyunu bitirir
  await dur(38.5, 35.5, Math.PI / 2, -.1, false);
  await gotur(38.5, 16.5, 37.98);
  await s.keyboard.press('e'); await s.waitForTimeout(250);
  r = await dd(38, 16, 38);
  bak('E yine kapatır', !(r & 16), String(r));
  // Kopyalama (C): yarım küp çeşidi, çit kapısı
  await F(() => { __koy(36, 15, 36, 32, 5 | 16); __koy(37, 15, 36, 31, 8 | 2); });
  await dur(36.5, 33.5, Math.PI / 2, -.2, false);
  await gotur(36.5, 15.7, 35.98);
  await s.keyboard.press('c'); await s.waitForTimeout(200);
  r = await el();
  const cKumtasi = await blokIdAd('Yarım kumtaşı');
  bak('C yarım küpün malzemesini alır (yarım kumtaşı)', r.gozler[r.secili] === cKumtasi, r.gozler[r.secili] + ' / ' + cKumtasi);
  await gotur(37.5, 15.5, 35.98);
  await s.keyboard.press('c'); await s.waitForTimeout(200);
  r = await el();
  bak('C çit kapısını alır', r.gozler[r.secili] === cit, r.gozler[r.secili] + ' / ' + cit);
  // Alan kopyala: yarım küp (üst yarı) ve açık pencere olduğu gibi
  r = await F(() => {
    const F = __fanus, H = (x, y, z) => ({ x, y, z, bx: x, by: y + 1, bz: z, hava: false });
    __koy(38, 16, 38, 26, 16);
    F.alanAyarla({ sablon: null, kose: null, donus: 0 });
    F.alanTikla(H(36, 15, 36), false, false); F.alanTikla(H(38, 16, 38), false, false);
    const ok = F.alanTikla({ x: 46, y: 14, z: 46, bx: 46, by: 15, bz: 46, hava: false }, true, false);
    // kalıp 3×2×3 → köşe (45, 15, 45)
    return { ok, yarim: [__g(45, 15, 45), __d(45, 15, 45)], pencere: [__g(47, 16, 47), __d(47, 16, 47)], cit: [__g(46, 15, 45), __d(46, 15, 45)] };
  });
  bak('alan kopyası yarım küpü, çit kapısını, açık pencereyi olduğu gibi taşır', r.ok && r.yarim.join() === '32,21' && r.pencere.join() === '26,16' && r.cit[0] === KAPI && (r.cit[1] & 12) === 8, JSON.stringify(r));
}

/* ================= 5. Harita (M) ve eve dönüş (H) ================= */
if (bolum('harita')) {
  console.log('Harita ve eve dönüş');
  await kur();
  await s.click('#oynaBtn'); await s.waitForTimeout(800);
  r = await F(() => __fanus.harita());
  bak('oynarken sağ üstte harita görünür', r.acik && r.gorunur, JSON.stringify(r));
  await dur(32.5, 32.5, 0, -.3, false);
  await s.waitForTimeout(300); await kareBekle();
  // Haritanın ortası (fanusun ortası) dolu; köşesi (dairenin dışı) boş
  r = await F(() => { const c = document.getElementById('harita'), x = c.getContext('2d'), S = c.width, o = x.getImageData(S / 2, S / 2, 1, 1).data, k = x.getImageData(2, 2, 1, 1).data; return { orta: [...o], kose: [...k] }; });
  bak('harita yuvarlak: ortası çizili, köşesi boş', r.orta[3] > 200 && r.kose[3] === 0, JSON.stringify(r));
  // Dönüşüm: bakılan yön yukarıda, sağ sağda
  r = await F(() => { const F = __fanus, k = F.kontrol(), T = F.haritaDonusum(k.bakY), b = T.P(k.px, k.pz), on = T.P(k.px + Math.cos(k.bakY) * 5, k.pz + Math.sin(k.bakY) * 5), sag = T.P(k.px - Math.sin(k.bakY) * 5, k.pz + Math.cos(k.bakY) * 5); return { yukari: on[1] < b[1] - 10 && Math.abs(on[0] - b[0]) < .01, sag: sag[0] > b[0] + 10 && Math.abs(sag[1] - b[1]) < .01 }; });
  bak('haritada baktığın yön yukarıda, sağın sağda', r.yukari && r.sag, JSON.stringify(r));
  await F(() => { const k = __fanus.kontrol(); k.bakY = 1.1; });
  r = await F(() => { const F = __fanus, k = F.kontrol(), T = F.haritaDonusum(k.bakY), b = T.P(k.px, k.pz), on = T.P(k.px + Math.cos(k.bakY) * 5, k.pz + Math.sin(k.bakY) * 5); return on[1] < b[1] - 10; });
  bak('dönünce harita da döner (yön yine yukarıda)', r, String(r));
  await s.keyboard.press('m'); await s.waitForTimeout(200);
  r = await F(() => ({ h: __fanus.harita(), t: JSON.parse(localStorage.getItem('fanus3b.tercih')).harita }));
  bak('M haritayı gizler, tercih saklanır', !r.h.gorunur && !r.h.acik && r.t === 0, JSON.stringify(r));
  await s.keyboard.press('m'); await s.waitForTimeout(200);
  r = await F(() => __fanus.harita());
  bak('M yine gösterir', r.gorunur, JSON.stringify(r));
  // Ev yokken H
  await tostSil();
  await s.keyboard.press('h'); await s.waitForTimeout(200);
  r = await tost();
  bak('ev yokken H ne yapılacağını söyler', /Henüz bir evin yok/.test(r), r);
  // Yatağa yat: orası ev olur
  await F(() => { const F = __fanus; F.nesneKoy(F.ESYA_NO.yatak, 30, 15, 30, 0, 0); F.uyandir(); });
  await dur(29.5, 30.5, 0, -.3, false);
  r = await F(() => __fanus.el().istem);
  await s.keyboard.press('e'); await s.waitForTimeout(300);
  r = await F(() => ({ ev: __fanus.benEv(), otur: !!__fanus.kontrol().otur, et: __fanus.el().istem }));
  bak('yatağa yatınca orası evin olur (bildirir)', r.ev && r.otur && /Evin burası oldu/.test(r.et), JSON.stringify(r));
  const ev = r.ev;
  await s.keyboard.press('e'); await s.waitForTimeout(200);
  // Uzağa git, H
  await dur(44.5, 44.5, 0, -.3, false);
  await tostSil();
  await s.keyboard.press('h'); await s.waitForTimeout(300);
  r = await F(() => { const k = __fanus.kontrol(); return { p: [k.px, k.py, k.pz], t: document.getElementById('bildiri').textContent, gecis: document.getElementById('uykuPerde').classList.contains('gecis') }; });
  bak('H seni yatağının yanına götürür', Math.abs(r.p[0] - ev[0]) < .01 && Math.abs(r.p[2] - ev[2]) < .01 && Math.abs(r.p[1] - ev[1]) < .01 && /Eve döndün/.test(r.t) && r.gecis, JSON.stringify(r));
  // Haritada ev işareti: evin haritadaki yerinde kırmızımsı (karakter başka yerdeyken: okun altında kalmasın)
  await dur(44.5, 44.5, 0, -.3, false);
  await s.waitForTimeout(300); await kareBekle();
  r = await F(() => { const F = __fanus, k = F.kontrol(), T = F.haritaDonusum(k.bakY), e = F.benEv(), q = T.P(e[0], e[2]), x = document.getElementById('harita').getContext('2d'); let kir = 0; for (let dy = -5; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const p = x.getImageData(Math.round(q[0]) + dx, Math.round(q[1]) + dy, 1, 1).data; if (p[0] > 200 && p[1] < 120 && p[2] < 100) kir++; } return kir; });
  bak('haritada evin işareti var', r > 3, String(r));
  // Kayıtta kalır
  r = await F(() => { const v = __fanus.durum(); __fanus.benEv(null); const ok = __fanus.yukle(v); return { ok, ev: __fanus.benEv(), bev: v.bev }; });
  bak('ev kayıtta kalır', r.ok !== false && r.ev && Math.abs(r.ev[0] - ev[0]) < .02 && Math.abs(r.ev[2] - ev[2]) < .02, JSON.stringify(r));
  if (!(await F(() => !!__fanus.kontrol()))) { await s.click('#oynaBtn'); await s.waitForTimeout(600); }
  // Ev yeri dolarsa H yakındaki boş yere götürür
  await F(([x, y, z]) => { __koy(Math.floor(x), Math.round(y), Math.floor(z), 21); __koy(Math.floor(x), Math.round(y) + 1, Math.floor(z), 21); }, ev);
  await dur(44.5, 44.5, 0, -.3, false);
  await s.keyboard.press('h'); await s.waitForTimeout(300);
  r = await F(() => { const F = __fanus, k = F.kontrol(); return { p: [k.px, k.py, k.pz], bos: F.yonetBos(k.px, k.py, k.pz, 2, false) }; });
  bak('ev yeri dolmuşsa yakındaki boş yere', r.bos && Math.hypot(r.p[0] - ev[0], r.p[2] - ev[2]) < 4, JSON.stringify(r));
  await F(([x, y, z]) => { __koy(Math.floor(x), Math.round(y), Math.floor(z), 0); __koy(Math.floor(x), Math.round(y) + 1, Math.floor(z), 0); }, ev);
  // Yatak yoksa: kapısını kapattığın evin içi
  r = await F(() => {
    const F = __fanus;
    F.benEv(null);
    for (const o of F.koy().nesneler.slice()) F.nesneKaldir(o);
    // oda: x 40..44, z 20..24, kapı (42, 15..16, 20) −z'ye bakar
    for (let y = 15; y <= 17; y++) for (let z = 20; z <= 24; z++) for (let x = 40; x <= 44; x++) if (x === 40 || x === 44 || z === 20 || z === 24) __koy(x, y, z, 21, 0);
    for (let z = 20; z <= 24; z++) for (let x = 40; x <= 44; x++) __koy(x, 18, z, 21, 0);
    __koy(42, 15, 20, 31, 4); __koy(42, 16, 20, 31, 4);
    F.uyandir(); F.kapilarBak(true);
    return F.evYeri(true);
  });
  bak('yatak yokken ev: kapısı kapalı evinin içi (kapının iç yanı)', r && r[0] === 42.5 && r[2] === 21.5 && r[1] === 15, JSON.stringify(r));
  // Köylüyü yönetirken H olmaz
  r = await F(() => { const F = __fanus; F.yonetBitir(); const c = F.yuruyenBirak(0, 30, 30, 15, 0); c.yas = F.YAS_ERGEN + 100; F.yonetBasla({ tip: 'yuruyen', c }); document.getElementById('bildiri').hidden = true; F.yonetEveDon(); return document.getElementById('bildiri').textContent; });
  bak('köylüyü yönetirken H: yalnızca kendi karakterinle', /yalnızca kendi karakterinle/.test(r), r);
  await F(() => __fanus.yonetBitir());
  r = await F(() => __fanus.harita());
  bak('oyundan çıkınca harita gizlenir', !r.gorunur, JSON.stringify(r));
}

/* ================= 6. Kayıt uyumu: 0.9'un kaydı 0.8.2'de açılır ================= */
if (bolum('uyum')) {
  console.log('Kayıt uyumu');
  await kur();
  const kayit9 = await F(() => {
    const F = __fanus;
    __koy(30, 15, 30, 32, 3); __koy(31, 15, 30, 32, 6 | 16); __koy(32, 15, 30, 31, 8 | 1); __koy(33, 16, 30, 26, 16 | 32); __koy(33, 15, 30, 21, 0); __koy(34, 15, 30, 30, 0); __koy(34, 15, 31, 30, 2);
    F.benEv([28.5, 15, 28.5]);
    const v = F.durum();
    return JSON.parse(JSON.stringify(v));
  });
  // Aynı kayıt 0.9'da geri açılır: hepsi yerinde
  r = await F(v => { const F = __fanus, ok = F.yukle(v); return { ok, y1: [__g(30, 15, 30), __d(30, 15, 30)], y2: [__g(31, 15, 30), __d(31, 15, 30)], cit: [__g(32, 15, 30), __d(32, 15, 30)], pen: [__g(33, 16, 30), __d(33, 16, 30)], ev: F.benEv() }; }, kayit9);
  bak('0.9 kaydı 0.9\'da olduğu gibi açılır (yarım küpler, çit kapısı, açık pencere, ev)', r.ok !== false && r.y1.join() === '32,3' && r.y2.join() === '32,22' && r.cit.join() === '31,9' && r.pen.join() === '26,48' && r.ev && r.ev[0] === 28.5, JSON.stringify(r));
  const ESKI82 = new URL('./eski/Fanus-0.8.2.html', import.meta.url).pathname;
  const bg = await b.newContext({ viewport: { width: 1000, height: 700 } });
  await bg.addInitScript(() => { try { localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: [], gordu: 1, surum: '0.8.2' })); } catch (_) {} });
  const s8 = await bg.newPage(), h8 = [];
  s8.on('pageerror', e => h8.push(e.message)); s8.on('console', m => { if (m.type() === 'error') h8.push(m.text()); });
  await s8.goto('file://' + ESKI82 + '#test');
  await s8.waitForFunction(() => window.__fanus && window.__fanus.say().yuz > 0, null, { timeout: 60000 });
  r = await s8.evaluate(v => { const F = __fanus, NX = F.NX, SY = NX * F.NZ, G = (x, y, z) => F.g[y * SY + z * NX + x], ok = F.yukle(v); for (let q = 0; q < 30; q++) F.adim(1); return { ok, y1: G(30, 15, 30), y2: G(31, 15, 30), cit: G(32, 15, 30), pen: G(33, 16, 30), ciz: F.ciz() }; }, kayit9);
  await s8.waitForTimeout(1500);
  bak('0.9 kaydı 0.8.2\'de hatasız açılır: yarım küpler boşluk, çit kapısı kapı, pencere yerinde', r.ok !== false && r.y1 === HAVA && r.y2 === HAVA && r.cit === KAPI && r.pen === PENCERE && r.ciz === 0 && h8.length === 0, JSON.stringify(r) + ' ' + h8.slice(0, 2).join(' | '));
  await bg.close();
}

console.log('\nkonsol hataları: ' + hatalar.length + (hatalar.length ? '\n' + hatalar.slice(0, 8).join('\n') : ''));
console.log(`\nyeni9: ${gecen} geçti, ${kalan} kaldı`);
await b.close();
process.exit(kalan || hatalar.length ? 1 : 0);
