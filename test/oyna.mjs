// Köylüyle oynamak: malzeme çubuğu, tek tek küp kırma ve koyma, hedef çerçevesi, olta, oturma, yatma, konuşma, hayvan sevme.
// Kullanım: node test2/oyna.mjs [sayfa]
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
const TOPRAK = 15, TUGLA = 21, TAHTA = 20, SU = 3, ESYA = 27, HAVA = 0, D_OTUR = 2, D_UYU = 3, D_OLTA = 4, D_KONUS = 6;
// Düz deneme alanı: y 14'e kadar toprak, üstü boş; bir gölet; bir köylü (30, 15, 30)
await F(() => {
  const F = __fanus, g = F.g, d = F.d, NX = F.NX, SY = NX * F.NZ, k = F.koy(), c0 = F.canli();
  for (const o of k.nesneler.slice()) F.nesneKaldir(o);
  for (const r of k.yapilar.slice()) F.yapiKaldir(r);
  k.yuruyenler.length = 0; k.kuslar.length = 0; if (window.__fanus.benEv) window.__fanus.benEv(null); c0.yengecler.length = 0; c0.baliklar.length = 0; c0.kelebekler.length = 0;
  for (let y = 1; y < F.NY - 1; y++) for (let z = 8; z < 56; z++) for (let x = 8; x < 56; x++) { const i = y * SY + z * NX + x; if (!F.ic[i]) continue; g[i] = y <= 14 ? 15 : 0; d[i] = 0; }
  for (let z = 28; z < 33; z++) for (let x = 40; x < 46; x++) { g[14 * SY + z * NX + x] = 3; g[13 * SY + z * NX + x] = 3; }
  F.ayarla({ zamanAkar: false, gun: .45, havaAcik: false });
  // Rengi sabit (0: hasır şapkalı çiftçi). gorunusAta yaşı renkten çıkarır: rastgele renkle altıda bir çocuk çıkıyor, olta denetimleri o zaman kalıyordu.
  const c = F.yuruyenBirak(0, 30, 30, 15, 0);
  c.yas = F.YAS_ERGEN + 100; c.cins = 0;
  window.__c = c;
  window.__g = (x, y, z) => g[y * SY + z * NX + x];
  window.__say = t => { let n = 0; for (let y = 15; y < 40; y++) for (let z = 8; z < 56; z++) for (let x = 8; x < 56; x++) if (g[y * SY + z * NX + x] === t) n++; return n; };
  window.__bos = () => { let n = 0; for (let z = 26; z < 35; z++) for (let x = 28; x < 37; x++) if (g[14 * SY + z * NX + x] === 0) n++; return n; };      // köylünün çevresinde kırılmış yer küpleri
  // Köylüyü bir yere koyup bir yöne baktırır (gözünden)
  window.__dur = (x, z, bakY, bakE, birinci) => { const k = F.kontrol(); k.px = x; k.pz = z; k.py = 15; k.vy = 0; k.bakY = bakY; k.bakE = bakE; k.tus = Object.create(null); if (birinci !== undefined && k.birinci !== birinci) document.getElementById('yonetBakis').click(); k.ilk = true; };
});
await s.waitForTimeout(300);
const g = (x, y, z) => F(([x, y, z]) => __g(x, y, z), [x, y, z]);
const say = t => F(t => __say(t), t);
// Sayfa en az iki kare çizene kadar bekler (yavaş ortamda sabit süre yetmeyebilir): kamera ve gösterilen küp güncel olsun
const kareBekle = () => s.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))));
const ekranP = async (x, y, z) => { await s.waitForTimeout(200); await kareBekle(); return F(([x, y, z]) => __fanus.ekranP(x, y, z), [x, y, z]); };
const dur = async (x, z, bakY, bakE, birinci) => { await F(([x, z, a, e, b]) => __dur(x, z, a, e, b), [x, z, bakY, bakE, birinci]); await s.waitForTimeout(300); await kareBekle(); };
const el = () => F(() => __fanus.el());
const kd = async () => { await kareBekle(); return kdHemen(); };
const kdHemen = () => F(() => { const k = __fanus.kontrol(); return k ? { p: [k.px, k.py, k.pz], otur: k.otur ? k.otur.tip : null, olta: !!k.olta, durum: k.c.durum, hedef: k.hedef, is: k.is } : null; });
const gecmis = () => F(() => __fanus.blokDurum().gecmis);

