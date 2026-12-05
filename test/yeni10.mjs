// 1.0: seni izleyen köpek, tavuktan yumurta, koyundan yün (kışın atkı), mevsimler.

// Kullanım: node test2/yeni10.mjs [sayfa]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const SAYFA = process.argv[2] || '/home/claude/fanus/dist/Fanus.html';
const BOLUM = process.env.BOLUM || "";      // yalnızca bu bölümler (virgülle): kopek,yumurta,yun,atki,mevsim,arayuz,kayit
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const bag = await b.newContext({ viewport: { width: 1100, height: 720 }, deviceScaleFactor: 1 });
await bag.addInitScript(() => { try { if (!localStorage.getItem('fanus3b.tercih')) localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: Array.from({ length: 32 }, (_, n) => n), gordu: 1, surum: '1.0.0' })); } catch (_) {} });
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
const kopek = () => F(() => { const F = __fanus, kp = F.kopekBul(), k = F.kontrol(), n = F.koy().yuruyenler.filter(c => c.tur === 3).length; if (!kp) return { n }; const px = k ? k.px : 0, pz = k ? k.pz : 0; return { n, du: +Math.hypot(kp.x + .5 - px, kp.z + .5 - pz).toFixed(2), durum: kp.durum, kayip: kp.kayip | 0 }; });
const oyna = async () => { await F(() => document.getElementById('oynaBtn').click()); await s.waitForTimeout(500); };
// Yanına canlı koyar: tür, x, z (y = 15), yaş (verilmezse yetişkin)
const canliKoy = (tur, x, z, yas) => F(([tur, x, z, yas]) => { const F = __fanus, c = F.yuruyenBirak(tur, x, z, 15, 0); if (yas !== null) c.yas = yas; return F.koy().yuruyenler.indexOf(c); }, [tur, x, z, yas === undefined ? null : yas]);

/* ================= Açılış: 0.9'dan gelene yenilikler ================= */
if (bolum('arayuz')) {
  const bg = await b.newContext({ viewport: { width: 1100, height: 720 } });
  await bg.addInitScript(() => { try { localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: Array.from({ length: 32 }, (_, n) => n), gordu: 1, surum: '0.9.0' })); } catch (_) {} });
  const sg = await bg.newPage();
  await sg.goto('file://' + SAYFA);
  let yazi = '';
  for (let q = 0; q < 160 && !/Mevsimler dönüyor/.test(yazi); q++) { await sg.waitForTimeout(250); yazi = await sg.evaluate(() => { const e = document.getElementById('bildiri'); return e ? e.textContent : ''; }).catch(() => ''); }
  bak('0.9\'dan gelene 1.0 ve sonraki yenilikler (Oyna anlatılmaz)', /Fanus 1\.\d+\.\d+/.test(yazi) && /Mevsimler dönüyor.*köpek.*Kışın göl/.test(yazi) && !/Oyna düğmesi/.test(yazi), yazi.slice(0, 200));
  await bg.close();
}

await kur();

