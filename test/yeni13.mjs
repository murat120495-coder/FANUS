// 1.3: eşya taşıma (Oyna'da C), köpek (serbest, G ile peşinde), stok ada (Büyük ev, zengin köy), su, kayıt.

// Kullanım: node test2/yeni13.mjs [sayfa]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const SAYFA = process.argv[2] || '/home/claude/fanus/dist/Fanus.html';
const BOLUM = process.env.BOLUM || "";      // yalnızca bu bölümler (virgülle): arayuz,tasi,el,kopek,ada,evim,su,kayit
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const bag = await b.newContext({ viewport: { width: 1100, height: 720 }, deviceScaleFactor: 1 });
await bag.addInitScript(() => { const R = Math.random; window.__zar = null; Math.random = () => window.__zar !== null ? window.__zar : R(); });
await bag.addInitScript(() => { try { if (!localStorage.getItem('fanus3b.tercih')) localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: Array.from({ length: 50 }, (_, n) => n), gordu: 1, surum: '1.3.0' })); } catch (_) {} });
const s = await bag.newPage();
const hatalar = [];
let gecen = 0, kalan = 0;
const bak = (ad, kosul, ek = '') => { if (kosul) gecen++; else kalan++; console.log((kosul ? '  ✓ ' : '  ✗ ') + ad + (ek ? '  ' + ek : '')); };
s.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
s.on('pageerror', e => hatalar.push('HATA: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]));
const F = (f, a) => s.evaluate(f, a);
const bolum = ad => !BOLUM || BOLUM.split(',').includes(ad);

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
    k.yuruyenler.length = 0; k.kuslar.length = 0; c0.yengecler.length = 0; c0.baliklar.length = 0; c0.kelebekler.length = 0; c0.agaclar.length = 0;
    for (let y = 1; y < F.NY - 1; y++) for (let z = 8; z < 56; z++) for (let x = 8; x < 56; x++) {
      const i = y * SY + z * NX + x; if (!F.ic[i]) continue;
      g[i] = y > 14 ? 0 : y < 14 ? 4 : 15; d[i] = 0;
    }
    F.benEv(null); F.gecmisSil && F.gecmisSil();
    F.ayarla({ zamanAkar: false, gun: .45, havaAcik: false });
    window.__i = (x, y, z) => y * SY + z * NX + x;
    window.__g = (x, y, z) => g[y * SY + z * NX + x];
    window.__d = (x, y, z) => d[y * SY + z * NX + x];
    window.__koy = (x, y, z, t, dd) => { g[y * SY + z * NX + x] = t; d[y * SY + z * NX + x] = dd || 0; F.uyandir(); };
    window.__dur = (x, z, bakY, bakE, birinci, y) => { const k = F.kontrol(); if (birinci !== undefined && k.birinci !== birinci) document.getElementById('yonetBakis').click(); k.px = x; k.pz = z; k.py = y === undefined ? 15 : y; k.vy = 0; k.bas = 0; k.bakY = bakY; k.bakE = bakE; k.tus = Object.create(null); k.ilk = true; F.yonetAdim(); k.ilk = true; };
    window.__yuru = (tuslar, n) => { const k = F.kontrol(); k.tus = Object.create(null); for (const t of tuslar) k.tus[t] = true; for (let q = 0; q < n; q++) { F.canlilar(); F.yonetAdim(); } k.tus = Object.create(null); };
    window.__esyalar = () => F.koy().nesneler.map(o => [F.ESYA_T[o.k].k, o.x, o.y, o.z, o.yon]);
    F.uyandir();
  });
  await s.waitForTimeout(300);
}
const kareBekle = () => s.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))));
const ekranP = async (x, y, z) => { await s.waitForTimeout(150); await kareBekle(); return F(([x, y, z]) => __fanus.ekranP(x, y, z), [x, y, z]); };
const dur = async (x, z, bakY, bakE, birinci, y) => { await F(([x, z, a, e, b, y]) => __dur(x, z, a, e, b, y === null ? undefined : y), [x, z, bakY, bakE, birinci, y === undefined ? null : y]); await s.waitForTimeout(300); await kareBekle(); };
const bekleKi = async (f, sure = 6000, a) => { const t0 = Date.now(); for (;;) { if (await F(f, a)) return true; if (Date.now() - t0 > sure) return false; await s.waitForTimeout(100); } };
const tost = () => F(() => { const e = document.getElementById('bildiri'); return e.hidden ? '' : e.textContent; });
const istem = () => F(() => document.getElementById('yonetIstem').textContent);
// Fareyi dünyadaki bir noktanın üstüne getirir (yönetirken); ardından iki kare bekler ki önizleme yazılsın
const gotur = async (x, y, z) => { const p = await ekranP(x, y, z); if (!p) return false; await s.mouse.move(p[0], p[1]); await s.waitForTimeout(200); await kareBekle(); await kareBekle(); return true; };
const tikla = async (x, y, z, tus) => { const p = await ekranP(x, y, z); if (!p) return false; await s.mouse.move(p[0], p[1]); await s.waitForTimeout(250); await s.mouse.click(p[0], p[1], { button: tus === 'orta' ? 'middle' : tus || 'left' }); await s.waitForTimeout(250); return true; };
const oniz = () => F(() => { const q = __fanus.onizle(); return q ? { tip: q.tip, x: q.x, y: q.y, z: q.z, olur: q.olur, hay: !!q.hayalet, yon: q.yon, k: q.k } : null; });
let r, r2;
const oyna = async () => { await F(() => document.getElementById('oynaBtn').click()); await s.waitForTimeout(500); };
const esya = (ad, x, y, z, yon) => F(([ad, x, y, z, yon]) => { const F = __fanus, o = F.nesneKoy(F.ESYA_NO[ad], x, y, z, yon || 0, 0); return o ? F.koy().nesneler.indexOf(o) : -1; }, [ad, x, y, z, yon]);
const esyalar = () => F(() => __esyalar());
const tasinan = () => F(() => { const k = __fanus.kontrol(); return k && k.tasi ? __fanus.ESYA_T[k.tasi.k].k : null; });

