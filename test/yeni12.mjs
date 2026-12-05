// 1.2: mutfak (fırın, ekmek, sütlaç, pasta, şölen) ve pazar (satış, pazara özgü eşyalar: gramofon, kovan).

// Kullanım: node test2/yeni11.mjs [sayfa]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const SAYFA = process.argv[2] || '/home/claude/fanus/dist/Fanus.html';
const BOLUM = process.env.BOLUM || "";      // yalnızca bu bölümler (virgülle): arayuz,firin,yemek,koylu,solen,pazar,gramofon,kovan,kayit
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const bag = await b.newContext({ viewport: { width: 1100, height: 720 }, deviceScaleFactor: 1 });
await bag.addInitScript(() => { const R = Math.random; window.__zar = null; Math.random = () => window.__zar !== null ? window.__zar : R(); });
await bag.addInitScript(() => { try { if (!localStorage.getItem('fanus3b.tercih')) localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: Array.from({ length: 43 }, (_, n) => n), gordu: 1, surum: '1.2.0' })); } catch (_) {} });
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
  // Dünya açıldıktan sonraki ilk dokuz saniyede olanlar keşif sayılmaz: bölümün keşif denetimleri o süre dolunca başlasın (hızlı makinede bölüm dokuz saniyeden kısa sürebiliyor)
  await s.waitForFunction(() => performance.now() > 9400, null, { timeout: 30000 });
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

const ne = () => F(() => { const e = __fanus.yonetIsNe(); return e ? e.ad : null; });
// 1.6.1: Bu bölümlerde 1.6'nın meslekleri devre dışı: üç yetişkin olunca biri gece bekçisi seçilir, gündüz uyur, şölene, dansa gelmez (sınama ara sıra kalıyordu)
const meslekYok = () => F(() => { const F = __fanus; if (F.meslekSayacAyarla) F.meslekSayacAyarla(-1e9); });
const E = () => F(() => __fanus.yonetIs());
const ambar = o => F(o => __fanus.ambar(o), o || null);
const panoAcik = () => F(() => !document.getElementById('isPano').hidden);
const panoDugme = sec => F(sec => { const b = document.querySelector('#isPanoIc ' + sec); return b ? { var: true, kapali: b.disabled, yazi: b.textContent } : { var: false }; }, sec);
const panoTikla = async sec => { await s.click('#isPanoIc ' + sec); await s.waitForTimeout(120); };
// Keşif oyunun döngüsünde yarım saniyede bir işlenir: deftere geçmesini en çok iki saniye bekle
const kesifVar = k => bekleKi(k => __fanus.kesifler().includes(k), 2000, k);
const esya = (ad, x, y, z, yon) => F(([ad, x, y, z, yon]) => { const F = __fanus, o = F.nesneKoy(F.ESYA_NO[ad], x, y, z, yon || 0, 0); return o ? F.koy().nesneler.indexOf(o) : -1; }, [ad, x, y, z, yon]);
const mutfak = n => F(n => { for (let q = 0; q < n; q++) __fanus.mutfakAdim(); }, n);
const BUYUK = 60 * 60 * 20, COCUK = 60 * 60 * 3;
// Her bölümün başında: ambar boş, pazardan alınan yok, şölen ve panel kapalı
const temiz = () => F(() => { const F = __fanus; F.ambar({ erzak: 0, yun: 0, yumurta: 0, sut: 0, bal: 0, ekmek: 0, sutlac: 0, pasta: 0, akce: 0 }); F.pazarAlinan().clear(); if (F.solen()) F.solenBitir(false); F.isPanoKapat(); F.aracCesitTazele(); });

