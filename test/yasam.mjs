// Yaşam: ilk aile ve tarla, ekinin büyümesi, köylülerin biçip ekmesi, bebek, büyüme, çift olma, Ekin aracı, yönetirken ekme, kayıt v6, 0.4 kaydının açılması.
// Sayfanın kendi döngüsü durdurulur; benzetim elle hızlı ileri sarılır.
// Kullanım: node test2/yasam.mjs [sayfa] [0.4 sayfası]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { existsSync } from 'node:fs';
const SAYFA = process.argv[2] || '/home/claude/fanus/dist/Fanus.html', ESKI = process.argv[3] || '/home/claude/fanus/test2/eski/Fanus-0.4.0.html';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const hatalar = [];
let gecen = 0, kalan = 0;
const bak = (ad, kosul, ek = '') => { if (kosul) gecen++; else kalan++; console.log((kosul ? '  ✓ ' : '  ✗ ') + ad + (ek ? '  ' + ek : '')); };
async function sayfaAc(yol, durdur = true) {
  const bag = await b.newContext({ viewport: { width: 900, height: 640 }, deviceScaleFactor: 1 });
  await bag.addInitScript(d => {
    try { if (!localStorage.getItem('fanus3b.tercih')) localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: [] })); } catch (_) {}
    if (d) { window.requestAnimationFrame = () => 0; const si = window.setInterval; window.setInterval = (f, ms) => ms >= 900 ? 0 : si(f, ms); }
    // Zar: sınama, rastgele sayıyı bir süreliğine sabitleyebilsin (sayfa Math.random'ı açılışta alır)
    const R = Math.random; window.__zar = null; Math.random = () => window.__zar !== null ? window.__zar : R();
  }, durdur);
  const s = await bag.newPage();
  s.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  s.on('pageerror', e => hatalar.push('HATA: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]));
  await s.goto('file://' + yol + '#test');
  await s.waitForTimeout(1300);
  return { s, bag };
}
const { s } = await sayfaAc(SAYFA);
const F = (f, a) => s.evaluate(f, a);
// n saniyelik benzetim (saniyede 60 canlı adımı, 30 fizik adımı)
const ilerle = sn => F(sn => { const F = __fanus; for (let k = 0; k < sn * 30; k++) { F.canlilar(); F.canlilar(); F.adim(1); } return F.yasam(); }, sn);

/* ---- 1) Yeni ada: ilk aile ve tarla ---- */
let y = await F(() => {
  const F = __fanus; F.yeniDunya(7); F.ayarla({ zamanAkar: false, gun: .42, havaAcik: false }); F.adim(1);
  // 1.3: stok adada ikinci bir çift de var; bu sınama tek ailenin hayatını izler: ilk ailenin dışındaki köylüler çıkarılır
  const y = F.koy().yuruyenler, cocuk = y.find(c => c.tur === 0 && !c.ben && c.yas < 28800), ikinci = cocuk ? y.filter(c => c.tur === 0 && !c.ben && c !== cocuk && c.kimlik !== cocuk.anne && c.kimlik !== cocuk.baba) : [];
  for (const c of ikinci) y.splice(y.indexOf(c), 1);
  return { ...F.yasam(), say: F.say(), v: F.durum().v, ikinci: ikinci.length };
});
const buyuk = y.kisi.filter(c => c.yas >= 28800), cocuk = y.kisi.filter(c => c.yas < 28800);
const anne = buyuk.find(c => c.cins === 1), baba = buyuk.find(c => c.cins === 0);
bak('yeni adada bir çift ve bir çocuk var (1.3: bir çift daha, sınamada çıkarıldı)', y.ikinci === 2 && buyuk.length === 2 && cocuk.length === 1 && anne && baba && anne.es === baba.kimlik && baba.es === anne.kimlik && cocuk[0].anne === anne.kimlik && cocuk[0].baba === baba.kimlik, JSON.stringify(y.kisi.map(c => [c.kimlik, c.cins, c.yas, c.es, c.ev])));
bak('aile aynı evde', anne && baba && anne.ev > 0 && anne.ev === baba.ev && cocuk[0].ev === anne.ev);
bak('evin yakınında ekili bir tarla var, ambarda bir bebeğe yetecek erzak', y.ekin >= 6 && y.erzak === 6, `ekin ${y.ekin} erzak ${y.erzak}`);
bak('kayıt sürümü 6', y.v === 6);

/* ---- 2) Zaman geçer: ekin olgunlaşır, köylüler biçer ve yeniden eker, tarla büyür, bebek doğar ---- */
const t0 = Date.now();
let gunluk = [];
for (let dk = 1; dk <= 7; dk++) { y = await ilerle(60); gunluk.push(`${dk}dk: ekin ${y.ekin} olgun ${y.olgun} boş ${y.bosTarla} erzak ${y.erzak} köylü ${y.kisi.length}`); }
console.log('    ' + gunluk.join('\n    ') + `\n    (${((Date.now() - t0) / 1000).toFixed(0)} sn sürdü)`);
const kesif = await F(() => { const o = __fanus.yasam(); return o; });
bak('yedi dakikada hasat yapıldı (erzak arttı ya da bebeğe harcandı)', y.erzak > 6 || y.kisi.length > 3, `erzak ${y.erzak}, köylü ${y.kisi.length}`);
bak('tarla büyüdü ya da en azından korundu', y.ekin + y.bosTarla >= 12, `ekin ${y.ekin} boş ${y.bosTarla}`);
bak('bebek doğdu: köyde dört kişi, yenisinin annesi babası belli', y.kisi.length >= 4 && y.kisi.some(c => c.yas < 28800 && c.anne === anne.kimlik && c.kimlik !== cocuk[0].kimlik), JSON.stringify(y.kisi.map(c => [c.kimlik, c.cins, c.yas, c.anne])));

/* ---- 3) Çocuk büyür ---- */
const ilkCocuk = y.kisi.find(c => c.kimlik === cocuk[0].kimlik);
const kalanSn = Math.ceil((28800 - ilkCocuk.yas) / 60) + 5;
y = await ilerle(Math.min(600, kalanSn));
const buyudu = y.kisi.find(c => c.kimlik === cocuk[0].kimlik);
bak('ilk çocuk büyüdü (yetişkin oldu), hâlâ ailesinin evinde ya da yeni bir evde', buyudu && buyudu.yas >= 28800 && buyudu.ev > 0, JSON.stringify(buyudu));
const cizim = await F(() => { const F = __fanus; F.koy().yuruyenler.forEach((c, n) => { if (n === 0) c.kalp = 100; }); const e = F.ciz(); return { e, say: F.say() }; });
bak('çizim hatasız (çocuk, yetişkin, kalp, ekin)', cizim.e === 0, 'gl ' + cizim.e);

/* ---- 4) Çift olma: boş bir eve bir erkekle bir kadın ---- */
const cift = await F(() => {
  const F = __fanus, k = F.koy(), g = F.g, d = F.d, NX = F.NX, SY = NX * F.NZ;
  for (const o of k.nesneler.slice()) F.nesneKaldir(o);
  for (const r of k.yapilar.slice()) F.yapiKaldir(r);
  k.yuruyenler.length = 0;
  for (let y = 1; y < F.NY - 1; y++) for (let z = 10; z < 54; z++) for (let x = 10; x < 54; x++) { const i = y * SY + z * NX + x; if (!F.ic[i]) continue; g[i] = y <= 14 ? 15 : 0; d[i] = y === 14 ? 1 : 0; }
  const ne = F.yapiKoy(F.YAPI_NO.ev, 30, 15, 30, 0);
  const ev = k.yapilar[0];
  F.aracSec(F.A.koylu);
  // Köylü aracı: çekmeceden erkek ve kadın seçilir
  const birak = (kim, x, z) => { F.yasam({ koylu: kim }); F.firca(F.hedefYap(14 * SY + z * NX + x, 15 * SY + z * NX + x, false), true); return k.yuruyenler[k.yuruyenler.length - 1]; };
  const e = birak(0, 26, 40), ka = birak(1, 28, 40), oglan = birak(2, 30, 40), kiz = birak(3, 32, 40);
  const once = [e, ka, oglan, kiz].map(c => [c.cins, c.yas >= F.YAS_ERGEN ? 1 : 0, c.ev, c.es]);
  F.yasam({ erzak: 10 });
  F.yasamAdim();
  return { ne, evId: ev.id, once, sonra: [e, ka].map(c => [c.cins, c.ev, c.es, c.kimlik, c.kalp > 0]), cekmece: document.getElementById('cekmeceB').textContent, cesit: document.querySelectorAll('#cekmeceIc .cesit').length };
});
bak('Köylü aracının çekmecesi: erkek, kadın, oğlan, kız', cift.cekmece === 'Kim gelsin' && cift.cesit === 4 && JSON.stringify(cift.once.map(c => c.slice(0, 2))) === '[[0,1],[1,1],[0,0],[1,0]]', JSON.stringify(cift.once));
bak('erkek ve kadın aynı eve yerleşti, çift oldu, kalpler çıktı', cift.sonra[0][1] === cift.evId && cift.sonra[1][1] === cift.evId && cift.sonra[0][2] === cift.sonra[1][3] && cift.sonra[1][2] === cift.sonra[0][3] && cift.sonra[0][4], JSON.stringify(cift));
// Bebek: süre dolunca, yan yanayken, erzak varken
const bebek = await F(() => {
  const F = __fanus, k = F.koy(), kadin = k.yuruyenler.find(c => c.cins === 1 && c.es), erkek = k.yuruyenler.find(c => c.kimlik === kadin.es);
  kadin.dogum = 0; erkek.x = kadin.x + 1; erkek.z = kadin.z; erkek.y = kadin.y;
  const once = k.yuruyenler.length, erzak0 = F.yasam().erzak;
  F.yasamAdim();
  const b = k.yuruyenler[k.yuruyenler.length - 1];
  return { once, sonra: k.yuruyenler.length, erzak0, erzak: F.yasam().erzak, b: [b.yas, b.anne === kadin.kimlik, b.baba === erkek.kimlik, b.ev === kadin.ev], dogum: kadin.dogum, bildiri: document.getElementById('bildiri').textContent };
});
bak('çiftin bebeği oldu: erzak düştü, bebek annesinin evinde', bebek.sonra === bebek.once + 1 && (bebek.erzak === bebek.erzak0 - 6 || bebek.erzak === bebek.erzak0 - 7) && bebek.b[0] === 0 && bebek.b[1] && bebek.b[2] && bebek.b[3] && bebek.dogum > 10000, JSON.stringify(bebek));
const erzaksiz = await F(() => {
  const F = __fanus, k = F.koy(), kadin = k.yuruyenler.find(c => c.cins === 1 && c.es);
  F.yasam({ erzak: 1 }); kadin.dogum = 0; const once = k.yuruyenler.length; F.yasamAdim();
  return k.yuruyenler.length - once;
});
bak('ambar boşken bebek olmaz', erzaksiz === 0);
// Kardeşler ve anne baba ile çocuk çift olmaz
const akraba = await F(() => {
  const F = __fanus, k = F.koy(), b = k.yuruyenler[k.yuruyenler.length - 1], kadin = k.yuruyenler.find(c => c.kimlik === b.anne), erkek = k.yuruyenler.find(c => c.kimlik === b.baba);
  return [F.akraba(b, kadin), F.akraba(erkek, b), F.akraba(kadin, erkek)];
});
bak('akrabalık: çocuk ile anne baba akraba, eşler değil', akraba[0] && akraba[1] && !akraba[2], akraba.join());

/* ---- 4b) Yeni gelen: evinde boş yatağı olan yalnız köylüye eş gelir; kuzu ve civciv ---- */
const gelen = await F(() => {
  const F = __fanus, k = F.koy();
  // İkinci bir ev kur, içine tek bir erkek yerleştir; köyde yalnız kadın yok (öbür kadın evli)
  F.yapiKoy(F.YAPI_NO.ev, 44, 15, 30, 0);
  const ev2 = k.yapilar[k.yapilar.length - 1];
  F.aracSec(F.A.koylu); F.yasam({ koylu: 0 });
  const NX = F.NX, SY = NX * F.NZ;
  F.firca(F.hedefYap(14 * SY + 40 * NX + 44, 15 * SY + 40 * NX + 44, false), true);
  const yalniz = k.yuruyenler[k.yuruyenler.length - 1];
  yalniz.ev = ev2.id;
  const once = k.yuruyenler.filter(c => c.tur === 0).length;
  const n = F.yeniGelenBak(k.yuruyenler.filter(c => c.tur === 0));
  F.yasamAdim();
  // Evli çiftin erkeğine kimse gelmez: yalnızlar bitti
  const ikinci = F.yeniGelenBak(k.yuruyenler.filter(c => c.tur === 0));
  return { geldi: !!n, cins: n && n.cins, ev: n && n.ev === ev2.id, cift: n && n.es === yalniz.kimlik && yalniz.es === n.kimlik, sayi: k.yuruyenler.filter(c => c.tur === 0).length - once, ikinci: !!ikinci, bildiri: document.getElementById('bildiri').textContent };
});
bak('yalnız yaşayan erkeğin evine adaya gelen bir kadın yerleşir, çift olurlar; başka yalnız kalmayınca kimse gelmez', gelen.geldi && gelen.cins === 1 && gelen.ev && gelen.cift && gelen.sayi === 1 && !gelen.ikinci, JSON.stringify(gelen));
const yavru = await F(() => {
  const F = __fanus, k = F.koy();
  const a = F.yuruyenBirak(1, 20, 44, 15, 0), b2 = F.yuruyenBirak(1, 22, 44, 15, 5), t1 = F.yuruyenBirak(2, 30, 46, 15, 0), t2 = F.yuruyenBirak(2, 32, 46, 15, 3);
  const once = [k.yuruyenler.filter(c => c.tur === 1).length, k.yuruyenler.filter(c => c.tur === 2).length], y0 = F.urun().yumurta.length;      // köyün tavukları kendi kendine de yumurtlamış olabilir
  window.__zar = .01; F.yavruBak(); window.__zar = null;
  const kuzu = k.yuruyenler.filter(c => c.tur === 1 && c.yas < F.YAS_YAVRU[1]), civciv = k.yuruyenler.filter(c => c.tur === 2 && c.yas < F.YAS_YAVRU[2]), yumurta = F.urun().yumurta.length - y0;
  // Büyüme: yaşı eşiğe getir, bir adım at
  const kz = kuzu[0]; if (kz) { kz.yas = F.YAS_YAVRU[1] - 1; F.koyAdim(); }
  return { once, kuzu: kuzu.length, civciv: civciv.length, yumurta, anne: kz && (kz.anne === a.kimlik || kz.anne === b2.kimlik), buyudu: kz && kz.yas >= F.YAS_YAVRU[1], e: F.ciz() };
});
bak('iki yetişkin koyundan kuzu olur, tavuk yumurtlar (1.0: civciv yumurtadan çıkar); kuzu büyür', yavru.kuzu === 1 && yavru.civciv === 0 && yavru.yumurta === 1 && yavru.anne && yavru.buyudu && yavru.e === 0, JSON.stringify(yavru));

/* ---- 5) Ekin aracı: ek, büyüt, biç; geçersiz yere ekilmez ---- */
const ekin = await F(() => {
  const F = __fanus, g = F.g, d = F.d, NX = F.NX, SY = NX * F.NZ;
  F.aracSec(F.A.ekin); F.yasam({ ekin: 2, erzak: 0 });
  const h = (x, z) => F.hedefYap(14 * SY + z * NX + x, 15 * SY + z * NX + x, false);
  F.firca(h(20, 20), true);
  const i = 15 * SY + 20 * NX + 20;
  const ekildi = [g[i], d[i], d[i - SY]];
  g[14 * SY + 30 * NX + 20] = 4;      // taş: ekilmez
  F.firca(h(20, 30), true);
  const tasta = g[15 * SY + 30 * NX + 20], yaninda = g[15 * SY + 30 * NX + 21];
  d[i] |= 3;                           // olgunlaştır
  F.firca(h(20, 20), true);            // dokun: biç
  const bicildi = [g[i], d[i - SY], F.yasam().erzak];
  // Büyüme: bir ekin, 6 dakikalık fizik adımında olgunlaşır
  g[i] = 29; d[i] = 0;
  let adim = 0; while ((d[i] & 3) < 3 && adim < 30 * 60 * 12) { F.adim(1); adim++; }
  return { ekildi, tasta, yaninda, bicildi, adim, cekmece: document.getElementById('cekmeceB').textContent, cesit: document.querySelectorAll('#cekmeceIc .cesit').length, ad: document.getElementById('secili').textContent };
});
bak('Ekin aracı toprağı sürer ve seçili ürünü eker (balkabağı)', ekin.ekildi[0] === 29 && ekin.ekildi[1] === 8 && ekin.ekildi[2] === 6 && ekin.ad === 'Ekin: Balkabağı', JSON.stringify(ekin));
bak('taşın üstüne ekilmez; fırçanın değdiği yandaki toprağa ekilir', ekin.tasta === 0 && ekin.yaninda === 29, ekin.tasta + ' ' + ekin.yaninda);
bak('olgun ekine dokununca biçilir: ürün ambara girer, toprak sürülü kalır', ekin.bicildi[0] === 0 && ekin.bicildi[1] === 6 && ekin.bicildi[2] === 3, JSON.stringify(ekin.bicildi));
bak('ekin kendi kendine olgunlaşır (1–12 dakika arası)', ekin.adim > 30 * 30 && ekin.adim < 30 * 60 * 12, (ekin.adim / 1800).toFixed(1) + ' dk');
bak('Ekin çekmecesinde dört ürün', ekin.cekmece === 'Ne ekilsin' && ekin.cesit === 4);

/* ---- 6) Yönetirken E: önündeki toprağı ek, olgun ekini biç ---- */
const yon = await F(() => {
  const F = __fanus, k = F.koy(), g = F.g, d = F.d, NX = F.NX, SY = NX * F.NZ;
  const c = k.yuruyenler.find(c => c.cins === 0 && c.yas >= F.YAS_ERGEN);
  c.x = 40; c.y = 15; c.z = 20; c.fx = 40.5; c.fy = 15; c.fz = 20.5; c.fyon = 0; c.yol = null; c.poz = null;
  F.yonetBasla({ tip: 'yuruyen', c });
  F.yasam({ ekin: 0, erzak: 0 });
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'e', bubbles: true }));
  const i = 15 * SY + 20 * NX + 41, ekildi = [g[i], d[i]];
  d[i] |= 3;
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'e', bubbles: true }));
  const sonuc = { ekildi, bicildi: g[i], erzak: F.yasam().erzak, ipucu: document.getElementById('yonetIpucu').textContent };
  F.yonetBitir();
  return sonuc;
});
bak('yönetirken E önündeki toprağı eker, olgun ekini biçer', yon.ekildi[0] === 29 && yon.ekildi[1] === 32 && yon.bicildi === 0 && yon.erzak === 2 && yon.ipucu.includes('E kullan'), JSON.stringify(yon));