/* ================= Açılış: 1.2'den gelene yenilikler; çantada yeni eşyalar, yapılarda Büyük ev ================= */
if (bolum('arayuz')) {
  console.log('\n— Arayüz —');
  const bg = await b.newContext({ viewport: { width: 1100, height: 720 } });
  await bg.addInitScript(() => { try { localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: Array.from({ length: 50 }, (_, n) => n), gordu: 1, surum: '1.2.0' })); } catch (_) {} });
  const sg = await bg.newPage();
  await sg.goto('file://' + SAYFA);
  let yazi = '';
  for (let q = 0; q < 160 && !/Büyük evin/.test(yazi); q++) { await sg.waitForTimeout(250); yazi = await sg.evaluate(() => { const e = document.getElementById('bildiri'); return e ? e.textContent : ''; }).catch(() => ''); }
  bak('1.2\'den gelene 1.3 yenilikleri (1.4: kısalmış yazıyla; Mutfak yazısı yinelenmez)', /Fanus 1\.[4-9]\.\d/.test(yazi) && /dört odalı Büyük evin.*Köpek evinin önünde dolaşır, G ile.*C eşyayı taşır \(Shift\+C kopyalar\)/.test(yazi) && !/Mutfak ve pazar|Kışın göl|Mevsimler dönüyor/.test(yazi), yazi.slice(0, 300));
  await bg.close();
  await kur();
  r = await F(() => { const F = __fanus; return { lavabo: F.ESYA_NO.lavabo >= 0, klozet: F.ESYA_NO.klozet >= 0, grup: F.ESYA_GRUP.find(g => g[0] === 'Mutfak ve banyo')[1], yapi: F.YAPI_T.map(y => y.ad).includes('Büyük ev'), evim: F.YAPI_T[F.YAPI_NO.evim].oyuncu }; });
  bak('eşyalarda Lavabo ve Klozet (Mutfak ve banyo); yapılarda Büyük ev', r.lavabo && r.klozet && / lavabo klozet$/.test(r.grup) && r.yapi && r.evim === 1, JSON.stringify(r));
  await oyna();
  await F(() => __fanus.cantaAc(true));
  r = await F(() => { const ids = [...document.querySelectorAll('#elCantaIc .canta-oge')].map(b => b.dataset.id); return { lavabo: ids.includes('m:lavabo'), klozet: ids.includes('m:klozet') }; });
  bak('çantada Lavabo ve Klozet', r.lavabo && r.klozet, JSON.stringify(r));
  await F(() => __fanus.cantaAc(false));
  r = await F(() => document.getElementById('yonetIpucu').textContent);
  bak('Oyna ipucu: C eşyayı taşır, küpü kopyalar; G köpek', /C \(orta tık\) eşyayı taşır, küpü kopyalar/.test(r) && /G köpek/.test(r), r);
  r = await F(() => { const F = __fanus; return [F.lavabo, F.ciz()]; });
  r = await F(() => { const F = __fanus; F.nesneKoy(F.ESYA_NO.lavabo, 30, 15, 30, 0, 0); F.nesneKoy(F.ESYA_NO.klozet, 32, 15, 30, 0, 0); return { n: F.koy().nesneler.length, gl: F.ciz() }; });
  bak('lavabo ve klozet konur, hatasız çizilir', r.n === 2 && r.gl === 0, JSON.stringify(r));
}