/* ================= Açılış: 1.1'den gelene yenilikler; çanta ve keşifler ================= */
if (bolum('arayuz')) {
  console.log('\n— Arayüz —');
  const bg = await b.newContext({ viewport: { width: 1100, height: 720 } });
  await bg.addInitScript(() => { try { localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: Array.from({ length: 43 }, (_, n) => n), gordu: 1, surum: '1.1.0' })); } catch (_) {} });
  const sg = await bg.newPage();
  await sg.goto('file://' + SAYFA);
  let yazi = '';
  for (let q = 0; q < 160 && !/Mutfak ve pazar/.test(yazi); q++) { await sg.waitForTimeout(250); yazi = await sg.evaluate(() => { const e = document.getElementById('bildiri'); return e ? e.textContent : ''; }).catch(() => ''); }
  bak('1.1\'den gelene 1.2 yenilikleri', /Fanus 1\.\d+\.\d+/.test(yazi) && /Mutfak ve pazar.*Taş fırın.*ekmek, sütlaç, pasta.*şölen.*Pazar tezgâhı.*gramofon, arı kovanı/.test(yazi) && !/Kışın göl|Mevsimler dönüyor|Oyna düğmesi/.test(yazi), yazi.slice(0, 240));
  await bg.close();
  await kur(); await temiz();
  r = await F(() => { const F = __fanus; return { n: F.KESIF.length, yeni: F.KESIF.filter(e => e.k >= 43).map(e => e.ad).join() }; });
  bak('keşif defterinde 1.2\'nin yedi keşfi (1.4\'te iki, 1.5\'te on bir, 1.6\'da yedi daha: 70)', r.n === 70 && r.yeni.startsWith('Ekmek,Sütlaç,Pasta,Şölen,Pazar,Gramofon,Bal,'), JSON.stringify(r));
  await oyna();
  await F(() => __fanus.cantaAc(true));
  r = await F(() => { const ids = [...document.querySelectorAll('#elCantaIc .canta-oge')].map(b => b.dataset.id); return { firin: ids.includes('m:firin'), gramofon: ids.includes('m:gramofon'), kovan: ids.includes('m:kovan'), pasta: ids.includes('m:pasta') }; });
  bak('çantada Taş fırın var; pazara özgü eşyalar ve pasta yok', r.firin && !r.gramofon && !r.kovan && !r.pasta, JSON.stringify(r));
  r = await F(() => { const F = __fanus; F.cantaKoy('m:gramofon'); return { goz: F.el().gozler.includes('m:gramofon'), cesit: F.ESYA_GRUP.find(g => g[0] === 'Pazardan')[1] }; });
  bak('alınmamış eşya göze de konmaz', !r.goz && r.cesit.includes('kovan'), JSON.stringify(r));
  await F(() => __fanus.cantaAc(false));
}