/* ================= 1. Köpek ================= */
if (bolum('kopek')) {
  console.log('\n— Köpek —');
  await oyna();
  r = await kopek();
  bak('Oyna: köpek karakterin yanında belirir (bir tane)', r.n === 1 && r.du < 4.5, JSON.stringify(r));
  await F(() => { __fanus.yonetBitir(); document.getElementById('oynaBtn').click(); }); await s.waitForTimeout(400);
  r = await kopek();
  bak('yeniden Oyna: ikinci köpek gelmez', r.n === 1, JSON.stringify(r));
  await F(() => __fanus.kopekSoyle());      // 1.3: köpek serbest gelir; buradaki sınamalar G ile peşine takılmış köpek içindir
  const bas0 = await F(() => { const k = __fanus.kontrol(); return [k.px, k.pz]; });
  await dur(bas0[0] + 13, bas0[1] + 2, 0, -.3);
  await adimla(3);
  const u0 = (await kopek()).du, iz = [];
  for (let q = 0; q < 35; q++) { await adimla(20); iz.push((await kopek()).du); }
  bak('(G ile peşindeyken) uzaklaşınca yürüyerek peşinden gelir (sıçramadan)', u0 > 7 && iz[iz.length - 1] < 3.6 && !iz.some((v, q) => q && iz[q - 1] - v > 3), u0 + ' → ' + iz.join(','));
  await adimla(120);
  r = await kopek();
  bak('yanına varınca oturur', r.durum === 2, JSON.stringify(r));
  await dur(16.5, 48.5, 0, -.3); await adimla(3);
  r = await kopek();
  bak('çok uzaklaşınca (on altı küp) yanında belirir', r.du < 4.5, JSON.stringify(r));
  // Duvarın ardı: yol yok
  await F(() => { for (let z = 8; z < 56; z++) for (let y = 15; y < 19; y++) __koy(30, y, z, 4); });
  await dur(26.5, 30.5, 0, -.3); await adimla(200);
  await dur(36.5, 30.5, 0, -.3);
  let t = 0; for (; t < 30; t++) { await adimla(20); r = await kopek(); if (r.du < 4.5) break; }
  bak('aşılmaz duvarın ardındaysan yanında belirir', r.du < 4.5, (t * 20) + ' adım ' + JSON.stringify(r));
  await F(() => { for (let z = 8; z < 56; z++) for (let y = 15; y < 19; y++) __koy(30, y, z, 0); });
  await adimla(200);
  r = await F(() => { const e = __fanus.yonetIsNe(); return e && e.ad; });
  bak('E: Köpeği sev', r === 'Köpeği sev', r);
  await F(() => __fanus.yonetIs());
  r = await F(() => { const kp = __fanus.kopekBul(); return { kalp: kp.kalp, durum: kp.durum }; });
  bak('sevilince kalpler çıkar, oturur', r.kalp > 100 && r.durum === 2, JSON.stringify(r));
  await s.waitForTimeout(1200);
  r = await F(() => ({ k: __fanus.kesifler().includes(32), t: document.getElementById('bildiri').textContent }));
  bak('keşif: Can dostu', r.k, JSON.stringify(r));
  // Köylü ve köpek yan yana: E köylüyle konuşur (köpek E'yi kapmaz)
  {
    const k0 = await F(() => { const k = __fanus.kontrol(); return [k.px, k.pz]; });
    await canliKoy(0, Math.floor(k0[0]) + 1, Math.floor(k0[1]));
    await adimla(2);
    r = await F(() => { const e = __fanus.yonetIsNe(); return e && e.ad; });
    bak('köylü yanındayken E köylüyle konuşur', r === 'Konuş', r);
    await F(() => { const F = __fanus, y = F.koy().yuruyenler; for (let n = y.length - 1; n >= 0; n--) if (y[n].tur === 0 && !y[n].ben) y.splice(n, 1); });
  }
  await F(() => { const kp = __fanus.kopekBul(); __koy(kp.x, kp.y, kp.z, 9); });
  await adimla(2);
  r = await kopek();
  bak('lava düşen köpek ölmez, sahibinin yanına kaçar', r.n === 1 && r.du < 4.5, JSON.stringify(r));
  await F(() => { for (let z = 8; z < 56; z++) for (let x = 8; x < 56; x++) if (__g(x, 15, z) === 9) __koy(x, 15, z, 0); });
  // Sandal: sen sandaldayken kıyıda oturup bekler (yanına ışınlanmaz)
  r = await F(() => { const F = __fanus, k = F.kontrol(), kp = F.kopekBul(); k.tekne = { sahte: 1 }; const x0 = kp.x, z0 = kp.z; k.px += 8; for (let q = 0; q < 30; q++) F.kopekBak(kp); const sonuc = { durum: kp.durum, kipirdadi: kp.x !== x0 || kp.z !== z0 }; k.tekne = null; k.px -= 8; return sonuc; });
  bak('sen sandaldayken köpek kıyıda oturup bekler', r.durum === 2 && !r.kipirdadi, JSON.stringify(r));
  // Eve dön (H): köpek de gelir
  r = await F(() => { const F = __fanus; F.benEv([20.5, 15, 20.5]); document.getElementById('bildiri').hidden = true; F.yonetEveDon(); return true; });
  await s.waitForTimeout(1300);
  r = await F(() => { const F = __fanus, kp = F.kopekBul(), k = F.kontrol(); return { du: +Math.hypot(kp.fx - k.px, kp.fz - k.pz).toFixed(2), p: [+k.px.toFixed(1), +k.pz.toFixed(1)] }; });
  bak('H ile eve dönünce köpek de yanında belirir', r.du < 4.5, JSON.stringify(r));
  // Gece, sen yönetmezken: yanında uzanır
  await F(() => { const F = __fanus; F.yonetBitir(); F.ayarla({ gun: .02 }); });
  await adimla(60);
  r = await kopek();
  bak('gece sahibinin yanında uzanır', r.durum === 3, JSON.stringify(r));
  await F(() => __fanus.ayarla({ gun: .45 }));
  // Çizim: dört renk, üç duruş hatasız
  r = await F(() => { const F = __fanus, kp = F.kopekBul(), d0 = F.say().canli, sonuc = []; for (const [renk, durum, kalp] of [[0, 0, 0], [1, 2, 100], [2, 3, 0], [3, 1, 0]]) { kp.renk = renk; kp.durum = durum; kp.kalp = kalp; F.ciz(); sonuc.push(F.say().canli); } return { sonuc, gl: F.ciz() }; });
  bak('köpek dört renkte, yürürken, otururken, yatarken çizilir', r.gl === 0 && r.sonuc.every(n => n > 10), JSON.stringify(r));
}

