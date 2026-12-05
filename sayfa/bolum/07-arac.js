/* ---------- Araçlar ve fare, klavye ---------- */
// tur: 'dok' üstten dökülür, 'koy' dokunulan yere oturur, 'kaz' dokunulan yeri etkiler, 'bulut' üstünde bulut toplar, 'tek' tek tek bırakılır,
//      'blok' küp küp örülür, 'yapi' hazır yapı kurar, 'esya' eşya koyar, 'el' tutup taşır, 'sec' bir canlıyı seçer, 'ekin' toprağı sürüp eker, olgun ekini biçer
const ARAC = [
  { k: 'kum', ad: 'Kum', tus: '1', grup: 0, tur: 'dok', ipucu: 'Üstten dökülür, yığılır ve kayar. Lav değerse cama döner.' },
  { k: 'toprak', ad: 'Toprak', tus: '2', grup: 0, tur: 'dok', ipucu: 'Üstten dökülür; yere oturunca yerinde kalır, kaymaz. Açıkta kalınca çimlenir; çiçek ve ağaç burada büyür.' },
  { k: 'tas', ad: 'Taş', tus: '3', grup: 0, tur: 'koy', ipucu: 'Dokunduğun yere oturur, yerinden oynamaz. Set, duvar ve mağara için.' },
  { k: 'kurek', ad: 'Kürek', tus: '4', grup: 0, tur: 'kaz', ipucu: 'Dokunduğun yeri kazar; blokları ve eşyaları da söker.' },
  { k: 'su', ad: 'Su', tus: '5', grup: 1, tur: 'dok', ipucu: 'Eğime göre akar, çukurda birikir, kumu zamanla oyar. Ekinin üstüne dökülürse onu sular: çabuk büyür.' },
  { k: 'lav', ad: 'Lav', tus: '6', grup: 1, tur: 'dok', ipucu: 'Ağır ağır akar, soğuyunca bazalt olur. Suya değerse buhar çıkar.' },
  { k: 'ates', ad: 'Ateş', tus: '7', grup: 1, tur: 'kaz', ipucu: 'Otu, ağacı, tahtayı ve samanı tutuşturur. Su ve yağmur söndürür.' },
  { k: 'yagmur', ad: 'Yağmur', tus: '8', grup: 1, tur: 'bulut', ipucu: 'Basılı tuttukça bulut dolar, sonra boşalır. Yangını söndürür, ekini büyütür. Su yerde ince bir tabaka olur; toprak emer, denize karışır. Uzun basılı tutarsan bulut kararır, fırtına olur.' },
  { k: 'kar', ad: 'Kar', tus: 'N', grup: 1, tur: 'bulut', ipucu: 'Basılı tut: kar bulutu toplanır. Kar yeri, ağaçları ve çatıları ince bir örtü gibi kaplar; gün ışığında erir.' },
  { k: 'tohum', ad: 'Tohum', tus: '9', grup: 1, tur: 'dok', ipucu: 'Toprakta çiçek açar, su altında yosun olur.' },
  { k: 'fidan', ad: 'Fidan', tus: '0', grup: 1, tur: 'tek', ipucu: 'Kumda palmiye, toprakta meşe, kiraz ya da çam olur. Büyümesi birkaç dakika sürer.' },
  { k: 'ekin', ad: 'Ekin', tus: 'Z', grup: 1, tur: 'ekin', ipucu: 'Toprağa dokun: sürülür, ekilir. Ekin birkaç dakikada olgunlaşır; olgun ekine dokununca biçilir, ürün ambara girer. Köylüler de eker, biçer.' },
  { k: 'balik', ad: 'Balık', tus: 'B', grup: 2, tur: 'tek', ipucu: 'Suya bırak. Yosun yer, karnı doyunca yavrular; imleç yaklaşınca kaçar.' },
  { k: 'yengec', ad: 'Yengeç', tus: 'Y', grup: 2, tur: 'tek', ipucu: 'Kıyıda yan yan yürür. Yaklaşırsan kıskaçlarını kaldırır.' },
  { k: 'kelebek', ad: 'Kelebek', tus: 'K', grup: 2, tur: 'tek', ipucu: 'Çiçekten çiçeğe uçar, gece uyur. Çiçek çoğalınca kendiliğinden de gelir.' },
  { k: 'kus', ad: 'Kuş', tus: 'U', grup: 2, tur: 'tek', ipucu: 'Adanın üstünde döner; ağaçlara ve çatılara konar, gece tüner.' },
  { k: 'koyun', ad: 'Koyun', tus: 'O', grup: 2, tur: 'tek', ipucu: 'Çimende otlar, gece uyur. İmleç yaklaşınca kaçar.' },
  { k: 'tavuk', ad: 'Tavuk', tus: 'T', grup: 2, tur: 'tek', ipucu: 'Yerde eşelenir, yem arar. İmleç yaklaşınca kaçışır.' },
  { k: 'koylu', ad: 'Köylü', tus: 'L', grup: 2, tur: 'tek', ipucu: 'Gezer, tarla eker, balık tutar; gece evine gider. Aynı evi paylaşan bir erkekle bir kadının çocuğu olur, çocuk büyür.' },
  { k: 'yonet', ad: 'Yönet', tus: 'G', grup: 2, tur: 'sec', ipucu: 'Bir canlıya dokun, fanusu onun gözünden gez. Köylüyle küp kırar, koyar, sandala binersin. Kendi karakterin için üstteki Oyna düğmesi (J). Çıkmak için X.' },
  { k: 'blok', ad: 'Blok', tus: 'D', grup: 3, tur: 'blok', ipucu: 'Tıkla: bir küp. Sürükle: düz sıra, duvar ya da döşeme. Sağ tık söker, Ctrl+Z geri alır.' },
  { k: 'yapi', ad: 'Yapı', tus: 'P', grup: 3, tur: 'yapi', ipucu: 'Hazır yapı kur. R çevirir; ok kapının yönünü gösterir.' },
  { k: 'esya', ad: 'Eşya', tus: 'M', grup: 3, tur: 'esya', ipucu: 'Eşya koy. R çevirir; evin içi için C ile çatıları gizle.' },
  { k: 'el', ad: 'El', tus: 'H', grup: 3, tur: 'el', ipucu: 'Eşyayı, yapıyı ya da canlıyı tut, başka yere bırak. Delete siler.' },
  { k: 'havai', ad: 'Havai fişek', tus: 'F', grup: 3, tur: 'tek', ipucu: 'Dokunduğun yerden bir fişek yükselir. Gece daha güzel görünür.' },
];
// 1.1: inek ve at sona eklendi (kayıtlardaki araç sırası bozulmasın); rıhtımda Canlı grubunda görünürler
ARAC.push({ k: 'inek', ad: 'İnek', tus: 'İ', grup: 2, tur: 'tek', ipucu: 'Çimende otlar, gece uyur; ahır varsa gece oraya girer. Oynarken yanına gidip E ile sağarsın: süt ambara girer.' },
  { k: 'at', ad: 'At', tus: 'V', grup: 2, tur: 'tek', ipucu: 'Çayırda gezer, otlar. Oynarken yanına gidip E ile binersin; atla hızlı koşarsın, E ile inersin.' });
// 1.5: yıldırım (sona eklendi, kayıtlardaki araç sırası bozulmasın)
ARAC.push({ k: 'simsek', ad: 'Yıldırım', tus: 'Ş', grup: 1, tur: 'kaz', ipucu: 'Dokunduğun yere yıldırım düşer; tepesinde kara bir bulut belirir, sağanak başlar. Ağacı, otu, tahtayı tutuşturur, kumu cama çevirir. Yakında paratoner varsa yıldırım ona düşer.' });
// 1.5: ördek ve tavşan (sona eklendi)
ARAC.push({ k: 'ordek', ad: 'Ördek', tus: 'Ö', grup: 2, tur: 'tek', ipucu: 'Suya bırak: bir ana ördek, ardında sıra olmuş yavruları. Gölde yüzer, gece kıyıda uyur. Gölü olan adaya ilkbaharda kendiliğinden de gelir.' },
  { k: 'tavsan', ad: 'Tavşan', tus: 'S', grup: 2, tur: 'tek', ipucu: 'Çayırda hoplayarak gezer; tarlada havuç varsa gidip kemirir. Köpekten, köylüden, imleçten kaçar. Havuç ekilen adaya kendiliğinden de gelir.' });
const GRUP = ['Arazi', 'Doğa', 'Canlı', 'Yapı'];
const A = {};
ARAC.forEach((a, n) => { A[a.k] = n; });
const A_TAS = A.tas, A_KUREK = A.kurek, A_ATES = A.ates, A_SIMSEK = A.simsek;
const uyg = document.getElementById('uyg');
const pano = document.getElementById('pano');
const duyuru = document.getElementById('duyuru');
const seciliEl = document.getElementById('secili');
const ipucuEl = document.getElementById('ipucu');
const boyEl = document.getElementById('boy');
const boyY = document.getElementById('boyY');
const boyAd = document.getElementById('boyAd');
const yertutucu = document.getElementById('yertutucu');
const donBtn = document.getElementById('don');
const bildiri = document.getElementById('bildiri');
const tutamak = document.getElementById('tutamak');
const aracAcBtn = document.getElementById('aracAc');
let aracEl = [];
let aracGizli = false;      // alttaki araç ve malzeme şeridi gizli mi (Tab)