// ---------- Malzeme çubuğu ----------
bak('köylü yokken malzeme çubuğu gizli', !(await el()).gorunur);
await F(() => __fanus.yonetBasla({ tip: 'yuruyen', c: __c }));
await s.waitForTimeout(500);
let e = await el();
bak('köylüyü yönetince malzeme çubuğu açılır', e.gorunur && await F(() => document.documentElement.classList.contains('elde') || document.body.classList.contains('elde') || !!document.querySelector('.elde')));
bak('çubukta iş düğmesi, on göz, çanta, bakış ve çıkış düğmeleri var', e.goz === 14 && e.gozler.length === 10, 'göz ' + e.goz);
const kutu = await F(() => { const a = document.getElementById('elCubuk').getBoundingClientRect(), y = document.getElementById('yonetCubuk').getBoundingClientRect(); return { a: [a.left, a.top, a.right, a.bottom], y: [y.left, y.top, y.right, y.bottom], w: innerWidth, h: innerHeight }; });
bak('çubuk ekranın içinde, yönetme çubuğuyla üst üste değil', kutu.a[0] >= 0 && kutu.a[2] <= kutu.w && kutu.a[3] <= kutu.h && kutu.y[3] <= kutu.a[1] + 1, JSON.stringify(kutu));

// ---------- Gözünden: tek tık bir küp kırar ----------
await dur(30.5, 30.5, 0, -.5, true);                 // +x yönüne, biraz aşağı bakar
let p = await ekranP(32.5, 15, 30.5);                // iki küp ötedeki yer küpünün üst yüzü
bak('gözünden bakarken yer ekranda', !!p && p[0] > 100 && p[0] < 1000 && p[1] > 100 && p[1] < 700, JSON.stringify(p));
await s.mouse.move(p[0], p[1]);
await s.waitForTimeout(300);
let k = await kd();
bak('imleç gezinince gösterilen küp bulunur', !!k.hedef && k.hedef.x === 32 && k.hedef.y === 14 && k.hedef.z === 30 && !k.hedef.uzak, JSON.stringify(k.hedef));
let on = await F(() => __fanus.onizle());
bak('gösterilen küpün çerçevesi çizilir', !!on && on.tip === 'blok' && on.x === 32 && on.y === 14 && on.z === 30 && on.ince === true && on.yuz.join() === '0,1,0', JSON.stringify(on));
let g0 = await gecmis(), bos0 = await F(() => __bos());
await s.mouse.click(p[0], p[1]);
await s.waitForTimeout(250);
bak('sol tık: gösterilen küp kırılır', await g(32, 14, 30) === HAVA && await F(() => __bos()) === bos0 + 1, 'küp ' + await g(32, 14, 30));
bak('kırma geçmişe tek işlem olarak yazılır', await gecmis() === g0 + 1);
bak('kırarken köylü çalışma duruşuna geçer', (await F(() => __fanus.kontrol().is)) >= 0);

// ---------- Sağ tık bir küp koyar ----------
p = await ekranP(33.5, 15, 30.5);
await s.mouse.move(p[0], p[1]); await s.waitForTimeout(250);
let t0 = await say(TAHTA);
await s.mouse.click(p[0], p[1], { button: 'right' });
await s.waitForTimeout(250);
bak('sağ tık: gösterilen yüze seçili malzemeden bir küp konur', await g(33, 15, 30) === TAHTA && await say(TAHTA) === t0 + 1, 'küp ' + await g(33, 15, 30) + ' say ' + await say(TAHTA));
// Konan küpün yan yüzüne bir tane daha: yukarı değil, bana doğru
p = await ekranP(33, 15.5, 30.5);
await s.mouse.move(p[0], p[1]); await s.waitForTimeout(250);
k = await kd();
bak('küpün bana bakan yüzü gösterilir', !!k.hedef && k.hedef.x === 33 && k.hedef.y === 15 && k.hedef.bx === 32 && k.hedef.by === 15, JSON.stringify(k.hedef));
// Rakam tuşu malzeme seçer
await s.keyboard.press('2'); await s.waitForTimeout(120);
e = await el();
bak('2 tuşu ikinci malzemeyi seçer', e.blok === 1);
const secili = await F(() => [...document.querySelectorAll('#elCubuk .el-goz[aria-pressed="true"]')].map(b => b.getAttribute('aria-label')));
bak('seçili göz çubukta işaretli', secili.length === 1 && secili[0] === await F(() => __fanus.BLOK[1].ad) + ' (2)', secili.join());      // 0.7: etiket tuşu da söyler
await s.mouse.click(p[0], p[1], { button: 'right' });
await s.waitForTimeout(250);
bak('seçilen malzeme konur (tuğla), tam bir küp', await g(32, 15, 30) === TUGLA && await say(TUGLA) === 1, 'küp ' + await g(32, 15, 30));