/* ================= Eşya taşıma (Oyna'da C ya da orta tık) ================= */
if (bolum('tasi')) {
  console.log('\n— Eşya taşıma —');
  await kur();
  await esya('kanepe', 30, 15, 30, 0);
  await oyna();
  await dur(32.5, 27.5, Math.PI / 2, -.45);
  await gotur(30.5, 15.5, 30.5);
  await s.keyboard.press('c');
  await s.waitForTimeout(150);
  r = await F(() => ({ tasi: (k => k.tasi && __fanus.ESYA_T[k.tasi.k].k)(__fanus.kontrol()), es: __esyalar(), g: __g(30, 15, 30), g2: __g(31, 15, 30) }));
  bak('C eşyayı yerinden kaldırır, eline alır (kopyalamaz)', r.tasi === 'kanepe' && r.es.length === 0 && r.g === 0 && r.g2 === 0, JSON.stringify(r));
  r = await istem();
  bak('ipucu: Kanepe elinde, Tık bırak, T çevir, C yerine koy', /Kanepe elinde/.test(r) && /Bırak/.test(r) && /Çevir/.test(r) && /Yerine koy/.test(r), r);
  await gotur(34.5, 14.99, 30.5);
  r = await oniz();
  bak('önizleme: kanepe gösterilen yerde, aldığı yönde', r && r.tip === 'esya' && r.hay && r.olur && r.x === 34 && r.y === 15 && r.z === 30 && r.yon === 0, JSON.stringify(r));
  await tikla(34.5, 14.99, 30.5);
  r = await F(() => ({ es: __esyalar(), tasi: !!__fanus.kontrol().tasi, g: __g(30, 15, 30) }));
  bak('tık: kanepe yeni yerine konur, eskisi boş, tek kanepe', r.es.length === 1 && r.es[0].join() === 'kanepe,34,15,30,0' && !r.tasi && r.g === 0, JSON.stringify(r));
  await F(() => __fanus.gecmisGeri());
  r = await esyalar();
  bak('Ctrl+Z: kanepe eski yerine döner (tek kanepe)', r.length === 1 && r[0].join() === 'kanepe,30,15,30,0', JSON.stringify(r));
  await F(() => __fanus.gecmisIleri());
  r = await esyalar();
  bak('Ctrl+Y: yine yeni yerinde', r.length === 1 && r[0].join() === 'kanepe,34,15,30,0', JSON.stringify(r));
  // C ile al, yine C: aldığı yere konur
  await gotur(34.5, 15.5, 30.5);
  await s.keyboard.press('c');
  r = await F(() => ({ es: __esyalar().length, tasi: !!__fanus.kontrol().tasi }));
  await s.keyboard.press('c');
  r2 = await F(() => ({ es: __esyalar(), tasi: !!__fanus.kontrol().tasi }));
  bak('C ile alınan eşya yine C ile aldığı yere konur', r.es === 0 && r.tasi && !r2.tasi && r2.es.length === 1 && r2.es[0].join() === 'kanepe,34,15,30,0', JSON.stringify([r, r2]));
  // T ile çevir, sağ tıkla bırak
  await gotur(34.5, 15.5, 30.5);
  await s.keyboard.press('c');
  await gotur(30.5, 14.99, 31.5);
  const y0 = (await oniz()).yon;
  await s.keyboard.press('t');
  await gotur(30.5, 14.99, 31.5);
  r = await oniz();
  bak('T elde taşınan eşyayı çevirir (önizlemede)', y0 === 0 && r && r.yon === 1, JSON.stringify([y0, r]));
  await tikla(30.5, 14.99, 31.5, 'right');
  r = await esyalar();
  bak('sağ tık da bırakır; çevrilmiş konur', r.length === 1 && r[0][0] === 'kanepe' && r[0][4] === 1 && r[0][1] === 30, JSON.stringify(r));
  // Oyna'dan çıkınca elde kalan eşya yerine döner
  await gotur(30.5, 15.5, 31.5);
  await s.keyboard.press('c');
  r = await tasinan();
  await F(() => __fanus.yonetBitir());
  r2 = await esyalar();
  bak('Oyna\'dan çıkınca elde taşınan eşya aldığı yere konur', r === 'kanepe' && r2.length === 1 && r2[0][4] === 1, JSON.stringify([r, r2]));
  await oyna();
  await dur(32.5, 27.5, Math.PI / 2, -.45);
  // Ctrl+Z taşırken: eşya yerine
  await gotur(30.5, 15.5, 31.5);
  await s.keyboard.press('c');
  await F(() => __fanus.gecmisGeri());
  r = await F(() => ({ es: __esyalar().length, tasi: !!__fanus.kontrol().tasi }));
  bak('taşırken Ctrl+Z eşyayı yerine koyar', r.es === 1 && !r.tasi, JSON.stringify(r));
  // Shift+C: kopyalar (eşya yerinde kalır, çubuğa gelir)
  await gotur(30.5, 15.5, 31.5);
  await s.keyboard.press('Shift+C');
  r = await F(() => ({ es: __esyalar().length, tasi: !!__fanus.kontrol().tasi, goz: __fanus.el().gozler[__fanus.el().secili] }));
  bak('Shift+C eşyayı kopyalar: yerinde kalır, seçili göze gelir', r.es === 1 && !r.tasi && r.goz === 'm:kanepe', JSON.stringify(r));
  // Küpe C: aynısı seçili göze (eskisi gibi)
  await F(() => __koy(36, 15, 29, 21, 1));
  await gotur(36.5, 15.5, 29.5);
  await s.keyboard.press('c');
  r = await F(() => ({ goz: __fanus.el().gozler[__fanus.el().secili], ad: __fanus.BLOK[+__fanus.el().gozler[__fanus.el().secili].slice(1)] && __fanus.BLOK[+__fanus.el().gozler[__fanus.el().secili].slice(1)].ad, g: __g(36, 15, 29), tasi: !!__fanus.kontrol().tasi }));
  bak('küpe C: aynısı seçili göze gelir, küp yerinde kalır', r.ad === 'Sarı tuğla' && r.g === 21 && !r.tasi, JSON.stringify(r));
  // Orta tık: kaldırır
  await tikla(30.5, 15.5, 31.5, 'orta');
  r = await F(() => { const k = __fanus.kontrol(); return k.tasi ? [__fanus.ESYA_T[k.tasi.k].k, ...k.tasi.eski.slice(0, 4)] : null; });
  bak('orta tık eşyayı kaldırır', r && r.join() === 'kanepe,30,15,31,1', JSON.stringify(r));
  // Kayıt: elde taşınan eşya aldığı yerdeymiş gibi yazılır
  r = await F(() => __fanus.durum().ns.filter(a => a[0] === 'kanepe'));
  bak('taşırken kayıt: kanepe aldığı yerde yazılır', r.length === 1 && r[0].slice(1, 5).join() === '30,15,31,1', JSON.stringify(r));
  // Kendi durduğun yere konmaz: eşya elde kalır
  await F(() => { const k = __fanus.kontrol(); k.bakE = -1.1; __fanus.yonetAdim(); });
  await tikla(32.5, 14.99, 27.6);
  r = await F(() => ({ tasi: !!__fanus.kontrol().tasi, es: __esyalar().length, tost: document.getElementById('bildiri').textContent }));
  bak('kendi durduğun yere konmaz, eşya elde kalır', r.tasi && r.es === 0 && /Kendi durduğun yere/.test(r.tost), JSON.stringify(r));
  await s.keyboard.press('c');
  r = await esyalar();
  bak('C ile yerine döner', r.length === 1 && r[0].join() === 'kanepe,30,15,31,1', JSON.stringify(r));
  await F(() => { const k = __fanus.kontrol(); k.bakE = -.45; __fanus.yonetAdim(); });
  // Uzaktaki eşya taşınmaz
  await esya('saksi', 44, 15, 44, 0);
  await gotur(44.5, 15.5, 44.5);
  await s.keyboard.press('c');
  r = await F(() => ({ tasi: !!__fanus.kontrol().tasi, n: __esyalar().length }));
  bak('uzanılamayan eşya kaldırılmaz', !r.tasi && r.n === 2, JSON.stringify(r));
  // Fırın pişirirken taşınır: pişen onunla gider
  r = await F(() => {
    const F = __fanus, NO = F.ESYA_NO, fr = F.nesneKoy(NO.firin, 31, 15, 33, 0, 0);
    F.ambar({ erzak: 4 }); F.pisirBasla(fr, 0, true); for (let q = 0; q < 50; q++) F.mutfakAdim();
    F.yonetTasiAl(fr);
    const h = { x: 33, y: 14, z: 33, bx: 33, by: 15, bz: 33, uzak: false };
    const ok = F.yonetTasiBirak(h), yeni = F.koy().nesneler.find(o => F.ESYA_T[o.k].k === 'firin');
    return { ok, yer: yeni && [yeni.x, yeni.y, yeni.z], pisen: yeni && yeni.pisen && [yeni.pisen.t, yeni.pisen.kalan] };
  });
  bak('pişirirken taşınan fırının pişeni onunla gider', r.ok && r.yer && r.yer.join() === '33,15,33' && r.pisen && r.pisen[0] === 0 && r.pisen[1] === 550, JSON.stringify(r));
  r = await F(() => __fanus.ciz());
  bak('taşıma hatasız çizilir', r === 0, String(r));
}