let arac = 0, boy = 3, boyBlok = 1, kilitli = false;
let blokSec = 0, yapiSec = 0, esyaSec = 0, parcaYon = 2;      // seçili malzeme, yapı, eşya ve yerleştirme yönü
let yarimUst = false;      // konacak yarım küp üst yarıya mı (köylüyle koyarken gösterilen yere göre seçilir)
let ekinSec = 0, koyluSec = 0;                                // ekilecek ürün; bırakılacak köylü (0 erkek, 1 kadın, 2 oğlan, 3 kız)
const KOYLU_CESIT = ['Erkek', 'Kadın', 'Oğlan çocuk', 'Kız çocuk'];
let eldeki = null;                                            // El aracının tuttuğu şey: { tip: 'esya' | 'yapi' | 'canli', … }
let hedef = null, sonHedef = null, basili = false, ceviri = false, kaydir = false, pencereTasi = false, sonX = 0, sonY = 0, sonImlecX = 0, sonImlecY = 0, imlecIcte = false, shiftBasili = false;
let klX = NX >> 1, klZ = NZ >> 1, klavyeModu = false, klavyeBasili = false;
let bildiriZ = 0, sonEtki = 0;
const parmak = new Set();
let sokModu = false, alanModu = false, damlalik = false;      // Blok aracı: sök modu (X), sürükleyince alan doldurma (A), bir kereliğine dünyadan malzeme seçme
let cizim = null, sagTik = null;                              // sürmekte olan blok çizimi; sağ tuşla tıklama (sürüklemeden bırakılırsa söker)

function bildir(m, baslik) {
  bildiri.textContent = '';
  if (baslik) { const b = document.createElement('b'); b.textContent = baslik; bildiri.appendChild(b); }
  bildiri.appendChild(document.createTextNode(m));
  bildiri.hidden = false; duyuru.textContent = (baslik ? baslik + ': ' : '') + m;
  clearTimeout(bildiriZ); bildiriZ = setTimeout(() => { bildiri.hidden = true; }, baslik ? 5200 : 3400);
}

// Bir şeyin konacağı yer: dokunulan küpün üstü boşsa orası, değilse ışının durduğu boşluk; havadaysa yere iner.
function ustYer(h) {
  let x = h.bx, y = h.by, z = h.bz;
  if (!h.hava && esyaGecer(g[(h.y + 1) * SY + h.z * SZ + h.x]) && ic[(h.y + 1) * SY + h.z * SZ + h.x]) { x = h.x; y = h.y + 1; z = h.z; }
  while (y > 1 && esyaGecer(g[(y - 1) * SY + z * SZ + x])) y--;
  return [x, y, z];
}
// Eşyanın konacağı yer ve yönü. Köşesi: tıklanan küp tabanının ortasına gelir.
// Duvara asılan eşya (tablo, ayna, aplik, raf) bir duvarın yan yüzüne dokunulursa o yüze asılır: yere inmez, yüzü duvardan dışarı bakar.
function esyaKonum(h, k) {
  const T = ESYA_T[k];
  if (T.duvar && !h.hava && h.by === h.y && Math.abs(h.bx - h.x) + Math.abs(h.bz - h.z) === 1 && g[h.y * SY + h.z * SZ + h.x] !== ESYA) {
    const nx = h.bx - h.x, nz = h.bz - h.z;
    return { p: [h.bx, h.by, h.bz], yon: nz < 0 ? 0 : nx > 0 ? 1 : nz > 0 ? 2 : 3 };
  }
  const p = ustYer(h), a = ayak(T.en, parcaYon);
  return { p: [p[0] - ((a[0] - 1) >> 1), p[1], p[2] - ((a[1] - 1) >> 1)], yon: parcaYon };
}

const YURUYEN_ARAC = { koylu: [Y_KOYLU, EN_KOYLU, 'köylü'], koyun: [Y_KOYUN, EN_KOYUN, 'koyun'], tavuk: [Y_TAVUK, EN_TAVUK, 'tavuk'], inek: [Y_INEK, EN_INEK, 'inek'], at: [Y_AT, EN_AT, 'at'], tavsan: [Y_TAVSAN, EN_TAVSAN, 'tavşan'] };
function canliBirak(a, h) {
  const k = ARAC[a].k;
  if (k === 'fidan') {
    // Dokunulan küpün üstü boşsa oraya, değilse ışının durduğu boşluğa dikilir.
    const ust = g[(h.y + 1) * SY + h.z * SZ + h.x];
    const ne = (ust === HAVA || OT[ust]) && !h.hava ? agacDik(h.x, h.y + 1, h.z, 0) : agacDik(h.bx, h.by, h.bz, 0);
    if (ne) bildir({ zemin: 'Fidan kuma ya da toprağa dikilir.', yer: 'Burada fidana yer yok.', yakin: 'Başka bir ağaca çok yakın.', dolu: 'Fanusa en fazla ' + EN_AGAC + ' ağaç sığar.' }[ne]);
    else sesCal('tohum', .5);
    return;
  }
  if (k === 'havai') { havaiFisek(h.bx + .5, h.by + .5, h.bz + .5); return; }
  if (k === 'balik') {
    if (baliklar.length >= EN_BALIK) { bildir('Fanusa en fazla ' + EN_BALIK + ' balık sığar.'); return; }
    const suda = g[h.y * SY + h.z * SZ + h.x] === SU;
    baliklar.push(suda ? balikYap(h.x, h.y, h.z, (rnd() * 4) | 0) : balikYap(h.bx, h.by, h.bz, (rnd() * 4) | 0));
    sesCal('sicra', .35);
  } else if (k === 'yengec') {
    if (yengecler.length >= EN_YENGEC) { bildir('Fanusa en fazla ' + EN_YENGEC + ' yengeç sığar.'); return; }
    yengecler.push(yengecYap(h.bx, h.by, h.bz));
    sesCal('birak', .3);
  } else if (k === 'kelebek') {
    if (kelebekler.length >= EN_KELEBEK) { bildir('Fanusa en fazla ' + EN_KELEBEK + ' kelebek sığar.'); return; }
    kelebekler.push(kelebekYap(h.bx + .5, Math.min(h.by + 1.5, tavan[h.bz * NX + h.bx] - 2), h.bz + .5, (rnd() * 4) | 0));
    sesCal('birak', .3);
  } else if (k === 'kus') {
    if (kuslar.length >= EN_KUS) { bildir('Fanusa en fazla ' + EN_KUS + ' kuş sığar.'); return; }
    const r = (rnd() * 4) | 0;
    kuslar.push(kusYap(h.bx + .5, Math.min(h.by + 3, tavan[h.bz * NX + h.bx] - 4), h.bz + .5, r));
    sesCal('cik', .5, r);
  } else if (k === 'ordek') {
    // 1.5: dokunulan suya (ya da kıyıdaysa en yakın suya) bir ana ve yavruları
    if (ordekler.length >= EN_ORDEK - 1) { bildir('Fanusa en fazla ' + EN_ORDEK + ' ördek sığar.'); return; }
    const ty = ustKati(h.x, h.z), sy = ty && g[ty * SY + h.z * SZ + h.x] === SU ? suYuzu(h.x, h.z, ty) : -1, p = sy > 0 ? [h.x + .5, sy, h.z + .5] : suAra(h.x + .5, h.z + .5, h.y, 3);
    if (!p) { bildir('Ördekler suya bırakılır: bir gölün ya da denizin üstüne dokun.'); return; }
    const ana = ordekAile(p[0], p[1], p[2], 2 + ((rnd() * 3) | 0), (rnd() * 3) | 0);
    if (ana) { sesCal('vak', .5); olay(K_ORDEK); for (const o of ordekAilesi(ana)) tozEkle(T_SICRAMA, o.x, o.sy + .9, o.z, 0, .05, 0, 18, .08); }
  } else {
    const [tur, enCok, ad] = YURUYEN_ARAC[k];
    if (yuruyenler.filter(c => c.tur === tur && !c.ben).length >= enCok) { bildir('Fanusa en fazla ' + enCok + ' ' + ad + ' sığar.'); return; }
    const p = ustYer(h), c = yuruyenBirak(tur, p[0], p[2], p[1]);
    if (!c) { bildir('Buraya sığmıyor: düz ve boş bir yere bırak.'); return; }
    sesCal(HAYVAN_SES[tur], .5, c.renk);
    if (tur === Y_KOYLU) {
      // Çekmecede seçilen kişi: erkek, kadın ya da çocuk
      c.cins = koyluSec & 1; c.gor = (rnd() * 2) | 0; c.es = c.anne = c.baba = 0;
      c.yas = koyluSec >= 2 ? (YAS_ERGEN * .12) | 0 : YAS_ERGEN + 3600 * (1 + (rnd() * 6 | 0));
      c.selam = 90; evAta(c);
    }
  }
}

/* ---------- Geçmiş: son işlemler geri alınır (Ctrl+Z), yinelenir (Ctrl+Y) ----------
   Kayıt: { tip: 'kup', sok, t, dv, i, og, od } örülen ya da sökülen küpler (og, od: önceki tür ve veri);
          { tip: 'esya', koy, k, x, y, z, yon, sahip } konan ya da kaldırılan eşya; { tip: 'yapi', k, x, y, z, yon, id, v } kurulan yapı;
          { tip: 'tasi', k, a: [x, y, z, yon, sahip], b: [x, y, z, yon] } Oyna'da taşınan eşya (1.3): a eski, b yeni yeri. */