/* ================= Fırın ================= */
if (bolum('firin')) {
  console.log('\n— Fırın —');
  await kur(); await temiz();
  await esya('firin', 30, 15, 30, 0);
  await oyna();
  await dur(30.5, 28.6, Math.PI / 2, -.3);
  r = await ne();
  bak('fırının önünde E ipucu: Fırını aç', r === 'Fırını aç', String(r));
  await E();
  r = await F(() => ({ acik: !document.getElementById('isPano').hidden, baslik: document.getElementById('isPanoB').textContent, satir: document.querySelectorAll('#isPanoIc .is-satir').length, kapali: [...document.querySelectorAll('#isPanoIc [data-pisir]')].map(b => b.disabled) }));
  bak('E fırın panelini açar: üç tarif, ambar boşken hepsi kapalı', r.acik && r.baslik === 'Taş fırın' && r.satir === 3 && r.kapali.every(Boolean), JSON.stringify(r));
  await ambar({ erzak: 5, yumurta: 3, sut: 3 });
  await F(() => __fanus.isPanoAc('firin', __fanus.koy().nesneler[0]));
  r = await F(() => [...document.querySelectorAll('#isPanoIc [data-pisir]')].map(b => b.disabled));
  bak('malzeme varken Pişir düğmeleri açılır', r.join() === 'false,false,false', r.join());
  await panoTikla('[data-pisir="0"]');
  r = await F(() => { const o = __fanus.koy().nesneler[0]; return { pisen: o.pisen && o.pisen.t, ambar: __fanus.ambar(), satir: document.querySelectorAll('#isPanoIc .is-pisen').length, kapali: [...document.querySelectorAll('#isPanoIc [data-pisir]')].every(b => b.disabled) }; });
  bak('Ekmek pişmeye başlar: iki erzak düşer, ilerleme görünür, öbür tarifler beklenir', r.pisen === 0 && r.ambar.erzak === 3 && r.satir === 1 && r.kapali, JSON.stringify(r));
  r = await ne();
  bak('pişerken ipucu: Ekmek pişiyor', r === 'Ekmek pişiyor', String(r));
  r = await F(() => { const F = __fanus; for (let q = 0; q < 60; q++) F.mutfakAdim(); return F.ciz(); });
  bak('pişerken fırın (tepsi, duman) hatasız çizilir', r === 0, String(r));
  await mutfak(560);
  r = await F(() => ({ ambar: __fanus.ambar(), pisen: !!__fanus.koy().nesneler[0].pisen, tost: document.getElementById('bildiri').textContent }));
  bak('on saniyede ekmek pişer: ambara iki ekmek girer, söylenir', r.ambar.ekmek === 2 && !r.pisen && /Ekmek pişti: ambara 2 ekmek girdi|Yeni keşif: Ekmek/.test(r.tost), JSON.stringify(r));      // ilk ekmekte keşif yazısı öne geçer
  bak('keşif: Ekmek', await kesifVar(43));
  await panoTikla('[data-pisir="2"]');
  await mutfak(900);
  r = await ambar();
  bak('pasta: erzak, iki yumurta, süt → bir pasta', r.pasta === 1 && r.erzak === 2 && r.yumurta === 1 && r.sut === 2 && await kesifVar(45), JSON.stringify(r));
  await panoTikla('[data-pisir="1"]');
  await mutfak(720);
  r = await ambar();
  bak('sütlaç: erzak, iki süt → iki sütlaç', r.sutlac === 2 && r.erzak === 1 && r.sut === 0 && await kesifVar(44), JSON.stringify(r));
  r = await F(() => [...document.querySelectorAll('#isPanoIc [data-pisir]')].map(b => b.disabled).join() + ' | ' + document.querySelector('#isPanoIc .is-satir small').textContent);
  bak('malzeme yetmeyince Pişir kapanır, eksik yazılır', /^true,true,true/.test(r) && /eksik: 1 erzak/.test(r), r);
  await E();
  bak('E paneli kapatır', !await panoAcik());
  await E();
  await dur(30.5, 21.5, Math.PI / 2, -.3);
  await adimla(12);
  bak('fırından uzaklaşınca panel kendiliğinden kapanır', !await panoAcik());
  // Kuzine de fırındır
  await esya('kuzine', 36, 15, 30, 0);
  await dur(36.5, 28.6, Math.PI / 2, -.3);
  r = await ne();
  bak('kuzinenin önünde de: Fırını aç', r === 'Fırını aç', String(r));
}

/* ================= Köyün yemeği: ekmek önce, şölenden sonra tokluk ================= */
if (bolum('yemek')) {
  console.log('\n— Yemek —');
  await kur(); await temiz();
  for (const x of [20, 22, 24]) await canliKoy(0, x, 20, BUYUK);
  r = await F(() => {
    const F = __fanus, o = [];
    F.ambar({ erzak: 5, ekmek: 1 });
    for (let q = 0; q < 4; q++) { for (let s = 0; s < 15; s++) F.yasamAdim(); const a = F.ambar(); o.push(a.ekmek + '/' + a.erzak); }
    return o.join(' ');
  });
  bak('köy önce ekmeği yer, bir ekmek iki öğün; sonra erzak', r === '0/5 0/5 0/4 0/3', r);
}

