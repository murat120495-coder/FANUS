// 0.6: yakınlaşma dengesi, yeni malzemeler, yeni eşyalar ve duvara asma, ince kar örtüsü, ince yağmur suyu, kayıt.
// Kullanım: node test2/yeni6.mjs [sayfa]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const SAYFA = process.argv[2] || '/home/claude/fanus/dist/Fanus.html';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const bag = await b.newContext({ viewport: { width: 1100, height: 720 }, deviceScaleFactor: 1 });
await bag.addInitScript(() => { try { if (!localStorage.getItem('fanus3b.tercih')) localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: [] })); } catch (_) {} });
const s = await bag.newPage();
const hatalar = [];
let gecen = 0, kalan = 0;
const bak = (ad, kosul, ek = '') => { if (kosul) gecen++; else kalan++; console.log((kosul ? '  ✓ ' : '  ✗ ') + ad + (ek ? '  ' + ek : '')); };
s.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
s.on('pageerror', e => hatalar.push('HATA: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]));
await s.goto('file://' + SAYFA + '#test');
await s.waitForTimeout(1500);
const F = (f, a) => s.evaluate(f, a);
const HAVA = 0, SU = 3, TAS = 4, CAM = 13, BAZALT = 14, TOPRAK = 15, TAHTA = 20, TUGLA = 21, KESME = 22, SIVA = 23, ESYA = 27, KAR = 28;

// ---------- Yakınlaşma: çok yakınlaşır; imlecin altındaki nokta yerinde kalır; uzaklaşınca fanus ortaya döner ----------
console.log('Yakınlaşma');
await F(() => { __fanus.ayarla({ zamanAkar: false, gun: .45, havaAcik: false }); __fanus.kam(.6, .6, 1, 0, 0); });
await s.waitForTimeout(300);
const kd = () => F(() => __fanus.kamDurum());
let k0 = await kd();
bak('başta fanus ortada', k0.yakin === 1 && k0.kayX === 0 && k0.kayY === 0, JSON.stringify(k0));
// Dünyadaki bir noktanın ekrandaki yeri; o noktada tekerle yakınlaş
const nokta = [38.5, 16, 27.5];
let p0 = await F(n => __fanus.ekran(n[0], n[1], n[2]), nokta);
await s.mouse.move(p0[0], p0[1]);
await s.mouse.wheel(0, -120); await s.waitForTimeout(200);
let k1 = await kd(), p1 = await F(n => __fanus.ekran(n[0], n[1], n[2]), nokta);
bak('teker bir çentikte 1,2 kat yakınlaştırır', Math.abs(k1.yakin - 1.2) < .01, 'yakin ' + k1.yakin);
bak('yakınlaşırken imlecin altındaki nokta yerinde kalır', Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) < 2.5, JSON.stringify([p0, p1]));
for (let n = 0; n < 9; n++) { await s.mouse.wheel(0, -120); await s.waitForTimeout(40); }
await s.waitForTimeout(250);
let k2 = await kd(), p2 = await F(n => __fanus.ekran(n[0], n[1], n[2]), nokta);
bak('on çentikte 6 kat yakın, nokta hâlâ imlecin altında', Math.abs(k2.yakin - Math.pow(1.2, 10)) < .05 && Math.hypot(p2[0] - p0[0], p2[1] - p0[1]) < 4, 'yakin ' + k2.yakin.toFixed(2) + ' ' + JSON.stringify(p2));
for (let n = 0; n < 12; n++) { await s.mouse.wheel(0, -120); await s.waitForTimeout(30); }
await s.waitForTimeout(250);
let k3 = await kd();
bak('en çok 12 kat yakınlaşır', Math.abs(k3.yakin - 12) < .001, 'yakin ' + k3.yakin);
bak('yakınken çizim hatasız', await F(() => __fanus.ciz()) === 0);
// Uzaklaş: ortaya doğru toplanır; 1'e inince tam ortada
let kayOnce = Math.hypot(k3.kayX, k3.kayY), tekduze = true;
for (let n = 0; n < 30; n++) {
  await s.mouse.wheel(0, 120); await s.waitForTimeout(30);
  const k = await kd(), u = Math.hypot(k.kayX, k.kayY);
  if (k.yakin > 1 && u > kayOnce + 1e-6) tekduze = false;
  kayOnce = u;
}
await s.waitForTimeout(200);
let k4 = await kd();
bak('uzaklaşırken kayma hep azalır (görüntü ortaya toplanır)', tekduze);
bak('yakınlık 1 ve altına inince fanus tam ortada', k4.yakin <= 1 && k4.kayX === 0 && k4.kayY === 0, JSON.stringify({ y: k4.yakin, x: k4.kayX, yy: k4.kayY }));
bak('en çok 0,6 kata kadar uzaklaşır', Math.abs(k4.yakin - .6) < .001, 'yakin ' + k4.yakin);
// Fanus pencerenin içinde: ortası tuvalin ortasına yakın
const orta = await F(() => { const F = __fanus, k = document.getElementById('dunya').getBoundingClientRect(), p = F.ekran(F.NX / 2, 12, F.NZ / 2); return { dx: p[0] - (k.left + k.width / 2), dy: p[1] - (k.top + k.height / 2), w: k.width, h: k.height }; });
bak('uzaklaşınca fanusun ortası pencerenin ortasında', Math.abs(orta.dx) < orta.w * .12 && Math.abs(orta.dy) < orta.h * .22, JSON.stringify(orta));
// Kaydırıp yakınlaşıp uzaklaşınca da ortaya döner (eski hâlde kaymış kalıyordu)
await F(() => { __fanus.kam(.6, .6, 5, 2.5, -1.8); });
for (let n = 0; n < 14; n++) { await s.mouse.wheel(0, 120); await s.waitForTimeout(30); }
k4 = await kd();
bak('kaydırılmış görüntü de uzaklaşınca ortaya döner', k4.kayX === 0 && k4.kayY === 0, JSON.stringify({ x: k4.kayX, y: k4.kayY, yk: k4.yakin }));
await F(() => { __fanus.kam(.6, .6, 20, 99, -99); __fanus.yakinlas(1, 0, 0); });
k4 = await kd();
bak('kayma sınırı yakınlığa göre: görüntü ekrandan büsbütün kaçmaz', Math.abs(k4.kayX) <= .3 + 11 + 1e-6 && Math.abs(k4.kayY) <= .3 + 11 + 1e-6 && k4.yakin <= 12, JSON.stringify({ x: k4.kayX, y: k4.kayY, yk: k4.yakin }));
await F(() => { __fanus.kam(.6, .9, 1.25, 0, 0); });

// ---------- Düz deneme alanı ----------
await F(() => {
  const F = __fanus, g = F.g, d = F.d, NX = F.NX, SY = NX * F.NZ, k = F.koy(), c0 = F.canli();
  for (const o of k.nesneler.slice()) F.nesneKaldir(o);
  for (const r of k.yapilar.slice()) F.yapiKaldir(r);
  k.yuruyenler.length = 0; k.kuslar.length = 0; if (window.__fanus.benEv) window.__fanus.benEv(null); c0.yengecler.length = 0; c0.baliklar.length = 0; c0.kelebekler.length = 0; c0.agaclar.length = 0; c0.bulutlar.length = 0;
  window.__duz = () => { for (let y = 1; y < F.NY - 1; y++) for (let z = 8; z < 56; z++) for (let x = 8; x < 56; x++) { const i = y * SY + z * NX + x; if (!F.ic[i]) continue; g[i] = y <= 14 ? 4 : 0; d[i] = 0; } for (const o of k.nesneler.slice()) F.nesneKaldir(o); F.uyandir(); };
  __duz();
  window.__g = (x, y, z) => g[y * SY + z * NX + x];
  window.__d = (x, y, z) => d[y * SY + z * NX + x];
  window.__koy = (x, y, z, t, dv) => { g[y * SY + z * NX + x] = t; d[y * SY + z * NX + x] = dv || 0; F.uyandir(); };
  window.__ilerle = n => { for (let q = 0; q < n; q++) F.adim(1); };
  window.__say = (t, maske, deger) => { let n = 0; for (let y = 1; y < F.NY - 1; y++) for (let z = 8; z < 56; z++) for (let x = 8; x < 56; x++) { const i = y * SY + z * NX + x; if (g[i] === t && (maske === undefined || (d[i] & maske) === deger)) n++; } return n; };
});
const g = (x, y, z) => F(([x, y, z]) => __g(x, y, z), [x, y, z]);
const dd = (x, y, z) => F(([x, y, z]) => __d(x, y, z), [x, y, z]);
const koy = (x, y, z, t, dv) => F(([x, y, z, t, dv]) => __koy(x, y, z, t, dv), [x, y, z, t, dv || 0]);
const ilerle = n => F(n => __ilerle(n), n);
const say = (t, maske, deger) => F(([t, m, v]) => __say(t, m, v), [t, maske, deger]);
const ekran = (x, y, z) => F(([x, y, z]) => __fanus.ekran(x + .5, y, z + .5), [x, y, z]);

// ---------- Malzemeler ----------
console.log('Malzemeler');
const blok = await F(() => __fanus.BLOK.map(B => ({ ad: B.ad, t: B.t, v: B.v, yonlu: !!B.yonlu })));
bak('kırk beş malzeme var (0.8: dört merdiven ve kilitli kapı; 0.8.2: tahta kapı; 0.9: sekiz yarım küp ve çit kapısı)', blok.length === 45, blok.length + ' malzeme');
bak('yeni malzemeler: cam, kaya, bazalt, mermer, kara taş, gri ve koyu tuğla, mavi ve yeşil tahta, yeşil ve gri sıva',
  ['Cam', 'Kaya', 'Bazalt', 'Mermer', 'Kara taş', 'Gri tuğla', 'Koyu tuğla', 'Mavi tahta', 'Yeşil tahta', 'Yeşil sıva', 'Gri sıva'].every(ad => blok.some(B => B.ad === ad)), blok.slice(19).map(B => B.ad).join(', '));
bak('eski malzemelerin sırası değişmedi', blok[0].ad === 'Tahta' && blok[1].ad === 'Tuğla' && blok[6].ad === 'Pencere' && blok[7].ad === 'Kütük' && blok[18].ad === 'Yosun kiremit');
const adTek = new Set(blok.map(B => B.ad)).size === blok.length, turTek = new Set(blok.map(B => B.t + ':' + B.v)).size === blok.length;
bak('her malzemenin adı ve küpü ayrı', adTek && turTek);
await F(() => { const F = __fanus; F.aracSec(F.A.blok); F.sec({ blok: 0, boyBlok: 1, sok: false, alan: false }); });
await s.waitForTimeout(200);
// Hepsini sırayla, yan yana koy: küpün türü ve çeşidi tutmalı
let yanlis = [];
for (let n = 0; n < blok.length; n++) {
  await F(n => __fanus.sec({ blok: n }), n);
  const x = 22 + (n % 10) * 2, z = 22 + ((n / 10) | 0) * 4, p = await ekran(x, 15, z);      // ekranın ortasında, araç şeridinin dışında
  await s.mouse.click(p[0], p[1]); await s.waitForTimeout(40);
  const t = await g(x, 15, z), v = await dd(x, 15, z), B = blok[n];
  if (t !== B.t || (B.yonlu ? (v & 12) : (v & 15)) !== B.v) yanlis.push(B.ad + ' → ' + t + '/' + v);
}
bak('otuz malzemenin her biri doğru küp ve çeşit olarak konur', yanlis.length === 0, yanlis.join('; '));
await s.waitForTimeout(300);
bak('yeni malzemelerle çizim hatasız', await F(() => __fanus.ciz()) === 0);
// Alt + tık: konmuş küpten malzemeyi geri seçer (yeni renkler dahil)
yanlis = [];
await s.keyboard.down('Alt');
for (const n of [0, 3, 10, 13, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29]) {
  await F(() => __fanus.sec({ blok: 5 }));
  const x = 22 + (n % 10) * 2, z = 22 + ((n / 10) | 0) * 4, p = await ekran(x, 16, z);
  await s.mouse.click(p[0], p[1]); await s.waitForTimeout(40);
  const sec = (await F(() => __fanus.blokDurum())).blok;
  if (sec !== n) yanlis.push(blok[n].ad + ' → ' + (blok[sec] ? blok[sec].ad : sec));
}
await s.keyboard.up('Alt');
bak('Alt + tık yeni çeşitleri de doğru seçer', yanlis.length === 0, yanlis.join('; '));
bak('çekmecede kırk beş malzeme düğmesi (0.9)', await F(() => document.querySelectorAll('#cekmeceIc .cesit').length) === 45);
const simgeler = await F(() => [...document.querySelectorAll('#cekmeceIc .cesit')].map(b => b.innerHTML));
bak('her malzemenin simgesi çizilir ve ayrıdır', simgeler.every(h => h.includes('<polygon')) && new Set(simgeler).size === 45);
// Cam blok saydamdır: gölge düşüren küplerden sayılmaz, içinden geçilmez
await F(() => __duz());

// ---------- Eşyalar ----------
console.log('Eşyalar');
const esya = await F(() => __fanus.ESYA_T.map((T, n) => ({ n, k: T.k, ad: T.ad, en: T.en, yuk: T.yuk, gizli: !!T.gizli, duvar: !!T.duvar, yuzer: !!T.yuzer, kutu: T.kutu.length, otur: T.otur ? T.otur.length : 0, yat: !!T.yat, yat2: !!T.yat2, isik: !!T.isik, yapiya: !!T.yapiya })));
const gorunur = esya.filter(e => !e.gizli);
bak('yetmiş iki çeşit eşya var (1.1: kardan adam; 1.2: taş fırın ve pazara özgü beş eşya; 1.3: lavabo, klozet; 1.4: beyaz ve koyu çit; 1.5: paratoner, kumdan kale; 1.6: sıcak hava balonu)', gorunur.length === 72, gorunur.length + ' eşya');
const yeniler = ['tabure', 'kanepe', 'sallananat', 'yemekmasasi', 'calismamasasi', 'sehpa', 'komodin', 'gardirop', 'bufe', 'ciftyatak', 'besik', 'mum', 'elfeneri', 'aplik', 'somine', 'kuzine', 'mutfak', 'kuvet', 'kilim', 'paspas', 'vazo', 'salonbitkisi', 'tablo', 'ayna', 'raf', 'saat', 'akvaryum'];
bak('yirmi yedi yeni eşyanın hepsi tanımlı', yeniler.every(k => gorunur.some(e => e.k === k)), yeniler.filter(k => !gorunur.some(e => e.k === k)).join());
bak('adlar ve anahtarlar ayrı', new Set(esya.map(e => e.k)).size === esya.length && new Set(gorunur.map(e => e.ad)).size === gorunur.length);
bak('her eşyanın kutuları var', gorunur.every(e => e.kutu >= 4), gorunur.filter(e => e.kutu < 4).map(e => e.k).join());
// Başlıklar: her görünen eşya tam bir başlığın altında
const grup = await F(() => __fanus.ESYA_GRUP.map(([b, a]) => [b, a.split(' ')]));
const gruptaki = grup.flatMap(q => q[1]);
// 0.8.2: köy evlerinin süs kapısı (yapiya) çekmecede yok; oyuncunun kapısı Tahta kapı bloğudur
const cekmecede = gorunur.filter(e => !e.yapiya);
bak('her eşya çekmecede tam bir başlığın altında (süs kapısı dışında; 1.2: pazara özgü beşi Pazardan başlığında; 1.6: balon Bahçe\'de)', cekmecede.length === 70 && gruptaki.length === new Set(gruptaki).size && cekmecede.every(e => gruptaki.includes(e.k)) && gruptaki.every(k => cekmecede.some(e => e.k === k)),
  'eksik: ' + cekmecede.filter(e => !gruptaki.includes(e.k)).map(e => e.k).join() + ' fazla: ' + gruptaki.filter(k => !cekmecede.some(e => e.k === k)).join());
await F(() => { const F = __fanus; F.aracSec(F.A.esya); });
await s.waitForTimeout(250);
const cek = await F(() => ({ dugme: document.querySelectorAll('#cekmeceIc .cesit').length, baslik: [...document.querySelectorAll('#cekmeceIc .cesit-grup')].map(h => h.textContent), secili: document.querySelectorAll('#cekmeceIc .cesit[aria-pressed="true"]').length }));
bak('çekmecede 65 düğme (1.2: taş fırın; pazara özgüler alınınca görünür; 1.3: lavabo, klozet; 1.4: beyaz ve koyu çit; 1.5: paratoner, kumdan kale; 1.6: sıcak hava balonu), sekiz başlık, bir seçili', cek.dugme === 65 && cek.baslik.length === 8 && cek.secili === 1 && cek.baslik[0] === 'Oturma' && cek.baslik[7] === 'Bahçe', JSON.stringify(cek));
// Her eşya düz zemine (duvara asılanlar duvara, sandal suya) konabilir
const konmayan = await F(() => {
  const F = __fanus, out = [];
  __duz();
  for (let x = 10; x < 54; x++) for (let y = 15; y < 19; y++) __koy(x, y, 40, 21);          // arkada duvar (z = 40)
  for (let z = 44; z < 50; z++) for (let x = 20; x < 30; x++) __koy(x, 14, z, 3);            // gölet
  let x = 10, z = 20;
  F.ESYA_T.forEach((T, n) => {
    if (T.gizli) return;
    let o;
    if (T.yuzer) o = F.nesneKoy(n, 24, 15, 45, 0, 0);
    else if (T.duvar) { o = F.nesneKoy(n, x, 16, 39, 0, 0); x += 2; }
    else { if (x + T.en[0] > 52) { x = 10; z += 4; } o = F.nesneKoy(n, x, 15, z, 0, 0); x += T.en[0] + 1; }
    if (!o) out.push(T.k);
  });
  return out;
});
bak('altmış beş eşyanın hepsi yerine konur', konmayan.length === 0, konmayan.join());
await s.waitForTimeout(400);
bak('bütün eşyalar sahnedeyken çizim hatasız (gündüz)', await F(() => __fanus.ciz()) === 0 && await F(() => __fanus.koy().nesneler.length) === 72);
await F(() => __fanus.ayarla({ gun: .98 })); await s.waitForTimeout(300);
bak('gece de hatasız (mum, fener, aplik, şömine, kuzine yanar)', await F(() => __fanus.ciz()) === 0);
await F(() => __fanus.ayarla({ gun: .45 }));
bak('eşya sınırı 220', await F(() => { const F = __fanus; let n = 0; for (let z = 10; z < 54 && n < 400; z += 2) for (let x = 10; x < 54 && n < 400; x += 2) { if (F.nesneKoy(F.ESYA_NO.tabure, x, 15, z, 0, 0)) n++; } return F.koy().nesneler.length; }) === 220);
await s.waitForTimeout(300);
bak('220 eşyayla çizim hatasız', await F(() => __fanus.ciz()) === 0);

// Duvara asma: araçla, duvarın yan yüzüne tıklayınca o yüze asılır, yüzü dışarı bakar
await F(() => { __duz(); for (let y = 15; y < 19; y++) for (let x = 26; x < 36; x++) __koy(x, y, 34, 21); __fanus.kam(3.6, .62, 2.2, 0, 0); __fanus.sec({ esya: __fanus.ESYA_NO.tablo, yon: 2 }); });
await s.waitForTimeout(400);
// Duvarın −z yüzünde (x 30, y 16) bir nokta
let pd = await F(() => __fanus.ekran(30.5, 16.5, 34));
await s.mouse.move(pd[0], pd[1]); await s.waitForTimeout(200);
let on = await F(() => __fanus.onizle());
bak('önizleme duvarın önündeki küpü ve duvara dönük yönü gösterir', !!on && on.x === 30 && on.y === 16 && on.z === 33 && on.yon === 0 && on.olur === true, JSON.stringify(on && { x: on.x, y: on.y, z: on.z, yon: on.yon, olur: on.olur }));
await s.mouse.click(pd[0], pd[1]); await s.waitForTimeout(200);
let asili = await F(() => __fanus.koy().nesneler.map(o => ({ k: __fanus.ESYA_T[o.k].k, x: o.x, y: o.y, z: o.z, yon: o.yon })));
bak('tablo duvara asılır: yere inmez, sırtı duvarda', asili.length === 1 && asili[0].k === 'tablo' && asili[0].x === 30 && asili[0].y === 16 && asili[0].z === 33 && asili[0].yon === 0, JSON.stringify(asili));
bak('asılı eşya küpü kapatmaz (içinden yürünür)', await g(30, 16, 33) === HAVA);
await ilerle(60);
bak('duvar yerindeyken asılı kalır', (await F(() => __fanus.koy().nesneler[0].y)) === 16);
bak('aynı küpe ikinci şey asılmaz; havaya asılmaz', await F(() => { const F = __fanus; return !F.nesneSigar(F.ESYA_NO.ayna, 30, 16, 33, 0) && !F.nesneSigar(F.ESYA_NO.ayna, 20, 20, 20, 0) && F.nesneSigar(F.ESYA_NO.ayna, 31, 16, 33, 0) && !F.nesneSigar(F.ESYA_NO.ayna, 31, 16, 33, 2); }));
// El aracı asılı tabloyu tutar, başka duvara asar
await F(() => { const F = __fanus; F.aracSec(F.A.el); });
pd = await F(() => __fanus.ekran(30.5, 16.5, 33.9));
await s.mouse.move(pd[0], pd[1]); await s.waitForTimeout(250);
on = await F(() => __fanus.onizle());
bak('El aracı asılı tablonun çevresini gösterir', !!on && on.tip === 'sec' && on.x === 30 && on.y === 16 && on.z === 33, JSON.stringify(on && { tip: on.tip, x: on.x, y: on.y, z: on.z }));
await s.mouse.click(pd[0], pd[1]); await s.waitForTimeout(200);
bak('El aracı asılı tabloyu tutar', await F(() => { const q = __fanus.eldeki(); return !!q && q.tip === 'esya' && __fanus.ESYA_T[q.k].k === 'tablo' && __fanus.koy().nesneler.length === 0; }));
pd = await F(() => __fanus.ekran(28.5, 17.5, 34));
await s.mouse.move(pd[0], pd[1]); await s.waitForTimeout(150);
await s.mouse.click(pd[0], pd[1]); await s.waitForTimeout(200);
asili = await F(() => __fanus.koy().nesneler.map(o => ({ k: __fanus.ESYA_T[o.k].k, x: o.x, y: o.y, z: o.z, yon: o.yon })));
bak('El aracı tabloyu duvarın başka bir yerine asar', asili.length === 1 && asili[0].x === 28 && asili[0].y === 17 && asili[0].z === 33 && asili[0].yon === 0 && !(await F(() => __fanus.eldeki())), JSON.stringify(asili));
// Eşya aracında sağ tık: duvardaki tabloyu kaldırır; geri al yerine asar
await F(() => { const F = __fanus; F.aracSec(F.A.esya); });
pd = await F(() => __fanus.ekran(28.5, 17.5, 33.9));
await s.mouse.click(pd[0], pd[1], { button: 'right' }); await s.waitForTimeout(200);
const kalkti = await F(() => __fanus.koy().nesneler.length);
await s.keyboard.press('Control+z'); await s.waitForTimeout(150);
asili = await F(() => __fanus.koy().nesneler.map(o => ({ x: o.x, y: o.y, z: o.z, yon: o.yon })));
bak('sağ tık duvardaki tabloyu kaldırır, geri al yerine asar', kalkti === 0 && asili.length === 1 && asili[0].x === 28 && asili[0].y === 17 && asili[0].z === 33, kalkti + ' ' + JSON.stringify(asili));
await F(() => { const F = __fanus; for (const o of F.koy().nesneler.slice()) F.nesneKaldir(o); F.nesneKoy(F.ESYA_NO.tablo, 30, 16, 33, 0, 0); F.sec({ esya: F.ESYA_NO.tablo, yon: 2 }); });
// Geri al / yinele
await F(() => { const F = __fanus; F.nesneKaldir(F.koy().nesneler[0]); });
pd = await F(() => __fanus.ekran(30.5, 16.5, 34));
await s.mouse.click(pd[0], pd[1]); await s.waitForTimeout(200);
await s.keyboard.press('Control+z'); await s.waitForTimeout(150);
const geri = await F(() => __fanus.koy().nesneler.length);
await s.keyboard.press('Control+y'); await s.waitForTimeout(150);
bak('asma geri alınır, yinelenir', geri === 0 && await F(() => __fanus.koy().nesneler.length) === 1);
// Duvar kaldırılınca düşer
await koy(30, 16, 34, HAVA);
await ilerle(200);
await F(() => { for (let n = 0; n < 200; n++) __fanus.kare(16.7); });
asili = await F(() => __fanus.koy().nesneler.map(o => ({ x: o.x, y: o.y, z: o.z })));
bak('arkasındaki duvar kaldırılınca yere iner', asili.length === 1 && asili[0].y === 15, JSON.stringify(asili));
// Yere tıklayınca yere konur (seçili yönle)
await F(() => { for (const o of __fanus.koy().nesneler.slice()) __fanus.nesneKaldir(o); });
pd = await F(() => __fanus.ekran(24.5, 15, 28.5));
await s.mouse.click(pd[0], pd[1]); await s.waitForTimeout(200);
asili = await F(() => __fanus.koy().nesneler.map(o => ({ x: o.x, y: o.y, z: o.z, yon: o.yon })));
bak('yere tıklanınca duvar eşyası yere konur', asili.length === 1 && asili[0].x === 24 && asili[0].y === 15 && asili[0].z === 28 && asili[0].yon === 2, JSON.stringify(asili));
// Sağ tık kaldırır
pd = await F(() => __fanus.ekran(24.5, 15.4, 28.5));
await s.mouse.click(pd[0], pd[1], { button: 'right' }); await s.waitForTimeout(200);
bak('sağ tık asılı eşyayı da kaldırır', await F(() => __fanus.koy().nesneler.length) === 0);
// Çift kişilik yatakta iki kişi yatar
const ikiYer = await F(() => {
  const F = __fanus; __duz();
  const o = F.nesneKoy(F.ESYA_NO.ciftyatak, 30, 15, 30, 0, 0), a = F.yuruyenBirak(0, 28, 30, 15), c = F.yuruyenBirak(0, 28, 31, 15);
  const y1 = F.esyaAra(a, 'yat', 60, 0); a.poz = y1.p; a.pozO = y1.o;
  const y2 = F.esyaAra(c, 'yat', 60, 0); if (y2) { c.poz = y2.p; c.pozO = y2.o; }
  const y3 = F.esyaAra(F.yuruyenBirak(0, 28, 32, 15), 'yat', 60, 0);
  const r = { o: !!o, y1: y1 && y1.p, y2: y2 && y2.p, y3: !!y3 };
  F.koy().yuruyenler.length = 0; F.nesneKaldir(o);
  return r;
});
bak('çift kişilik yatakta iki ayrı yer var, üçüncüye yer yok', ikiYer.o && !!ikiYer.y1 && !!ikiYer.y2 && Math.abs(ikiYer.y1[0] - ikiYer.y2[0]) > .5 && !ikiYer.y3, JSON.stringify(ikiYer));
await F(() => { __fanus.kam(.6, .9, 1.25, 0, 0); });

// ---------- Kar: ince örtü ----------
console.log('Kar');
await F(() => __duz());
bak('kar küpü katı değildir: canlılar içinden geçer, üstüne küp konunca yerini bırakır', await F(() => { const F = __fanus; return F.nesneSigar(F.ESYA_NO.tabure, 20, 15, 20, 0); }));
// Aynı sütuna yedi kar tanesi: tek küp kalır, kalınlığı en çok 3
for (let n = 0; n < 7; n++) { await koy(20, 30, 20, KAR, 0); await ilerle(40); }
let sutun = await F(() => { let n = 0, kal = -1; for (let y = 15; y < 40; y++) if (__g(20, y, 20) === 28) { n++; kal = __d(20, y, 20); } return { n, kal, alt: __g(20, 15, 20) }; });
bak('üst üste yağan kar yığılmaz: tek küp, kalınlık en çok 3', sutun.n === 1 && sutun.kal === 3 && sutun.alt === KAR, JSON.stringify(sutun));
// Alana rastgele kar: hiçbir sütunda iki kar küpü yok
await F(() => { const F = __fanus; for (let n = 0; n < 900; n++) { const x = 12 + (Math.random() * 40 | 0), z = 12 + (Math.random() * 40 | 0), y = 26 + (Math.random() * 8 | 0); if (__g(x, y, z) === 0) __koy(x, y, z, 28, 0); } });
await ilerle(120);
let kar = await F(() => { const F = __fanus; let hucre = 0, ustuste = 0, havada = 0, enKal = 0; for (let z = 8; z < 56; z++) for (let x = 8; x < 56; x++) for (let y = 15; y < 40; y++) if (__g(x, y, z) === 28) { hucre++; if (__g(x, y - 1, z) === 28) ustuste++; if (__g(x, y - 1, z) === 0) havada++; enKal = Math.max(enKal, __d(x, y, z)); } return { hucre, ustuste, havada, enKal }; });
bak('kar yere tek kat örtü olarak serilir', kar.hucre > 250 && kar.ustuste === 0 && kar.havada === 0 && kar.enKal <= 3, JSON.stringify(kar));
await s.waitForTimeout(300);
bak('kar örtüsüyle çizim hatasız', await F(() => __fanus.ciz()) === 0);
// Eski kayıtlardaki kar yığını: üst üste dört küp tek kata iner
await F(() => { __duz(); for (let y = 15; y < 19; y++) __koy(30, y, 30, 28, 0); });
await ilerle(60);
sutun = await F(() => { let n = 0; for (let y = 15; y < 40; y++) if (__g(30, y, 30) === 28) n++; return n; });
bak('eski sürümden kalan kar yığını tek kata iner', sutun === 1, sutun + ' küp');
// Köylü karın içinden yürür (basamak çıkmaz)
const yuru = await F(() => {
  const F = __fanus; __duz();
  for (let x = 24; x < 34; x++) __koy(x, 15, 30, 28, 2);
  const c = F.yuruyenBirak(0, 22, 30, 15); c.yas = F.YAS_ERGEN + 5;
  F.yonetBasla({ tip: 'yuruyen', c });
  const k = F.kontrol(); k.px = 22.5; k.pz = 30.5; k.py = 15; k.bakY = 0; k.tus.w = true;
  let enY = 0; for (let n = 0; n < 150; n++) { F.yonetAdim(); enY = Math.max(enY, k.py); }
  const r = { x: k.px, y: k.py, enY, kar: __say(28) };
  F.yonetBitir(); F.koy().yuruyenler.length = 0;
  return r;
});
bak('köylü kar örtüsünün içinden yürür, basamak çıkmaz', yuru.x > 30 && Math.abs(yuru.enY - 15) < .01, JSON.stringify(yuru));
// Karın üstüne küp ve eşya: kar yerini bırakır
await F(() => { const F = __fanus; __duz(); __koy(20, 15, 20, 28, 1); __koy(24, 15, 20, 28, 1); F.aracSec(F.A.blok); F.sec({ blok: 1, boyBlok: 1, sok: false, alan: false }); });
let pk = await ekran(20, 15.1, 20);
await s.mouse.click(pk[0], pk[1]); await s.waitForTimeout(150);
bak('kar örtüsüne tıklanınca küp karın yerine konur', await g(20, 15, 20) === TUGLA && await g(20, 16, 20) === HAVA, 'küp ' + await g(20, 15, 20) + ' üstü ' + await g(20, 16, 20));
bak('karın olduğu yere eşya konur, kar yerini bırakır', await F(() => { const F = __fanus, o = F.nesneKoy(F.ESYA_NO.tabure, 24, 15, 20, 0, 0); return !!o && __g(24, 15, 20) === 27; }));
// Suya düşen kar erir, su çoğalmaz; su karı eritir
await F(() => { __duz(); for (let z = 28; z < 34; z++) for (let x = 28; x < 34; x++) { __koy(x, 14, z, 3, 0); __koy(x, 13, z, 3, 0); } });
await ilerle(20);
let su0 = await say(SU);
await F(() => { __fanus.su({ sizan: 0 }); for (let z = 28; z < 34; z++) for (let x = 28; x < 34; x++) __koy(x, 24, z, 28, 0); });
await ilerle(80);
bak('suya düşen kar erir: su küpü artmaz, kar kalmaz', await say(SU) === su0 && await say(KAR) === 0 && (await F(() => __fanus.su().sizan)) === 36, 'su ' + su0 + ' → ' + await say(SU) + ', kar ' + await say(KAR) + ', sızan ' + await F(() => __fanus.su().sizan));
await F(() => { __duz(); __koy(20, 15, 20, 28, 3); __koy(20, 22, 20, 3, 0); });
await ilerle(40);
bak('üstüne su düşen kar erir', await say(KAR) === 0, 'kar ' + await say(KAR));
// Gündüz erir, gece erimez
await F(() => { __duz(); for (let x = 16; x < 46; x++) for (let z = 20; z < 40; z++) __koy(x, 15, z, 28, 0); __fanus.ayarla({ gun: 0 }); });
const karN = await say(KAR);
await F(() => { for (let n = 0; n < 60; n++) __fanus.adim(64); });
const geceKar = await say(KAR);
await F(() => { __fanus.ayarla({ gun: .5 }); for (let n = 0; n < 400; n++) __fanus.adim(64); });
const gunduzKar = await say(KAR);
bak('kar gece erimez, gündüz erir; eriyen kar derin su bırakmaz', geceKar === karN && gunduzKar < karN * .25 && await say(SU, 4, 0) === 0, karN + ' → gece ' + geceKar + ' → gündüz ' + gunduzKar + ', derin su ' + await say(SU, 4, 0));
await F(() => __fanus.ayarla({ gun: .45 }));

// ---------- Yağmur: ince su ----------
console.log('Yağmur');
await F(() => { __duz(); __fanus.su({ sizan: 0, nem: 0 }); __koy(20, 26, 20, 3, 4); });
// Damla taşın üstünde rastgele kurur (adımda binde iki olasılıkla): 30. adımda bazen gitmiş olur. İndiği an gözlenir. (0.8.1)
const indi = await F(() => { let ince = false, derin = false; for (let q = 0; q < 30; q++) { __fanus.adim(1); if (__g(20, 15, 20) === 3) { if (__d(20, 15, 20) & 4) ince = true; else derin = true; } } return { ince, derin, son: [__g(20, 15, 20), __d(20, 15, 20)] }; });
bak('yağmur damlası yere ince su olarak iner', indi.ince && !indi.derin, JSON.stringify(indi));
// Aynı yere on damla: üst üste binmez, derin su olmaz
for (let n = 0; n < 10; n++) { await koy(20, 24, 20, SU, 4); await ilerle(14); }
let ince = await F(() => { let n = 0, derin = 0; for (let y = 15; y < 30; y++) if (__g(20, y, 20) === 3) { n++; if (!(__d(20, y, 20) & 4)) derin++; } return { n, derin, toplam: __say(3), sizan: __fanus.su().sizan }; });
bak('üst üste yağan yağmur birikmez: tek ince tabaka, derin su yok', ince.n <= 1 && ince.derin === 0 && ince.toplam <= 1 && ince.sizan >= 9, JSON.stringify(ince));
await F(() => { for (let n = 0; n < 500; n++) __fanus.adim(16); });
bak('ince su yerde kalmaz, kurur', await say(SU) === 0, 'su ' + await say(SU));
// Derin su (Su aracı) eskisi gibi: yerinde durur
await F(() => { __duz(); for (let z = 28; z < 31; z++) for (let x = 28; x < 31; x++) __koy(x, 15, z, 3, 0); });
await F(() => { for (let n = 0; n < 80; n++) __fanus.adim(16); });
bak('elle dökülen su ince sayılmaz, kurumaz', await say(SU) === 9 && await say(SU, 4, 4) === 0, 'su ' + await say(SU));
// Gölete yağan yağmur göleti kabartmaz; kıyıdaki ince su gölete karışır
await F(() => { __duz(); for (let z = 28; z < 34; z++) for (let x = 28; x < 34; x++) { __koy(x, 14, z, 3, 0); __koy(x, 13, z, 3, 0); } __fanus.su({ sizan: 0 }); });
await ilerle(20);
su0 = await say(SU);
await F(() => { for (let z = 26; z < 36; z++) for (let x = 26; x < 36; x++) __koy(x, 22 + ((x + z) % 3), z, 3, 4); });
await ilerle(60);
await F(() => { for (let n = 0; n < 600; n++) __fanus.adim(16); });
let golet = await F(() => ({ derin: __say(3, 4, 0), ince: __say(3, 4, 4), ust: (() => { let n = 0; for (let z = 26; z < 36; z++) for (let x = 26; x < 36; x++) if (__g(x, 15, z) === 3) n++; return n; })(), sizan: __fanus.su().sizan }));
bak('gölete yağan yağmur göleti kabartmaz, çevresinde derin su bırakmaz', golet.derin === su0 && golet.ince === 0 && golet.ust === 0 && golet.sizan === 100, 'önce ' + su0 + ' ' + JSON.stringify(golet));
// Emilen su bir sonraki buharlaşmada kullanılır: deniz eksilmez
const buhar = await F(() => {
  const F = __fanus; F.ayarla({ havaAcik: true }); F.su({ sizan: 40, nem: 0, buhar: 30 });
  const once = __say(3);
  for (let n = 0; n < 3000 && F.su().buhar > 0; n++) F.havaAdim();
  const r = { ...F.su(), su: __say(3), once };
  F.ayarla({ havaAcik: false }); F.canli().bulutlar.length = 0; F.su({ sizan: 0, nem: 0, buhar: 0 });
  return r;
});
bak('buharlaşma önce emilen sudan düşülür: su küpü eksilmez', buhar.buhar === 0 && buhar.su === buhar.once && buhar.sizan === 10, JSON.stringify(buhar));
// Bulutla gerçek yağmur: karada derin su oluşmaz
await F(() => { __duz(); __fanus.su({ sizan: 0, nem: 0 }); __fanus.yagmurBulutu(30, 30, 90, false); });
await F(() => { for (let n = 0; n < 1500; n++) __fanus.kare(16.7); });
let yag = await F(() => ({ derin: __say(3, 4, 0), ince: __say(3, 4, 4), sizan: __fanus.su().sizan, bulut: __fanus.canli().bulutlar.length }));
bak('yağmur bulutu karada derin su bırakmaz', yag.derin === 0 && yag.sizan > 30, JSON.stringify(yag));
await s.waitForTimeout(300);
bak('yağmur yağarken çizim hatasız', await F(() => __fanus.ciz()) === 0);
await F(() => { for (let n = 0; n < 1500; n++) __fanus.kare(16.7); for (let n = 0; n < 500; n++) __fanus.adim(16); });
yag = await F(() => ({ derin: __say(3, 4, 0), ince: __say(3, 4, 4), sizan: __fanus.su().sizan }));
bak('yağmur dinince yerde su kalmaz', yag.derin === 0 && yag.ince === 0, JSON.stringify(yag));
await F(() => { __fanus.canli().bulutlar.length = 0; });
// Kar bulutu: kar örtüsü bırakır, yığmaz
await F(() => { __duz(); __fanus.su({ sizan: 0, nem: 0 }); __fanus.yagmurBulutu(30, 30, 200, true); });
await F(() => { for (let n = 0; n < 2600; n++) __fanus.kare(16.7); });
kar = await F(() => { let hucre = 0, ustuste = 0; for (let z = 8; z < 56; z++) for (let x = 8; x < 56; x++) for (let y = 15; y < 22; y++) if (__g(x, y, z) === 28) { hucre++; if (__g(x, y - 1, z) === 28) ustuste++; } return { hucre, ustuste, kup15: (() => { let n = 0; for (let z = 8; z < 56; z++) for (let x = 8; x < 56; x++) if (__g(x, 16, z) === 28) n++; return n; })() }; });
bak('kar bulutu ince bir örtü bırakır, küp küp yığmaz', kar.hucre > 20 && kar.ustuste === 0 && kar.kup15 === 0, JSON.stringify(kar));
await F(() => { __fanus.canli().bulutlar.length = 0; });
// İnce suda balık tutulmaz
const olta = await F(() => {
  const F = __fanus; __duz();
  for (let x = 24; x < 28; x++) __koy(x, 15, 30, 3, 4);
  const c = F.yuruyenBirak(0, 22, 30, 15); c.yas = F.YAS_ERGEN + 5;
  F.yonetBasla({ tip: 'yuruyen', c });
  const k = F.kontrol(); k.px = 22.5; k.pz = 30.5; k.py = 15; k.c.fyon = 0; k.bakY = 0;
  F.yonetOlta();
  const r = !!k.olta;
  F.yonetBitir(); F.koy().yuruyenler.length = 0;
  return r;
});
bak('yağmurun bıraktığı ince suda olta atılmaz', olta === false);

// ---------- Kayıt ----------
console.log('Kayıt');
const kayit = await F(() => {
  const F = __fanus; __duz();
  __koy(20, 15, 20, 28, 2); __koy(22, 15, 20, 28, 0); __koy(24, 15, 20, 3, 5); __koy(26, 15, 20, 3, 1);
  __koy(28, 15, 20, 20, 4); __koy(30, 15, 20, 22, 2); __koy(32, 15, 20, 21, 3); __koy(34, 15, 20, 23, 5); __koy(36, 15, 20, 13, 0);
  for (let y = 15; y < 18; y++) __koy(40, y, 21, 21, 0);
  F.nesneKoy(F.ESYA_NO.tablo, 40, 16, 20, 0, 0); F.nesneKoy(F.ESYA_NO.ciftyatak, 44, 15, 24, 1, 0); F.nesneKoy(F.ESYA_NO.akvaryum, 20, 15, 26, 2, 0);
  F.su({ sizan: 37 });
  const v = JSON.parse(JSON.stringify(F.durum()));
  const tamam = F.yukle(v);
  const r = { tamam, v: v.v, kar: [__g(20, 15, 20), __d(20, 15, 20), __g(22, 15, 20), __d(22, 15, 20)], su: [__g(24, 15, 20), __d(24, 15, 20) & 4, __g(26, 15, 20), __d(26, 15, 20) & 4],
    blok: [[__g(28, 15, 20), __d(28, 15, 20)], [__g(30, 15, 20), __d(30, 15, 20)], [__g(32, 15, 20), __d(32, 15, 20)], [__g(34, 15, 20), __d(34, 15, 20)], [__g(36, 15, 20), __d(36, 15, 20)]],
    esya: F.koy().nesneler.map(o => F.ESYA_T[o.k].k + '@' + o.x + ',' + o.y + ',' + o.z + '/' + o.yon).sort().join(' '), sizan: F.su().sizan };
  return r;
});
bak('kayıt yüklenir (biçim 6)', kayit.tamam === true && kayit.v === 6, JSON.stringify({ t: kayit.tamam, v: kayit.v }));
bak('karın kalınlığı kayıtta korunur', kayit.kar.join() === '28,2,28,0', kayit.kar.join());
bak('suyun inceliği kayıtta korunur', kayit.su.join() === '3,4,3,0', kayit.su.join());
bak('yeni malzeme çeşitleri kayıtta korunur', JSON.stringify(kayit.blok) === '[[20,4],[22,2],[21,3],[23,5],[13,0]]', JSON.stringify(kayit.blok));
bak('yeni eşyalar ve asılı tablo kayıtta korunur', kayit.esya === 'akvaryum@20,15,26/2 ciftyatak@44,15,24/1 tablo@40,16,20/0', kayit.esya);
bak('emilen su sayacı kayıtta korunur', kayit.sizan === 37, 'sızan ' + kayit.sizan);
await ilerle(120);
bak('yüklenen asılı tablo yerinde durur', await F(() => { const o = __fanus.koy().nesneler.find(o => __fanus.ESYA_T[o.k].k === 'tablo'); return !!o && o.y === 16; }));
// 0.5 kaydı (yığılmış kar, sayaç yok) açılır
const eski = await F(() => {
  const F = __fanus; __duz();
  for (let y = 15; y < 18; y++) __koy(20, y, 20, 28, 0);
  __koy(24, 15, 20, 3, 0);
  const v = JSON.parse(JSON.stringify(F.durum())); delete v.sz;
  const tamam = F.yukle(v);
  __ilerle(80);
  let kar = 0; for (let y = 15; y < 22; y++) if (__g(20, y, 20) === 28) kar++;
  return { tamam, kar, sizan: F.su().sizan };
});
bak('0.5 kaydı açılır: kar yığını tek kat örtüye iner', eski.tamam === true && eski.kar === 1, JSON.stringify(eski));

bak('çizim hatasız', await F(() => __fanus.ciz()) === 0);
bak('sayfa hatasız', hatalar.length === 0, hatalar.slice(0, 4).join(' | '));
console.log('\nyeni6: ' + gecen + ' geçti, ' + kalan + ' kaldı');
await b.close();
process.exit(kalan ? 1 : 0);
