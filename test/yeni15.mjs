// 1.5: fırtına ve yıldırım, paratoner; ördek, tavşan, kurbağa; yaz ve plaj (yüzme, güneşlenme, kumdan kale); mağara ve maden (gün ışığı hacmi, kazma, fener);
// arayüz (sürüm, yenilikler, yardım, keşifler, araçlar, çanta); kayıt (ördek, tavşan, cevher, ambar; eski dünyaya mağara).
// Kullanım: node test2/yeni15.mjs [sayfa]      BOLUM=arayuz,firtina,hayvan,plaj,magara,kayit ile yalnızca bazı bölümler
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const SAYFA = process.argv[2] || '/home/claude/fanus/dist/Fanus.html';
const ESKI = process.env.ESKI || new URL('./eski/Fanus-1.4.1.html', import.meta.url).pathname;
const BOLUM = process.env.BOLUM || '';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const bag = await b.newContext({ viewport: { width: 1100, height: 720 }, deviceScaleFactor: 1 });
await bag.addInitScript(() => { try { if (!localStorage.getItem('fanus3b.tercih')) localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: Array.from({ length: 63 }, (_, n) => n), gordu: 1, surum: '1.5.0' })); } catch (_) {} });
const s = await bag.newPage();
const hatalar = [];
let gecen = 0, kalan = 0, r;
const bak = (ad, kosul, ek = '') => { if (kosul) gecen++; else kalan++; console.log((kosul ? '  ✓ ' : '  ✗ ') + ad + (ek ? '  ' + ek : '')); };
s.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
s.on('pageerror', e => hatalar.push('HATA: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]));
const F = (f, a) => s.evaluate(f, a);
const bolum = ad => !BOLUM || BOLUM.split(',').includes(ad);

// Düz deneme alanı (x, z: 8–55): taban taş, en üst kat (y = 14) kum. Köylü, hayvan, yapı, eşya yok.
let acildi = false;
async function kur() {
  if (acildi) await s.reload(); else await s.goto('file://' + SAYFA + '#test');
  acildi = true;
  await s.waitForFunction(() => window.__fanus && window.__fanus.say().yuz > 0, null, { timeout: 60000 });
  await s.waitForTimeout(500);
  await F(() => {
    const F = __fanus, g = F.g, d = F.d, NX = F.NX, SY = NX * F.NZ, k = F.koy(), c0 = F.canli();
    if (F.kontrol()) F.yonetBitir();
    for (const o of k.nesneler.slice()) F.nesneKaldir(o);
    for (const r of k.yapilar.slice()) F.yapiKaldir(r);
    k.yuruyenler.length = 0; k.kuslar.length = 0; c0.yengecler.length = 0; c0.baliklar.length = 0; c0.kelebekler.length = 0; c0.agaclar.length = 0; c0.bulutlar.length = 0;
    F.ordekler().length = 0; F.kurbagalar().length = 0;
    for (let y = 1; y < F.NY - 1; y++) for (let z = 8; z < 56; z++) for (let x = 8; x < 56; x++) {
      const i = y * SY + z * NX + x; if (!F.ic[i]) continue;
      g[i] = y > 14 ? 0 : y < 14 ? 4 : 2; d[i] = 0;
    }
    F.benEv(null); F.gecmisSil && F.gecmisSil();
    F.ayarla({ zamanAkar: false, gun: .45, havaAcik: false });
    window.__i = (x, y, z) => y * SY + z * NX + x;
    // Olay bitleri oyunun keşif döngüsünde sıfırlanır: her karede biriktir (kare çağrısının ardından)
    window.__olay2 = 0;
    const kare0 = F.kare;
    F.kare = (...a) => { const r = kare0(...a); window.__olay2 |= F.olayBit()[1]; return r; };
    // Gölet: (gx, gz) çevresinde, yüzü y = 14'te, üç küp derin; kıyısı taş (kum içine kaymasın)
    window.__golet = (gx, gz, rx, rz) => {
      for (let z = gz - rz - 1; z <= gz + rz + 1; z++) for (let x = gx - rx - 1; x <= gx + rx + 1; x++) {
        const u = ((x - gx) / rx) ** 2 + ((z - gz) / rz) ** 2, u2 = ((x - gx) / (rx + 1)) ** 2 + ((z - gz) / (rz + 1)) ** 2;
        if (u <= 1) for (let y = 12; y <= 14; y++) { g[__i(x, y, z)] = 3; d[__i(x, y, z)] = 0; }
        else if (u2 <= 1.15) g[__i(x, 14, z)] = 4;
      }
    };
    F.uyandir();
  });
  await s.waitForTimeout(200);
}

/* ================= Arayüz ================= */
if (bolum('arayuz')) {
  console.log('\n— Arayüz —');
  const ac = async surum => {
    const bg = await b.newContext({ viewport: { width: 1100, height: 720 } });
    await bg.addInitScript(sv => { try { localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: Array.from({ length: 52 }, (_, n) => n), gordu: 1, surum: sv })); } catch (_) {} }, surum);
    const sg = await bg.newPage();
    await sg.goto('file://' + SAYFA);
    let yazi = '';
    for (let q = 0; q < 160 && !/Fırtına çıkar/.test(yazi); q++) { await sg.waitForTimeout(250); yazi = await sg.evaluate(() => { const e = document.getElementById('bildiri'); return e ? e.textContent : ''; }).catch(() => ''); }
    const surumYazi = await sg.evaluate(() => document.getElementById('surum').textContent).catch(() => '');
    const yardim = await sg.evaluate(() => ['Fırtına (1.5)', 'Yaz ve plaj (1.5)', 'Mağara ve maden (1.5)', 'Ördek, tavşan, kurbağa (1.5)'].every(t => document.body.innerHTML.includes(t))).catch(() => false);
    await bg.close();
    return { yazi, surumYazi, yardim };
  };
  r = await ac('1.4.1');
  bak('1.4.1\'den gelene yalnızca 1.5 yazısı (fırtına, plaj, mağara, hayvanlar); şezlong ve 1.4 yazısı yinelenmez', /Fanus 1\.[5-9]\.\d/.test(r.yazi) && /Fırtına çıkar/.test(r.yazi) && /kumdan kale/.test(r.yazi) && /mağara/.test(r.yazi) && /ördekler/.test(r.yazi) && !/Şezlonga/.test(r.yazi) && !/bir küp yükseldi/.test(r.yazi), r.yazi.slice(0, 160));
  bak('sürüm etiketi 1.5 ya da sonrası; yardımda dört yeni başlık', /1\.[5-9]\.\d/.test(r.surumYazi) && r.yardim, r.surumYazi);
  r = await ac('1.4.0');
  bak('1.4.0\'dan gelene şezlong yazısı da (1.4 yazısı yinelenmez)', /Şezlonga artık uzanılır\. Fırtına çıkar/.test(r.yazi) && !/bir küp yükseldi/.test(r.yazi), r.yazi.slice(0, 120));

  await kur();
  r = await F(() => {
    const F = __fanus, A = F.ARAC, k = A.map(a => a.k), K = F.KESIF;
    const yeni = [F.K_FIRTINA, F.K_YILDIRIM, F.K_PARATONER, F.K_FULGURIT, F.K_PLAJ, F.K_KUMKALE, F.K_MAGARA, F.K_MADEN, F.K_ORDEK, F.K_TAVSAN, F.K_KURBAGA];
    const tus = ad => { const e = new KeyboardEvent('keydown', { key: ad, bubbles: true }); window.dispatchEvent(e); document.dispatchEvent(e); return A[F.say().arac].k; };
    const t1 = tus('ö'), t2 = tus('s'), t3 = tus('ş'), t4 = tus('w');
    return { n: K.length, yeni: yeni.every(q => K.some(e => e.k === q)), tek: new Set(K.map(e => e.k)).size === K.length, araclar: ['ordek', 'tavsan', 'simsek'].every(a => k.includes(a)), sira: k.indexOf('ordek') > k.indexOf('at') && k.indexOf('tavsan') > k.indexOf('simsek'), tuslar: [t1, t2, t3, t4], canta: F.ARACLAR.map(a => a.k) };
  });
  bak('keşifler (1.6\'da 70); 1.5\'in on bir yenisi var, kimlikler tek', r.n === 70 && r.yeni && r.tek, JSON.stringify([r.n, r.yeni, r.tek]));
  bak('Ördek, Tavşan, Yıldırım araçları sona eklendi (eski kayıtların araç sırası bozulmaz)', r.araclar && r.sira);
  bak('Ö ördek, S tavşan, Ş ve W yıldırım seçer', r.tuslar.join() === 'ordek,tavsan,simsek,simsek', r.tuslar.join());
  bak('çantada Kazma ve Fener var', r.canta.includes('kazma') && r.canta.includes('fener'), r.canta.join());
}