/* ================= 2. Yumurta ================= */
if (bolum('yumurta')) {
  console.log('\n— Yumurta —');
  await kur();
  await oyna();
  const tavuklar = [];
  for (const [x, z] of [[26, 26], [27, 27], [25, 27]]) tavuklar.push(await canliKoy(2, x, z));
  r = await F(() => { const F = __fanus, y = F.koy().yuruyenler, b = y.filter(c => c.tur === 2); let n = 0; for (let q = 0; q < 400 && !F.urun().yumurta.length; q++, n++) F.yumurtla(b); const u = F.urun().yumurta[0]; if (!u) return { n }; const i = u.i; return { n, i, ustBos: F.g[i] === 0, altDolu: F.g[i - 64 * 64] !== 0, tavukta: b.some(c => c.y * 4096 + c.z * 64 + c.x === i) }; });
  bak('tavuk gündüz durduğu yere yumurtlar', r.i > 0 && r.ustBos && r.altDolu && r.tavukta, JSON.stringify(r));
  r = await F(() => { const F = __fanus, b = F.koy().yuruyenler.filter(c => c.tur === 2); F.urun({ yumurta: [] }); F.ayarla({ gun: .02 }); for (let q = 0; q < 400; q++) F.yumurtla(b); const n = F.urun().yumurta.length; F.ayarla({ gun: .45 }); return n; });
  bak('gece yumurtlamaz', r === 0, r);
  r = await F(() => { const F = __fanus, b = F.koy().yuruyenler.filter(c => c.tur === 2); F.urun({ yumurta: [] }); for (let q = 0; q < 6000; q++) { F.yumurtla(b); for (const c of b) { c.x = 20 + ((q * 7 + c.kimlik * 13) % 24); c.z = 20 + ((q * 11 + c.kimlik * 5) % 24); c.y = 15; } } return F.urun().yumurta.length; });
  bak('yerde en çok sekiz yumurta olur', r === 8, r);
  // E ile topla
  const kp = await F(() => { const k = __fanus.kontrol(); return [k.px, k.pz]; });
  r = await F(([px, pz]) => { const F = __fanus, NX = 64, i = 15 * 4096 + Math.floor(pz) * 64 + Math.floor(px) + 1; F.urun({ yumurta: [{ i, ox: 0, oz: 0, yas: 5 }] }); for (const c of F.koy().yuruyenler) if (c.tur === 2) { c.x = 40; c.z = 40; c.fx = 40.5; c.fz = 40.5; } const e = F.yonetIsNe(); return e && e.ad; }, kp);
  bak('yumurtanın yanında E: Yumurtayı topla', r === 'Yumurtayı topla', r);
  r = await F(() => { const F = __fanus; F.yasam({ erzak: 3 }); F.ambar({ yumurta: 0 }); F.yonetIs(); return { erzak: F.yasam().erzak, yumurta: F.urun().yumurta.length, ambar: F.ambar().yumurta, t: document.getElementById('bildiri').textContent }; });
  bak('E: yumurta toplanır, ambara bir yumurta girer (1.2: erzak olmaz)', r.yumurta === 0 && r.erzak === 3 && r.ambar === 1 && /1 yumurta/.test(r.t), JSON.stringify(r));
  // Civciv çıkar
  r = await F(() => { const F = __fanus, y = F.koy().yuruyenler, b = y.filter(c => c.tur === 2), i = 15 * 4096 + 41 * 64 + 41; F.urun({ yumurta: [{ i, ox: .1, oz: -.1, yas: F.YUMURTA_CIK - 1 }] }); const once = b.length; F.yumurtaAdim(); const sonra = y.filter(c => c.tur === 2); const yeni = sonra.find(c => !b.includes(c)); return { once, sonra: sonra.length, yumurta: F.urun().yumurta.length, yavru: yeni ? yeni.yas : -1, yer: yeni ? [yeni.x, yeni.y, yeni.z] : null }; });
  bak('toplanmayan yumurtadan üç dakikada civciv çıkar', r.sonra === r.once + 1 && r.yumurta === 0 && r.yavru === 0 && r.yer && r.yer[0] === 41 && r.yer[2] === 41, JSON.stringify(r));
  r = await F(() => { const F = __fanus, y = F.koy().yuruyenler; for (let q = 0; q < 20 && y.filter(c => c.tur === 2).length < 6; q++) F.yuruyenBirak(2, 42 + (q % 3), 42, 15, 0); const i = 15 * 4096 + 41 * 64 + 43; F.urun({ yumurta: [{ i, ox: 0, oz: 0, yas: F.YUMURTA_CIK + 5 }] }); F.yumurtaAdim(); const kaldi = F.urun().yumurta.length; F.urun({ yumurta: [{ i, ox: 0, oz: 0, yas: F.YUMURTA_CIK * 3 + 1 }] }); F.yumurtaAdim(); return { kaldi, sonra: F.urun().yumurta.length, tavuk: y.filter(c => c.tur === 2).length }; });
  bak('sürü altıysa civciv çıkmaz; yumurta sonunda kaybolur', r.kaldi === 1 && r.sonra === 0 && r.tavuk === 6, JSON.stringify(r));
  r = await F(() => { const F = __fanus, i = 15 * 4096 + 30 * 64 + 22; F.urun({ yumurta: [{ i, ox: 0, oz: 0, yas: 5 }] }); __koy(22, 15, 30, 20, 1); F.yumurtaAdim(); const a = F.urun().yumurta.length; __koy(22, 15, 30, 0); F.urun({ yumurta: [{ i, ox: 0, oz: 0, yas: 5 }] }); __koy(22, 14, 30, 0); F.yumurtaAdim(); const b = F.urun().yumurta.length; __koy(22, 14, 30, 15); return [a, b]; });
  bak('üstüne küp konan ya da altı oyulan yumurta kırılır', r[0] === 0 && r[1] === 0, JSON.stringify(r));
  r = await F(() => { const F = __fanus; F.urun({ yumurta: [] }); F.ciz(); const a = F.say().canli; F.urun({ yumurta: [{ i: 15 * 4096 + 30 * 64 + 30, ox: 0, oz: 0, yas: 5 }, { i: 15 * 4096 + 31 * 64 + 30, ox: .1, oz: .1, yas: F.YUMURTA_CIK - 10 }] }); const gl = F.ciz(); return { fark: F.say().canli - a, gl }; });
  bak('yumurtalar çizilir (yumurta başına iki kutu)', r.fark === 4 && r.gl === 0, JSON.stringify(r));
}

