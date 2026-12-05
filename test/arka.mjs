// Sayfayı başka bir GL arka ucuyla açar: gölgelendiriciler orada da derleniyor mu, çizim hatasız mı?
// 0.9: yarım küpler ve çit kapısı (malzeme sırasında), köşe merdivenler, açık pencere, üst yarım küp; oynarken yarı saydam önizleme, alan kalıbı, harita, seyrelme.
// 0.8: merdivenler ve kilitli kapı (malzemelerin arasında), açılan kapı kanadı, oyuncunun karakteri ve başının üstündeki işaret, sulanmış ekin.
// 0.7: sürülen sandal (açılı kutular, açılmış yelken), sandaldan olta ve çekilen balık, yerine kayan sandal da çizilir.
// 0.6'nın yeni çizim yolları da sahneye konur: kar örtüsü, ince su tabakası ve yağmur damlası, yeni malzemeler, yeni eşyalar, gözünden bakarken olta.
// Kullanım (sanal ekranda): xvfb-run -a node test2/arka.mjs <swiftshader|gl|gles|varsayilan> <sayfa> [görüntü]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const [arka, yol, resim] = process.argv.slice(2);
const args = ['--no-sandbox', '--ignore-gpu-blocklist', '--window-size=1100,760', '--enable-unsafe-swiftshader'];
if (arka !== 'varsayilan') args.push('--use-gl=angle', '--use-angle=' + arka);
const t = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: false, args });
const b = await t.newContext({ viewport: null });
const s = await b.newPage();
const hatalar = []; s.on('pageerror', e => hatalar.push(e.message)); s.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') hatalar.push(m.type() + ': ' + m.text().slice(0, 300)); });
await s.goto('file://' + yol + '#test');
await s.waitForTimeout(3000);
const r = await s.evaluate(() => {
  const k = document.getElementById('dunya'), gl = k.getContext('webgl2');
  if (!gl) return { yok: true };
  const F = __fanus, g = F.g, d = F.d, NX = F.NX, SY = NX * F.NZ, dbg = gl.getExtension('WEBGL_debug_renderer_info');
  F.ayarla({ zamanAkar: false, gun: .45, havaAcik: false });
  // Yeni çizim yolları için sahne: düz bir alan; bir ev, kar, ince su, gölet, otuz malzeme, bütün eşyalar
  const kk = F.koy();
  for (const o of kk.nesneler.slice()) F.nesneKaldir(o);
  for (const y of kk.yapilar.slice()) F.yapiKaldir(y);
  for (let z = 10; z < 54; z++) for (let x = 10; x < 54; x++) for (let y = 1; y < F.NY - 1; y++) { const i = y * SY + z * NX + x; if (F.ic[i]) { g[i] = y <= 14 ? 4 : 0; d[i] = 0; } }
  const ev = F.yapiKoy(F.YAPI_NO.ev, 14, 15, 14, 0);
  for (let x = 24; x < 30; x++) for (let z = 26; z < 29; z++) { g[15 * SY + z * NX + x] = 28; d[15 * SY + z * NX + x] = (x + z) & 3; }      // kar örtüsü, dört kalınlık
  g[22 * SY + 27 * NX + 26] = 28;                                                                                                     // düşen kar tanesi
  for (let x = 31; x < 36; x++) for (let z = 26; z < 29; z++) { g[15 * SY + z * NX + x] = 3; d[15 * SY + z * NX + x] = 4; }             // ince su tabakası
  g[21 * SY + 27 * NX + 33] = 3; d[21 * SY + 27 * NX + 33] = 4;                                                                       // yağmur damlası
  for (let x = 40; x < 45; x++) for (let z = 25; z < 30; z++) { g[14 * SY + z * NX + x] = 3; g[13 * SY + z * NX + x] = 3; }             // gölet (olta için)
  F.BLOK.forEach((B, n) => { const x = 24 + (n % 15), z = 30 + ((n / 15) | 0), i = 15 * SY + z * NX + x; g[i] = B.t; d[i] = B.v; });   // otuz malzeme
  for (let x = 14; x < 50; x++) for (let y = 15; y < 18; y++) g[y * SY + 50 * NX + x] = 21;                                              // asılacak eşyalar için duvar
  let esya = 0, x = 14, z = 34;
  F.ESYA_T.forEach((T, n) => {
    if (T.gizli || T.yuzer) return;
    if (T.duvar) { if (F.nesneKoy(n, 16 + esya, 16, 49, 0, 0)) esya++; return; }
    if (x + T.en[0] > 50) { x = 14; z += 3; }
    if (F.nesneKoy(n, x, 15, z, 0, 0)) esya++;
    x += T.en[0] + 1;
  });
  kk.yuruyenler.length = 0;
  const koylu = F.yuruyenBirak(0, 38, 27, 15); koylu.yas = F.YAS_ERGEN + 10;
  F.uyandir();
  F.ciz(); const e1 = F.ciz();
  F.ayarla({ gun: .95 }); const e2 = F.ciz(); F.ayarla({ gun: .45 });
  F.catiAyarla(true); const e3 = F.ciz(); F.catiAyarla(false);
  // Köylüyü yönet: arkasından, sonra gözünden; gözünden bakarken olta (denize dönük) ve gösterilen küpün çerçevesi
  const c = koylu;
  let e4 = -1, e5 = -1, e6 = -1, e7 = -1, olta = false, kay = false;
  if (c) {
    F.yonetBasla({ tip: 'yuruyen', c }); F.yonetAdim(); e4 = F.ciz();
    const K = F.kontrol();
    document.getElementById('yonetBakis').click();
    K.px = 38.4; K.pz = 27.5; K.py = 15; K.bakY = 0; K.bakE = -.2;      // göletin kıyısı, suya dönük
    F.yonetOlta();
    olta = !!K.olta;
    K.hedef = { x: Math.floor(K.px) + 1, y: Math.floor(K.py) - 1, z: Math.floor(K.pz), bx: Math.floor(K.px) + 1, by: Math.floor(K.py), bz: Math.floor(K.pz), hava: false, uzak: false };
    F.kare(16.7); e5 = F.ciz();
    // 0.7: gölette sandal. Sürülürken (yatmış, yelkeni açılmış), sandaldan olta atılmış ve balık çekilirken; sonra bırakılmış, yerine kayarken
    const sd = F.nesneKoy(F.ESYA_NO.sandal, 42, 15, 26, 0, 0);
    if (sd) {
      F.tekneBin(sd);
      const tb = K.tekne; tb.yal = .15; tb.bur = .05; tb.yel = .5; tb.a += .4;
      F.yonetOlta();
      if (K.olta) { K.olta.vurdu = 30; K.olta.tuttu = true; }
      F.kare(16.7); e6 = F.ciz();
      document.getElementById('yonetBakis').click(); F.kare(16.7); e6 = e6 || F.ciz();
      F.yonetBitir();
      F.kare(16.7); e7 = F.ciz();
      kay = !!(F.koy().nesneler.find(o => F.ESYA_T[o.k].yuzer) || {}).kay;
    } else F.yonetBitir();
  }
  // 0.8: açık kilitli kapı ve önünde oyuncunun karakteri (kanat açılırken), sulanmış ekin; sonra karakter bırakılır (başının üstünde işaret)
  let e8 = -1, e9 = -1, ben = false, kanat = 0;
  {
    g[15 * SY + 22 * NX + 20] = F.KAPI; g[16 * SY + 22 * NX + 20] = F.KAPI; d[15 * SY + 22 * NX + 20] = d[16 * SY + 22 * NX + 20] = F.KAPI_ACIK | F.KAPI_YAN;      // açık kapı (0.8.1: elle açılır)
    g[14 * SY + 22 * NX + 22] = 15; F.ekinEk(15 * SY + 22 * NX + 22, 0, true); F.ekinSula(15 * SY + 22 * NX + 22);
    F.oyna();
    const K = F.kontrol();
    ben = !!K && K.c.ben === true;
    if (K) { K.px = 20.5; K.pz = 21.0; K.py = 15; K.bakY = Math.PI / 2; K.bakE = -.2; K.ilk = true; }
    F.ciz();
    for (let q = 0; q < 6; q++) { F.kare(16.7); e8 = Math.max(e8, F.ciz()); }
    kanat = Math.max(0, ...F.kapi().aci.map(q => q[1]));      // malzeme sırasındaki kapı kapalı durur; karakterin önündeki açık
    F.yonetBitir();
    F.kare(16.7); e9 = F.ciz();
  }
  // 0.9: köşe merdiven, üst yarım küp, açık pencere (malzeme sırasında yarım küpler ve çit kapısı da var); oynarken yarı saydam önizleme,
  // alan kalıbının önizlemesi, harita ve göze yakın seyrelme (yarı saydam kutular gölge geçişinde atlanır)
  let e10 = -1, e11 = -1, e12 = -1, yariSaydam = 0, harita = false, silik = 0, kopek = false;
  {
    const I = (x, y, z) => y * SY + z * NX + x;
    g[I(30, 15, 20)] = F.MERDIVEN; d[I(30, 15, 20)] = 0; g[I(30, 15, 21)] = F.MERDIVEN; d[I(30, 15, 21)] = 2;      // dış köşe
    g[I(33, 15, 20)] = F.MERDIVEN; d[I(33, 15, 20)] = 4; g[I(33, 15, 19)] = F.MERDIVEN; d[I(33, 15, 19)] = 4 | 2;  // iç köşe
    for (let x = 35; x <= 39; x++) for (let y = 15; y <= 17; y++) { g[I(x, y, 20)] = 23; d[I(x, y, 20)] = 1; }
    g[I(37, 16, 20)] = 26; d[I(37, 16, 20)] = F.PENCERE_ACIK;                                                       // açık pencere
    g[I(36, 16, 21)] = F.YARIM; d[I(36, 16, 21)] = 3 | F.YARIM_UST;                                                 // üst yarım küp
    F.uyandir();
    F.oyna();
    const K = F.kontrol();
    if (K) {
      K.px = 31.5; K.pz = 25.5; K.py = 15; K.bakY = -Math.PI / 2; K.bakE = -.3; K.ilk = true; K.imlec = null;
      F.cantaKoy('b30');
      K.hedef = { x: 31, y: 14, z: 23, bx: 31, by: 15, bz: 23, hava: false, uzak: false, yy: 1 };
      F.kare(16.7); e10 = F.ciz(); yariSaydam = F.yariSaydam(); silik = F.kamSilik();
      F.cantaKoy('alan');
      F.alanAyarla({ sablon: { W: 2, H: 2, D: 2, hucre: [0, 0, 0, 21, 0, 1, 0, 0, 30, 1, 0, 1, 0, 32, 3, 1, 1, 1, 26, 16], esya: [] }, kose: null, donus: 1 });
      F.kare(16.7); e11 = F.ciz(); harita = F.harita().gorunur;
      F.alanAyarla({ sablon: null });
      // 1.0: dört mevsim; yanında köpek, yerde yumurta, kırkılmış koyun, atkılı köylü
      kopek = !!F.kopekBul();
      F.urun({ yumurta: [{ i: 15 * 4096 + 27 * 64 + 31, ox: .1, oz: 0, yas: 3 }] });
      for (const c of F.koy().yuruyenler) { if (c.tur === 1) c.yun = 0; if (c.tur === 0 && !c.ben) c.atki = 2; }
      e12 = 0;
      for (const m of [0, 1, 2, 3]) { F.mevsim({ sec: m }); F.kare(16.7); e12 = Math.max(e12, F.ciz()); }
      F.mevsim({ sec: 0 });
      F.yonetBitir();
    }
  }
  const p = new Uint8Array(4); F.ciz(); gl.readPixels(k.width >> 1, (k.height * .5) | 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p);
  return { surucu: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '?', surum: gl.getParameter(gl.VERSION), kayip: gl.isContextLost(), hatalar: [e1, e2, e3, e4, e5, e6, e7, e8, e9, e10, e11, e12], kopek, yariSaydam, harita, silik: +silik.toFixed(2), olta, kay, ben, kanat, malzeme: F.BLOK.length, esya, ev, piksel: Array.from(p), yok: !document.getElementById('yok').hidden, say: { yuz: F.say().yuz, kutu: F.say().kutu } };
});
console.log(arka, JSON.stringify(r));
if (hatalar.length) console.log(hatalar.slice(0, 8).join('\n'));
if (resim) await s.screenshot({ path: resim });
await t.close();
