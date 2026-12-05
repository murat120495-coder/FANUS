// Postacı ve gece bekçisi — çizimsiz
import { readFileSync } from 'node:fs';
const kok = new URL('../src/v2/', import.meta.url).pathname;
const kod = ['00-ortam', '01-dunya', '02-canli', '02b-koy', '02c-yasam', '02d-mutfak', '02e-firtina', '02f-hayvan', '02g-plaj', '02h-kiyi', '02i-sincap', '02j-meslek', '03-ada', '03b-yapi', '03c-magara'].map(a => readFileSync(kok + a + '.js', 'utf8')).join('\n');
const on = `const window = {}, location = { hash: '#test-b${process.env.BOY || 64}' }, document = { documentElement: { classList: { add() {} } } };
const T_KABARCIK = 0, T_BUHAR = 1, T_YAGMUR = 2, T_DUMAN = 5, T_SICRAMA = 6, T_PARILTI = 9, T_KAR = 10, T_FISEK = 12, T_KIRINTI = 13, FISEK_R = [[255, 96, 84]]; function havaiFisek() {} const bildiriler = []; function bildir(m, b) { bildiriler.push((b ? b + ': ' : '') + m); } let tozSay = 0; function tozEkle() { tozSay++; }
const sesler = {}; function sesCal(ad) { sesler[ad] = (sesler[ad] || 0) + 1; }\n`;
const son = `
let hata = 0;
const bekle = (k, ad) => { if (!k) { hata++; console.log('  HATA:', ad); } else console.log('  tamam:', ad); };
const ilerle = (sn, f) => { for (let n = 0; n < 60 * sn; n++) { canlilar(); if (n & 1) adim(1); if (f) f(n); } };
for (const tohum of (process.env.TOHUM ? [+process.env.TOHUM] : [7, 11, 42])) {
  yeniDunya(tohum); zamanAkar = false; gun = .45; gece = 0; mevsimSec(1);
  const evler = yapilar.filter(r => YAPI_T[r.k].yatak);
  const kutulu = evler.filter(r => evKutusu(r.id));
  console.log('tohum', tohum, '| ev', evler.length, '| posta kutusu', kutulu.length, '| köylü', yuruyenler.filter(c => c.tur === Y_KOYLU).length);
  bekle(kutulu.length === evler.length, 'her evin kapısında posta kutusu');
  bekle(nesneler.filter(o => ESYA_T[o.k].k === 'postakutusu').every(o => { let t = true; nesneHucre(o, i => { if (i >= 0 && g[i] !== ESYA) t = false; }); return t; }), 'posta kutuları yerinde');
  // Meslekler
  ilerle(12);
  const p = meslekli('posta'), b = meslekli('bekci');
  console.log('  postacı', p && p.kimlik, '| bekçi', b && b.kimlik);
  bekle(!!p && !!b && p !== b, 'postacı ve bekçi atandı');
  bekle(!p || (p.yas >= YAS_ERGEN && !p.ben), 'postacı yetişkin, oyuncu değil');
  // Mektuplar: üç mektup yazılır, postacı toplar, dağıtır; alan okur
  for (let n = 0; n < 3; n++) mektupYaz();
  const yazilan = mektuplar.length;
  bekle(yazilan >= 2, 'mektup yazıldı (' + yazilan + ')');
  let okunan = 0, kutuya = 0, cantaya = 0;
  const once = new Set();
  olaylar3 = 0;
  ilerle(300, () => {
    for (const m of mektuplar) { if (m.durum === M_CANTADA && !once.has(m)) { once.add(m); cantaya++; } if (m.durum === M_KUTUDA && !once.has('k' + m.kimden + m.kime)) { once.add('k' + m.kimden + m.kime); kutuya++; } }
    for (const c of yuruyenler) if (c.mektupOku === 1) okunan++;
    gece = 0;
  });
  if (!okunan || !kutuya) console.log('    POSTA:', mektuplar.map(m => [m.kimden, m.kime, m.evden, m.eve, m.durum].join('/')).join(' '), '| postacı', p.x, p.y, p.z, p.durum, p.hed && p.hed.tip, '| kutular', [...new Set(mektuplar.map(m => m.eve))].map(e => postaYeri(e)).join(','));
  console.log('  çantaya', cantaya, '| kutuya', kutuya, '| okunan', okunan, '| kalan', mektuplar.length, mektuplar.map(m => m.durum).join(','));
  bekle(cantaya >= 1 && kutuya >= 1, 'postacı mektupları toplayıp dağıttı');
  bekle(okunan >= 1, 'mektubu alan okudu');
  bekle((olaylar3 >> (K_MEKTUP - 64)) & 1, 'keşif: mektup');
  // Kayıt
  mektupYaz();
  const ms = meslekKayit(), mk = mektupKayit(), say = mektuplar.length;
  for (const c of yuruyenler) c.meslek = null; mektuplar = [];
  meslekYukle(ms, mk);
  bekle(meslekli('posta') === p && meslekli('bekci') === b && mektuplar.length === say, 'meslekler ve mektuplar kaydedilip geri okundu');
  meslekYukle([1e9, 'x'], [[1, 2], 'a', [1, 2, 3, 4, 9]]);
  bekle(!meslekli('posta') && mektuplar.length <= 1, 'bozuk meslek kaydı ayıklanır');
  meslekYukle(ms, mk);
  // Bekçi gündüz uyur
  gun = .45; gece = 0;
  let uyudu = false;
  ilerle(120, () => { gece = 0; if (b.durum === D_UYU) uyudu = true; });
  bekle(uyudu && b.durum === D_UYU, 'bekçi gündüz uyuyor');
  // Gece devriye
  gun = .95; gece = 1;
  const yerler = new Set();
  ilerle(150, n => { gece = 1; if (b.devriye && b.durum !== D_UYU) yerler.add(b.x + ',' + b.z); if (process.env.AYRINTI && n % 300 === 0) console.log('    ', n, b.durum, b.hed && b.hed.tip, b.yol && b.yol.length, b.devriye, b.x, b.y, b.z, 'sure', b.sure, 'itf', !!b.itfaiye, 'poz', !!b.poz, 'bekle', b.bekle); });
  console.log('  devriye noktası', devriyeNoktalari().length, '| bekçinin geçtiği küp', yerler.size, '| durum', b.durum, b.devriye);
  if (yerler.size <= 15) console.log('    TAKILDI: sure', b.sure, 'bekle', b.bekle, 'hed', b.hed && b.hed.tip, 'yol', b.yol && b.yol.length, 'oku', b.mektupOku, 'itf', !!b.itfaiye, 'poz', !!b.poz, 'dans', b.dans, 'solen', !!b.solende, 'pazarci', b.pazarci, 'kontrollu', b.kontrollu, 'binek', !!b.binek, 'gizle', b.gizle, 'yer', b.x, b.y, b.z, 'hücre', g[yurI(b)], g[yurI(b) - SY]);
  bekle(b.devriye && yerler.size > 15, 'bekçi gece devriye geziyor');
  const uyuyan = yuruyenler.filter(c => c.tur === Y_KOYLU && c !== b && c.durum === D_UYU).length;
  bekle(uyuyan >= 2, 'öbür köylüler uyuyor (' + uyuyan + ')');
  // Yangın: bekçi görür, düdük çalar, köylüler uyanır
  const kul = yapilar.find(r => YAPI_T[r.k].yatak);
  // Bekçinin yirmi küp yakınında açık bir yere iki küp odun konup yakılır
  let atesI = -1;
  for (let n = 0; n < 800 && atesI < 0; n++) {
    const x = b.x + ((Math.random() * 30) | 0) - 15, z = b.z + ((Math.random() * 30) | 0) - 15;
    if (x < 4 || z < 4 || x > NX - 5 || z > NZ - 5) continue;
    const ty = ustKati(x, z), i = (ty + 1) * SY + z * SZ + x;
    if (g[i - SY] !== TOPRAK || (g[i] !== HAVA && !OT[g[i]]) || g[i + SY] !== HAVA) continue;
    g[i] = ODUN; d[i] = 0; g[i + SY] = ODUN; d[i + SY] = 0; atesI = i;
  }
  havaAcik = false; bulutlar = []; yagiyordu = false;      // yağmur ateşi söndürmesin
  olaylar3 = 0;
  const a0 = alarmBitis;
  islak.clear();      // önceki yağmurdan ıslak kalan küp tutuşmaz (1.4)
  tutustur(atesI); adim(1);
  let alarmOldu = false, koşan = 0, uyanan = 0;
  ilerle(60, n => { gece = 1; if (alarmBitis > a0) alarmOldu = true; if (alarmOldu && n % 60 === 0) { koşan = Math.max(koşan, yuruyenler.filter(c => c.itfaiye).length); } });
  if (!alarmOldu) { const fx = atesI % NX, fz = ((atesI / NX) | 0) % NZ, fy = (atesI / SY) | 0; console.log('    ALARM YOK: bekçi', b.x, b.y, b.z, b.durum, b.devriye, '| ateş', fx, fy, fz, 'uzaklık', Math.hypot(b.x - fx, b.z - fz).toFixed(1), '| nYangin', nYangin, '| ateş küpü', g[atesI], g[atesI + SY]); }
  console.log('  ateş', atesI, '| alarm', alarmOldu, '| kovayla koşan en çok', koşan, '| bildiri', bildiriler.filter(m => m.includes('Yangın')).length);
  bekle(alarmOldu && (olaylar3 >> (K_BEKCI - 64)) & 1, 'bekçi yangını gördü, düdük çaldı (keşif)');
  bekle(koşan >= 2, 'köylüler kovayla koştu');
  bekle(sesler.duduk > 0, 'düdük sesi');
}
console.log(hata ? hata + ' HATA' : 'hepsi tamam', '| sesler', JSON.stringify(sesler));
`;
new Function(on + kod + son)();