/* ================= 3. Yün ================= */
if (bolum('yun')) {
  console.log('\n— Yün —');
  await kur();
  await oyna();
  const k0 = await F(() => { const k = __fanus.kontrol(); return [k.px, k.pz]; });
  const ki = await canliKoy(1, Math.floor(k0[0]) + 1, Math.floor(k0[1]));
  await adimla(1);
  r = await F(() => { const e = __fanus.yonetIsNe(); return e && e.ad; });
  bak('yünlü koyunun yanında E: Koyunu kırk', r === 'Koyunu kırk', r);
  r = await F(ki => { const F = __fanus, q = F.koy().yuruyenler[ki]; F.urun({ yun: 0 }); F.yonetIs(); return { yun: q.yun, ambar: F.urun().yun, t: document.getElementById('bildiri').textContent }; }, ki);
  bak('kırkınca koyunun yünü gider, ambara bir iki yün girer', r.yun === 0 && r.ambar >= 1 && r.ambar <= 2 && /yün girdi/.test(r.t), JSON.stringify(r));
  await adimla(70);
  r = await F(() => { const e = __fanus.yonetIsNe(); return e && e.ad; });
  bak('kırkılmış koyun yeniden kırkılmaz (sevilir)', r === 'Koyunu sev', r);
  r = await F(ki => { const F = __fanus, q = F.koy().yuruyenler[ki]; for (let n = 0; n < 120; n++) F.yasamAdim(); const yari = +q.yun.toFixed(2); for (let n = 0; n < 130; n++) F.yasamAdim(); return { yari, tam: q.yun }; }, ki);
  bak('yünü dört dakikada yeniden uzar', r.yari > .45 && r.yari < .55 && r.tam === 1, JSON.stringify(r));
  r = await F(ki => { const F = __fanus, y = F.koy().yuruyenler, q = y[ki], ben = F.benBul(); const kuzu = { ...q, yas: 10, yun: 1 }; const cocuk = { tur: 0, yas: 100 }; return { kuzu: F.kirkilir(kuzu, ben), cocuk: F.kirkilir(q, cocuk), tavuk: F.kirkilir({ tur: 2, yas: 1e7 }, ben), yetiskin: F.kirkilir(q, ben) }; }, ki);
  bak('kuzu kırkılmaz, çocuk kırkamaz', !r.kuzu && !r.cocuk && !r.tavuk && r.yetiskin, JSON.stringify(r));
  r = await F(ki => { const F = __fanus, q = F.koy().yuruyenler[ki]; q.yun = 0; F.ciz(); const a = F.say().canli; q.yun = .5; F.ciz(); const b = F.say().canli; q.yun = 1; const gl = F.ciz(); return { a, b, c: F.say().canli, gl }; }, ki);
  bak('kırkık, yarı uzamış ve tam yünlü koyun çizilir', r.gl === 0 && r.a === r.c && r.b === r.c, JSON.stringify(r));
  await s.waitForTimeout(700);
  r = await F(() => { const e = document.querySelector('#sayac [title*="yün"]'); return e ? e.getAttribute('title') : ''; });
  bak('sayaçta ambardaki yün görünür', /yün/.test(r), r);
}

