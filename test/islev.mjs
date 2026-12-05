// İşlev testi: araçlar, kamera, paneller, kayıt. Kullanım: node test2/islev.mjs
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const bag = await b.newContext({ viewport: { width: 1000, height: 680 }, deviceScaleFactor: 1 });
await bag.addInitScript(() => { try { if (!localStorage.getItem('fanus3b.tercih')) localStorage.setItem('fanus3b.tercih', JSON.stringify({ kalite: 0, elle: 1, kesif: [] })); } catch (_) {} });
const s = await bag.newPage();
const hatalar = [];
s.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
s.on('pageerror', e => hatalar.push('HATA: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]));
let gecen = 0, kalan = 0;
const bak = (ad, kosul, ek = '') => { if (kosul) gecen++; else kalan++; console.log((kosul ? '  ✓ ' : '  ✗ ') + ad + (ek ? '  ' + ek : '')); };
const F = f => s.evaluate(f);
const say = () => F(() => __fanus.say());
const tur = t => s.evaluate(t => { let n = 0; const g = __fanus.g; for (let i = 0; i < g.length; i++) if (g[i] === t) n++; return n; }, t);
await s.goto('file:///home/claude/fanus/dist/Fanus.html#test');
await s.waitForTimeout(1500);
let d = await say();
bak('açıldı, çizim var', d && d.yuz > 3000 && d.suYuz > 500, JSON.stringify({ yuz: d.yuz, su: d.suYuz, kutu: d.kutu }));
bak('ada: balık, yengeç, ağaç, çiçek', d.balik >= 4 && d.yengec >= 2 && d.agac >= 6 && d.cicek >= 8, `${d.balik} ${d.yengec} ${d.agac} ${d.cicek}`);
bak('yerleşim: kenar boşlukları', d.bosluk.sol > 100 && d.bosluk.ust > 30 && d.bosluk.alt > 40, JSON.stringify(d.bosluk));

// Fanusun ortasına fareyle kum dök
const orta = { x: 500, y: 330 };
await s.mouse.move(orta.x, orta.y);
await s.waitForTimeout(200);
const h0 = await F(() => __fanus.hedef());
bak('imleç fanusta hedef buluyor', !!h0 && h0.x > 0, JSON.stringify(h0));
const kum0 = await tur(2);
await s.mouse.down(); await s.waitForTimeout(900); await s.mouse.up();
await s.waitForTimeout(300);
const kum1 = await tur(2);
bak('kum dökülüyor', kum1 > kum0 + 20, `${kum0} → ${kum1}`);

// Araç seçimi: tuş ve düğme
await s.keyboard.press('5');
d = await say(); bak('5 tuşu Su aracını seçer', d.arac === 4);
const su0 = await tur(3);
await s.mouse.move(470, 320); await s.mouse.down(); await s.waitForTimeout(700); await s.mouse.up();
const su1 = await tur(3);
bak('su dökülüyor', su1 > su0 + 15, `${su0} → ${su1}`);
await s.click('.arac[data-arac="3"]');
d = await say(); bak('rıhtımdaki düğme Kürek seçer', d.arac === 3);
await s.mouse.move(500, 370); await s.waitForTimeout(150);
const kh = await F(() => { const h = __fanus.hedef(); return h && { ...h, t: __fanus.g[(h.y * __fanus.NZ + h.z) * __fanus.NX + h.x] }; });
await s.mouse.down(); await s.waitForTimeout(60); await s.mouse.up();
const kt = await s.evaluate(h => __fanus.g[(h.y * __fanus.NZ + h.z) * __fanus.NX + h.x], kh);
bak('kürek dokunulan küpü kazıyor', kh && kh.t > 1 && (kt === 0 || kt === 3), `${kh && kh.t} → ${kt}`);

// Taş, lav, ateş, yağmur, tohum
await s.keyboard.press('3'); await s.mouse.move(560, 350); await s.mouse.down(); await s.waitForTimeout(150); await s.mouse.up();
bak('taş konuyor', (await tur(4)) > 0);
await s.keyboard.press('6'); await s.mouse.move(550, 330); await s.mouse.down(); await s.waitForTimeout(500); await s.mouse.up();
bak('lav dökülüyor', (await tur(5)) > 3, String(await tur(5)));
await s.keyboard.press('8'); await s.mouse.move(430, 350); await s.mouse.down(); await s.waitForTimeout(600); await s.mouse.up();
d = await say(); bak('yağmur aracı bulut topluyor', d.bulut >= 1, 'bulut ' + d.bulut);
await s.keyboard.press('9'); await s.mouse.move(470, 370); await s.mouse.down(); await s.waitForTimeout(500); await s.mouse.up();
// Fidan, balık, yengeç, kelebek
d = await say(); const a0 = d.agac, k0 = d.kelebek, y0 = d.yengec;
await s.keyboard.press('0');
// çimenlik bir yer bul ve oraya tıkla
const yer = await F(() => { const F = __fanus, g = F.g, NX = F.NX, SY = NX * F.NZ; for (let x = 20; x < 44; x++) for (let z = 20; z < 44; z++) { const ty = F.ustKati(x, z); if (g[ty * SY + z * NX + x] === 15 && F.agacDik(x, ty + 1, z, 0) === '') return [x, ty, z]; } return null; });
d = await say(); bak('fidan dikiliyor', d.agac === a0 + 1, JSON.stringify(yer));
await s.keyboard.press('k'); await s.mouse.move(500, 250); await s.mouse.down(); await s.mouse.up();
await s.keyboard.press('y'); await s.mouse.move(520, 340); await s.mouse.down(); await s.mouse.up();
// Az önce ekilen tohumlar çiçek açınca bir kelebek kendiliğinden de gelebilir (çiçek çoğalınca on saniyede bir): en az bir tane artmalı
d = await say(); bak('kelebek ve yengeç bırakılıyor', d.kelebek >= k0 + 1 && d.yengec === y0 + 1, `${k0} → ${d.kelebek}, ${y0} → ${d.yengec}`);
await s.keyboard.press('7'); await s.mouse.move(470, 370); await s.mouse.down(); await s.waitForTimeout(300); await s.mouse.up();
await s.waitForTimeout(400);
bak('ateş bir şey tutuşturuyor', (await tur(12)) + (await tur(19)) > 0 || (await F(() => { let n = 0; const g = __fanus.g, d = __fanus.d; for (let i = 0; i < g.length; i++) if (g[i] === 15 && d[i] === 2) n++; return n; })) > 0);

// Kamera: sağ sürükle çevirir, teker yakınlaştırır
const y0k = (await say()).yakin;
await s.mouse.move(500, 330); await s.mouse.wheel(0, -300); await s.waitForTimeout(200);
d = await say(); bak('teker yakınlaştırır', d.yakin > y0k, `${y0k} → ${d.yakin}`);
await s.click('#gorusSifir'); d = await say(); bak('görüş sıfırlanır', d.yakin === 1);
await s.keyboard.press('q'); await s.waitForTimeout(600);

// Paneller
await s.click('#dunyaBtn'); bak('Dünyalar paneli açılır', await s.isVisible('#dunyalar'));
bak('açık dünyanın küçük resmi var', await F(() => { const el = document.getElementById('acikResim'); return !!el && el.tagName === 'IMG' && el.src.startsWith('data:image/'); }));
await s.click('#zamanBtn'); bak('Zaman paneli açılır, öbürü kapanır', await s.isVisible('#zaman') && !(await s.isVisible('#dunyalar')));
await s.click('[data-saat="23.5"]'); d = await say(); bak('gece seçilir', Math.abs(d.saat - 23.5) < .1, String(d.saat));
await s.click('#kesifBtn'); bak('Keşifler paneli açılır', await s.isVisible('#kesifler') && (await s.locator('.kesif').count()) === 70);      // 1.6: yedi yeni keşif; 1.4: iki yeni keşif (Çöken çatı, Söndürme); 1.2: yedi yeni keşif daha; 1.1: yedi yeni keşif      // 1.0: dört yeni keşif
await s.click('#ayarBtn'); bak('Ayarlar paneli açılır', await s.isVisible('#ayar'));
await s.click('#kaliteSec [data-v="1"]'); d = await say(); bak('kalite Orta olur', d.kalite === 1);
await s.click('#hizSec [data-v="30"]'); d = await say(); bak('kare hızı 30 olur', d.fps === 30);
await s.click('#kaliteSec [data-v="2"]'); await s.click('#hizSec [data-v="60"]');
await s.mouse.click(420, 300); bak('fanusa tıklayınca panel kapanır', !(await s.isVisible('#ayar')));
const glHata = await F(() => __fanus.ciz());
bak('WebGL hatası yok', glHata === 0, 'hata ' + glHata);

// Kayıt: kaydet, yeniden yükle, aynı dünya gelsin
await s.waitForTimeout(300);
const once = await F(() => { __fanus.kaydetEs(); const d = __fanus.durum(); return { g: d.g.length, ag: d.ag.length, b: d.b.length, k: d.k.length, gn: d.gn, r: (d.r || '').length, s: __fanus.say() }; });
bak('durum: küçük resim kayıtta', once.r > 500, once.r + ' karakter');
const ozet = () => F(() => { const g = __fanus.g; let h = 0; for (let i = 0; i < g.length; i++) h = (h * 31 + g[i]) | 0; return h; });
const oz0 = await F(() => { const d = JSON.parse(__fanus.depo.oku(__fanus.say().dunya)); return { v: d.v, nx: d.nx, boyut: JSON.stringify(d).length, k: d.k.length }; });
bak('kayıt biçimi v6', oz0.v === 6 && oz0.nx === 64, JSON.stringify(oz0));
await s.reload(); await s.waitForTimeout(1500);
d = await say();
// 1.3: açılıştan sonraki bir buçuk saniyede bir kelebek yanan ateşe girip ölebilir: kayıttaki sayı tam, canlı sayı en çok bir eksik
bak('yeniden açılınca kelebek, ağaç ve saat korunur', oz0.k === once.s.kelebek && d.kelebek >= once.s.kelebek - 1 && Math.abs(d.agac - once.s.agac) <= 2 && Math.abs(d.saat - once.s.saat) < .3, `${d.kelebek}/${once.s.kelebek} ${d.agac}/${once.s.agac} ${d.saat}/${once.s.saat} ` + JSON.stringify(await F(() => window.__acilis)));

// Dünyalar: yeni ada, ad değiştir, sil
await s.click('#dunyaBtn'); await s.click('#dunyaAda'); await s.waitForTimeout(600);
d = await say(); bak('yeni ada: Dünya 2', d.dunya === 'Dünya 2', d.dunya);
await s.click('#dunyaBtn'); await s.fill('#dunyaAdGir', 'Deneme adası'); await s.click('#dunyaAdKaydet'); await s.waitForTimeout(300);
d = await say(); const liste = await F(() => __fanus.depo.liste());
bak('ad değişir, eski ad listeden çıkar', d.dunya === 'Deneme adası' && liste.includes('Deneme adası') && !liste.includes('Dünya 2'), liste.join('|'));
bak('listede iki dünya, öbüründe küçük resim', (await s.locator('.dunya-satir').count()) === 2 && (await s.locator('.dunya-satir img').count()) >= 1);
await F(() => { document.getElementById('dunyaSil').click(); document.getElementById('dunyaSil').click(); }); await s.waitForTimeout(500);
d = await say(); bak('silince öbür dünyaya döner', d.dunya === 'Dünya 1', d.dunya);

// Esc: sayfa boşalır, nokta geri getirir
await s.keyboard.press('Escape'); await s.waitForTimeout(200);
bak('Esc sayfayı boşaltır', await F(() => document.documentElement.classList.contains('gizli') && document.title === 'Boş sayfa' && getComputedStyle(document.getElementById('uyg')).display === 'none'));
await s.click('#don'); bak('nokta geri getirir', await F(() => !document.documentElement.classList.contains('gizli')));

// Eski sürüm kaydının aktarımı (46×35×46)
const aktar = await F(() => {
  const nx = 46, ny = 35, nz = 46, n = nx * ny * nz, g = new Uint8Array(n);
  for (let y = 1; y < 8; y++) for (let z = 8; z < 38; z++) for (let x = 8; x < 38; x++) if ((x - 23) ** 2 + (z - 23) ** 2 < 200) g[(y * nz + z) * nx + x] = y < 5 ? 3 : (x - 23) ** 2 + (z - 23) ** 2 < 60 ? 15 : 0;
  const out = []; for (let i = 0; i < n;) { let k = 1; while (k < 255 && i + k < n && g[i + k] === g[i]) k++; out.push(g[i], k); i += k; }
  let s = ''; for (const v of out) s += String.fromCharCode(v);
  const ok = __fanus.yukle({ v: 2, nx, ny, nz, g: btoa(s), e: [], a: 2, f: 2, b: [[23, 3, 12, 1, 0]], y: [[23, 9, 23, 0]] });
  const G = __fanus.g; let su = 0, toprak = 0; for (let i = 0; i < G.length; i++) { if (G[i] === 3) su++; else if (G[i] === 15) toprak++; }
  return { ok, su, toprak, s: __fanus.say() };
});
bak('eski kayıt yeni ölçeğe aktarılır, üstü yeşertilir', aktar.ok && aktar.su > 3000 && aktar.toprak > 200 && aktar.s.balik === 1 && aktar.s.agac >= 3, JSON.stringify({ su: aktar.su, toprak: aktar.toprak, balik: aktar.s.balik, yengec: aktar.s.yengec, agac: aktar.s.agac }));
bak('bozuk kayıt reddedilir', await F(() => __fanus.yukle({ v: 3, nx: 64, ny: 48, nz: 64, g: 'AAAA' }) === false && __fanus.yukle(null) === false));

console.log(`\n${gecen} geçti, ${kalan} kaldı`);
if (hatalar.length) console.log('KONSOL HATALARI:\n' + hatalar.slice(0, 10).join('\n'));
await b.close();
process.exit(kalan || hatalar.length ? 1 : 0);