const gecmis = [], gecmisIleriL = [], GECMIS_EN = 60;
const gecmisGeriBtn = document.getElementById('gecmisGeri'), gecmisIleriBtn = document.getElementById('gecmisIleri');
function gecmisYaz() { gecmisGeriBtn.disabled = !gecmis.length; gecmisIleriBtn.disabled = !gecmisIleriL.length; }
function gecmisEkle(k) { gecmis.push(k); if (gecmis.length > GECMIS_EN) gecmis.shift(); gecmisIleriL.length = 0; gecmisYaz(); }
function gecmisSil() { gecmis.length = gecmisIleriL.length = 0; gecmisYaz(); }
const kupBos = t => t === HAVA || t === BUHAR || OT[t] === 1 || t === SU;
// Kaydı uygular. geri: true ise işlemi geri alır, değilse yeniden yapar. Kaç şeyin değiştiğini döndürür.
function gecmisUygula(k, geri) {
  let n = 0;
  if (k.tip === 'kup') {
    const koy = k.sok === geri;      // bu adım küp mü koyuyor (örmeyi yinele ya da sökmeyi geri al)? Konan kapı sonradan açılmış olabilir: yalnızca yönü ve çeşidi karşılaştırılır
    for (let q = 0; q < k.i.length; q++) {
      const i = k.i[q], tt = g[i];
      if (koy) { if (kupBos(tt)) { g[i] = k.sok ? k.og[q] : k.t; d[i] = k.sok ? k.od[q] : k.dv; n++; } }
      else if (k.sok ? tt === k.og[q] : (tt === k.t && (tt === KAPI ? (d[i] & 15) === (k.dv & 15) : d[i] === k.dv))) { g[i] = k.sok ? HAVA : k.og[q]; d[i] = k.sok ? 0 : k.od[q]; n++; }
    }
    if (n) { kirli = true; uyandir(); }
  } else if (k.tip === 'esya') {
    if (k.koy === geri) { const o = nesneler.find(q => q.k === k.k && q.x === k.x && q.y === k.y && q.z === k.z); if (o) { nesneKaldir(o); n = 1; } }
    else if (nesneKoy(k.k, k.x, k.y, k.z, k.yon, k.sahip)) n = 1;
  } else if (k.tip === 'alan') {
    // Yapıştırılan kalıp: küpler (her biri kendi türü ve verisiyle) ve eşyalar tek işlem
    if (geri) {
      for (const e of k.esya) { const o = nesneler.find(q => q.k === e[0] && q.x === e[1] && q.y === e[2] && q.z === e[3]); if (o) { nesneKaldir(o); n++; } }
      for (let q = 0; q < k.i.length; q++) { const i = k.i[q], tt = g[i]; if (tt === k.t[q] && (tt === KAPI ? (d[i] & 15) === (k.dv[q] & 15) : d[i] === k.dv[q])) { g[i] = k.og[q]; d[i] = k.od[q]; n++; } }
    } else {
      for (let q = 0; q < k.i.length; q++) { const i = k.i[q]; if (kupBos(g[i])) { g[i] = k.t[q]; d[i] = k.dv[q]; n++; } }
      for (const e of k.esya) if (nesneKoy(e[0], e[1], e[2], e[3], e[4], 0)) n++;
    }
    if (n) { kirli = true; uyandir(); }
  } else if (k.tip === 'tasi') {
    // 1.3: taşınan eşya: geri alınınca eski yerine (eski sahibiyle), yinelenince yeni yerine gider. Gideceği yer doluysa yerinde kalır.
    const [x0, y0, z0] = geri ? k.b : k.a, [x1, y1, z1, yon1] = geri ? k.a : k.b, s1 = geri ? k.a[4] : 0;
    const o = nesneler.find(q => q.k === k.k && q.x === x0 && q.y === y0 && q.z === z0);
    if (o) {
      const ek = nesneEk(o), yon0 = o.yon, s0 = o.sahip;
      nesneKaldir(o);
      const y = nesneKoy(k.k, x1, y1, z1, yon1, s1) || nesneKoy(k.k, x0, y0, z0, yon0, s0);
      if (y && ek !== null) nesneEkYukle(y, ek);
      if (y && y.x === x1 && y.y === y1 && y.z === z1) n = 1;
    }
  } else if (k.tip === 'yapi') {
    if (geri) { const r = yapilar.find(q => q.id === k.id); if (r) { yapiKaldir(r); n = 1; } }
    else if (yapiKoy(k.k, k.x, k.y, k.z, k.yon, k.id, k.v) === '') n = 1;
  } else if (k.tip === 'citkapi') {
    // 1.4: çitten yapılan çit kapısı: geri alınınca çit geri gelir, yinelenince yeniden kapı olur
    if (geri) { if (g[k.i] === KAPI && kapiCit(k.i)) { g[k.i] = HAVA; d[k.i] = 0; if (nesneKoy(k.k, k.x, k.y, k.z, k.yon, k.sahip)) n = 1; else { g[k.i] = KAPI; d[k.i] = k.dv; } } }
    else { const o = nesneler.find(q => q.k === k.k && q.x === k.x && q.y === k.y && q.z === k.z); if (o) { nesneKaldir(o); if (kupBos(g[k.i])) { g[k.i] = KAPI; d[k.i] = k.dv; n = 1; } else nesneKoy(k.k, k.x, k.y, k.z, k.yon, k.sahip); } }
    if (n) { kirli = true; uyandir(); kapilarBak(true); }
  }
  return n;
}
const GECMIS_AD = { kup: 'küp', esya: 'eşya', yapi: 'yapı', alan: 'yapıştırma', tasi: 'taşıma', citkapi: 'çit kapısı' };
function gecmisGeri() {
  if (cizim) { cizimIptal(); return; }
  if (kilitli) return;
  if (kontrol && kontrol.tasi) { const ad = ESYA_T[kontrol.tasi.k].ad; bildir(yonetTasiGeri() ? ad + ' yerine kondu.' : ad + ' eski yerine sığmadı.'); return; }      // 1.3: elde taşınan eşya: geri almak onu yerine koyar
  const k = gecmis.pop();
  if (!k) { bildir('Geri alınacak bir şey yok.'); return; }
  const n = gecmisUygula(k, true);
  gecmisIleriL.push(k); gecmisYaz();
  sesCal('kaz', .3); bildir(n ? 'Geri alındı' + (k.tip === 'kup' || (k.tip === 'alan' && !k.esya.length) ? ': ' + n + ' küp.' : ': ' + GECMIS_AD[k.tip] + '.') : 'Geri alınacak yerde artık başka bir şey var.');
}
function gecmisIleri() {
  if (cizim || kilitli) return;
  const k = gecmisIleriL.pop();
  if (!k) { bildir('Yinelenecek bir şey yok.'); return; }
  const n = gecmisUygula(k, false);
  gecmis.push(k); gecmisYaz();
  sesCal('koy', .3); bildir(n ? 'Yinelendi' + (k.tip === 'kup' || (k.tip === 'alan' && !k.esya.length) ? ': ' + n + ' küp.' : ': ' + GECMIS_AD[k.tip] + '.') : 'Yinelenemedi: yer dolu.');
}
gecmisGeriBtn.addEventListener('click', gecmisGeri);
gecmisIleriBtn.addEventListener('click', gecmisIleri);

/* ---------- Blok: tıklayınca bir küp, sürükleyince düz sıra ya da dolu dikdörtgen ----------
   Çizim, ilk dokunulan yüzün düzlemine kilitlenir: yerde sürüklersen aynı kotta kalır (arazinin inişine çıkışına uymaz), duvarın yüzünde
   sürüklersen o yüzün önünde kalır. "Kat" bu düzlemden dışarı (yerde yukarı) doğru kaç sıra örüleceğidir. Sökerken aynı şey içeri doğru işler.
   Sürükleme boyunca küpler gerçekten yerine konur; imleç oynadıkça çizim geri sarılıp yeniden uygulanır, bırakınca tek bir işlem olarak geçmişe yazılır. */