/* ================= Köylü ekmek pişirir ================= */
if (bolum('koylu')) {
  console.log('\n— Köylü fırında —');
  await kur(); await temiz();
  await esya('firin', 30, 15, 30, 0);
  const n = await canliKoy(0, 30, 24, BUYUK);
  await F(() => __fanus.ambar({ erzak: 10, ekmek: 0 }));
  r = await F(n => { const F = __fanus, c = F.koy().yuruyenler[n]; return F.firinIsi(c); }, n);
  bak('ambarda erzak çokken köylü fırına gider', r === true, String(r));
  r = await F(n => { const F = __fanus, c = F.koy().yuruyenler[n], o = F.koy().nesneler[0]; for (let q = 0; q < 900 && !o.pisen; q++) F.canlilar(); return { pisen: o.pisen ? o.pisen.t : null, oyuncu: o.pisen && o.pisen.oyuncu, erzak: F.ambar().erzak, durum: c.durum }; }, n);
  bak('varınca ekmek pişirmeye başlar (iki erzak düşer)', r.pisen === 0 && r.oyuncu === false && r.erzak === 8, JSON.stringify(r));
  r = await F(() => { const F = __fanus; F.ambar({ erzak: 3 }); const c = F.koy().yuruyenler[0], o = F.koy().nesneler[0]; o.pisen = null; return F.firinIsi(c); });
  bak('erzak azken köylü pişirmez', r === false, String(r));
}