// ---------- Sürükleyince bakış döner, küp kırılmaz ----------
g0 = await gecmis();
let bak0 = await F(() => __fanus.kontrol().bakY);
await s.mouse.move(700, 300); await s.mouse.down(); await s.mouse.move(760, 310, { steps: 4 }); await s.mouse.up();
await s.waitForTimeout(200);
bak('sürükleyince bakış döner, küp kırılmaz', await gecmis() === g0 && Math.abs(await F(() => __fanus.kontrol().bakY) - bak0) > .2);

// ---------- Uzaktaki küpe uzanamaz ----------
await dur(30.5, 30.5, 0, -.12, true);
p = await ekranP(41.5, 15, 34.5);      // önündeki küplerin yanından geçen bir doğrultu
g0 = await gecmis();
if (p) { await s.mouse.move(p[0], p[1]); await s.waitForTimeout(250); await s.mouse.click(p[0], p[1]); await s.waitForTimeout(200); }
k = await kd();
bak('uzaktaki küp kırılmaz, çerçevesi de çizilmez', !!p && await gecmis() === g0 && (!k.hedef || k.hedef.uzak) && !(await F(() => __fanus.onizle())), JSON.stringify(k.hedef));

// ---------- Kendi durduğu yere koyamaz ----------
await dur(20.5, 20.5, 0, -1.3, true);                // ayağının dibine bakar
p = await ekranP(20.6, 15, 20.5);
g0 = await gecmis();
await s.mouse.move(p[0], p[1]); await s.waitForTimeout(250);
await s.mouse.click(p[0], p[1], { button: 'right' }); await s.waitForTimeout(200);
bak('kendi durduğu yere küp koyamaz', await gecmis() === g0 && await g(20, 15, 20) === HAVA, 'küp ' + await g(20, 15, 20));

// ---------- Q: sol tık koyar, sağ tık kırar ----------
await dur(24.5, 20.5, 0, -.5, true);
await s.keyboard.press('q'); await s.waitForTimeout(120);
bak('Q iş düğmesini çevirir', (await el()).koy === true);
p = await ekranP(26.5, 15, 20.5);
await s.mouse.move(p[0], p[1]); await s.waitForTimeout(250);
await s.mouse.click(p[0], p[1]); await s.waitForTimeout(250);
bak('çevrilince sol tık küp koyar', await g(26, 15, 20) === TUGLA, 'küp ' + await g(26, 15, 20));
p = await ekranP(26.5, 16, 20.5);
await s.mouse.move(p[0], p[1]); await s.waitForTimeout(250);
await s.mouse.click(p[0], p[1], { button: 'right' }); await s.waitForTimeout(250);
bak('çevrilince sağ tık küp kırar', await g(26, 15, 20) === HAVA, 'küp ' + await g(26, 15, 20));
await s.keyboard.press('q'); await s.waitForTimeout(120);
bak('Q yeniden çevirir', (await el()).koy === false);

// ---------- Geri al ----------
g0 = await gecmis();
await s.keyboard.press('Control+z'); await s.waitForTimeout(200);
bak('yönetirken Ctrl+Z son küpü geri alır', await gecmis() === g0 - 1 && await g(26, 15, 20) === TUGLA, 'küp ' + await g(26, 15, 20));
await s.keyboard.press('Control+y'); await s.waitForTimeout(200);
bak('Ctrl+Y yineler', await gecmis() === g0 && await g(26, 15, 20) === HAVA);

// ---------- R: çanta (bütün malzemeler); dokunulan şey seçili göze konur ----------
const nBlok = await F(() => __fanus.BLOK.length), nEsyaT = await F(() => __fanus.ESYA_T.filter(T => !T.gizli && !T.yapiya && !__fanus.pazarKilitli(T.k)).length);      // 1.2: pazardan alınmamış eşya çantada yok
await s.keyboard.press('1'); await s.waitForTimeout(100);
await s.keyboard.press('r'); await s.waitForTimeout(200);
e = await el();
const canta = await F(() => ({ gorunur: !document.getElementById('elCanta').hidden, oge: document.querySelectorAll('#elCanta .canta-oge').length }));
bak('R çantayı açar: bütün malzemeler, doğadan yedi şey, Alan kopyala (0.9), dört tohum ve eşyalar', e.canta === true && canta.gorunur && canta.oge === nBlok + 7 + 4 + 4 + nEsyaT,      // 1.5: araçlar dört (Alan kopyala, Kartopu, Kazma, Fener)
 JSON.stringify(canta));