// Dokunulan yerden çizimin başlangıcı: eksen (0 x, 1 y, 2 z), dışa bakan yön, ilk küp.
function cizimYeri(h, sok) {
  const dx = h.bx - h.x, dy = h.by - h.y, dz = h.bz - h.z;
  let e = 1, yon = 1;
  if (!h.hava && Math.abs(dx) + Math.abs(dy) + Math.abs(dz) === 1) { if (dx) { e = 0; yon = dx; } else if (dy) { yon = dy; } else { e = 2; yon = dz; } }
  // İnce bir bitkiye (ot, çiçek, ekin) dokunulduysa küp onun yerine konur.
  const otta = !h.hava && !sok && OT[g[h.y * SY + h.z * SZ + h.x]] === 1;
  if (otta) { e = 1; yon = 1; }
  return { e, yon, bas: sok || otta ? [h.x, h.y, h.z] : [h.bx, h.by, h.bz] };
}
function cizimBasla(h, e, sokIste, katIste) {
  const sok = !!sokIste;
  if (sok && h.hava) return false;
  const B = BLOK[blokSec], yer = cizimYeri(h, sok);
  cizim = { sok, e: yer.e, yon: yer.yon, bas: yer.bas, son: yer.bas.slice(), kat: katIste || boyBlok, alan: false, t: B.t, dv: B.v | (B.yonlu ? egimKodu(parcaYon) : 0) | (B.t === YARIM && yarimUst ? YARIM_UST : 0),
    i: [], og: [], od: [], x0: e ? e.clientX : 0, y0: e ? e.clientY : 0, surdu: false, anahtar: '' };
  cizimUygula(cizim);
  if (cizim.i.length) sesCal(sok ? 'kaz' : 'koy', .4);
  return true;
}
// Çizimin kapladığı kutu: [x0, y0, z0, x1, y1, z1] (uçlar dahil)
function cizimKutu(c) {
  const u = c.e === 0 ? 1 : 0, v = c.e === 2 ? 1 : 2, a = c.bas.slice(), b = c.son.slice();
  if (!c.alan) { if (Math.abs(b[u] - a[u]) >= Math.abs(b[v] - a[v])) b[v] = a[v]; else b[u] = a[u]; }      // düz sıra: baskın eksene oturur
  b[c.e] = a[c.e] + (c.kat - 1) * c.yon * (c.sok ? -1 : 1);
  const k = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])];
  // Kilitli kapı iki küp yüksekliğindedir: tek sıra örülürken üstündeki küp de kapı olur (üstü doluysa altındaki)
  if (c.t === KAPI && !c.sok && k[4] === k[1] && (c.dv & 12) !== 8) {      // çit kapısı tek küp
    const ust = (k[4] + 1) * SY + a[2] * SZ + a[0];
    if (k[4] + 1 <= NY - 2 && ic[ust] && kupBos(g[ust])) k[4]++; else if (k[1] > 1) k[1]--;
  }
  return k;
}
function cizimGeriSar(c) {
  for (let n = c.i.length - 1; n >= 0; n--) { const i = c.i[n]; if (c.sok ? g[i] === HAVA : (g[i] === c.t && d[i] === c.dv)) { g[i] = c.og[n]; d[i] = c.od[n]; } }
  c.i.length = c.og.length = c.od.length = 0;
}
function cizimUygula(c) {
  cizimGeriSar(c);
  const k = cizimKutu(c);
  for (let y = Math.max(1, k[1]); y <= Math.min(NY - 2, k[4]); y++) for (let z = Math.max(1, k[2]); z <= Math.min(NZ - 2, k[5]); z++) for (let x = Math.max(1, k[0]); x <= Math.min(NX - 2, k[3]); x++) {
    const i = y * SY + z * SZ + x, tt = g[i];
    if (!ic[i] || tt === ESYA) continue;
    if (c.sok ? (tt === HAVA || tt === BUHAR) : !kupBos(tt)) continue;
    if (!c.sok) { c.i.push(i); c.og.push(tt); c.od.push(d[i]); g[i] = c.t; d[i] = c.dv; continue; }
    // Sökerken: bitki bir yerinden kırılınca bütünüyle (sapı, yaprağı, çiçeği), kapı iki yarısıyla kalkar; sökülen küpün üstünde biten bitki de gider.
    // Hepsi aynı işleme yazılır: geri alınca bütünüyle yerine gelir.
    const liste = tt === BITKI || tt === FILIZ || tt === CICEK || tt === YOSUN ? bitkiTopla(i) : tt === KAPI ? [i, kapiEsi(i)] : [i];
    if (liste.indexOf(i) < 0) liste.push(i);
    const ust = i + SY;
    if (karaSapi(ust) && liste.indexOf(ust) < 0) for (const j of bitkiTopla(ust)) liste.push(j);
    for (const j of liste) {
      if (j < 0 || !ic[j] || g[j] === HAVA) continue;
      c.i.push(j); c.og.push(g[j]); c.od.push(d[j]);
      g[j] = HAVA; d[j] = 0;
    }
  }
  kirli = true; uyandir();
}
// Sürükleme: imlecin ışını çizim düzlemini nerede kesiyorsa çizim oraya uzar.
function cizimSur(e) {
  const c = cizim;
  if (!c.surdu && Math.hypot(e.clientX - c.x0, e.clientY - c.y0) < 6) return;      // elin küçük oynaması sürükleme sayılmaz
  c.surdu = true;
  const s = isin(e), a = c.e, pay = s[3 + a];
  let p;
  if (Math.abs(pay) > .12) {
    // Dokunulan yüzün düzlemi (küpün ortası değil): imlecin gösterdiği yer ile küpün konduğu yer üst üste gelir.
    const duzlem = c.bas[a] + ((c.yon > 0) === c.sok ? 1 : 0), t = (duzlem - s[a]) / pay;
    p = [Math.floor(s[0] + s[3] * t), Math.floor(s[1] + s[4] * t), Math.floor(s[2] + s[5] * t)];
  } else { const h = hedefBul(e); if (!h) return; p = c.sok ? [h.x, h.y, h.z] : [h.bx, h.by, h.bz]; }      // düzleme yandan bakılıyor: imlecin değdiği küp alınır
  p[a] = c.bas[a];
  for (let k = 0; k < 3; k++) if (k !== a) p[k] = sinirla(p[k], Math.max(1, c.bas[k] - 40), Math.min((k === 0 ? NX : k === 1 ? NY : NZ) - 2, c.bas[k] + 40));
  const alan = alanModu !== !!e.ctrlKey, anahtar = p.join() + (alan ? 'a' : 'c') + boyBlok;
  if (anahtar === c.anahtar) return;
  c.anahtar = anahtar; c.son = p; c.alan = alan; c.kat = boyBlok;
  const once = c.i.length;
  cizimUygula(c);
  if (c.i.length !== once) sesCal(c.sok ? 'kaz' : 'koy', .22);
}
function cizimBitir() {
  const c = cizim;
  cizim = null;
  if (!c || !c.i.length) return 0;
  gecmisEkle({ tip: 'kup', sok: c.sok, t: c.t, dv: c.dv, i: Int32Array.from(c.i), og: Uint8Array.from(c.og), od: Uint8Array.from(c.od) });
  return c.i.length;
}
function cizimIptal() { if (cizim) { cizimGeriSar(cizim); cizim = null; kirli = true; } }
// Dünyadaki bir küpün malzemesini seç (Alt + tık ya da "Seç" düğmesi).
function malzemeSec(h) {
  damlalik = false;
  const i = h.y * SY + h.z * SZ + h.x, t = h.hava ? HAVA : g[i], dv = d[i];
  let n = BLOK.findIndex(B => B.t === t && B.v === (B.yonlu ? dv & 12 : (t >= TAHTA && t <= SIVA) ? dv & 15 : 0));
  if (n < 0) n = BLOK.findIndex(B => B.t === t);
  if (n < 0) { bildir('Bu bir yapı malzemesi değil. Tahta, tuğla, taş, sıva, kiremit, saman, pencere, cam, kaya ya da kütüğe dokun.'); aracYaz(); return; }
  blokSec = n; sesCal('tik', .5); cekmeceCiz(); aracYaz();
  bildir('Malzeme: ' + BLOK[n].ad);
}
// İmlecin gösterdiği asılı eşya (tablo, ayna, aplik, raf). Asılı eşya küpünü kapatmaz: ışın içinden geçip arkadaki duvara varır,
// bu yüzden eşyanın duvara yaslı ince gövdesi ışınla ayrıca sınanır. En öndeki döner.
function asiliBul(e) {
  let iyi = null, iyiT = 1e9;
  const s = isin(e);
  for (const o of nesneler) {
    if (!ESYA_T[o.k].duvar) continue;
    const a = don2([1, 1], o.yon, 0, .66), b = don2([1, 1], o.yon, 1, 1);
    const k0 = [o.x + Math.min(a[0], b[0]), o.y + .05, o.z + Math.min(a[1], b[1])], k1 = [o.x + Math.max(a[0], b[0]), o.y + .95, o.z + Math.max(a[1], b[1])];
    let t0 = -1e9, t1 = 1e9;
    for (let q = 0; q < 3; q++) {
      if (Math.abs(s[3 + q]) < 1e-9) { if (s[q] < k0[q] || s[q] > k1[q]) { t0 = 1; t1 = 0; break; } continue; }
      const u = (k0[q] - s[q]) / s[3 + q], v = (k1[q] - s[q]) / s[3 + q];
      t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v));
    }
    if (t0 <= t1 && t0 < iyiT) { iyiT = t0; iyi = o; }
  }
  if (!iyi) return null;
  // Önünde başka bir şey varsa (ışın eşyaya varmadan bir küpe çarpıyorsa) sayılmaz
  const h = vur(s[0], s[1], s[2], s[3], s[4], s[5]);
  if (h && !h.hava) { const x = h.i % NX + .5, z = ((h.i / NX) | 0) % NZ + .5, y = ((h.i / SY) | 0) + .5, t = (x - s[0]) * s[3] + (y - s[1]) * s[4] + (z - s[2]) * s[5]; if (t < iyiT - .9) return null; }
  return iyi;
}
// İmlecin gösterdiği eşya: dokunulan küpteki, onun önündeki boşluktaki ya da ışının geçtiği asılı eşya
const hedefEsya = (h, e) => nesneBul(h.x, h.y, h.z) || nesneBul(h.bx, h.by, h.bz) || (e ? asiliBul(e) : null);
// Sağ tuşla tıklama (sürüklemeden): Blok aracında küpü, Eşya aracında eşyayı kaldırır.
function sagTikSok(e) {
  const tur = ARAC[arac].tur, h = hedefBul(e);
  if (!h || h.hava) return;
  if (tur === 'blok') { if (cizimBasla(h, null, true, 1)) cizimBitir(); }      // sağ tık her zaman tek küp söker
  else if (tur === 'esya') {
    const o = hedefEsya(h, e);
    if (!o || ESYA_T[o.k].gizli) return;
    gecmisEkle({ tip: 'esya', koy: false, k: o.k, x: o.x, y: o.y, z: o.z, yon: o.yon, sahip: o.sahip });
    nesneKaldir(o); sesCal('kaz', .4);
  }
}
function sokAyarla(v) { sokModu = !!v; damlalik = false; sesCal('tik', .5); aracYaz(); }
function alanAyarla(v) { alanModu = !!v; sesCal('tik', .5); aracYaz(); }
// Ekin aracı: fırçanın değdiği toprağı sürüp seçili ürünü eker; olgun ekini biçer.
function ekinFirca(h, ilk) {
  const r = boy - 1, r2 = r * r + r * .6, cx = h.hava ? h.bx : h.x, cz = h.hava ? h.bz : h.z, cyy = h.hava ? h.by : h.y;
  let ekilen = 0, bicilen = 0, ham = 0;
  for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
    if (dx * dx + dz * dz > r2) continue;
    const x = cx + dx, z = cz + dz;
    if (x < 1 || x > NX - 2 || z < 1 || z > NZ - 2) continue;
    // Dokunulan yüksekliğe yakın yüzey: iki küp yukarıdan iki küp aşağıya bakılır
    for (let y = Math.min(NY - 2, cyy + 2); y >= Math.max(2, cyy - 2); y--) {
      const i = y * SY + z * SZ + x;
      if (g[i] === EKIN) { if ((d[i] & 3) === 3) bicilen += ekinBic(i, false); else ham++; break; }
      if (ekilir(i)) { ekinEk(i, ekinSec); ekilen++; break; }
    }
  }
  if (bicilen) sesCal('koy', .35);
  else if (ekilen) sesCal('tohum', .4);
  else if (ilk) bildir(ham ? 'Henüz olgunlaşmadı. Sararınca ya da meyve verince dokun.' : 'Ekin toprağa ekilir: çimenli ya da çıplak toprağa dokun.');
}
function yapiBirak(h, k, kimlik, v) {
  const p = ustYer(h), ne = yapiKoy(k, p[0], p[1], p[2], parcaYon, kimlik, v);
  if (ne) { bildir(ne === 'dolu' ? 'Fanusa en fazla ' + EN_YAPI + ' yapı sığar.' : 'Buraya sığmıyor: fanusun kenarına ya da tavanına çok yakın.'); return false; }
  sesCal('kur', .6);
  return true;
}
function esyaBirak(h, k, sahip) {
  const { p, yon } = esyaKonum(h, k), o = nesneKoy(k, p[0], p[1], p[2], yon, sahip);
  if (!o) { bildir(nesneler.length >= EN_NESNE ? 'Fanusa en fazla ' + EN_NESNE + ' eşya sığar.' : ESYA_T[k].yuzer ? 'Sandal suyun üstüne konur.' : ESYA_T[k].duvar ? 'Buraya asılmıyor: boş bir duvar yüzüne dokun.' : 'Buraya sığmıyor.'); return null; }
  olay(K_ESYA); sesCal('koy', .45);
  return o;
}