/* ================= Şölen ================= */
if (bolum('solen')) {
  console.log('\n— Şölen —');
  await kur(); await temiz();
  await esya('masa', 30, 15, 30, 0);
  await esya('sandalye', 30, 15, 31, 2);
  const koylu = [];
  for (const [x, z] of [[22, 22], [38, 24], [24, 38], [40, 40]]) koylu.push(await canliKoy(0, x, z, x === 40 ? COCUK : BUYUK));
  await meslekYok();
  await oyna();
  await dur(28.6, 30.5, 0, -.3);
  r = await ne();
  bak('pasta yokken masada bir şey yapılmaz', r !== 'Pastayı masaya koy', String(r));
  await ambar({ pasta: 1 });
  r = await ne();
  bak('ambarda pasta varken masanın yanında: Pastayı masaya koy', r === 'Pastayı masaya koy', String(r));
  await E();
  r = await F(() => { const F = __fanus, p = F.koy().nesneler.find(o => F.ESYA_T[o.k].k === 'pasta'); return { p: p ? [p.x, p.y, p.z, p.dilim] : null, solen: !!F.solen(), ambar: F.ambar().pasta, tost: document.getElementById('bildiri').textContent, gl: F.ciz() }; });
  await dur(18.5, 18.5, 0, -.3);
  bak('pasta masanın üstüne konur, şölen başlar', r.p && r.p.join() === '30,16,30,4' && r.solen && r.ambar === 0 && /köylüler şölene geliyor/.test(r.tost) && r.gl === 0, JSON.stringify(r));
  r = await F(() => { const F = __fanus; F.mutfakAdim(); return F.koy().yuruyenler.filter(c => c.solende).length; });
  bak('köylüler (çocuk da) şölene çağrılır', r === 4, String(r));
  r = await F(() => { const F = __fanus, p = F.koy().nesneler.find(o => F.ESYA_T[o.k].k === 'pasta'); let t = 0; for (; t < 2400 && F.koy().yuruyenler.filter(c => (c.fx - 30.5) ** 2 + (c.fz - 30.5) ** 2 < 9).length < 4; t++) F.canlilar(); return { t, yakin: F.koy().yuruyenler.filter(c => (c.fx - 30.5) ** 2 + (c.fz - 30.5) ** 2 < 9).map(c => c.durum), dilim: p.dilim, oturan: F.koy().yuruyenler.filter(c => c.poz).length }; });
  bak('köylüler masanın başına gelir (biri sandalyeye oturur)', r.yakin.length >= 4 && r.oturan >= 1, JSON.stringify(r));      // iki köylü aynı karede varabilir
  // 1.5: iki dilimin arası ölçülür (ilk dilimin ne zaman yeneceği köylülerin ne çabuk geldiğine bağlı; 430 adımlık pencereye iki dilim de düşebiliyordu)
  r = await F(() => { const F = __fanus, p = F.koy().nesneler.find(o => F.ESYA_T[o.k].k === 'pasta'); const d0 = p.dilim; let q = 0; for (; q < 900 && p.dilim === d0; q++) F.canlilar(); const d1 = p.dilim; let n = 0; for (; n < 900 && p.dilim === d1; n++) F.canlilar(); return { d0, d1, d2: p.dilim, ilk: q, ara: n, gl: F.ciz() }; });
  bak('dilim dilim yenir (yedi saniyede bir), pasta hatasız çizilir', r.d1 === r.d0 - 1 && r.d2 === r.d1 - 1 && r.ara >= 415 && r.ara <= 425 && r.gl === 0, JSON.stringify(r));
  r = await F(() => { const F = __fanus; for (let q = 0; q < 1800 && F.solen(); q++) F.canlilar(); return { solen: !!F.solen(), pasta: F.koy().nesneler.filter(o => F.ESYA_T[o.k].k === 'pasta').length, tok: F.tokluk(), kalp: F.koy().yuruyenler.filter(c => c.kalp > 100).length, tost: document.getElementById('bildiri').textContent, cagri: F.koy().yuruyenler.filter(c => c.solende).length }; });
  bak('pasta bitince şölen biter: köy tok kalır, herkes mutlu, söylenir', !r.solen && r.pasta === 0 && r.tok === 600 && r.kalp === 4 && r.cagri === 0 && /Şölen bitti/.test(r.tost), JSON.stringify(r));
  bak('keşif: Şölen', await kesifVar(46));
  r = await F(() => { const F = __fanus; F.ambar({ erzak: 5 }); for (let q = 0; q < 200; q++) F.yasamAdim(); return F.ambar().erzak; });
  bak('tokken ambardan erzak gitmez', r === 5, String(r));
  // Gece konan pasta sabahı bekler
  await dur(28.6, 30.5, 0, -.3);
  // 1.5: şölenden kalan bir köylü karakterin tam yerinde (bir küpten yakın) durabiliyor; o zaman konuşmak öne geçer. Yanında, iki küp ötede dursun.
  r = await F(() => { const F = __fanus, ben = F.kontrol().c; F.ambar({ pasta: 1 }); F.ayarla({ gun: .95 }); for (const c of F.koy().yuruyenler) if (c !== ben && c.tur === 0 && (c.fx - 28.6) ** 2 + (c.fz - 30.5) ** 2 < 2) { c.x = 28; c.y = 15; c.z = 28; c.fx = 28.5; c.fy = 15; c.fz = 28.5; c.poz = null; c.yol = null; c.hed = null; } return F.yonetIsNe().ad; });
  bak('gece de masanın yanında: Pastayı masaya koy (yanındaki köylüyle konuşmanın önüne geçer)', r === 'Pastayı masaya koy', String(r));
  await E();
  r = await F(() => { const F = __fanus, p = F.koy().nesneler.find(o => F.ESYA_T[o.k].k === 'pasta'); for (let q = 0; q < 900; q++) F.canlilar(); return { dilim: p && p.dilim, tost: document.getElementById('bildiri').textContent }; });
  bak('gece konan pasta sabahı bekler', r.dilim === 4 && /şölen sabah başlar/.test(r.tost), JSON.stringify(r));
  r = await F(() => { const F = __fanus, p = F.koy().nesneler.find(o => F.ESYA_T[o.k].k === 'pasta'); F.nesneKaldir(p); F.mutfakAdim(); return { solen: !!F.solen(), cagri: F.koy().yuruyenler.filter(c => c.solende).length }; });
  bak('pasta kaldırılınca şölen biter', !r.solen && r.cagri === 0, JSON.stringify(r));
}

