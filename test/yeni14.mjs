// 1.4: köşede birleşen çit, beyaz ve koyu çit, çit kapısı (oynarken çite E), ağılın kapısı; bir küp yüksek Büyük ev, bahçe çiti;
// 1.3 evinin dönüşümü; yangında dayanaksız kalan yapının çökmesi; köylülerin yangın söndürmesi; kayıt.

// Kullanım: node test2/yeni14.mjs [sayfa]   (ESKI: 1.3 sayfası, dönüşüm denemesi için)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const SAYFA = process.argv[2] || '/home/claude/fanus/dist/Fanus.html';
const ESKI = process.env.ESKI || '/home/claude/fanus/test2/eski/Fanus-1.3.0.html';
const BOLUM = process.env.BOLUM || "";      // yalnızca bu bölümler (virgülle): arayuz,cit,kapi,ev,donusum,cokme,itfaiye,kayit
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const bag = await b.newContext({ viewport: { width: 1100, height: 720 }, deviceScaleFactor: 1 });
await bag.addInitScript(() => { try { if (!localStorage.getItem('fanus3b.tercih')) localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: Array.from({ length: 52 }, (_, n) => n), gordu: 1, surum: '1.4.1' })); } catch (_) {} });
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
  await s.waitForTimeout(600);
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
    window.__esyalar = () => F.koy().nesneler.map(o => [F.ESYA_T[o.k].k, o.x, o.y, o.z, o.yon]);
    // Yapının yerel küpü → dünya (planKur'daki gibi)
    window.__yerel = (r, x, y, z) => { const en = F.YAPI_T[r.k].en, p = r.yon === 0 ? [x + .5, z + .5] : r.yon === 1 ? [en[1] - z - .5, x + .5] : r.yon === 2 ? [en[0] - x - .5, en[1] - z - .5] : [z + .5, en[0] - x - .5]; return [r.x + Math.floor(p[0]), r.y + y, r.z + Math.floor(p[1])]; };
    window.__yg = (r, x, y, z) => { const p = __yerel(r, x, y, z); return g[p[1] * SY + p[2] * NX + p[0]]; };
    window.__yd = (r, x, y, z) => { const p = __yerel(r, x, y, z); return d[p[1] * SY + p[2] * NX + p[0]]; };
    F.uyandir();
  });
  await s.waitForTimeout(250);
}
const kareBekle = () => s.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))));
const ekranP = async (x, y, z) => { await s.waitForTimeout(150); await kareBekle(); return F(([x, y, z]) => __fanus.ekranP(x, y, z), [x, y, z]); };
const dur = async (x, z, bakY, bakE, birinci, y) => { await F(([x, z, a, e, b, y]) => __dur(x, z, a, e, b, y === null ? undefined : y), [x, z, bakY, bakE, birinci, y === undefined ? null : y]); await s.waitForTimeout(300); await kareBekle(); };
const tost = () => F(() => { const e = document.getElementById('bildiri'); return e.hidden ? '' : e.textContent; });
const istem = () => F(() => document.getElementById('yonetIstem').textContent);
const gotur = async (x, y, z) => { const p = await ekranP(x, y, z); if (!p) return false; await s.mouse.move(p[0], p[1]); await s.waitForTimeout(200); await kareBekle(); await kareBekle(); return true; };
let r, r2;
const oyna = async () => { await F(() => document.getElementById('oynaBtn').click()); await s.waitForTimeout(500); };
const esya = (ad, x, y, z, yon) => F(([ad, x, y, z, yon]) => { const F = __fanus, o = F.nesneKoy(F.ESYA_NO[ad], x, y, z, yon || 0, 0); return o ? F.koy().nesneler.indexOf(o) : -1; }, [ad, x, y, z, yon]);
// Çitlerin çizimdeki kutu sayısı: çitler varken ve kaldırılınca kurulan kutuların farkı (çim büyüdükçe öbür kutular değişir)
const citKutu = () => F(() => {
  const F = __fanus, k = F.koy(), cit = k.nesneler.filter(o => F.ESYA_T[o.k].cit !== undefined);
  F.ciz(); const a = F.say().kutu;
  const kay = cit.map(o => [o.k, o.x, o.y, o.z, o.yon]); cit.forEach(o => F.nesneKaldir(o));
  F.ciz(); const b = F.say().kutu;
  kay.forEach(e => F.nesneKoy(e[0], e[1], e[2], e[3], e[4], 0)); F.ciz();
  return a - b;
});

/* ================= Arayüz: 1.4 yenilikleri, keşifler, çekmeceler, yardım ================= */
if (bolum('arayuz')) {
  console.log('\n— Arayüz —');
  const ac = async surum => {
    const bg = await b.newContext({ viewport: { width: 1100, height: 720 } });
    await bg.addInitScript(sv => { try { localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: Array.from({ length: 50 }, (_, n) => n), gordu: 1, surum: sv })); } catch (_) {} }, surum);
    const sg = await bg.newPage();
    await sg.goto('file://' + SAYFA);
    let yazi = '';
    for (let q = 0; q < 160 && !/bir küp yükseldi/.test(yazi); q++) { await sg.waitForTimeout(250); yazi = await sg.evaluate(() => { const e = document.getElementById('bildiri'); return e ? e.textContent : ''; }).catch(() => ''); }
    const surumYazi = await sg.evaluate(() => document.getElementById('surum').textContent).catch(() => '');
    await bg.close();
    return { yazi, surumYazi };
  };
  r = await ac('1.3.0');
  bak('1.3\'ten gelene 1.4 yenilikleri (1.3 yazısı yinelenmez)', /Fanus 1\.[4-9]\.\d/.test(r.yazi) && /Büyük ev bir küp yükseldi, çatısına pencereler geldi\. Çitler köşede birleşir; beyaz ve koyu çit var, oynarken bir çite E onu çit kapısı yapar\. Yangında duvarları yanan çatı çöker; köylüler kovayla su taşıyıp yangını söndürür\./.test(r.yazi) && !/dört odalı/.test(r.yazi), r.yazi.slice(0, 320));
  bak('sürüm etiketi 1.4 ya da sonrası', /1\.[4-9]\.\d/.test(r.surumYazi), r.surumYazi);
  r = await ac('1.2.0');
  bak('1.2\'den gelene 1.3 ve 1.4 yenilikleri birlikte', /dört odalı Büyük evin/.test(r.yazi) && /bir küp yükseldi/.test(r.yazi) && !/Mutfak ve pazar/.test(r.yazi), r.yazi.slice(0, 200));
  await kur();
  r = await F(() => {
    const F = __fanus, K = F.KESIF;
    const cY = F.YAPI_T.map((y, n) => [y.k, n]).filter(a => !F.YAPI_T[a[1]].eski);
    return { kesif: K.length, yeni: K.filter(e => e.k === F.K_COKME || e.k === F.K_SONDUR).map(e => [e.k, e.ad, e.s]), cit: ['cit', 'citbeyaz', 'citkoyu'].map(k => F.ESYA_T[F.ESYA_NO[k]].cit), grup: F.ESYA_GRUP.find(g => g[0] === 'Bahçe')[1].split(' ').slice(0, 3).join(' '),
      evim: F.YAPI_T[F.YAPI_NO.evim].eski === 1, evim2: F.YAPI_T[F.YAPI_NO.evim2].ad, oyuncu: F.YAPI_T.filter(y => y.oyuncu).length, cekmece: cY.filter(a => F.YAPI_T[a[1]].ad === 'Büyük ev').map(a => a[0]),
      yardim: [...document.querySelectorAll('#yardim dt, dt')].map(e => e.textContent).filter(t => /1\.4/.test(t)) };
  });
  bak('keşifler (1.6\'da 70); 1.4\'ün yenileri Çöken çatı ve Söndürme', r.kesif === 70 && r.yeni[0][1] === 'Çöken çatı' && r.yeni[1][1] === 'Söndürme' && r.yeni[0][2] === 'cokme' && r.yeni[1][2] === 'kova', JSON.stringify(r.yeni));
  bak('Bahçe başlığında Çit, Beyaz çit, Koyu çit (renk 0, 1, 2)', r.grup === 'cit citbeyaz citkoyu' && r.cit.join() === '0,1,2', r.grup + ' ' + r.cit);
  bak('yapılarda tek Büyük ev görünür (1.3\'teki gizli)', r.evim && r.evim2 === 'Büyük ev' && r.cekmece.join() === 'evim2' && r.oyuncu === 2, JSON.stringify(r.cekmece));
  bak('yardımda Çit (1.4) ve Yangın (1.4)', r.yardim.includes('Çit (1.4)') && r.yardim.includes('Yangın (1.4)'), JSON.stringify(r.yardim));
  r = await F(() => { const F = __fanus; F.aracSec(F.A.esya); F.sec({ esya: F.ESYA_NO.citbeyaz }); return document.getElementById('ipucu').textContent; });
  bak('Eşya aracında çit seçiliyken ipucu: köşede birleşir, çit kapısı nerede', /köşede birleşir/.test(r), r.slice(0, 160));
  r = await F(() => { const F = __fanus; F.aracSec(F.A.yapi); const b = [...document.querySelectorAll('#cekmeceIc .cesit')].map(e => e.title); return b.filter(t => t === 'Büyük ev').length; });
  bak('Yapı çekmecesinde bir Büyük ev', r === 1, String(r));
}