/* ================= 4. Atkı ================= */
if (bolum('atki')) {
  console.log('\n— Atkı —');
  await kur();
  const kisi = [];
  for (const [x, z] of [[24, 24], [26, 24], [28, 24]]) kisi.push(await canliKoy(0, x, z));
  r = await F(() => { const F = __fanus; F.mevsim({ sec: 3 }); F.urun({ yun: 2 }); for (let n = 0; n < 12; n++) F.yasamAdim(); return { atki: F.koy().yuruyenler.filter(c => c.tur === 0).map(c => c.atki | 0), yun: F.urun().yun }; });
  bak('kışın köylüler ambardaki yünden atkı örer (kişi başı bir yün)', r.atki.filter(a => a > 0).length === 2 && r.yun === 0, JSON.stringify(r));
  r = await F(() => { const F = __fanus; F.urun({ yun: 5 }); for (let n = 0; n < 12; n++) F.yasamAdim(); return { atki: F.koy().yuruyenler.filter(c => c.tur === 0).map(c => c.atki | 0), yun: F.urun().yun }; });
  bak('yün gelince atkısız kalan da atkı takar', r.atki.every(a => a > 0) && r.yun === 4, JSON.stringify(r));
  r = await F(() => { const F = __fanus; F.ciz(); return { gl: F.ciz(), n: F.say().canli }; });
  bak('atkılı köylüler hatasız çizilir', r.gl === 0 && r.n > 0, JSON.stringify(r));
  r = await F(() => { const F = __fanus; F.mevsim({ sec: 2 }); const g = F.koy().yuruyenler.filter(c => c.tur === 0).map(c => c.atki | 0); F.mevsim({ sec: 3 }); return g; });
  bak('kış bitmeden atkı çıkmaz', r.every(a => a > 0), JSON.stringify(r));
  r = await F(() => { const F = __fanus; F.mevsim({ sec: 0 }); return F.koy().yuruyenler.filter(c => c.tur === 0).map(c => c.atki | 0); });
  bak('baharda atkılar çıkar', r.every(a => a === 0), JSON.stringify(r));
  r = await F(() => { const F = __fanus; F.mevsim({ sec: 1 }); F.urun({ yun: 5 }); for (let n = 0; n < 12; n++) F.yasamAdim(); return { atki: F.koy().yuruyenler.filter(c => c.tur === 0).map(c => c.atki | 0), yun: F.urun().yun }; });
  bak('kış dışında atkı örülmez, yün ambarda kalır', r.atki.every(a => a === 0) && r.yun === 5, JSON.stringify(r));
}

