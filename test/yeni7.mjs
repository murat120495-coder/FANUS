// 0.7'nin yenileri: yönetme çubuğunun kendiliğinden çekilmesi ve ipucu, çanta ve gözler, su koyma ve silme, basılı tutarak dökme,
// sandala binme, sürme, çarpışma, inme, kayıt; oltanın suyu kendisi bulması ve balığın çekilmesi.
// Kullanım: node test2/yeni7.mjs [sayfa]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const SAYFA = process.argv[2] || '/home/claude/fanus/dist/Fanus.html';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const bag = await b.newContext({ viewport: { width: 1100, height: 720 }, deviceScaleFactor: 1 });
await bag.addInitScript(() => { try { if (!localStorage.getItem('fanus3b.tercih')) localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: [], gordu: 1, surum: '0.7.0' })); } catch (_) {} });
const s = await bag.newPage();
const hatalar = [];
let gecen = 0, kalan = 0;
const bak = (ad, kosul, ek = '') => { if (kosul) gecen++; else kalan++; console.log((kosul ? '  ✓ ' : '  ✗ ') + ad + (ek ? '  ' + ek : '')); };
s.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
s.on('pageerror', e => hatalar.push('HATA: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]));
const F = (f, a) => s.evaluate(f, a);
const HAVA = 0, KUM = 2, SU = 3, TAS = 4, LAV = 5, TOHUM = 7, ATES = 12, TOPRAK = 15, TAHTA = 20, KAR = 28, D_OTUR = 2, D_OLTA = 4;

// Düz deneme alanı: y 14'e kadar toprak; doğuda büyük bir göl (x 36–53, z 14–41), gölde bir kaya, üstünde alçak bir köprü
let acildi = false;
async function kur() {
  // İlk seferde sayfa açılır; sonrakinde aynı sayfa yenilenir (tarayıcı süreci değişmesin: yerel depolama süreçler arasında gecikmeyle eşitleniyor)
  if (acildi) await s.reload(); else await s.goto('file://' + SAYFA + '#test');
  acildi = true;
  await s.waitForFunction(() => window.__fanus && window.__fanus.say().koylu > 0, null, { timeout: 60000 });
  await s.waitForTimeout(800);
  await F(() => {
    const F = __fanus, g = F.g, d = F.d, NX = F.NX, SY = NX * F.NZ, k = F.koy(), c0 = F.canli();
    for (const o of k.nesneler.slice()) F.nesneKaldir(o);
    for (const r of k.yapilar.slice()) F.yapiKaldir(r);
    k.yuruyenler.length = 0; k.kuslar.length = 0; if (window.__fanus.benEv) window.__fanus.benEv(null); c0.yengecler.length = 0; c0.baliklar.length = 0; c0.kelebekler.length = 0; c0.agaclar.length = 0;
    // Taban taş, en üst kat toprak. Toprak kum gibi kayar: karenin kenarı, gölün çevresi ve çukurun çevresi taştır ki yerinde dursun.
    for (let y = 1; y < F.NY - 1; y++) for (let z = 8; z < 56; z++) for (let x = 8; x < 56; x++) {
      const i = y * SY + z * NX + x; if (!F.ic[i]) continue;
      const kenar = x < 10 || x > 53 || z < 10 || z > 53, gol = x >= 35 && x <= 54 && z >= 13 && z <= 42, cukur = x >= 30 && x <= 34 && z >= 25 && z <= 27;
      g[i] = y > 14 ? 0 : y < 14 || kenar || gol || cukur ? 4 : 15; d[i] = 0;
    }
    for (let z = 14; z < 42; z++) for (let x = 36; x < 54; x++) for (const y of [13, 14]) { const i = y * SY + z * NX + x; if (F.ic[i]) { g[i] = 3; d[i] = 0; } }
    for (let z = 27; z < 29; z++) for (let x = 44; x < 46; x++) for (const y of [13, 14, 15]) g[y * SY + z * NX + x] = 4;      // kaya
    for (let x = 35; x < 55; x++) g[17 * SY + 36 * NX + x] = 20;                                                                // alçak köprü (z = 36)
    F.ayarla({ zamanAkar: false, gun: .45, havaAcik: false });
    const c = F.yuruyenBirak(0, 30, 19, 15, 0);      // renk sabit: gorunusAta yaşı renkten çıkarır, rastgele renkle altıda bir çocuk olurdu
    c.yas = F.YAS_ERGEN + 100; c.cins = 0;
    window.__c = c;
    window.__i = (x, y, z) => y * SY + z * NX + x;
    window.__g = (x, y, z) => g[y * SY + z * NX + x];
    window.__d = (x, y, z) => d[y * SY + z * NX + x];
    window.__koy = (x, y, z, t, dd) => { g[y * SY + z * NX + x] = t; d[y * SY + z * NX + x] = dd || 0; F.uyandir(); };
    window.__say = (t, x0, x1, z0, z1, y0, y1) => { let n = 0; for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) if (g[y * SY + z * NX + x] === t) n++; return n; };
    window.__dur = (x, z, bakY, bakE, birinci) => { const k = F.kontrol(); if (birinci !== undefined && k.birinci !== birinci) document.getElementById('yonetBakis').click(); k.px = x; k.pz = z; k.py = 15; k.vy = 0; k.bakY = bakY; k.bakE = bakE; k.tus = Object.create(null); k.ilk = true; };      // bakış değişince eğim sıfırlanabildiği için önce bakış, sonra eğim
    // Sandalı tuşlar basılıyken n adım sürer (ekran hızından bağımsız); sonunda durdurur
    window.__sur = (tuslar, n, dursun) => { const k = F.kontrol(); k.tus = Object.create(null); for (const t of tuslar) k.tus[t] = true; for (let q = 0; q < n; q++) { F.canlilar(); F.yonetAdim(); } k.tus = Object.create(null); if (dursun !== false && k.tekne) k.tekne.v = 0; };
    window.__tekne = () => { const k = F.kontrol(), t = k && k.tekne; if (!t) return null; const it = [0, 0, 0]; return { x: t.x, z: t.z, y: t.y, a: t.a, v: t.v, yel: t.yel, gir: F.tekneItme(t.x, t.z, t.a, t.y, false, it), su: g[(t.y - 1) * SY + Math.floor(t.z) * NX + Math.floor(t.x)] === 3, bakY: k.bakY }; };
    window.__koyTekne = (x, z, a) => { const k = F.kontrol(), t = k.tekne; t.x = x; t.z = z; t.a = a; t.v = 0; k.bakY = a; F.yonetAdim(); k.ilk = true; };
    window.__sandal = () => k.nesneler.filter(o => F.ESYA_T[o.k].k === 'sandal').map(o => ({ x: o.x, y: o.y, z: o.z, yon: o.yon, kay: o.kay ? o.kay.t : null }));
    F.uyandir();
  });
  await s.waitForTimeout(300);
}
await kur();
const kareBekle = () => s.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))));
const ekranP = async (x, y, z) => { await s.waitForTimeout(200); await kareBekle(); return F(([x, y, z]) => __fanus.ekranP(x, y, z), [x, y, z]); };
const dur = async (x, z, bakY, bakE, birinci) => { await F(([x, z, a, e, b]) => __dur(x, z, a, e, b), [x, z, bakY, bakE, birinci]); await s.waitForTimeout(300); await kareBekle(); };
const el = () => F(() => __fanus.el());
const g = (x, y, z) => F(([x, y, z]) => __g(x, y, z), [x, y, z]);
const say = (t, x0, x1, z0, z1, y0, y1) => F(a => __say(...a), [t, x0, x1, z0, z1, y0, y1]);
const gecmis = () => F(() => __fanus.blokDurum().gecmis);
// Koşul sağlanana kadar bekler (yavaş ortamda zamanlayıcılar gecikebilir)
const bekleKi = async (f, sure = 6000, a) => { const t0 = Date.now(); for (;;) { if (await F(f, a)) return true; if (Date.now() - t0 > sure) return false; await s.waitForTimeout(100); } };