/* ================= Çit: köşe, T, artı birleşir; düz çit eskisi gibi; çit kapısının rengi ================= */
if (bolum('cit')) {
  console.log('\n— Çit —');
  await kur();
  await esya('cit', 30, 15, 30, 1);
  r = await citKutu();
  bak('tek başına çit: iki direk, iki başlık, iki kuşak, üç çıta (9 kutu)', r === 9, String(r));
  // L: x boyunca 30..33 (yön 1), köşeden z boyunca 31..33 (yön 0)
  for (let x = 31; x <= 33; x++) await esya('cit', x, 15, 30, 1);
  for (let z = 31; z <= 33; z++) await esya('cit', 30, 15, z, 0);
  r = await F(() => { const F = __fanus; F.citHaritasi(); const i = __i(30, 15, 30), j = __i(31, 15, 30), k = __i(30, 15, 33); return { kose: [0, 1, 2, 3].map(q => F.citBag(i, q)), duz: [0, 1, 2, 3].map(q => F.citBag(j, q)), uc: [0, 1, 2, 3].map(q => F.citBag(k, q)) }; });
  bak('köşedeki çit iki yana bağlı (+x, +z); kolları kendi eksenlerinde', r.kose.join() === '1,0,1,0' && r.duz.join() === '1,1,0,0' && r.uc.join() === '0,0,0,1', JSON.stringify(r));
  r2 = await citKutu();
  bak('L: köşe ortada direk + iki yarım kuşak (8 kutu), altı düz çit 9\'ar: 62', r2 === 8 + 6 * 9, String(r2));
  // T ve artı
  await kur();
  for (let x = 28; x <= 34; x++) await esya('citbeyaz', x, 15, 26, 1);
  for (let z = 27; z <= 29; z++) await esya('citbeyaz', 31, 15, z, 0);
  const b2 = await F(() => { const F = __fanus; F.citHaritasi(); return [0, 1, 2, 3].map(q => F.citBag(__i(31, 15, 26), q)); });
  r = await citKutu();
  await kur();
  for (let x = 28; x <= 34; x++) if (x !== 31) await esya('citkoyu', x, 15, 34, 3);
  for (let z = 31; z <= 37; z++) await esya('citkoyu', 31, 15, z, 2);
  const b3 = await F(() => { const F = __fanus; F.citHaritasi(); return [0, 1, 2, 3].map(q => F.citBag(__i(31, 15, 34), q)); });
  r2 = await citKutu();
  bak('T: ortadaki üç yana bağlı (11 kutu); artı: dört yana (14 kutu)', b2.join() === '1,1,1,0' && r === 11 + 9 * 9 && b3.join() === '1,1,1,1' && r2 === 14 + 12 * 9, JSON.stringify([b2, r, b3, r2]));
  // Çit kapısı: sıranın içinde; yanındaki uçta direk yok (kapının dikmesi yeter), rengi yandaki çitten
  await kur();
  for (let x = 28; x <= 34; x++) if (x !== 31) await esya('citbeyaz', x, 15, 30, 1);
  await F(() => __koy(31, 15, 30, __fanus.KAPI, 8));
  r = await F(() => { const F = __fanus; F.citHaritasi(); const i = __i(31, 15, 30); return { bag: [F.citBag(__i(30, 15, 30), 0), F.citBag(__i(32, 15, 30), 1)], renk: F.citKapiRenk(i).direk, kap: F.kapiCit(i) }; });
  const kb = await citKutu();
  bak('kapı sırada: iki yanındaki çit ona bağlı; kapı beyaz çitin rengini alır', r.bag.join() === '2,2' && r.renk === '#ebe6dc' && r.kap, JSON.stringify(r));
  bak('kapıya değen uçta çit direği yok: 6 çit × 9 − 2 × (direk + başlık)', kb === 6 * 9 - 4, String(kb));
  r = await F(() => { const F = __fanus; F.ciz(); return F.kutular(() => F.kapilarCiz()).length; });
  bak('çit kapısının kanadı çizilir (iki kuşak, üç çıta, mandal)', r === 6, String(r));
  r = await F(() => { const F = __fanus, i = __i(31, 15, 30); __fanus.koy().nesneler.filter(o => o.z === 30).forEach(o => F.nesneKaldir(o)); F.citHaritasi(); const a = F.citKapiRenk(i).direk; F.nesneKoy(F.ESYA_NO.citkoyu, 30, 15, 30, 1, 0); F.citHaritasi(); return [a, F.citKapiRenk(i).direk]; });
  bak('yanında çit yoksa kapı doğal ahşap; koyu çitin yanında koyu', r[0] === '#b98d5e' && r[1] === '#5b4130', JSON.stringify(r));
  // Dik kapı (z ekseninde) x yanındaki çite bağlanmaz
  r = await F(() => { const F = __fanus, i = __i(31, 15, 30); __fanus.d[i] = 8 | 2; F.citHaritasi(); return F.citBag(__i(30, 15, 30), 0); });
  bak('yönü uymayan kapıya çit bağlanmaz', r === 0, String(r));
  r = await F(() => { const F = __fanus; F.ayarla({ gun: .85 }); return F.ciz(); });
  bak('çitler gece de hatasız çizilir', r === 0, String(r));
}

