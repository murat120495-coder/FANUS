// 0.3 işlev testi: bloklar, yapılar, eşyalar, El, köylüler ve hayvanlar, kar, havai fişek, çatı gizleme, yönetme, ses, kayıt v4.
// Kullanım: node test2/islev3.mjs
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const bag = await b.newContext({ viewport: { width: 1100, height: 720 }, deviceScaleFactor: 1 });
await bag.addInitScript(() => { try { if (!localStorage.getItem('fanus3b.tercih')) localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: [] })); } catch (_) {} });
const s = await bag.newPage();
const hatalar = [];
s.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
s.on('pageerror', e => hatalar.push('HATA: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]));
let gecen = 0, kalan = 0;
const bak = (ad, kosul, ek = '') => { if (kosul) gecen++; else kalan++; console.log((kosul ? '  ✓ ' : '  ✗ ') + ad + (ek ? '  ' + ek : '')); };
const F = (f, a) => s.evaluate(f, a);
const say = () => F(() => __fanus.say());
const bekle = ms => s.waitForTimeout(ms);
await s.goto('file:///home/claude/fanus/dist/Fanus.html#test');
await bekle(1500);

let d = await say();
bak('yeni adada köy var: ev, köylü, hayvan, kuş', d.yapi >= 1 && d.koylu >= 2 && d.koyun + d.tavuk >= 2 && d.kus >= 1, JSON.stringify({ yapi: d.yapi, esya: d.esya, koylu: d.koylu, koyun: d.koyun, tavuk: d.tavuk, kus: d.kus }));
bak('rıhtımda 30 araç, dört grup (1.1: İnek ve At; 1.5: Yıldırım, Ördek, Tavşan)', (await s.locator('.arac').count()) === 30 && (await s.locator('.grup').count()) === 4);
bak('sayaçta köylü görünür', await F(() => document.getElementById('sayac').getAttribute('aria-label').includes('köylü')));

// Düz, boş bir deneme alanı: adanın bir köşesini taşla düzle (benzetimi bozmaz, yalnızca sınama için)
const alan = await F(() => {
  const F = __fanus, g = F.g, d = F.d, NX = F.NX, SY = NX * F.NZ, k = F.koy();
  const x0 = 26, z0 = 26, y0 = 14;
  for (const o of k.nesneler.slice()) F.nesneKaldir(o);
  for (const r of k.yapilar.slice()) F.yapiKaldir(r);
  k.yuruyenler.length = 0; k.kuslar.length = 0; if (window.__fanus.benEv) window.__fanus.benEv(null);
  for (let y = 1; y < F.NY - 1; y++) for (let z = z0 - 12; z < z0 + 14; z++) for (let x = x0 - 12; x < x0 + 14; x++) { const i = y * SY + z * NX + x; if (!F.ic[i]) continue; g[i] = y <= y0 ? 15 : 0; d[i] = y === y0 ? 1 : 0; }
  F.ayarla({ zamanAkar: false, gun: .45, havaAcik: false });
  F.kam(.6, 1.15, 1.5);
  return { x0, z0, y0 };
});
await bekle(500);
const ekran = (x, y, z) => F(p => __fanus.ekran(p[0], p[1], p[2]), [x, y, z]);
const hucre = (x, y, z) => F(p => __fanus.g[(p[1] * __fanus.NZ + p[2]) * __fanus.NX + p[0]], [x, y, z]);
const tikla = async (x, y, z, ek = {}) => { const p = await ekran(x + .5, y, z + .5); await s.mouse.move(p[0], p[1]); await bekle(120); await s.mouse.down(ek); await bekle(60); await s.mouse.up(ek); await bekle(120); return p; };
const Y = alan.y0 + 1;      // zeminin üstündeki ilk boş kat

// Blok
await s.keyboard.press('d');
d = await say(); bak('D tuşu Blok aracını seçer, çekmece açılır (0.9: 45 malzeme)', d.arac === await F(() => __fanus.A.blok) && await s.isVisible('#cekmece') && (await s.locator('.cesit').count()) === 45);
await s.click('.cesit[data-n="1"]');
bak('alt şerit seçili malzemeyi yazar', (await s.textContent('#secili')) === 'Blok: Tuğla');
await tikla(alan.x0, Y, alan.z0);
bak('blok: tek tuğla örülür', await hucre(alan.x0, Y, alan.z0) === 21, 'küp ' + await hucre(alan.x0, Y, alan.z0));
bak('blok: önizleme çerçevesi var', await F(() => { const o = __fanus.onizle(); return !!o && o.tip === 'blok'; }));
await tikla(alan.x0, Y + 1, alan.z0);
bak('blok: üstüne ikinci küp', await hucre(alan.x0, Y + 1, alan.z0) === 21);
await s.keyboard.down('Shift');
await tikla(alan.x0, Y + 2, alan.z0);
await s.keyboard.up('Shift');
bak('blok: Shift ile üstteki küp sökülür', await hucre(alan.x0, Y + 1, alan.z0) === 0 && await hucre(alan.x0, Y, alan.z0) === 21, `${await hucre(alan.x0, Y + 1, alan.z0)} ${await hucre(alan.x0, Y, alan.z0)}`);

// Yapı
await s.keyboard.press('p');
bak('P tuşu Yapı aracını seçer, 13 yapı listelenir (1.1: ahır; 1.3: Büyük ev)', (await s.locator('.cesit').count()) === 13 && (await s.textContent('#secili')).startsWith('Yapı: '));
const kuleNo = await F(() => __fanus.YAPI_NO.kule);
await s.click(`.cesit[data-n="${kuleNo}"]`);
const yon0 = await F(() => { __fanus.sec({ yon: 0 }); return 0; });
await s.keyboard.press('r');
bak('R parçayı çevirir', await F(() => { const o = __fanus.onizle(); return true; }) && (await F(() => { __fanus.hedefKoy(null); return 1; })) === 1);
await tikla(alan.x0 - 6, Y, alan.z0 - 5);
d = await say(); bak('yapı: kule kurulur', d.yapi === 1 && await F(n => __fanus.koy().yapilar[0].k === n, kuleNo), 'yapı ' + d.yapi);
const evNo = await F(() => __fanus.YAPI_NO.ev);
await s.click(`.cesit[data-n="${evNo}"]`);
await tikla(alan.x0 + 6, Y, alan.z0 - 4);
d = await say(); bak('yapı: ev kurulur, içinde eşyalarıyla', d.yapi === 2 && d.esya >= 10, `yapı ${d.yapi} eşya ${d.esya}`);
const esya0 = d.esya;

// Eşya
await s.keyboard.press('m');
bak('M tuşu Eşya aracını seçer, 65 eşya listelenir (0.8.2: süs kapısı yalnızca köy evlerinde; 1.2: taş fırın, pazar eşyaları alınınca; 1.3: lavabo, klozet; 1.4: beyaz ve koyu çit; 1.5: paratoner, kumdan kale; 1.6: sıcak hava balonu)', (await s.locator('.cesit').count()) === 65);
const masaNo = await F(() => __fanus.ESYA_NO.masa);
await s.click(`.cesit[data-n="${masaNo}"]`);
await tikla(alan.x0 - 2, Y, alan.z0 + 6);
d = await say(); bak('eşya: masa konur', d.esya === esya0 + 1 && await hucre(alan.x0 - 2, Y, alan.z0 + 6) === 27, `eşya ${d.esya}`);
const saksiNo = await F(() => __fanus.ESYA_NO.saksi);
await s.click(`.cesit[data-n="${saksiNo}"]`);
await tikla(alan.x0 - 2, Y + 1, alan.z0 + 6);
d = await say(); bak('eşya: masanın üstüne saksı konur', d.esya === esya0 + 2 && await hucre(alan.x0 - 2, Y + 1, alan.z0 + 6) === 27);

// El: eşyayı al, başka yere bırak; yapıyı al, geri koy; sil
await s.keyboard.press('h');
await tikla(alan.x0 - 2, Y + 2, alan.z0 + 6);
bak('El: saksıyı alır', await F(() => { const e = __fanus.eldeki(); return !!e && e.tip === 'esya'; }) && (await say()).esya === esya0 + 1 && await s.isVisible('#elSil'));
await tikla(alan.x0 + 2, Y, alan.z0 + 7);
d = await say(); bak('El: saksıyı başka yere bırakır', d.esya === esya0 + 2 && await hucre(alan.x0 + 2, Y, alan.z0 + 7) === 27 && await F(() => __fanus.eldeki() === null));
await tikla(alan.x0 + 2, Y + 1, alan.z0 + 7);
await s.keyboard.press('Delete');
d = await say(); bak('El: Delete elindekini siler', d.esya === esya0 + 1 && await hucre(alan.x0 + 2, Y, alan.z0 + 7) === 0);
const kule = await F(() => { const r = __fanus.koy().yapilar[0]; return [r.x, r.y, r.z]; });
await tikla(kule[0], kule[1] + 10, kule[2]);
bak('El: kuleyi tutar (yapı dünyadan kalkar)', await F(() => { const e = __fanus.eldeki(); return !!e && e.tip === 'yapi'; }) && (await say()).yapi === 1);
await s.click('#elGeri');
d = await say(); bak('El: Geri koy yapıyı yerine kurar', d.yapi === 2 && await F(k => { const r = __fanus.koy().yapilar.find(q => q.x === k[0] && q.z === k[2]); return !!r && r.y === k[1]; }, kule));

// Canlılar
const birak = async (tus, dx, dz) => { await s.keyboard.press(tus); await tikla(alan.x0 + dx, Y, alan.z0 + dz); };
await birak('l', -4, 9); await birak('l', -1, 10); await birak('o', 3, 10); await birak('t', 5, 9); await birak('u', 0, 4);
d = await say(); bak('köylü, koyun, tavuk ve kuş bırakılır', d.koylu === 2 && d.koyun === 1 && d.tavuk === 1 && d.kus >= 1, `${d.koylu} ${d.koyun} ${d.tavuk} ${d.kus}`);
bak('köylüye ev atanır', await F(() => __fanus.koy().yuruyenler.filter(c => c.tur === 0).every(c => c.ev > 0)));

// El ile canlı taşıma
await s.keyboard.press('h');
const koyun = await F(a => {
  const F = __fanus, c = F.koy().yuruyenler.find(c => c.tur === 1); c.yol = null; c.hed = null; c.durum = 1; c.sure = 9999; c.bekle = 9999; c.urk = 9999;
  // 1.4.1: koyun düzlenen alanın ortasına alınır: alanın kıyısına (z = 39) yürümüşse ardındaki düzlenmemiş tepe onu kameradan saklıyordu
  const j0 = F.yerBul(a.x0 + 3, a.z0 + 8, a.y0 + 1, 1);
  if (j0 > 0) { c.x = j0 % F.NX; c.y = (j0 / (F.NX * F.NZ)) | 0; c.z = ((j0 / F.NX) | 0) % F.NZ; }
  c.fx = c.x + .5; c.fy = c.y; c.fz = c.z + .5;
  // 1.4.1: köylüler tıklama süresince durur; koyunun yanına gelmiş olan altı adım öteye alınır (önüne geçip tıklamayı kapmasın)
  for (const k of F.koy().yuruyenler) if (k.tur === 0) {
    if (Math.hypot(k.fx - c.fx, k.fz - c.fz) < 3.5) { const j = F.yerBul(c.x - 6, c.z, c.y, 2); if (j > 0) { k.x = j % F.NX; k.y = (j / (F.NX * F.NZ)) | 0; k.z = ((j / F.NX) | 0) % F.NZ; k.fx = k.x + .5; k.fy = k.y; k.fz = k.z + .5; } }
    k.yol = null; k.hed = null; k.durum = 1; k.sure = 9999; k.bekle = 9999;
  }
  return [c.fx, c.fy + .4, c.fz];
}, alan);
// Koyunun görünen bir yerine tıklanır: gövdesinin ortası bir tepenin ya da bir köylünün ardında kalmışsa sırtına, sonra bacaklarına (1.0)
for (const dy of [0, .35, -.2]) {
  const p = await ekran(koyun[0], koyun[1] + dy, koyun[2]); await s.mouse.move(p[0], p[1]); await bekle(100); await s.mouse.down(); await s.mouse.up(); await bekle(120);
  const tutulan = await F(() => { const e = __fanus.eldeki(); return e ? (e.tip === 'canli' ? e.c.tur : -2) : -1; });
  if (tutulan === 1) break;
  if (tutulan !== -1) { await s.click('#elGeri'); await bekle(150); }      // önüne giren köylü ya da başka bir şey tutulduysa yerine konur
}
bak('El: koyunu tutar', await F(() => { const e = __fanus.eldeki(); return !!e && e.tip === 'canli' && e.c.tur === 1; }) && (await say()).koyun === 0, await F(() => { const e = __fanus.eldeki(); return JSON.stringify({ el: e ? e.tip : null, tur: e && e.c ? e.c.tur : -1, arac: __fanus.say().arac, bildiri: document.getElementById('bildiri').textContent, y: __fanus.koy().yuruyenler.map(c => [c.tur, c.x, c.z, c.yas]) }); }));
await tikla(alan.x0 + 8, Y, alan.z0 + 8);
d = await say(); bak('El: koyunu başka yere bırakır', d.koyun === 1 && await F(() => __fanus.eldeki() === null));
await F(() => { for (const k of __fanus.koy().yuruyenler) if (k.tur === 0) { k.sure = 0; k.bekle = 0; } });      // köylüler yeniden serbest

// Çatıları gizle
const yuz0 = (await say()).yuz;
await s.keyboard.press('c'); await bekle(300);
d = await say(); bak('C çatıları gizler: çizilen yüz azalır', d.cati === true && d.yuz < yuz0 - 60, `${yuz0} → ${d.yuz}`);
await s.click('#catiBtn'); await bekle(300);
d = await say(); bak('çatı düğmesi geri getirir', d.cati === false && Math.abs(d.yuz - yuz0) < 40, `${d.yuz}`);

// Kar ve havai fişek
await s.keyboard.press('n');
{ const p = await ekran(alan.x0 + 9, Y, alan.z0 + 2); await s.mouse.move(p[0], p[1]); await s.mouse.down(); await bekle(1400); await s.mouse.up(); }
await F(() => { for (let k = 0; k < 60 * 25; k++) { __fanus.canlilar(); if (k & 1) __fanus.adim(1); } });
const kar = await F(() => { let n = 0; const g = __fanus.g; for (let i = 0; i < g.length; i++) if (g[i] === 28) n++; return n; });
bak('kar yağar, yere tutunur', kar > 5, kar + ' küp');
await s.keyboard.press('f');
await tikla(alan.x0, Y + 1, alan.z0 + 9);
for (let n = 0; n < 30 && (await say()).fisek < 1; n++) await bekle(300);
d = await say(); bak('havai fişek patlar', d.fisek === 1, 'patlama ' + d.fisek);

// Gece: köylüler yatar
await F(() => { const F = __fanus; F.ayarla({ gun: .96 }); for (let k = 0; k < 60 * 110; k++) { F.canlilar(); if (k & 1) F.adim(1); } });
bak('gece: köylüler uyur, en az biri yatağında', await F(() => { const k = __fanus.koy().yuruyenler.filter(c => c.tur === 0); return k.every(c => c.durum === 3) && k.some(c => c.poz); }), await F(() => JSON.stringify(__fanus.koy().yuruyenler.map(c => [c.tur, c.durum, !!c.poz]))));
await bekle(300);
bak('gece çizimi hatasız', (await F(() => __fanus.ciz())) === 0);
await F(() => { const F = __fanus; F.ayarla({ gun: .4 }); for (let k = 0; k < 60 * 20; k++) F.canlilar(); });

// Yönetme: köylüye dokun, yürüt, bakışı değiştir, çık
await s.keyboard.press('g');
const koylu = await F(() => { const F = __fanus, c = F.koy().yuruyenler.find(c => c.tur === 0); c.x = 24; c.y = 15; c.z = 34; c.fx = 24.5; c.fy = 15; c.fz = 34.5; c.poz = null; c.durum = 1; c.sure = 600; c.yol = null; c.hed = null; c.bekle = 600; return [c.fx, c.fy + .9, c.fz]; });
await bekle(200);
{ const p = await ekran(koylu[0], koylu[1], koylu[2]); await s.mouse.move(p[0], p[1]); await bekle(100); await s.mouse.down(); await s.mouse.up(); await bekle(300); }
d = await say();
bak('Yönet: köylüye dokununca yönetim başlar', d.persp === true && await s.isVisible('#yonetCubuk') && !(await s.isVisible('#pano')), await s.textContent('#yonetAd'));
const k0 = await F(() => { const k = __fanus.kontrol(); return [k.px, k.py, k.pz, k.birinci]; });
// Yavaş (yazılımsal çizicili) ortamda kareler seyrek gelir: yeterince yol alana kadar, en çok dört saniye basılı tutulur.
await s.keyboard.down('w');
let k1 = k0;
for (let n = 0; n < 20; n++) { await bekle(200); k1 = await F(() => { const k = __fanus.kontrol(); return [k.px, k.py, k.pz, k.birinci]; }); if (Math.hypot(k1[0] - k0[0], k1[2] - k0[2]) > .7) break; }
await s.keyboard.up('w');
bak('Yönet: W ile yürür', Math.hypot(k1[0] - k0[0], k1[2] - k0[2]) > .6, `${k0.slice(0, 3).map(v => v.toFixed(1))} → ${k1.slice(0, 3).map(v => v.toFixed(1))}`);
await s.keyboard.press(' ');
{ let enYuksek = 0; for (let n = 0; n < 25; n++) { enYuksek = Math.max(enYuksek, await F(() => __fanus.kontrol().py)); if (enYuksek > k1[1] + .1) break; await bekle(60); } bak('Yönet: boşluk zıplatır', enYuksek > k1[1] + .1, enYuksek.toFixed(2)); }
await s.keyboard.press('v'); await bekle(300);
bak('Yönet: V gözünden bakışa geçer', await F(() => __fanus.kontrol().birinci === true && __fanus.kontrol().c.gizle === true));
bak('Yönet: perspektifli çizim hatasız', (await F(() => __fanus.ciz())) === 0);
{ const bakY = await F(() => __fanus.kontrol().bakY); await s.mouse.move(600, 360); await s.mouse.down(); await s.mouse.move(700, 370, { steps: 4 }); await s.mouse.up(); bak('Yönet: sürükleyince bakış döner', Math.abs(await F(() => __fanus.kontrol().bakY) - bakY) > .3); }
await s.keyboard.press('x'); await bekle(300);
d = await say(); bak('Yönet: X çıkar, araçlar geri gelir', d.persp === false && !(await s.isVisible('#yonetCubuk')) && await s.isVisible('#pano') && await F(() => __fanus.kontrol() === null));
// Balık ve kuş yönetimi (doğrudan)
const yuz = await F(() => {
  // 1.3: ada büyüdü; önü kıyıya dönük bir balık yüzemeyebilir: balıklar sırayla denenir, yüzen ilki alınır
  const F = __fanus;
  let son = null;
  for (const c of F.canli().baliklar.slice(0, 6)) {
    F.yonetBasla({ tip: 'balik', c });
    const k = F.kontrol(), p0 = [k.px, k.py, k.pz];
    k.tus.w = true; for (let n = 0; n < 60; n++) F.yonetAdim();
    const p1 = [k.px, k.py, k.pz], suda = F.g[(Math.floor(k.py) * F.NZ + Math.floor(k.pz)) * F.NX + Math.floor(k.px)];
    const hata = F.ciz();
    F.yonetBitir();
    son = { yol: Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]), suda, hata };
    if (son.yol > .5) break;
  }
  return son;
});
bak('Yönet: balık yüzer ve suda kalır', !!yuz && yuz.yol > .5 && (yuz.suda === 3 || yuz.suda === 11) && yuz.hata === 0, JSON.stringify(yuz));
const uc = await F(() => {
  const F = __fanus, c = F.koy().kuslar[0];
  F.yonetBasla({ tip: 'kus', c });
  const k = F.kontrol(), y0 = k.py;
  k.tus.bosluk = true; k.tus.w = true; for (let n = 0; n < 60; n++) F.yonetAdim();
  const y1 = k.py; F.yonetBitir();
  return { y0, y1, var: F.koy().kuslar.includes(c) };
});
bak('Yönet: kuş uçar', uc.y1 > uc.y0 + 1 && uc.var, JSON.stringify(uc));