/* ================= Fırtına ================= */
if (bolum('firtina')) {
  console.log('\n— Fırtına —');
  await kur();
  // Uzun yağmur fırtınaya döner; gök kararır
  r = await F(() => {
    const F = __fanus;
    const c = F.yagmurBulutu(32, 32, 120, false), once = !!c.firtina;
    F.yagmurBulutu(32, 32, 250, false);
    for (let n = 0; n < 60 * 8; n++) F.kare(16.7);
    return { once, sonra: !!c.firtina, r: +c.r.toFixed(1), k: +F.firtina().k.toFixed(2) };
  });
  bak('kısa yağmur fırtına olmaz, uzun basılı tutulan (nem ≥ 300) fırtınaya döner, bulut büyür', !r.once && r.sonra && r.r >= 4.8, JSON.stringify(r));
  bak('fırtınada gök kararır (fırtına ağırlığı → 1)', r.k > .8, String(r.k));
  // Yıldırım en yükseğe: bir ağaç dikilir, yanına düşük bir ot; ağaç tutuşur
  r = await F(() => {
    const F = __fanus, g = F.g, SY = F.NX * F.NZ;
    for (let y = 15; y <= 20; y++) g[__i(30, y, 30)] = 16;      // odun direği
    g[__i(30, 21, 30)] = 17;      // yaprak
    g[__i(34, 15, 30)] = 8;       // ot
    const h = F.yildirimHedef({ x: 32, z: 30, r: 5 });
    const s = F.yildirimAt(30, 30);
    for (let n = 0; n < 3; n++) F.kare(16.7);
    let yanan = 0; for (let y = 15; y <= 22; y++) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const t = g[__i(30 + dx, y, 30 + dz)]; if (t === 12 || t === 19) yanan++; }
    return { hedef: h, vurdu: s && [s.x, s.y, s.z], yanan };
  });
  bak('yıldırım çevresindeki en yüksek yere (ağacın tepesi) düşer', r.hedef && r.hedef[0] === 30 && r.hedef[2] === 30 && r.hedef[1] >= 21 && r.vurdu && r.vurdu[0] === 30, JSON.stringify(r));
  bak('düştüğü ağaç tutuşur', r.yanan > 0, String(r.yanan));
  // Paratoner: yakına düşen yıldırımı kendine çeker, ev yanmaz
  r = await F(() => {
    const F = __fanus, g = F.g, E = F.ESYA_NO;
    for (let y = 15; y <= 18; y++) for (let x = 40; x <= 44; x++) g[__i(x, y, 40)] = 20;      // tahta duvar
    for (let x = 40; x <= 44; x++) g[__i(x, 19, 40)] = 25;      // saman çatı
    const p = F.nesneKoy(E.paratoner, 42, 20, 40, 0);
    const s = F.yildirimAt(41, 40);
    for (let n = 0; n < 60; n++) F.kare(16.7);
    let yanan = 0; for (let y = 15; y <= 21; y++) for (let x = 39; x <= 45; x++) { const t = g[__i(x, y, 40)]; if (t === 12 || t === 19) yanan++; }
    return { p: !!p, s: s && !!s.paratoner, yanan, bul: !!F.paratonerBul(41, 40), uzak: !!F.paratonerBul(42 + F.PARATONER_R + 1, 40) };
  });
  bak('çatıdaki paratoner dokuz küp içindeki yıldırımı çeker; saman çatı ve tahta duvar tutuşmaz', r.p && r.s && r.yanan === 0 && r.bul && !r.uzak, JSON.stringify(r));
  // Kuma düşen yıldırım camı (fulgurit)
  r = await F(() => {
    const F = __fanus, g = F.g;
    g[__i(20, 15, 50)] = 0;
    F.yildirimEtki(20, 14, 50); window.__olay2 |= F.olayBit()[1];
    return { t: g[__i(20, 14, 50)], alt: g[__i(20, 13, 50)] };
  });
  bak('kuma düşen yıldırım kumu cama çevirir', r.t === 13, JSON.stringify(r));
  r = await F(() => { const F = __fanus, o2 = window.__olay2 | 0; return [F.K_FIRTINA, F.K_YILDIRIM, F.K_PARATONER, F.K_FULGURIT].map(k => (o2 >> (k - 32)) & 1).join(''); });
  bak('keşifler: fırtına, yıldırım, paratoner, yıldırım camı', r === '1111', r);
  r = await F(() => __fanus.ciz());
  bak('fırtınayla çizim hatasız', r === 0, String(r));
}