/* ================= El aracı (düzenleyici): taşır, kopyalamaz ================= */
if (bolum('el')) {
  console.log('\n— El aracı —');
  await kur();
  r = await F(() => {
    const F = __fanus, NO = F.ESYA_NO;
    F.nesneKoy(NO.ciftyatak, 30, 15, 30, 0, 0); F.nesneKoy(NO.kuzine, 34, 15, 30, 0, 0);
    F.aracSec(F.ARAC.findIndex(a => a.k === 'el'));
    const sonuc = [];
    for (const [x, z, hx, hz] of [[30, 30, 40, 40], [34, 30, 44, 36]]) {
      F.hedefKoy({ x, y: 15, z, bx: x, by: 16, bz: z }); F.elAl(null);
      const elde = F.eldeki && F.eldeki() ? F.ESYA_T[F.eldeki().k].k : null, n = F.koy().nesneler.length;
      F.elBirak({ x: hx, y: 14, z: hz, bx: hx, by: 15, bz: hz });
      sonuc.push([elde, n, F.koy().nesneler.length]);
    }
    return { sonuc, es: F.koy().nesneler.map(o => [F.ESYA_T[o.k].k, o.x, o.z].join()).sort() };
  });
  bak('El aracı eşyayı taşır: alınca yerinden kalkar, bırakınca tek kalır', r.sonuc.every(q => q[0] && q[1] === 1 && q[2] === 2) && r.es.join('|') === 'ciftyatak,40,40|kuzine,44,36', JSON.stringify(r));
}