/* El: tut, taşı, bırak */
function elAl(e) {
  const s = e ? canliSec(e, false) : null;
  if (s) { yuruyenler.splice(yuruyenler.indexOf(s.c), 1); s.c.yol = null; s.c.hed = null; s.c.poz = null; s.c.durum = D_DUR; eldeki = { tip: 'canli', c: s.c, eski: [s.c.x, s.c.y, s.c.z] }; }
  else if (hedef) {
    const h = hedef, o = hedefEsya(h, e), r = o && !ESYA_T[o.k].gizli ? null : yapiBul(h.x, h.y, h.z);
    if (o && !ESYA_T[o.k].gizli) { eldeki = { tip: 'esya', k: o.k, eski: [o.x, o.y, o.z, o.yon, o.sahip] }; parcaYon = o.yon; nesneKaldir(o); }
    else if (r) { eldeki = { tip: 'yapi', k: r.k, id: r.id, v: r.v, eski: [r.x, r.y, r.z, r.yon] }; parcaYon = r.yon; yapiKaldir(r); }
  }
  if (!eldeki) { bildir('Taşımak için bir eşyaya, yapıya, köylüye ya da hayvana dokun.'); return; }
  sesCal('al', .5); elYaz();
}
function elBirak(h) {
  const q = eldeki;
  if (q.tip === 'esya') { if (!esyaBirak(h, q.k, 0)) return; }
  else if (q.tip === 'yapi') { if (!yapiBirak(h, q.k, q.id, q.v)) return; }
  else {
    const p = ustYer(h), i = yerBul(p[0], p[2], p[1], Y_BOY[q.c.tur]);
    if (i < 0) { bildir('Buraya sığmıyor: düz ve boş bir yere bırak.'); return; }
    const c = q.c;
    c.x = i % NX; c.z = ((i / NX) | 0) % NZ; c.y = (i / SY) | 0; c.fx = c.x + .5; c.fy = c.y + .6; c.fz = c.z + .5; c.bekle = 40;
    yuruyenler.push(c); sesCal('birak', .5);
    if (c.tur === Y_KOPEK) { c.yuva = [c.x, c.y, c.z]; c.karsila = 0; }      // 1.3: köpeğin bırakıldığı yer yuvası olur
    if (c.tur === Y_KOYLU && !c.es && c.yas >= YAS_ERGEN) { const eski = c.ev; c.ev = 0; evAta(c); if (!c.ev) c.ev = eski; }      // bırakıldığı yere yakın, boş yatağı olan eve yerleşir
  }
  eldeki = null; elYaz();
}
// Elindekini aldığın yere geri koy (araç değişince ya da vazgeçince). Yeri dolmuşsa silinmiş olur.
function elGeriKoy() {
  const q = eldeki;
  if (!q) return;
  eldeki = null;
  if (q.tip === 'esya') nesneKoy(q.k, q.eski[0], q.eski[1], q.eski[2], q.eski[3], q.eski[4]);
  else if (q.tip === 'yapi') { const m = yapiKoseden(q.k, q.eski[0], q.eski[2], q.eski[3]); yapiKoy(q.k, m[0], q.eski[1] + 1, m[1], q.eski[3], q.id, q.v); }
  else { const c = q.c; c.x = q.eski[0]; c.y = q.eski[1]; c.z = q.eski[2]; c.fx = c.x + .5; c.fy = c.y; c.fz = c.z + .5; yuruyenler.push(c); }
  elYaz();
}
function elSil() {
  if (!eldeki) return;
  if (eldeki.tip === 'canli' && eldeki.c.ben) { bildir('Kendi karakterin silinmez. Bırakmak istediğin yere dokun ya da geri koy.'); return; }
  eldeki = null; sesCal('kaz', .4); elYaz();
  bildir('Silindi.');
}
function parcaDon() { parcaYon = (parcaYon + 1) & 3; sesCal('tik', .5); }

// Işına en yakın canlı. hepsi: balık, kuş, kelebek ve yengeç de sayılır (Yönet); değilse yalnızca yürüyenler (El).
function canliSec(e, hepsi) {
  const s = isin(e), h = vur(s[0], s[1], s[2], s[3], s[4], s[5]);
  let sinir = 1e9;
  if (h && !h.hava) sinir = (h.i % NX + .5 - s[0]) * s[3] + (((h.i / SY) | 0) + .5 - s[1]) * s[4] + (((h.i / NX) | 0) % NZ + .5 - s[2]) * s[5] + 1.7;
  let iyi = null, iyiT = 1e9;
  const bak = (tip, c, x, y, z, yari, ek) => {
    const px = x - s[0], py = y - s[1], pz = z - s[2], t = px * s[3] + py * s[4] + pz * s[5];
    if (t > sinir + ek || t >= iyiT) return;
    const ux = px - s[3] * t, uy = py - s[4] * t, uz = pz - s[5] * t;
    if (ux * ux + uy * uy + uz * uz < yari * yari) { iyi = { tip, c }; iyiT = t; }
  };
  for (const c of yuruyenler) bak('yuruyen', c, c.fx, c.fy + [.9, .4, .3, .35, .7, .85, .25, .22][c.tur], c.fz, [1, .75, .6, .65, .95, 1, .55, .5][c.tur], 0);
  if (hepsi) {
    for (const b of baliklar) bak('balik', b, b.x, b.y, b.z, .85, 16);
    for (const k of kuslar) bak('kus', k, k.x, k.y + .1, k.z, .75, 0);
    for (const k of kelebekler) bak('kelebek', k, k.x, k.y, k.z, .65, 0);
    for (const c of yengecler) bak('yengec', c, c.fx + .5, c.fy + .4, c.fz + .5, .85, 0);
  }
  return iyi;
}
// Klavyeyle: imlecin durduğu küpe en yakın canlı
function canliYakin(h, hepsi) {
  let iyi = null, iyiU = 12;
  const bak = (tip, c, x, y, z) => { const u = (x - h.x - .5) ** 2 + (y - h.y - 1) ** 2 * .4 + (z - h.z - .5) ** 2; if (u < iyiU) { iyiU = u; iyi = { tip, c }; } };
  for (const c of yuruyenler) bak('yuruyen', c, c.fx, c.fy, c.fz);
  if (hepsi) { for (const b of baliklar) bak('balik', b, b.x, b.y, b.z); for (const k of kuslar) bak('kus', k, k.x, k.y, k.z); for (const k of kelebekler) bak('kelebek', k, k.x, k.y, k.z); for (const c of yengecler) bak('yengec', c, c.fx + .5, c.fy, c.fz + .5); }
  return iyi;
}