/* ---- 7) Kayıt: v6 gidip gelir ---- */
const kayit = await F(() => {
  const F = __fanus, k = F.koy();
  F.yasam({ erzak: 17 });
  const once = k.yuruyenler.map(c => [c.tur, c.kimlik, c.cins, c.gor, c.yas, c.es, c.anne, c.baba, c.ev].join()).sort().join('|'), ekinOnce = (() => { let n = 0; for (let i = 0; i < F.g.length; i++) if (F.g[i] === 29) n++; return n; })();
  const j = JSON.stringify(F.durum());
  F.bosalt();
  const tamam = F.yukle(JSON.parse(j));
  const sonra = F.koy().yuruyenler.map(c => [c.tur, c.kimlik, c.cins, c.gor, c.yas, c.es, c.anne, c.baba, c.ev].join()).sort().join('|');
  let ekinSonra = 0; for (let i = 0; i < F.g.length; i++) if (F.g[i] === 29) ekinSonra++;
  return { tamam, ayni: once === sonra, erzak: F.yasam().erzak, ekinOnce, ekinSonra, v: JSON.parse(j).v, boy: j.length };
});
bak('kayıt v6: köylülerin kimliği, cinsi, yaşı, eşi, anne babası, erzak ve ekinler olduğu gibi geri gelir', kayit.tamam && kayit.ayni && kayit.erzak === 17 && kayit.ekinOnce === kayit.ekinSonra && kayit.v === 6, JSON.stringify(kayit));

