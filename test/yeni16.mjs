// 1.6: büyük ada ve boy geçişleri (yeni ada 96, eski dünya 64'te kalır; boy değişince sayfa bir kez yeniden açılır; pencere adındaki yedek),
// arayüz (sürüm, yenilikler, yardım, keşifler, çekmecede balon), yeni adada 1.6'nın şeyleri (posta kutuları, balon, meslekler, martı, sincap, iki göl),
// kayıt (yuva, gömü, meslek, mektup; 64'lük 1.6 kaydı 1.5'te açılır), 96'da çizim ve hız.
// Kullanım: node test2/yeni16.mjs [sayfa]      BOLUM=arayuz,boy,ada,balon,kayit,hiz ile yalnızca bazı bölümler
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { readFileSync } from 'node:fs';
const SAYFA = process.argv[2] || '/home/claude/fanus/dist/Fanus.html';
const ESKI = process.env.ESKI || new URL('./eski/Fanus-1.5.0.html', import.meta.url).pathname;
const BOLUM = process.env.BOLUM || '';
const ADRES = 'file://' + SAYFA;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const hatalar = [];
let gecen = 0, kalan = 0, r;
const bak = (ad, kosul, ek = '') => { if (kosul) gecen++; else kalan++; console.log((kosul ? '  ✓ ' : '  ✗ ') + ad + (ek ? '  ' + ek : '')); };
const bolum = ad => !BOLUM || BOLUM.split(',').includes(ad);
const TERCIH = surum => JSON.stringify({ kalite: 0, elle: 1, kesif: Array.from({ length: 70 }, (_, n) => n), gordu: 1, surum });
const bekle = ms => new Promise(c => setTimeout(c, ms));