const DOK_SES = { kum: 'kum', toprak: 'kum', su: 'su', lav: 'lav', tohum: 'tohum' };
function firca(h, ilk) {
  const a = arac, tur = ARAC[a].tur, k = ARAC[a].k;
  if (tur === 'sec') return;
  uyandir();
  if (tur === 'tek') { if (ilk) canliBirak(a, h); return; }
  if (tur === 'blok') { if (ilk && !cizim && cizimBasla(h, null, sokModu || shiftBasili)) cizimBitir(); return; }      // klavyeyle: tek küp (fareyle sürükleme cizimSur'da)
  if (tur === 'yapi') {
    if (!ilk) return;
    const p = ustYer(h), yon = parcaYon;
    if (yapiBirak(h, yapiSec)) { const r = yapilar[yapilar.length - 1]; gecmisEkle({ tip: 'yapi', k: r.k, x: p[0], y: p[1], z: p[2], yon, id: r.id, v: r.v }); }
    return;
  }
  if (tur === 'esya') { if (ilk) { const o = esyaBirak(h, esyaSec, 0); if (o) gecmisEkle({ tip: 'esya', koy: true, k: o.k, x: o.x, y: o.y, z: o.z, yon: o.yon, sahip: 0 }); } return; }
  if (tur === 'el') { if (ilk && eldeki) elBirak(h); return; }
  if (tur === 'ekin') { ekinFirca(h, ilk); return; }
  if (tur === 'bulut') { yagmurBulutu(h.bx + .5, h.bz + .5, ilk ? 45 : 1.4, k === 'kar'); return; }
  if (a === A_SIMSEK) { if (ilk) yildirimAt(h.x, h.z); return; }      // 1.5: yalnızca tıklayınca (basılı tutunca yağmur gibi yağmaz)
  const r = boy, r2 = r * r + r * .6;
  if (tur === 'koy' || tur === 'kaz') {
    // Taş dokunduğun yere oturur ve yerinde kalır; kürek dokunduğun yeri küre biçiminde kazar; ateş tutuşabilen her şeyi yakar.
    const tas = a === A_TAS, cx = tas ? h.bx : h.x, cy = tas ? h.by : h.y, cz = tas ? h.bz : h.z;
    if (a === A_KUREK) {
      // Önce kürenin içindeki eşyalar ve canlılar
      const m = (r + 1.2) * (r + 1.2);
      for (const o of nesneler.slice()) { const en = ayak(ESYA_T[o.k].en, o.yon); if (!ESYA_T[o.k].gizli && (o.x + en[0] / 2 - cx - .5) ** 2 + (o.y + .5 - cy - .5) ** 2 + (o.z + en[1] / 2 - cz - .5) ** 2 <= r2 + 1) nesneKaldir(o); }
      baliklar = baliklar.filter(b => b.kontrollu || (b.x - cx - .5) ** 2 + (b.y - cy - .5) ** 2 + (b.z - cz - .5) ** 2 > m);
      yengecler = yengecler.filter(c => c.kontrollu || (c.x - cx) ** 2 + (c.y - cy) ** 2 + (c.z - cz) ** 2 > m);
      kelebekler = kelebekler.filter(c => c.kontrollu || (c.x - cx - .5) ** 2 + (c.y - cy - .5) ** 2 + (c.z - cz - .5) ** 2 > m);
      yuruyenler = yuruyenler.filter(c => c.kontrollu || c.ben || (c.fx - cx - .5) ** 2 + (c.fy + .5 - cy - .5) ** 2 + (c.fz - cz - .5) ** 2 > m);      // oyuncunun karakteri kürekle silinmez
      kuslar = kuslar.filter(c => c.kontrollu || (c.x - cx - .5) ** 2 + (c.y - cy - .5) ** 2 + (c.z - cz - .5) ** 2 > m);
    }
    for (let dy = -r; dy <= r; dy++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy + dz * dz > r2) continue;
      const x = cx + dx, y = cy + dy, z = cz + dz;
      if (x < 1 || x > NX - 2 || y < 1 || y > NY - 2 || z < 1 || z > NZ - 2) continue;
      const i = y * SY + z * SZ + x, t = g[i];
      if (!ic[i] || t === ESYA) continue;
      if (a === A_ATES) {
        if (t === KAR) { g[i] = SU; d[i] = 4; }      // ateş karı eritir
        else if (OT[t] || t === YOSUN || t === YAPRAK || t === ODUN || t === TAHTA || t === SAMAN) { if (rnd() < .5) tutustur(i); }
        else if (t === TOPRAK && d[i] === 1) { d[i] = 2; if (g[i + SY] === HAVA) { g[i + SY] = ATES; d[i + SY] = 10 + (rs() & 15); } }
        else if (t === HAVA && DOLU[g[i - SY]] && g[i - SY] !== DUVAR && g[i - SY] !== ESYA && rnd() < .12) { g[i] = ATES; d[i] = 6 + (rs() & 7); }
      } else {
        if (!tas) {
          // Kürek: bitki bir yerinden kazılınca bütünüyle, kapı iki yarısıyla kalkar; kazılan küpün üstünde biten bitki de gider
          if (t === BITKI || t === FILIZ || t === CICEK || t === YOSUN) for (const j of bitkiTopla(i)) { g[j] = HAVA; d[j] = 0; }
          else if (t === KAPI) { const es = kapiEsi(i); if (es >= 0) { g[es] = HAVA; d[es] = 0; } }
          if (karaSapi(i + SY)) for (const j of bitkiTopla(i + SY)) { g[j] = HAVA; d[j] = 0; }
        }
        g[i] = tas ? TAS : HAVA; d[i] = 0;
      }
    }
    sesCal(a === A_ATES ? 'ates' : tas ? 'koy' : 'kaz', .4);
  } else {
    // Kum, toprak, su, lav, tohum: hedefin üstünde bir diskten dökülür
    const sy = dokumY(h), pT = .05 / (3.14 * r * r + 1);
    for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dz * dz > r2) continue;
      const x = h.bx + dx, z = h.bz + dz;
      if (x < 1 || x > NX - 2 || z < 1 || z > NZ - 2) continue;
      const y = Math.min(sy, tavan[z * NX + x]);
      if (y < 1) continue;
      const i = y * SY + z * SZ + x, t = g[i];
      if (!ic[i]) continue;
      const bos = t === HAVA || t === BUHAR;
      if (k === 'kum') { if ((bos || t === SU) && rnd() < .28) { g[i] = KUM; d[i] = 0; } }
      else if (k === 'toprak') { if ((bos || t === SU) && rnd() < .28) { g[i] = TOPRAK; d[i] = 11; } }      // gevşek: yere oturana dek düşer, sonra yerinde kalır
      else if (k === 'su') { if (bos && rnd() < .32) { g[i] = SU; d[i] = rs() & 3; } }
      else if (k === 'lav') { if ((bos || t === SU) && rnd() < .16) { g[i] = LAV; d[i] = 0; } }
      else if ((bos || t === SU) && rnd() < pT) { g[i] = TOHUM; d[i] = 0; }
    }
    sesCal(DOK_SES[k], .4);
  }
  kirli = true;
}

function cizgi3(h0, h1) {
  const n = Math.min(40, Math.max(Math.abs(h1.bx - h0.bx), Math.abs(h1.by - h0.by), Math.abs(h1.bz - h0.bz), Math.abs(h1.x - h0.x), Math.abs(h1.y - h0.y), Math.abs(h1.z - h0.z)));
  if (n <= 1 || n > 8) { firca(h1, false); return; }      // büyük sıçramada (uzak bir yüzeye geçiş) araya köprü çizme
  for (let k = 1; k <= n; k++) {
    const u = k / n, l = (p, q) => Math.round(p + (q - p) * u);
    firca({ x: l(h0.x, h1.x), y: l(h0.y, h1.y), z: l(h0.z, h1.z), bx: l(h0.bx, h1.bx), by: l(h0.by, h1.by), bz: l(h0.bz, h1.bz), hava: h0.hava && h1.hava }, false);
  }
}

// Fırça halkasının ve önizlemenin yeri (çizim her karede sorar)
const fircaO = { var: false, x: 0, y: 0, z: 0, r: 1, dokum: false, dy: 0 };
function fircaYeri() {
  const o = fircaO;
  onizle = null;
  if (kontrol) {
    // Köylüyle oynarken: imlecin gösterdiği, uzanılabilen küpün çerçevesi
    const h = kontrol.hedef;
    if (h && (!h.uzak || elGozler[elSecili] === 'alan' || kontrol.tasi) && !kilitli && !gizli && !(ceviri && !kontrol.tik)) {      // alan aracı uzağı da seçer; taşınan eşya uzakta kırmızı görünür (1.3)
      const i = h.y * SY + h.z * SZ + h.x, hy = yonetHayalet(h);
      if (hy) onizle = hy;      // elde yönlü bir şey: konacağı yerde, konacağı yönde yarı saydam önizlemesi
      else if (h.esya) { const T = ESYA_T[h.esya.k]; onizle = { tip: 'blok', x: h.esya.x, y: h.esya.y, z: h.esya.z, en: ayak(T.en, h.esya.yon), yuk: T.yuzer ? 1 : 2, olur: true, on: null, ince: true, yuz: null }; }      // köy evinin süs kapısı, sandal
      else if (g[i] === KAPI) { const alt = kapiAlt(i) ? i : i - SY; onizle = { tip: 'blok', x: h.x, y: (alt / SY) | 0, z: h.z, en: [1, 1], yuk: kapiEsi(alt) >= 0 ? 2 : 1, olur: true, on: null, ince: true, yuz: null }; }      // kapı: iki yarısı birden
      else onizle = { tip: 'blok', x: h.x, y: h.y, z: h.z, en: [1, 1], yuk: 1, olur: true, on: null, ince: true, yuz: [h.bx - h.x, h.by - h.y, h.bz - h.z] };
    }
    o.var = false; return o;
  }
  if (!hedef || kilitli || gizli) { o.var = false; return o; }
  const tur = ARAC[arac].tur, kaz = tur === 'kaz';
  if (tur === 'blok' || tur === 'yapi' || tur === 'esya' || tur === 'el' || tur === 'sec') {
    // Halka yerine çerçeve: neyin nereye geleceğini gösterir
    o.var = false;
    let tip = tur, k = tur === 'esya' ? esyaSec : yapiSec;
    if (tur === 'el') { tip = eldeki ? eldeki.tip : 'sec'; if (eldeki) k = eldeki.k; }
    if (tip === 'blok') {
      // Çerçeve: sürerken çizimin tamamını, değilken konacak (ya da sökülecek) küpleri sarar. Malzeme seçerken dokunulan küpü gösterir.
      const sok = cizim ? cizim.sok : sokModu || shiftBasili;
      let k = null;
      if (cizim) k = cizimKutu(cizim);
      else if (damlalik) { if (!hedef.hava) k = [hedef.x, hedef.y, hedef.z, hedef.x, hedef.y, hedef.z]; }
      else if (!(sok && hedef.hava)) { const yer = cizimYeri(hedef, sok); k = cizimKutu({ sok, e: yer.e, yon: yer.yon, bas: yer.bas, son: yer.bas, kat: boyBlok, alan: false, t: BLOK[blokSec].t }); }
      if (k) onizle = { tip, x: k[0], y: k[1], z: k[2], en: [k[3] - k[0] + 1, k[5] - k[2] + 1], yuk: k[4] - k[1] + 1, olur: !sok || damlalik, on: !sok && !damlalik && BLOK[blokSec].yonlu ? donYon(parcaYon, 0, -1) : null };
    } else if (tip === 'esya') {
      const { p, yon } = esyaKonum(hedef, k), T = ESYA_T[k];
      onizle = { tip, k, x: p[0], y: p[1], z: p[2], yon, en: ayak(T.en, yon), yuk: T.duvar ? 1 : T.yuk, olur: nesneSigar(k, p[0], p[1], p[2], yon), on: donYon(yon, 0, -1) };
    } else if (tip === 'yapi') {
      const p = ustYer(hedef), T = YAPI_T[k], kose = yapiKose(k, p[0], p[2], parcaYon);
      onizle = { tip, k, x: kose[0], y: p[1], z: kose[1], yon: parcaYon, en: ayak(T.en, parcaYon), yuk: T.yuk - 1, olur: yapiSigar(k, p[0], p[1], p[2], parcaYon) === '', on: donYon(parcaYon, 0, -1) };
    } else if (tip === 'canli') {
      const p = ustYer(hedef), c = eldeki.c;
      c.x = p[0]; c.y = p[1]; c.z = p[2]; c.fx = p[0] + .5; c.fy = p[1] + .55 + Math.sin(performance.now() / 260) * .07; c.fz = p[2] + .5;
      onizle = { tip, c };
    } else if (tur === 'el') {
      // Tutulabilecek şeyin çevresine çerçeve
      const q = hedefEsya(hedef, imlecIcte ? { clientX: sonImlecX, clientY: sonImlecY } : null), r = q && !ESYA_T[q.k].gizli ? null : yapiBul(hedef.x, hedef.y, hedef.z);
      if (q && !ESYA_T[q.k].gizli) onizle = { tip: 'sec', x: q.x, y: q.y, z: q.z, en: ayak(ESYA_T[q.k].en, q.yon), yuk: Math.max(1, ESYA_T[q.k].yuk), olur: true };
      else if (r) onizle = { tip: 'sec', x: r.x, y: r.y + 1, z: r.z, en: ayak(YAPI_T[r.k].en, r.yon), yuk: YAPI_T[r.k].yuk - 1, olur: true };
    }
    return o;
  }
  o.var = true;
  o.r = (tur === 'tek' || arac === A_SIMSEK ? 0 : tur === 'bulut' ? 3.4 : tur === 'ekin' ? boy - 1 : boy) + .5;
  o.x = (kaz ? hedef.x : hedef.bx) + .5; o.z = (kaz ? hedef.z : hedef.bz) + .5;
  o.y = hedef.hava ? hedef.by + .5 : kaz ? hedef.y + 1 : hedef.by;
  o.dokum = tur === 'dok' || tur === 'bulut' || hedef.hava;
  o.dy = (tur === 'bulut' ? Math.min(37, tavan[hedef.bz * NX + hedef.bx] - 5) : dokumY(hedef)) + .5;
  return o;
}