await s.click('#elCanta .canta-oge[data-id="b10"]'); await s.waitForTimeout(150);
e = await el();
bak('çantada dokunulan malzeme seçili göze konur', e.gozler[0] === 'b10' && e.blok === 10 && e.secili === 0 && e.canta === true, JSON.stringify(e));
await s.click('#elCanta .canta-oge[data-id="b2"]'); await s.waitForTimeout(150);
e = await el();
bak('çubukta zaten olan malzemeye dokununca o göz seçilir', e.secili === 2 && e.blok === 2 && e.gozler[0] === 'b10', JSON.stringify(e));
g0 = await gecmis();
await s.mouse.click(150, 300); await s.waitForTimeout(200);      // çantanın dışında, fanusun üstünde bir yer (0.8'de çanta uzadı)
bak('çanta açıkken fanusa dokunmak onu kapatır, küp kırmaz', (await el()).canta === false && await gecmis() === g0, JSON.stringify(await el()));
await F(() => __fanus.gozlerAyarla(null));
await s.keyboard.press('r'); await s.waitForTimeout(150);
const cantaAcik = (await el()).canta;
await s.keyboard.press('r'); await s.waitForTimeout(150);
bak('R yeniden basınca çanta kapanır', cantaAcik === true && (await el()).canta === false);
// Çubuktaki göze tıklamak da seçer
await s.click('#elCubuk .el-goz:nth-child(4)'); await s.waitForTimeout(120);
bak('çubuktaki göze tıklayınca malzeme seçilir', (await el()).blok === 2, JSON.stringify(await el()));
await s.keyboard.press('1'); await s.waitForTimeout(100);

// ---------- Arkasından bakarken de kırıp koyar ----------
await dur(24.5, 36.5, 0, -.45, false);
await s.waitForTimeout(500);
p = await ekranP(26.5, 15, 36.5);
await s.mouse.move(p[0], p[1]); await s.waitForTimeout(300);
await s.mouse.click(p[0], p[1]); await s.waitForTimeout(250);
bak('arkasından bakarken sol tık kırar', await g(26, 14, 36) === HAVA, 'küp ' + await g(26, 14, 36));
p = await ekranP(27.5, 15, 36.5);
await s.mouse.move(p[0], p[1]); await s.waitForTimeout(300);
await s.mouse.click(p[0], p[1], { button: 'right' }); await s.waitForTimeout(250);
bak('arkasından bakarken sağ tık koyar', await g(27, 15, 36) === TAHTA, 'küp ' + await g(27, 15, 36));

// ---------- Eşya sol tıkla kaldırılır (0.8'den beri; önceleri kırılmazdı), geri alınır ----------
await F(() => { const F = __fanus; F.nesneKoy(F.ESYA_NO.sandalye, 22, 15, 44, 0, 0); });
await dur(20.5, 44.5, 0, -.35, true);
p = await ekranP(22.5, 15.4, 44.5);
g0 = await gecmis();
const nEsya = await F(() => __fanus.koy().nesneler.length);
await s.mouse.move(p[0], p[1]); await s.waitForTimeout(250);
await s.mouse.click(p[0], p[1]); await s.waitForTimeout(250);
const esyaGitti = await gecmis() === g0 + 1 && await F(() => __fanus.koy().nesneler.length) === nEsya - 1 && await g(22, 15, 44) === HAVA;
await s.keyboard.press('Control+z'); await s.waitForTimeout(200);
bak('eşya sol tıkla kaldırılır; geri alınca yerine gelir', esyaGitti && await F(() => __fanus.koy().nesneler.length) === nEsya && await g(22, 15, 44) === ESYA, 'küp ' + await g(22, 15, 44));