// Yeni bir tarayıcı bağlamı: verilen yerel depo anahtarları, yoksa bir kez yazılır (sayfa yeniden açılınca üstüne yazılmaz). Sayfanın kaç kez yüklendiği sayılır.
async function baglam(ilk = {}) {
  const bg = await b.newContext({ viewport: { width: 1100, height: 720 }, deviceScaleFactor: 1 });
  await bg.addInitScript(ilk => { try { for (const [k, v] of Object.entries(ilk)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v); } catch (_) {} }, ilk);
  // Her açılışta: depodaki boy (konsola) ve okunması için duyuruların günlüğü (bildirim kısa sürede değişebilir)
  await bg.addInitScript(() => {
    try { console.log('DEPO_BOY:' + localStorage.getItem('fanus3b.boy')); } catch (_) {}
    window.__duyurular = [];
    document.addEventListener('DOMContentLoaded', () => { const e = document.getElementById('duyuru'); if (e) { if (e.textContent) window.__duyurular.push(e.textContent); new MutationObserver(() => window.__duyurular.push(e.textContent)).observe(e, { childList: true, characterData: true, subtree: true }); } });
  });
  const s = await bg.newPage();
  s.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  s.on('pageerror', e => hatalar.push('HATA: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]));
  s.yukleme = 0; s.on('load', () => { s.yukleme++; });
  s.depoBoy = []; s.on('console', m => { const t = m.text(); if (t.startsWith('DEPO_BOY:')) s.depoBoy.push(t.slice(9)); });
  return { bg, s };
}
// Sınama kipindeki sayfa verilen boyla açılıp dünyayı çizene dek bekle (arada yeniden açılabilir)
async function hazir(s, nx, sure = 90000) {
  const t0 = Date.now();
  while (Date.now() - t0 < sure) {
    const ok = await s.evaluate(nx => { if (!window.__fanus || __fanus.NX !== nx) return false; const y = __fanus.say(); return y.yuz > 0 || (y.yapi === 0 && y.tik > 30); }, nx).catch(() => false);      // boş fanusta yüz yok
    if (ok) { await bekle(400); return true; }
    await bekle(200);
  }
  return false;
}
// Sayfayı başlatan bir işlem (yeniden açılabilir): hata yutulur
const tetikle = (s, f, a) => s.evaluate(f, a).catch(() => {});
const depoOku = (s, ad) => s.evaluate(ad => { try { return JSON.parse(localStorage.getItem('fanus3b.dunya.' + ad)); } catch (_) { return null; } }, ad).catch(() => null);
const dunyalar = s => s.evaluate(() => { const o = []; for (let k = 0; k < localStorage.length; k++) { const a = localStorage.key(k); if (a.startsWith('fanus3b.dunya.')) o.push(a.slice(14)); } return o.sort(); }).catch(() => null);
const bildiri = s => s.evaluate(() => { const e = document.getElementById('bildiri'); return e && !e.hidden ? e.textContent : ''; }).catch(() => '');

// 1.5.0'da (sınama kipinde) bir ada kurup kaydını al
async function eskiKayit(tohum) {
  const { bg, s } = await baglam({ 'fanus3b.tercih': TERCIH('1.5.0') });
  await s.goto('file://' + ESKI + '#test');
  await s.waitForFunction(() => window.__fanus && window.__fanus.say().yuz > 0, null, { timeout: 60000 });
  const j = await s.evaluate(t => { __fanus.yeniDunya(t); return JSON.stringify(__fanus.durum()); }, tohum);
  await bg.close();
  return j;
}

/* ================= Arayüz ve 1.5'ten geçiş (sınama kipi dışında, gerçek açılış) ================= */
if (bolum('arayuz')) {
  console.log('\n— Arayüz ve 1.5’ten geçiş —');
  const k15 = await eskiKayit(4242), v15 = JSON.parse(k15);
  // 1.5'ten gelen: açık dünyası 64. Sayfa önce 96 kurulur, kaydın boyunu görüp bir kez #b64 ile yeniden açılır; dünyanın üstüne yazılmaz.
  {
    const { bg, s } = await baglam({ 'fanus3b.tercih': TERCIH('1.5.0'), 'fanus3b.ayar': JSON.stringify({ dunya: 'Dünya 1', fps: 30 }), 'fanus3b.dunya.Dünya 1': k15 });
    await s.goto(ADRES);
    let yazi = '';
    for (let q = 0; q < 240 && !/Fanus 1\.6\.\d/.test(yazi); q++) { await bekle(250); yazi = await bildiri(s); }
    const ilk = await s.evaluate(() => ({ hash: location.hash, boy: localStorage.getItem('fanus3b.boy'), ad: document.getElementById('dunyaAd').textContent, surum: document.getElementById('surum').textContent, kesif: document.getElementById('kesifSay').textContent,
      yardim: ['Büyük ada (1.6)', 'Kıyı (1.6)', 'Sincap (1.6)', 'Postacı, bekçi (1.6)', 'Sıcak hava balonu (1.6)'].filter(t => document.body.innerHTML.includes(t)).length })).catch(e => ({ hata: e.message }));
    bak('1.5’ten gelen 64’lük dünya: sayfa bir kez #b64 ile yeniden açılır, dünya 64’te açılır, boy yerel depoya yazılır', s.yukleme === 2 && ilk.hash === '#b64' && ilk.boy === '64' && ilk.ad === 'Dünya 1', JSON.stringify({ yukleme: s.yukleme, ...ilk, yardim: undefined, surum: undefined }));
    bak('yenilikler yalnızca 1.6 yazısı; eski dünyaya “eski boyunda kalır” ve balonun Eşyalar’da olduğu yazılır', /Fanus 1\.6\.\d/.test(yazi) && /bu dünyan eski boyunda kalır/.test(yazi) && /Eşyalar’daki sıcak hava balonunu bir tepeye koy/.test(yazi) && /martılar/.test(yazi) && /postacı/.test(yazi) && !/Fırtına çıkar/.test(yazi) && !/Tepedeki sıcak/.test(yazi), yazi.slice(0, 200));
    bak('sürüm 1.6.x; yardımda beş yeni başlık; keşif sayacı 70 üzerinden', /1\.6\.\d/.test(ilk.surum) && ilk.yardim === 5 && /\/70$/.test(ilk.kesif), JSON.stringify({ surum: ilk.surum, yardim: ilk.yardim, kesif: ilk.kesif }));
    // Kendiliğinden kayıt (sekiz saniyede bir): dünya 64'te kalır, yapıları yerinde, başka dünya açılmaz
    await bekle(10000);
    const d1 = await depoOku(s, 'Dünya 1'), adlar = await dunyalar(s);
    bak('kendiliğinden kayıtta dünya 64 kalır, yapıları ve eşyaları yerinde; başka dünya kurulmaz', d1 && d1.nx === 64 && d1.z > v15.z && d1.yp.length === v15.yp.length && d1.ns.length >= v15.ns.length - 2 && adlar.join() === 'Dünya 1', JSON.stringify({ nx: d1 && d1.nx, yeni: d1 && d1.z > v15.z, yp: [d1 && d1.yp.length, v15.yp.length], ns: [d1 && d1.ns.length, v15.ns.length], adlar }));
    // Adres çubuğundan yeniden (#'siz): yerel depodaki boyla (64) açılır, bir daha yeniden açılmaz
    const y0 = s.yukleme, d0 = s.depoBoy.length;
    await s.goto(ADRES); await bekle(4500);
    const iki = await s.evaluate(() => ({ hash: location.hash, ad: document.getElementById('dunyaAd').textContent })).catch(e => ({ hata: e.message }));
    // Bu tarayıcıda (file://) yerel depo sayfa açılırken ara sıra eski döner: boy kaydı görünmezse sayfa 96 açılıp kaydı görünce bir kez 64’e geçer (doğru davranış)
    const gordu = s.depoBoy[d0];
    bak('sonraki açılış doğrudan 64’le: yeniden açılma yok' + (gordu === '64' ? '' : ' (depo eski döndü: bir kez 64’e geçmesi beklenir)'), iki.ad === 'Dünya 1' && (gordu === '64' ? s.yukleme === y0 + 1 && iki.hash === '' : s.yukleme === y0 + 2 && iki.hash === '#b64'), JSON.stringify({ yukleme: s.yukleme - y0, depodakiBoy: gordu, ...iki }));
    await bg.close();
  }
  // 1.5'ten gelen ama kayıtlı dünyası yok: yeni ada 96'da kurulur; yenilikler balonun tepede olduğunu yazar
  {
    const { bg, s } = await baglam({ 'fanus3b.tercih': TERCIH('1.5.0') });
    await s.goto(ADRES);
    let yazi = '';
    for (let q = 0; q < 240 && !/Fanus 1\.6\.\d/.test(yazi); q++) { await bekle(250); yazi = await bildiri(s); }
    bak('kayıtsız açılış 96’da (yeniden açılma yok); yenilikler “Tepedeki sıcak hava balonuna” der, “eski boyunda” demez', s.yukleme === 1 && /Tepedeki sıcak hava balonuna/.test(yazi) && !/eski boyunda/.test(yazi) && (await s.evaluate(() => localStorage.getItem('fanus3b.boy'))) === '96', JSON.stringify({ yukleme: s.yukleme }) + ' ' + yazi.slice(0, 120));
    await bg.close();
  }
  // İlk kez açan: hoş geldin; ada 96, kayıt 96
  {
    const { bg, s } = await baglam({});
    await s.goto(ADRES);
    let yazi = '';
    for (let q = 0; q < 240 && !/Hoş geldin/.test(yazi); q++) { await bekle(250); yazi = await bildiri(s); }
    await bekle(9000);
    const d1 = await depoOku(s, 'Dünya 1');
    bak('ilk açılış: hoş geldin; ada 96 kurulur ve 96 kaydedilir (yapı sayısı 64’lükten çok)', /Hoş geldin/.test(yazi) && s.yukleme === 1 && d1 && d1.nx === 96 && d1.ny === 56 && d1.yp.length > v15.yp.length, JSON.stringify({ yukleme: s.yukleme, nx: d1 && d1.nx, yp: d1 && d1.yp.length, yp15: v15.yp.length }));
    await bg.close();
  }
}

/* ================= Boy geçişleri (sınama kipi; düğmelerle) ================= */
if (bolum('boy')) {
  console.log('\n— Boy geçişleri —');
  const { bg, s } = await baglam({ 'fanus3b.tercih': TERCIH('1.6.1') });
  await s.goto(ADRES + '#test');
  bak('sınama kipi #test: 64', await hazir(s, 64));
  // Dünya 1 (64): havada üç taş işaret
  r = await s.evaluate(() => {
    const F = __fanus, SY = F.NX * F.NZ;
    F.yeniDunya(77);
    window.__isaret = [[30, 32], [31, 32], [32, 32]].map(([x, z]) => { let y = 36; while (!F.ic[y * SY + z * F.NX + x]) y--; return y * SY + z * F.NX + x; });
    for (const i of __isaret) F.g[i] = 4;
    F.kaydet();
    return { dunya: F.say().dunya, yp: F.koy().yapilar.length, isaret: __isaret };
  });
  const I64 = r.isaret;      // işaretin yeri Node'da tutulur (yerel depoya güvenilmez)
  const isaret64 = () => s.evaluate(I => I.every(i => __fanus.g[i] === 4), I64).catch(() => false);
  // Yeni ada (96 istenir): istek yazılır, sayfa #test-b96 ile açılır, ada orada kurulur
  let y0 = s.yukleme;
  await tetikle(s, () => { window.__yeniBoy = 96; document.getElementById('dunyaAda').click(); });
  bak('Yeni ada (96): sayfa yeniden açılır', await hazir(s, 96));
  r = await s.evaluate(() => {
    const F = __fanus, k = n => { try { return JSON.parse(localStorage.getItem('fanus3b.dunya.' + n)); } catch (_) { return null; } }, d1 = k('Dünya 1'), d2 = k('Dünya 2');
    return { ny: F.NY, dunya: F.say().dunya, hash: location.hash, istek: window.__acilis && window.__acilis.istek, d1: d1 && d1.nx, d2: d2 && d2.nx, yapi: F.say().yapi, koylu: F.say().koylu, bildiri: document.getElementById('bildiri').textContent, yedek: (window.name || '').slice(0, 24) };
  });
  bak('yeni ada 96’da “Dünya 2” adıyla kurulur (istek adreste gelir, adresten silinir), hemen 96 kaydedilir; köy var', s.yukleme === y0 + 1 && r.ny === 56 && r.dunya === 'Dünya 2' && r.hash === '#test-b96' && r.istek && r.istek.yeni === 'Dünya 2' && r.d2 === 96 && r.yapi >= 3 && r.koylu >= 4, JSON.stringify(r));
  bak('64’lük Dünya 1 kaydı yerinde, üstüne yazılmadı', r.d1 === 64 && /Dünya 2 açıldı: yeni bir ada/.test(r.bildiri) && r.yedek.startsWith('fanus3b.yedek:"Dünya 2"'), JSON.stringify({ d1: r.d1, bildiri: r.bildiri.slice(0, 60), yedek: r.yedek }));
  // Dünyalar panelinden Dünya 1 (64): sayfa #test-b64 ile açılır; açıldığı yazılır
  y0 = s.yukleme;
  await tetikle(s, () => { __fanus.panelAc('dunyalar'); [...document.querySelectorAll('.dunya-satir')].find(b => b.textContent.includes('Dünya 1')).click(); });
  bak('Dünyalar’dan 64’lük dünya: sayfa yeniden açılır', await hazir(s, 64));
  r = await s.evaluate(() => ({ dunya: __fanus.say().dunya, hash: location.hash, istek: window.__acilis && window.__acilis.istek, boy: localStorage.getItem('fanus3b.boy'), duyuru: (window.__duyurular || []).join(' | ') }));
  const is64 = await isaret64();
  bak('Dünya 1 64’te açılır (istek adreste), işaret taşları yerinde, “Dünya 1 açıldı.” yazılır', s.yukleme === y0 + 1 && r.dunya === 'Dünya 1' && r.hash === '#test-b64' && is64 && r.istek && r.istek.ac === 'Dünya 1' && r.boy === '64' && /Dünya 1 açıldı\./.test(r.duyuru), JSON.stringify({ ...r, isaret: is64, yukleme: s.yukleme - y0 }));
  // Boş fanus (96): boş, adı Dünya 3
  y0 = s.yukleme;
  await tetikle(s, () => { window.__yeniBoy = 96; document.getElementById('dunyaBos').click(); });
  bak('Boş fanus (96): sayfa yeniden açılır', await hazir(s, 96));
  r = await s.evaluate(() => ({ dunya: __fanus.say().dunya, yapi: __fanus.say().yapi, esya: __fanus.say().esya, koylu: __fanus.say().koylu, bildiri: document.getElementById('bildiri').textContent }));
  bak('boş fanus 96’da: yapı, eşya, köylü yok; “boş bir fanus” yazılır', s.yukleme === y0 + 1 && r.dunya === 'Dünya 3' && r.yapi === 0 && r.esya === 0 && r.koylu === 0 && /Dünya 3 açıldı: boş bir fanus/.test(r.bildiri), JSON.stringify(r));
  // Aynı boyda yeni ada: sayfa yeniden açılmaz
  y0 = s.yukleme;
  await s.evaluate(() => { window.__ayni = 1; document.getElementById('dunyaAda').click(); });
  await bekle(1500);
  r = await s.evaluate(() => ({ ayni: window.__ayni, gecti: window.__boyaGecti, dunya: __fanus.say().dunya, nx: __fanus.NX, yapi: __fanus.say().yapi }));
  bak('96’dan 96’ya yeni ada: sayfa yeniden açılmaz', s.yukleme === y0 && r.ayni === 1 && r.gecti === undefined && r.dunya === 'Dünya 4' && r.nx === 96 && r.yapi >= 3, JSON.stringify(r));
  await s.evaluate(() => { __fanus.panelAc('dunyalar'); [...document.querySelectorAll('.dunya-satir')].find(b => b.textContent.includes('Dünya 2')).click(); });
  await bekle(800);
  r = await s.evaluate(() => ({ ayni: window.__ayni, dunya: __fanus.say().dunya, satir: (__fanus.panelAc('dunyalar'), document.querySelectorAll('.dunya-satir').length) }));
  await s.evaluate(() => __fanus.panelKapat());
  bak('96’lık Dünya 2’ye geçiş de yeniden açılmadan; listede dört dünya', s.yukleme === y0 && r.ayni === 1 && r.dunya === 'Dünya 2' && r.satir === 4, JSON.stringify(r));
  // Pencere adındaki yedek: depodaki kayıt daha eskiyse (yerel depo bazen eskisini döner), açılışta yedek kullanılır. Sayfa 64 açılsa da yedek 96'ysa
  // bir kez 96'yla yeniden açılır ve yedek korunur.
  r = await s.evaluate(() => {
    const F = __fanus, SY = F.NX * F.NZ;
    F.kaydet();
    const A = JSON.parse(localStorage.getItem('fanus3b.dunya.Dünya 2'));
    window.__isaret2 = [44, 45, 46, 47].map(x => { let y = 40; while (!F.ic[y * SY + 48 * F.NX + x]) y--; return y * SY + 48 * F.NX + x; });
    for (const i of __isaret2) F.g[i] = 4;
    A.z = Date.now() - 60000;
    // Sayfa kapanırken oyun kaydeder (pencere adına da; pagehide ve visibilitychange'te); hemen ardından depoya eski hâli yazılır
    const eskit = () => { localStorage.setItem('fanus3b.dunya.Dünya 2', JSON.stringify(A)); };
    window.addEventListener('pagehide', eskit); document.addEventListener('visibilitychange', eskit);
    return { isaret: __isaret2 };
  });
  const I96 = r.isaret;
  y0 = s.yukleme;
  await tetikle(s, () => { location.hash = '#test'; location.reload(); });
  bak('yedekten açılış: 64 açılan sayfa yedeğin boyuyla (96) yeniden açılır', await hazir(s, 96));
  r = await s.evaluate(I => ({ dunya: __fanus.say().dunya, acilis: window.__acilis, hash: location.hash, isaret: I.every(i => __fanus.g[i] === 4) }), I96);
  bak('yedekteki Dünya 2 (daha yeni) açılır: işaret taşları yerinde', s.yukleme === y0 + 2 && r.dunya === 'Dünya 2' && r.acilis && r.acilis.yedekten === true && r.isaret && r.hash === '#test-b96', JSON.stringify({ ...r, yukleme: s.yukleme - y0 }));
  // Yedek yokken açılacak dünya başka boyda (1.5'ten geçişteki gibi): bir kez yeniden açılır; öbür dünya kaydı korunur.
  // Yeni bir bağlamda: depoya iki dünya ve “Dünya 1’i aç” ayarı sayfa açılmadan konur, sayfa 96’yla açılır.
  {
    const j1 = await s.evaluate(() => localStorage.getItem('fanus3b.dunya.Dünya 1')), j2 = await s.evaluate(() => localStorage.getItem('fanus3b.dunya.Dünya 2'));
    const { bg: bgC, s: sC } = await baglam({ 'fanus3b.tercih': TERCIH('1.6.1'), 'fanus3b.ayar': JSON.stringify({ dunya: 'Dünya 1', fps: 30 }), 'fanus3b.dunya.Dünya 1': j1, 'fanus3b.dunya.Dünya 2': j2 });
    await sC.goto(ADRES + '#test-b96');
    bak('açılışta kayıt 64: sayfa 64’le yeniden açılır', await hazir(sC, 64));
    const d2 = await depoOku(sC, 'Dünya 2');
    r = await sC.evaluate(I => ({ dunya: __fanus.say().dunya, hash: location.hash, isaret: I.every(i => __fanus.g[i] === 4), acilis: window.__acilis }), I64);
    bak('Dünya 1 açılır (işaret yerinde); Dünya 2 kaydı 96 kalır', sC.yukleme === 2 && r.dunya === 'Dünya 1' && r.hash === '#test-b64' && r.isaret && d2 && d2.nx === 96, JSON.stringify({ ...r, yukleme: sC.yukleme, d2: d2 && d2.nx }));
    await bgC.close();
  }
  // Yerel depo sayfa yenilenince boş dönerse (bu tarayıcıda file:// ile ara sıra oluyor): geçiş isteği adreste, açılacak dünya pencere adındaki yedekte gelir.
  // Ayrı bir bağlamda, geçiş adresiyle açılan sayfada depo, sayfanın betiğinden önce boşaltılır.
  {
    const { bg: bgB, s: sB } = await baglam({ 'fanus3b.tercih': TERCIH('1.6.1') });
    await bgB.addInitScript(() => { if (/&(yeni|ac)=/.test(location.hash)) { const t = localStorage.getItem('fanus3b.tercih'); localStorage.clear(); if (t) localStorage.setItem('fanus3b.tercih', t); } });
    await sB.goto(ADRES + '#test');
    await hazir(sB, 64);
    const k64 = await sB.evaluate(() => {
      const F = __fanus, SY = F.NX * F.NZ;
      F.yeniDunya(77);
      const isa = [[30, 32], [31, 32], [32, 32]].map(([x, z]) => { let y = 36; while (!F.ic[y * SY + z * F.NX + x]) y--; return y * SY + z * F.NX + x; });
      for (const i of isa) F.g[i] = 4;
      F.kaydet();
      return { j: localStorage.getItem('fanus3b.dunya.Dünya 1'), isa };
    });
    await tetikle(sB, () => { window.__yeniBoy = 96; document.getElementById('dunyaAda').click(); });
    await hazir(sB, 96);
    r = await sB.evaluate(() => ({ dunya: __fanus.say().dunya, yapi: __fanus.say().yapi, liste: Object.keys(localStorage).filter(k => k.startsWith('fanus3b.dunya.')).map(k => k.slice(14)) }));
    bak('depo boş dönse de yeni ada adresteki istekle “Dünya 2” adıyla kurulur (Dünya 1’in üstüne yazılmaz)', r.dunya === 'Dünya 2' && r.yapi >= 3 && r.liste.join() === 'Dünya 2', JSON.stringify(r));
    // Dünya 1 depoya geri konur; ona geçilirken depo yine boş döner: Dünya 1 pencere adındaki yedekten açılır, hemen depoya yazılır
    await sB.evaluate(j => localStorage.setItem('fanus3b.dunya.Dünya 1', j), k64.j);
    await tetikle(sB, () => { __fanus.panelAc('dunyalar'); [...document.querySelectorAll('.dunya-satir')].find(b => b.textContent.includes('Dünya 1')).click(); });
    await hazir(sB, 64);
    r = await sB.evaluate(isa => ({ dunya: __fanus.say().dunya, acilis: window.__acilis, isaret: isa.every(i => __fanus.g[i] === 4), depoda: !!localStorage.getItem('fanus3b.dunya.Dünya 1'), ayar: localStorage.getItem('fanus3b.ayar') }), k64.isa);
    bak('depo boş dönse de Dünya 1 (64) yedekten açılır, işaret taşlarıyla; depoya ve ayara geri yazılır', r.dunya === 'Dünya 1' && r.acilis && r.acilis.yedekten === true && r.isaret && r.depoda && /Dünya 1/.test(r.ayar || ''), JSON.stringify(r));
    await bgB.close();
  }
  // 96 kaydının boyutu (yerel depoda yer kaplar)
  const boyut = await s.evaluate(() => ['Dünya 1', 'Dünya 2', 'Dünya 4'].map(a => (localStorage.getItem('fanus3b.dunya.' + a) || '').length));
  bak('kayıt boyutu: 96’lık ada 64’lüğün dört katından az, yarım megabayttan küçük', boyut[2] < boyut[0] * 4 && boyut[2] < 512 * 1024, boyut.map(n => Math.round(n / 1024) + ' kB').join(', '));
  await bg.close();
}

/* ================= Yeni ada (96): 1.6'nın şeyleri ================= */
if (bolum('ada')) {
  console.log('\n— Büyük ada —');
  const { bg, s } = await baglam({ 'fanus3b.tercih': TERCIH('1.6.1') });
  await s.goto(ADRES + '#test-b96');
  await hazir(s, 96);
  r = await s.evaluate(() => {
    const F = __fanus, NX = F.NX, SY = NX * F.NZ, sonuc = [];
    for (const t of [101, 202, 303, 404]) {
      const t0 = performance.now();
      F.yeniDunya(t);
      const kurulum = Math.round(performance.now() - t0);
      F.ayarla({ zamanAkar: false, gun: .45 });
      const k = F.koy(), evler = k.yapilar.filter(r => F.YAPI_T[r.k].yatak);
      const kutulu = evler.filter(r => F.evKutusu(r.id)).length;
      const tur = n => k.nesneler.filter(o => F.ESYA_T[o.k].k === n).length;
      // Göller: deniz seviyesinin üç küp üstünde su yüzü olan sütunlar, birbirine bitişik öbekler
      const deniz = F.kiyiD(), yuz = new Set();
      for (let z = 1; z < NX - 1; z++) for (let x = 1; x < NX - 1; x++) { let y = F.NY - 2; while (y > 0 && (F.g[y * SY + z * NX + x] === 0 || !F.ic[y * SY + z * NX + x])) y--; if (y > deniz && F.g[y * SY + z * NX + x] === 3) yuz.add(z * NX + x); }
      let gol = 0; const gor = new Set();
      for (const c of yuz) { if (gor.has(c)) continue; let n = 0; const q = [c]; gor.add(c); while (q.length) { const u = q.pop(); n++; for (const dd of [1, -1, NX, -NX]) if (yuz.has(u + dd) && !gor.has(u + dd)) { gor.add(u + dd); q.push(u + dd); } } if (n >= 8) gol++; }
      const sincap0 = F.sincaplar().length;
      F.meslekAta();
      const bekci = k.yuruyenler.filter(c => c.meslek === 'bekci').length, posta = k.yuruyenler.filter(c => c.meslek === 'posta').length;
      for (let n = 0; n < 60 * 120; n++) F.canlilar();      // 1.6.1: martı on iki saniyede bir yarı yarıya gelir: 45 saniyede ada başına %6–12 gelmiyordu, iki dakika
      sonuc.push({ t, kurulum, ev: evler.length, kutulu, balon: tur('balon'), semsiye: tur('semsiye'), gol, bekci, posta, marti: F.martilar().length, sincap0, sincap: F.sincaplar().length, koylu: F.say().koylu, agac: F.say().agac });
    }
    return sonuc;
  });
  for (const a of r) console.log('    ' + JSON.stringify(a));
  bak('her yeni adada en az üç ev, hepsinin kapısının yanında posta kutusu; tepede bir balon', r.every(a => a.ev >= 3 && a.kutulu === a.ev && a.balon === 1));
  bak('büyük adada iki kumsal takımı (şemsiye), çoğunda iki göl', r.every(a => a.semsiye >= 2) && r.filter(a => a.gol >= 2).length >= 3, r.map(a => a.semsiye + '/' + a.gol).join(' '));
  bak('meslek: bir bekçi, bir postacı; yeni adada baştan iki sincap, martılar iki dakikada gelir', r.every(a => a.bekci === 1 && a.posta === 1 && a.marti >= 1 && a.sincap0 === 2 && a.sincap >= 1), r.map(a => a.marti + 'm ' + a.sincap0 + '/' + a.sincap + 's').join(', '));
  bak('ada kurulumu bir buçuk saniyeden kısa (tarayıcıda)', r.every(a => a.kurulum < 1500), r.map(a => a.kurulum + ' ms').join(', '));
  // Çizim: gece, bekçi fenerli, balon havada; GL hatası yok
  r = await s.evaluate(() => {
    const F = __fanus;
    F.yeniDunya(101); F.ayarla({ zamanAkar: false, gun: .9 });
    F.meslekAta();
    const bk = F.koy().yuruyenler.find(c => c.meslek === 'bekci');
    for (let n = 0; n < 240; n++) F.kare(16.7);
    const hata = F.ciz();
    return { hata, yuz: F.say().yuz, bekciGece: bk ? bk.durum : null };
  });
  bak('96’da gece çizimi hatasız', r.hata === 0 && r.yuz > 20000, JSON.stringify(r));
  // Çekmecede balon (Bahçe başlığında)
  await s.evaluate(() => __fanus.ayarla({ gun: .45 }));
  await s.locator('#dunya').click({ position: { x: 20, y: 300 } }).catch(() => {});
  await s.keyboard.press('m'); await bekle(500);
  r = await s.evaluate(() => ({ acik: !document.getElementById('cekmece').hidden, adet: document.querySelectorAll('.cesit').length, balon: [...document.querySelectorAll('.cesit')].some(e => /balon/i.test(e.getAttribute('aria-label') || e.title || e.textContent)) }));
  bak('eşya çekmecesinde 65 eşya, sıcak hava balonu aralarında', r.acik && r.adet === 65 && r.balon, JSON.stringify(r));
  await s.keyboard.press('m');
  await bg.close();
}

/* ================= Sıcak hava balonu (oynarken) ================= */
if (bolum('balon')) {
  console.log('\n— Sıcak hava balonu —');
  const betik = readFileSync(new URL('./balon16.js', import.meta.url), 'utf8');
  for (const [h, nx, tohum] of [['#test-b96', 96, 7], ['#test-b96', 96, 202], ['#test', 64, 7]]) {
    const { bg, s } = await baglam({ 'fanus3b.tercih': TERCIH('1.6.1') });
    await s.goto(ADRES + h);
    await hazir(s, nx);
    r = await s.evaluate('window.__TOHUM = ' + tohum + '; (async () => {\n' + betik + '\n})()').catch(e => ({ hata: ['betik: ' + e.message.slice(0, 160)] }));
    bak(`${nx}’lük adada (tohum ${tohum}) balon: tepede durur, E ile binilir, Boşlukla yükselir, rüzgâr sürükler, camdan taşmaz, karaya iner, E ile inilir; havadayken kayıt bindiği yerde; Balon keşfi`, r.hata && r.hata.length === 0 && r.kesif === 1,
      JSON.stringify({ hata: r.hata, yuksel: r.yuksel, surukle: r.surukle, enYuk: r.enYuk, indi: r.indi, kesif: r.kesif }));
    await bg.close();
  }
}

/* ================= Kayıt ================= */
if (bolum('kayit')) {
  console.log('\n— Kayıt —');
  const { bg, s } = await baglam({ 'fanus3b.tercih': TERCIH('1.6.1') });
  await s.goto(ADRES + '#test-b96');
  await hazir(s, 96);
  r = await s.evaluate(() => {
    const F = __fanus;
    F.yeniDunya(202); F.ayarla({ zamanAkar: false, gun: .45 });
    F.meslekAta();
    const k = F.koy();
    // Yuva, gömü, mektup: elle konur
    const ys = F.yuvalar(); ys.length = 0; ys.push({ x: 20, y: 9, z: 30, kalan: 4321, n: 5 });
    const gm = F.gomuler(); gm.length = 0; gm.push({ x: 40, y: 15, z: 41, yeni: 0, hatir: true }, { x: 42, y: 15, z: 43, yeni: 0, hatir: false });
    for (let n = 0; n < 3; n++) F.mektupYaz();
    const once = { yuva: JSON.stringify(F.yuvaKayit()), gomu: JSON.stringify(F.gomuKayit()), meslek: JSON.stringify(F.meslekKayit()), mektup: JSON.stringify(F.mektupKayit()), balon: k.nesneler.filter(o => F.ESYA_T[o.k].k === 'balon').map(o => [o.x, o.y, o.z].join()).join() };
    const v = JSON.parse(JSON.stringify(F.durum()));
    F.yeniDunya(5);
    const ok = F.yukle(v);
    const sonra = { yuva: JSON.stringify(F.yuvaKayit()), gomu: JSON.stringify(F.gomuKayit()), meslek: JSON.stringify(F.meslekKayit()), mektup: JSON.stringify(F.mektupKayit()), balon: F.koy().nesneler.filter(o => F.ESYA_T[o.k].k === 'balon').map(o => [o.x, o.y, o.z].join()).join() };
    return { ok, s16: v.s16, nx: v.nx, once, sonra, mektup: F.mektuplar().length };
  });
  bak('96’lık 1.6 kaydı: yuva, gömü, postacı ile bekçi, mektuplar, balon aynen geri gelir', r.ok && r.s16 === 1 && r.nx === 96 && Object.keys(r.once).every(k => r.once[k] === r.sonra[k]) && r.mektup >= 1 && JSON.parse(r.once.meslek).every(n => n > 0), JSON.stringify({ ok: r.ok, mektup: r.mektup, fark: Object.keys(r.once).filter(k => r.once[k] !== r.sonra[k]), meslek: r.once.meslek }));
  // Uçan balonla kayıt: balon kalktığı yerde, oyuncu bindiği yerde kaydedilir (k_balon sınamasında ayrıntılı)
  // 64'lük 1.6 kaydı 1.5.0'da açılır: balon ve 1.6 alanları düşer, hata çıkmaz; 96'lık kayıt 1.5'te açılmaz (yükle false), hata çıkmaz
  const { bg: bg64, s: s64 } = await baglam({ 'fanus3b.tercih': TERCIH('1.6.1') });
  await s64.goto(ADRES + '#test');
  await hazir(s64, 64);
  const v64 = await s64.evaluate(() => { const F = __fanus; F.yeniDunya(31); F.meslekAta(); F.mektupYaz(); const o = F.koy().nesneler.find(o => F.ESYA_T[o.k].k === 'balon') || F.nesneKoy(F.ESYA_NO.balon, 32, F.zeminKati(32, 32) + 1, 32, 0); return { v: JSON.parse(JSON.stringify(F.durum())), balon: !!o }; });
  const v96 = await s.evaluate(() => JSON.parse(JSON.stringify(__fanus.durum())));
  await bg64.close();
  const { bg: bg15, s: s15 } = await baglam({ 'fanus3b.tercih': TERCIH('1.5.0') });
  const hata15 = [];
  s15.on('pageerror', e => hata15.push(e.message));
  await s15.goto('file://' + ESKI + '#test');
  await s15.waitForFunction(() => window.__fanus && window.__fanus.say().yuz > 0, null, { timeout: 60000 });
  r = await s15.evaluate(([a, b]) => { const F = __fanus, ok64 = F.yukle(a); for (let n = 0; n < 60; n++) F.kare(16.7); const gl = F.ciz(), esya = F.koy().nesneler.length; const ok96 = F.yukle(b); F.kare(16.7); return { ok64, ok96, gl, esya, esyaKayit: a.ns.length }; }, [v64.v, v96]);
  bak('64’lük 1.6 kaydı 1.5.0’da açılır (balon düşer), hata çıkmaz; 96’lık kayıt 1.5’te yüklenmez, hata çıkmaz', v64.balon && r.ok64 && r.gl === 0 && r.esya === r.esyaKayit - 1 && r.ok96 === false && hata15.length === 0, JSON.stringify(r) + ' ' + hata15.slice(0, 2).join(' | '));
  await bg15.close();
  await bg.close();
}

/* ================= Hız (yazılım GL'de; gerçek ekran kartında değil) ================= */
if (bolum('hiz')) {
  console.log('\n— Hız (bilgi için; yazılım GL) —');
  const ol = {};
  for (const [h, nx] of [['#test', 64], ['#test-b96', 96]]) {
    const { bg, s } = await baglam({ 'fanus3b.tercih': TERCIH('1.6.1') });
    await s.goto(ADRES + h);
    await hazir(s, nx);
    ol[nx] = await s.evaluate(() => {
      const F = __fanus;
      F.yeniDunya(101); F.ayarla({ zamanAkar: true, gun: .45 });
      for (let n = 0; n < 30; n++) F.kare(16.7);
      let t0 = performance.now();
      for (let n = 0; n < 600; n++) F.canlilar();
      const canli = (performance.now() - t0) / 600;
      t0 = performance.now();
      for (let n = 0; n < 120; n++) F.kare(16.7);
      const kare = (performance.now() - t0) / 120;
      return { canli: +canli.toFixed(3), kare: +kare.toFixed(2), yuz: F.say().yuz, koylu: F.say().koylu };
    });
    await bg.close();
  }
  console.log('    64: ' + JSON.stringify(ol[64]) + '\n    96: ' + JSON.stringify(ol[96]));
  bak('96’da canlılar adımı 64’lüğün dört katından az; bir adım 4 ms’den kısa', ol[96].canli < ol[64].canli * 4 + .3 && ol[96].canli < 4, ol[64].canli + ' → ' + ol[96].canli + ' ms');
}

console.log('\nkonsol hataları: ' + hatalar.length + (hatalar.length ? '\n' + hatalar.slice(0, 8).join('\n') : ''));
console.log(`\nyeni16: ${gecen} geçti, ${kalan} kaldı`);
await b.close();
process.exit(kalan || hatalar.length ? 1 : 0);