/* ================= Çit kapısı yap (oynarken çite E), geri al; ağılın kapısı ================= */
if (bolum('kapi')) {
  console.log('\n— Çit kapısı —');
  await kur();
  for (let x = 28; x <= 34; x++) await esya('citbeyaz', x, 15, 30, 1);
  await oyna();
  await dur(31.5, 27.6, Math.PI / 2, -.35);
  await gotur(31.5, 15.5, 30.5);
  r = await F(() => { const e = __fanus.yonetIsNe(); return e && { ne: e.ne, ad: e.ad }; });
  r2 = await istem();
  bak('çite bakınca E: Çit kapısı yap (ipucunda)', r && r.ne === 'citkapi' && r.ad === 'Çit kapısı yap' && /Çit kapısı yap/.test(r2), JSON.stringify(r) + ' ' + r2.slice(0, 120));
  await s.keyboard.press('e');
  await s.waitForTimeout(200);
  r = await F(() => ({ g: __g(31, 15, 30), d: __d(31, 15, 30), es: __esyalar().filter(e => e[1] === 31).length, n: __esyalar().length, t: document.getElementById('bildiri').textContent }));
  bak('E: o çit çit kapısı olur (x boyunca, kapalı); öbür çitler yerinde; ne yapıldığı yazar', r.g === 31 && (r.d & 12) === 8 && (r.d & 3) < 2 && !(r.d & 16) && r.es === 0 && r.n === 6 && /Çit kapısı oldu/.test(r.t), JSON.stringify(r));
  r = await F(() => { const F = __fanus; F.citHaritasi(); return [F.citBag(__i(30, 15, 30), 0), F.citKapiRenk(__i(31, 15, 30)).direk]; });
  bak('yeni kapı sıraya bağlanır ve beyaz olur', r[0] === 2 && r[1] === '#ebe6dc', JSON.stringify(r));
  await gotur(31.5, 15.5, 30.5);
  r = await F(() => { const e = __fanus.yonetIsNe(); return e && e.ad; });
  await s.keyboard.press('e');
  await s.waitForTimeout(200);
  r2 = await F(() => __d(31, 15, 30) & 16);
  bak('kapı E ile açılır', /Kapıyı aç/.test(r) && r2 === 16, r + ' ' + r2);
  await F(() => { __fanus.d[__i(31, 15, 30)] &= ~48; });
  await F(() => __fanus.gecmisGeri());
  r = await F(() => ({ g: __g(31, 15, 30), es: __esyalar().filter(e => e[1] === 31), t: document.getElementById('bildiri').textContent }));
  bak('Ctrl+Z: kapı gider, çit aynı yönde geri gelir', r.g === 27 && r.es.length === 1 && r.es[0].join() === 'citbeyaz,31,15,30,1' && /çit kapısı/.test(r.t), JSON.stringify(r));
  await F(() => __fanus.gecmisIleri());
  r = await F(() => ({ g: __g(31, 15, 30), es: __esyalar().filter(e => e[1] === 31).length }));
  bak('Ctrl+Y: yine kapı', r.g === 31 && r.es === 0, JSON.stringify(r));
  // z boyunca çit: kapının yüzü ±x'e (kanadı z boyunca)
  await F(() => { const F = __fanus; F.nesneKoy(F.ESYA_NO.cit, 36, 15, 31, 0, 0); });
  r = await F(() => { const F = __fanus, o = F.koy().nesneler.find(o => o.x === 36 && o.z === 31); return F.citKapiYap(o) ? __d(36, 15, 31) : -1; });
  bak('z boyunca çitten yapılan kapı z boyunca uzanır', r >= 0 && (r & 12) === 8 && (r & 3) >= 2, String(r));
  // Köylüyle (yönetilen köylü) çit kapısı yapılmaz
  await F(() => __fanus.yonetBitir());
  await esya('cit', 31, 15, 24, 1);
  r = await F(() => { const F = __fanus, c = F.yuruyenBirak(0, 31, 21, 15, 3); c.yas = 60 * 60 * 20; F.yonetBasla({ tip: 'yuruyen', c }); return !!F.kontrol(); });
  await dur(31.5, 21.6, Math.PI / 2, -.35);
  await gotur(31.5, 15.5, 24.5);
  r = await F(() => { const e = __fanus.yonetIsNe(); return e ? e.ne : null; });
  bak('yönetilen köylü çiti kapıya çeviremez (yalnızca senin karakterin)', r !== 'citkapi', String(r));
  await F(() => __fanus.yonetBitir());
  // Ağıl: açıklığında çit kapısı; köşeleri birleşik; koyunlar içeride kalır
  await kur();
  r = await F(() => {
    const F = __fanus, ne = F.yapiKoy(F.YAPI_NO.agil, 32, 15, 32, 0), r = F.koy().yapilar[0];
    F.citHaritasi();
    const p = __yerel(r, 3, 1, 0), kp = __yerel(r, 0, 1, 0), i = __i(p[0], p[1], p[2]), ki = __i(kp[0], kp[1], kp[2]);
    return { ne, g: F.g[i], d: F.d[i], kose: [0, 1, 2, 3].map(q => F.citBag(ki, q)).filter(Boolean).length, sayilan: F.yapiPlan(r.k, r.yon).h.filter(h => h[3] === F.KAPI)[0][4] };
  });
  bak('ağılın açıklığında çit kapısı (yapının sayılan küplerinden değil); köşesi iki yana bağlı', r.ne === '' && r.g === 31 && (r.d & 12) === 8 && r.kose === 2 && r.sayilan === 1, JSON.stringify(r));
  r = await F(() => {
    const F = __fanus, r = F.koy().yapilar[0], ic = __yerel(r, 3, 1, 3), c = F.yuruyenBirak(1, ic[0], ic[2], ic[1], 0);
    for (let n = 0; n < 60 * 40; n++) F.canlilar();
    const b = [r.x, r.z, r.x + 7, r.z + 7];
    return { ic: c.x > b[0] && c.x < b[2] - 1 && c.z > b[1] && c.z < b[3] - 1, yer: [c.x, c.z], b };
  });
  bak('ağıldaki koyun kırk saniyede dışarı çıkmaz (kapı kapalı)', r.ic, JSON.stringify(r));
}