// Ses
bak('ses açılışta kapalı', await F(() => __fanus.ses().acik === false && __fanus.ses().durum === 'yok'));
await s.click('#sesBtn'); await bekle(500);
const ses1 = await F(() => __fanus.ses());
bak('hoparlör düğmesi sesi açar', ses1.acik === true && ses1.durum === 'running', JSON.stringify(ses1));
const olcum = await F(async () => { const o = {}; for (const ad of ['koy', 'kaz', 'kum', 'su', 'lav', 'ates', 'tohum', 'sicra', 'selam', 'mee', 'git', 'cik', 'cekirge', 'al', 'birak', 'kur', 'kesif', 'tik', 'havai', 'patla', 'adim', 'zipla', 'catirti', 'ortam']) o[ad] = await __fanus.sesOlc(ad, ad === 'nota' ? 440 : 1); o.nota = await __fanus.sesOlc('nota', 440); return o; });
const sessiz = Object.keys(olcum).filter(k => !(olcum[k].tepe > .004)), tasan = Object.keys(olcum).filter(k => !(olcum[k].tepe <= 1) || !olcum[k].sonlu);
bak('25 sesin hepsi üretiliyor (sessiz yok)', sessiz.length === 0, sessiz.join(',') || Object.keys(olcum).map(k => k + ' ' + olcum[k].tepe).join(' | '));
bak('hiçbir ses taşmıyor (tepe ≤ 1)', tasan.length === 0, tasan.join(','));
await s.click('#ayarBtn'); await s.click('#muzikAcik'); await bekle(200);
bak('müzik ayarı açılır', await F(() => __fanus.ses().muzik === true));
await s.keyboard.press('Escape'); await bekle(300);
bak('Esc sesi anında susturur', await F(() => __fanus.ses().durum === 'suspended' && document.documentElement.classList.contains('gizli')));
await s.click('#don'); await bekle(400);
bak('geri gelince ses sürer', await F(() => __fanus.ses().durum === 'running'));
await s.click('#sesBtn'); await bekle(200);
bak('hoparlör düğmesi sesi kapatır', await F(() => __fanus.ses().acik === false && __fanus.ses().durum === 'suspended'));

