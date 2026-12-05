// Masaüstü uygulaması (Linux'ta Electron): pencere, masaüstü modu, kayıt, dünyalar, kilit, mod değişimi, çıkış ve geri gelme.
// Kullanım: xvfb-run -a -s "-screen 0 1600x1000x24" node test2/uyg.mjs
import { _electron as electron } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
const veri = mkdtempSync('/tmp/fanus-uyg-');
const ac = (dizin = veri) => electron.launch({ executablePath: '/home/claude/fanus-app/node_modules/electron/dist/electron', args: ['/home/claude/fanus-app', '--no-sandbox', '--fanus-test', `--user-data-dir=${dizin}`] });
const ana = (app, fn, arg) => app.evaluate(fn, arg);
const pencere = app => ana(app, ({ BrowserWindow }) => { const w = BrowserWindow.getAllWindows()[0]; return w ? { sinir: w.getBounds(), ustte: w.isAlwaysOnTop(), boyutlanir: w.isResizable(), gorunur: w.isVisible() } : null; });
const tas = s => s.evaluate(() => { let n = 0; for (const v of __fanus.g) if (v === 4) n++; return n; });
let gecen = 0, kalan = 0;
const bak = (ad, kosul, ek = '') => { if (kosul) gecen++; else kalan++; console.log((kosul ? '  ✓ ' : '  ✗ ') + ad + (ek ? '  ' + ek : '')); };