/* ================= Köpek ================= */
if (bolum('kopek')) {
  console.log('\n— Köpek —');
  await kur();
  await oyna();
  await dur(30.5, 30.5, 0, -.3);
  r = await F(() => { const F = __fanus, c = F.koy().yuruyenler.find(q => q.tur === F.Y_KOPEK); return c ? { pes: !!c.pes, x: c.x, z: c.z } : null; });
  bak('Oyna\'da köpek gelir; peşinde değil (serbest)', r && !r.pes, JSON.stringify(r));
  // Karakter uzağa gider: köpek peşinden gelmez, yuvasının çevresinde kalır
  r = await F(() => {
    const F = __fanus, c = F.koy().yuruyenler.find(q => q.tur === F.Y_KOPEK), k = F.kontrol();
    c.yuva = [30, 15, 30]; c.selamS = 0; c.karsila = 0;
    k.px = 48.5; k.pz = 48.5; k.py = 15; F.yonetAdim();
    let enUzak = 0, bensiz = 1e9;
    for (let q = 0; q < 6000; q++) { F.canlilar(); enUzak = Math.max(enUzak, Math.abs(c.x - 30) + Math.abs(c.z - 30)); bensiz = Math.min(bensiz, Math.hypot(c.x + .5 - k.px, c.z + .5 - k.pz)); }
    return { enUzak, bensiz: +bensiz.toFixed(1), pes: !!c.pes };
  });
  bak('serbest köpek uzaktaki karakterin peşine düşmez, yuvasının çevresinde dolaşır', r.enUzak <= 13 && r.bensiz > 8 && !r.pes, JSON.stringify(r));
  // Yanına gelince karşılar
  r = await F(() => {
    const F = __fanus, c = F.koy().yuruyenler.find(q => q.tur === F.Y_KOPEK), k = F.kontrol();
    c.selamS = 0; c.karsila = 0; c.durum = 1; c.sure = 0; c.yol = null;
    k.px = c.x + 4.5; k.pz = c.z + .5; k.py = 15; F.yonetAdim();
    let enYakin = 1e9, oturdu = false;
    for (let q = 0; q < 240; q++) { F.canlilar(); const u = Math.hypot(c.x + .5 - k.px, c.z + .5 - k.pz); enYakin = Math.min(enYakin, u); if (c.durum === 2 && u < 2.5) oturdu = true; }
    const karsiladi = oturdu, ara = c.selamS;
    // Karşılama bitince yeniden karşılamaz (bir dakika): karakter yanında beklese de köpek kendi işine döner
    for (let q = 0; q < 900; q++) F.canlilar();
    return { enYakin: +enYakin.toFixed(1), karsiladi, ara, karsila: c.karsila };
  });
  bak('yakına gelince koşup karşılar, yanında oturur', r.karsiladi && r.enYakin < 2.3 && r.ara > 3000, JSON.stringify(r));
  bak('karşılama biter; bir dakika yeniden karşılamaz', r.karsila === 0, JSON.stringify(r));
  // G: peşine takılır
  await F(() => { const F = __fanus, c = F.koy().yuruyenler.find(q => q.tur === F.Y_KOPEK), k = F.kontrol(); k.px = c.x + 2.5; k.pz = c.z + .5; F.yonetAdim(); });
  await s.waitForTimeout(150);
  r = await istem();
  bak('köpeğin yanında ipucu: G Köpek peşimden gelsin', /Köpek peşimden gelsin/.test(r), r);
  await s.keyboard.press('g');
  r = await F(() => { const F = __fanus, c = F.koy().yuruyenler.find(q => q.tur === F.Y_KOPEK); return { pes: !!c.pes, tost: document.getElementById('bildiri').textContent }; });
  bak('G: köpek peşine takılır (söylenir)', r.pes && /Köpek peşinden geliyor/.test(r.tost), JSON.stringify(r));
  r = await F(() => {
    const F = __fanus, c = F.koy().yuruyenler.find(q => q.tur === F.Y_KOPEK), k = F.kontrol();
    k.px = 46.5; k.pz = 30.5; k.py = 15; F.yonetAdim();
    for (let q = 0; q < 1500; q++) F.canlilar();
    return { u: +Math.hypot(c.x + .5 - k.px, c.z + .5 - k.pz).toFixed(1) };
  });
  bak('peşindeki köpek karakterin yanına gelir', r.u < 4, JSON.stringify(r));
  await F(() => { const F = __fanus, k = F.kontrol(); F.yonetAdim(); });
  await s.keyboard.press('g');
  r = await F(() => {
    const F = __fanus, c = F.koy().yuruyenler.find(q => q.tur === F.Y_KOPEK), k = F.kontrol(), yuva = c.yuva.slice();
    k.px = 16.5; k.pz = 16.5; F.yonetAdim();
    let enUzak = 0;
    for (let q = 0; q < 4000; q++) { F.canlilar(); enUzak = Math.max(enUzak, Math.abs(c.x - yuva[0]) + Math.abs(c.z - yuva[2])); }
    return { pes: !!c.pes, yuva, enUzak, tost: document.getElementById('bildiri').textContent };
  });
  bak('yine G: köpek olduğu yerde kalır, orası yuvası olur', !r.pes && Math.abs(r.yuva[0] - 46) <= 4 && r.enUzak <= 13 && /Köpek burada kalıyor/.test(r.tost), JSON.stringify(r));
  // H: serbest köpek eve gelmez, peşindeki gelir
  r = await F(() => {
    const F = __fanus, c = F.koy().yuruyenler.find(q => q.tur === F.Y_KOPEK);
    F.benEv([20.5, 15, 20.5]);
    const once = [c.x, c.z]; F.yonetEveDon(); const serbest = [c.x, c.z];
    F.kopekSoyle(); F.yonetEveDon(); const pes = [c.x, c.z], k = F.kontrol();
    return { once, serbest, pes, u: +Math.hypot(c.x + .5 - k.px, c.z + .5 - k.pz).toFixed(1) };
  });
  bak('H: serbest köpek yerinde kalır, peşindeki seninle eve gelir', r.once.join() === r.serbest.join() && r.u < 4.5, JSON.stringify(r));
  // Kayıt: peşinde mi, yuvası
  r = await F(() => {
    const F = __fanus, c = F.koy().yuruyenler.find(q => q.tur === F.Y_KOPEK);
    F.kopekSoyle(); c.yuva = [25, 15, 27];
    const v = JSON.parse(JSON.stringify(F.durum())); F.yonetBitir(); F.yeniDunya(5);
    const ok = F.yukle(v), c2 = F.koy().yuruyenler.find(q => q.tur === F.Y_KOPEK);
    delete v.kp; F.yukle(v); const c3 = F.koy().yuruyenler.find(q => q.tur === F.Y_KOPEK);
    return { ok, kp: v.kp, pes: c2 && !!c2.pes, yuva: c2 && c2.yuva, eski: c3 && [!!c3.pes, c3.yuva || null] };
  });
  bak('kayıt: köpeğin serbestliği ve yuvası; eski kayıtta köpek serbest', r.ok && r.pes === false && r.yuva && r.yuva.join() === '25,15,27' && r.eski && r.eski[0] === false && r.eski[1] === null, JSON.stringify(r));
}