// ---------- E: sandalyeye oturur, yürüyünce kalkar ----------
await s.keyboard.press('e'); await s.waitForTimeout(350);
k = await kd();
bak('E: yakındaki sandalyeye oturur', k.otur === 'otur' && k.durum === D_OTUR, JSON.stringify(k));
const D = await F(() => { const k = __fanus.kontrol(); return { durum: k.c.durum, poz: !!k.c.poz, px: k.px, pz: k.pz }; });
bak('otururken oturma duruşunda ve sandalyenin üstünde', D.poz && Math.abs(D.px - 22.5) < .6 && Math.abs(D.pz - 44.5) < .6, JSON.stringify(D));
await s.keyboard.down('s'); await s.waitForTimeout(450); await s.keyboard.up('s'); await s.waitForTimeout(150);
k = await kd();
bak('yürüyünce kalkar, yerine döner', k.otur === null && Math.abs(k.p[0] - 20.5) < 2.6 && k.p[0] < 21.5 && Math.abs(k.p[2] - 44.5) < .6, JSON.stringify(k));      // 1.5: 450 ms geri yürüyüş tam hızda ~2,1 küp (önceden yavaş karelerde daha az yürüyordu)
// E ile oturup E ile kalkar
await dur(20.5, 44.5, 0, -.35, true);
await s.keyboard.press('e'); await s.waitForTimeout(250);
const otur1 = (await kd()).otur;
await s.keyboard.press('e'); await s.waitForTimeout(250);
bak('E ile oturur, yeniden E ile kalkar', otur1 === 'otur' && (await kd()).otur === null);

// ---------- E: yatağa yatar ----------
await F(() => { const F = __fanus; for (const o of F.koy().nesneler.slice()) F.nesneKaldir(o); F.nesneKoy(F.ESYA_NO.yatak, 22, 15, 48, 0, 0); });
await dur(21.5, 47.5, 0, -.35, true);
await s.keyboard.press('e'); await s.waitForTimeout(350);
k = await kd();
bak('E: yakındaki yatağa yatar, uyku duruşuna geçer', k.otur === 'yat' && k.durum === D_UYU, JSON.stringify(k));
await s.keyboard.press('e'); await s.waitForTimeout(250);
bak('yeniden E ile kalkar', (await kd()).otur === null);
await F(() => { const F = __fanus; for (const o of F.koy().nesneler.slice()) F.nesneKaldir(o); });

// ---------- E: yanındaki köylüyle konuşur; eşiyse kalp çıkar ----------
await F(() => { const F = __fanus, o = F.yuruyenBirak(0, 32, 40, 15, 1); o.yas = F.YAS_ERGEN + 100; o.cins = 1; o.es = __c.kimlik; __c.es = o.kimlik; window.__o = o; });
await dur(30.6, 40.5, 0, -.2, true);
await s.keyboard.press('e'); await s.waitForTimeout(300);
let ko = await F(() => ({ durum: __o.durum, selam: __o.selam, kalp: __o.kalp, ckalp: __c.kalp, cselam: __c.selam }));
bak('E: yanındaki köylü konuşmaya başlar, el sallar', ko.durum === D_KONUS && ko.selam > 0 && ko.cselam > 0, JSON.stringify(ko));
bak('eşiyle konuşunca ikisinin de başında kalp çıkar', ko.kalp > 0 && ko.ckalp > 0, JSON.stringify(ko));
await F(() => { const y = __fanus.koy().yuruyenler; y.splice(y.indexOf(__o), 1); __c.es = 0; });

// ---------- E: koyunu sever ----------
await F(() => { const F = __fanus; window.__k = F.yuruyenBirak(1, 31, 40, 15); });
await s.waitForTimeout(100);
await F(() => { __k.fx = 31.5; __k.fz = 40.5; __k.x = 31; __k.z = 40; });
await s.keyboard.press('e'); await s.waitForTimeout(250);
bak('E: yanındaki koyunu sever (kalp çıkar)', await F(() => __k.kalp) > 0, 'kalp ' + await F(() => __k.kalp));
await F(() => { const y = __fanus.koy().yuruyenler; y.splice(y.indexOf(__k), 1); });