// ---------- Yönetme çubuğu: kendiliğinden çekilir; Tab ile ve fare alttaki çubukta durunca geri gelir ----------
await F(() => __fanus.yonetBasla({ tip: 'yuruyen', c: __c }));
await s.waitForTimeout(400);
let e = await el();
const ipucu = await F(() => document.getElementById('yonetIpucu').textContent);
bak('yönetmeye başlayınca çubuk görünür, ipucu çantayı ve Tab tuşunu söyler', e.sakli === false && /R çanta/.test(ipucu) && /Tab/.test(ipucu) && /E kullan/.test(ipucu), ipucu);
bak('malzeme çubuğunda bakış ve çıkış düğmeleri var', await F(() => document.querySelectorAll('#elCubuk .el-kucuk').length === 2 && !!document.querySelector('#elCubuk .el-cik') && !!document.querySelector('#elCubuk .el-canta')));
await F(() => __fanus.yonetCubukGoster(250));
bak('süre dolunca yönetme çubuğu kendiliğinden çekilir', await bekleKi(() => __fanus.el().sakli === true));
await bekleKi(() => +getComputedStyle(document.getElementById('yonetCubuk')).opacity < .05, 6000);      // geçiş bitsin
const gizli = await F(() => { const c = getComputedStyle(document.getElementById('yonetCubuk')); return { op: c.opacity, pe: c.pointerEvents, el: !document.getElementById('elCubuk').hidden }; });
bak('çekilen çubuk görünmez ve tıklamayı kesmez; malzeme çubuğu yerinde kalır', +gizli.op < .05 && gizli.pe === 'none' && gizli.el, JSON.stringify(gizli));
await s.mouse.move(600, 300);
await s.keyboard.press('Tab'); await s.waitForTimeout(200);
const tab1 = (await el()).sakli;
await s.keyboard.press('Tab'); await s.waitForTimeout(200);
bak('Tab çubuğu geri getirir, yeniden basınca gizler', tab1 === false && (await el()).sakli === true);
// Göz seçmek için çubuğun üstünden geçmek çubuğu getirmez; üstünde durmak getirir
const cub = await F(() => { const r = document.getElementById('elCubuk').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
await s.mouse.move(cub[0], cub[1]); await s.waitForTimeout(150);
const hemen = (await el()).sakli;
bak('fare alttaki çubukta durunca yönetme çubuğu geri gelir', hemen === true && await bekleKi(() => __fanus.el().sakli === false, 5000));
await s.mouse.move(600, 250);
bak('fare ayrılınca yine çekilir', await bekleKi(() => __fanus.el().sakli === true, 9000));
// Çubuktaki bakış düğmesi
await s.click('#elCubuk .el-kucuk:not(.el-cik)'); await s.waitForTimeout(200);
const b1 = await F(() => __fanus.kontrol().birinci);
await s.click('#elCubuk .el-kucuk:not(.el-cik)'); await s.waitForTimeout(200);
bak('çubuktaki bakış düğmesi gözünden bakışa geçirir, geri alır', b1 === true && await F(() => __fanus.kontrol().birinci) === false);

// ---------- İpucu: o an E ile ne yapılacağını yazar ----------
await dur(24.5, 20.5, 0, -.3, false);
await F(() => { __c.fyon = __c.yon = 0; __fanus.yonetIstemYaz(); });
bak('çimende ipucu boş (E yine eker ama her adımda yazmaz)', (await el()).istem === '' && await F(() => { const n = __fanus.yonetIsNe(); return !!n && n.ne === 'ek' && n.ad === ''; }), JSON.stringify(await el()));
await F(() => { __fanus.d[__i(25, 14, 20)] = 4; __c.fyon = __c.yon = 0; __fanus.yonetIstemYaz(); });
bak('sürülmüş toprağın önünde ipucu ekmeyi önerir', /^E.+ ek$/.test((await el()).istem), (await el()).istem);
await F(() => { __fanus.d[__i(25, 14, 20)] = 0; });
await s.keyboard.press('4'); await s.waitForTimeout(150);
bak('göz seçilince ipucunda malzemenin adı yazar', (await el()).istem === await F(() => __fanus.BLOK[3].ad) && (await el()).secili === 3, JSON.stringify(await el()));

// ---------- Gözler: rakamlar göz seçer; bozuk kayıt ilk hâline döner ----------
let tamam = true;
for (let n = 0; n < 10; n++) { await s.keyboard.press(String((n + 1) % 10)); await s.waitForTimeout(60); if ((await el()).secili !== n) tamam = false; }
bak('1–9 ve 0 tuşları on gözü sırayla seçer', tamam);
const goz2 = await F(() => { __fanus.gozlerAyarla(['b5', 'yok', 3, 'su', 'b999']); const a = __fanus.el().gozler.slice(); __fanus.gozlerAyarla(null); return { a, b: __fanus.el().gozler.slice(), ilk: __fanus.GOZ_ILK }; });
bak('tanınmayan göz ilk hâline döner', goz2.a[0] === 'b5' && goz2.a[1] === goz2.ilk[1] && goz2.a[2] === goz2.ilk[2] && goz2.a[3] === 'su' && goz2.a[4] === goz2.ilk[4] && goz2.b.join() === goz2.ilk.join(), JSON.stringify(goz2.a));

// ---------- Su: sağ tık koyar, sol tık siler ----------
await F(() => { __koy(32, 14, 26, 0); __koy(32, 13, 26, 0); });      // bir küp eninde, iki küp derin çukur
await dur(31.5, 26.5, 0, -1.1, true);
await s.keyboard.press('0'); await s.waitForTimeout(120);            // onuncu göz: su
bak('onuncu gözde su var', (await el()).gozler[9] === 'su' && (await el()).secili === 9);
let p = await ekranP(33, 13.5, 26.5);                                 // çukurun karşı duvarı
await s.mouse.move(p[0], p[1]); await s.waitForTimeout(300);
let g0 = await gecmis();
await s.mouse.click(p[0], p[1], { button: 'right' }); await s.waitForTimeout(200);
bak('sağ tık: çukura su konur (derin su)', await g(32, 13, 26) === SU && (await F(() => __d(32, 13, 26)) & 4) === 0, 'küp ' + await g(32, 13, 26));
bak('su geçmişe yazılmaz (geri alınmaz)', await gecmis() === g0);
await s.mouse.click(p[0], p[1]); await s.waitForTimeout(200);
bak('sol tık: su silinir, duvar yerinde kalır', await g(32, 13, 26) === HAVA && await g(33, 13, 26) === TAS, 'küp ' + await g(32, 13, 26) + ' duvar ' + await g(33, 13, 26));
// Basılı tutunca su akmayı sürdürür
await s.mouse.down({ button: 'right' });
const doldu = await bekleKi(() => __g(32, 13, 26) === 3 && __g(32, 14, 26) === 3, 8000);
await s.mouse.up({ button: 'right' }); await s.waitForTimeout(150);
bak('sağ tuş basılı tutulunca su akmayı sürdürür (çukur dolar)', doldu, 'alt ' + await g(32, 13, 26) + ' üst ' + await g(32, 14, 26));
await F(() => { for (let y = 15; y < 19; y++) for (let z = 8; z < 56; z++) for (let x = 8; x < 36; x++) if (__g(x, y, z) === 3) __koy(x, y, z, 0); });      // taşan su
await s.mouse.down();
const bosaldi = await bekleKi(() => __g(32, 13, 26) === 0 && __g(32, 14, 26) === 0, 8000);
await s.mouse.up(); await s.waitForTimeout(150);
bak('sol tuş basılı tutulunca su boşalır', bosaldi, 'alt ' + await g(32, 13, 26) + ' üst ' + await g(32, 14, 26));
bak('boşaltırken duvar kırılmaz', await g(33, 13, 26) === TAS && await g(32, 12, 26) === TAS);
// Lav da sol tıkla silinir
await F(() => { __koy(32, 13, 26, 5); });
await s.mouse.move(p[0] + 1, p[1]); await s.waitForTimeout(200);
await s.mouse.click(p[0], p[1]); await s.waitForTimeout(200);
bak('sol tık lavı da siler', await g(32, 13, 26) === HAVA, 'küp ' + await g(32, 13, 26));
// Küp basılı tutunca çoğalmaz
await s.keyboard.press('1'); await s.waitForTimeout(120);
await dur(31.5, 22.5, 0, -.6, true);
p = await ekranP(33.5, 15, 22.5);
await s.mouse.move(p[0], p[1]); await s.waitForTimeout(300);
const tahta0 = await say(TAHTA, 26, 35, 18, 30, 15, 20);
await s.mouse.down({ button: 'right' }); await s.waitForTimeout(1600); await s.mouse.up({ button: 'right' }); await s.waitForTimeout(200);
bak('küp basılı tutunca çoğalmaz', await say(TAHTA, 26, 35, 18, 30, 15, 20) - tahta0 <= 1, 'fark ' + (await say(TAHTA, 26, 35, 18, 30, 15, 20) - tahta0));
await s.mouse.click(p[0], p[1], { button: 'right' }); await s.waitForTimeout(200);
bak('küp tek tıkla konur', await say(TAHTA, 26, 35, 18, 30, 15, 20) - tahta0 >= 1);
// ---------- Doğa: kum, toprak, kar, tohum, fidan, lav ----------
const doga = await F(() => {
  const F = __fanus, h = (x, y, z) => F.hedefYap(__i(x, y, z), __i(x, y + 1, z), false), r = {};
  r.kum = F.dogaKoy(h(24, 14, 30), 'kum') && __g(24, 15, 30) === 2;
  r.toprak = F.dogaKoy(h(25, 14, 30), 'toprak') && __g(25, 15, 30) === 15;
  r.kar = F.dogaKoy(h(26, 14, 30), 'kar') && __g(26, 15, 30) === 28;
  const kalin0 = __d(26, 15, 30);
  r.kalin = F.dogaKoy(F.hedefYap(__i(26, 15, 30), __i(26, 16, 30), false), 'kar') && __d(26, 15, 30) === kalin0 + 1;
  r.tohum = F.dogaKoy(h(27, 14, 30), 'tohum') && __g(27, 15, 30) === 7;
  const agac0 = F.canli().agaclar.length;
  r.fidan = F.dogaKoy(h(22, 14, 34), 'fidan') && F.canli().agaclar.length === agac0 + 1;
  r.lav = F.dogaKoy(h(20, 14, 26), 'lav') && __g(20, 15, 26) === 5;
  __koy(20, 15, 26, 0);
  r.dolu = F.dogaKoy(h(24, 15, 30), 'su') === true && __g(24, 16, 30) === 3;      // kumun üstüne su
  __koy(24, 16, 30, 0);
  // kendi durduğu yere kum dökemez
  const k = F.kontrol(); k.px = 28.5; k.pz = 34.5; k.py = 15;
  r.kendi = F.dogaKoy(h(28, 14, 34), 'kum') === false && __g(28, 15, 34) === 0;
  r.gecersiz = F.dogaKoy(h(24, 14, 32), 'yok') === false;
  return r;
});
bak('kum, toprak, kar, tohum, fidan ve lav gösterilen yüze konur', doga.kum && doga.toprak && doga.kar && doga.tohum && doga.fidan && doga.lav && doga.dolu, JSON.stringify(doga));
bak('karın üstüne kar: örtü kalınlaşır', doga.kalin);
bak('kendi durduğu yere kum dökülmez; tanınmayan şey konmaz', doga.kendi && doga.gecersiz);

// ---------- Sandal: yanına gidince ipucu, E ile biner ----------
await F(() => { const F = __fanus; window.__s = F.nesneKoy(F.ESYA_NO.sandal, 37, 15, 18, 0, 0); });
bak('sandal göle konur', await F(() => !!__s));
await dur(30.5, 19.5, 0, -.3, false);
await F(() => __fanus.yonetIstemYaz());
bak('uzaktayken ipucu sandalı önermez', !/Sandala bin/.test((await el()).istem), (await el()).istem);
await dur(35.5, 19.5, 0, -.3, false);
await F(() => { __fanus.kontrol().etiket = null; __fanus.yonetIstemYaz(); });
bak('sandalın yanında ipucu "Sandala bin" der', /Sandala bin/.test((await el()).istem) && await F(() => __fanus.yonetIsNe().ne === 'bin'), (await el()).istem);
await s.keyboard.press('e'); await s.waitForTimeout(300);
let t = await F(() => __tekne());
const bindi = await F(() => { const k = __fanus.kontrol(); return { durum: k.c.durum, poz: !!k.c.poz, esya: __sandal().length, ad: document.getElementById('yonetAd').textContent, ipucu: document.getElementById('yonetIpucu').textContent, px: k.px, pz: k.pz, py: k.py, uzak: k.uzak }; });
bak('E: köylü sandala biner, sandal eşya olmaktan çıkar', !!t && bindi.esya === 0 && Math.abs(t.x - 37.5) < .01 && Math.abs(t.z - 19.5) < .01 && Math.abs(t.a - Math.PI / 2) < .01, JSON.stringify(t));
bak('köylü öndeki oturakta oturur', bindi.durum === D_OTUR && bindi.poz && Math.abs(bindi.px - 37.5) < .05 && Math.abs(bindi.pz - 20) < .05 && bindi.py > 15 && bindi.py < 15.4, JSON.stringify(bindi));
bak('yönetme çubuğu sandalın tuşlarını yazar', /sandalda/.test(bindi.ad) && /W ileri/.test(bindi.ipucu) && /dümen/.test(bindi.ipucu), bindi.ad + ' | ' + bindi.ipucu);

// ---------- Sürmek: W ileri, S geri, A ve D dümen; bakış sandalla birlikte döner ----------
await F(() => __sur(['w'], 90));
let t1 = await F(() => __tekne());
bak('W: sandal burnunun baktığı yöne gider', t1.z - t.z > 3 && Math.abs(t1.x - t.x) < .2 && t1.su, JSON.stringify(t1));
await F(() => __sur(['s'], 90));
let t2 = await F(() => __tekne());
bak('S: geri gider (daha yavaş)', t2.z < t1.z - .6 && t1.z - t2.z < t1.z - t.z, (t1.z - t2.z).toFixed(2));
await F(() => __koyTekne(44.5, 20.5, Math.PI / 2));
t = await F(() => __tekne());
await F(() => __sur(['w', 'd'], 50));
t1 = await F(() => __tekne());
bak('D: dümen sağa kırar, bakış sandalla birlikte döner', t1.a > t.a + .5 && Math.abs((t1.bakY - t.bakY) - (t1.a - t.a)) < 1e-6, (t1.a - t.a).toFixed(2));
await F(() => __sur(['w', 'a'], 100));
t2 = await F(() => __tekne());
bak('A: dümen sola kırar', t2.a < t1.a - .8, (t2.a - t1.a).toFixed(2));
await F(() => { __koyTekne(44.5, 20.5, 0); __sur(['w'], 80, false); });
bak('giderken yelken bir yana açılır', Math.abs((await F(() => __tekne())).yel) > .15, 'yel ' + (await F(() => __tekne())).yel.toFixed(2));
await F(() => { __fanus.kontrol().tekne.v = 0; });

// ---------- Çarpışma: karaya, kayaya, köprüye, cama ----------
await F(() => { __koyTekne(48.5, 20.5, -Math.PI / 2); __sur(['w'], 320); });      // kuzey kıyısına dik
t = await F(() => __tekne());
bak('kıyıya dik sürülünce durur, karaya çıkmaz', t.gir < .07 && t.su && t.z > 15 && t.z < 16.2, JSON.stringify(t));
await F(() => { __koyTekne(41.5, 27.9, 0); __sur(['w'], 320); });                    // kayaya dik
t = await F(() => __tekne());
bak('kayaya dik sürülünce durur, içine girmez', t.gir < .07 && t.su && t.x < 43.3, JSON.stringify(t));
await F(() => { __koyTekne(41.5, 25.9, .3); __sur(['w'], 420); });                   // kayanın köşesini sıyırarak
t = await F(() => __tekne());
bak('kayanın köşesini sıyırınca yanından geçer', t.gir < .07 && t.su && t.x > 47, JSON.stringify(t));
await F(() => { __koyTekne(41.5, 26.3, .3); __sur(['w'], 300); });                   // kayanın yüzüne çapraz: yüz boyunca kayıp çevresinden dolanır
t = await F(() => __tekne());
bak('kayanın yüzüne çapraz gelince yüz boyunca kayıp dolanır', t.gir < .07 && t.su && t.z > 29.5, JSON.stringify(t));
await F(() => { __koyTekne(41.5, 31.5, -2.2); __sur(['w'], 225, false); });          // batı kıyısına çapraz: kıyı boyunca dönüp kayar
t = await F(() => __tekne());
bak('kıyıya çapraz gelince kıyı boyunca döner, kaymayı sürdürür', t.gir < .07 && t.su && t.z < 24.8 && t.z > 15.6 && Math.abs(t.v) > .02 && Math.abs(Math.cos(t.a)) < .4 && Math.sin(t.a) < 0, JSON.stringify(t));
await F(() => { __koyTekne(48.5, 31.5, Math.PI / 2); __sur(['w'], 320); });          // alçak köprü: direk geçmez
t = await F(() => __tekne());
bak('direk alçak köprünün altından geçmez (burun girer, direk dayanır)', t.z > 34.8 && t.z < 36.2, JSON.stringify(t));
// Cam: gerçek denizde, camın dibinde. Çapraz gelince cam boyunca kayar, hızını toplar.
const deniz = await F(() => {
  const F = __fanus, k = F.kontrol(), tb = k.tekne, SY = F.NX * F.NZ;
  const eski = { x: tb.x, z: tb.z, y: tb.y, a: tb.a };
  // batıda, karenin dışında açık deniz ara
  let yer = null;
  for (const z of [31, 32, 30, 33, 29, 34, 28, 35, 27, 36]) { if (yer !== null) break; let tam = true; for (let x = 2; x < 8; x++) { const i = 9 * SY + z * F.NX + x; if (F.ic[i] && !(F.g[i] === 3 && F.g[i + SY] === 0)) tam = false; } if (tam) yer = z; }
  if (yer === null) return { yok: true };
  tb.y = tb.yy = 10; __koyTekne(5.5, yer + .5, Math.PI - .9);      // cama çapraz
  __sur(['w'], 200, false);
  const r = __tekne(), u = Math.hypot(r.x - 32, r.z - 32);
  tb.y = tb.yy = eski.y; __koyTekne(eski.x, eski.z, eski.a);
  return { r, u, yer };
});
bak('cama çapraz gelince camın içinde kalır, cam boyunca kayar', !deniz.yok && deniz.r.gir < .07 && deniz.u < 31 && Math.abs(deniz.r.v) > .03 && Math.abs(deniz.r.z - (deniz.yer + .5)) > 3, JSON.stringify(deniz));

// ---------- Kareler arasında: kamera sandalla birlikte düzgün döner (yüksek hızlı ekran) ----------
const donus = await F(() => {
  const F = __fanus, k = F.kontrol();
  __koyTekne(45.5, 21.5, 0);
  k.tus = Object.create(null); k.tus.w = true; k.tus.d = true;
  for (let n = 0; n < 40; n++) F.kare(16.6);
  const a = []; let once = null;
  for (let n = 0; n < 72; n++) { const q = F.kare(6.94), ac = Math.atan2(-q.r2[2], -q.r2[0]); if (once !== null) { let f = ac - once; f -= Math.round(f / 6.2832) * 6.2832; a.push(f); } once = ac; }
  k.tus = Object.create(null); k.tekne.v = 0;
  return { en: Math.max(...a), enaz: Math.min(...a), ort: a.reduce((x, y) => x + y, 0) / a.length };
});
bak('144 Hz ekranda dönüş kareler arasında düzgün (takılıp sıçramaz)', donus.enaz > 0 && donus.en < donus.ort * 1.8 && donus.enaz > donus.ort * .4, JSON.stringify(donus));

// ---------- Çizim: sandal dört ana yönde eşyanın düz çizimiyle aynı yere düşer ----------
const cizim = await F(() => {
  const F = __fanus, k = F.ESYA_NO.sandal; let enFark = 0, adet = 0;
  for (let yon = 0; yon < 4; yon++) {
    const bek = []; F.esyaKutular(k, 40, 15, 20, yon, (cx, cy, cz, hx, hy, hz) => bek.push([cx, cy, cz, hx, hy, hz]));
    const yat = yon & 1, ku = F.kutular(() => F.tekneKutular(k, 40 + (yat ? 1.5 : .5), 15, 20 + (yat ? .5 : 1.5), F.TEKNE_ACI[yon], 0, 0, 0));
    adet = ku.length;
    if (ku.length !== bek.length) return { enFark: 99, adet, bek: bek.length };
    ku.forEach((q, n) => { const e = bek[n]; for (let m = 0; m < 3; m++) { enFark = Math.max(enFark, Math.abs(q[m] - e[m]), Math.abs(Math.abs(q[3 + m]) + Math.abs(q[6 + m]) + Math.abs(q[9 + m]) - e[3 + m])); } });
  }
  return { enFark, adet };
});
bak('sandalın açılı çizimi dört ana yönde düz çizimle örtüşür', cizim.enFark < 1e-4 && cizim.adet > 10, JSON.stringify(cizim));

// ---------- Olta: sandaldan da atılır; balık oltanın ucuna çekilir ----------
await F(() => { __koyTekne(45.5, 21.5, 0); });
await s.keyboard.press('f'); await s.waitForTimeout(250);
const olta = await F(() => { const k = __fanus.kontrol(), o = k.olta; return o ? { su: __g(Math.floor(o.x), Math.floor(o.y), Math.floor(o.z)), durum: k.c.durum, py: k.py, uz: Math.hypot(o.x - k.px, o.z - k.pz) } : null; });
bak('F: sandaldan olta atılır, köylü ayağa kalkar', !!olta && olta.su === SU && olta.durum === D_OLTA && olta.uz > 1.4, JSON.stringify(olta));
const erzak0 = await F(() => __fanus.yasam().erzak);
let tuttu = null;
for (let n = 0; n < 14 && !tuttu; n++) {
  tuttu = await F(() => { const F = __fanus, k = F.kontrol(), o = k.olta; o.sure = 1; F.canlilar(); F.yonetAdim(); return o.tuttu && o.vurdu > 0 ? { vurdu: o.vurdu, hata: F.ciz() } : null; });
}
bak('balık tutulunca erzak artar, balık oltanın ucuna çekilir; çizim hatasız', !!tuttu && tuttu.vurdu > 40 && tuttu.hata === 0 && await F(() => __fanus.yasam().erzak) >= erzak0 + 2, JSON.stringify(tuttu));
await s.keyboard.press('v'); await s.waitForTimeout(300);
bak('sandalda gözünden bakarken çizim hatasız', await F(() => __fanus.ciz()) === 0 && await F(() => __fanus.kontrol().birinci) === true);
await s.keyboard.press('v'); await s.waitForTimeout(200);
await F(() => __sur(['w'], 20));
bak('sürmeye başlayınca olta toplanır, köylü oturur', await F(() => { const k = __fanus.kontrol(); return !k.olta && k.c.durum === 2; }));

// ---------- İnmek: kıyıya yanaşınca E; sandal olduğu yere bağlanır ----------
await F(() => { __koyTekne(45.5, 24.5, 0); __fanus.yonetIstemYaz(); });
bak('açıkta inilecek yer yok: ipucu inmeyi önermez', !/Sandaldan in/.test((await el()).istem) && await F(() => __fanus.yonetIsNe().ne === 'inilmez'), (await el()).istem);
await s.keyboard.press('e'); await s.waitForTimeout(200);
bak('açıkta E inmez', await F(() => !!__fanus.kontrol().tekne));
await F(() => { __koyTekne(36.95, 24.6, Math.PI / 2 + .3); __fanus.kontrol().etiket = null; __fanus.yonetIstemYaz(); });      // batı kıyısına yanaşmış, çapraz
bak('kıyıya yanaşınca ipucu "Sandaldan in" der', /Sandaldan in/.test((await el()).istem), (await el()).istem);
await s.keyboard.press('e'); await s.waitForTimeout(120);
const indi = await F(() => { const k = __fanus.kontrol(), sd = __sandal(); return { tekne: !!k.tekne, p: [k.px, k.py, k.pz], alt: __g(Math.floor(k.px), Math.floor(k.py) - 1, Math.floor(k.pz)), sd, uzak: k.uzak, durum: k.c.durum }; });
bak('E: köylü kıyıya iner (ayağının altı kara)', !indi.tekne && indi.alt === TAS && indi.p[1] === 15 && indi.p[0] < 36, JSON.stringify(indi));
bak('sandal olduğu yerde yeniden eşya olur', indi.sd.length === 1 && Math.abs(indi.sd[0].x - 36) <= 1 && Math.abs(indi.sd[0].z + 1.5 - 24.6) <= 1.6 && indi.sd[0].y === 15, JSON.stringify(indi.sd));
bak('sandal yerine kayarak yanaşır (bir anda sıçramaz)', indi.sd[0].kay !== null && indi.sd[0].kay > .3, 'kay ' + indi.sd[0].kay);
bak('kayma kısa sürede biter', await bekleKi(() => __sandal()[0].kay === null, 6000));
bak('çizim hatasız', await F(() => __fanus.ciz()) === 0);
await F(() => { __fanus.kontrol().etiket = null; __fanus.yonetIstemYaz(); });
bak('inince ipucu yeniden binmeyi önerir', /Sandala bin/.test((await el()).istem), (await el()).istem);

// ---------- Sürerken kayıt: sandal ve köylü bindikleri yerde yazılır ----------
await s.keyboard.press('e'); await s.waitForTimeout(250);
const kayit = await F(() => {
  const F = __fanus, k = F.kontrol(), tb = k.tekne;
  if (!tb) return null;
  const eski = tb.eski.slice(), binis = tb.binis.slice();
  __koyTekne(46.5, 22.5, 1);
  const v = F.durum(), sd = v.ns.filter(a => a[0] === 'sandal'), ben = v.yr.find(a => a[6] === k.c.kimlik);
  return { eski, binis, sd, ben: ben && ben.slice(1, 4), esya: __sandal().length };
});
bak('sürerken alınan kayıtta sandal bindiği yerde durur', !!kayit && kayit.esya === 0 && kayit.sd.length === 1 && kayit.sd[0].slice(1, 5).join() === kayit.eski.join(), JSON.stringify(kayit));
bak('sürerken alınan kayıtta köylü bindiği yerde durur', !!kayit && !!kayit.ben && kayit.ben.join() === kayit.binis.join(), JSON.stringify(kayit && kayit.ben));

// ---------- Sürerken çıkmak (X): köylü en yakın karaya iner, sandal olduğu yerde kalır ----------
await s.keyboard.press('x'); await s.waitForTimeout(300);
const cikti = await F(() => { const F = __fanus, c = __c, sd = __sandal(); return { kontrol: F.kontrol() === null, c: [c.x, c.y, c.z], alt: __g(c.x, c.y - 1, c.z), kendi: __g(c.x, c.y, c.z), sd, cubuk: document.getElementById('yonetCubuk').hidden, istem: document.getElementById('yonetIstem').hidden, sakli: document.documentElement.classList.contains('cubuk-sakli') }; });
bak('X: yönetme biter, köylü karada durur', cikti.kontrol && (cikti.alt === TOPRAK || cikti.alt === TAS) && cikti.kendi === HAVA, JSON.stringify(cikti));
bak('sandal gölde, bırakıldığı yerin yakınında kalır', cikti.sd.length === 1 && Math.abs(cikti.sd[0].x - 46) <= 2 && Math.abs(cikti.sd[0].z - 21) <= 2.5, JSON.stringify(cikti.sd));
bak('çıkınca çubuklar ve ipucu gizlenir', cikti.cubuk && cikti.istem && !cikti.sakli);

// ---------- Yönet aracıyla sandala dokununca en yakın köylü biner ----------
await F(() => { const F = __fanus, c = __c; for (const o of F.koy().nesneler.slice()) F.nesneKaldir(o); window.__s = F.nesneKoy(F.ESYA_NO.sandal, 38, 15, 22, 0, 0); c.x = 33; c.y = 15; c.z = 23; c.fx = 33.5; c.fy = 15; c.fz = 23.5; c.durum = 1; c.sure = 900; c.bekle = 900; c.yol = null; c.hed = null; F.kam(.6, .9, 1, 0, 0); F.uyandir(); });
await s.keyboard.press('g'); await s.waitForTimeout(300);
await kareBekle();
p = await F(() => __fanus.ekran(38.5, 15, 23.5));
await s.mouse.move(p[0], p[1]); await s.waitForTimeout(150);
await s.mouse.down(); await s.mouse.up(); await s.waitForTimeout(400);
const arac = await F(() => { const k = __fanus.kontrol(); return { kontrol: !!k, tekne: !!(k && k.tekne), kim: !!k && k.c === __c, esya: __sandal().length }; });
bak('Yönet aracıyla sandala dokununca en yakın köylü biner', arac.kontrol && arac.tekne && arac.kim && arac.esya === 0, JSON.stringify(arac));
await F(() => { __koyTekne(36.7, 23.5, Math.PI / 2); });
await s.keyboard.press('e'); await s.waitForTimeout(250);

// ---------- Olta suyu kendisi bulur: köylü suya sırtını dönmüş olsa da ----------
await dur(35.4, 30.5, Math.PI, -.2, false);      // batıya (karaya) bakıyor; göl arkasında
await s.keyboard.press('f'); await s.waitForTimeout(300);
const arkada = await F(() => { const k = __fanus.kontrol(), o = k.olta; return o ? { x: o.x, su: __g(Math.floor(o.x), Math.floor(o.y), Math.floor(o.z)), a: o.a, fyon: k.c.fyon } : null; });
bak('suya sırtı dönükken F yakındaki suyu bulur, köylü suya döner', !!arkada && arkada.su === SU && arkada.x > 36 && Math.cos(arkada.a) > .3, JSON.stringify(arkada));
await s.keyboard.press('f'); await s.waitForTimeout(150);
await dur(20.5, 44.5, 0, -.2, false);
await s.keyboard.press('f'); await s.waitForTimeout(200);
bak('yakında su yoksa olta atılmaz', await F(() => !__fanus.kontrol().olta));
// Duvarın arkasındaki suya olta atılmaz
await F(() => { for (let z = 28; z < 34; z++) for (let y = 15; y < 19; y++) __koy(36, y, z, 20); });
await dur(35.4, 30.5, 0, -.2, false);
await s.keyboard.press('f'); await s.waitForTimeout(250);
const duvar = await F(() => { const o = __fanus.kontrol().olta; return o ? { x: o.x, z: o.z } : null; });
bak('duvarın tam arkasındaki suya atılmaz (açık bir yer bulur ya da atmaz)', !duvar || duvar.z < 28 || duvar.z >= 34, JSON.stringify(duvar));
if (duvar) { await s.keyboard.press('f'); await s.waitForTimeout(120); }
await F(() => { for (let z = 28; z < 34; z++) for (let y = 15; y < 19; y++) __koy(36, y, z, 0); });

// ---------- Köylü olmayan canlıda çubuk iki düğmeye küçülür ----------
await s.keyboard.press('x'); await s.waitForTimeout(250);
await F(() => { const F = __fanus, k = F.yuruyenBirak(1, 30, 24, 15); F.yonetBasla({ tip: 'yuruyen', c: k }); F.yonetCubukGoster(250); });
await s.mouse.move(600, 200);
const kucuk = await bekleKi(() => __fanus.el().sakli === true);
await s.waitForTimeout(350);
const koyun = await F(() => { const c = document.getElementById('yonetCubuk'), st = getComputedStyle(c); return { ad: getComputedStyle(document.getElementById('yonetAd')).display, ipucu: getComputedStyle(document.getElementById('yonetIpucu')).display, op: +st.opacity, pe: st.pointerEvents, cik: getComputedStyle(document.getElementById('yonetCik')).display, el: !document.getElementById('elCubuk').hidden, istem: !document.getElementById('yonetIstem').hidden }; });
bak('koyunu yönetirken çubuk iki düğmeye küçülür, tıklanabilir kalır', kucuk && koyun.ad === 'none' && koyun.ipucu === 'none' && koyun.op > .5 && koyun.pe !== 'none' && koyun.cik !== 'none' && !koyun.el && !koyun.istem, JSON.stringify(koyun));
await s.click('#yonetCik'); await s.waitForTimeout(250);
bak('küçülmüş çubuktaki Çık düğmesi çalışır', await F(() => __fanus.kontrol() === null));

// ---------- Gözler tercihlerde saklanır ----------
await F(() => __fanus.yonetBasla({ tip: 'yuruyen', c: __c }));
await s.keyboard.press('1'); await s.waitForTimeout(100);
await s.keyboard.press('r'); await s.waitForTimeout(200);
await s.click('#elCanta .canta-oge[data-id="lav"]'); await s.waitForTimeout(150);
await s.keyboard.press('3'); await s.waitForTimeout(100);
await s.click('#elCanta .canta-oge[data-id="b27"]'); await s.waitForTimeout(150);
e = await el();
bak('çantadan seçilenler gözlere konur', e.gozler[0] === 'lav' && e.gozler[2] === 'b27' && e.blok === 27, JSON.stringify(e.gozler));
bak('çantada çubuktaki şeylerin göz numarası yazar', await F(() => { const b = document.querySelector('#elCanta .canta-oge[data-id="lav"] i'); return !!b && b.textContent === '1'; }));
await s.keyboard.press('x'); await s.waitForTimeout(200);
// Saklama ve okuma aynı sayfada: gözler sıfırlanır, tercihler yeniden okunur
const gidis = await F(() => { const F = __fanus, kayit = JSON.parse(localStorage.getItem('fanus3b.tercih')).goz; F.gozlerAyarla(null); const sifir = F.el().gozler.slice(); F.tercihOku(); return { kayit, sifir, geri: F.el().gozler.slice() }; });
bak('gözler tercihlere yazılır ve oradan geri okunur', gidis.kayit[0] === 'lav' && gidis.kayit[2] === 'b27' && gidis.sifir[0] === 'b0' && gidis.geri[0] === 'lav' && gidis.geri[2] === 'b27', JSON.stringify(gidis));
await s.waitForTimeout(600);
await kur();
const okunan = await F(() => { try { return JSON.parse(localStorage.getItem('fanus3b.tercih')).goz || null; } catch (_) { return 'okunamadı'; } });
await F(() => __fanus.yonetBasla({ tip: 'yuruyen', c: __c }));
await s.waitForTimeout(300);
e = await el();
bak('sayfa yenilenince gözler aynı kalır', e.gozler[0] === 'lav' && e.gozler[2] === 'b27', JSON.stringify(e.gozler) + ' | depoda: ' + JSON.stringify(okunan));
await F(() => { __fanus.gozlerAyarla(null); __fanus.tercihSakla(); });
await s.keyboard.press('x'); await s.waitForTimeout(200);

bak('çizim hatasız', await F(() => __fanus.ciz()) === 0);
bak('sayfa hatasız', hatalar.length === 0, hatalar.slice(0, 4).join(' | '));
console.log('\nyeni7: ' + gecen + ' geçti, ' + kalan + ' kaldı');
await b.close();
process.exit(kalan ? 1 : 0);