function aracSec(n, tusla) {
  n = sinirla(n | 0, 0, ARAC.length - 1);
  if (eldeki && n !== arac) elGeriKoy();
  arac = n;
  aracEl.forEach((el, k) => el.setAttribute('aria-pressed', k === arac ? 'true' : 'false'));
  const tur = ARAC[arac].tur;
  if (cizim) cizimIptal();
  damlalik = false;
  imlec.sakin = tur === 'el' || tur === 'sec';
  boyAd.textContent = tur === 'blok' ? 'Kat' : 'Fırça'; boyEl.title = tur === 'blok' ? 'Kaç sıra üst üste örülsün (Shift + teker)' : 'Fırça boyu (Shift + teker)';
  boyEl.disabled = !(tur === 'dok' || tur === 'koy' || tur === 'kaz' || tur === 'blok' || tur === 'ekin');
  boyEl.value = tur === 'blok' ? boyBlok : boy; boyY.textContent = boyEl.value;
  aracYaz(); cekmeceCiz();
  if (aracGizli && tusla) bildir(ARAC[arac].ad);      // şerit gizliyken hangi aracın seçildiği görünsün
}
function boyAyarla(n) {
  if (ARAC[arac].tur === 'blok') boyBlok = sinirla(n | 0, 1, 6); else boy = sinirla(n | 0, 1, 6);
  boyEl.value = ARAC[arac].tur === 'blok' ? boyBlok : boy; boyY.textContent = boyEl.value;
}
function cevir(yon) { hedefAci = (hedefAci === null ? aci : hedefAci) + yon * Math.PI / 4; }
// Yakınlaşırken imlecin altındaki nokta yerinde kalır. Uzaklaşırken görüntü ortaya doğru toplanır: yakınlık 1'e inince fanus tam ortadadır,
// böylece yakınlaşıp uzaklaşınca yerinden kaymış ya da pencerenin kenarında kesilmiş kalmaz.
function yakinlas(f, nx, ny) {
  const eski = yakin, yeni = sinirla(yakin * f, .6, YAKIN_EN), o = yeni / eski;
  if (yeni > eski) { const ux = nx - kam.mx, uy = ny - kam.my; kayX = ux - (ux - kayX) * o; kayY = uy - (uy - kayY) * o; }
  else if (yeni <= 1) kayX = kayY = 0;
  else { const k = (yeni - 1) / (eski - 1); kayX *= k; kayY *= k; }
  yakin = yeni; kaySinirla();
}
const imlecYaz = h => { if (h) { imlec.x = h.x + .5; imlec.y = h.y + .5; imlec.z = h.z + .5; imlec.var = true; } else imlec.var = false; };

kanvas.addEventListener('pointerdown', e => {
  sonEtki = performance.now(); shiftBasili = e.shiftKey;
  if (kilitli || e.button > 2) return;
  panelKapat();
  try { kanvas.setPointerCapture(e.pointerId); } catch (_) {}
  parmak.add(e.pointerId);
  if (e.isPrimary) { sonX = e.clientX; sonY = e.clientY; }
  klavyeModu = false;
  if (cizim) cizimIptal();                      // çizim sürerken başka bir tuşa ya da ikinci parmağa basıldı: vazgeç
  sagTik = null;
  basili = ceviri = kaydir = pencereTasi = false;
  if (kontrol) {
    // Yönetirken sürüklemek bakışı çevirir; köylüyle, sürüklemeden bırakılan tık küp kırar (sol) ya da koyar (sağ)
    ceviri = true; kanvas.style.cursor = 'grabbing';
    const cantaydi = cantaAcik;
    if (cantaydi) cantaAc(false);      // çanta açıkken fanusa dokunmak onu kapatır; o tık küp kırmaz
    kontrol.tik = !cantaydi && parmak.size === 1 ? { x: e.clientX, y: e.clientY, z: performance.now(), tus: e.button, bakY: kontrol.bakY, bakE: kontrol.bakE } : null;      // orta tuş (1): bakılan küpü kopyalar
    return;
  }
  if (e.button === 1 || (e.button === 2 && e.shiftKey)) kaydir = true;
  else if (e.button === 2 || parmak.size > 1) {
    // Sağ tuş: sürüklenirse görüşü çevirir; Blok ve Eşya araçlarında sürüklemeden bırakılırsa dokunulanı söker.
    if (e.button === 2 && parmak.size === 1 && (ARAC[arac].tur === 'blok' || ARAC[arac].tur === 'esya')) sagTik = { x: e.clientX, y: e.clientY, z: performance.now(), aci, egim, hedefAci };
    ceviri = true; hedefAci = null;
  } else {
    const tur = ARAC[arac].tur, h = hedefBul(e);
    if (tur === 'sec') {
      const s = canliSec(e, true);
      const tekne = !s && h ? hedefEsya(h, e) : null;
      if (s) yonetBasla(s); else if (tekne && ESYA_T[tekne.k].yuzer) tekneyeBindir(tekne); else if (h) bildir('Yönetmek için bir canlıya dokun: köylü, koyun, tavuk, balık, kuş, kelebek ya da yengeç. Sandala dokunursan en yakın köylü biner.'); else { ceviri = true; hedefAci = null; }
      if (!ceviri) return;
    } else if (tur === 'el' && !eldeki && (h || canliSec(e, false))) { hedef = h; elAl(e); return; }
    else if (h && tur === 'blok') {
      if (e.altKey || damlalik) { hedef = h; malzemeSec(h); return; }
      hedef = sonHedef = h; uyandir();
      if (cizimBasla(h, e, sokModu || e.shiftKey)) basili = true; else return;
    }
    else if (h) { hedef = sonHedef = h; basili = true; firca(h, true); }
    else if (masaustu && tabanda(e)) { pencereTasi = true; api.tasi('basla'); }
    else { ceviri = true; hedefAci = null; }
  }
  if (!basili) { hedef = null; imlec.var = false; kanvas.style.cursor = pencereTasi || kaydir ? 'move' : 'grabbing'; }
});
kanvas.addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); });
kanvas.addEventListener('pointermove', e => {
  imlecIcte = true; sonEtki = performance.now(); shiftBasili = e.shiftKey; sonImlecX = e.clientX; sonImlecY = e.clientY;
  if (kilitli) return;
  if (pencereTasi) { api.tasi('sur'); return; }
  if (ceviri || kaydir) {
    if (!e.isPrimary) return;
    const dx = e.clientX - sonX, dy = e.clientY - sonY;
    sonX = e.clientX; sonY = e.clientY;
    if (kontrol) {
      yonetBak(dx, dy); kontrol.imlec = { clientX: e.clientX, clientY: e.clientY };
      if (kontrol.tik && Math.hypot(e.clientX - kontrol.tik.x, e.clientY - kontrol.tik.y) >= 5) kontrol.tik = null;      // sürükleniyor: bu artık bir tık değil, bakış çevirme
    }
    else if (kaydir) { kayX += dx / kanvas.clientWidth * 2; kayY -= dy / kanvas.clientHeight * 2; kaySinirla(); }
    else { aci += dx * .009; egim = sinirla(egim + dy * .006, .2, 1.25); }
    return;
  }
  if (kontrol) { kontrol.imlec = { clientX: e.clientX, clientY: e.clientY }; return; }
  const h = hedefBul(e);
  if (cizim) cizimSur(e);
  else if (basili && h) { if (sonHedef) cizgi3(sonHedef, h); else firca(h, false); sonHedef = h; }
  hedef = h; klavyeModu = false; imlecYaz(h);
  if (!basili) kanvas.style.cursor = h ? 'crosshair' : masaustu && tabanda(e) ? 'move' : 'grab';
});
const birak = e => {
  parmak.delete(e.pointerId);
  if (parmak.size) return;
  if (pencereTasi) api.tasi('bitir');
  if (cizim) { if (e.type === 'pointerup') cizimBitir(); else cizimIptal(); }
  if (kontrol && kontrol.tik) {
    const t = kontrol.tik;
    kontrol.tik = null;
    if (e.type === 'pointerup' && !t.tekrar && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 5 && performance.now() - t.z < 500) {      // tekrar: basılı tutarken iş zaten yapıldı
      kontrol.bakY = t.bakY; kontrol.bakE = t.bakE;      // tıklarken elin oynattığı kadar dönmesin
      if (t.tus === 1) yonetKopyala(e); else yonetTikla(e, t.tus);
    }
  }
  if (sagTik && e.type === 'pointerup' && !kontrol && !kilitli && Math.hypot(e.clientX - sagTik.x, e.clientY - sagTik.y) < 5 && performance.now() - sagTik.z < 450) {
    aci = sagTik.aci; egim = sagTik.egim; hedefAci = sagTik.hedefAci;      // tıklarken elin oynattığı kadar dönmesin
    sagTikSok(e);
  }
  sagTik = null;
  basili = ceviri = kaydir = pencereTasi = false; sonHedef = null; kanvas.style.cursor = kontrol && !koyluMu(kontrol) ? 'grab' : '';
};
kanvas.addEventListener('pointerup', birak);
kanvas.addEventListener('pointercancel', birak);
kanvas.addEventListener('lostpointercapture', birak);
kanvas.addEventListener('pointerleave', () => { imlecIcte = false; imlec.var = false; if (!basili && !klavyeModu) hedef = null; if (kontrol) { kontrol.imlec = null; kontrol.hedef = null; } });
kanvas.addEventListener('contextmenu', e => e.preventDefault());
kanvas.addEventListener('wheel', e => {
  e.preventDefault(); sonEtki = performance.now();
  if (kilitli) return;
  const yon = (e.deltaY || e.deltaX) < 0 ? 1 : -1;
  if (kontrol) { yonetTeker(yon); return; }
  if (e.shiftKey) { boyAyarla((ARAC[arac].tur === 'blok' ? boyBlok : boy) + yon); return; }
  const k = kanvas.getBoundingClientRect();
  yakinlas(yon > 0 ? 1.2 : 1 / 1.2, (e.clientX - k.left) / k.width * 2 - 1, 1 - (e.clientY - k.top) / k.height * 2);
}, { passive: false });
kanvas.addEventListener('blur', () => { klavyeBasili = false; if (kontrol) yonetTusBirakHepsi(); if (klavyeModu) { klavyeModu = false; hedef = null; imlec.var = false; } });