/* ================= Pazar ================= */
if (bolum('pazar')) {
  console.log('\n— Pazar —');
  await kur(); await temiz();
  await F(() => { const F = __fanus; F.yapiKoy(F.YAPI_NO.tezgah, 30, 15, 30, 0); });
  const m = await F(() => { const F = __fanus; return F.yapiNokta(F.koy().yapilar[0], 'musteri'); });
  await oyna();
  await dur(m[0] + .5, m[2] + .3, Math.PI / 2, -.3);
  r = await ne();
  bak('tezgâhın önünde E ipucu: Pazara bak', r === 'Pazara bak', String(r) + ' ' + JSON.stringify(m));
  await ambar({ yun: 3, yumurta: 2, akce: 0 });
  await E();
  r = await F(() => ({ acik: !document.getElementById('isPano').hidden, baslik: document.getElementById('isPanoB').textContent, sat: [...document.querySelectorAll('#isPanoIc [data-sat]')].map(b => b.dataset.sat).join(), al: [...document.querySelectorAll('#isPanoIc [data-al]')].map(b => b.dataset.al + (b.disabled ? '-' : '+')).join() }));
  bak('pazar paneli: ambarda olanlar satılır, eşyalar akçe yetmeyince alınmaz', r.acik && r.baslik === 'Pazar' && r.sat === 'yun,yumurta' && r.al === 'gramofon-,kagitfener-,bayrak-,atheykeli-,kovan-', JSON.stringify(r));
  await panoTikla('[data-sat="yun"]');
  r = await ambar();
  bak('bir yün satılır: iki akçe', r.yun === 2 && r.akce === 2, JSON.stringify(r));
  await panoTikla('[data-hepsi="yumurta"]');
  r = await ambar();
  bak('yumurtaların hepsi satılır', r.yumurta === 0 && r.akce === 4 && await kesifVar(47), JSON.stringify(r));
  r = await F(() => document.querySelector('#isPanoAlt').textContent);
  bak('akçe panelde yazar', /4 akçe/.test(r), r);
  await ambar({ akce: 100 });
  await F(() => __fanus.isPanoAc('pazar', __fanus.koy().yapilar[0]));
  await panoTikla('[data-al="gramofon"]');
  r = await F(() => { const F = __fanus; return { akce: F.ambar().akce, alinan: [...F.pazarAlinan()], goz: F.el().gozler.includes('m:gramofon'), kilit: F.pazarKilitli('gramofon'), tost: document.getElementById('bildiri').textContent, alindi: !!document.querySelector('#isPanoIc .is-var') }; });
  bak('gramofon alınır: otuz akçe düşer, çantaya ve göze girer', r.akce === 70 && r.alinan.join() === 'gramofon' && r.goz && !r.kilit && r.alindi && /artık çantanda/.test(r.tost), JSON.stringify(r));
  await E();
  r = await F(() => { const F = __fanus; F.ayarla({ gun: .95 }); return F.yonetIsNe().ad; });
  await E();
  r = await F(() => ({ acik: !document.getElementById('isPano').hidden, tost: document.getElementById('bildiri').textContent }));
  bak('gece pazar kapalı', !r.acik && /Pazar gece kapalı/.test(r.tost), JSON.stringify(r));
  // Pazarcı
  await F(() => __fanus.ayarla({ gun: .45 }));
  const n = await canliKoy(0, 22, 22, BUYUK);
  r = await F(n => { const F = __fanus, c = F.koy().yuruyenler[n], git = F.pazarciIsi(c); for (let t = 0; t < 1200 && !c.pazarci; t++) F.canlilar(); const p = F.yapiNokta(F.koy().yapilar[0], 'satici'); return { git, ok: !!c.pazarci, yer: [c.x, c.z], p: [p[0], p[2]] }; }, n);
  bak('gündüz bir köylü tezgâhın arkasında satıcı olur', r.git && r.ok && r.yer.join() === r.p.join(), JSON.stringify(r));
}