/* ================= Büyük ev: bir küp yüksek; pencereler, çatı pencereleri; bahçe çiti ve kapısı ================= */
if (bolum('ev')) {
  console.log('\n— Büyük ev —');
  await kur();
  const ozet = await F(() => {
    const F = __fanus, out = [];
    for (const t of [10, 21, 33, 47]) {
      F.yeniDunya(t);
      const ev = F.evimBul(), k = F.koy(), SY = F.NX * F.NZ;
      const yg = (x, y, z) => __yg(ev, x, y, z), yd = (x, y, z) => __yd(ev, x, y, z);
      const bahce = k.nesneler.filter(o => F.ESYA_T[o.k].k === 'citbeyaz'), kp = __yerel(ev, 4, 1, -5), ki = __i(kp[0], kp[1], kp[2]);
      const yol = [-2, -3, -4, -6].map(z => [yg(4, 0, z), yd(4, 0, z)]);
      const bb = F.evimKutusu(ev), bank = k.nesneler.find(o => F.ESYA_T[o.k].k === 'bank' && !o.sahip && o.x >= bb[0] && o.x < bb[2] && o.z >= bb[1] && o.z < bb[3]);
      const ic = __yerel(ev, 5, 1, -3), icI = __i(ic[0], ic[1], ic[2]);
      const agil = k.yapilar.find(r => F.YAPI_T[r.k].k === 'agil'), koyun = k.yuruyenler.filter(c => c.tur === 1);
      const agilIc = agil ? koyun.filter(c => c.x > agil.x - 1 && c.x < agil.x + 7 && c.z > agil.z - 1 && c.z < agil.z + 7).length : -1;
      // Köyden bahçe kapısının önüne yürünür (patika oraya çizilir); kapının içi bahçe
      const bp = ev.bahce, kev = k.yapilar.find(q => F.YAPI_T[q.k].k === 'ev'), kk = kev && F.yapiNokta(kev, 'kapi');
      const ai = kk ? F.yerBul(kk[0], kk[2], kk[1], 2) : -1, bi = bp ? F.yerBul(bp[0], bp[2], bp[1], 2) : -1, pat = ai > 0 && bi > 0 && !!F.yolBul(ai, bi, 2, false);
      out.push({ t, k: F.YAPI_T[ev.k].k, cati: F.YAPI_T[ev.k].cati, yon: ev.yon,
        duvar: [yg(5, 1, 0), yd(5, 1, 0), yg(5, 2, 0), yg(5, 3, 0), yg(5, 4, 0), yd(5, 4, 0), yg(0, 4, 0), yg(5, 4, 9), yg(5, 5, 0)],
        pencere: [yg(2, 2, 0), yg(2, 3, 0), yg(9, 3, 0), yg(11, 3, 6), yg(3, 3, 9)], cati5: [yg(3, 5, -1), yg(3, 6, 0), yg(3, 7, 1), yg(3, 7, 2), yg(3, 5, 10)],
        catiPen: [yg(2, 7, 0), yg(9, 7, 0)], baca: [yg(-1, 9, 3), yg(-1, 10, 3)], kapi: [yg(4, 1, 0), yg(4, 2, 0), yd(4, 1, 0) & 12],
        esya: k.nesneler.filter(o => o.sahip === ev.id).length, noktalar: ['kapi', 'ic', 'yatak', 'baca'].map(a => { const p = F.yapiNokta(ev, a), q = __yerel(ev, ...{ kapi: [4, 1, -1], ic: [5, 1, 2], yatak: [4, 1, 7], baca: [-1, 10, 3] }[a]); return p && p.join() === q.join(); }).every(Boolean),
        bahce: bahce.length, bkapi: [F.g[ki], F.d[ki] & 12], yol, bank: bank ? bank.x >= bb[0] && bank.x < bb[2] && bank.z >= bb[1] && bank.z < bb[3] : false, ozel: F.ozelHucre().has(icI), agilIc, koyun: koyun.length, pat, kapiSay: F.kapi().durum.length });
    }
    return out;
  });
  for (const e of ozet) bak('tohum ' + e.t + ' (yön ' + e.yon + '): yeni Büyük ev (evim2, çatısı 5. katta); duvar dört küp: kumtaşı, sıva, sıva, koyu kiriş kuşağı; üstü boş', e.k === 'evim2' && e.cati === 5 && e.duvar.join() === '22,1,23,23,20,1,20,20,0', JSON.stringify(e.duvar));
  bak('pencereler iki küp boyunda (önde, yanda, arkada)', ozet.every(e => e.pencere.every(t => t === 26)), JSON.stringify(ozet.map(e => e.pencere)));
  bak('çatı bir küp yukarıda: saçak 5., basamaklar 6. ve 7. katta', ozet.every(e => e.cati5.every(t => t === 24)), JSON.stringify(ozet.map(e => e.cati5)));
  bak('ön çatıda iki çatı penceresi (sıva küp, süslü)', ozet.every(e => e.catiPen.every(t => t === 23)), JSON.stringify(ozet.map(e => e.catiPen)));
  bak('baca bir küp uzun; kapı Kilitli kapı (iki küp)', ozet.every(e => e.baca[0] === 21 && e.baca[1] === 0 && e.kapi[0] === 31 && e.kapi[1] === 31 && e.kapi[2] === 0), JSON.stringify(ozet.map(e => [e.baca, e.kapi])));
  bak('otuz sekiz eşya; adlı noktalar 1.3\'tekiyle aynı yerde', ozet.every(e => e.esya === 38 && e.noktalar), JSON.stringify(ozet.map(e => [e.esya, e.noktalar])));
  bak('ön bahçe beyaz çitle çevrili (19 parça) ve kapının karşısında çit kapısı', ozet.every(e => e.bahce === 19 && e.bkapi[0] === 31 && e.bkapi[1] === 8), JSON.stringify(ozet.map(e => [e.bahce, e.bkapi])));
  bak('kapıdan çit kapısına ve önüne kumtaşı basamak taşları (zemin taşsa taş kalır)', ozet.every(e => e.yol.every(([t, v]) => (t === 22 && v === 1) || t === 4)) && ozet.some(e => e.yol.filter(([t]) => t === 22).length >= 3), JSON.stringify(ozet.map(e => e.yol)));
  bak('bank bahçenin içinde; bahçe senin (köylüler girmez)', ozet.every(e => e.bank && e.ozel), JSON.stringify(ozet.map(e => [e.bank, e.ozel])));
  bak('ağılın koyunları ağılda kalır (bahçeye taşınmaz)', ozet.every(e => e.agilIc < 0 || e.agilIc >= 1), JSON.stringify(ozet.map(e => [e.agilIc, e.koyun])));
  bak('köyden bahçe kapısının önüne yürünür (patika oraya gelir)', ozet.filter(e => e.pat).length >= 3, JSON.stringify(ozet.map(e => e.pat)));
  bak('kapılar: evin kapısı, bahçe kapısı, ağıl kapısı', ozet.every(e => e.kapiSay >= 2 && e.kapiSay <= 3) && ozet.some(e => e.kapiSay === 3), JSON.stringify(ozet.map(e => e.kapiSay)));
  // Oyna: karakter bahçe kapısının önünde (dışında) belirir, köpeğin yuvası orası
  await F(() => __fanus.yeniDunya(10));
  await oyna();
  r = await F(() => { const F = __fanus, ev = F.evimBul(), k = F.kontrol(), p = __yerel(ev, 4, 1, -6), q = __yerel(ev, 4, 1, -5), y = F.kopekYuva(); return { ben: [Math.floor(k.px), Math.floor(k.pz)], dis: [p[0], p[2]], kapi: [q[0], q[2]], yuva: y, ozel: F.ozelHucre().has(__i(Math.floor(k.px), Math.floor(k.py), Math.floor(k.pz))) }; });
  bak('Oyna: karakter bahçe kapısının dışında belirir (bahçenin içinde değil)', Math.abs(r.ben[0] - r.dis[0]) + Math.abs(r.ben[1] - r.dis[1]) <= 2 && !r.ozel, JSON.stringify(r));
  await F(() => __fanus.yonetBitir());
  // Yapı aracıyla kurulan Büyük ev: bahçesiz, aynı yapı
  await kur();
  r = await F(() => { const F = __fanus, ne = F.yapiKoy(F.YAPI_NO.evim2, 32, 15, 32, 1), ev = F.koy().yapilar[0]; return { ne, k: F.YAPI_T[ev.k].k, esya: F.koy().nesneler.length, cit: F.koy().nesneler.filter(o => F.ESYA_T[o.k].cit !== undefined).length, gl: F.ciz() }; });
  bak('Yapı aracından Büyük ev (yön 1): kurulur, otuz sekiz eşya, bahçe çiti yok, hatasız çizilir', r.ne === '' && r.k === 'evim2' && r.esya === 38 && r.cit === 0 && r.gl === 0, JSON.stringify(r));
  r = await F(() => { const F = __fanus; F.catiAyarla(true); F.ciz(); const k = F.say().kutu; F.catiAyarla(false); F.ciz(); return [k, F.say().kutu]; });
  bak('çatı gizlenince çatı pencereleri de gizlenir (kutu azalır)', r[0] < r[1], JSON.stringify(r));
  r = await F(() => { const F = __fanus; F.ayarla({ gun: .85 }); return F.ciz(); });
  bak('gece de hatasız', r === 0, String(r));
}