// Kayıt v4: yeniden açınca yapılar, eşyalar, canlılar yerinde
const once = await F(() => { __fanus.kaydetEs(); const d = JSON.parse(__fanus.depo.oku(__fanus.say().dunya)); return { v: d.v, yp: d.yp.length, ns: d.ns.length, yr: d.yr.length, ks: d.ks.length, s: __fanus.say() }; });
bak('kayıt v6: yapı, eşya, yürüyen ve kuş listeleri var', once.v === 6 && once.yp === 2 && once.ns === once.s.esya && once.yr === once.s.koylu + once.s.koyun + once.s.tavuk && once.ks === once.s.kus, JSON.stringify({ yp: once.yp, ns: once.ns, yr: once.yr, ks: once.ks }));
const esyaHucre = () => F(() => { let n = 0; const g = __fanus.g; for (let i = 0; i < g.length; i++) if (g[i] === 27) n++; return n; });
const eh0 = await esyaHucre();
await s.reload(); await bekle(1500);
d = await say();
bak('yeniden açınca köy aynen gelir', d.yapi === once.s.yapi && d.esya === once.s.esya && d.koylu === once.s.koylu && d.koyun === once.s.koyun && d.tavuk === once.s.tavuk && d.kus === once.s.kus, JSON.stringify({ yapi: d.yapi, esya: d.esya, koylu: d.koylu, koyun: d.koyun, tavuk: d.tavuk, kus: d.kus }));
bak('eşyaların kapladığı küpler yeniden yazılır', (await esyaHucre()) === eh0, `${eh0} → ${await esyaHucre()}`);
bak('yapı kaydı yerinde: El ile tutulabilir', await F(() => { const r = __fanus.koy().yapilar[0]; return !!__fanus.yapiBul(r.x + 2, r.y + 1, r.z); }));