/* ================= Gramofon ================= */
if (bolum('gramofon')) {
  console.log('\n— Gramofon —');
  await kur(); await temiz();
  await F(() => __fanus.ambar({ akce: 0 }));
  await esya('gramofon', 30, 15, 30, 0);
  for (const [x, z] of [[26, 26], [34, 26]]) await canliKoy(0, x, z, BUYUK);
  await meslekYok();
  await oyna();
  await dur(30.5, 28.6, Math.PI / 2, -.3);
  r = await ne();
  bak('gramofonun yanında: Plak çal', r === 'Plak çal', String(r));
  await E();
  r = await F(() => { const F = __fanus; return { calar: !!F.gramofon(), ezgi: !!F.ezgiKaynak(), ad: F.yonetIsNe().ad }; });
  bak('plak çalar; ezgi kaynağı var; ipucu Plağı durdur', r.calar && r.ezgi && r.ad === 'Plağı durdur' && await kesifVar(48), JSON.stringify(r));
  // 1.5: iki dakika bekler (düz deneme alanının hepsi toprak; köylü art arda tarla işine dalınca bir dakika yetmeyebiliyordu: 1.4.1'de 25 denemenin 6'sında)
  r = await F(() => { const F = __fanus; let n = 0; for (let q = 0; q < 7200 && n < 2; q++) { F.canlilar(); n = F.koy().yuruyenler.filter(c => !c.ben && c.dans > 0).length; } return { n, gl: F.ciz() }; });
  bak('köylüler dansa gelir (dans eden köylü hatasız çizilir)', r.n === 2 && r.gl === 0, JSON.stringify(r));
  await E();
  r = await F(() => { const F = __fanus; F.canlilar(); return { calar: !!F.gramofon(), dans: F.koy().yuruyenler.filter(c => c.dans > 0).length }; });
  bak('E ile durur, dans biter', !r.calar && r.dans === 0, JSON.stringify(r));
}

/* ================= Arı kovanı ================= */
if (bolum('kovan')) {
  console.log('\n— Arı kovanı —');
  await kur(); await temiz();
  await esya('kovan', 30, 15, 30, 0);
  r = await F(() => { const F = __fanus, o = F.koy().nesneler[0]; F.mevsim({ sec: 1 }); for (let q = 0; q < 160; q++) F.kovanAdim(); return o.bal; });
  bak('çiçek yokken bal olmaz', r === 0, String(r));
  r = await F(() => { const F = __fanus, o = F.koy().nesneler[0]; for (const [x, z] of [[27, 30], [33, 31], [30, 33]]) __koy(x, 15, z, 10); o.cicek = undefined; for (let q = 0; q < 75; q++) F.kovanAdim(); const yari = o.bal; for (let q = 0; q < 80; q++) F.kovanAdim(); return { yari: +yari.toFixed(2), son: o.bal, gl: F.ciz() }; });
  bak('çiçek yanındaki kovan iki buçuk dakikada dolar (arılar, bal hatasız çizilir)', r.yari === .5 && r.son === 1 && r.gl === 0, JSON.stringify(r));
  await oyna();
  await dur(30.5, 28.6, Math.PI / 2, -.3);
  r = await ne();
  bak('dolu kovanın yanında: Balı al', r === 'Balı al', String(r));
  await E();
  r = await F(() => ({ bal: __fanus.ambar().bal, kovan: __fanus.koy().nesneler[0].bal }));
  bak('bal ambara girer, kovan boşalır', r.bal === 1 && r.kovan < .02 && await kesifVar(49), JSON.stringify(r));      // 1.4.1: E ile okuma arasında oyunun kendi döngüsü bir damla (1/150) ekleyebilir
  r = await F(() => { const F = __fanus, o = F.koy().nesneler[0], bas = o.bal; F.mevsim({ sec: 3 }); for (let q = 0; q < 160; q++) F.kovanAdim(); const kis = o.bal; F.mevsim({ sec: 1 }); F.ayarla({ gun: .95 }); for (let q = 0; q < 160; q++) F.kovanAdim(); return { bas, kis, gece: o.bal }; });
  bak('kışın ve gece arılar bal yapmaz', r.kis === r.bas && r.gece === r.bas && r.bas < .02, JSON.stringify(r));      // 1.4.1: başlangıçtaki damlaya göre
}