/* ================= 1.3'teki Büyük ev açılınca dönüşür; 1.4 kaydı 1.3'te açılır ================= */
if (bolum('donusum')) {
  console.log('\n— 1.3 evinin dönüşümü —');
  const bg = await b.newContext({ viewport: { width: 1100, height: 720 } });
  const s13 = await bg.newPage();
  const hata13 = [];
  s13.on('pageerror', e => hata13.push(e.message));
  await s13.goto('file://' + ESKI + '#test');
  await s13.waitForFunction(() => window.__fanus && window.__fanus.say().yuz > 0, null, { timeout: 60000 });
  const v = await s13.evaluate(() => {
    // 1.5: ada kuruluşu benzetimin adım tekliğine bağlı; aynı tohumda ağıl ara sıra çıkmıyordu (aşağıda ağıl aranır): çıkana dek yeniden kurulur
    const F = __fanus; for (let n = 0; n < 8; n++) { F.yeniDunya(10); if (F.koy().yapilar.some(r => F.YAPI_T[r.k].k === 'agil')) break; F.adim(1); }
    const ev = F.evimBul(), SY = F.NX * F.NZ, en = [12, 10];
    const yerel = (x, y, z) => { const p = ev.yon === 0 ? [x, z] : ev.yon === 1 ? [en[1] - z - 1, x] : ev.yon === 2 ? [en[0] - x - 1, en[1] - z - 1] : [z, en[0] - x - 1]; return (ev.y + y) * SY + (ev.z + p[1]) * F.NX + ev.x + p[0]; };
    const tas = yerel(2, 1, 3); F.g[tas] = 4; F.d[tas] = 0;      // oturma odasına bir taş
    const pen = yerel(6, 2, 0); F.g[pen] = 0;                      // bir pencereyi söktü
    const kan = F.koy().nesneler.find(o => F.ESYA_T[o.k].k === 'kanepe');
    const kx = kan.x, kz = kan.z; F.nesneKaldir(kan); F.nesneKoy(F.ESYA_NO.kanepe, kx, kan.y, kz - 1, 3, ev.id);      // kanepeyi bir küp öne aldı
    return { v: JSON.parse(JSON.stringify(F.durum())), tas, pen, kan: [kx, kz - 1] };
  });
  await kur();
  r = await F(({ v, tas, pen, kan }) => {
    const F = __fanus, ok = F.yukle(v), SY = F.NX * F.NZ, ev = F.evimBul(), k = F.koy(), p = F.yapiPlan(ev.k, ev.yon);
    let eksik = 0, fazla = 0, artik = 0;
    for (const [dx, dy, dz, t, kosul] of p.h) {
      if (kosul) continue;
      const i = (ev.y + dy) * SY + (ev.z + dz) * F.NX + ev.x + dx;
      if (i === tas || i === pen) continue;
      if (t) { if (F.g[i] !== t) eksik++; } else if (F.g[i] !== 0 && F.g[i] !== 27) fazla++;
    }
    const an = (x, y, z) => (x + 16) + (y + 16) * 64 + (z + 16) * 4096;
    for (let dy = 0; dy <= 12; dy++) for (let dz = -2; dz <= 11; dz++) for (let dx = -2; dx <= 13; dx++) {
      const i = (ev.y + dy) * SY + (ev.z + dz) * F.NX + ev.x + dx, x = ev.x + dx, y = ev.y + dy, z = ev.z + dz;
      if ((F.g[i] === 24 || F.g[i] === 23 || F.g[i] === 20) && !p.kume.has(an(dx, dy, dz))) { const r = F.yapiBul(x, y, z); if (!r || r === ev) artik++; }
    }
    const agil = k.yapilar.find(q => F.YAPI_T[q.k].k === 'agil'), ak = F.yapiPlan(agil.k, agil.yon).h.filter(h => h[3] === F.KAPI)[0];
    const kanepe = k.nesneler.filter(o => F.ESYA_T[o.k].k === 'kanepe' && o.sahip === ev.id).map(o => [o.x, o.z]);
    return { ok, k: F.YAPI_T[ev.k].k, yeni: F.evYenilendi(), tas: F.g[tas], pen: F.g[pen], eksik, fazla, artik, esya: k.nesneler.filter(o => o.sahip === ev.id).length, kanepe, kan, agil: F.g[(agil.y + ak[1]) * SY + (agil.z + ak[2]) * F.NX + agil.x + ak[0]], gl: F.ciz(), benEv: !!F.benEv() };
  }, v);
  bak('1.3 kaydı açılır; Büyük ev yenisine dönüşür (evim → evim2)', r.ok && r.k === 'evim2' && r.yeni === 1, JSON.stringify(r));
  bak('yeni evin bütün küpleri yerinde; eski evden artık küp kalmaz', r.eksik === 0 && r.fazla === 0 && r.artik === 0, JSON.stringify([r.eksik, r.fazla, r.artik]));
  bak('senin değiştirdiklerin yerinde: içeri koyduğun taş, söktüğün pencere, taşıdığın kanepe', r.tas === 4 && r.pen === 0 && r.esya === 38 && r.kanepe.length === 1 && r.kanepe[0].join() === r.kan.join(), JSON.stringify([r.tas, r.pen, r.esya, r.kanepe, r.kan]));
  bak('eski ağılın açıklığına çit kapısı kondu; çizim hatasız', r.agil === 31 && r.gl === 0, JSON.stringify([r.agil, r.gl]));
  // 1.4 kaydı tekrar açılınca ağıla bir daha kapı konmaz (oyuncu sökmüşse boş kalır)
  r = await F(() => {
    const F = __fanus, k = F.koy(), SY = F.NX * F.NZ, agil = k.yapilar.find(q => F.YAPI_T[q.k].k === 'agil'), ak = F.yapiPlan(agil.k, agil.yon).h.filter(h => h[3] === F.KAPI)[0], i = (agil.y + ak[1]) * SY + (agil.z + ak[2]) * F.NX + agil.x + ak[0];
    F.g[i] = 0; F.d[i] = 0;
    const v = JSON.parse(JSON.stringify(F.durum())), ok = F.yukle(v);
    return { ok, s14: v.s14, g: F.g[i], yeni: F.evYenilendi() };
  });
  bak('1.4 kaydında ağılın söktüğün kapısı geri gelmez; ev bir daha dönüşmez', r.ok && r.s14 === 1 && r.g === 0 && r.yeni === 0, JSON.stringify(r));
  // 1.3'te yanıp çatısı havada kalmış ahşap ev: 1.4'te açılınca çatı çöker; altında yangın izi olmayan havadaki platform yerinde kalır
  const vy = await s13.evaluate(() => {
    const F = __fanus, g = F.g, d = F.d, NX = F.NX, SY = NX * F.NZ, k = F.koy(), c0 = F.canli();
    for (const o of k.nesneler.slice()) F.nesneKaldir(o);
    for (const r of k.yapilar.slice()) F.yapiKaldir(r);
    k.yuruyenler.length = 0; c0.agaclar.length = 0;
    for (let y = 1; y < F.NY - 1; y++) for (let z = 8; z < 56; z++) for (let x = 8; x < 56; x++) { const i = y * SY + z * NX + x; if (!F.ic[i]) continue; g[i] = y > 14 ? 0 : y < 14 ? 4 : 15; d[i] = y === 14 ? 1 : 0; }
    const I = (x, y, z) => y * SY + z * NX + x;
    for (let y = 15; y <= 17; y++) for (let z = 28; z <= 32; z++) for (let x = 28; x <= 32; x++) if (x === 28 || x === 32 || z === 28 || z === 32) { g[I(x, y, z)] = 20; d[I(x, y, z)] = 0; }
    for (let z = 27; z <= 33; z++) for (let x = 27; x <= 33; x++) { g[I(x, 18, z)] = 24; d[I(x, 18, z)] = 0; }
    for (let z = 40; z <= 42; z++) for (let x = 40; x <= 42; x++) { g[I(x, 20, z)] = 22; d[I(x, 20, z)] = 0; }      // havadaki taş platform (yangın yok)
    F.uyandir();
    for (let i = 0; i < g.length; i++) if (g[i] === 20) F.tutustur(i);
    for (let n = 0; n < 3000; n++) { F.adim(1); if (n % 60 === 59) { let yan = 0; for (let i = 0; i < g.length; i++) if (g[i] === 19 || g[i] === 12) { yan = 1; break; } if (!yan) break; } }
    let cati = 0; for (let z = 27; z <= 33; z++) for (let x = 27; x <= 33; x++) if (g[I(x, 18, z)] === 24) cati++;
    return { v: JSON.parse(JSON.stringify(F.durum())), cati };
  });
  r = await F(v => {
    const F = __fanus, ok = F.yukle(v), n = F.eskiCokme();
    for (let q = 0; q < 200; q++) F.adim(1);
    let cati = 0, plat = 0; for (let z = 27; z <= 33; z++) for (let x = 27; x <= 33; x++) if (__g(x, 18, z) === 24) cati++;
    for (let z = 40; z <= 42; z++) for (let x = 40; x <= 42; x++) if (__g(x, 20, z) === 22) plat++;
    return { ok, n, cati, plat };
  }, vy.v);
  bak('1.3\'te duvarları yanıp havada kalan çatı 1.4\'te açılınca çöker; yangın izi olmayan havadaki platform kalır', vy.cati === 49 && r.ok && r.n >= 1 && r.cati === 0 && r.plat === 9, JSON.stringify([vy.cati, r]));
  // 1.4 kaydı 1.3'te açılır
  const v14 = await F(() => { const F = __fanus; F.yeniDunya(10); F.nesneKoy(F.ESYA_NO.citkoyu, 20, F.zeminKati(20, 20) + 1, 20, 0, 0); return JSON.parse(JSON.stringify(F.durum())); });
  const r13 = await s13.evaluate(v => { const F = __fanus, ok = F.yukle(v), yp = F.koy().yapilar.map(q => F.YAPI_T[q.k].k); return { ok, evim2: yp.includes('evim2'), evim: yp.includes('evim'), cit: F.koy().nesneler.filter(o => F.ESYA_T[o.k].k === 'cit').length, gl: F.ciz() }; }, v14);
  bak('1.4 kaydı 1.3\'te açılır: yeni ev orada yapı sayılmaz, hata çıkmaz', r13.ok && !r13.evim2 && !r13.evim && r13.gl === 0 && hata13.length === 0, JSON.stringify(r13) + ' ' + hata13.join());
  await bg.close();
}

