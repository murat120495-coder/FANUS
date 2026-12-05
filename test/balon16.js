// yeni16.mjs bu betiği sayfada çalıştırır (BOLUM=balon). Tek başına: /tmp/f16/cek.mjs gibi bir sahne koşucusuyla.
// Balon: tepede duruyor mu; oyuncu yanına gidip biner, Boşlukla yükselir, rüzgâr sürükler, cama değer, iner; E ile iner; kayıtta yerinde
const F = __fanus, NX = F.NX, NZ = F.NZ, SY = NX * NZ, g = F.g, sonuc = { hata: [] };
const bekle = (k, ad) => { if (!k) sonuc.hata.push(ad); };
F.yeniDunya(window.__TOHUM || 7);
F.ayarla({ gun: .45, zamanAkar: false });
const K = F.koy(), bal = K.nesneler.find(o => F.ESYA_T[o.k].k === 'balon');
sonuc.balon = bal && [bal.x, bal.y, bal.z];
bekle(!!bal, 'yeni adada balon yok');
if (!bal) return sonuc;
// Oyna: oyuncu balonun yanına
F.oyna();
const k = F.kontrol();
bekle(!!k, 'oyna açılmadı');
const yer = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dz]) => [bal.x + dx, bal.z + dz]).find(([x, z]) => F.yonetBos(x + .5, bal.y, z + .5, 2, false));
k.px = yer[0] + .5; k.py = k.sy = bal.y; k.pz = yer[1] + .5; k.ox = k.px; k.oy = k.py; k.oz = k.pz;
const e = F.yonetIsNe();
sonuc.e = e && e.ne;
bekle(e && e.ne === 'balonbin', 'E balona bindirmiyor');
F.yonetIs();
bekle(!!k.balon && !K.nesneler.includes(bal), 'binince balon eşya olmaktan çıkmadı');
const b = k.balon;
// Boşluk: yükselir
const y0 = b.y, x0 = b.x, z0 = b.z;
k.tus.bosluk = true;
for (let n = 0; n < 60 * 25; n++) F.kare(16.7);
k.tus.bosluk = false;
sonuc.yuksel = +(b.y - y0).toFixed(2);
bekle(b.y - y0 > 6, 'Boşlukla yükselmedi');
bekle(!b.yerde, 'havada yerde sayılıyor');
// Rüzgâr sürükler
for (let n = 0; n < 60 * 15; n++) { k.tus.bosluk = (n % 120) < 40; F.kare(16.7); }
k.tus.bosluk = false;
sonuc.surukle = +Math.hypot(b.x - x0, b.z - z0).toFixed(2);
bekle(Math.hypot(b.x - x0, b.z - z0) > 2, 'rüzgâr sürüklemedi');
// Cam: en yukarı çıkınca zarf camdan taşmaz; yatayda fanusun dışına çıkmaz
k.tus.bosluk = true;
let enYuk = 0, disari = 0;
for (let n = 0; n < 60 * 40; n++) { F.kare(16.7); enYuk = Math.max(enYuk, b.y); const tv = F.tavan[Math.floor(b.z) * NX + Math.floor(b.x)]; if (b.y + 6.5 > tv + .5 || Math.hypot(b.x - NX / 2, b.z - NZ / 2) > F.RAD) disari++; }
k.tus.bosluk = false;
sonuc.enYuk = +enYuk.toFixed(1); sonuc.disari = disari;
bekle(disari === 0, 'balon camdan taştı');
// İniş: Shift ile in; karaya oturur (suya değil)
// Önce adanın ortasına doğru sür (rüzgâra karşı W), sonra Shift ile in
let indi = false;
for (let n = 0; n < 60 * 120 && !indi; n++) {
  const dx = bal.x + .5 - b.x, dz = bal.z + .5 - b.z, u = Math.hypot(dx, dz);      // kalktığı tepeye dön
  k.bakY = Math.atan2(dz, dx); k.tus.w = u > 1.5; k.tus.s = false; k.tus.Shift = u < 8;
  F.kare(16.7); if (b.yerde) indi = true;
}
k.tus.Shift = false; k.tus.w = false;
sonuc.indi = indi; sonuc.inisYer = [+b.x.toFixed(1), +b.y.toFixed(1), +b.z.toFixed(1)];
bekle(indi, 'balon inmedi');
if (indi) { const t = g[(Math.round(b.y) - 1) * SY + Math.floor(b.z) * NX + Math.floor(b.x)]; sonuc.zemin = t; bekle(t !== 3, 'suya indi'); }
// E: inilir, balon yere konur
const e2 = F.yonetIsNe();
sonuc.e2 = e2 && e2.ne;
if (e2 && e2.ne === 'balonin') {
  F.yonetIs();
  const yeni = F.koy().nesneler.find(o => F.ESYA_T[o.k].k === 'balon');
  bekle(!k.balon && !!yeni, 'inince balon yere konmadı');
  sonuc.yeni = yeni && [yeni.x, yeni.y, yeni.z];
} else bekle(false, 'yerdeyken E inmiyor');
// Kayıt: havadayken kaydedilirse balon bindiği yerde yazılır
const yeni = F.koy().nesneler.find(o => F.ESYA_T[o.k].k === 'balon');
if (!yeni) { sonuc.hata.push('balon yok (iniş sonrası)'); return sonuc; }
const yer2 = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dz]) => [yeni.x + dx, yeni.z + dz]).find(([x, z]) => F.yonetBos(x + .5, yeni.y, z + .5, 2, false));
if (yer2) {
  k.px = yer2[0] + .5; k.py = k.sy = yeni.y; k.pz = yer2[1] + .5; k.ox = k.px; k.oy = k.py; k.oz = k.pz;
  F.yonetIs();
  k.tus.bosluk = true; for (let n = 0; n < 60 * 8; n++) F.kare(16.7); k.tus.bosluk = false;
  const v = F.durum(), balonlar = v.ns.filter(a => a[0] === 'balon');
  sonuc.kayit = balonlar;
  bekle(balonlar.length === 1 && balonlar[0][1] === yeni.x && balonlar[0][3] === yeni.z, 'havadayken kayıt balonu bindiği yerde yazmadı');
  // Yönetimden çık: balon bindiği yere döner
  F.yonetBitir();
  const son = F.koy().nesneler.filter(o => F.ESYA_T[o.k].k === 'balon');
  bekle(son.length === 1, 'çıkınca balon kayboldu ya da çoğaldı (' + son.length + ')');
}
sonuc.kesif = (F.olayBit()[2] >> (F.K_BALON - 64)) & 1;
return sonuc;