/* ================= 5. Mevsimler ================= */
if (bolum('mevsim')) {
  console.log('\n— Mevsimler —');
  await kur();
  r = await F(() => { const F = __fanus; F.yeniDunya(7); return F.mevsim(); });
  bak('yeni dünya ilkbaharla başlar', r.mevsim === 0 && r.w[0] === 1 && r.akar === true, JSON.stringify(r));
  await kur();
  r = await F(() => { const F = __fanus, o = []; for (const g of [.5, 1.7, 1.95, 2.0, 2.05, 2.15, 2.5, 4.5, 6.5, 7.95]) { F.mevsim({ gun: g }); const m = F.mevsim(); o.push([g, m.mevsim, m.w.map(v => +v.toFixed(2)).join('/')]); } return o; });
  const ag = r.map(a => a[2].split('/').map(Number).reduce((x, y) => x + y, 0));
  bak('mevsim ağırlıkları: sınırda yumuşak geçiş, toplamı bir', ag.every(v => Math.abs(v - 1) < .02) && r[0][1] === 0 && r[1][2] === '1/0/0/0' && r[2][1] === 0 && r[3][2] === '0.5/0.5/0/0' && r[4][1] === 1 && r[5][2] === '0.04/0.96/0/0' && r[6][2] === '0/1/0/0' && r[7][2] === '0/0/1/0' && r[8][2] === '0/0/0/1' && r[9][1] === 3 && r[9][2] === '0.32/0/0/0.68', JSON.stringify(r));
  r = await F(() => { const F = __fanus, o = {}; for (const k of [0, 1, 2, 3]) { F.mevsim({ sec: k }); const m = F.mevsim(); o[k] = [+m.ekin.toFixed(2), +m.agac.toFixed(2), +m.erime.toFixed(2)]; } return o; });
  bak('mevsimin büyümeye etkisi: kışın ekin ve fidan durur, kar erimez', r[3][0] < .2 && r[3][1] < .3 && r[3][2] < .1 && r[1][0] > r[0][0] && r[1][2] > 2, JSON.stringify(r));
  // Zaman akarken mevsim döner; bildirim ve keşif
  r = await F(() => { const F = __fanus; F.ayarla({ zamanAkar: true }); F.mevsim({ gun: 1.999, akar: true }); document.getElementById('bildiri').hidden = true; for (let q = 0; q < 600; q++) F.canlilar(); const m = F.mevsim(); const e = document.getElementById('bildiri'); return { mevsim: m.mevsim, t: e.hidden ? '' : e.textContent }; });
  bak('zaman akınca mevsim döner, bildirilir', r.mevsim === 1 && /Yaz geldi/.test(r.t), JSON.stringify(r));
  r = await F(() => { const F = __fanus; F.mevsim({ gun: 3.999, akar: false }); for (let q = 0; q < 1200; q++) F.canlilar(); const a = F.mevsim(); F.ayarla({ zamanAkar: false }); F.mevsim({ akar: true }); for (let q = 0; q < 1200; q++) F.canlilar(); const b = F.mevsim(); F.ayarla({ zamanAkar: true }); return [a.mevsim, +a.gun.toFixed(3), b.mevsim, +b.gun.toFixed(3)]; });
  bak('"Mevsimler dönsün" kapalıyken ya da zaman dururken mevsim dönmez', r[0] === 1 && r[1] === 3.999 && r[2] === 1 && r[3] === 3.999, JSON.stringify(r));
  // Uyku: gece yatınca zaman hızla akar, mevsim de
  r = await F(() => { const F = __fanus; F.mevsim({ gun: 1.5, akar: true }); const k = { otur: { tip: 'yat' }, uyku: true }; const once = F.mevsim().gun; F.ayarla({ gun: .9 }); for (let q = 0; q < 10; q++) F.uykuAdim(k); return +(F.mevsim().gun - once).toFixed(4); });
  bak('uyurken mevsim de hızla ilerler', Math.abs(r - 10 * 64 / 36000) < 1e-3, String(r));
  // Kış: doğal bulut kar yağdırır; yaz: yağmur
  r = await F(() => { const F = __fanus, c0 = F.canli(), o = {}; for (const k of [3, 1]) { F.mevsim({ sec: k }); c0.bulutlar.length = 0; F.ayarla({ nem: 30 }); F.canlilar(); o[k] = c0.bulutlar.filter(b => !b.sus).map(b => b.kar); } return o; });
  bak('kışın doğal bulut kar yağdırır, yazın yağmur', r[3].length === 1 && r[3][0] === true && r[1].length === 1 && r[1][0] === false, JSON.stringify(r));
  // Kar: kışın erimez, yazın çabuk erir
  r = await F(() => {
    const F = __fanus, NX = 64, SY = 4096, o = {};
    for (const k of [3, 1]) {
      F.mevsim({ sec: k }); F.ayarla({ gun: .5 });
      for (let z = 20; z < 30; z++) for (let x = 20; x < 30; x++) { F.g[15 * SY + z * NX + x] = 28; F.d[15 * SY + z * NX + x] = 0; }
      F.uyandir();
      for (let q = 0; q < 2500; q++) F.adim(1);
      let n = 0; for (let z = 20; z < 30; z++) for (let x = 20; x < 30; x++) if (F.g[15 * SY + z * NX + x] === 28) n++;
      o[k] = n;
      for (let z = 20; z < 30; z++) for (let x = 20; x < 30; x++) { F.g[15 * SY + z * NX + x] = 0; F.d[15 * SY + z * NX + x] = 0; }
    }
    return o;
  });
  bak('kar kışın kalır, yazın erir', r[3] >= 92 && r[1] < 60, JSON.stringify(r));      // eriyen kar suya döner, su yanındakini de eritir: kışın da bir iki küp gidebilir
  // Ekin: kışın büyümez
  r = await F(() => {
    const F = __fanus, NX = 64, SY = 4096, o = {};
    for (const k of [3, 1]) {
      F.mevsim({ sec: k }); F.ayarla({ gun: .5 });
      for (let z = 20; z < 30; z++) for (let x = 20; x < 30; x++) { F.g[14 * SY + z * NX + x] = 15; F.d[14 * SY + z * NX + x] = 9; F.g[15 * SY + z * NX + x] = 29; F.d[15 * SY + z * NX + x] = 0; }
      F.uyandir();
      for (let q = 0; q < 2500; q++) F.adim(1);
      let n = 0; for (let z = 20; z < 30; z++) for (let x = 20; x < 30; x++) if (F.g[15 * SY + z * NX + x] === 29) n += F.d[15 * SY + z * NX + x] & 3;
      o[k] = n;
      for (let z = 20; z < 30; z++) for (let x = 20; x < 30; x++) { F.g[15 * SY + z * NX + x] = 0; F.d[15 * SY + z * NX + x] = 0; F.g[14 * SY + z * NX + x] = 15; F.d[14 * SY + z * NX + x] = 0; }
    }
    return o;
  });
  bak('ekin yazın büyür, kışın neredeyse durur', r[1] > 3 * Math.max(1, r[3]), JSON.stringify(r));
  // Kelebek kışın gelmez
  r = await F(() => { const F = __fanus, c0 = F.canli(); F.mevsim({ sec: 3 }); c0.kelebekler.length = 0; for (let q = 0; q < 3000; q++) F.canlilar(); return c0.kelebekler.length; });
  bak('kışın kelebek gelmez', r === 0, r);
  // Yumurta kışın seyrek
  r = await F(() => { const F = __fanus, o = {}; F.yuruyenBirak(2, 30, 30, 15, 0); F.yuruyenBirak(2, 31, 30, 15, 0); const b = F.koy().yuruyenler.filter(c => c.tur === 2); for (const k of [3, 1]) { F.mevsim({ sec: k }); let n = 0; for (let q = 0; q < 3000; q++) { F.urun({ yumurta: [] }); if (F.yumurtla(b)) n++; } o[k] = n; } return o; });
  bak('tavuk kışın seyrek yumurtlar', r[3] < r[1] * .6, JSON.stringify(r));
}