/* ================= Çökme: duvarları yanan evin çatısı düşer ================= */
if (bolum('cokme')) {
  console.log('\n— Çökme —');
  await kur();
  const ev = (x0, duvar) => F(([x0, duvar]) => {
    const F = __fanus;
    for (let y = 15; y <= 17; y++) for (let z = 28; z <= 32; z++) for (let x = x0; x <= x0 + 4; x++) if (x === x0 || x === x0 + 4 || z === 28 || z === 32) __koy(x, y, z, duvar);
    for (let z = 27; z <= 33; z++) for (let x = x0 - 1; x <= x0 + 5; x++) __koy(x, 18, z, 24);
    __koy(x0 + 2, 19, 30, 23);
  }, [x0, duvar]);
  await ev(20, 20);      // ahşap duvarlı
  await ev(34, 23);      // sıva duvarlı, tahta lento
  await F(() => __koy(36, 17, 28, 20));
  await F(() => { __koy(26, 15, 30, 20); __koy(26, 16, 30, 20); __koy(26, 17, 30, 26); });      // tahta direğin tepesinde cam
  r = await F(() => {
    const F = __fanus, say = (x0, x1, t) => { let n = 0; for (let y = 15; y <= 19; y++) for (let z = 26; z <= 34; z++) for (let x = x0; x <= x1; x++) if (__g(x, y, z) === t) n++; return n; };
    const once = [say(19, 25, 24), say(33, 39, 24)];
    for (let i = 0; i < F.g.length; i++) if (F.g[i] === 20) F.tutustur(i);
    let ilk = -1, cokmeOlay = false;
    for (let n = 0; n < 3000; n++) {
      F.adim(1); if (ilk < 0 && F.cokme().dusen.length) ilk = n; if ((F.olayBit()[1] >> (F.K_COKME - 32)) & 1) cokmeOlay = true;
      if (n % 30 === 29) { let yan = 0; for (let i = 0; i < F.g.length; i++) if (F.g[i] === 19 || F.g[i] === 12) { yan = 1; break; } if (!yan && !F.cokme().dusen.length) break; }
    }
    let havada = 0, ustte = 0;
    for (let y = 16; y <= 19; y++) for (let z = 26; z <= 34; z++) for (let x = 19; x <= 25; x++) { const t = __g(x, y, z); if (t === 24 || t === 23) { if (y === 18 || y === 19) ustte++; if (__g(x, y - 1, z) === 0) havada++; } }
    return { once, sonra: [say(19, 25, 24), say(33, 39, 24)], ilk, havada, ustte, cam: __g(26, 17, 30) === 26 || __g(26, 16, 30) === 26 || __g(26, 15, 30) === 26, cokmeOlay, sivaCati: say(33, 39, 24) };
  });
  bak('ahşap duvarlar yanınca çatı düşer: üstte kiremit kalmaz, havada kalan yok', r.ilk > 0 && r.ustte === 0 && r.havada === 0 && r.sonra[0] < r.once[0], JSON.stringify(r));
  bak('düşen kiremidin bir kısmı kırılır, kalanı yerde durur', r.sonra[0] > 5 && r.sonra[0] < r.once[0] - 5, JSON.stringify([r.once[0], r.sonra[0]]));
  bak('sıva duvarlı evin çatısı yerinde (tahta lento yansa da)', r.sivaCati === r.once[1], JSON.stringify([r.once[1], r.sivaCati]));
  bak('tahta direğin tepesindeki cam düşüp kırılır; Çöken çatı olayı', !r.cam && r.cokmeOlay, JSON.stringify([r.cam, r.cokmeOlay]));
  // Kazmak, sökmek çökertmez
  await kur();
  await ev(28, 20);
  r = await F(() => { const F = __fanus; for (let i = 0; i < F.g.length; i++) if (F.g[i] === 20) { F.g[i] = 0; F.d[i] = 0; } F.uyandir(); for (let n = 0; n < 200; n++) F.adim(1); let n = 0; for (let z = 27; z <= 33; z++) for (let x = 27; x <= 33; x++) if (__g(x, 18, z) === 24) n++; return { n, dusen: F.cokme().dusen.length }; });
  bak('söktüğün duvarın üstündeki çatı havada kalır (yalnızca yangın çökertir)', r.n === 49 && r.dusen === 0, JSON.stringify(r));
  // Düşerken kaydedilen küpler açılınca düşmeyi sürdürür
  await kur();
  await ev(28, 20);
  r = await F(() => {
    const F = __fanus;
    for (let i = 0; i < F.g.length; i++) if (F.g[i] === 20) { F.g[i] = 0; F.d[i] = 0; }
    F.cokmeBak(__i(28, 17, 30)); F.adim(1);
    const d0 = F.cokme().dusen.length;      // çatırdıyor: birazdan düşecek
    const v = JSON.parse(JSON.stringify(F.durum())), ok = F.yukle(v), d1 = F.cokme().dusen.length;
    for (let n = 0; n < 80; n++) F.adim(1);
    let havada = 0; for (let y = 15; y <= 19; y++) for (let z = 26; z <= 34; z++) for (let x = 26; x <= 34; x++) { const t = __g(x, y, z); if ((t === 24 || t === 23) && __g(x, y - 1, z) === 0) havada++; }
    return { d0, du: v.du.length, ok, d1, havada, son: F.cokme().dusen.length };
  });
  bak('düşmekte olan küpler kayda yazılır, açılınca yere iner', r.d0 > 40 && r.du > 0 && r.ok && r.d1 === r.du && r.havada === 0 && r.son === 0, JSON.stringify(r));
  // Büyük bir yapıya bakmak hızlı; stok adada büyük ev ayakta kalır
  r = await F(() => {
    const F = __fanus; F.yeniDunya(10);
    const ev = F.evimBul(), p = __yerel(ev, 3, 6, 0), t0 = performance.now();
    for (let n = 0; n < 50; n++) { F.cokmeBak(__i(p[0], p[1], p[2])); F.cokmeAdim(); }
    return { ms: (performance.now() - t0) / 50, dusen: F.cokme().dusen.length };
  });
  bak('yere bağlı Büyük eve bakmak bir milisaniyeden kısa sürer, hiçbir şey düşmez', r.ms < 2 && r.dusen === 0, JSON.stringify(r));
}

