// 0.4 işlev testi: 0.3 kaydının aktarılması (yapılar yeni tasarımla yeniden kurulur), süsler, blok çeşitleri ve kiremit yönü, patika, yeni eşyalar, köylü tipleri, kayıt v5.
// Kullanım: node test2/islev4.mjs [0.3 sayfasının yolu]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { existsSync } from 'node:fs';
const ESKI = process.argv[2] || '/home/claude/fanus/test2/eski/Fanus-0.3.0.html';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const hatalar = [];
let gecen = 0, kalan = 0;
const bak = (ad, kosul, ek = '') => { if (kosul) gecen++; else kalan++; console.log((kosul ? '  ✓ ' : '  ✗ ') + ad + (ek ? '  ' + ek : '')); };
async function sayfaAc(yol) {
  const bag = await b.newContext({ viewport: { width: 1100, height: 720 }, deviceScaleFactor: 1 });
  await bag.addInitScript(() => { try { if (!localStorage.getItem('fanus3b.tercih')) localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: [] })); } catch (_) {} });
  const s = await bag.newPage();
  s.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  s.on('pageerror', e => hatalar.push('HATA: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]));
  await s.goto('file://' + yol + '#test');
  await s.waitForTimeout(1500);
  return { s, bag };
}
// Düz bir deneme alanı kurar (iki sürümde de aynı): eski yapıları kaldırır, zemini düzler.
const ALAN = () => {
  const F = __fanus, g = F.g, d = F.d, NX = F.NX, SY = NX * F.NZ, k = F.koy();
  for (const o of k.nesneler.slice()) F.nesneKaldir(o);
  for (const r of k.yapilar.slice()) F.yapiKaldir(r);
  k.yuruyenler.length = 0; k.kuslar.length = 0; if (window.__fanus.benEv) window.__fanus.benEv(null);
  for (let y = 1; y < F.NY - 1; y++) for (let z = 12; z < 52; z++) for (let x = 12; x < 52; x++) { const i = y * SY + z * NX + x; if (!F.ic[i]) continue; g[i] = y <= 14 ? 15 : 0; d[i] = y === 14 ? 1 : 0; }
  F.ayarla({ zamanAkar: false, gun: .45, havaAcik: false });
  F.kam(.6, 1.1, 1.3);
};
const YERLER = [['ev', 20, 20, 0], ['kulube', 31, 20, 1], ['kule', 20, 31, 2], ['kuyu', 28, 28, 0], ['tezgah', 34, 28, 3], ['degirmen', 37, 37, 0], ['fener', 28, 37, 2], ['sur', 20, 40, 0], ['agil', 42, 22, 0]];

/* ---- 1) 0.3'te bir dünya kur, kaydını al ---- */
let eskiKayit = null;
if (existsSync(ESKI)) {
  const { s, bag } = await sayfaAc(ESKI);
  await s.evaluate(ALAN);
  eskiKayit = await s.evaluate(yerler => {
    const F = __fanus, g = F.g, NX = F.NX, SY = NX * F.NZ, sonuc = [];
    for (const [k, x, z, yon] of yerler) sonuc.push(k + ':' + F.yapiKoy(F.YAPI_NO[k], x, 15, z, yon));
    g[15 * SY + 26 * NX + 25] = 21; g[15 * SY + 26 * NX + 26] = 24;      // oyuncunun kendi ördüğü bir tuğla ve bir kiremit
    // Oyuncu evini değiştirmiş: sandığı taşımış, saksıyı atmış, içeri bir kitaplık koymuş, duvardan bir küp sökmüş, içeri bir tuğla örmüş
    const k = F.koy(), ev = k.yapilar.find(r => F.YAPI_T[r.k].k === 'ev'), kendi = ad => k.nesneler.find(o => o.sahip === ev.id && F.ESYA_T[o.k].k === ad);
    const sandik = kendi('sandik'); F.nesneKaldir(sandik); const tasindi = F.nesneKoy(sandik.k, ev.x + 3, ev.y + 1, ev.z + 3, 1, ev.id);
    F.nesneKaldir(kendi('saksi'));
    const kitaplik = F.nesneKoy(F.ESYA_NO.kitaplik, ev.x + 1, ev.y + 1, ev.z + 2, 0, 0);
    g[(ev.y + 3) * SY + (ev.z + 4) * NX + ev.x] = 0; g[(ev.y + 3) * SY + (ev.z + 3) * NX + ev.x + 5] = 21;
    sonuc.push('değişiklik:' + (!!tasindi && !!kitaplik) + ' ev@' + [ev.x, ev.y, ev.z, ev.yon].join());
    const d = F.durum();
    return { json: JSON.stringify(d), v: d.v, yapi: d.yp.length, esya: d.ns.length, sonuc: sonuc.join(' ') };
  }, YERLER);
  bak('0.3: dokuz yapı kuruldu, ev değiştirildi, kayıt v4', eskiKayit.v === 4 && eskiKayit.yapi === 9 && eskiKayit.sonuc.includes('değişiklik:true'), eskiKayit.sonuc + ' | eşya ' + eskiKayit.esya);
  await bag.close();
} else bak('0.3 sayfası bulundu', false, ESKI);

/* ---- 2) 0.4: kaydı aç ---- */
const { s } = await sayfaAc('/home/claude/fanus/dist/Fanus.html');
const F = (f, a) => s.evaluate(f, a);
const say = () => F(() => __fanus.say());
const bekle = ms => s.waitForTimeout(ms);
// Yapının planındaki küplerin kaçı yerinde? (koşullu olanlar ve fanusun dışına taşanlar sayılmaz)
const PLAN_BAK = () => {
  const F = __fanus, g = F.g, NX = F.NX, NZ = F.NZ, NY = F.NY, SY = NX * NZ, out = [];
  for (const r of F.koy().yapilar) {
    let top = 0, var_ = 0;
    for (const [dx, dy, dz, t, kosul] of F.yapiPlan(r.k, r.yon).h) {
      if (!t || kosul) continue;
      const x = r.x + dx, y = r.y + dy, z = r.z + dz;
      if (x < 1 || x > NX - 2 || y < 1 || y > NY - 2 || z < 1 || z > NZ - 2 || !F.ic[y * SY + z * NX + x]) continue;
      top++; if (g[y * SY + z * NX + x] === t) var_++;
    }
    out.push([F.YAPI_T[r.k].k, var_, top]);
  }
  return out;
};
const TUR_SAY = t => { let n = 0; for (const v of __fanus.g) if (v === t) n++; return n; };
const PLAN_TUR = t => { const F = __fanus, NX = F.NX, NZ = F.NZ, NY = F.NY, SY = NX * NZ; let n = 0; for (const r of F.koy().yapilar) for (const [dx, dy, dz, tt, kosul] of F.yapiPlan(r.k, r.yon).h) { const x = r.x + dx, y = r.y + dy, z = r.z + dz; if (tt === t && !kosul && x >= 1 && x <= NX - 2 && y >= 1 && y <= NY - 2 && z >= 1 && z <= NZ - 2 && F.ic[y * SY + z * NX + x]) n++; } return n; };
if (eskiKayit) {
  const acildi = await F(j => __fanus.yukle(JSON.parse(j)), eskiKayit.json);
  await bekle(400);
  let d = await say();
  bak('0.3 kaydı açılır, yapıların hepsi yerinde', acildi === true && d.yapi === 9, 'yapı ' + d.yapi);
  const plan = await F(PLAN_BAK);
  // Ev dışındakilerin küpleri eksiksiz; evde yalnızca oyuncunun söktüğü bir duvar küpü eksik
  bak('her yapının bugünkü tasarımındaki küpler yerinde (evde oyuncunun söktüğü tek küp dışında)', plan.length === 9 && plan.every(p => p[0] === 'ev' ? p[1] === p[2] - 1 : p[1] === p[2]), plan.filter(p => p[1] !== p[2]).map(p => p.join('/')).join(' ') + ' | ' + plan.map(p => p[0] + ' ' + p[2]).join(', '));
  const kiremit = await F(TUR_SAY, 24), kiremitPlan = await F(PLAN_TUR, 24), saman = await F(TUR_SAY, 25), samanPlan = await F(PLAN_TUR, 25);
  bak('eski çatılardan artık küp kalmadı (kiremit ve saman sayısı plana eşit, +1 oyuncunun kiremidi)', kiremit === kiremitPlan + 1 && saman === samanPlan, `kiremit ${kiremit}/${kiremitPlan}+1 saman ${saman}/${samanPlan}`);
  const eskiIc = await F(() => { const F = __fanus, NX = F.NX, SY = NX * F.NZ, ev = F.koy().yapilar.find(r => F.YAPI_T[r.k].k === 'ev'), tz = F.koy().yapilar.find(r => F.YAPI_T[r.k].k === 'tezgah'); return [F.g[(ev.y + 6) * SY + (ev.z + 2) * NX + ev.x + 3], ev.yon, tz ? F.g[(tz.y + 4) * SY + (tz.z + 1) * NX + tz.x + 1] : -1]; });
  bak('evin eski dolu çatısının içi boşaldı, tezgâhın küp tentesi gitti', eskiIc[0] === 0 && eskiIc[2] === 0, eskiIc.join(' '));
  const kendi = await F(() => { const F = __fanus, NX = F.NX, SY = NX * F.NZ; return [F.g[15 * SY + 26 * NX + 25], F.g[15 * SY + 26 * NX + 26]]; });
  bak('oyuncunun kendi ördüğü küpler duruyor', kendi[0] === 21 && kendi[1] === 24, kendi.join(' '));
  const esya = await F(() => {
    const F = __fanus, k = F.koy(), g = F.g, NX = F.NX, SY = NX * F.NZ, ev = k.yapilar.find(r => F.YAPI_T[r.k].k === 'ev'), agil = k.yapilar.find(r => F.YAPI_T[r.k].k === 'agil'), ad = o => F.ESYA_T[o.k].k;
    const evin = k.nesneler.filter(o => o.sahip === ev.id), sandik = evin.filter(o => ad(o) === 'sandik');
    return { ev: evin.length, plan: F.yapiPlan(ev.k, ev.yon).es.length, sandik: sandik.map(o => [o.x - ev.x, o.y - ev.y, o.z - ev.z, o.yon].join()).join(' '), saksi: evin.filter(o => ad(o) === 'saksi').length,
      kitaplik: k.nesneler.filter(o => ad(o) === 'kitaplik' && o.sahip === 0 && o.x === ev.x + 1 && o.z === ev.z + 2).length, delik: g[(ev.y + 3) * SY + (ev.z + 4) * NX + ev.x], tugla: g[(ev.y + 3) * SY + (ev.z + 3) * NX + ev.x + 5],
      yalak: k.nesneler.filter(o => o.sahip === agil.id && ad(o) === 'yalak').length, sahipsiz: k.nesneler.filter(o => o.sahip && !k.yapilar.some(r => r.id === o.sahip)).length, hucre: k.nesneler.filter(o => F.ESYA_T[o.k].yuk > 0).every(o => g[o.y * SY + o.z * NX + o.x] === 27) };
  });
  bak('evde oyuncunun düzeni korundu: sandık taşındığı yerde, saksı yok, kitaplık yerinde', esya.ev === esya.plan - 1 && esya.sandik === '3,1,3,1' && esya.saksi === 0 && esya.kitaplik === 1, JSON.stringify(esya));
  bak('evde oyuncunun söktüğü küp boş, ördüğü tuğla yerinde', esya.delik === 0 && esya.tugla === 21, esya.delik + ' ' + esya.tugla);
  bak('değiştirilmeyen yapılar yeni eşyalarını aldı (ağılda yalak); sahipsiz kalan yok, eşya küpleri yerinde', esya.yalak === 1 && esya.sahipsiz === 0 && esya.hucre, JSON.stringify({ yalak: esya.yalak, sahipsiz: esya.sahipsiz, hucre: esya.hucre }));
  const yon = await F(() => {
    // Evin ön ve arka eğimindeki birer kiremit: yön kodu yapının yönüne göre çevrilmiş, rengi takımdan
    const F = __fanus, NX = F.NX, SY = NX * F.NZ, ev = F.koy().yapilar.find(r => F.YAPI_T[r.k].k === 'ev'), V = F.yapiVaryant(ev), h = F.yapiPlan(ev.k, ev.yon).h.filter(c => c[3] === 24);
    return { hepsi: h.every(c => F.d[(ev.y + c[1]) * SY + (ev.z + c[2]) * NX + ev.x + c[0]] === ((c[5] & 3) | (V.cati << 2))), yonler: [...new Set(h.map(c => c[5] & 3))].sort().join(''), siva: F.yapiPlan(ev.k, ev.yon).h.filter(c => c[3] === 23).every(c => { const i = (ev.y + c[1]) * SY + (ev.z + c[2]) * NX + ev.x + c[0]; return F.g[i] !== 23 || F.d[i] === V.siva; }), v: ev.v };
  });
  bak('evin kiremitleri iki yöne eğimli, çatı ve sıva rengi takımından', yon.hepsi && yon.yonler === '01' && yon.siva && Number.isInteger(yon.v), JSON.stringify(yon));
  const yeniden = await F(() => { const F = __fanus, d = F.durum(), j = JSON.stringify(d), once = F.say(); const ok = F.yukle(JSON.parse(j)); const sonra = F.say(); return { v: d.v, yp: d.yp[0].length, ok, yapi: [once.yapi, sonra.yapi], esya: [once.esya, sonra.esya] }; });
  bak('yeniden kaydedince v6 olur; açınca yapı ve eşya sayısı değişmez', yeniden.v === 6 && yeniden.yp === 7 && yeniden.ok && yeniden.yapi[0] === yeniden.yapi[1] && yeniden.esya[0] === yeniden.esya[1], JSON.stringify(yeniden));
  const plan2 = await F(PLAN_BAK);
  bak('v5 kaydı açılınca yapılar yeniden kurulmaz, küpler yerinde', plan2.every(p => p[0] === 'ev' ? p[1] === p[2] - 1 : p[1] === p[2]));
}

/* ---- 3) Süsler ---- */
await F(ALAN);
await F(yerler => { for (const [k, x, z, yon] of yerler) __fanus.yapiKoy(__fanus.YAPI_NO[k], x, 15, z, yon); }, YERLER);
await bekle(300);
const k0 = await F(() => { __fanus.ciz(); return __fanus.say().kutu; });
const k1 = await F(() => { __fanus.catiAyarla(true); __fanus.ciz(); return __fanus.say().kutu; });
const k2 = await F(() => { const F = __fanus; F.catiAyarla(false); const ev = F.koy().yapilar.find(r => F.YAPI_T[r.k].k === 'ev'), tz = F.koy().yapilar.find(r => F.YAPI_T[r.k].k === 'tezgah'); const sus = F.yapiPlan(ev.k, ev.yon).sus.length / 26, tsus = F.yapiPlan(tz.k, tz.yon).sus.length / 26; F.yapiKaldir(ev); F.ciz(); return [F.say().kutu, sus, tsus]; });
bak('yapıların süsleri çizilir; çatılar gizlenince çatıya bağlı olanlar görünmez', k0 > 400 && k1 < k0 - 20, `kutu ${k0} → çatısız ${k1}`);
bak('ev kaldırılınca süsleri ve eşyaları da gider', k2[0] < k0 - k2[1] * .8 && k2[1] > 60 && k2[2] > 20, `kutu ${k0} → ${k2[0]}; evin süsü ${k2[1]}, tezgâhın ${k2[2]}`);
const isik = await F(() => { const F = __fanus; F.ayarla({ gun: .95 }); const e = F.ciz(); F.ayarla({ gun: .45 }); return e; });
bak('gece çizimi (fenerler, pencereler) WebGL hatası vermez', isik === 0, 'hata ' + isik);

/* ---- 4) Blok çeşitleri ve kiremit yönü ---- */
const ekran = (x, y, z) => F(p => __fanus.ekran(p[0], p[1], p[2]), [x, y, z]);
const hucre = (x, y, z) => F(p => { const i = (p[1] * __fanus.NZ + p[2]) * __fanus.NX + p[0]; return [__fanus.g[i], __fanus.d[i]]; }, [x, y, z]);
const tikla = async (x, y, z) => { const p = await ekran(x + .5, y, z + .5); await s.mouse.move(p[0], p[1]); await bekle(120); await s.mouse.down(); await bekle(60); await s.mouse.up(); await bekle(120); };
await s.keyboard.press('d');
bak('Blok çekmecesinde 45 malzeme (0.9: yarım küpler ve çit kapısı)', (await s.locator('.cesit').count()) === 45);
await s.click('.cesit[data-n="14"]');
bak('alt şerit çeşidin adını yazar; düz malzemede Çevir düğmesi yok', (await s.textContent('#secili')) === 'Blok: Gül sıva' && !(await s.isVisible('#parcaDon')));
await tikla(46, 15, 44);
let h = await hucre(46, 15, 44);
bak('gül sıva: küp sıva, verisi 2', h[0] === 23 && h[1] === 2, h.join(' '));
await s.click('.cesit[data-n="16"]');
bak('arduvaz seçilince Çevir düğmesi ve yön ipucu görünür', await s.isVisible('#parcaDon') && (await s.textContent('#ipucu')).includes('R ile çevir'));
await F(() => __fanus.sec({ yon: 0 }));
await tikla(44, 15, 44);
h = await hucre(44, 15, 44);
const kod0 = await F(() => __fanus.egimKodu(0)), kod1 = await F(() => __fanus.egimKodu(1));
bak('arduvaz kiremit: rengi 1, eğimi seçili yöne', h[0] === 24 && h[1] === (4 | kod0), h.join(' ') + ' kod ' + kod0);
await s.keyboard.press('r');
await tikla(42, 15, 44);
h = await hucre(42, 15, 44);
bak('R ile çevrilince eğim yönü değişir', h[0] === 24 && h[1] === (4 | kod1) && kod0 !== kod1, h.join(' ') + ' kod ' + kod1);
bak('önizlemede eğim oku var', await F(() => { const o = __fanus.onizle(); return !!o && o.tip === 'blok' && Array.isArray(o.on); }));
const sakla = await F(() => { const F = __fanus, j = JSON.stringify(F.durum()); F.yukle(JSON.parse(j)); const i = (15 * F.NZ + 44) * F.NX; return [F.d[i + 46], F.d[i + 44], F.d[i + 42]]; });
bak('kayıtta küplerin çeşidi ve yönü korunur', sakla[0] === 2 && sakla[1] === (4 | kod0) && sakla[2] === (4 | kod1), sakla.join(' '));

/* ---- 5) Eşyalar ve canlılar ---- */
await F(ALAN);      // kaldırılan yapıların döşemesi çukur bırakır: alanı yeniden düzle
const esyalar = await F(() => {
  const F = __fanus, k = F.koy(), olmayan = [];
  for (const o of k.nesneler.slice()) F.nesneKaldir(o);
  for (const r of k.yapilar.slice()) F.yapiKaldir(r);
  let n = 0, kutuVar = true;
  F.ESYA_T.forEach((T, no) => { if (T.gizli || T.yuzer) return; const o = F.nesneKoy(no, 16 + (n % 8) * 4, 15, 16 + ((n / 8) | 0) * 4, n & 3); if (!o) olmayan.push(T.k); if (!T.kutu.length) kutuVar = false; n++; });
  const e = F.ciz();
  return { n, olmayan, kutuVar, hata: e, kutu: F.say().kutu, gorunen: F.ESYA_T.filter(T => !T.gizli).length, eski: ['masa', 'sandalye', 'yatak', 'dolap', 'kitaplik', 'sandik', 'soba', 'hali', 'lamba', 'saksi', 'koltuk', 'fici', 'mesale', 'kampatesi', 'sokaklambasi', 'bank', 'cit', 'semsiye', 'sezlong', 'sandal', 'korkuluk', 'fiskiye', 'balya', 'tabela', 'kapi'].every(a => a in F.ESYA_NO) };
});
bak('72 eşya var (1.1: kardan adam; 1.2: taş fırın ve pazara özgü beş eşya; 1.3: lavabo, klozet; 1.4: beyaz ve koyu çit; 1.5: paratoner, kumdan kale; 1.6: sıcak hava balonu), 0.3\'teki 25 eşyanın adları duruyor', esyalar.gorunen === 72 && esyalar.eski);
bak('eşyaların hepsi yere konur ve çizilir', esyalar.olmayan.length === 0 && esyalar.hata === 0 && esyalar.kutu > 300, JSON.stringify({ n: esyalar.n, olmayan: esyalar.olmayan, kutu: esyalar.kutu }));
const koyluler = await F(() => {
  const F = __fanus, k = F.koy();
  for (const o of k.nesneler.slice()) F.nesneKaldir(o);
  k.yuruyenler.length = 0;
  let n = 0;
  // Altı tipin her biri, her durumda (durur, yürür, oturur, uyur, balık tutar, konuşur, otlar)
  for (let r = 0; r < 48; r += 1) { const c = F.yuruyenBirak(0, 14 + (r % 12) * 3, 14 + ((r / 12) | 0) * 3, 15, r); if (!c) continue; c.durum = r % 8; c.bekle = 9999; c.sure = 9999; if (r % 5 === 0) c.selam = 100; n++; }
  for (let r = 0; r < 6; r++) { const a = F.yuruyenBirak(1, 16 + r * 3, 30, 15, r), t = F.yuruyenBirak(2, 16 + r * 3, 33, 15, r); if (a) { a.durum = r % 4; a.bekle = 9999; } if (t) { t.durum = r % 4; t.bekle = 9999; } }
  const e = F.ciz(), s = F.say();
  // Kayıt: altı köylünün görünüşü (renk 0–47) olduğu gibi geri gelir
  k.yuruyenler.length = 0;
  const renkler = [47, 30, 12, 6, 41, 23];
  renkler.forEach((r, q) => F.yuruyenBirak(0, 24 + q * 2, 26, 15, r));
  F.yukle(JSON.parse(JSON.stringify(F.durum())));
  return { n, hata: e, canli: s.canli, renkler: renkler.join(), sonra: F.koy().yuruyenler.filter(c => c.tur === 0).map(c => c.renk).join() };
});
bak('köylünün 48 görünüşü, her durumda çizilir', koyluler.n >= 40 && koyluler.hata === 0 && koyluler.canli > koyluler.n * 30, JSON.stringify(koyluler));
bak('köylünün görünüşü kayıtta korunur (renk 0–47)', koyluler.sonra === koyluler.renkler, koyluler.sonra);

/* ---- 6) Yeni ada: patika, nilüfer, takım renkleri ---- */
const ada = await F(() => {
  const F = __fanus, sonuc = [];
  for (const tohum of [7, 11, 23, 42]) {
    F.yeniDunya(tohum); F.ciz();
    const s = F.say(), k = F.koy();
    sonuc.push({ tohum, yapi: s.yapi, patika: s.patika, nilufer: s.nilufer, kutu: s.kutu, takim: k.yapilar.map(r => r.v % 6).join('') });
  }
  // Patika kalıcıdır: benzetim yürürken çimlenmez
  F.yeniDunya(7); const p0 = F.say().patika; for (let n = 0; n < 400; n++) { F.canlilar(); F.adim(1); } const p1 = F.say().patika;
  return { sonuc, p0, p1, hata: F.ciz() };
});
bak('yeni adalarda köyün patikaları var', ada.sonuc.every(q => q.yapi >= 1) && ada.sonuc.filter(q => q.patika > 5).length >= 3, ada.sonuc.map(q => `${q.tohum}: yapı ${q.yapi} patika ${q.patika} nilüfer ${q.nilufer} kutu ${q.kutu} takım ${q.takim}`).join(' | '));
bak('sığ suda nilüfer yaprakları var', ada.sonuc.filter(q => q.nilufer > 0).length >= 3);
bak('patika zamanla çimlenmez', ada.p0 > 0 && ada.p1 >= ada.p0 - 2, `${ada.p0} → ${ada.p1}`);
bak('WebGL hatası yok', ada.hata === 0, 'hata ' + ada.hata);
bak('konsolda hata yok', hatalar.length === 0, hatalar.slice(0, 4).join(' | '));

console.log(`\n${gecen} geçti, ${kalan} kaldı`);
await b.close();
process.exit(kalan ? 1 : 0);