/* ================= Kayıt ================= */
if (bolum('kayit')) {
  console.log('\n— Kayıt —');
  await kur(); await temiz();
  r = await F(() => {
    const F = __fanus, NO = F.ESYA_NO;
    F.ambar({ erzak: 7, yumurta: 4, ekmek: 3, sutlac: 2, pasta: 1, bal: 5, akce: 123 });
    F.pazarAl('kovan');
    const fr = F.nesneKoy(NO.firin, 20, 15, 20, 1, 0); F.pisirBasla(fr, 0, true);
    for (let q = 0; q < 100; q++) F.mutfakAdim();
    F.nesneKoy(NO.masa, 24, 15, 24, 0, 0); const p = F.pastaKoy({ x: 24, y: 16, z: 24 }); p.dilim = 3;
    const kv = F.nesneKoy(NO.kovan, 28, 15, 28, 0, 0); kv.bal = .37;
    F.nesneKoy(NO.gramofon, 32, 15, 32, 0, 0);
    const v = JSON.parse(JSON.stringify(F.durum()));
    F.yeniDunya(9);
    const ok = F.yukle(v), ns = F.koy().nesneler, bul = k => ns.find(o => F.ESYA_T[o.k].k === k);
    return { ok, ambar: F.ambar(), alinan: [...F.pazarAlinan()], pisen: bul('firin') && bul('firin').pisen, dilim: bul('pasta') && bul('pasta').dilim, solen: !!F.solen(), bal: bul('kovan') && bul('kovan').bal, gramofon: !!bul('gramofon') };
  });
  bak('kayıt: ambar, akçe, pazardan alınan, fırında pişen, masadaki pasta (şölen sürer), kovandaki bal', r.ok && r.ambar.erzak === 5 && r.ambar.yumurta === 4 && r.ambar.ekmek === 3 && r.ambar.sutlac === 2 && r.ambar.pasta === 0 && r.ambar.bal === 5 && r.ambar.akce === 123 - 25 &&
    r.alinan.join() === 'kovan' && r.pisen && r.pisen.t === 0 && r.pisen.kalan === 500 && r.dilim === 3 && r.solen && r.bal === .37 && r.gramofon, JSON.stringify(r));
  r = await F(() => { const F = __fanus; return { kilit: F.pazarKilitli('kovan'), kilit2: F.pazarKilitli('gramofon') }; });
  bak('başka dünyada alınmamış eşya kilitli kalır', !r.kilit && r.kilit2, JSON.stringify(r));
  const v12 = await F(() => JSON.parse(JSON.stringify(__fanus.durum())));
  const s11 = await bag.newPage(), hata11 = [];
  s11.on('pageerror', e => hata11.push(e.message)); s11.on('console', m => { if (m.type() === 'error') hata11.push(m.text()); });
  await s11.goto('file://' + new URL('./eski/Fanus-1.1.0.html', import.meta.url).pathname + '#test');
  await s11.waitForFunction(() => window.__fanus && window.__fanus.say().yuz > 0, null, { timeout: 60000 });
  const r11 = await s11.evaluate(v => { const F = __fanus, ok = F.yukle(v); return { ok, esya: F.koy().nesneler.map(o => F.ESYA_T[o.k].k).sort().join(), gl: F.ciz() }; }, v12);
  bak('1.2 kaydı 1.1\'de açılır: fırın, pasta, pazar eşyaları düşer, hata çıkmaz', r11.ok && r11.esya === 'masa' && r11.gl === 0 && hata11.length === 0, JSON.stringify(r11) + ' ' + hata11.join());
  await s11.close();
}

console.log('\nkonsol hataları: ' + hatalar.length + (hatalar.length ? '\n' + hatalar.slice(0, 8).join('\n') : ''));
console.log(`\nyeni12: ${gecen} geçti, ${kalan} kaldı`);
await b.close();
process.exit(kalan || hatalar.length ? 1 : 0);