/* ================= Hayvanlar ================= */
if (bolum('hayvan')) {
  console.log('\n— Ördek, tavşan, kurbağa —');
  await kur();
  r = await F(() => {
    const F = __fanus;
    __golet(30, 30, 6, 5);
    F.adim(1);
    const ana = F.ordekAile(29.5, 14, 30.5, 3, 0), aile = F.ordekler().slice();
    let disari = 0, enUzak = 0;
    for (let n = 0; n < 60 * 30; n++) {
      F.kare(16.7);
      if (n % 30 === 0) for (const o of aile) {
        if (!o.ucus && F.suYuzu(o.x | 0, o.z | 0, o.sy) !== o.sy) disari++;
        if (o.on) enUzak = Math.max(enUzak, Math.hypot(o.x - o.on.x, o.z - o.on.z));
      }
    }
    return { n: aile.length, yavru: aile.filter(o => o.yavru).length, zincir: aile.slice(1).every((o, k) => o.on === aile[k]), disari, enUzak: +enUzak.toFixed(2), sy: aile.map(o => o.sy) };
  });
  bak('ördek ailesi: bir ana, üç yavru; her yavru önündekinin ardından gelir', r.n === 4 && r.yavru === 3 && r.zincir, JSON.stringify(r));
  bak('otuz saniye boyunca hepsi suyun üstünde kalır, yavru önündekinden en çok 1,5 küp uzaklaşır', r.disari === 0 && r.enUzak < 1.5 && r.sy.every(y => y === 14), JSON.stringify(r));
  // Ördek aracı: suya dokununca aile, kuru yerde ipucu
  r = await F(() => {
    const F = __fanus, once = F.ordekler().length;
    F.aracSec(F.A.ordek); F.firca(F.hedefYap(__i(32, 14, 31), __i(32, 15, 31)), true);
    const su = F.ordekler().length - once;
    const b0 = F.ordekler().length; F.firca(F.hedefYap(__i(50, 14, 50), __i(50, 15, 50)), true);
    return { su, kuru: F.ordekler().length - b0 };
  });
  bak('Ördek aracı suda bir aile koyar (ana ve 2–4 yavru); kuru yerde koymaz', r.su >= 3 && r.su <= 5 && r.kuru === 0, JSON.stringify(r));
  // Su çekilince ördekler uçar (yakında su yoksa fanustan çıkıp gider)
  r = await F(() => {
    const F = __fanus, g = F.g;
    for (let y = 12; y <= 14; y++) for (let z = 20; z <= 40; z++) for (let x = 20; x <= 40; x++) if (g[__i(x, y, z)] === 3) g[__i(x, y, z)] = 4;
    const n0 = F.ordekler().length;
    F.kare(16.7); F.kare(16.7);
    const ucan = F.ordekler().filter(o => o.ucus).length;
    for (let n = 0; n < 60 * 5; n++) F.kare(16.7);
    return { n0, ucan, kalan: F.ordekler().length };
  });
  bak('suyu çekilen gölden ördekler havalanır, yakında su yoksa fanustan uçup gider', r.ucan === r.n0 && r.kalan === 0, JSON.stringify(r));

  // Tavşan: havuç kemirir (havuç bir aşama geriler, filizine dokunmaz), köpekten kaçar
  await kur();
  r = await F(() => {
    const F = __fanus, g = F.g, d = F.d;
    for (let z = 28; z < 31; z++) for (let x = 30; x < 33; x++) { g[__i(x, 14, z)] = 15; d[__i(x, 14, z)] = 5; g[__i(x, 15, z)] = 29; d[__i(x, 15, z)] = 3 | (1 << 2); }
    F.adim(1);
    const t = F.yuruyenBirak(F.Y_TAVSAN, 36, 29, 15, 0);
    const toplam = () => { let s = 0; for (let z = 28; z < 31; z++) for (let x = 30; x < 33; x++) s += d[__i(x, 15, z)] & 3; return s; };
    const once = toplam();
    let kemirdi = false;
    for (let n = 0; n < 60 * 90 && !kemirdi; n++) { F.kare(16.7); if (t.kemir) kemirdi = true; }
    for (let n = 0; n < 60 * 20 && toplam() === once; n++) F.kare(16.7);
    let enAz = 9; for (let z = 28; z < 31; z++) for (let x = 30; x < 33; x++) enAz = Math.min(enAz, d[__i(x, 15, z)] & 3);
    return { var: !!t, kemirdi, once, sonra: toplam(), enAz, tur: t && t.tur, durum: t.durum, kemir: t.kemir, urk: t.urk };
  });
  bak('tavşan tarladaki havuca gidip kemirir; havuç aşama yitirir ama filizine inmez', r.var && r.kemirdi && r.sonra < r.once && r.enAz >= 1, JSON.stringify(r));
  r = await F(() => {
    const F = __fanus, t = F.koy().yuruyenler.find(c => c.tur === F.Y_TAVSAN);
    t.x = 40; t.z = 40; t.y = 15; t.fx = 40.5; t.fz = 40.5; t.fy = 15; t.yol = null; t.hed = null; t.durum = 1; t.sure = 500; t.urk = 0; t.kemir = 0;
    const k = F.kopekYarat ? F.kopekYarat() : null;
    const kp = F.koy().yuruyenler.find(c => c.tur === 3) || F.yuruyenBirak(3, 42, 40, 15, 1);
    kp.x = 42; kp.z = 40; kp.y = 15; kp.fx = 42.5; kp.fz = 40.5; kp.fy = 15;
    let kacti = false, enUzak = 0;
    const u0 = Math.hypot(t.x - 42, t.z - 40);
    for (let n = 0; n < 160; n++) { F.kare(16.7); if (t.urk > 0) kacti = true; enUzak = Math.max(enUzak, Math.hypot(t.x - kp.x, t.z - kp.z)); }
    return { kacti, u0: +u0.toFixed(1), enUzak: +enUzak.toFixed(1), uzak: enUzak > u0 + 3 };
  });
  bak('köpek yaklaşınca tavşan ürküp ondan uzağa kaçar', r.kacti && r.uzak, JSON.stringify(r));
  r = await F(() => {
    const F = __fanus, once = F.koy().yuruyenler.filter(c => c.tur === F.Y_TAVSAN).length;
    F.aracSec(F.A.tavsan); F.firca(F.hedefYap(__i(20, 14, 20), __i(20, 15, 20)), true);
    const t = F.koy().yuruyenler.filter(c => c.tur === F.Y_TAVSAN);
    const k = F.kutular(() => F.koyluCiz ? null : null);
    return { artti: t.length - once, ad: F.Y_TAVSAN === 7 };
  });
  bak('Tavşan aracı bir tavşan bırakır (yürüyen canlı, tür 7)', r.artti === 1 && r.ad, JSON.stringify(r));

  // Kurbağa: yağmurda kıyıda belirir (en çok altı); yağmur dinince suya döner
  await kur();
  r = await F(() => {
    const F = __fanus;
    __golet(30, 30, 6, 5); F.adim(1);
    F.mevsimSec(0);
    const c = F.yagmurBulutu(30, 30, 200, false);
    let enCok = 0;
    for (let n = 0; n < 60 * 25; n++) { F.kare(16.7); enCok = Math.max(enCok, F.kurbagalar().length); if (n % 60 === 0) c.nem = Math.max(c.nem, 150); }
    const kiyi = F.kurbagalar().every(k => { for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) for (let dy = -2; dy <= 0; dy++) if (F.g[__i(k.x + dx, k.y + dy, k.z + dz)] === 3) return true; return false; });
    const yagarken = F.kurbagalar().length;
    for (const b of F.bulutlarHam()) { b.nem = 0; b.yag = 0; }
    F.bulutlarHam().length = 0;
    for (let n = 0; n < 60 * 60; n++) F.kare(16.7);
    return { enCok, yagarken, kiyi, sonra: F.kurbagalar().length, kesif: (F.olayBit()[1] >> (F.K_KURBAGA - 32)) & 1 };
  });
  bak('yağmurda kıyıya kurbağalar çıkar (en çok altı), suya üç küp yakın', r.enCok >= 2 && r.enCok <= 6 && r.kiyi, JSON.stringify(r));
  bak('yağmur dinince bir süre sonra suya dönüp kaybolurlar', r.sonra === 0, JSON.stringify(r));
  r = await F(() => __fanus.ciz());
  bak('ördek, tavşan, kurbağayla çizim hatasız', r === 0, String(r));
}

