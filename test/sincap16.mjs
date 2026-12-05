// Sincap: ağaçtan ağaca, yere iniş, palamut toplama ve gömme, kışın bulup yeme, baharda filizlenme — çizimsiz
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
  yeniDunya(tohum); zamanAkar = false; gun = .45; gece = 0;
  const buyuk = agaclar.filter(yetiskinAgac);
  console.log('tohum', tohum, 'ağaç', agaclar.length, 'yetişkin', buyuk.length, 'meşe', buyuk.filter(a => a.tur === T_MESE).length);
  // Yaz: ağaçtan ağaca, yere iner, koklanır, tırmanır
  mevsimSec(1);
  const s = sincapGel(true);
  bekle(!!s, 'sincap geldi');
  if (!s) continue;
  const gorulen = new Set(); let atlama = 0, oncekiAgac = s.agac, enAlcak = 99;
  for (let n = 0; n < 60 * 120; n++) {
    canlilar(); gece = 0;
    gorulen.add(s.durum);
    if (s.agac !== oncekiAgac && s.durum === 'tepe') { atlama++; oncekiAgac = s.agac; }
    if (s.durum === 'yer') enAlcak = Math.min(enAlcak, s.y);
    if (!sincaplar.includes(s)) break;
  }
  console.log('  görülen:', [...gorulen].join(' '), '| atlama', atlama);
  bekle(sincaplar.includes(s), 'sincap adada kaldı');
  // Komşusu olan bir ağacın tepesinde: atlar
  { const a = buyuk.find(b => { s.agac = b; return komsuAgac(s); });
    if (a) { let atladi = false; for (let k = 0; k < 30 && !atladi; k++) { s.agac = a; const p = agacTepe(a); s.x = p[0]; s.y = p[1]; s.z = p[2]; s.durum = 'tepe'; s.gizli = false; s.t = 1; canlilar(); gece = 0; if (s.durum === 'atla') atladi = true; } bekle(atladi, 'ağaçtan ağaca atladı'); for (let n = 0; n < 200 && s.durum === 'atla'; n++) { canlilar(); gece = 0; } bekle(s.durum !== 'atla' && s.agac !== a, 'öbür ağaca kondu'); }      // konar konmaz bakılır (sonra yine atlayabilir)
    else console.log('  (yakın iki ağaç yok)'); }
  bekle(gorulen.has('in') && gorulen.has('yer') && gorulen.has('tir'), 'gövdeden indi, yerde koştu, tırmandı');
  // Yerdeyken basılan yer sağlam mı
  let kotu = 0, adim = 0;
  for (let n = 0; n < 60 * 60; n++) {
    canlilar(); gece = 0;
    if (s.durum === 'yer' && s.hed) { adim++; const x = Math.floor(s.x), z = Math.floor(s.z), u = g[Math.floor(s.y + .05) * SY + z * SZ + x], u2 = g[Math.floor(s.y + .3) * SY + z * SZ + x]; if ((DOLU[u] && u !== YAPRAK) || (DOLU[u2] && u2 !== YAPRAK) || u === SU) kotu++; }
  }
  bekle(kotu <= adim * .02, 'yerde küplerin içine girmedi (' + kotu + '/' + adim + ' adım)');
  // Gece: yuvasına çekilir
  gece = 1; gun = .95;
  for (let n = 0; n < 60 * 60 && !(s.durum === 'yuva'); n++) { canlilar(); gece = 1; }
  bekle(s.durum === 'yuva' && s.gizli, 'gece yuvasında');
  gece = 0; gun = .45;
  for (let n = 0; n < 60 * 5; n++) { canlilar(); gece = 0; }
  bekle(s.durum !== 'yuva' && !s.gizli, 'sabah çıktı');
  // Güz: palamut düşer, sincap toplayıp gömer
  mevsimSec(2); sincapSayac = 1; palamutSayac = 239; gomuSayac = 299;
  const g0 = gomuler.length;
  let enPalamut = 0, tasidi = 0;
  for (let n = 0; n < 60 * 240; n++) { canlilar(); gece = 0; enPalamut = Math.max(enPalamut, palamutlar.length); if (sincaplar.some(o => o.palamut)) tasidi++; }
  console.log('  güz: palamut en çok', enPalamut, '| gömü', gomuler.length, '| taşıdı', tasidi);
  if (buyuk.some(a => a.tur === T_MESE)) {
    bekle(enPalamut > 0, 'meşelerin altına palamut düştü');
    bekle(tasidi > 0, 'sincap palamut taşıdı');
    bekle(gomuler.length > g0, 'sincap palamut gömdü');
  } else console.log('  (adada yetişkin meşe yok)');
  bekle(gomuler.every(o => g[o.y * SY + o.z * SZ + o.x] === TOPRAK), 'gömüler toprakta');
  // Kayıt
  const k1 = gomuKayit(); const say = gomuler.length; gomuler = []; gomuYukle(k1);
  bekle(gomuler.length === say, 'gömü kaydı');
  gomuYukle([[1e9, 1, 1], 'x', [3, 3, 3], [4, 4]]);
  bekle(gomuler.length === 1, 'bozuk gömü kaydı ayıklanır');
  gomuYukle(k1);
  // Kış: bulup yer
  mevsimSec(3);
  const kis0 = gomuler.length;
  for (let n = 0; n < 60 * 240; n++) { canlilar(); gece = 0; }
  console.log('  kış: gömü', kis0, '->', gomuler.length, '| yerdeki palamut', palamutlar.length);
  bekle(palamutlar.length === 0, 'güz geçince yerdeki palamutlar kayboldu');
  // Bahar: unutulanlar filizlenir
  if (!gomuler.length) { const y = gomuYeri({ x: CX, y: 20, z: CZ }); if (y) gomuler.push({ x: Math.floor(y[0]), y: y[1] - 1, z: Math.floor(y[2]), yeni: 0 }); }
  const fidan0 = agaclar.filter(a => a.tur === T_MESE).length, b0 = gomuler.length;
  mevsimSec(0); sincapSayac = 1; palamutSayac = 239; gomuSayac = 299;
  olaylar2 = 0; olaylar3 = 0;
  for (let n = 0; n < 60 * 1200 && gomuler.length; n++) { canlilar(); gece = 0; }
  const fidan1 = agaclar.filter(a => a.tur === T_MESE).length;
  console.log('  bahar: gömü', b0, '->', gomuler.length, '| meşe', fidan0, '->', fidan1);
  bekle(!b0 || fidan1 > fidan0, 'unutulan palamut meşe fidanı oldu');
  bekle(!b0 || (olaylar3 >> (K_PALAMUT - 64)) & 1, 'keşif: unutulan palamut');
  // Ağacı kesilirse yere atlar
  mevsimSec(1);
  const s2 = sincaplar[0] || sincapGel(true);
  if (s2) {
    s2.durum = 'tepe'; s2.gizli = false; s2.t = 999; const a = s2.agac;
    fidanSok(a);
    for (let n = 0; n < 5; n++) canlilar();
    bekle(s2.durum === 'yer' && s2.agac !== a, 'ağacı gidince yere indi');      // tehlike varsa hemen başka ağaca yönelebilir
    // Tırmanmaya gittiği ağaç giderse (yerde, gövdeye koşarken): takılmaz, hata vermez, yeniden karar verir
    { const b = agaclar.filter(yetiskinAgac).find(t => t !== a); let tamam = true;
      if (b) { s2.durum = 'yer'; s2.y = sincapZemin(b.x + 2, b.z, b.y + 3) > 0 ? sincapZemin(b.x + 2, b.z, b.y + 3) : s2.y; s2.x = b.x + 2.5; s2.z = b.z + .5; s2.hed = null; s2.yol = null; s2.is = null; s2.kac = 0;
        const gitti = sincapTirman(s2, b);
        fidanSok(b);
        try { for (let n = 0; n < 600; n++) { canlilar(); gece = 0; } } catch (e) { tamam = false; console.log('  ' + e.message); }
        bekle(!gitti || (tamam && (s2.agac !== b) && (s2.durum !== 'tir' && s2.durum !== 'in' || !!s2.agac)), 'tırmanmaya gittiği ağaç gidince takılmadı, hata vermedi'); } }
  }
  // Köpek yaklaşınca ağaca kaçar
  const s3 = sincaplar[0];
  if (s3) {
    s3.durum = 'yer'; s3.gizli = false; s3.hed = null; s3.yol = null; s3.t = 400; s3.kac = 0; s3.agac = null;
    const a = yakinAgac(s3); if (a) { for (const [ox, oz] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) { const y = sincapZemin(a.x + ox, a.z + oz, a.y); if (y > 0) { s3.x = a.x + ox + .5; s3.z = a.z + oz + .5; s3.y = y; break; } } }
    imlec.var = true; imlec.sakin = false; imlec.x = s3.x + 1; imlec.y = s3.y + .5; imlec.z = s3.z;
    let kacti = false;
    for (let n = 0; n < 600; n++) { canlilar(); gece = 0; if (s3.kac) kacti = true; if (s3.durum === 'tepe' || !sincaplar.includes(s3)) break; }
    imlec.var = false;
    bekle(kacti && (s3.durum === 'tir' || s3.durum === 'tepe'), 'imleç yaklaşınca ağaca kaçtı (' + s3.durum + ')');
  }
}
console.log(hata ? hata + ' HATA' : 'hepsi tamam', '| sesler', JSON.stringify(sesler));
`;
new Function(on + kod + son)();
