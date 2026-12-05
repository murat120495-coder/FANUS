// Kıyı: kaplumbağa, yuva, yavrular, martılar — çizimsiz
import { readFileSync } from 'node:fs';
const kok = new URL('../src/v2/', import.meta.url).pathname;
const kod = ['00-ortam', '01-dunya', '02-canli', '02b-koy', '02c-yasam', '02d-mutfak', '02e-firtina', '02f-hayvan', '02g-plaj', '02h-kiyi', '02i-sincap', '02j-meslek', '03-ada', '03b-yapi', '03c-magara'].map(a => readFileSync(kok + a + '.js', 'utf8')).join('\n');
const on = `const window = {}, location = { hash: '#test-b${process.env.BOY || 64}' }, document = { documentElement: { classList: { add() {} } } };
const T_KABARCIK = 0, T_BUHAR = 1, T_YAGMUR = 2, T_DUMAN = 5, T_SICRAMA = 6, T_PARILTI = 9, T_KAR = 10, T_FISEK = 12, T_KIRINTI = 13, FISEK_R = [[255, 96, 84]]; function havaiFisek() {} const bildiriler = []; function bildir(m) { bildiriler.push(m); } let tozSay = 0; function tozEkle() { tozSay++; }
const sesler = {}; function sesCal(ad) { sesler[ad] = (sesler[ad] || 0) + 1; }\n`;
const son = `
let hata = 0;
const bekle = (k, ad) => { if (!k) { hata++; console.log('  HATA:', ad); } else console.log('  tamam:', ad); };
for (const tohum of (process.env.TOHUM ? [+process.env.TOHUM] : [7, 11, 42])) {
  yeniDunya(tohum);
  kumsalTara();
  console.log('tohum', tohum, 'deniz', kiyiD, 'kumsal', kumsalL.length);
  mevsimSec(1); gun = .95; zamanAkar = false;
  for (let k = 0; k < 30; k++) { canlilar(); }
  gece = 1;
  const k = kaplumbagaGel(true);
  bekle(!!k, 'kaplumbağa geldi');
  if (!k) continue;
  const yol = [];
  let n = 0, oncekiDurum = '';
  for (; n < 60 * 120 && kaplumbagalar.length; n++) { canlilar(); if (n & 1) adim(1); gece = 1; if (k.durum !== oncekiDurum) { yol.push(k.durum + '@' + n + '(' + k.x.toFixed(1) + ',' + k.y.toFixed(1) + ',' + k.z.toFixed(1) + ' t' + k.takil + ')'); oncekiDurum = k.durum; } }
  console.log('  hedef', k.hed, 'deniz', k.deniz);
  console.log('  kaplumbağa:', yol.join(' '), '| yuva', yuvalar.map(y => [y.x, y.y, y.z, y.n].join(',')).join(' '));
  bekle(yuvalar.length === 1, 'yuva kuruldu');
  bekle(!kaplumbagalar.length, 'kaplumbağa denize döndü (' + n + ' adım)');
  if (!yuvalar.length) continue;
  // Yuva: günü gelince şafakta açılır
  const y = yuvalar[0];
  y.kalan = 5; gun = .5;
  for (let q = 0; q < 300; q++) canlilar();
  bekle(yuvalar.length === 1 && !yavrular.length, 'öğlen açılmaz');
  gun = SAFAK; gece = .5;
  canlilar();
  const sayi = yavrular.length;
  bekle(sayi >= 4 && !yuvalar.length, 'şafakta açıldı: ' + sayi + ' yavru');
  // Martı gelsin, yavruların üstünde dönsün
  const m = martiGel(true);
  bekle(!!m, 'martı geldi');
  let dondu = 0, daldi = 0, enYakin = 99;
  const denizde = new Set();
  for (let q = 0; q < 60 * 40 && yavrular.length; q++) {
    canlilar(); gun = SAFAK + .01; gece = .3;
    for (const v of yavrular) if (v.suda > 0) denizde.add(v);
    for (const o of martilar) {
      if (o.durum === 'dal' && o.av && o.av.yavru) daldi++;
      if (o.durum === 'uc' && yavrular.some(v => !v.suda && v.t <= 0 && Math.hypot(o.cx - v.x, o.cz - v.z) < 3)) dondu++;
    }
    if (process.env.AYRINTI && q % 60 === 0) console.log('   ', q, m.durum, m.x.toFixed(1), m.y.toFixed(1), m.z.toFixed(1), 'c', m.cx.toFixed(1), m.cz.toFixed(1), 'balik', m.balik, '| yavru', yavrular.map(v => (v.t > 0 ? 't' : v.suda ? 's' : 'k') + v.x.toFixed(1) + ',' + v.z.toFixed(1)).join(' '));
  }
  console.log('  yavrular denizde:', denizde.size + '/' + sayi, '| martı döndü', dondu, 'daldı', daldi, '| kalan', yavrular.length);
  bekle(denizde.size === sayi, 'yavruların hepsi denize vardı');
  bekle(dondu > 0, 'martılar yavruların üstünde döndü');
  bekle(!yavrular.length, 'yavrular denizde gözden kayboldu');
  // Martı balık kapar: köylü balık tuttu
  window.__martiKesin = 1;
  const c = yuruyenler.find(o => o.tur === Y_KOYLU && !o.ben);
  { const [x, z] = kumsalL[0], y0 = ustKati(x, z) + 1; c.x = x; c.y = y0; c.z = z; c.fx = x + .5; c.fy = y0; c.fz = z + .5; c.yol = null; c.hed = null; c.poz = null; c.durum = D_DUR; c.sure = 600; }
  m.balik = 0; m.av = null; m.durum = 'uc'; m.x = c.fx + 5; m.z = c.fz + 3; m.y = c.fy + 6;
  koyluBalik(c);
  const dalan = martilar.find(o => o.durum === 'dal' && o.av && o.av.c === c);
  bekle(!!dalan, 'martı köylünün balığına daldı');
  let kapti = false;
  for (let q = 0; q < 600 && !kapti && dalan; q++) { canlilar(); if (dalan.balik > 0) kapti = true; }
  bekle(kapti && c.balikEl === 0 && c.kizgin > 0, 'martı balığı kaptı, köylü kızdı');
  // Gece: martılar konup uyur
  gun = .95; gece = 1;
  for (let q = 0; q < 60 * 60; q++) { canlilar(); gece = 1; }
  console.log('  gece martılar:', martilar.map(o => o.durum + (o.uyu ? '(uyu)' : '')).join(' '));
  bekle(martilar.length && martilar.every(o => o.durum === 'kon' && o.uyu), 'gece martıların hepsi konup uyudu');
  bekle(martilar.every(o => { const t = g[Math.floor(o.y - .5) * SY + Math.floor(o.z) * SZ + Math.floor(o.x)]; return DOLU[t] || t === ESYA; }), 'konulan yer sağlam');
  delete window.__martiKesin;
  // Kayıt: yuva yazılıp okunur
  yuvalar = [{ x: y.x, y: y.y, z: y.z, kalan: 1234, n: 5 }];
  const k1 = yuvaKayit(); yuvalar = []; yuvaYukle(k1);
  bekle(yuvalar.length === 1 && yuvalar[0].kalan === 1234 && yuvalar[0].n === 5, 'yuva kaydı');
  yuvaYukle([[1e9, 2, 3, 4, 5], ['a'], null, [5, 5, 5, -3, 99]]);
  bekle(yuvalar.length === 1 && yuvalar[0].kalan === 0 && yuvalar[0].n === 8, 'bozuk yuva kaydı ayıklanır');
}
console.log(hata ? hata + ' HATA' : 'hepsi tamam', '| sesler', JSON.stringify(sesler));
`;
new Function(on + kod + son)();