boyEl.addEventListener('input', () => boyAyarla(+boyEl.value));
document.getElementById('solaCevir').addEventListener('click', () => cevir(1));
document.getElementById('sagaCevir').addEventListener('click', () => cevir(-1));
document.getElementById('yakinBtn').addEventListener('click', () => yakinlas(1.25, kam.kx, kam.ky));
document.getElementById('uzakBtn').addEventListener('click', () => yakinlas(1 / 1.25, kam.kx, kam.ky));
document.getElementById('gorusSifir').addEventListener('click', gorusSifirla);

const TUS_ARAC = {};
ARAC.forEach((a, n) => { TUS_ARAC[a.tus.toLocaleLowerCase('tr')] = n; });
TUS_ARAC['ı'] = TUS_ARAC['i'];      // 1.1: İnek; Türkçe klavyede noktasız ı da
TUS_ARAC['w'] = TUS_ARAC['ş'];      // 1.5: Yıldırım; Türkçe olmayan klavyede W
function tusBas(e) {
  if (e.key === 'Escape') { e.preventDefault(); panik(); return; }
  if (e.key === 'Shift') shiftBasili = true;
  if (e.key === 'Alt' && !gizli && ARAC[arac].tur === 'blok') e.preventDefault();      // Alt + tık malzeme seçer; tarayıcının menüsüne gitmesin
  const yazida = e.target instanceof Element && !!e.target.closest('select, input[type="text"], [contenteditable]');
  if ((e.ctrlKey || e.metaKey) && !e.altKey && !gizli && !yazida) {
    const kz = e.key.toLocaleLowerCase('tr');
    if (kz === 'z' || kz === 'y') { e.preventDefault(); if (kz === 'y' || e.shiftKey) gecmisIleri(); else gecmisGeri(); return; }
  }
  if (gizli || kilitli || e.ctrlKey || e.metaKey || e.altKey) return;
  if (yazida) return;
  sonEtki = performance.now();
  const k = e.key, kk = k.toLocaleLowerCase('tr');
  if (k === 'Tab' && !e.shiftKey) {
    // Araç şeridini gizle, göster: imleç fanusun üstündeyken ya da odak fanustayken. Açık bir panelin içinde Tab yine alanlar arasında gezer.
    const hedefEl = e.target instanceof Element ? e.target : null, panelde = !!(hedefEl && hedefEl.closest('.panel'));
    if (!panelde && (aracGizli || imlecIcte || !hedefEl || hedefEl === kanvas || hedefEl === document.body || hedefEl.closest('.kumanda'))) {
      e.preventDefault();
      if (kontrol) { if (!e.repeat) yonetCubukDegis(); }      // yönetirken Tab alttaki yönetme çubuğunu gizler, gösterir
      else if (!e.repeat) { const icinde = !!(hedefEl && hedefEl.closest('.kumanda, .arac-ac')); aracGizliAyarla(!aracGizli); if (icinde) try { kanvas.focus({ preventScroll: true }); } catch (_) {} }
      return;
    }
  }
  if (kontrol) { if (yonetTus(e, kk, true)) e.preventDefault(); return; }
  if (kk === 'j') { if (!e.repeat) oyna(); return; }      // kendi karakterinle oyna
  if (kk in TUS_ARAC) { aracSec(TUS_ARAC[kk], true); return; }
  if (k === '+') { boyAyarla((ARAC[arac].tur === 'blok' ? boyBlok : boy) + 1); return; }
  if (k === '-') { boyAyarla((ARAC[arac].tur === 'blok' ? boyBlok : boy) - 1); return; }
  if (e.target instanceof Element && e.target.closest('input')) return;
  if (kk === 'q') { cevir(1); return; }
  if (kk === 'e') { cevir(-1); return; }
  if (kk === 'r') { parcaDon(); return; }
  if (kk === 'c') { catiAyarla(!catiGizli); return; }
  if (ARAC[arac].tur === 'blok' && !e.repeat) {
    if (kk === 'x') { sokAyarla(!sokModu); return; }
    if (kk === 'a') { alanAyarla(!alanModu); return; }
  }
  if (k === 'Delete' || k === 'Backspace') { if (eldeki) { e.preventDefault(); elSil(); } return; }
  if (k === 'Home') { gorusSifirla(); return; }
  if (k === 'PageUp') { e.preventDefault(); yakinlas(1.12, kam.kx, kam.ky); return; }
  if (k === 'PageDown') { e.preventDefault(); yakinlas(1 / 1.12, kam.kx, kam.ky); return; }
  if (e.target !== kanvas) return;
  const yatay = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0, dikey = k === 'ArrowUp' ? 1 : k === 'ArrowDown' ? -1 : 0;
  if (yatay || dikey) {
    e.preventDefault();
    // Ekrana göre yön: sağ = (cos, sin), ileri = (sin, −cos); baskın eksene yuvarla.
    const ca = Math.cos(aci), sa = Math.sin(aci), n = e.shiftKey ? 4 : 1;
    let mx, mz;
    if (yatay) { if (Math.abs(ca) >= Math.abs(sa)) { mx = Math.sign(ca) * yatay; mz = 0; } else { mx = 0; mz = Math.sign(sa) * yatay; } }
    else if (Math.abs(sa) >= Math.abs(ca)) { mx = Math.sign(sa) * dikey; mz = 0; } else { mx = 0; mz = -Math.sign(ca) * dikey; }
    const yx = sinirla(klX + mx * n, 1, NX - 2), yz = sinirla(klZ + mz * n, 1, NZ - 2);
    if (tavan[yz * NX + yx]) { klX = yx; klZ = yz; }
    klavyeModu = true; hedef = klavyeHedef(); imlecYaz(hedef);
    return;
  }
  if (k === ' ' || k === 'Enter') {
    e.preventDefault();
    if (e.repeat) return;
    klavyeModu = true; hedef = klavyeHedef();
    const tur = ARAC[arac].tur;
    if (tur === 'sec') { const s = canliYakin(hedef, true); if (s) yonetBasla(s); else bildir('Yakında yönetilecek bir canlı yok.'); return; }
    if (tur === 'el' && !eldeki) {
      const s = canliYakin(hedef, false);
      if (s && !nesneBul(hedef.x, hedef.y, hedef.z)) { yuruyenler.splice(yuruyenler.indexOf(s.c), 1); s.c.yol = null; s.c.hed = null; s.c.poz = null; s.c.durum = D_DUR; eldeki = { tip: 'canli', c: s.c, eski: [s.c.x, s.c.y, s.c.z] }; sesCal('al', .5); elYaz(); }
      else elAl(null);
      return;
    }
    klavyeBasili = true; firca(hedef, true);
  }
}
function tusBirak(e) {
  if (e.key === 'Shift') shiftBasili = false;
  if (kontrol) { yonetTus(e, e.key.toLocaleLowerCase('tr'), false); return; }
  if (e.key === ' ' || e.key === 'Enter') klavyeBasili = false;
}
document.addEventListener('keydown', tusBas);
document.addEventListener('keyup', tusBirak);
