// 1.4.1: şezlongda uzanma (yüz ayak ucuna, gövde sırtlığa yaslanır), "Uzan" ipucu, yenilikler yazısı.

// Kullanım: node test2/yeni141.mjs [sayfa]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const SAYFA = process.argv[2] || '/home/claude/fanus/dist/Fanus.html';
const BOLUM = process.env.BOLUM || '';      // yalnızca bu bölümler (virgülle): arayuz,sezlong
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const bag = await b.newContext({ viewport: { width: 1100, height: 720 }, deviceScaleFactor: 1 });
await bag.addInitScript(() => { try { if (!localStorage.getItem('fanus3b.tercih')) localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: Array.from({ length: 52 }, (_, n) => n), gordu: 1, surum: '1.4.1' })); } catch (_) {} });
const s = await bag.newPage();
const hatalar = [];
let gecen = 0, kalan = 0, r;
const bak = (ad, kosul, ek = '') => { if (kosul) gecen++; else kalan++; console.log((kosul ? '  ✓ ' : '  ✗ ') + ad + (ek ? '  ' + ek : '')); };
s.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
s.on('pageerror', e => hatalar.push('HATA: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]));
const F = (f, a) => s.evaluate(f, a);
const bolum = ad => !BOLUM || BOLUM.split(',').includes(ad);

// Düz deneme alanı: taban taş, en üst kat (y = 14) kum. Köylü, hayvan, yapı, eşya yok.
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
      g[i] = y > 14 ? 0 : y < 14 ? 4 : 2; d[i] = 0;
    }
    F.benEv(null); F.gecmisSil && F.gecmisSil();
    F.ayarla({ zamanAkar: false, gun: .45, havaAcik: false });
    F.uyandir();
    // Çizilen kutuların merkezleri, eşyanın yerel ekseninde (x enine, z boyuna, y tabandan yukarı)
    window.__yerelKutu = (o, kutular) => {
      const yon = o.yon & 3, en = F.ESYA_T[o.k].en || [1, 1];
      return kutular.map(k => {
        const dx = k[0] - o.x, dz = k[2] - o.z, y = k[1] - o.y;
        // dünya → yerel (donYon'un tersi; ayak izi yöne göre döner)
        const a = yon === 0 ? [dx, dz] : yon === 1 ? [dz, en[1] - dx] : yon === 2 ? [en[0] - dx, en[1] - dz] : [en[0] - dz, dx];
        return [a[0], y, a[1]];
      });
    };
  });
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
    for (let q = 0; q < 160 && !/Şezlonga/.test(yazi); q++) { await sg.waitForTimeout(250); yazi = await sg.evaluate(() => { const e = document.getElementById('bildiri'); return e ? e.textContent : ''; }).catch(() => ''); }
    const surumYazi = await sg.evaluate(() => document.getElementById('surum').textContent).catch(() => '');
    const yardim = await sg.evaluate(() => document.body.innerHTML.includes('otur, şezlonga uzan, yat')).catch(() => false);
    await bg.close();
    return { yazi, surumYazi, yardim };
  };
  r = await ac('1.4.0');
  bak('1.4.0\'dan gelene yalnızca şezlong yazısı (1.4 yazısı yinelenmez)', /Fanus 1\.(4\.1|[5-9]\.\d)/.test(r.yazi) && /Şezlonga artık uzanılır/.test(r.yazi) && !/bir küp yükseldi/.test(r.yazi), r.yazi.slice(0, 200));
  bak('sürüm etiketi 1.4.1 ya da sonrası; yardımda "şezlonga uzan"', /1\.(4\.1|[5-9]\.\d)/.test(r.surumYazi) && r.yardim, r.surumYazi);
  r = await ac('1.3.0');
  bak('1.3\'ten gelene 1.4 yazısı ve şezlong yazısı birlikte', /bir küp yükseldi/.test(r.yazi) && /söndürür\. Şezlonga artık uzanılır/.test(r.yazi) && !/dört odalı/.test(r.yazi), r.yazi.slice(-200));
}

