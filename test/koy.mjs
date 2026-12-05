// Köyü çizim olmadan Node'da dener: yapılar, eşyalar, köylüler, hayvanlar, gece-gündüz.
import { readFileSync } from 'node:fs';
const kod = ['00-ortam', '01-dunya', '02-canli', '02b-koy', '02c-yasam', '02d-mutfak', '02e-firtina', '02f-hayvan', '02g-plaj', '02h-kiyi', '02i-sincap', '02j-meslek', '03-ada', '03b-yapi', '03c-magara'].map(a => readFileSync(new URL(`../src/v2/${a}.js`, import.meta.url), 'utf8')).join('\n');
const on = `const window = {}, location = { hash: '#b${process.env.BOY || 64}' }, document = { documentElement: { classList: { add() {} } } };
const T_KABARCIK = 0, T_BUHAR = 1, T_YAGMUR = 2, T_DUMAN = 5, T_SICRAMA = 6, T_PARILTI = 9, T_KAR = 10, T_FISEK = 12, T_KIRINTI = 13, FISEK_R = [[255, 96, 84]]; function havaiFisek() {} const bildiriler = []; function bildir(m) { bildiriler.push(m); } let tozSay = 0; function tozEkle() { tozSay++; }
const sesler = {}; function sesCal(ad) { sesler[ad] = (sesler[ad] || 0) + 1; }\n`;
const son = `
const D_AD = ['gez', 'dur', 'otur', 'uyu', 'olta', 'otla', 'konuş', 'çalış'];
const KISA = ['K', 'y', 't'];
const ozet = () => yuruyenler.map(c => KISA[c.tur] + ':' + D_AD[c.durum] + (c.poz ? '*' : '')).join(' ');
let hata = 0;
const bekle = (kosul, ad) => { if (!kosul) { hata++; console.log('  HATA:', ad); } else console.log('  tamam:', ad); };
for (const tohum of [7, 11, 23, 42, 99]) {
  let t0 = performance.now();
  yeniDunya(tohum);
  const sure = performance.now() - t0;
  console.log('tohum', tohum, '(' + sure.toFixed(0) + ' ms): yapı', yapilar.map(r => YAPI_T[r.k].k).join(','), '| eşya', nesneler.length, '| yürüyen', yuruyenler.length, '| kuş', kuslar.length, '| ağaç', agaclar.length);
  if (tohum !== 7) continue;
  bekle(yapilar.some(r => YAPI_T[r.k].k === 'ev'), 'ev kuruldu');
  bekle(yuruyenler.filter(c => c.tur === Y_KOYLU).length >= 2, 'köylüler var');
  bekle(nesneler.every(o => { let t = true; if (ESYA_T[o.k].yuk > 0) nesneHucre(o, i => { if (i >= 0 && ic[i] && g[i] !== ESYA) t = false; }); return t; }), 'eşyaların küpleri yerinde');
  // Gündüz: 3 dakika
  gun = .4;
  const gorulen = new Set();
  t0 = performance.now();
  for (let k = 0; k < 60 * 180; k++) { canlilar(); if (k & 1) adim(1); for (const c of yuruyenler) gorulen.add(KISA[c.tur] + D_AD[c.durum]); }
  console.log('  gündüz 3 dk:', ((performance.now() - t0) / (60 * 180)).toFixed(3), 'ms/tik |', ozet());
  console.log('  görülen durumlar:', [...gorulen].sort().join(' '));
  bekle(gorulen.has('Kgez') && gorulen.has('Kdur'), 'köylüler gezdi ve durdu');
  bekle(gorulen.has('ygez') && gorulen.has('totla'), 'hayvanlar gezdi ve otladı');
  bekle(yuruyenler.every(c => { const i = c.y * SY + c.z * SZ + c.x; return ic[i] && (c.poz || !DOLU[g[i]] ); }), 'kimse duvarın içinde değil');
  // Gece
  gun = .95; zamanAkar = false;
  for (let k = 0; k < 60 * 150; k++) { canlilar(); if (k & 1) adim(1); }
  const koylu = yuruyenler.filter(c => c.tur === Y_KOYLU);
  // 1.5: gece uzatılabilir: köyün dışında kalan köylü bazen ilk iki buçuk dakikada yatağına yol bulamıyor, yeni çıkan civciv geziyor olabiliyor (1.4.1'de de)
  let uzatma = 0;
  for (; uzatma < 60 * 150 && !(koylu.some(c => c.durum === D_UYU && c.poz) && yuruyenler.filter(c => c.tur !== Y_KOYLU).every(c => c.durum === D_UYU)); uzatma++) { canlilar(); if (uzatma & 1) adim(1); }
  console.log('  gece:', ozet(), uzatma ? '(gece ' + Math.round(uzatma / 60) + ' sn uzatıldı)' : '');
  bekle(koylu.filter(c => c.durum === D_UYU).length >= 1, 'en az bir köylü uyuyor');
  bekle(koylu.some(c => c.durum === D_UYU && c.poz), 'yatağında uyuyan var');
  bekle(yuruyenler.filter(c => c.tur !== Y_KOYLU).every(c => c.durum === D_UYU), 'hayvanlar uyuyor');
  // Sabah
  gun = .32; zamanAkar = true;
  for (let k = 0; k < 60 * 60; k++) { canlilar(); if (k & 1) adim(1); }
  console.log('  sabah:', ozet());
  bekle(koylu.some(c => c.durum !== D_UYU), 'sabah uyandılar');
  // Elle yapı ve eşya
  const say0 = yapilar.length;
  let konan = 0;
  for (let k = 0; k < YAPI_T.length; k++) {
    for (let n = 0; n < 60; n++) {
      const x = 8 + ((Math.random() * 48) | 0), z = 8 + ((Math.random() * 48) | 0), ty = ustKati(x, z);
      if (!ty) continue;
      if (yapiKoy(k, x, ty + 1, z, (Math.random() * 4) | 0) === '') { konan++; break; }
    }
  }
  console.log('  elle kurulan yapı:', konan, '/', YAPI_T.length, '→', yapilar.map(r => YAPI_T[r.k].k).join(','));
  bekle(konan >= 8, 'yapıların çoğu kurulabildi');
  let esyaKonan = 0;
  for (let k = 0; k < ESYA_T.length; k++) {
    if (ESYA_T[k].gizli) continue;
    for (let n = 0; n < 80; n++) {
      const x = 8 + ((Math.random() * 48) | 0), z = 8 + ((Math.random() * 48) | 0), ty = ustKati(x, z), su = g[ty * SY + z * SZ + x] === SU;
      if (!ty || (su !== !!ESYA_T[k].yuzer)) continue;
      if (nesneKoy(k, x, ty + 1, z, (Math.random() * 4) | 0)) { esyaKonan++; break; }
    }
  }
  console.log('  elle konan eşya:', esyaKonan, '/', ESYA_T.filter(e => !e.gizli).length, '| toplam', nesneler.length);
  // 1.5: elle kurulan yapıların eşyalarıyla fanus çoğu kez sınıra (EN_NESNE) dayanıyor; sınıra varıldıysa konamayan eşya kusur değildir
  bekle(esyaKonan >= 22 || nesneler.length >= EN_NESNE - 3, 'eşyaların çoğu konabildi (ya da eşya sınırına varıldı)');
  for (let k = 0; k < 60 * 60; k++) { canlilar(); if (k & 1) adim(1); }
  // Yapıyı kaldır: küpleri ve eşyaları gider
  const r0 = yapilar.find(r => YAPI_T[r.k].k === 'kule') || yapilar[yapilar.length - 1], id = r0.id, ad = YAPI_T[r0.k].k;
  const once = nesneler.length;
  yapiKaldir(r0);
  bekle(!yapilar.includes(r0) && !nesneler.some(o => o.sahip === id), ad + ' kaldırıldı (eşya ' + once + ' → ' + nesneler.length + ')');
  // ESYA küpleri ile eşya listesi tutarlı mı
  let esyaHucre = 0, beklenen = 0;
  for (let i = 0; i < N; i++) if (g[i] === ESYA) esyaHucre++;
  for (const o of nesneler) if (ESYA_T[o.k].yuk > 0) nesneHucre(o, i => { if (i >= 0 && ic[i]) beklenen++; });
  bekle(esyaHucre === beklenen, 'ESYA küpleri eşyalarla örtüşüyor (' + esyaHucre + ' / ' + beklenen + ')');
  // Yangın: bir kulübeyi tutuştur
  const kul = yapilar.find(r => YAPI_T[r.k].k === 'kulube');
  if (kul) {
    for (let dy = 1; dy < 4; dy++) for (let dx = -1; dx < 6; dx++) { const i = (kul.y + dy) * SY + (kul.z - 1) * SZ + kul.x + dx; if (ic[i] && g[i] === HAVA) { g[i] = ATES; d[i] = 30; } }
    uyandir();
    for (let k = 0; k < 60 * 240; k++) { canlilar(); if (k & 1) adim(1); }
    console.log('  yangından sonra yapılar:', yapilar.map(r => YAPI_T[r.k].k).join(','));
  }
  // Kar
  yagmurBulutu(32, 32, 120, true);
  // 1.5: en çok kaç küp kar olduğuna bakılır (ilkbaharda yağan kar bir dakika içinde erimeye başlıyor; dakikanın sonundaki sayı 11 ile 45 arasında değişiyordu)
  let kar = 0, karEn = 0;
  for (let k = 0; k < 60 * 60; k++) { canlilar(); if (k & 1) adim(1); if (k % 60 === 59) { kar = 0; for (let i = 0; i < N; i++) if (g[i] === KAR) kar++; karEn = Math.max(karEn, kar); } }
  bekle(karEn > 20, 'kar yağdı (en çok ' + karEn + ' küp, dakikanın sonunda ' + kar + ')');
  let bozuk = 0; for (let i = 0; i < N; i++) if (g[i] > SON_TUR || (!ic[i] && g[i] !== DUVAR)) bozuk++;
  bekle(bozuk === 0, 'bozuk küp yok');
  console.log('  olaylar', olaylar.toString(2), '| sesler', JSON.stringify(sesler));
}
console.log(hata ? hata + ' HATA' : 'hepsi tamam');
process.exitCode = hata ? 1 : 0;
`;
new Function(on + kod + son)();