/* ================= Plaj ================= */
if (bolum('plaj')) {
  console.log('\n— Yaz ve plaj —');
  await kur();
  // Deniz: x ≥ 40 su (y 12–14), kumsal x 30–39 (kum, altı taş); deniz kıyısı bir küp sığ (kum kaymasın)
  await F(() => {
    const F = __fanus, g = F.g;
    for (let z = 8; z < 56; z++) for (let x = 40; x < 56; x++) { if (!F.ic[__i(x, 14, z)]) continue; for (let y = 12; y <= 14; y++) g[__i(x, y, z)] = 3; if (x === 40) { g[__i(x, 12, z)] = 4; g[__i(x, 13, z)] = 4; } }
    F.mevsimSec(1); F.ayarla({ gun: .45 }); F.adim(1);
    for (let n = 0; n < 10; n++) F.kare(16.7);
  });
  r = await F(() => {
    const F = __fanus;
    const a = F.yuruyenBirak(0, 34, 30, 15, 3); a.yas = 60 * 60 * 20;
    const plaj = F.plajGunu();
    a.yol = null; a.hed = null;
    const yuz = F.yuzmeIsi(a), hed = a.hed && a.hed.tip;
    let suda = false, n = 0;
    for (; n < 60 * 20 && !suda; n++) { F.kare(16.7); if (a.yuz) suda = true; }
    const yer = [a.x, a.y, a.z], su = F.g[__i(a.x, a.y, a.z)] === 3;
    // Yüzerken kayıt: kıyıda yazılır
    const v = F.durum(), kayit = v.yr.find(q => q[6] === a.kimlik);
    // Akşam olunca çıkar
    F.ayarla({ gun: .93 }); for (let k = 0; k < 60 * 30 && a.yuz; k++) F.kare(16.7);
    return { plaj, yuz, hed, suda, su, yer, kayitKiyi: kayit && F.g[__i(kayit[1], kayit[2] - 1, kayit[3])] !== 3 && F.g[__i(kayit[1], kayit[2], kayit[3])] === 0, cikti: !a.yuz, karada: F.g[__i(a.x, a.y, a.z)] !== 3 };
  });
  bak('yaz gündüzü plaj günü; köylü kumsaldan denize girer, suyun yüzünde yüzer', r.plaj && r.yuz && r.hed === 'yuz' && r.suda && r.su, JSON.stringify(r));
  bak('yüzerken kayıt alınırsa girdiği kıyıda yazılır; akşam olunca sudan çıkar', r.kayitKiyi && r.cikti && r.karada, JSON.stringify(r));
  r = await F(() => {
    const F = __fanus;
    F.ayarla({ gun: .45 });
    const a = F.yuruyenBirak(0, 33, 40, 15, 5); a.yas = 60 * 60 * 20; a.yol = null; a.hed = null;
    const ok = F.gunesIsi(a);
    let n = 0; for (; n < 60 * 20 && a.durum !== F.D_GUNES; n++) F.kare(16.7);
    const kum = F.g[__i(a.x, a.y - 1, a.z)] === 2, bas = a.havluBas, basKum = F.g[bas - F.NX * F.NZ] === 2;
    const kutu = F.kutular(() => F.koyluCiz(a, 0)).length;
    return { ok, gunes: a.durum === F.D_GUNES, kum, basKum, havlu: a.havlu > 0, kutu };
  });
  bak('kumsalda havlusunu serip güneşlenir (başı yandaki kum küpüne uzanır)', r.ok && r.gunes && r.kum && r.basKum && r.havlu, JSON.stringify(r));
  // Güneşlenenin havlusunun (yattığı ve başının uzandığı küp) çevresindeki her küpten kale yeri seçilir: hiçbiri havlunun üstüne düşmemeli
  r = await F(() => {
    const F = __fanus, SY = F.NX * F.NZ, YAN = [1, -1, F.NX, -F.NX], a = F.koy().yuruyenler.find(c => c.durum === F.D_GUNES);
    if (!a) return { yok: true };
    const j = a.y * SY + a.z * F.NX + a.x, bas = a.havluBas, cevre = new Set();
    for (const h of [j, bas]) for (const y of YAN) cevre.add(h + y);
    let deneme = 0, ustune = 0;
    for (const m of cevre) { if (m === j || m === bas || F.g[m - SY] !== 2) continue; const q = F.kaleYonu(m); if (q < 0) continue; deneme++; if (m + YAN[q] === j || m + YAN[q] === bas) ustune++; }
    return { deneme, ustune, cevre: cevre.size };
  });
  bak('güneşlenenin havlusuna (başının uzandığı küpe de) kumdan kale yapılmaz', !r.yok && r.deneme > 0 && r.ustune === 0, JSON.stringify(r));
  r = await F(() => {
    const F = __fanus, E = F.ESYA_NO;
    const sz = F.nesneKoy(E.sezlong, 31, 15, 20, 0);
    const a = F.yuruyenBirak(0, 35, 22, 15, 9); a.yas = 60 * 60 * 20; a.yol = null; a.hed = null; a.plajYok = 0;
    const ok = F.plajIsi(a), hed = a.hed && a.hed.tip, plaj = a.hed && a.hed.plaj;
    for (let n = 0; n < 60 * 15 && a.durum !== 2; n++) F.kare(16.7);
    return { sz: !!sz, ok, hed, plaj, uzandi: a.durum === 2 && a.pozO === sz };
  });
  bak('boş şezlong varsa plaja gelen köylü önce ona uzanır', r.sz && r.ok && r.hed === 'otur' && r.plaj && r.uzandi, JSON.stringify(r));
  // Kumdan kale: çocuk suyun yakınında yapar; yağmur ya da dalga yıkar
  r = await F(() => {
    const F = __fanus, E = F.ESYA_NO;
    const c = F.yuruyenBirak(0, 36, 46, 15, 6); c.yas = 60 * 60 * 2; c.yol = null; c.hed = null;
    const ok = F.kumKaleIsi(c);
    let n = 0; for (; n < 60 * 30 && !F.koy().nesneler.some(o => o.k === E.kumkale); n++) F.kare(16.7);
    const kale = F.koy().nesneler.find(o => o.k === E.kumkale);
    return { ok, kale: !!kale, sn: Math.round(n / 60), yer: kale && [kale.x, kale.y, kale.z], kum: kale && F.g[__i(kale.x, kale.y - 1, kale.z)] === 2, ikinci: F.kumKaleIsi(c) };
  });
  bak('çocuk kumsalda kumdan kale yapar (yedi sekiz saniyede), hemen ikincisine başlamaz', r.ok && r.kale && r.kum && r.sn <= 15 && !r.ikinci, JSON.stringify(r));
  r = await F(() => {
    const F = __fanus, E = F.ESYA_NO;
    const kale = F.koy().nesneler.find(o => o.k === E.kumkale);
    const kale2 = F.nesneKoy(E.kumkale, 39, 15, 26, 0);      // denize bitişik
    const deniz = F.kaleDeniz(kale2), karada = F.kaleDeniz(F.nesneKoy(E.kumkale, 31, 15, 50, 0));
    F.kaleYik(kale2, deniz);
    const yikildi = !F.koy().nesneler.includes(kale2);
    // Yağmur: kalenin üstünde yağan bulut
    const c = F.yagmurBulutu(kale.x + .5, kale.z + .5, 120, false);
    let n = 0; for (; n < 60 * 30 && F.koy().nesneler.includes(kale); n++) F.kare(16.7);
    return { deniz: !!deniz, karada: !!karada, yikildi, yagmur: !F.koy().nesneler.includes(kale), sn: Math.round(n / 60) };
  });
  bak('denize bitişik kale dalganın yolunda (kıyıdan uzaktaki değil); dalga kaleyi yıkar', r.deniz && !r.karada && r.yikildi, JSON.stringify(r));
  bak('yağmur yağan bulutun altındaki kale çöker', r.yagmur, JSON.stringify(r));
  r = await F(() => { const F = __fanus, o2 = window.__olay2 | 0; return [F.K_PLAJ, F.K_KUMKALE].map(k => (o2 >> (k - 32)) & 1).join(''); });
  bak('keşifler: plaj günü, kumdan kale', r === '11', r);
  r = await F(() => {
    const F = __fanus;
    const a = F.koy().yuruyenler.find(c => c.yuz) || (() => { const c = F.yuruyenBirak(0, 38, 34, 15, 2); c.yas = 60 * 60 * 20; c.yol = null; c.hed = null; F.yuzmeIsi(c); for (let n = 0; n < 600 && !c.yuz; n++) F.kare(16.7); return c; })();
    const yuzen = F.kutular(() => F.koyluCiz(a, 0)), ys = yuzen.map(q => q[1]);
    return { yuz: !!a.yuz, yuk: +(Math.max(...ys) - Math.min(...ys)).toFixed(2), hata: F.ciz() };
  });
  bak('yüzen köylü yatay çizilir (dik boyu 1,8 yerine ~1); çizim hatasız', r.yuz && r.yuk < 1.2 && r.hata === 0, JSON.stringify(r));
  r = await F(() => { const F = __fanus; F.mevsimSec(2); for (let n = 0; n < 20; n++) F.kare(16.7); return F.plajGunu(); });
  bak('güzün plaj günü olmaz', r === false);
}