/* ================= 6. Saat ve mevsim paneli ================= */
if (bolum('arayuz')) {
  console.log('\n— Panel —');
  await kur();
  await F(() => { __fanus.ayarla({ zamanAkar: true }); __fanus.mevsim({ sec: 0, akar: true }); });
  await s.waitForTimeout(700);
  r = await F(() => ({ cip: document.getElementById('mevsimCip').textContent, baslik: document.getElementById('zamanBtn').title }));
  bak('üstte saatin yanında mevsim yazar', r.cip === 'İlkbahar' && r.baslik === 'Saat ve mevsim', JSON.stringify(r));
  await s.click('#zamanBtn'); await s.waitForTimeout(300);
  r = await F(() => ({ ad: document.getElementById('mevsimBuyuk').textContent, kalan: document.getElementById('mevsimKalan').textContent, bas: [...document.querySelectorAll('[data-mevsim]')].map(b => b.getAttribute('aria-pressed')).join(), akar: document.getElementById('mevsimAkar').checked }));
  bak('panel: mevsimin adı, sıradakine kalan, seçili düğme', r.ad === 'İlkbahar' && /^Yaza \d/.test(r.kalan) && r.bas === 'true,false,false,false' && r.akar, JSON.stringify(r));
  await s.click('[data-mevsim="2"]'); await s.waitForTimeout(700);
  r = await F(() => ({ m: __fanus.mevsim().mevsim, ad: document.getElementById('mevsimBuyuk').textContent, cip: document.getElementById('mevsimCip').textContent, bas: [...document.querySelectorAll('[data-mevsim]')].map(b => b.getAttribute('aria-pressed')).join(), t: document.getElementById('bildiri').textContent }));
  bak('Sonbahar düğmesi mevsimi değiştirir, bildirir', r.m === 2 && r.ad === 'Sonbahar' && r.cip === 'Sonbahar' && r.bas === 'false,false,true,false' && /Sonbahar geldi/.test(r.t), JSON.stringify(r));
  await s.click('#mevsimAkar'); await s.waitForTimeout(200);
  r = await F(() => ({ akar: __fanus.mevsim().akar, kalan: document.getElementById('mevsimKalan').textContent }));
  bak('"Mevsimler dönsün" kapatılır', r.akar === false && r.kalan === 'Mevsim dönmüyor', JSON.stringify(r));
  await s.click('#mevsimAkar'); await s.waitForTimeout(200);
  bak('yeniden açılır', await F(() => __fanus.mevsim().akar === true));
  await F(() => { const p = document.getElementById('zaman'); if (!p.hidden) document.querySelector('#zaman .panel-kapat').click(); });      // (Esc fanusu gizler)
  // Dar pencerede mevsim yazısı gizlenir (yer kalmaz)
  r = await F(() => { document.documentElement.classList.add('dar'); const d = getComputedStyle(document.getElementById('mevsimCip')).display; document.documentElement.classList.remove('dar'); return d; });
  bak('dar pencerede mevsim yazısı gizlenir', r === 'none', r);
  // Keşifler: dört yeni keşif
  r = await F(() => { const F = __fanus; return { n: F.KESIF.length, yeni: F.KESIF.filter(e => e.k >= 32).map(e => e.ad).join(',') }; });
  bak('keşif defterinde 1.0\'ın dört keşfi', r.n >= 36 && r.yeni.startsWith('Can dostu,Yumurta,Kırkım,Mevsimler'), JSON.stringify(r));
  await s.waitForTimeout(9200);
  await F(() => __fanus.ayarla({ olay2: 15 }));
  await s.waitForTimeout(1300);
  r = await F(() => __fanus.kesifler().filter(k => k >= 32));
  bak('otuz ikiden sonraki keşifler de bulunur', [32, 33, 34, 35].every(k => r.includes(k)), JSON.stringify(r));      // 1.1'de buz, kedi gibi başkaları da kendiliğinden bulunabilir
  // Mevsimler çizilir: renkler değişir (çimen ve yapraklar)
  await F(() => { const F = __fanus; F.yeniDunya(11); F.ayarla({ zamanAkar: false, gun: .45, havaAcik: false }); F.kam(.7, .5, 1.6); });
  await s.waitForTimeout(800);
  const res = [];
  for (const k of [0, 2, 3]) {
    await F(k => __fanus.mevsim({ sec: k }), k);
    await s.waitForTimeout(500); await kareBekle(); await tostSil(); await kareBekle();
    await s.screenshot({ path: '/tmp/yeni10_m' + k + '.png', clip: { x: 330, y: 200, width: 440, height: 300 } });
  }
  const { execSync } = await import('node:child_process');
  r = JSON.parse(execSync(`python3 -c "
import json
from PIL import Image
o = {}
for k in (0, 2, 3):
    im = Image.open('/tmp/yeni10_m%d.png' % k).convert('RGB'); px = list(im.getdata())
    n = len(px); o[k] = [round(sum(p[c] for p in px) / n, 1) for c in range(3)]
print(json.dumps(o))"`).toString());
  const oran = k => r[k][0] / r[k][1];
  bak('çizim: sonbaharda sararır, kışın solar (renkler değişir)', oran(2) > oran(0) + .06 && Math.abs(r[3][0] - r[0][0]) + Math.abs(r[3][1] - r[0][1]) > 8, JSON.stringify(r));
}