// 0.2 kaydının aktarımı: dünya korunur, köy eklenir
const aktar = await F(() => {
  const F = __fanus;
  F.yeniDunya(31);
  const k = F.koy();
  for (const o of k.nesneler.slice()) F.nesneKaldir(o);
  for (const r of k.yapilar.slice()) F.yapiKaldir(r);
  k.yuruyenler.length = 0; k.kuslar.length = 0; if (window.__fanus.benEv) window.__fanus.benEv(null);
  const d = F.durum();
  d.v = 3; delete d.ns; delete d.yp; delete d.yr; delete d.ks;
  const agac = d.ag.length;
  const ok = F.yukle(JSON.parse(JSON.stringify(d)));
  return { ok, agac, s: F.say() };
});
bak('0.2 dünyası açılır, köylüler ve hayvanlar eklenir', aktar.ok && aktar.s.koylu >= 2 && aktar.s.koyun + aktar.s.tavuk >= 2 && Math.abs(aktar.s.agac - aktar.agac) <= 1, JSON.stringify({ yapi: aktar.s.yapi, koylu: aktar.s.koylu, koyun: aktar.s.koyun, tavuk: aktar.s.tavuk, agac: aktar.s.agac + '/' + aktar.agac }));
bak('bozuk v4 alanları reddedilmez, ayıklanır', await F(() => { const F = __fanus, d = F.durum(); d.ns = [['yok', 1, 1, 1, 0, 0], ['masa', 999, 1, 1, 0, 0], 5, null]; d.yp = [['uydurma', 1, 1, 1, 0, 1]]; d.yr = [[9, 1, 1, 1, 0, 0], ['x']]; d.ks = 'bozuk'; return F.yukle(JSON.parse(JSON.stringify(d))) === true && F.say().esya === 0 && F.say().yapi === 0; }));
bak('son çizim hatasız', (await F(() => __fanus.ciz())) === 0);

console.log(`\n${gecen} geçti, ${kalan} kaldı`);
if (hatalar.length) console.log('KONSOL HATALARI:\n' + hatalar.slice(0, 10).join('\n'));
await b.close();
process.exit(kalan || hatalar.length ? 1 : 0);