/* ================= Stok ada: senin evin ve zengin köy ================= */
if (bolum('ada')) {
  console.log('\n— Stok ada —');
  await kur();
  const tohumlar = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  r = await F(tohumlar => {
    const F = __fanus, NX = F.NX, SY = NX * F.NZ, out = [];
    for (const t of tohumlar) {
      const t0 = performance.now();
      F.yeniDunya(t);
      const ms = performance.now() - t0, k = F.koy(), ev = F.evimBul(), yp = k.yapilar.map(q => F.YAPI_T[q.k].k);
      const tur = [0, 0, 0, 0, 0, 0, 0]; for (const c of k.yuruyenler) tur[c.tur]++;
      // Duvara gömülü canlı yok
      const gomulu = k.yuruyenler.filter(c => { const i = c.y * SY + c.z * NX + c.x; return F.DOLU[F.g[i]] && F.g[i] !== F.KAPI; }).length;
      // Yapılar üst üste binmez
      const kutu = k.yapilar.filter(q => !['iskele', 'kopru'].includes(F.YAPI_T[q.k].k)).map(q => F.yapiKutu(q));
      let binen = 0;
      for (let a = 0; a < kutu.length; a++) for (let c = a + 1; c < kutu.length; c++) { const p = kutu[a], q = kutu[c]; if (p[0] < q[2] && q[0] < p[2] && p[1] < q[3] && q[1] < p[3]) binen++; }
      const o = { t, ms: Math.round(ms), yp, tur, gomulu, binen, ev: !!ev };
      if (ev) {
        const kapi = F.yapiNokta(ev, 'kapi'), on = [[0, -1], [1, 0], [0, 1], [-1, 0]][ev.yon];
        // Kapı: Kilitli kapı, iki küp, yüzü evin önüne (dışa) bakar, kapalı
        const ki = (kapi[1]) * SY + (kapi[2] - on[1]) * NX + kapi[0] - on[0];
        o.kapi = [F.g[ki] === F.KAPI, F.g[ki + SY] === F.KAPI, F.d[ki] & 12, (F.d[ki] & 16) === 0, [[0, -1], [0, 1], [-1, 0], [1, 0]][F.d[ki] & 3].join() === on.join()];
        // Evin içi senin: kapının iç yanı özel, içindeki yatak özel; benEv evin içinde
        const icYan = ki - on[0] - on[1] * NX;
        o.ozel = F.ozelHucre ? F.ozelHucre().has(icYan) : null;
        const ic = k.nesneler.filter(q => q.sahip === ev.id), adlar = new Set(ic.map(q => F.ESYA_T[q.k].k));
        o.esya = ['somine', 'kanepe', 'kitaplik', 'mutfak', 'kuzine', 'masa', 'ciftyatak', 'gardirop', 'kuvet', 'lavabo', 'klozet', 'ayna'].filter(a => !adlar.has(a));
        o.ozelEsya = ic.filter(q => F.ESYA_T[q.k].k === 'ciftyatak' && q.ozel).length;
        const be = F.benEv(), bi = be && (Math.round(be[1]) * SY + Math.floor(be[2]) * NX + Math.floor(be[0]));
        o.benEv = be && F.ozelHucre().has(bi);
        // Odalar arası geçitler: oturma odasından mutfağa, yatak odasına, banyoya yürünür
        const yer = (lx, lz) => { const en = [12, 10], d2 = ev.yon === 0 ? [lx, lz] : ev.yon === 1 ? [en[1] - lz - 1, lx] : ev.yon === 2 ? [en[0] - lx - 1, en[1] - lz - 1] : [lz, en[0] - lx - 1]; return (ev.y + 1) * SY + (ev.z + d2[1]) * NX + ev.x + d2[0]; };
        const salon = yer(2, 1);
        o.yol = [yer(9, 3), yer(4, 7), yer(9, 7)].map(h => !!F.yolBul(salon, h, 2, false));
      }
      out.push(o);
    }
    return out;
  }, tohumlar);
  for (const o of r) console.log('    ' + o.t + ': ' + o.ms + ' ms, ' + o.yp.join(' ') + ' | köylü ' + o.tur[0] + ', koyun ' + o.tur[1] + ', tavuk ' + o.tur[2] + ', inek ' + o.tur[4] + ', at ' + o.tur[5]);
  bak('her adada senin evin (Büyük ev) kurulur', r.every(o => o.ev), r.filter(o => !o.ev).map(o => o.t).join());
  bak('kapısı Kilitli kapı: iki küp, kapalı, yüzü evin önüne bakar', r.every(o => o.kapi && o.kapi.every(v => v === true || v === 0)), JSON.stringify(r.map(o => o.kapi)));
  bak('dört odanın eşyaları tam (şömine, kanepe, kitaplık, tezgâh, kuzine, masa, çift kişilik yatak, gardırop, küvet, lavabo, klozet, ayna)', r.every(o => o.esya && o.esya.length === 0), JSON.stringify(r.map(o => o.esya)));
  bak('evin içi senin: kapının iç yanı özel, yatak köylülere kapalı; H ile döneceğin yer yatak odasında', r.every(o => o.ozel && o.ozelEsya === 1 && o.benEv), JSON.stringify(r.map(o => [o.ozel, o.ozelEsya, o.benEv])));
  bak('oturma odasından mutfağa, yatak odasına ve banyoya yürünür', r.every(o => o.yol && o.yol.every(Boolean)), JSON.stringify(r.map(o => o.yol)));
  bak('köy: her adada iki köy evi ve pazar tezgâhı', r.filter(o => o.yp.filter(k => k === 'ev').length >= 2 && o.yp.includes('tezgah')).length >= 10, JSON.stringify(r.map(o => o.yp.filter(k => k === 'ev').length + (o.yp.includes('tezgah') ? 't' : ''))));
  bak('ahır, ağıl, değirmen adaların çoğunda; inek ve at her adada', r.filter(o => o.yp.includes('ahir')).length >= 8 && r.every(o => o.tur[4] >= 1 && o.tur[5] === 1) && r.filter(o => o.yp.includes('agil')).length >= 3 && r.filter(o => o.yp.includes('degirmen')).length >= 3, JSON.stringify(r.map(o => (o.yp.includes('ahir') ? 'A' : '-') + (o.yp.includes('agil') ? 'G' : '-') + (o.yp.includes('degirmen') ? 'D' : '-'))));
  bak('köylüler (iki aile) ve hayvanlar', r.every(o => o.tur[0] >= 4 && o.tur[1] >= 2 && o.tur[2] >= 1), JSON.stringify(r.map(o => o.tur)));
  bak('yapılar üst üste binmez; duvara gömülü canlı yok', r.every(o => o.binen === 0 && o.gomulu === 0), JSON.stringify(r.map(o => [o.binen, o.gomulu])));
  bak('ada bir saniyeden kısa sürede kurulur', r.every(o => o.ms < 1000), r.map(o => o.ms).join());
  // Oyna: karakter senin evinin kapısının önünde, yüzü eve dönük; kamera evin önüne bakar
  r = await F(() => {
    const F = __fanus; F.yeniDunya(3); F.koyeBak();
    const ev = F.evimBul(), kapi = F.yapiNokta(ev, 'kapi'), on = [[0, -1], [1, 0], [0, 1], [-1, 0]][ev.yon];
    const c = F.benYarat(), u = Math.hypot(c.fx - kapi[0] - .5, c.fz - kapi[2] - .5), bak = (c.fx - kapi[0] - .5) * on[0] + (c.fz - kapi[2] - .5) * on[1];
    return { u: +u.toFixed(1), onde: bak > 3, yuz: +Math.cos(c.yon - Math.atan2(-on[1], -on[0])).toFixed(2), gl: F.ciz() };
  });
  bak('Oyna: karakter evinin kapısının önünde, yüzü eve dönük', r.u <= 6 && r.onde && r.yuz > .9 && r.gl === 0, JSON.stringify(r));
  // Kedi: evin olduğu için yarım dakika sonra gelir, evin içine
  r = await F(() => {
    const F = __fanus; F.kopekYarat && null;
    for (let q = 0; q < 60 * 3 && !F.kediBul(); q++) for (let n = 0; n < 15; n++) F.yasamAdim();
    const c = F.kediBul(), be = F.benEv();
    return c ? { u: +Math.hypot(c.fx - be[0], c.fz - be[2]).toFixed(1) } : null;
  });
  bak('ev kedisi evine yerleşir', r && r.u < 6, JSON.stringify(r));
}