/* ================= Mağara ================= */
if (bolum('magara')) {
  console.log('\n— Mağara ve maden —');
  await kur();
  r = await F(() => {
    const F = __fanus, N = F.NX * F.NY * F.NZ, out = [];
    for (const t of [11, 222, 3333, 44444, 555555]) {
      const a0 = JSON.stringify(F.magaraTani());
      F.yeniDunya(t);
      const a = F.magaraAgiz(), say = [0, 0, 0, 0];
      for (let i = 0; i < N; i++) { const q = F.g[i]; if (q >= 34 && q <= 37) say[q - 34]++; }
      F.gokHesapla();
      let karanlik = 0; for (let i = 0; i < N; i++) if (F.ic[i] && F.g[i] === 0 && F.gokI[i] < 60) karanlik++;
      let agizAcik = false;
      if (a) for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) for (let dy = 0; dy <= 2; dy++) { const i = (a[1] + dy) * F.NX * F.NZ + (a[2] + dz) * F.NX + a[0] + dx; if (F.g[i] === 0 && F.gokI[i] > 150) agizAcik = true; }
      out.push({ t, var: JSON.stringify(F.magaraTani()) !== a0 || !!a, say, karanlik, agizAcik });
    }
    return out;
  });
  bak('yeni adaların altında mağara açılır (beş tohumun hepsinde)', r.every(q => q.karanlik > 40), JSON.stringify(r.map(q => [q.t, q.karanlik])));
  bak('her mağarada dört cevherin hepsi var (kömür ≥ 6, demir ≥ 4, altın ≥ 2, kristal ≥ 3)', r.every(q => q.say[0] >= 6 && q.say[1] >= 4 && q.say[2] >= 2 && q.say[3] >= 3), JSON.stringify(r.map(q => q.say)));
  bak('mağaranın ağzı aydınlık, içi karanlık', r.every(q => q.agizAcik), JSON.stringify(r.map(q => q.agizAcik)));
  // Gün ışığı: üstü doğal küple örtülü yer karanlık, ev çatısının altı aydınlık
  await kur();
  r = await F(() => {
    const F = __fanus, g = F.g, SY = F.NX * F.NZ;
    // Taştan bir tünel: x 20–30, y 15–16, z 30; tavanı taş; ağzı x = 20'de açık
    for (let x = 20; x <= 32; x++) for (let y = 15; y <= 18; y++) for (let z = 28; z <= 32; z++) g[__i(x, y, z)] = 4;
    for (let x = 19; x <= 30; x++) for (let y = 15; y <= 16; y++) g[__i(x, y, 30)] = 0;
    // Tahta çatılı ev: x 40–44, z 40–44, tavan y = 18 tahta
    for (let x = 40; x <= 44; x++) for (let z = 40; z <= 44; z++) g[__i(x, 18, z)] = 20;
    F.gokHesapla();
    const v = x => F.gokDegeri(x, 15, 30);
    return { agiz: v(20), uc: v(22), dip: v(30), ev: F.gokDegeri(42, 15, 42), acik: F.gokDegeri(10, 15, 10), karanlik: F.karanlikMi(29, 15, 30), evK: F.karanlikMi(42, 15, 42) };
  });
  bak('tünelin ağzı aydınlık, içerisi küp küp kararır, dibi karanlık', r.agiz > 200 && r.uc < r.agiz && r.dip < 30 && r.karanlik, JSON.stringify(r));
  bak('tahta çatılı evin içi (doğal küple örtülü değil) aydınlık kalır', r.ev === 255 && !r.evK && r.acik === 255, JSON.stringify(r));
  // Karanlıkta fener gündüz de yanar (ışık hacmine eklenir, camı ışır)
  r = await F(() => {
    const F = __fanus, E = F.ESYA_NO, T = F.ESYA_T[E.elfeneri];
    const ic = F.nesneKoy(E.elfeneri, 29, 15, 30, 0), dis = F.nesneKoy(E.elfeneri, 12, 15, 12, 0);
    const isima = o => { let n = 0; F.esyaKutular(o.k, o.x, o.y, o.z, o.yon, (cx, cy, cz, hx, hy, hz, rr, gg, bb, isi) => { if (isi > 0) n++; }); return n; };
    return { ic: !!ic, dis: !!dis, gece: T.isik[4], icIsir: isima(ic), disIsir: isima(dis) };
  });
  bak('mağarada (karanlıkta) fener gündüz de ışır; açıkta yalnızca gece', r.ic && r.dis && r.gece === 1 && r.icIsir > 0 && r.disIsir === 0, JSON.stringify(r));
  // Kazma: cevhere üç vuruş; kazmasız çıkmaz; ambar artar; geri alınmaz
  r = await F(() => {
    const F = __fanus, g = F.g;
    g[__i(31, 15, 30)] = F.KOMUR; g[__i(30, 17, 30)] = F.ALTIN_C;
    F.kare(16.7);
    const c = F.yuruyenBirak(0, 28, 30, 15, 3); c.yas = 60 * 60 * 20;
    F.yonetBasla({ tip: 'yuruyen', c });
    const k = F.kontrol();
    k.px = 29.5; k.pz = 30.5; k.py = 15; k.vy = 0; k.bakY = 0; k.bakE = 0; k.tus = Object.create(null); k.ilk = true; F.yonetAdim(); k.ilk = true;
    F.elSec(0); F.cantaKoy('b1');
    const ev = { clientX: 0, clientY: 0, button: 0 };
    const vur = () => { k.hedef = null; const h = { x: 31, y: 15, z: 30, bx: 30, by: 15, bz: 30, hava: false }; F.yonetHedefYaz && F.yonetHedefYaz(h); return F.cevherKaz(__i(31, 15, 30), false); };
    const kazmasiz = vur(), t0 = g[__i(31, 15, 30)];
    F.cantaKoy('kazma');
    const komur0 = F.ambar().komur;
    const v1 = vur(), v2 = vur(), ara = g[__i(31, 15, 30)], v3 = vur();
    return { kazmasiz, t0, v: [v1, v2, v3], ara, sonra: g[__i(31, 15, 30)], komur: F.ambar().komur - komur0, kesif: (F.olayBit()[1] >> (F.K_MADEN - 32)) & 1 };
  });
  bak('kazma seçili değilse cevher çıkmaz', r.kazmasiz === false && r.t0 === 34, JSON.stringify(r));
  bak('kazmayla üç vuruşta cevher çıkar (iki vuruştan sonra yerinde), küp boşalır, ambara iki kömür girer; Maden keşfi', r.v.every(Boolean) && r.ara === 34 && r.sonra === 0 && r.komur === 2 && r.kesif === 1, JSON.stringify(r));
  r = await F(() => {
    const F = __fanus, i = __i(30, 17, 30), a0 = F.ambar().altin;
    for (let n = 0; n < 3; n++) F.cevherKaz(i, false);
    const once = F.g[i];
    if (F.gecmisGeri) F.gecmisGeri();
    return { altin: F.ambar().altin - a0, once, geri: F.g[i] };
  });
  bak('altın ambara bir tane girer; geri al (Ctrl+Z) çıkarılan cevheri geri koymaz', r.altin === 1 && r.once === 0 && r.geri === 0, JSON.stringify(r));
  // Elde fener: mağarada çevreyi aydınlatır (ekranda ölçülür)
  r = await F(() => {
    const F = __fanus, k = F.kontrol();
    k.px = 27.5; k.pz = 30.5; k.py = 15; k.bakY = 0; k.bakE = -.1; k.ilk = true; F.yonetAdim();
    if (k.birinci) document.getElementById('yonetBakis').click();
    const parlak = () => { F.ciz(); const cv = document.querySelector('canvas'), gl = cv.getContext('webgl2'), w = cv.width, h = cv.height, p = new Uint8Array(4); let t = 0; for (let q = 0; q < 25; q++) { gl.readPixels((w * (q % 5 + .5) / 5) | 0, (h * ((q / 5 | 0) + .5) / 5) | 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); t += p[0] + p[1] + p[2]; } return t / 75; };
    F.cantaKoy('b1'); for (let n = 0; n < 3; n++) F.kare(16.7);
    const karanlik = parlak();
    F.cantaKoy('fener'); for (let n = 0; n < 3; n++) F.kare(16.7);
    const fenerli = parlak();
    for (let n = 0; n < 40; n++) F.kare(16.7);
    const ipucu = F.olayBit()[1] >> (F.K_MAGARA - 32) & 1;
    F.yonetBitir();
    return { karanlik: +karanlik.toFixed(1), fenerli: +fenerli.toFixed(1), magara: ipucu };
  });
  bak('elde fenerle mağaranın içi belirgin aydınlanır', r.fenerli > r.karanlik * 1.15, JSON.stringify(r));
  bak('oynarken mağaraya girince Mağara keşfi', r.magara === 1, JSON.stringify(r));
  // Köylüler mağarada kapalı kalmaz: mağaranın içine konan köylüler iki dakika gezer; hepsi ağıza yürüyerek varabilir (iki basamak aşağı inip geri çıkamadıkları ceplere girmezler)
  r = await F(() => {
    const F = __fanus, NX = F.NX, NZ = F.NZ, SY = NX * NZ, N = SY * F.NY, g = F.g;
    const ort = i => { for (let k = 2; k < 7; k++) { const j = i + k * SY; if (j < N && F.DOGAL[g[j]]) return true; } return false; };
    const sonuc = [];
    for (const t of [11, 222, 3333, 44444, 555555, 7, 99, 5, 6, 8, 12, 13]) {      // 1.6: içine yürünerek köylü konabilen ilk üç mağara (bazı mağaraların içi ağza yürünerek bağlı değil; 1.5'te de vardı)
      F.yeniDunya(t); const a = F.magaraAgiz(); if (!a) continue;
      F.ayarla({ gun: .45, zamanAkar: false });
      const bas = a[1] * SY + a[2] * NX + a[0], uz = new Map([[bas, 0]]), q = [bas], ic = [];
      for (let h = 0; h < q.length; h++) { const i = q[h], u = uz.get(i); if (u > 14) continue; for (const d of [1, -1, NX, -NX, SY, -SY]) { const j = i + d; if (j < SY || j >= N - SY || uz.has(j) || g[j] !== 0 || !F.ic[j]) continue; uz.set(j, u + 1); q.push(j); if (u + 1 >= 3 && ort(j) && g[j + SY] === 0 && F.DOLU[g[j - SY]] && g[j - SY] !== 3 && F.yolBul(j, bas, 2, true)) ic.push(j); } }      // ağza yürüyerek varılabilen yerlere konur
      const kisi = [];
      for (let n = 0; n < 6 && ic.length; n++) { const j = ic[(n * 7919) % ic.length], c = F.yuruyenBirak(0, j % NX, ((j / NX) | 0) % NZ, (j / SY) | 0, n % 4); if (!c) continue; c.x = j % NX; c.y = (j / SY) | 0; c.z = ((j / NX) | 0) % NZ; c.fx = c.x + .5; c.fy = c.y; c.fz = c.z + .5; c.yas = 60 * 60 * 20; c.yol = null; c.hed = null; kisi.push(c); }
      if (kisi.length < 4) continue;
      for (let k = 0; k < 60 * 120; k++) { F.canlilar(); if (k & 1) F.adim(1); }
      let kapali = 0, icerde = 0;
      for (const c of kisi) { const i = c.y * SY + c.z * NX + c.x; if (!ort(i)) continue; icerde++; if (!F.yolBul(i, bas, 2, true)) kapali++; }
      // Gezerken seçilen yer mağaranın içinde olmaz
      const d = F.koy().yuruyenler.find(c => c.tur === 0 && !c.ben && !ort(c.y * SY + c.z * NX + c.x));
      let ortuluHedef = 0; if (d && F.rastgeleYer) for (let n = 0; n < 200; n++) { const j = F.rastgeleYer(d, 10); if (j > 0 && ort(j)) ortuluHedef++; }
      sonuc.push({ t, kisi: kisi.length, icerde, kapali, ortuluHedef });
      if (sonuc.length >= 3) break;
    }
    return sonuc;
  });
  bak('mağaranın içine konan köylüler iki dakika gezince hiçbiri orada kapalı kalmaz; gezerken mağaraya yer seçilmez', r.length >= 2 && r.every(s => s.kisi >= 4 && s.kapali === 0 && s.ortuluHedef === 0), JSON.stringify(r));
}