/* ================= Şezlong ================= */
if (bolum('sezlong')) {
  console.log('\n— Şezlong —');
  await kur();
  // Oyna: şezlongun yanında ipucu Uzan, sandalyenin yanında Otur
  r = await F(() => {
    const F = __fanus, E = F.ESYA_NO;
    const sez = F.nesneKoy(E.sezlong, 30, 15, 30, 0), san = F.nesneKoy(E.sandalye, 40, 15, 30, 0);
    F.oyna();
    const k = F.kontrol();
    k.px = 31.6; k.pz = 31.3; k.py = k.sy = 15; F.kare(16.7);
    const a = F.yonetIsNe();
    k.px = 41.4; k.pz = 30.5; F.kare(16.7);
    const b = F.yonetIsNe();
    return { sez: !!sez, san: !!san, a: a && a.ad, b: b && b.ad, nokta: F.ESYA_T[E.sezlong].otur[0], uzan: F.ESYA_T[E.sezlong].uzan };
  });
  bak('şezlongun yanında ipucu "Uzan", sandalyenin yanında "Otur"', r.a === 'Uzan' && r.b === 'Otur', JSON.stringify(r));
  bak('şezlongun oturma noktası sırtlığa yakın (boyuna .82), yaslanma açısı 1 radyan', r.nokta.join() === '0.5,0.32,0.82' && r.uzan === 1, JSON.stringify(r.nokta));

  // Dört yönde: E ile uzanınca yüz ayak ucuna, gövde sırtlığa yaslanır; baş sırtlık ucunda, beden şezlong boyunca, alçakta
  r = await F(() => {
    const F = __fanus, E = F.ESYA_NO, T = F.ESYA_T[E.sezlong], out = [];
    for (let yon = 0; yon < 4; yon++) {
      const o = F.nesneKoy(E.sezlong, 20 + yon * 5, 15, 40, yon), k = F.kontrol(), c = k.c;
      const p = F.nesneNokta(o, T.otur[0]);
      k.px = p[0] + 1.2; k.pz = p[2]; k.py = k.sy = 15; F.kare(16.7);
      F.yonetOtur('otur', { o, p });
      for (let n = 0; n < 30; n++) F.kare(16.7);
      const ayak = [[0, 1], [-1, 0], [0, -1], [1, 0]][yon], bakis = [Math.cos(c.yon), Math.sin(c.yon)];
      const yer = __yerelKutu(o, F.kutular(() => F.koyluCiz(c, 0)));
      let ust = yer[0];
      for (const q of yer) if (q[1] > ust[1]) ust = q;
      const zs = yer.map(q => q[2]), xs = yer.map(q => q[0]);
      out.push({ yon, durum: c.durum, otur: !!k.otur, bakis: Math.abs(bakis[0] - ayak[0]) < .01 && Math.abs(bakis[1] - ayak[1]) < .01, basZ: +ust[2].toFixed(2), basY: +ust[1].toFixed(2), boy: +(Math.max(...zs) - Math.min(...zs)).toFixed(2), yuk: +Math.max(...yer.map(q => q[1])).toFixed(2), ic: Math.min(...xs) > -.15 && Math.max(...xs) < 1.15 && Math.min(...zs) > -.2 && Math.max(...zs) < 2.05 });
      F.yonetKalk();
    }
    return out;
  });
  bak('dört yönde E ile uzanır: oturur (durum 2), yüzü ayak ucuna döner', r.every(q => q.durum === 2 && q.otur && q.bakis), JSON.stringify(r.map(q => [q.yon, q.durum, q.bakis])));
  bak('baş sırtlık ucunda (boyuna .55\'ten önce), beden şezlong boyunca (≥ 1,2), en yüksek kutu tabandan 1,2\'den alçak (sandalyede dik otururken 1,7); hepsi şezlongun üstünde', r.every(q => q.basZ < .55 && q.boy >= 1.2 && q.yuk < 1.2 && q.ic), JSON.stringify(r.map(q => [q.basZ, q.boy, q.yuk, q.ic])));

  // Kalk: E bir daha (ya da yonetKalk) ayağa kaldırır, uzandığın yerin yanına döner
  r = await F(() => {
    const F = __fanus, E = F.ESYA_NO, T = F.ESYA_T[E.sezlong], k = F.kontrol(), c = k.c;
    const o = F.koy().nesneler.find(q => q.k === E.sezlong && q.x === 30 && q.z === 30), p = F.nesneNokta(o, T.otur[0]);
    k.px = p[0] + 1.3; k.pz = p[2]; k.py = k.sy = 15; F.kare(16.7);
    const once = [k.px, k.pz];
    F.yonetOtur('otur', { o, p }); for (let n = 0; n < 5; n++) F.kare(16.7);
    const uzandi = c.durum === 2 && !!c.pozO;
    F.yonetKalk(); for (let n = 0; n < 5; n++) F.kare(16.7);
    return { uzandi, kalkti: !k.otur && !c.poz && c.durum !== 2, geri: Math.hypot(k.px - once[0], k.pz - once[1]) < .6 };
  });
  bak('Kalk: ayağa kalkar, uzanmadan önceki yerine döner', r.uzandi && r.kalkti && r.geri, JSON.stringify(r));

  // Senin karakterin uzanınca sırt çantası çizilmez (sırtlığa gömülmesin); oyundan çıkınca şezlongda uzanık kalır
  r = await F(() => {
    const F = __fanus, E = F.ESYA_NO, T = F.ESYA_T[E.sezlong], k = F.kontrol(), c = k.c;
    const o = F.koy().nesneler.find(q => q.k === E.sezlong && q.x === 30 && q.z === 30), p = F.nesneNokta(o, T.otur[0]);
    const san = F.koy().nesneler.find(q => q.k === E.sandalye), ps = F.nesneNokta(san, F.ESYA_T[E.sandalye].otur[0]);
    k.px = ps[0] + 1; k.pz = ps[2]; F.kare(16.7);
    F.yonetOtur('otur', { o: san, p: ps }); for (let n = 0; n < 5; n++) F.kare(16.7);
    const sandalye = F.kutular(() => F.koyluCiz(c, 0)), sanYer = __yerelKutu(san, sandalye);
    const sanYon = Math.abs(Math.cos(c.yon) - 0) < .01 && Math.abs(Math.sin(c.yon) + 1) < .01;      // sandalyede öne (yerel −z) bakar
    F.yonetKalk(); for (let n = 0; n < 5; n++) F.kare(16.7);
    k.px = p[0] + 1.2; k.pz = p[2]; F.kare(16.7);
    F.yonetOtur('otur', { o, p }); for (let n = 0; n < 5; n++) F.kare(16.7);
    const sez = F.kutular(() => F.koyluCiz(c, 0)).length;
    F.yonetBitir(); for (let n = 0; n < 20; n++) F.kare(16.7);
    return { sandalye: sandalye.length, sez, sanYuk: +Math.max(...sanYer.map(q => q[1])).toFixed(2), sanYon, kaldi: c.durum === 2 && c.pozO === o && Math.abs(Math.sin(c.yon) - 1) < .01 };
  });
  bak('sandalyede eskisi gibi dik oturur, öne bakar; senin çantan da çizilir', r.sanYon && r.sanYuk > 1.35, JSON.stringify(r));
  bak('şezlongda senin sırt çantan çizilmez (çanta ve askılar 5 kutu; düz bacaklar 2 kutu az: 7 eksik)', r.sandalye - r.sez === 7, JSON.stringify([r.sandalye, r.sez]));
  bak('oyundan çıkınca karakterin şezlongda uzanık kalır, yüzü ayak ucuna', r.kaldi, JSON.stringify(r));

  // Köylü: şezlonga varınca uzanır; kadın (etekli) ve çocuk da şezlongun üstünde kalır
  r = await F(() => {
    const F = __fanus, E = F.ESYA_NO, T = F.ESYA_T[E.sezlong], out = [];
    const kim = [{ cins: 0, yas: 60 * 60 * 20 }, { cins: 1, yas: 60 * 60 * 20 }, { cins: 1, yas: 60 * 60 * 2 }];
    kim.forEach((q, n) => {
      const yon = (n + 1) & 3, o = F.nesneKoy(E.sezlong, 22 + n * 6, 15, 22, yon), p = F.nesneNokta(o, T.otur[0]);
      const c = F.yuruyenBirak(0, o.x + 3, o.z + 3, 15, n + 2);
      c.cins = q.cins; c.yas = q.yas; c.durum = 0; c.yol = []; c.hed = { tip: 'otur', o, p }; c.bekle = 0; c.sure = 0;
      for (let f = 0; f < 6; f++) F.canlilar();
      const ayak = [[0, 1], [-1, 0], [0, -1], [1, 0]][yon];
      for (let f = 0; f < 40; f++) F.kare(16.7);
      const yer = __yerelKutu(o, F.kutular(() => F.koyluCiz(c, 0))), zs = yer.map(q => q[2]), xs = yer.map(q => q[0]);
      let ust = yer[0];
      for (const q of yer) if (q[1] > ust[1]) ust = q;
      out.push({ n, oturdu: c.durum === 2 && c.pozO === o, bakis: Math.abs(Math.cos(c.yon) - ayak[0]) < .01 && Math.abs(Math.sin(c.yon) - ayak[1]) < .01, basZ: +ust[2].toFixed(2), yuk: +Math.max(...yer.map(q => q[1])).toFixed(2), ic: Math.min(...xs) > -.15 && Math.max(...xs) < 1.15 && Math.min(...zs) > -.2 && Math.max(...zs) < 2.05 });
    });
    return out;
  });
  bak('köylü (adam, kadın, çocuk) şezlonga varınca uzanır, yüzü ayak ucuna; başı sırtlıkta, bedeni şezlongun üstünde', r.every(q => q.oturdu && q.bakis && q.basZ < .6 && q.yuk < 1.2 && q.ic), JSON.stringify(r));
  r = await F(() => __fanus.ciz());
  bak('uzananlarla çizim hatasız', r === 0, String(r));
}

console.log('\n' + (kalan ? '✗ ' : '✓ ') + gecen + ' geçti, ' + kalan + ' kaldı' + (hatalar.length ? '; sayfa hataları: ' + hatalar.slice(0, 5).join(' | ') : ''));
await b.close();
process.exit(kalan || hatalar.length ? 1 : 0);
