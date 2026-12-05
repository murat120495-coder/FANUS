// 1.6.1: büyük adada köy meydanı ve düzgün yerleşim (evlerin dibi gömülmez, senin evinin çevresi açık, mağara ağzı bahçede açılmaz),
// aynı tohum her zaman aynı ada (önceki dünyadan kalan sayaçlar sıfırlanır), küçük adada yerleşim 1.6.0 ile bire bir aynı,
// balon basamak ve duvar dibinden gerçek Boşluk tuşuyla yükselir (üstü kapalıysa söyler), yengeç küçüldü, yenilikler yazısı.
// Kullanım: node test2/yeni161.mjs [sayfa]      BOLUM=arayuz,ada,ayni,kucuk,balon,yengec ile yalnızca bazı bölümler
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const SAYFA = process.argv[2] || '/home/claude/fanus/dist/Fanus.html';
const ADRES = 'file://' + SAYFA;
const BOLUM = process.env.BOLUM || '';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const hatalar = [];
let gecen = 0, kalan = 0;
const bak = (ad, kosul, ek = '') => { if (kosul) gecen++; else kalan++; console.log((kosul ? '  ✓ ' : '  ✗ ') + ad + (ek ? '  ' + ek : '')); };
const bolum = ad => !BOLUM || BOLUM.split(',').includes(ad);
const TERCIH = surum => JSON.stringify({ kalite: 0, elle: 1, kesif: Array.from({ length: 70 }, (_, n) => n), gordu: 1, surum });
const bekle = ms => new Promise(c => setTimeout(c, ms));
async function baglam(tercih) {
  const bg = await b.newContext({ viewport: { width: 1100, height: 720 }, deviceScaleFactor: 1 });
  await bg.addInitScript(t => { try { if (localStorage.getItem('fanus3b.tercih') === null) localStorage.setItem('fanus3b.tercih', t); } catch (_) {} }, tercih);
  const s = await bg.newPage();
  s.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  s.on('pageerror', e => hatalar.push('HATA: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]));
  return { bg, s };
}
async function sinama(hash) {
  const { bg, s } = await baglam(TERCIH('1.6.1'));
  await s.goto(ADRES + hash);
  await s.waitForFunction(() => window.__fanus && __fanus.say().yuz > 0, null, { timeout: 90000 });
  return { bg, s };
}
const bildiri = s => s.evaluate(() => { const e = document.getElementById('bildiri'); return e && !e.hidden ? e.textContent : ''; }).catch(() => '');

/* ================= Yenilikler (gerçek açılış) ================= */
if (bolum('arayuz')) {
  console.log('\n— Sürüm ve yenilikler —');
  for (const [onceki, bekl] of [['1.6.0', 'yalnızca 1.6.1'], ['1.5.0', '1.6 ile 1.6.1 birlikte']]) {
    const { bg, s } = await baglam(TERCIH(onceki));
    await s.goto(ADRES);
    let yazi = '';
    for (let q = 0; q < 240 && !/Fanus 1\.6\.1/.test(yazi); q++) { await bekle(250); yazi = await bildiri(s); }
    const surum = await s.evaluate(() => document.getElementById('surum').textContent).catch(() => '');
    const yeni = /meydanın çevresine toplanır/.test(yazi) && /Yengeçler küçüldü/.test(yazi) && /balon duvar, basamak dibinden de yükselir/.test(yazi), eski16 = /martılar/.test(yazi) && /postacı/.test(yazi);
    bak(onceki + '’dan gelen: yenilikler ' + bekl + (onceki === '1.6.0' ? ' (1.6’nın yazısı yinelenmez)' : '') + '; sürüm 1.6.1',
      /1\.6\.1/.test(surum) && yeni && (onceki === '1.6.0' ? !eski16 : eski16), JSON.stringify({ surum, yazi: yazi.slice(0, 90) + '…' + yazi.slice(-60) }));
    await bg.close();
  }
}

/* ================= Büyük ada: meydan ve yerleşim ================= */
const TOHUMLAR = [7, 101, 202, 303, 404, 5, 6, 8];
if (bolum('ada')) {
  console.log('\n— Büyük ada (96): köy meydanı, yerleşim —');
  const { bg, s } = await sinama('#test-b96');
  const sonuc = await s.evaluate(tohumlar => tohumlar.map(t => {
    const F = __fanus, NX = F.NX, SY = NX * F.NZ, g = F.g, d = F.d;
    F.yeniDunya(t);
    const M = F.koyMeydan(), Y = F.koy().yapilar, T = q => F.YAPI_T[q.k];
    const evler = Y.filter(q => T(q).yatak && !T(q).oyuncu), evim = Y.find(q => T(q).oyuncu);
    const uz = q => { const o = F.yapiOrta(q); return Math.hypot(o[0] - M[0], o[1] - M[1]); };
    const kuyu = Y.find(q => T(q).k === 'kuyu');
    const o = { t, meydan: !!M, ev: evler.length };
    if (M) {
      o.kuyu = kuyu ? +uz(kuyu).toFixed(1) : 99;
      o.yakin = evler.filter(q => uz(q) <= 22).length; o.enUzak = Math.round(Math.max(...evler.map(uz)));
      o.bakan = evler.filter(q => { const p = F.yapiNokta(q, 'kapi'), c = F.yapiOrta(q); return p && Math.hypot(p[0] - M[0], p[2] - M[1]) < Math.hypot(c[0] - M[0], c[1] - M[1]); }).length;
      o.agac = F.canli().agaclar.filter(a => Math.abs(a.x - M[0]) <= 6 && Math.abs(a.z - M[1]) <= 6).length;
      o.cignenmis = 0;
      for (let z = M[1] - 4; z <= M[1] + 4; z++) for (let x = M[0] - 4; x <= M[0] + 4; x++) { const ty = F.zeminKati(x, z), i = ty * SY + z * NX + x; if (g[i] === 15 && d[i] === 3) o.cignenmis++; }
      // Meydan düz: ortadaki 7×7'de kuyunun dışında yükseklik farkı en çok bir
      const hs = [];
      for (let z = M[1] - 3; z <= M[1] + 3; z++) for (let x = M[0] - 3; x <= M[0] + 3; x++) { const ty = F.zeminKati(x, z); if (F.DOGAL[g[ty * SY + z * NX + x]]) hs.push(ty); }
      o.duz = hs.length ? Math.max(...hs) - Math.min(...hs) : 99;
    }
    // Evlerin dibi (üç küp içinde) kapı düzeyinden iki küp yüksek doğal arazi: gömülü görünüm
    o.gomulu = 0;
    for (const q of Y.filter(q => T(q).yatak || T(q).oyuncu)) {
      const k = F.yapiKutu(q);
      for (let z = k[1] - 3; z < k[3] + 3; z++) for (let x = k[0] - 3; x < k[2] + 3; x++) {
        if (x >= k[0] && x < k[2] && z >= k[1] && z < k[3]) continue;
        const ty = F.zeminKati(x, z);
        if (ty && F.DOGAL[g[ty * SY + z * NX + x]] && ty - q.y >= 2) o.gomulu++;
      }
    }
    // Senin evinin çevresi: ahır, tezgâh gibi yapılar bahçenin dört küp yakınına kurulmaz; mağara ağzı bahçenin üç küp yakınında açılmaz
    const eb = F.evimKutusu(evim);
    o.evimYakin = Y.filter(q => q !== evim && T(q).k !== 'iskele').filter(q => { const k = F.yapiKutu(q); return k[0] < eb[2] + 4 && k[2] > eb[0] - 4 && k[1] < eb[3] + 4 && k[3] > eb[1] - 4; }).map(q => T(q).k);
    const ag = F.magaraAgiz();
    o.magara = !!ag;
    o.magaraUzak = !ag || ag[0] < eb[0] - 3 || ag[0] >= eb[2] + 3 || ag[2] < eb[1] - 3 || ag[2] >= eb[3] + 3;
    return o;
  }), TOHUMLAR);
  for (const o of sonuc) console.log('    ' + JSON.stringify(o));
  const hep = f => sonuc.every(f);
  bak('her adada köy meydanı; kuyu meydanın ortasında (1,5 küp içinde)', hep(o => o.meydan && o.kuyu <= 1.5));
  bak('meydanın ortası düz (7×7’de fark en çok bir küp) ve çiğnenmiş toprak (en az 20 küp); meydanda ağaç yok', hep(o => o.duz <= 1 && o.cignenmis >= 20 && o.agac === 0));
  bak('köyün dört evi var; hepsi meydana 30 küp, en az üçü 22 küp yakın; en az ikisinin önü meydana bakar', hep(o => o.ev === 4 && o.yakin >= 3 && o.enUzak <= 30 && o.bakan >= 2), sonuc.map(o => o.yakin + '/' + o.enUzak).join(' '));
  bak('evlerin dibinde gömülü görünüm yok (her adada en çok 4 küp)', hep(o => o.gomulu <= 4), sonuc.map(o => o.gomulu).join(','));
  bak('senin evinin bahçesinin dört küp yakınına yapı kurulmaz', hep(o => o.evimYakin.length === 0), sonuc.map(o => o.evimYakin.join('+') || '-').join(','));
  bak('her adada mağara var; ağzı senin evinin bahçesinin üç küp yakınında açılmaz', hep(o => o.magara && o.magaraUzak));
  await bg.close();
}

/* ================= Aynı tohum aynı ada ================= */
if (bolum('ayni')) {
  console.log('\n— Aynı tohum, aynı ada —');
  const { bg, s } = await sinama('#test-b96');
  const r = await s.evaluate(() => {
    const F = __fanus, ozet = () => { let h = 0; const g = F.g; for (let i = 0; i < g.length; i++) h = (Math.imul(h, 31) + g[i]) | 0; return h + ' ' + F.koy().yapilar.map(q => F.YAPI_T[q.k].k + q.x + ',' + q.z).join(' '); };
    F.yeniDunya(7); const a = ozet();
    F.yeniDunya(101); for (let n = 0; n < 200; n++) F.kare(16.7);      // arada başka bir dünya, benzetim de bir süre işlesin
    F.yeniDunya(7); const c = ozet();
    return { ayni: a === c, a: a.slice(0, 60), c: c.slice(0, 60) };
  });
  bak('aynı tohum, arada başka dünya açılsa da aynı adayı verir (küpler ve yapılar)', r.ayni, r.ayni ? '' : JSON.stringify(r));
  await bg.close();
}

/* ================= Küçük ada: 1.6.0 ile aynı ================= */
if (bolum('kucuk')) {
  console.log('\n— Küçük ada (64): yerleşim 1.6.0 ile aynı —');
  // 1.6.0'ın ilk açılan dünyası (yapılar: tür@x,z,y,yön)
  const BEKLENEN = {
    7: 'evim2@30,18,15,0 ev@42,38,12,0 kulube@40,49,13,3 kuyu@44,32,13,0 iskele@22,50,10,0 ev@20,24,16,0 ahir@19,39,13,1 tezgah@23,18,16,0',
    101: 'evim2@18,28,15,3 ev@36,39,12,0 kulube@45,30,12,0 kuyu@30,47,11,0 iskele@11,13,10,1 ev@21,19,14,2 ahir@36,19,19,2 agil@29,9,15,0 tezgah@24,43,14,2',
    202: 'evim2@14,23,16,3 ev@37,34,17,3 kulube@19,38,14,3 kuyu@29,43,16,0 iskele@11,11,10,1 ev@27,20,17,2 tezgah@46,32,13,3'
  };
  const { bg, s } = await sinama('#test-b64');
  const r = await s.evaluate(B => Object.keys(B).map(t => { const F = __fanus; F.yeniDunya(+t); return [t, F.koy().yapilar.map(q => F.YAPI_T[q.k].k + '@' + q.x + ',' + q.z + ',' + q.y + ',' + q.yon).join(' '), F.koyMeydan()]; }), BEKLENEN);
  for (const [t, liste, m] of r) bak('tohum ' + t + ': yapılar 1.6.0’dakiyle aynı yerde, meydan yok', liste === BEKLENEN[t] && !m, liste === BEKLENEN[t] ? '' : liste);
  await bg.close();
}

/* ================= Balon: gerçek Boşluk tuşuyla, basamak ve duvar dibinde ================= */
if (bolum('balon')) {
  console.log('\n— Sıcak hava balonu (gerçek tuş) —');
  const { bg, s } = await sinama('#test-b96');
  for (const [ad, uz, yuk, cati] of [['açık yerde', 0, 0, 0], ['iki küp ötede iki küplük basamak', 2, 2, 0], ['üç küp ötede üç küplük duvar', 3, 3, 0], ['bir küp ötede bir küplük basamak', 1, 1, 0], ['bir küp ötede beş küplük duvar', 1, 5, 0], ['altı küp üstünde dam', 0, 0, 6]]) {
    const r0 = await s.evaluate(([uz, yuk, cati]) => {
      const F = __fanus, NX = F.NX, SY = NX * F.NZ, g = F.g;
      F.yeniDunya(7); F.ayarla({ gun: .45, zamanAkar: false });
      const bal = F.koy().nesneler.find(o => F.ESYA_T[o.k].k === 'balon');
      if (!bal) return { bin: false };
      const x = bal.x, y = bal.y, z = bal.z;
      if (uz) for (let dz = -2; dz <= 2; dz++) for (let dy = 0; dy < yuk; dy++) g[(y + dy) * SY + (z + dz) * NX + x + uz] = 4;
      if (cati) for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) g[(y + cati) * SY + (z + dz) * NX + x + dx] = 4;
      F.oyna();
      const k = F.kontrol();
      const yer = [[-1, 0], [0, 1], [0, -1]].map(([dx, dz]) => [x + dx, z + dz]).find(([xx, zz]) => F.yonetBos(xx + .5, y, zz + .5, 2, false));
      k.px = yer[0] + .5; k.py = k.sy = y; k.pz = yer[1] + .5; k.ox = k.px; k.oy = k.py; k.oz = k.pz;
      F.yonetIs();
      return { bin: !!k.balon, y0: k.balon && k.balon.y };
    }, [uz, yuk, cati]);
    await s.evaluate(() => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); });
    await s.keyboard.down(' ');
    const r = await s.evaluate(() => { const k = __fanus.kontrol(), b = k.balon; if (!b) return { y: 0 }; for (let n = 0; n < 60 * 6; n++) __fanus.kare(16.7); const e = document.getElementById('bildiri'); return { y: b.y, uyari: !!b.uyardi, bildiri: e && !e.hidden ? e.textContent : '' }; });
    await s.keyboard.up(' ');
    const yuk_ = r0.bin ? r.y - r0.y0 : 0;
    if (cati) bak('balon: ' + ad + ' → yükselemez, “üstü kapalı” diye söyler', r0.bin && yuk_ < 6 && r.uyari && /üstü kapalı/.test(r.bildiri), JSON.stringify({ bindi: r0.bin, yukseldi: +yuk_.toFixed(1), bildiri: r.bildiri.slice(0, 60) }));
    else bak('balon: ' + ad + ' → Boşlukla altı saniyede en az beş küp yükselir', r0.bin && yuk_ >= 5 && !r.uyari, JSON.stringify({ bindi: r0.bin, yukseldi: +yuk_.toFixed(1) }));
    await s.evaluate(() => { __fanus.yonetBitir && __fanus.yonetBitir(); }).catch(() => {});
  }
  await bg.close();
}

/* ================= Yengeç ================= */
if (bolum('yengec')) {
  console.log('\n— Yengeç —');
  const { bg, s } = await sinama('#test-b96');
  const m = await s.evaluate(() => __fanus.YENGEC_M);
  bak('yengecin ölçeği küçüldü (1,5 → 1’in altında)', m > .5 && m < 1, String(m));
  await bg.close();
}

if (hatalar.length) console.log('\nSayfa hataları:\n  ' + [...new Set(hatalar)].slice(0, 8).join('\n  '));
bak('sayfada hata yok', !hatalar.length);
console.log(`\n${gecen} geçti, ${kalan} kaldı`);
await b.close();
process.exit(kalan ? 1 : 0);