/* ---- 8) 0.4 kaydı: açılır, köylüler cins ve yaş kazanır, sonra çift olurlar ---- */
if (existsSync(ESKI)) {
  const eski = await sayfaAc(ESKI, false);
  const j = await eski.s.evaluate(() => { const F = __fanus; F.yeniDunya(7); F.aracSec(F.A.havai); return JSON.stringify(F.durum()); });
  await eski.bag.close();
  const r = await F(j => {
    const F = __fanus, v = JSON.parse(j), tamam = F.yukle(v);
    const kisi = F.yasam().kisi, hayvan = F.koy().yuruyenler.filter(c => c.tur !== 0);
    return { v: v.v, tamam, kisi: kisi.map(c => [c.kimlik, c.cins, c.yas, c.ev]), hayvanYas: hayvan.every(c => c.yas > F.YAS_YAVRU[c.tur]), arac: F.say().arac, havai: F.A.havai, e: F.ciz() };
  }, j);
  bak('0.4 kaydı (v5) açılır: köylülere kimlik, cins ve yaş verilir, hayvanlar yetişkin sayılır', r.v === 5 && r.tamam && r.kisi.length === 3 && r.kisi.every(c => c[0] > 0 && (c[1] === 0 || c[1] === 1) && c[2] > 0) && r.hayvanYas && r.e === 0, JSON.stringify(r));
  bak('0.4 kaydında seçili araç yerinde kalır (araya giren Ekin aracı kaydırmaz)', r.arac === r.havai, `${r.arac} / ${r.havai}`);
} else bak('0.4 sayfası bulundu', false, ESKI);

/* ---- 9) Keşifler: Tarla, Hasat, Bebek, Büyüdü listede ---- */
const ks = await F(() => { __fanus.panelAc('kesifler'); const n = document.querySelectorAll('#kesifListe .kesif').length, say = document.getElementById('kesifSay').textContent; __fanus.panelKapat(); return { n, say }; });
bak('keşifler defterinde 70 madde (1.0, 1.1, 1.2, 1.4, 1.5 ve 1.6 ile otuz sekiz yeni)', ks.n === 70 && ks.say.endsWith('/70'), JSON.stringify(ks));

bak('sayfa hatası yok', hatalar.length === 0, hatalar.slice(0, 4).join(' | '));
console.log(`\n${gecen} geçti, ${kalan} kaldı`);
await b.close();
process.exit(kalan ? 1 : 0);