/* ================= Kayıt ================= */
if (bolum('kayit')) {
  console.log('\n— Kayıt —');
  await kur();
  r = await F(() => {
    const F = __fanus, g = F.g;
    __golet(30, 30, 6, 5); F.adim(1);
    F.ordekAile(29.5, 14, 30.5, 3, 1);
    const t = F.yuruyenBirak(F.Y_TAVSAN, 45, 45, 15, 3);
    g[__i(20, 13, 20)] = F.KRISTAL; g[__i(21, 13, 20)] = F.DEMIR_C;
    F.urunEkle('kristal', 2); F.urunEkle('demir', 3);
    const v = JSON.parse(JSON.stringify(F.durum()));
    const once = { od: F.ordekler().length, tavsan: F.koy().yuruyenler.filter(c => c.tur === F.Y_TAVSAN).length, ambar: [F.ambar().kristal, F.ambar().demir] };
    F.yeniDunya(5);
    const ok = F.yukle(v);
    const sonra = { od: F.ordekler().length, zincir: F.ordekler().slice(1).every((o, k) => o.on === F.ordekler()[k]), tavsan: F.koy().yuruyenler.filter(c => c.tur === F.Y_TAVSAN).length, ambar: [F.ambar().kristal, F.ambar().demir], cevher: [g[__i(20, 13, 20)], g[__i(21, 13, 20)]], magara: F.magaraEklendi() };
    return { ok, s15: v.s15, once, sonra };
  });
  bak('1.5 kaydı: ördek ailesi (sırasıyla), tavşan, cevher küpleri, ambardaki cevher yerinde; mağara bir daha açılmaz', r.ok && r.s15 === 1 && r.sonra.od === r.once.od && r.sonra.zincir && r.sonra.tavsan === r.once.tavsan && r.sonra.ambar.join() === r.once.ambar.join() && r.sonra.cevher.join() === '37,35' && r.sonra.magara === null, JSON.stringify(r));
  // 1.4.1 kaydı: açılışta adanın altına bir mağara eklenir; yapılar, eşyalar yerinde
  const s14 = await bag.newPage(), hata14 = [];
  s14.on('pageerror', e => hata14.push(e.message));
  await s14.goto('file://' + ESKI + '#test');
  await s14.waitForFunction(() => window.__fanus && window.__fanus.say().yuz > 0, null, { timeout: 60000 });
  const v14 = await s14.evaluate(() => { const F = __fanus; F.yeniDunya(4242); return JSON.parse(JSON.stringify(F.durum())); });
  r = await F(v => {
    const F = __fanus, N = F.NX * F.NY * F.NZ;
    const ok = F.yukle(v);
    let cevher = 0; for (let i = 0; i < N; i++) if (F.g[i] >= 34 && F.g[i] <= 37) cevher++;
    return { ok, s15: !!v.s15, magara: F.magaraEklendi(), cevher, yapi: F.koy().yapilar.length === v.yp.length, esya: F.koy().nesneler.length === v.ns.length };
  }, v14);
  bak('1.4.1 kaydı açılınca adanın altına bir mağara eklenir (cevheriyle); yapılar, eşyalar eksiksiz', r.ok && !r.s15 && Array.isArray(r.magara) && r.cevher > 10 && r.yapi && r.esya, JSON.stringify(r));
  // 1.5 kaydı 1.4.1'de açılır: cevher ve tavşan düşer, hata çıkmaz
  const v15 = await F(() => { const F = __fanus; F.yuruyenBirak(F.Y_TAVSAN, 30, 30, 15, 1); return JSON.parse(JSON.stringify(F.durum())); });
  const r14 = await s14.evaluate(v => { const F = __fanus, N = F.NX * F.NY * F.NZ, ok = F.yukle(v); let cevher = 0; for (let i = 0; i < N; i++) if (F.g[i] > 33) cevher++; F.kare(16.7); return { ok, cevher, gl: F.ciz() }; }, v15);
  bak('1.5 kaydı 1.4.1\'de açılır: cevher küpleri ve tavşan düşer, hata çıkmaz', r14.ok && r14.cevher === 0 && r14.gl === 0 && hata14.length === 0, JSON.stringify(r14) + ' ' + hata14.slice(0, 2).join(' | '));
  await s14.close();
}

console.log('\nkonsol hataları: ' + hatalar.length + (hatalar.length ? '\n' + hatalar.slice(0, 8).join('\n') : ''));
console.log(`\nyeni15: ${gecen} geçti, ${kalan} kaldı`);
await b.close();
process.exit(kalan || hatalar.length ? 1 : 0);