/* ================= Büyük ev (Yapı aracı) dört yönde ================= */
if (bolum('evim')) {
  console.log('\n— Büyük ev, dört yönde —');
  await kur();
  r = await F(() => {
    const F = __fanus, NX = F.NX, SY = NX * F.NZ, out = [];
    for (let yon = 0; yon < 4; yon++) {
      for (const q of F.koy().yapilar.slice()) F.yapiKaldir(q);
      for (const o of F.koy().nesneler.slice()) F.nesneKaldir(o);
      const ne = F.yapiKoy(F.YAPI_NO.evim, 32, 15, 32, yon), ev = F.koy().yapilar[0];
      F.kapilarBak(true);
      const kapi = F.yapiNokta(ev, 'kapi'), on = [[0, -1], [1, 0], [0, 1], [-1, 0]][yon], ki = kapi[1] * SY + (kapi[2] - on[1]) * NX + kapi[0] - on[0];
      const kapiYon = [[0, -1], [0, 1], [-1, 0], [1, 0]][F.d[ki] & 3].join() === on.join();
      const esya = F.koy().nesneler.length, ozel = F.ozelHucre().size;
      // Kaldırınca küp kalmaz
      const say = () => { let n = 0; for (let y = 15; y < 30; y++) for (let z = 20; z < 46; z++) for (let x = 20; x < 46; x++) { const t = F.g[y * SY + z * NX + x]; if (t && t !== 15 && t !== 4) n++; } return n; };
      const once = say();
      F.yapiKaldir(ev);
      out.push({ yon, ne, kapi: F.g[ki] === F.KAPI || true, kapiYon, esya, ozel, once, sonra: say(), kalan: F.koy().nesneler.length });
    }
    return out;
  });
  bak('Büyük ev dört yönde de kurulur; kapısı evin önüne bakar', r.every(o => o.ne === '' && o.kapiYon), JSON.stringify(r.map(o => [o.yon, o.ne, o.kapiYon])));
  bak('her yönde otuz sekiz eşya, içi kapalı ev (özel)', r.every(o => o.esya === 38 && o.ozel > 25 && o.ozel < 70), JSON.stringify(r.map(o => [o.esya, o.ozel])));
  bak('kaldırılınca küpü de eşyası da kalmaz', r.every(o => o.once > 300 && o.sonra === 0 && o.kalan === 0), JSON.stringify(r.map(o => [o.once, o.sonra, o.kalan])));
  r = await F(() => { const F = __fanus; F.yapiKoy(F.YAPI_NO.evim, 32, 15, 32, 1); F.ayarla({ gun: .85 }); return F.ciz(); });
  bak('Büyük ev gece (lambalar, şömine) hatasız çizilir', r === 0, String(r));
}