// ---------- F: olta ----------
await dur(24.5, 20.5, 0, -.2, true);
await s.keyboard.press('f'); await s.waitForTimeout(200);
bak('önünde su yokken olta atılmaz', (await kd()).olta === false);
await dur(38.4, 30.5, 0, -.2, true);                  // göletin kıyısı, suya dönük
await s.keyboard.press('f'); await s.waitForTimeout(300);
k = await kd();
const olta = await F(() => { const o = __fanus.kontrol().olta; return o ? { x: o.x, y: o.y, z: o.z, su: __g(Math.floor(o.x), Math.floor(o.y), Math.floor(o.z)) } : null; });
bak('F: kıyıda suya dönükken olta atılır', k.olta === true && !!olta && olta.su === SU, JSON.stringify(olta) + ' ' + JSON.stringify(k) + ' ' + await F(() => document.getElementById('bildiri').textContent + ' | birinci ' + __fanus.kontrol().birinci + ' bakY ' + __fanus.kontrol().bakY + ' su ' + __g(40, 14, 30)));
bak('olta atınca köylü olta duruşunda', k.durum === D_OLTA, 'durum ' + k.durum);
const erzak0 = await F(() => __fanus.yasam().erzak);
// Balığın vurmasını bekleme: sayacı sona al, birkaç kez dene (dörtte bir kaçar)
let tuttu = false;
for (let n = 0; n < 12 && !tuttu; n++) { await F(() => { __fanus.kontrol().olta.sure = 2; }); await s.waitForTimeout(260); tuttu = await F(() => __fanus.yasam().erzak) > erzak0; }
bak('balık vurunca ambara erzak girer', tuttu && await F(() => __fanus.yasam().erzak) >= erzak0 + 2, 'erzak ' + erzak0 + ' → ' + await F(() => __fanus.yasam().erzak));
bak('balık tuttuktan sonra olta suda kalır', (await kd()).olta === true);
await s.keyboard.down('s'); await s.waitForTimeout(350); await s.keyboard.up('s'); await s.waitForTimeout(120);
bak('yürüyünce olta toplanır', (await kd()).olta === false);
// Gözünden bakarken olta çizimi hata vermez
await dur(38.4, 30.5, 0, -.2, true);
await s.keyboard.press('f'); await s.waitForTimeout(500);
bak('gözünden bakarken olta çizilir, çizim hatasız', await F(() => __fanus.ciz()) === 0 && (await kd()).olta === true);
await s.keyboard.press('f'); await s.waitForTimeout(150);
bak('yeniden F oltayı toplar', (await kd()).olta === false);

// ---------- Çocuk köylü: blok koyar ama olta atamaz ----------
await F(() => { __c.yas = 1000; });
await dur(38.4, 30.5, 0, -.2, true);
await s.keyboard.press('f'); await s.waitForTimeout(200);
bak('çocuk olta atamaz', (await kd()).olta === false);
await F(() => { __c.yas = __fanus.YAS_ERGEN + 100; });

// ---------- Teker: yaklaştırır; en yakında gözünden bakışa geçer, geri çekince arkasına döner ----------
await dur(24.5, 36.5, 0, -.3, false);
await s.mouse.move(600, 300);
const uzak0 = await F(() => __fanus.kontrol().uzak);
await s.mouse.wheel(0, -120); await s.waitForTimeout(80);
bak('arkadan bakarken teker yaklaştırır', await F(() => __fanus.kontrol().uzak) < uzak0 && await F(() => __fanus.kontrol().birinci) === false);
for (let n = 0; n < 16; n++) { await s.mouse.wheel(0, -120); await s.waitForTimeout(40); }
await s.waitForTimeout(150);
bak('en yakında bir çentik daha: gözünden bakışa geçer', await F(() => __fanus.kontrol().birinci) === true);
await s.mouse.wheel(0, 120); await s.waitForTimeout(150);
bak('gözünden bakarken teker geri çekince arkasına döner', await F(() => { const k = __fanus.kontrol(); return k.birinci === false && k.uzak >= 1.6 && k.uzak <= 2.5; }));

// ---------- Koyunu yönetince çubuk yok; çıkınca gizlenir ----------
await s.keyboard.press('x'); await s.waitForTimeout(250);
bak('X ile çıkınca malzeme çubuğu gizlenir', !(await el()).gorunur && !(await F(() => !!document.querySelector('.elde'))) && await F(() => __fanus.kontrol()) === null);
await F(() => { const F = __fanus, k = F.yuruyenBirak(1, 30, 24, 15); F.yonetBasla({ tip: 'yuruyen', c: k }); });
await s.waitForTimeout(300);
bak('koyunu yönetirken malzeme çubuğu yok', !(await el()).gorunur);
await s.mouse.click(600, 400); await s.waitForTimeout(200);
await s.keyboard.press('x'); await s.waitForTimeout(200);

bak('çizim hatasız', await F(() => __fanus.ciz()) === 0);
bak('sayfa hatasız', hatalar.length === 0, hatalar.slice(0, 4).join(' | '));
console.log('\noyna: ' + gecen + ' geçti, ' + kalan + ' kaldı');
await b.close();
process.exit(kalan ? 1 : 0);