let app = await ac();
let s = await app.firstWindow();
const hatalar = []; const dinle = p => { p.on('pageerror', e => hatalar.push(e.message)); p.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); }); };
dinle(s);
await s.waitForTimeout(2500);
let p = await pencere(app);
const sayfa = await s.evaluate(() => ({ api: !!window.fanusApi, sinif: document.documentElement.className, mod: fanusApi.baslangic.mod, surum: fanusApi.baslangic.surum, cizim: document.getElementById('yok').hidden, say: __fanus.say(), tutamak: !document.getElementById('tutamak').hidden, boyut: [innerWidth, innerHeight], kumanda: document.getElementById('kumanda').getBoundingClientRect().toJSON(), kaydir: [document.documentElement.scrollWidth, document.documentElement.scrollHeight], zemin: getComputedStyle(document.body).backgroundColor, koseGrup: getComputedStyle(document.getElementById('koseGrup')).display, modBtn: getComputedStyle(document.getElementById('modBtn')).display }));
bak('masaüstü modu: çerçevesiz, sağ altta; artık öbür pencerelerin üstünde durmaz', !p.ustte && !p.boyutlanir && p.sinir.width === 460 && p.sinir.height === 600, JSON.stringify(p.sinir) + ' üstte=' + p.ustte);
bak('sayfa: uygulama + masaüstü sınıfları, çizim çalışıyor', sayfa.api && sayfa.sinif.includes('masaustu') && sayfa.sinif.includes('dar') && sayfa.cizim && sayfa.say.yuz > 3000, sayfa.sinif + ' sürüm ' + sayfa.surum);
bak('saydam zemin, kaydırma çubuğu yok', sayfa.zemin === 'rgba(0, 0, 0, 0)' && sayfa.kaydir[0] <= sayfa.boyut[0] && sayfa.kaydir[1] <= sayfa.boyut[1], sayfa.zemin + ' ' + sayfa.kaydir);
bak('denetimler pencereye sığıyor', sayfa.kumanda.left >= 0 && sayfa.kumanda.right <= sayfa.boyut[0] && sayfa.kumanda.bottom <= sayfa.boyut[1] && sayfa.kumanda.height < 140, JSON.stringify([Math.round(sayfa.kumanda.width), Math.round(sayfa.kumanda.height)]));
bak('uygulamaya özel ayarlar görünür, tarayıcıya özel olan gizli', sayfa.modBtn !== 'none' && sayfa.koseGrup === 'none' && sayfa.tutamak);
await s.screenshot({ path: '/tmp/u_1.png', omitBackground: true });
// 0.3: köy, çekmece, yönetme, ses
bak('yeni adada köy var', sayfa.say.yapi >= 1 && sayfa.say.koylu >= 2 && sayfa.say.esya >= 5, JSON.stringify({ yapi: sayfa.say.yapi, esya: sayfa.say.esya, koylu: sayfa.say.koylu }));
await s.keyboard.press('m'); await s.waitForTimeout(400);
const cek = await s.evaluate(() => { const c = document.getElementById('cekmece').getBoundingClientRect(), k = document.getElementById('kumanda').getBoundingClientRect(); return { gorunur: !document.getElementById('cekmece').hidden, adet: document.querySelectorAll('.cesit').length, sol: c.left, sag: c.right, alt: k.bottom, ust: k.top, w: innerWidth, h: innerHeight }; });
bak('masaüstü modunda eşya çekmecesi pencereye sığar (65 eşya: 0.8.2\'de süs kapısı çıktı, 1.2\'de taş fırın, 1.3\'te lavabo ve klozet, 1.4\'te beyaz ve koyu çit, 1.5\'te paratoner ve kumdan kale, 1.6\'da sıcak hava balonu geldi)', cek.gorunur && cek.adet === 65 && cek.sol >= 0 && cek.sag <= cek.w && cek.alt <= cek.h && cek.ust > cek.h * .45, JSON.stringify(cek));
await s.screenshot({ path: '/tmp/u_1b_cekmece.png', omitBackground: true });
await s.keyboard.press('1');
const yon = await s.evaluate(() => { const F = __fanus, c = F.koy().yuruyenler.find(c => c.tur === 0); F.yonetBasla({ tip: 'yuruyen', c }); const k = F.kontrol(), p0 = [k.px, k.pz]; k.tus.w = true; for (let n = 0; n < 40; n++) F.yonetAdim(); k.tus.w = false; const hata = F.ciz(); return { persp: F.say().persp, yol: Math.hypot(k.px - p0[0], k.pz - p0[1]), hata, cubuk: !document.getElementById('yonetCubuk').hidden, sigar: document.getElementById('yonetCubuk').getBoundingClientRect().right <= innerWidth }; });
await s.waitForTimeout(700);
// Sanal ekranda ekran kartı süreci açılışta bağlamı bir kez düşürebiliyor (37442 = bağlam kayıp). Uygulama geri kurar; geri geldikten sonra yeniden ölç.
if (yon.hata === 37442) { await s.waitForTimeout(2500); yon.hata = await s.evaluate(() => { __fanus.ciz(); return __fanus.ciz(); }); yon.kayip = 'bağlam bir kez kayboldu, geri geldi'; }
await s.screenshot({ path: '/tmp/u_1c_yonet.png', omitBackground: true });
bak('masaüstü modunda canlı yönetme çalışır', yon.persp && yon.hata === 0 && yon.cubuk && yon.sigar, JSON.stringify(yon));
// 0.6: köylüyü yönetirken malzeme çubuğu pencereye sığar, yönetme çubuğunun altında durur; rakam tuşu malzeme seçer; teker gözünden bakışa geçirir
const elc = await s.evaluate(() => { const a = document.getElementById('elCubuk'), r = a.getBoundingClientRect(), y = document.getElementById('yonetCubuk').getBoundingClientRect(); return { gorunur: !a.hidden, goz: a.querySelectorAll('.el-goz').length, sol: r.left, sag: r.right, ust: r.top, alt: r.bottom, yAlt: y.bottom, ySol: y.left, ySag: y.right, w: innerWidth, h: innerHeight }; });
bak('masaüstü modunda malzeme çubuğu pencereye sığar', elc.gorunur && elc.goz === 14 && elc.sol >= 0 && elc.sag <= elc.w && elc.alt <= elc.h && elc.yAlt <= elc.ust + 1 && elc.ySol >= 0 && elc.ySag <= elc.w, JSON.stringify(elc));
await s.keyboard.press('3'); await s.waitForTimeout(150);
bak('yönetirken rakam tuşu malzeme seçer', await s.evaluate(() => __fanus.el().blok === 2 && document.querySelectorAll('#elCubuk .el-goz[aria-pressed="true"]').length === 1));
await s.keyboard.press('1'); await s.waitForTimeout(100);
// 0.7: çanta pencereye sığar; yönetme çubuğu kendiliğinden çekilir; köylü sandala biner, sürer, çizim hatasız
await s.keyboard.press('r'); await s.waitForTimeout(300);
await s.waitForFunction(() => document.getElementById('elCanta').getAnimations().every(a => a.playState === 'finished'), null, { timeout: 8000 }).catch(() => {});      // açılış kayması bitsin (sekiz piksel aşağıdan gelir)
const cnt = await s.evaluate(() => { const a = document.getElementById('elCanta'), r = a.getBoundingClientRect(), c = document.getElementById('elCubuk').getBoundingClientRect(); return { gorunur: !a.hidden, oge: a.querySelectorAll('.canta-oge').length, sol: r.left, sag: r.right, ust: r.top, alt: r.bottom, cUst: c.top, w: innerWidth, h: innerHeight, zemin: getComputedStyle(a).backdropFilter }; });
bak('masaüstü modunda çanta pencereye sığar, malzeme çubuğunun üstünde durur', cnt.gorunur && cnt.oge === 125 && cnt.sol >= 0 && cnt.sag <= cnt.w && cnt.ust >= 0 && cnt.alt <= cnt.cUst + 1 && cnt.zemin === 'none', JSON.stringify(cnt));
await s.screenshot({ path: '/tmp/u_1d_canta.png', omitBackground: true });
await s.keyboard.press('r'); await s.waitForTimeout(200);
const sakli = await s.evaluate(() => new Promise(r => { __fanus.yonetCubukGoster(200); setTimeout(() => r({ sakli: __fanus.el().sakli, canta: __fanus.el().canta, el: !document.getElementById('elCubuk').hidden }), 900); }));
bak('yönetme çubuğu kendiliğinden çekilir, malzeme çubuğu kalır', sakli.sakli && !sakli.canta && sakli.el, JSON.stringify(sakli));
const sandal = await s.evaluate(() => {
  const F = __fanus, SY = F.NX * F.NZ;
  let o = F.koy().nesneler.find(o => F.ESYA_T[o.k].yuzer);
  // Adada sandal yoksa (iskele kurulamamışsa) denize bir tane konur
  if (!o) ara: for (let z = 4; z < 60; z += 2) for (let x = 4; x < 60; x += 2) for (let y = 6; y < 16; y++) if (F.g[(y - 1) * SY + z * F.NX + x] === 3 && F.nesneSigar(F.ESYA_NO.sandal, x, y, z, 0)) { o = F.nesneKoy(F.ESYA_NO.sandal, x, y, z, 0, 0); if (o) break ara; }
  if (!o) return { yok: true };
  F.tekneBin(o);
  const k = F.kontrol(), t = k.tekne, p0 = [t.x, t.z];
  k.tus.s = true; for (let n = 0; n < 60; n++) { F.canlilar(); F.yonetAdim(); } k.tus.s = false; k.tus.w = true; k.tus.d = true; for (let n = 0; n < 60; n++) { F.canlilar(); F.yonetAdim(); } k.tus = Object.create(null);
  const it = [0, 0, 0], r = { yol: Math.hypot(t.x - p0[0], t.z - p0[1]), gir: F.tekneItme(t.x, t.z, t.a, t.y, false, it), esya: F.koy().nesneler.filter(o => F.ESYA_T[o.k].yuzer).length, hata: F.ciz() };
  F.yonetOlta(); r.olta = !!k.olta; F.kare(16.7); r.hata2 = F.ciz();
  return r;
});
await s.waitForTimeout(500);
await s.screenshot({ path: '/tmp/u_1e_sandal.png', omitBackground: true });
bak('masaüstü modunda köylü sandala biner, sürer, olta atar; çizim hatasız', !sandal.yok && sandal.yol > .5 && sandal.gir < .07 && sandal.esya === 0 && sandal.hata === 0 && sandal.olta && sandal.hata2 === 0, JSON.stringify(sandal));
await s.keyboard.press('x'); await s.waitForTimeout(300);
bak('sürerken çıkınca sandal yeniden eşya olur', await s.evaluate(() => __fanus.koy().nesneler.filter(o => __fanus.ESYA_T[o.k].yuzer).length) === (sandal.yok ? 0 : 1));
bak('X yönetmeden çıkarır', await s.evaluate(() => __fanus.kontrol() === null && !__fanus.say().persp));
// 0.8: Oyna düğmesi masaüstü penceresine sığar (yalnızca simge); karakter belirir, merdiven ve kilitli kapı çizilir; çıkınca düğme geri gelir
const oyn = await s.evaluate(() => { const e = document.getElementById('oynaBtn'), r = e.getBoundingClientRect(); return { gorunur: getComputedStyle(e).display !== 'none' && r.width > 20, sol: r.left, sag: r.right, w: innerWidth, yazi: getComputedStyle(e.querySelector('.yz')).display }; });
bak('masaüstü modunda Oyna düğmesi pencereye sığar (yalnızca simge)', oyn.gorunur && oyn.sol >= 0 && oyn.sag <= oyn.w && oyn.yazi === 'none', JSON.stringify(oyn));
await s.evaluate(() => document.getElementById('oynaBtn').click()); await s.waitForTimeout(500);
const ben = await s.evaluate(() => {
  const F = __fanus, k = F.kontrol(), SY = F.NX * F.NZ, c = k && k.c, out = { ben: !!k && c.ben === true, ad: document.getElementById('yonetAd').textContent, dugme: getComputedStyle(document.getElementById('oynaBtn')).display };
  if (!out.ben) return out;
  // karakterin yanına bir merdiven ve bir kilitli kapı
  const i = c.y * SY + c.z * F.NX + c.x;
  F.g[i + 2] = F.MERDIVEN; F.d[i + 2] = 2; F.g[i + 2 * F.NX] = F.KAPI; F.g[i + 2 * F.NX + SY] = F.KAPI; F.d[i + 2 * F.NX] = F.d[i + 2 * F.NX + SY] = 0;
  F.uyandir(); F.kare(16.7); out.hata = F.ciz(); out.kapi = F.kapi().cizim.length; out.sayac = document.getElementById('sayac').getAttribute('aria-label');
  F.g[i + 2] = 0; F.g[i + 2 * F.NX] = 0; F.g[i + 2 * F.NX + SY] = 0;
  return out;
});
bak('Oyna: karakter belirir; merdiven ve kapıyla çizim hatasız (1.4: stok adadaki Büyük evin kapısı ve bahçe kapısıyla üç kapı; ağıl kurulduysa dört)', ben.ben && ben.ad === 'Sen' && ben.hata === 0 && ben.kapi >= 3 && ben.kapi <= 4 && ben.dugme === 'none', JSON.stringify(ben));
await s.screenshot({ path: '/tmp/u_1f_oyna.png', omitBackground: true });
await s.keyboard.press('x'); await s.waitForTimeout(300);
bak('çıkınca karakter fanusta kalır, Oyna düğmesi geri gelir', await s.evaluate(() => !__fanus.kontrol() && !!__fanus.benBul() && getComputedStyle(document.getElementById('oynaBtn')).display !== 'none'));
await s.evaluate(() => document.getElementById('sesBtn').click()); await s.waitForTimeout(500);
const ses = await s.evaluate(() => __fanus.ses());
bak('ses açılır', ses.acik === true && (ses.durum === 'running' || ses.durum === 'suspended'), JSON.stringify(ses));
await s.evaluate(() => document.getElementById('sesBtn').click());
// fanusun üstü / dışı ayrımı (tıklama geçirme kararı)
const sil = await s.evaluate(() => { let ilk = -1, son = -1; for (let y = 0; y < innerHeight; y += 2) if (__fanus.siluet(innerWidth / 2, y)) { if (ilk < 0) ilk = y; son = y; } return [__fanus.siluet(innerWidth / 2, innerHeight * .42), __fanus.siluet(3, 3), __fanus.siluet(innerWidth - 3, innerHeight * .3), ilk, son, Math.round(document.getElementById('kumanda').getBoundingClientRect().top)]; });
bak('tıklama kararı: fanus üstünde evet, köşede hayır; fanus denetimlerin üstünde bitiyor', sil[0] && !sil[1] && !sil[2] && sil[3] > 0 && sil[4] <= sil[5] + 4 && sil[4] > sil[5] - 100, JSON.stringify(sil));
// taş koy, kaydet, dosyayı gör
const k = await s.locator('#dunya').boundingBox();
await s.keyboard.press('3');
await s.mouse.move(k.x + k.width * .5, k.y + k.height * .42); await s.mouse.down(); await s.mouse.move(k.x + k.width * .56, k.y + k.height * .44, { steps: 5 }); await s.mouse.up();
const tas1 = await tas(s);
await s.evaluate(() => __fanus.kaydetEs());
const dosyalar = readdirSync(veri + '/dunyalar');
bak('taş çizildi ve dünya diske yazıldı', tas1 > 20 && dosyalar.includes('Dünya 1.json'), tas1 + ' taş, ' + readFileSync(veri + '/dunyalar/Dünya 1.json', 'utf8').length + ' bayt');
{ const kd = JSON.parse(readFileSync(veri + '/dunyalar/Dünya 1.json', 'utf8')); bak('diskteki kayıt v6: yapılar, eşyalar, köylüler içinde', kd.v === 6 && kd.yp.length >= 1 && kd.ns.length >= 5 && kd.yr.length >= 2, JSON.stringify({ v: kd.v, yp: kd.yp.length, ns: kd.ns.length, yr: kd.yr.length })); }
// paneller
await s.mouse.move(k.x + k.width * .5, k.y + k.height * .42);
await s.evaluate(() => document.getElementById('ayarBtn').click()); await s.waitForTimeout(400);
await s.screenshot({ path: '/tmp/u_2_ayar.png', omitBackground: true });
await s.evaluate(() => document.querySelector('#hizSec [data-v="30"]').click()); await s.waitForTimeout(500);
bak('kare hızı ayar dosyasına yazıldı', JSON.parse(readFileSync(veri + '/ayar.json', 'utf8')).fps === 30);
await s.evaluate(() => document.querySelector('#hizSec [data-v="60"]').click());
await s.evaluate(() => __fanus.panelAc('dunyalar')); await s.waitForTimeout(300);
await s.screenshot({ path: '/tmp/u_3_dunyalar.png', omitBackground: true });
await s.evaluate(() => document.getElementById('dunyaAda').click()); await s.waitForTimeout(900);
bak('yeni ada ayrı dosyada', (await s.evaluate(() => __fanus.say().dunya)) === 'Dünya 2' && readdirSync(veri + '/dunyalar').sort().join() === 'Dünya 1.json,Dünya 2.json', readdirSync(veri + '/dunyalar').join());
await s.evaluate(() => { __fanus.panelAc('dunyalar'); document.querySelector('.dunya-satir:not([aria-current])').click(); }); await s.waitForTimeout(900);
bak('Dünya 1 geri açılır, taş yerinde', (await s.evaluate(() => __fanus.say().dunya)) === 'Dünya 1' && (await tas(s)) === tas1, String(await tas(s)));
// boyut ve taşıma (ana süreçte)
const b0 = (await pencere(app)).sinir;
await s.evaluate(() => { fanusApi.boyut('basla'); fanusApi.boyut('sur'); fanusApi.boyut('bitir'); fanusApi.tasi('basla'); fanusApi.tasi('sur'); fanusApi.tasi('bitir'); });
await ana(app, ({ BrowserWindow }, b) => BrowserWindow.getAllWindows()[0].setBounds({ x: b.x - 200, y: b.y - 120, width: b.width + 200, height: b.height + 120 }), b0);
await s.waitForTimeout(1500);
await s.evaluate(() => fanusApi.boyut('bitir'));      // köşeden boyutlandırma bitince olduğu gibi: yeni sınırı kaydet
const b1 = (await pencere(app)).sinir;
const by = await s.evaluate(() => ({ b: [innerWidth, innerHeight], bosluk: __fanus.say().bosluk, ppu: __fanus.say().ppu }));
bak('pencere büyüyünce fanus da büyür', b1.width === b0.width + 200 && by.b[0] === b1.width && by.ppu > sayfa.say.ppu, `${sayfa.say.ppu} → ${by.ppu}`);
await s.screenshot({ path: '/tmp/u_4_buyuk.png', omitBackground: true });
// kilit
await s.evaluate(() => fanusApi.ayar({ kilit: true })); await s.waitForTimeout(400);
const kl = await s.evaluate(() => ({ sinif: document.documentElement.classList.contains('kilitli'), kilitli: __fanus.say().kilitli, opak: getComputedStyle(document.getElementById('kumanda')).opacity }));
const tasOnce = await tas(s);
await s.mouse.move(b1.width * .4, b1.height * .45); await s.mouse.down(); await s.mouse.move(b1.width * .45, b1.height * .45, { steps: 4 }); await s.mouse.up();
bak('kilitliyken denetimler gizli, çizim yok', kl.sinif && kl.kilitli && (await tas(s)) === tasOnce, JSON.stringify(kl));
await s.evaluate(() => fanusApi.ayar({ kilit: false })); await s.waitForTimeout(300);
bak('kilit açılır', await s.evaluate(() => !document.documentElement.classList.contains('kilitli')));
await s.evaluate(() => fanusApi.ayar({ ustte: true })); await s.waitForTimeout(400);
const ustAcik = (await pencere(app)).ustte, ustDosya = JSON.parse(readFileSync(veri + '/ayar.json', 'utf8'));
await s.evaluate(() => fanusApi.ayar({ ustte: false })); await s.waitForTimeout(400);
bak('üstte kal istenirse açılır, kapatılır; ayar dosyasına yazılır', ustAcik === true && ustDosya.ustte === true && ustDosya.surum === 2 && (await pencere(app)).ustte === false && JSON.parse(readFileSync(veri + '/ayar.json', 'utf8')).ustte === false, JSON.stringify({ ustAcik, dosya: ustDosya.ustte, surum: ustDosya.surum }));
// Araç şeridi: Tab ile ve ana süreçten gelen komutla (Ctrl+Alt+A, tepsi) gizlenir, geri gelir
await s.locator('#dunya').focus(); await s.keyboard.press('Tab'); await s.waitForTimeout(300);
const ar1 = await s.evaluate(() => ({ sinif: document.documentElement.classList.contains('aracsiz'), en: document.getElementById('pano').getBoundingClientRect().width, dugme: !document.getElementById('aracAc').hidden }));
await s.screenshot({ path: '/tmp/u_4b_aracsiz.png', omitBackground: true });
await ana(app, ({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.send('durum', { aracDegis: true })); await s.waitForTimeout(300);
const ar2 = await s.evaluate(() => ({ sinif: document.documentElement.classList.contains('aracsiz'), en: document.getElementById('pano').getBoundingClientRect().width }));
bak('Tab araç şeridini gizler; ana süreçten gelen komut (Ctrl+Alt+A, tepsi) geri getirir', ar1.sinif && ar1.en === 0 && ar1.dugme && !ar2.sinif && ar2.en > 0, JSON.stringify([ar1, ar2]));
// gizle / göster
await ana(app, ({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].hide()); await s.waitForTimeout(1300);
const g0 = await s.evaluate(() => ({ gizli: __fanus.say().uyku, tik: __fanus.say().tik })); await s.waitForTimeout(2200);
const g1 = await s.evaluate(() => __fanus.say().tik);
await ana(app, ({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].show()); await s.waitForTimeout(500);
bak('gizliyken çizim durur, dünya yavaşça sürer', g0.gizli && g1 - g0.tik >= 4 && g1 - g0.tik <= 14, 'iki saniyede ' + (g1 - g0.tik) + ' adım; uyku: ' + g0.gizli);
bak('gösterilince uyanır', await s.evaluate(() => __fanus.say().uyku === false));
// normal pencere moduna geç
const tas2 = await tas(s);
const yeni = app.waitForEvent('window');
await s.evaluate(() => fanusApi.ayar({ mod: 'pencere' }));
s = await yeni; dinle(s); await s.waitForTimeout(2500);
p = await pencere(app);
const np = await s.evaluate(() => ({ sinif: document.documentElement.className, zemin: getComputedStyle(document.body).backgroundImage.slice(0, 15), mod: document.getElementById('modBtn').textContent, say: __fanus.say() }));
bak('normal pencere: çerçeveli, boyutlanır, geniş yerleşim', p.boyutlanir && !p.ustte && !np.sinif.includes('masaustu') && !np.sinif.includes('dar') && np.say.bosluk.sol > 100, JSON.stringify(p.sinir) + ' ' + np.sinif);
bak('mod değişince dünya korunur', (await tas(s)) === tas2, np.mod);
await s.screenshot({ path: '/tmp/u_5_pencere.png' });
// masaüstü moduna dön, Esc ile çık
const yeni2 = app.waitForEvent('window');
await s.evaluate(() => fanusApi.ayar({ mod: 'masaustu' }));
s = await yeni2; dinle(s); await s.waitForTimeout(2000);
bak('masaüstü moduna dönüş: önceki yer ve boyut', JSON.stringify((await pencere(app)).sinir) === JSON.stringify(b1), JSON.stringify((await pencere(app)).sinir));
await s.evaluate(() => { __fanus.ayarla({ gun: .95, zamanAkar: false }); }); await s.waitForTimeout(1500);
await s.screenshot({ path: '/tmp/u_6_gece.png', omitBackground: true });
const kapandi = new Promise(r => app.on('close', r));
await s.locator('#dunya').focus(); await s.keyboard.press('Escape').catch(() => {});
await Promise.race([kapandi, new Promise(r => setTimeout(r, 6000))]);
const ayar = JSON.parse(readFileSync(veri + '/ayar.json', 'utf8'));
bak('Esc uygulamayı kapatır, ayar yazılır', ayar.mod === 'masaustu' && ayar.dunya === 'Dünya 1', JSON.stringify(ayar).slice(0, 160));
// yeniden aç: kaldığı yerden
app = await ac(); s = await app.firstWindow(); dinle(s); await s.waitForTimeout(2500);
const son = await s.evaluate(() => __fanus.say());
bak('yeniden açılınca aynı dünya, taş ve saat', son.dunya === 'Dünya 1' && (await tas(s)) === tas2 && Math.abs(son.saat - 22.8) < .3, `${son.dunya} taş ${await tas(s)} saat ${son.saat}`);
bak('yeniden açılınca köy yerinde', son.yapi >= 1 && son.koylu >= 2, JSON.stringify({ yapi: son.yapi, esya: son.esya, koylu: son.koylu }));
bak('pencere kaldığı yerde', JSON.stringify((await pencere(app)).sinir) === JSON.stringify(b1));
await app.close().catch(() => {});
// Eski kurulumdan kalan ayar (0.4: "hep üstte" açık kayıtlı): 0.5 ilk açılışta bir kez kapatır; kullanıcı sonradan açarsa açık kalır
{
  const eski = mkdtempSync('/tmp/fanus-uyg-eski-');
  writeFileSync(eski + '/ayar.json', JSON.stringify({ mod: 'masaustu', ustte: true, kilit: false, fps: 60, dunya: 'Dünya 1', sinir: null, pencereSinir: null }));
  let a2 = await ac(eski), s2 = await a2.firstWindow(); dinle(s2); await s2.waitForTimeout(2200);
  const ilk = (await pencere(a2)).ustte, kutu = await s2.evaluate(() => document.getElementById('ustte').checked);
  await s2.evaluate(() => fanusApi.ayar({ ustte: true })); await s2.waitForTimeout(500);
  const yazilan = JSON.parse(readFileSync(eski + '/ayar.json', 'utf8'));
  await a2.close().catch(() => {});
  a2 = await ac(eski); s2 = await a2.firstWindow(); dinle(s2); await s2.waitForTimeout(2200);
  const ikinci = (await pencere(a2)).ustte;
  await a2.close().catch(() => {});
  bak('0.4 ayarı: "hep üstte" ilk açılışta kapanır; kullanıcı yeniden açarsa kalıcı olur', ilk === false && kutu === false && yazilan.surum === 2 && yazilan.ustte === true && ikinci === true, JSON.stringify({ ilk, kutu, yazilan: [yazilan.surum, yazilan.ustte], ikinci }));
}
console.log(`\n${gecen} geçti, ${kalan} kaldı`);
if (hatalar.length) console.log('SAYFA HATALARI:\n' + [...new Set(hatalar)].slice(0, 8).join('\n'));
process.exit(kalan ? 1 : 0);