/* ================= Köylüler yangını söndürür ================= */
if (bolum('itfaiye')) {
  console.log('\n— Yangın söndürme —');
  await kur();
  r = await F(() => {
    const F = __fanus, SY = F.NX * F.NZ, kos = kontrol => {
      F.yeniDunya(10); F.ayarla({ gun: .42, zamanAkar: false });
      const k = F.koy(), h = k.yapilar.find(r => F.YAPI_T[r.k].k === 'ahir');
      const plan = F.yapiPlan(h.k, h.yon).h.filter(q => q[3] === 20).map(q => (h.y + q[1]) * SY + (h.z + q[2]) * F.NX + h.x + q[0]);
      if (kontrol) k.yuruyenler.length = 0;
      let n = 0; for (const i of plan) if (F.g[i] === 20 && n < 6) { F.tutustur(i); n++; }
      const once = new Map();
      let serp = 0, itf = 0, kova = 0, olu = 0;
      const say0 = k.yuruyenler.filter(c => c.tur === 0).length;
      for (let f = 0; f < 60 * 35; f++) {
        F.kare(16.7);
        for (const c of k.yuruyenler) { if (c.tur !== 0) continue; if (c.serp === 26 && once.get(c) !== 26) serp++; once.set(c, c.serp); if (c.itfaiye) itf = 1; if (c.kova) kova = 1; }
      }
      olu = say0 - k.yuruyenler.filter(c => c.tur === 0).length;
      let tahta = 0, komur = 0, yan = 0; for (const i of plan) { if (F.g[i] === 20) tahta++; else if (F.g[i] === 16 && F.d[i] === 4) komur++; }
      for (let i = 0; i < F.g.length; i++) if (F.g[i] === 12 || F.g[i] === 19) yan++;
      return { plan: plan.length, tahta, komur, yan, serp, itf, kova, olu, olay: (F.olayBit()[1] >> (F.K_SONDUR - 32)) & 1 };
    };
    return { kontrol: kos(true), koy: kos(false) };
  });
  bak('köylüler yangına koşar, kovayla su taşıyıp serper (en az dört kez)', r.koy.itf && r.koy.kova && r.koy.serp >= 4, JSON.stringify(r.koy));
  bak('ahır kömürleşip ayakta kalır (en az üçte biri); köylüsüz ahır yanıp biter', r.koy.tahta + r.koy.komur >= r.koy.plan * .35 && r.kontrol.tahta + r.kontrol.komur <= r.kontrol.plan * .1, JSON.stringify([r.koy.tahta, r.koy.komur, r.kontrol.tahta, r.kontrol.komur, r.koy.plan]));
  bak('yangın söner; söndüren köylü yanmaz; Söndürme olayı', r.koy.yan === 0 && r.koy.olu === 0 && r.koy.olay === 1, JSON.stringify([r.koy.yan, r.koy.olu, r.koy.olay]));
  // Ayrıntılar: çocuk koşmaz; uyuyan yakındaysa uyanır; alevin içindeki köylü yanmaz; ıslak tahta tutuşmaz; kömür tutuşmaz
  await kur();
  r = await F(() => {
    const F = __fanus, k = F.koy();
    for (let z = 20; z <= 44; z++) __koy(20, 14, z, 3);      // su şeridi (göl kıyısı)
    for (let z = 20; z <= 44; z++) __koy(19, 14, z, 3);
    F.ayarla({ gun: .95 });      // gece: uyuyan yakındaysa uyanır
    const yetiskin = F.yuruyenBirak(0, 30, 30, 15, 3), cocuk = F.yuruyenBirak(0, 31, 31, 15, 5), uyuyan = F.yuruyenBirak(0, 30, 41, 15, 7), uzak = F.yuruyenBirak(0, 50, 50, 15, 9), uyuyanUzak = F.yuruyenBirak(0, 34, 49, 15, 11);
    yetiskin.yas = uyuyan.yas = uzak.yas = uyuyanUzak.yas = 60 * 60 * 20; cocuk.yas = 60 * 60 * 2;
    uyuyan.durum = uyuyanUzak.durum = 3; uyuyan.sure = uyuyanUzak.sure = 99999;
    __koy(34, 15, 34, 20); __koy(34, 16, 34, 20); F.tutustur(__i(34, 15, 34)); F.tutustur(__i(34, 16, 34));
    for (let n = 0; n < 6; n++) F.adim(1);
    for (let n = 0; n < 70; n++) F.canlilar();
    return { y: !!yetiskin.itfaiye, c: !!cocuk.itfaiye, u: !!uyuyan.itfaiye, uu: !!uyuyanUzak.itfaiye, uz: !!uzak.itfaiye, su: F.suYeri(yetiskin) > 0 };
  });
  bak('yetişkin koşar, çocuk karışmaz, on iki küp içinde uyuyan uyanır (uzaktaki uyur), yirmi küpten uzaktaki duymaz', r.y && !r.c && r.u && !r.uu && !r.uz && r.su, JSON.stringify(r));
  await F(() => __fanus.ayarla({ gun: .45 }));
  r = await F(() => {
    const F = __fanus, k = F.koy(), c = k.yuruyenler[0];
    let gitti = 0, d0 = 0;
    for (let n = 0; n < 60 * 25 && F.g[__i(34, 15, 34)] !== 16 && F.g[__i(34, 15, 34)] !== 0; n++) { F.canlilar(); if ((n & 1) === 0) F.adim(1); if (c.kova) gitti = 1; }
    const sonuc = [F.g[__i(34, 15, 34)], F.d[__i(34, 15, 34)], F.g[__i(34, 16, 34)]];
    return { gitti, sonuc, islak: F.islak().size };
  });
  bak('köylü kovasını göl kıyısında doldurup yangını söndürür; yanan tahta kömürleşir; çevresi ıslanır', r.gitti && (r.sonuc[0] === 16 && r.sonuc[1] === 4 || r.sonuc[0] === 0) && r.islak > 0, JSON.stringify(r));
  r = await F(() => {
    const F = __fanus;
    __koy(40, 15, 26, 20); F.islak().set(__i(40, 15, 26), 1e9); F.tutustur(__i(40, 15, 26));
    const islakTahta = __g(40, 15, 26);
    __koy(44, 15, 26, 16, 4); __koy(45, 15, 26, 20); F.tutustur(__i(45, 15, 26));
    for (let n = 0; n < 600; n++) F.adim(1);
    const komur = [__g(44, 15, 26), __d(44, 15, 26)];
    const c = F.yuruyenBirak(0, 47, 30, 15, 2); c.yas = 60 * 60 * 20;
    __koy(47, 15, 30, 12, 20);
    const once = F.koy().yuruyenler.includes(c);
    for (let n = 0; n < 4; n++) F.canlilar();
    return { islakTahta, komur, yasar: once && F.koy().yuruyenler.includes(c), alev: __g(47, 15, 30) };
  });
  bak('ıslak tahta tutuşmaz; kömürleşmiş odun yanındaki ateşle tutuşmaz', r.islakTahta === 20 && r.komur[0] === 16 && r.komur[1] === 4, JSON.stringify(r));
  bak('alevin içinde kalan köylü yanmaz: alevi ayağıyla söndürür', r.yasar && r.alev === 0, JSON.stringify(r));
  // Kovanın çizimi: kova, iki çember, sap; doluysa su
  r = await F(() => {
    const F = __fanus, c = F.yuruyenBirak(0, 30, 36, 15, 4); c.yas = 60 * 60 * 20; c.durum = 1; c.sure = 99999;
    const n0 = F.kutular(() => F.koyluCiz(c, 0)).length;
    c.itfaiye = { t: 0 }; c.kova = 0; const n1 = F.kutular(() => F.koyluCiz(c, 0)).length;
    c.kova = 1; const n2 = F.kutular(() => F.koyluCiz(c, 0)).length;
    c.serp = 13; const n3 = F.kutular(() => F.koyluCiz(c, 0)).length;
    return [n0, n1, n2, n3, F.yurAdimi(c)];
  });
  bak('kovalı köylü: kova, iki çember, sap (+4 kutu), doluysa su (+5); serperken sapsız iki elde; koşar (12 karede bir adım)', r[1] - r[0] === 4 && r[2] - r[0] === 5 && r[3] - r[0] === 4 && r[4] === 12, JSON.stringify(r));
}