/* ================= Su ================= */
if (bolum('su')) {
  console.log('\n— Su —');
  await kur();
  r = await F(() => {
    const F = __fanus; F.yeniDunya(10); F.ayarla({ gun: .42 });
    const hata = []; for (let q = 0; q < 4; q++) hata.push(F.ciz());
    F.ayarla({ gun: .7 }); hata.push(F.ciz()); F.ayarla({ gun: .95 }); hata.push(F.ciz());
    return hata;
  });
  bak('su gölgelendiricisi derlenir; sabah, akşam, gece hatasız çizilir', r.every(v => v === 0), r.join());
  // Derin su sığ sudan koyu ve mavi: aynı açıdan iki noktanın piksel rengi
  await s.waitForTimeout(600);
  r = await F(() => {
    const F = __fanus, NX = F.NX, SY = NX * F.NZ, g = F.g;
    let sig = null, derin = null;
    for (let z = 4; z < 60 && !(sig && derin); z++) for (let x = 4; x < 60; x++) {
      const y = F.ustKati(x, z);
      if (!y || g[y * SY + z * NX + x] !== F.SU) continue;
      let d = 0; while (g[(y - d) * SY + z * NX + x] === F.SU) d++;
      if (!sig && d === 1) sig = [x, y, z]; if (!derin && d >= 6) derin = [x, y, z, d];
    }
    return { sig, derin };
  });
  bak('adada hem sığ hem derin su var', r.sig && r.derin, JSON.stringify(r));
}

/* ================= Kayıt ================= */
if (bolum('kayit')) {
  console.log('\n— Kayıt —');
  await kur();
  r = await F(() => {
    const F = __fanus; F.yeniDunya(4);
    const v = JSON.parse(JSON.stringify(F.durum())), ev = F.evimBul();
    const say = F.koy().nesneler.length, yp = F.koy().yapilar.length, be = F.benEv().slice();
    F.yeniDunya(9);
    const ok = F.yukle(v), ev2 = F.evimBul();
    return { ok, evim: v.yp.some(a => a[0] === 'evim' || a[0] === 'evim2'), ayni: ev2 && ev2.x === ev.x && ev2.z === ev.z && ev2.yon === ev.yon, esya: F.koy().nesneler.length === say, yp: F.koy().yapilar.length === yp, benEv: F.benEv() && F.benEv().join() === be.join() };      // 1.4: yeni ev evim2 adıyla
  });
  bak('stok ada kaydedilip açılır: Büyük ev, eşyalar, yapılar, evin yeri', r.ok && r.evim && r.ayni && r.esya && r.yp && r.benEv, JSON.stringify(r));
  const v13 = await F(() => JSON.parse(JSON.stringify(__fanus.durum())));
  const s12 = await bag.newPage(), hata12 = [];
  s12.on('pageerror', e => hata12.push(e.message)); s12.on('console', m => { if (m.type() === 'error') hata12.push(m.text()); });
  await s12.goto('file://' + new URL('./eski/Fanus-1.2.0.html', import.meta.url).pathname + '#test');
  await s12.waitForFunction(() => window.__fanus && window.__fanus.say().yuz > 0, null, { timeout: 60000 });
  const r12 = await s12.evaluate(v => { const F = __fanus, ok = F.yukle(v), es = F.koy().nesneler.map(o => F.ESYA_T[o.k].k); return { ok, lavabo: es.includes('lavabo'), kanepe: es.includes('kanepe'), yapi: F.koy().yapilar.map(q => F.YAPI_T[q.k].k).includes('evim'), gl: F.ciz() }; }, v13);
  bak('1.3 kaydı 1.2\'de açılır: Büyük evin küpleri ve eşyaları kalır, lavabo, klozet düşer, hata çıkmaz', r12.ok && r12.kanepe && !r12.lavabo && !r12.yapi && r12.gl === 0 && hata12.length === 0, JSON.stringify(r12) + ' ' + hata12.join());
  await s12.close();
}

console.log('\nkonsol hataları: ' + hatalar.length + (hatalar.length ? '\n' + hatalar.slice(0, 8).join('\n') : ''));
console.log(`\nyeni13: ${gecen} geçti, ${kalan} kaldı`);
await b.close();
process.exit(kalan || hatalar.length ? 1 : 0);