/* ================= 7. Kayıt ================= */
if (bolum('kayit')) {
  console.log('\n— Kayıt —');
  await kur();
  await oyna();
  r = await F(() => {
    const F = __fanus, y = F.koy().yuruyenler;
    const koyun = F.yuruyenBirak(1, 30, 30, 15, 0); koyun.yun = .37;
    const koylu = F.yuruyenBirak(0, 32, 30, 15, 0); koylu.atki = 3;
    F.urun({ yun: 7, yumurta: [{ i: 15 * 4096 + 33 * 64 + 33, ox: .12, oz: -.2, yas: 77 }] });
    F.mevsim({ gun: 6.4, akar: false });
    const v = JSON.parse(JSON.stringify(F.durum()));
    F.yeniDunya(5);
    const ok = F.yukle(v), y2 = F.koy().yuruyenler, m = F.mevsim(), u = F.urun();
    const k2 = y2.find(c => c.tur === 1 && c.x === koyun.x && c.z === koyun.z), c2 = y2.find(c => c.tur === 0 && !c.ben && c.x === koylu.x && c.z === koylu.z);
    return { ok, kopek: y2.filter(c => c.tur === 3).length, yun: k2 ? k2.yun : null, atki: c2 ? c2.atki : null, ambar: u.yun, yumurta: u.yumurta.map(e => [e.i, e.ox, e.oz, e.yas]), mevsim: [m.mevsim, +m.gun.toFixed(2), m.akar] };
  });
  bak('kayıt: köpek, koyunun yünü, köylünün atkısı, ambardaki yün, yumurtalar ve mevsim saklanır', r.ok && r.kopek === 1 && r.yun === .37 && r.atki === 3 && r.ambar === 7 && r.yumurta.length === 1 && r.yumurta[0][0] === 15 * 4096 + 33 * 64 + 33 && r.yumurta[0][3] === 77 && r.mevsim[0] === 3 && r.mevsim[1] === 6.4 && r.mevsim[2] === false, JSON.stringify(r));
  // 0.9 kaydı 1.0'da: ilkbahar, köpek yok (Oyna'da gelir), yün yok
  r = await F(() => { const F = __fanus; if (F.kontrol()) F.yonetBitir(); const v = JSON.parse(JSON.stringify(F.durum())); delete v.mv; delete v.ma; delete v.yn; delete v.yu; v.yr = v.yr.filter(a => a[0] !== 3).map(a => a.slice(0, 13)); const ok = F.yukle(v), m = F.mevsim(); return { ok, m: m.mevsim, akar: m.akar, kopek: F.koy().yuruyenler.filter(c => c.tur === 3).length, yun: F.urun().yun, koyun: F.koy().yuruyenler.filter(c => c.tur === 1).every(c => c.yun === undefined) }; });
  bak('0.9 kaydı açılır: ilkbahar, yünler tam, köpek yok', r.ok && r.m === 0 && r.akar && r.kopek === 0 && r.yun === 0 && r.koyun, JSON.stringify(r));
  await oyna();
  r = await kopek();
  bak('eski kayıtta Oyna\'ya basınca köpek gelir', r.n === 1, JSON.stringify(r));
  // 1.0 kaydı 0.9'da açılır: köpek düşer, hata çıkmaz
  const v10 = await F(() => { const F = __fanus; F.mevsim({ sec: 3 }); F.urun({ yun: 4, yumurta: [{ i: 15 * 4096 + 33 * 64 + 33, ox: 0, oz: 0, yas: 3 }] }); return JSON.parse(JSON.stringify(F.durum())); });
  const s9 = await bag.newPage(), hata9 = [];
  s9.on('pageerror', e => hata9.push(e.message)); s9.on('console', m => { if (m.type() === 'error') hata9.push(m.text()); });
  await s9.goto('file://' + new URL('./eski/Fanus-0.9.0.html', import.meta.url).pathname + '#test');
  await s9.waitForFunction(() => window.__fanus && window.__fanus.say().yuz > 0, null, { timeout: 60000 });
  const r9 = await s9.evaluate(v => { const F = __fanus, ok = F.yukle(v); return { ok, kopek: F.koy().yuruyenler.filter(c => c.tur === 3).length, koylu: F.say().koylu, gl: F.ciz() }; }, v10);
  bak('1.0 kaydı 0.9\'da açılır: köpek düşer, hata çıkmaz', r9.ok && r9.kopek === 0 && r9.gl === 0 && hata9.length === 0, JSON.stringify(r9) + ' ' + hata9.join());
  await s9.close();
}

console.log('\nkonsol hataları: ' + hatalar.length + (hatalar.length ? '\n' + hatalar.slice(0, 8).join('\n') : ''));
console.log(`\nyeni10: ${gecen} geçti, ${kalan} kaldı`);
await b.close();
process.exit(kalan || hatalar.length ? 1 : 0);