/* ================= Kayıt: bahçe, kapılar, çitler ================= */
if (bolum('kayit')) {
  console.log('\n— Kayıt —');
  await kur();
  r = await F(() => {
    const F = __fanus; F.yeniDunya(21);
    const say = () => { const k = F.koy(); F.kapilarBak(true); return { cit: k.nesneler.filter(o => F.ESYA_T[o.k].cit !== undefined).map(o => F.ESYA_T[o.k].k).sort().join(), kapi: F.kapi().durum.length, yp: k.yapilar.map(q => F.YAPI_T[q.k].k).sort().join(), esya: k.nesneler.length }; };
    const once = say(), v = JSON.parse(JSON.stringify(F.durum())), ok = F.yukle(v), sonra = say();
    return { ok, ayni: JSON.stringify(once) === JSON.stringify(sonra), s14: v.s14, du: Array.isArray(v.du), evim2: v.yp.some(a => a[0] === 'evim2'), once };
  });
  bak('stok ada kaydedilip açılır: çitler, kapılar, yapılar, eşyalar aynı', r.ok && r.ayni && r.s14 === 1 && r.du && r.evim2, JSON.stringify(r).slice(0, 300));
}

console.log('\n' + (kalan ? '✗ ' : '✓ ') + gecen + ' geçti, ' + kalan + ' kaldı' + (hatalar.length ? '; sayfa hataları: ' + hatalar.slice(0, 5).join(' | ') : ''));
await b.close();
process.exit(kalan || hatalar.length ? 1 : 0);
