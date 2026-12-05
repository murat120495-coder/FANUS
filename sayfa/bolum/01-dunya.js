/* ---------- Dünya: 64×64×48 ya da (1.6) 96×96×56 küp, yuvarlak fanusun içinde ----------
   1.6: Boy sayfa açılırken belirlenir, çünkü bütün diziler onunla kurulur: adreste #b64 / #b96 (dünyalar arasında boy değişince sayfa bununla
   yeniden açılır), yoksa son açılan dünyanın boyu (yerel depoda), o da yoksa yeni dünyanın boyu: 96 (sınamada 64). 1.5 ve öncesinin dünyaları 64'tür. */
const BOY_ANAHTAR = 'fanus3b.boy';
const BOY = (() => {
  const m = /b(64|96)(?![0-9])/.exec(location.hash || '');
  if (m) return +m[1];
  if (!TEST) try { const k = +localStorage.getItem(BOY_ANAHTAR); if (k === 64 || k === 96) return k; } catch (_) {}
  return TEST ? 64 : 96;
})();
const BUYUK = BOY === 96, YENI_BOY = 96;      // yeni dünyalar büyük kurulur
const NX = BOY, NZ = BOY, NY = BUYUK ? 56 : 48, SZ = NX, SY = NX * NZ, N = SY * NY;
const RAD = BUYUK ? 47 : 31, HC = BUYUK ? 22 : 21, RD = BUYUK ? 32 : 24, CX = NX / 2, CZ = NZ / 2;
const OLCEK = RAD / 31, ALAN = OLCEK * OLCEK;      // büyük adada ağaç, çiçek, balık sayıları ve sınırlar alanla çoğalır
const alanla = n => Math.round(n * ALAN);
// Konumdan sabit rastgelelik (0–1): aynı küp her seferinde aynı sayıyı verir. Süsler, yapı renkleri ve patikalar bununla seçilir.
const hs = (i, k) => { let h = Math.imul(i ^ Math.imul(k, 0x9E3779B1), 0x85EBCA6B); h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const HAVA = 0, DUVAR = 1, KUM = 2, SU = 3, TAS = 4, LAV = 5, BUHAR = 6, TOHUM = 7, BITKI = 8, FILIZ = 9, CICEK = 10, YOSUN = 11, ATES = 12, CAM = 13, BAZALT = 14, TOPRAK = 15, ODUN = 16, YAPRAK = 17, KUL = 18, KOR = 19;
// Yapı blokları, eşyaların kapladığı yer ve kar
const TAHTA = 20, TUGLA = 21, KESME = 22, SIVA = 23, KIREMIT = 24, SAMAN = 25, PENCERE = 26, ESYA = 27, KAR = 28;
// Ekin: sürülmüş toprağın üstünde büyür. Verisi: aşama (0 filiz … 3 olgun) | tür << 2 (0 buğday, 1 havuç, 2 balkabağı, 3 ayçiçeği) | 16: sulandı (bir sonraki aşamaya çabuk geçer)
// | 32: oyuncunun ektiği (köylüler biçmez, yanına tarla açmaz).
// Toprağın verisi: 0 çıplak, 1 çimenli, 2 yanık, 3 patika, 4–7 sürülmüş (4 + en son ekilen tür), 8–11 gevşek (dökülmüş; yere oturana dek düşer),
// 12–15 oyuncunun sürdüğü (12 + tür; köylüler buraya ekmez).
const EKIN = 29;
// Merdiven ve kilitli kapı (0.8). Verileri: alt iki bit yön (0: −z, 1: +z, 2: −x, 3: +x), 4–12 çeşit. Merdiven o yöne doğru iner; kapının ön yüzü o yöne bakar.
// İkisi de dolu küp sayılır ama yüzleri çizilmez, kutulardan kurulur. Kapıdan yalnızca oyuncunun kendi karakteri geçer.
// 1.5: cevher (mağaranın duvarlarında): kömür, demir, altın, kristal. Taş gibi dolu ve durgundur; kazmayla çıkarılır.
const KOMUR = 34, DEMIR_C = 35, ALTIN_C = 36, KRISTAL = 37;
const MERDIVEN = 30, KAPI = 31, YARIM = 32, BUZ = 33, SON_TUR = 37;      // 0.9: yarım küp (verisinin alt dört biti malzeme, YARIM_UST üst yarı); 1.1: buz (verisi kıyıya uzaklık 0–4)
const YARIM_UST = 16, PENCERE_ACIK = 16, PENCERE_YAN = 32;      // pencere: açık mı, kanatlar duvarın hangi yanına açılır
const KAPI_ACIK = 16, KAPI_YAN = 32;      // kapının verisinde: açık mı, kanadı ön yüzün tersine mi açılır (iki yarıda da aynı)
const EN_BALIK = alanla(18), EN_YENGEC = alanla(10), EN_KELEBEK = Math.round(12 * OLCEK), EN_AGAC = alanla(28), EN_BITKI = alanla(620), ILK_TOHUM = 7;
const EN_KOYLU = BUYUK ? 22 : 14, EN_KOYUN = BUYUK ? 12 : 8, EN_TAVUK = BUYUK ? 12 : 8, EN_KUS = BUYUK ? 12 : 8, EN_NESNE = BUYUK ? 400 : 220, EN_YAPI = BUYUK ? 40 : 24, EN_ERZAK = 99, EN_INEK = BUYUK ? 8 : 6, EN_AT = BUYUK ? 6 : 4, EN_SUT = 99;      // 1.1: inek, at, süt
const EN_URUN = 99, EN_AKCE = 9999;      // 1.2: ambardaki her ürün en çok doksan dokuz; akçe
const g = new Uint8Array(N), d = new Uint8Array(N), dam = new Uint8Array(N), ic = new Uint8Array(N);
const tavan = new Uint8Array(NX * NZ);
const satirBas = new Uint8Array(NY * NZ), satirSon = new Uint8Array(NY * NZ);
const YAN = [1, -1, SZ, -SZ], YON_X = [1, -1, 0, 0], YON_Z = [0, 0, 1, -1];
const YAN8 = [1, -1, SZ, -SZ, 1 + SZ, 1 - SZ, -1 + SZ, -1 - SZ];
const K6 = [SY, -SY, 1, -1, SZ, -SZ];
const K14 = [SY, -SY, 1, -1, SZ, -SZ, SY + 1, SY - 1, SY + SZ, SY - SZ, -SY + 1, -SY - 1, -SY + SZ, -SY - SZ];
const rnd = Math.random;
// Sıcak döngü için hızlı rastgele sayı (xorshift)
let rs_ = (Math.random() * 0x7fffffff) | 1;
const rs = () => { rs_ ^= rs_ << 13; rs_ ^= rs_ >>> 17; rs_ ^= rs_ << 5; return rs_ >>> 0; };

// Tür tabloları
const DURGUN = new Uint8Array(64), OPAK = new Uint8Array(64), BOSLUK = new Uint8Array(64), OT = new Uint8Array(64), DOLU = new Uint8Array(64);
for (const t of [HAVA, DUVAR, TAS, CAM, BAZALT, TAHTA, TUGLA, KESME, SIVA, KIREMIT, SAMAN, PENCERE, ESYA, MERDIVEN, KAPI, YARIM, KOMUR, DEMIR_C, ALTIN_C, KRISTAL]) DURGUN[t] = 1;   // adımda işlenmez
for (const t of [KUM, TAS, LAV, BAZALT, TOPRAK, ODUN, YAPRAK, KUL, KOR, TAHTA, TUGLA, KESME, SIVA, KIREMIT, SAMAN, KOMUR, DEMIR_C, ALTIN_C, KRISTAL]) OPAK[t] = 1;   // yüzleri çizilir, gölge düşürür
for (const t of [HAVA, BUHAR, ATES]) BOSLUK[t] = 1;                                           // içine tane düşebilir
for (const t of [TOHUM, BITKI, FILIZ, CICEK, EKIN, KAR]) OT[t] = 1;                           // ince şeyler: bitkiler ve kar örtüsü (içinden yürünür, üstüne küp ya da eşya konunca yerini bırakır)
for (const t of [DUVAR, KUM, TAS, CAM, BAZALT, TOPRAK, ODUN, YAPRAK, KUL, KOR, LAV, TAHTA, TUGLA, KESME, SIVA, KIREMIT, SAMAN, PENCERE, ESYA, MERDIVEN, KAPI, YARIM, BUZ, KOMUR, DEMIR_C, ALTIN_C, KRISTAL]) DOLU[t] = 1;  // canlılar içinden geçemez

let tik = 0, st = 0, deg = 0, sakin = 0, kirli = true, yDin = NY - 2;
let yerlesiyor = false;              // yeni ada kurulurken: toprak yamaçları bir kez oturur (sonra toprak yerinden oynamaz)
let saySu = 0, sayBitki = 0, sayCicek = 0, sayLav = 0, sayAtes = 0;
let nem = 0;                         // havadaki su (küp sayısı): buharlaşan su burada birikir, bulut olup yağar
// 1.4: Son fizik adımında yanan küplerden bir örnek (yanan odun önce, sonra alev): köylüler yangını buradan bilir
let yanginA = new Int32Array(192), yanginB = new Int32Array(192), nYangin = 0;
// Suyun verisi: alt iki bit akış yönü; 4: ince su (yağmur ya da eriyen kar). İnce su yerde ince bir tabaka olarak durur, toprak onu emer.
// Karın verisi: kalınlık (0–3). Kar da ince bir örtüdür; üst üste yığılmaz.
let sizan = 0;                       // toprağın emdiği, denize karışan yağmur ve eriyen kar. Bir sonraki buharlaşma önce bundan düşülür: yağmur denizi ne kabartır ne eksiltir.
let baliklar = [], yengecler = [], kelebekler = [], agaclar = [], bulutlar = [], bocekler = [];
let yuruyenler = [], kuslar = [], nesneler = [], yapilar = [], yapiNo = 1, yuruyenNo = 1;
// Tarla: her fizik adımında yeniden doldurulur. ekinL: ekin küpleri; bosTarlaL: üstü boş sürülmüş toprak küpleri. erzak: biçilen ürün (köyün ambarı).
const ekinL = new Int32Array(640), bosTarlaL = new Int32Array(320);
let nEkin = 0, nOlgun = 0, nBosTarla = 0, erzak = 0;
// 1.0: ürünler. yunAmbar: kırkılan yün (kışın köylülere atkı olur). yumurtalar: yerdeki yumurtalar { i: küp, ox, oz: küp içindeki yeri, yas: saniye }
const EN_YUN = 99, EN_YUMURTA = 8, YUMURTA_CIK = 180;
let yunAmbar = 0, yumurtalar = [], sutAmbar = 0;
// 1.2: ambarda yumurta, ekmek, sütlaç, pasta, bal; pazarda kazanılan akçe; pazardan alınmış eşyalar (çantada görünür)
let yumurtaAmbar = 0, ekmekAmbar = 0, sutlacAmbar = 0, pastaAmbar = 0, balAmbar = 0, akce = 0, pazarAlinan = new Set();
// 1.5: madenden çıkan cevher (kömür, demir, altın, kristal)
let komurAmbar = 0, demirAmbar = 0, altinAmbar = 0, kristalAmbar = 0;
/* 1.0: Mevsimler. Her biri iki gün (yirmi dakika): 0 ilkbahar, 1 yaz, 2 sonbahar, 3 kış. mevsimGun: döngünün başından beri geçen gün (0–8).
   Mevsim sınırında dört dakika boyunca iki mevsim yumuşakça karışır (mevsimW: çizimde ve büyümede ağırlıklar, toplamı 1). */
const MEVSIM_GUN = 2, MEVSIM_AD = ['İlkbahar', 'Yaz', 'Sonbahar', 'Kış'];
let mevsimGun = .375, mevsimAkar = true, mevsim = 0;
const mevsimW = new Float32Array([1, 0, 0, 0]);
// Mevsimin etkisi: ekinin ve ağacın büyümesi, karın erimesi, tavuğun yumurtlaması (kışın ekin durur, kar erimez)
const MEVSIM_EKIN = [1.2, 1.5, .8, .15], MEVSIM_AGAC = [1.3, 1, .7, .25], MEVSIM_ERIME = [1, 3, 1, .01], MEVSIM_YUMURTA = [1.2, 1, .8, .35];
let mevsimEkin = 1.2, mevsimAgac = 1.3, mevsimErime = 1;
const mevsimKarisim = T => T[0] * mevsimW[0] + T[1] * mevsimW[1] + T[2] * mevsimW[2] + T[3] * mevsimW[3];
function mevsimHesap() {
  const x = ((mevsimGun / MEVSIM_GUN) % 4 + 4) % 4, s = Math.min(3, Math.floor(x)), f = x - s, h = .1, yum = t => t * t * (3 - 2 * t);
  mevsimW.fill(0);
  if (f > 1 - h) { const t = yum((f - 1 + h) / (2 * h)); mevsimW[s] = 1 - t; mevsimW[(s + 1) % 4] = t; }
  else if (f < h) { const t = yum((f + h) / (2 * h)); mevsimW[s] = t; mevsimW[(s + 3) % 4] = 1 - t; }
  else mevsimW[s] = 1;
  mevsimEkin = mevsimKarisim(MEVSIM_EKIN); mevsimAgac = mevsimKarisim(MEVSIM_AGAC); mevsimErime = mevsimKarisim(MEVSIM_ERIME);
  return s;
}

// Keşifler için olay bitleri: benzetim bir şey ilk kez olduğunda işaretler, arayüz ara sıra bakar.
const K_CIM = 0, K_CICEK = 1, K_YOSUN = 2, K_AGAC = 3, K_CAM = 4, K_BAZALT = 5, K_BUHAR = 6, K_YAGMUR = 7, K_YANGIN = 8, K_KUL = 9, K_DERE = 10, K_YAVRU = 11, K_KELEBEK = 12, K_BOCEK = 13, K_SAFAK = 14, K_KISKAC = 15, K_URKEK = 16,
  K_SELAM = 17, K_EV = 18, K_UYKU = 19, K_OLTA = 20, K_KAR = 21, K_GOKKUSAGI = 22, K_YONET = 23, K_FENER = 24, K_OTLA = 25, K_HAVAI = 26, K_ESYA = 27,
  K_EKIN = 28, K_HASAT = 29, K_BEBEK = 30, K_BUYUDU = 31,
  K_KOPEK = 32, K_YUMURTA = 33, K_KIRKIM = 34, K_MEVSIM = 35,      // 1.0: otuz ikiden sonrakiler ikinci olay sözcüğünde
  K_BUZ = 36, K_KARDANADAM = 37, K_KARTOPU = 38, K_SUT = 39, K_AT = 40, K_KEDI = 41, K_AHIR = 42,      // 1.1
  K_EKMEK = 43, K_SUTLAC = 44, K_PASTA = 45, K_SOLEN = 46, K_PAZAR = 47, K_GRAMOFON = 48, K_BAL = 49,      // 1.2
  K_COKME = 50, K_SONDUR = 51,      // 1.4: çöken çatı, köylülerin söndürdüğü yangın
  K_FIRTINA = 52, K_YILDIRIM = 53, K_PARATONER = 54, K_FULGURIT = 55, K_PLAJ = 56, K_KUMKALE = 57, K_MAGARA = 58, K_MADEN = 59, K_ORDEK = 60, K_TAVSAN = 61, K_KURBAGA = 62,      // 1.5
  K_MARTI = 63, K_KAPLUMBAGA = 64, K_SINCAP = 65, K_PALAMUT = 66, K_MEKTUP = 67, K_BEKCI = 68, K_BALON = 69;      // 1.6: altmış dörtten sonrakiler üçüncü olay sözcüğünde
let olaylar = 0, olaylar2 = 0, olaylar3 = 0;
const olay = k => { if (k < 32) olaylar |= 1 << k; else if (k < 64) olaylar2 |= 1 << (k - 32); else olaylar3 |= 1 << (k - 64); };

for (let y = 0; y < NY; y++) for (let z = 0; z < NZ; z++) {
  let ilk = 0, son = 0;
  for (let x = 0; x < NX; x++) {
    const dx = x + .5 - CX, dz = z + .5 - CZ, r2 = (dx * dx + dz * dz) / (RAD * RAD);
    let v = y >= 1 && y < NY - 1 && r2 <= 1;
    if (v && y - 1 >= HC) { const dy = (y - 1 - HC + .5) / RD; v = r2 + dy * dy <= 1; }
    if (v) { ic[y * SY + z * SZ + x] = 1; tavan[z * NX + x] = y; if (!son) ilk = x; son = x + 1; }
  }
  satirBas[y * NZ + z] = ilk; satirSon[y * NZ + z] = son;
}

function uyandir() { sakin = 0; yDin = NY - 2; }

let benEv = null;      // oyuncunun evi: en son yattığı yatağın yanı [x, y, z] (H ile oraya döner; kayıtta 'bev')
function bosalt() {
  for (let i = 0; i < N; i++) { g[i] = ic[i] ? HAVA : DUVAR; d[i] = 0; }
  benEv = null;
  baliklar = []; yengecler = []; kelebekler = []; agaclar = []; bulutlar = []; bocekler = [];
  yuruyenler = []; kuslar = []; nesneler = []; yapilar = []; yapiNo = 1; yuruyenNo = 1;
  nEkin = nOlgun = nBosTarla = 0; erzak = 0; sizan = 0;
  yunAmbar = 0; yumurtalar = []; sutAmbar = 0; yumurtaAmbar = ekmekAmbar = sutlacAmbar = pastaAmbar = balAmbar = akce = 0; pazarAlinan = new Set(); tokluk = ekmekYarim = 0; mevsimGun = .375; mevsimAkar = true; mevsim = mevsimHesap();
  kapiDurumu = new Map(); ozelHucre = new Set();      // kapıların ve kapalı evlerin durumu yeni dünyada baştan bulunur
  dusenler = []; dusenSet.clear(); cokmeKuyruk = []; nYangin = 0; islak.clear(); moloz.clear(); koyMeydan = meydanKorun = dolguHarita = null;      // 1.4: düşen küpler, bakılacak yerler, yangın, ıslak küpler, enkaz
  ordekler = []; kurbagalar = []; komurAmbar = demirAmbar = altinAmbar = kristalAmbar = 0;      // 1.5
  kaplumbagalar = []; yuvalar = []; yavrular = []; martilar = []; kumsalL = []; sincaplar = []; palamutlar = []; gomuler = []; mektuplar = []; devriyeL = null; alarmBitis = 0;      // 1.6
  nem = 0; kirli = true; uyandir();
}

function tasi(i, j) {
  const tg = g[j], td = d[j];
  g[j] = g[i]; d[j] = d[i]; g[i] = tg; d[i] = td;
  dam[i] = dam[j] = st; deg++;
}

function cicekKoy(i, renk) {
  g[i] = CICEK; d[i] = 5;
  for (let q = 0; q < 4; q++) { const n = i + YAN[q]; if (g[n] === HAVA) { g[n] = CICEK; d[n] = renk; } }
  deg++; olay(K_CICEK);
}

// Karada biten bitkinin sapı mı (sap, büyüyen filiz ya da çiçeğin ortası)? Yan yaprak (veri 2) ve taç yaprakları sap değildir.
const karaSapi = j => { const t = g[j]; return t === BITKI ? d[j] !== 2 : t === FILIZ ? d[j] < 128 : t === CICEK && d[j] === 5; };
// Bitkinin bu parçası tutunuyor mu? Sap, filiz ve çiçeğin ortası: altında zemin ya da (dümdüz ya da çapraz) bir alt sap; yan yaprak: yanında sap;
// taç yaprağı: yanında çiçeğin ortası. Tutunmayan parça birkaç adımda yok olur: kopan bitkinin üstü havada kalmaz.
// (Yosun buna bakmaz: balığın ortasından yediği yosunun üstü 0.7'deki gibi suda durur; kürek ve kazma ise yosunu bütün olarak kaldırır.)
function bitkiTutunur(i) {
  const t = g[i], v = d[i];
  if (t === BITKI && v === 2) { for (let q = 0; q < 4; q++) if (karaSapi(i + YAN[q])) return true; return false; }
  if (t === CICEK && v !== 5) { for (let q = 0; q < 4; q++) { const n = i + YAN[q]; if (g[n] === CICEK && d[n] === 5) return true; } return false; }
  const a = i - SY, ta = g[a];
  if (DOLU[ta]) return true;
  if (ta === BITKI && d[a] !== 2) return true;
  for (let q = 0; q < 4; q++) { const n = a + YAN[q]; if (g[n] === BITKI && d[n] !== 2) return true; }
  return false;
}
// Bir bitkinin bütün küpleri: i0 herhangi bir parçasıdır (sap, yan yaprak, çiçeğin ortası ya da taç yaprağı; yosunda bütün sütun).
// Kazma, kürek ve ekim bununla çalışır: bir yerinden kırılan çiçek sapıyla, yaprağıyla bütün olarak kalkar.
function bitkiTopla(i0) {
  const out = [], t0 = g[i0];
  if (t0 === YOSUN || (t0 === FILIZ && d[i0] > 127)) {
    const su = j => g[j] === YOSUN || (g[j] === FILIZ && d[j] > 127);
    let j = i0;
    while (su(j - SY)) j -= SY;
    for (; su(j) && out.length < 48; j += SY) out.push(j);
    return out;
  }
  if (t0 !== BITKI && t0 !== FILIZ && t0 !== CICEK) return out;
  let bas = i0;
  if (!karaSapi(i0)) {
    // Yan yaprak ya da taç yaprağı: bağlı olduğu sapa geçilir
    out.push(i0); bas = -1;
    for (let q = 0; q < 4; q++) { const n = i0 + YAN[q]; if (t0 === CICEK ? (g[n] === CICEK && d[n] === 5) : karaSapi(n)) { bas = n; break; } }
    if (bas < 0) return out;
  }
  // Sapın köküne in (düz ya da çapraz), sonra kökten uca çık; her sap küpünün yan yaprakları ve çiçeğin taç yaprakları da toplanır.
  let j = bas;
  for (let n = 0; n < 48; n++) {
    const a = j - SY;
    if (g[a] === BITKI && d[a] !== 2) { j = a; continue; }
    if (DOLU[g[a]]) break;
    let alt = -1;
    for (let q = 0; q < 4; q++) { const m = a + YAN[q]; if (g[m] === BITKI && d[m] !== 2) { alt = m; break; } }
    if (alt < 0) break;
    j = alt;
  }
  const ekle = m => { if (out.indexOf(m) < 0) out.push(m); };
  const yanlar = s => { const cicek = g[s] === CICEK; for (let q = 0; q < 4; q++) { const m = s + YAN[q], tm = g[m]; if ((tm === BITKI && d[m] === 2) || (cicek && tm === CICEK && d[m] !== 5)) ekle(m); } };
  for (let n = 0; n < 48 && j >= 0; n++) {
    ekle(j); yanlar(j);
    if (g[j] !== BITKI) break;      // filiz ve çiçek uçtur
    const u = j + SY;
    if (karaSapi(u)) { j = u; continue; }
    j = -1;
    for (let q = 0; q < 4; q++) { const m = u + YAN[q]; if (karaSapi(m)) { j = m; break; } }
  }
  ekle(bas); yanlar(bas);
  return out;
}

// 1.4: köylünün kovasıyla ıslanan küpler bir süre tutuşmaz (küp → ıslaklığın bittiği fizik adımı)
const islak = new Map();
function tutustur(n) {
  if (islak.size && islak.get(n) > tik) return;
  const t = g[n];
  if (t === ODUN || t === TAHTA) { g[n] = KOR; d[n] = 70 + (rs() & 63); }
  else { g[n] = ATES; d[n] = 12 + (rs() & 15) + (t === YAPRAK ? 6 : 0); if (t === SAMAN) cokmeBak(n); }      // 1.4: yanan saman çatı da dayanaktı
  dam[n] = st; deg++;
}

/* ---------- 1.4: Çökme ----------
   Yangında bir küp (tahta, odun, saman) yanıp gidince çevresindeki yapı küplerinin yere bağı kalmış mı bakılır. Yapı küpleri (kiremit, sıva, tuğla,
   taş, cam, pencere, kapı, merdiven, odun…) birbirine değerek yere (toprak, taş, kum, bazalt, buz, fanusun dibi) ulaşmıyorsa kısa bir çatırtıdan
   sonra hepsi düşer: her küp dimdik iner, bir şeye değince durur. Düşen cam ve pencere kırılır; iki küpten yüksekten düşen kiremidin yarısı parçalanır.
   Yalnızca yangın (ve lav) çökertir: oyuncunun kazdığı, söktüğü küpler eskisi gibi havada bırakır (yapı kurarken çatı başına düşmesin). */
const YAPISAL = new Uint8Array(64), DAYANAK = new Uint8Array(64);
for (const t of [TAHTA, TUGLA, KESME, SIVA, KIREMIT, SAMAN, PENCERE, CAM, KAPI, MERDIVEN, YARIM, ODUN, KOR]) YAPISAL[t] = 1;
for (const t of [DUVAR, TOPRAK, TAS, KUM, BAZALT, BUZ]) DAYANAK[t] = 1;
const COKME_EN = 4000, cokmeQ = new Int32Array(COKME_EN + 8), dusenSet = new Set();
// Yere inmiş enkaz: artık yapı değildir, yalnızca altındakine dayanır (yanındakine tutunmaz). Altı boşalınca yine düşer.
const moloz = new Map();      // küp → türü (yerine oyuncu başka bir şey koyduysa enkaz sayılmaz)
let cokmeKuyruk = [], dusenler = [], cokmeIz = null, cokmeNesil = 0, cokmeSay = 0;
// Bu küp az önce gitti: çevresine bakılacak (üstünde enkaz varsa o hemen düşer)
function cokmeBak(i) { if (cokmeKuyruk.length < 600) cokmeKuyruk.push(i); const u = i + SY; if (moloz.has(u)) { const t = moloz.get(u); moloz.delete(u); if (g[u] === t) dusenEkle(u, 0); } }
function dusenEkle(i, bekle) { if (dusenSet.has(i)) return; dusenSet.add(i); dusenler.push({ i, bekle, yol: 0 }); }
// s'den başlayan yapı parçası yere bağlı mı? Değilse bütün parça (kısa bir beklemeyle) düşmeye başlar. Çok büyük parça bağlı sayılır.
function bagBak(s) {
  let bas = 0, son = 0;
  cokmeQ[son++] = s; cokmeIz[s] = cokmeNesil;
  while (bas < son) {
    const i = cokmeQ[bas++];
    for (let q = 0; q < 6; q++) {
      const j = i + K6[q], t = g[j];
      if (DAYANAK[t] || !ic[j]) return true;
      if (YAPISAL[t] && cokmeIz[j] !== cokmeNesil && !dusenSet.has(j) && !moloz.has(j)) { if (son >= COKME_EN) return true; cokmeIz[j] = cokmeNesil; cokmeQ[son++] = j; }
    }
  }
  const bekle = 9 + (rs() & 7);
  for (let k = 0; k < son; k++) dusenEkle(cokmeQ[k], bekle);
  cokmeSay++;
  return false;
}
// 1.4'ten önceki dünyada eski bir yangından havada kalmış yapı parçası (altında kül, kömür ya da yanık toprak olan) açılışta çöker.
// Yere bağlı yapılara ve altında yangın izi olmayan havadaki yapılara dokunulmaz. Çöken parça sayısı.
function eskiYanginCokme() {
  if (!cokmeIz) cokmeIz = new Uint32Array(N);
  cokmeNesil = (cokmeNesil + 1) >>> 0 || 1;
  let n = 0;
  for (let i = SY * 2; i < N - SY; i++) {
    if (!YAPISAL[g[i]] || cokmeIz[i] === cokmeNesil || dusenSet.has(i) || DOLU[g[i - SY]]) continue;
    let iz = false;
    for (let j = i - SY, k = 0; k < 7 && j > SY; j -= SY, k++) { const t = g[j]; if (t === KUL || (t === ODUN && d[j] === 4) || (t === TOPRAK && d[j] === 2)) { iz = true; break; } if (DOLU[t]) break; }
    if (iz && !bagBak(i)) n++;
  }
  return n;
}
// Fizik adımının sonunda: önce düşenler bir küp iner (alttakiler önce), sonra bakılacak yerlere bakılır (adım başına birkaçı).
function cokmeAdim() {
  if (dusenler.length) dusenAdim();
  // Enkazın altı başka bir yoldan boşaldıysa (altındaki yandı, eşya kalktı, kazıldı) o da düşer
  if (moloz.size && (tik & 31) === 0) for (const [i, t] of moloz) { if (g[i] !== t) { moloz.delete(i); continue; } const a = g[i - SY]; if (BOSLUK[a] || OT[a] || a === SU || a === KUL) { moloz.delete(i); dusenEkle(i, 0); } }
  if (!cokmeKuyruk.length) return;
  if (!cokmeIz) cokmeIz = new Uint32Array(N);
  cokmeNesil = (cokmeNesil + 1) >>> 0 || 1;
  const once = dusenler.length;
  for (let n = 0; n < 6 && cokmeKuyruk.length; n++) {
    const i = cokmeKuyruk.shift();
    for (let q = 0; q < 6; q++) { const j = i + K6[q]; if (j > 0 && j < N && YAPISAL[g[j]] && cokmeIz[j] !== cokmeNesil && !dusenSet.has(j)) bagBak(j); }
  }
  if (dusenler.length > once) { olay(K_COKME); sesCal('catirti', .5); }
}
function dusenAdim() {
  dusenler.sort((a, b) => a.i - b.i);      // alttakiler önce iner: üstteki aynı adımda ardından gelir
  let inen = 0;
  for (const e of dusenler) {
    const i = e.i, t = g[i];
    if (!YAPISAL[t]) { e.bitti = 1; dusenSet.delete(i); continue; }      // yandı, kazıldı
    if (e.bekle > 0) {
      // Çatırdıyor: arada bir toz
      if (--e.bekle && (rs() & 31) === 0) tozEkle(T_DUMAN, i % NX + .5, ((i / SY) | 0) + .1, ((i / NX) | 0) % NZ + .5, (rnd() - .5) * .01, -.01, (rnd() - .5) * .01, 40, .16);
      continue;
    }
    const a = i - SY, ta = g[a];
    if (ta === LAV) { g[i] = BUHAR; d[i] = 30; e.bitti = 1; dusenSet.delete(i); deg++; continue; }      // lava düşen erir
    if (ta === KUL && a > SY) { g[a] = HAVA; d[a] = 0; deg++; }      // kül yığınını ezer (külün üstünde kalırsa kül kayınca havada kalırdı)
    if (a > SY && (BOSLUK[ta] || OT[ta] || ta === SU) && !dusenSet.has(a)) {
      if (OT[ta]) { g[a] = HAVA; d[a] = 0; }
      tasi(i, a); dusenSet.delete(i); dusenSet.add(a); e.i = a; e.yol++;
      const u = i + SY; if (moloz.has(u)) { const tu = moloz.get(u); moloz.delete(u); if (g[u] === tu) dusenEkle(u, 0); }      // üstündeki enkaz da iner
      continue;
    }
    if (dusenSet.has(a)) continue;      // altındaki de düşüyor: onu bekler
    // Yere değdi
    e.bitti = 1; dusenSet.delete(i);
    if (!e.yol) { moloz.set(i, t); continue; }      // hiç inmeden durdu (altı yapı değil): o da artık enkaz
    inen++;
    const x = i % NX + .5, y = (i / SY) | 0, z = ((i / NX) | 0) % NZ + .5;
    if (t === PENCERE || t === CAM || (t === KIREMIT && e.yol >= 2 && (rs() & 1))) {
      g[i] = HAVA; d[i] = 0; deg++; cokmeBak(i);
      for (let k = 0; k < 4; k++) tozEkle(t === KIREMIT ? T_DUMAN : T_PARILTI, x + (rnd() - .5) * .8, y + .2 + rnd() * .5, z + (rnd() - .5) * .8, (rnd() - .5) * .03, .02 + rnd() * .02, (rnd() - .5) * .03, 30 + rnd() * 20, t === KIREMIT ? .14 : .07);
    } else {
      moloz.set(i, t);
      if (moloz.size > 3000) moloz.delete(moloz.keys().next().value);
      if ((rs() & 3) === 0) tozEkle(T_DUMAN, x, y + .1, z, (rnd() - .5) * .02, .015, (rnd() - .5) * .02, 50, .22);
    }
  }
  if (inen) sesCal('patla', Math.min(.55, .2 + inen * .02));
  dusenler = dusenler.filter(e => !e.bitti);
  if (!dusenler.length) dusenSet.clear();
}

// Tohum: toprakta her yerde, kumda suya yakınsa filizlenir; su altındaysa yosun olur; hiçbiri olmazsa zamanla çürür.
function filizlen(i) {
  if (rnd() < .002) { g[i] = HAVA; d[i] = 0; deg++; return; }
  if (sayBitki > EN_BITKI * 1.5) return;                      // fanus yeterince yeşil: tohum bekler, zamanla çürür
  const zemin = g[i - SY];
  if (zemin !== KUM && zemin !== TOPRAK) return;
  const ust = g[i + SY];
  if (ust === SU) { g[i] = FILIZ; d[i] = 128 | (2 + (rnd() * 6 | 0)); deg++; return; }
  if (ust !== HAVA) return;
  if (zemin === TOPRAK) { if (d[i - SY] >= 3) return; g[i] = FILIZ; d[i] = 2 + (rnd() * 6 | 0); deg++; return; }      // patikada ve tarlada yabani ot bitmez
  const x = i % NX, z = ((i / NX) | 0) % NZ, y = (i / SY) | 0;
  const y1 = Math.min(NY - 2, y + 1), z0 = Math.max(1, z - 6), z1 = Math.min(NZ - 2, z + 6), x0 = Math.max(1, x - 6), x1 = Math.min(NX - 2, x + 6);
  for (let yy = Math.max(1, y - 5); yy <= y1; yy++)
    for (let zz = z0; zz <= z1; zz++)
      for (let xx = x0; xx <= x1; xx++)
        if (g[yy * SY + zz * SZ + xx] === SU) { g[i] = FILIZ; d[i] = 2 + (rnd() * 6 | 0); deg++; return; }
}

// Yaprak, yakınında odun kalmadıysa dökülür.
function yaprakTutunur(i) {
  const x = i % NX, z = ((i / NX) | 0) % NZ, y = (i / SY) | 0;
  const y0 = Math.max(1, y - 5), y1 = Math.min(NY - 2, y + 2), z0 = Math.max(1, z - 4), z1 = Math.min(NZ - 2, z + 4), x0 = Math.max(1, x - 4), x1 = Math.min(NX - 2, x + 4);
  for (let yy = y0; yy <= y1; yy++)
    for (let zz = z0; zz <= z1; zz++) {
      const s = yy * SY + zz * SZ;
      for (let xx = x0; xx <= x1; xx++) { const t = g[s + xx]; if (t === ODUN || t === KOR) return true; }
    }
  return false;
}

// 1.1: Yüzeydeki su donar mı? Kıyıdan (karadan) ya da buzdan başlar, kıyıdan beş küp içeri kadar uzanır; dar göl bütünüyle donar.
// Buzun verisi kıyıya uzaklığıdır (0–4). Balık o küpteyse bir aşağı iner; altı su değilse o küp donmaz.
function suDonar(i) {
  let u = 9;
  for (let q = 0; q < 4; q++) { const n = i + YAN[q], tn = g[n]; if (tn === BUZ) u = Math.min(u, d[n] + 1); else if (DOLU[tn] && tn !== ESYA) u = 0; }
  if (u > 4) return false;
  const x = i % NX, y = (i / SY) | 0, z = ((i / NX) | 0) % NZ, alti = yuzulur(g[i - SY]);
  const orda = baliklar.filter(b => (b.x | 0) === x && (b.y | 0) === y && (b.z | 0) === z);
  if (orda.length && !alti) return false;      // altı su değilse balığın olduğu küp donmaz: sığ gölde balık buzdaki bir delikte kalır
  g[i] = BUZ; d[i] = u; deg++;
  for (const b of orda) b.y -= 1;
  olay(K_BUZ);
  return true;
}
// Bir fizik adımı. olcek: dünya sakinken adımlar seyrelir, yavaş süreçlerin olasılığı aynı oranda artar.
function adim(olcek) {
  tik++; st = tik & 255; deg = 0;
  let nSu = 0, nBitki = 0, nCicek = 0, nLav = 0, nAtes = 0, yUst = 1, qE = 0, qO = 0, qB = 0, qY = 0;
  const yb = yanginB;
  const xa = tik & 1, za = tik & 2, ySon = Math.min(NY - 2, yDin + 2);
  for (let y = 1; y <= ySon; y++) {
    for (let zz = 1; zz < NZ - 1; zz++) {
      const zr = za ? zz : NZ - 1 - zz, x0 = satirBas[y * NZ + zr], x1 = satirSon[y * NZ + zr];
      if (x1 === 0) continue;
      const zy = (y * NZ + zr) * NX;
      for (let xx = x0; xx < x1; xx++) {
        const i = zy + (xa ? xx : x0 + x1 - 1 - xx), t = g[i];
        if (DURGUN[t]) continue;
        yUst = y;
        if (t === BITKI) { nBitki++; if ((rs() & 7) === 0 && !bitkiTutunur(i)) { g[i] = HAVA; d[i] = 0; deg++; } continue; }
        if (dam[i] === st) continue;
        switch (t) {
          case KUM: case TOHUM: case KUL: {
            const a = i - SY, ta = g[a];
            if (BOSLUK[ta]) { tasi(i, a); break; }
            if (ta === SU) { if (rs() & 1) tasi(i, a); else deg++; break; }
            if (OT[ta] && t !== TOHUM) { g[a] = HAVA; d[a] = 0; deg++; break; }      // üstüne yığılan tane otu ezer
            let kaydi = false;
            for (let n = 0; n < 2 && !kaydi; n++) {
              const o = YAN8[rs() & 7], ty = g[i + o];
              if (ty !== HAVA && ty !== SU && ty !== BUHAR) continue;
              const tb = g[a + o];
              if (tb === HAVA || tb === BUHAR || (tb === SU && (rs() & 3) < 2)) { tasi(i, a + o); kaydi = true; }
            }
            if (kaydi) break;
            if (t === TOHUM) { if (rnd() < .024 * olcek) filizlen(i); }
            else if (t === KUL && (rs() & 1023) < 3 * olcek) {
              // Kül suda dağılır; toprağın ya da kumun üstünde zamanla toprağa karışır.
              const u = g[i + SY];
              if (u === SU) { g[i] = SU; d[i] = 0; deg++; }
              else if (u === HAVA && (ta === TOPRAK || ta === KUM || ta === KUL || ta === TAS || ta === BAZALT)) { g[i] = TOPRAK; d[i] = 0; deg++; olay(K_KUL); }
            }
            break;
          }
          case TOPRAK: {
            // Toprak koyulduğu yerde durur: düşmez, kenardan kaymaz, su onu sürüklemez. Açıkta kalınca çimlenir. İki ayrıcalık var:
            // dökülen toprak (veri 8–11: gevşek) yere varana dek düşer, dik yamaçtan yuvarlanır, durunca yerleşir ve bir daha oynamaz;
            // yeni ada kurulurken de (yerlesiyor) yamaçlar eskisi gibi bir kez oturur.
            const a = i - SY, ta = g[a], v0 = d[i], gevsek = v0 >= 8 && v0 < 12;
            if (gevsek || yerlesiyor) {
              if (BOSLUK[ta]) { if (gevsek) d[i] = 11; tasi(i, a); break; }
              if (ta === SU) { if ((rs() & 3) === 0) { if (gevsek) d[i] = 11; tasi(i, a); } else deg++; break; }
              if (OT[ta]) { g[a] = HAVA; d[a] = 0; deg++; break; }
            }
            if (gevsek) {
              deg++;
              if (ta === TOPRAK && d[a] >= 8 && d[a] < 12) break;      // altındaki de gevşek: önce o otursun
              const q0 = rs() & 7;
              let kaydi = false;
              for (let n = 0; n < 8 && !kaydi; n++) {
                const o = YAN8[(q0 + n) & 7], ty = g[i + o];
                if (ty !== HAVA && ty !== SU && ty !== BUHAR) continue;
                const tb = g[a + o];
                if (tb !== HAVA && tb !== BUHAR && tb !== SU) continue;
                const tc = g[a + o - SY];
                if (tc === HAVA || tc === BUHAR || tc === SU) { d[i] = 11; tasi(i, a + o); kaydi = true; }
              }
              if (!kaydi) d[i] = v0 > 8 ? v0 - 1 : 0;      // birkaç adım kımıldamadıysa yerleşir
              break;
            }
            const u = g[i + SY];
            if (!OPAK[u] || u === YAPRAK) {
              if (yerlesiyor) {
                const o = YAN8[rs() & 7], ty = g[i + o];
                if ((ty === HAVA || ty === SU || ty === BUHAR) && (rs() & 1)) {
                  const tb = g[a + o];
                  if (tb === HAVA || tb === BUHAR || tb === SU) {
                    const tc = g[a + o - SY];
                    if (tc === HAVA || tc === BUHAR || tc === SU) { tasi(i, a + o); break; }
                  }
                }
              }
              const v = d[i];
              if (v === 0) { if ((u === HAVA || OT[u]) && rnd() < .004 * olcek) { d[i] = 1; deg++; olay(K_CIM); } }
              else if (v === 1) { if (u !== HAVA && u !== BUHAR && u !== ATES && !OT[u] && u !== YAPRAK) { d[i] = 0; deg++; } }
              else if (v === 2) { if (rnd() < .0015 * olcek) { d[i] = 0; deg++; } }    // yanık çim zamanla toprağa döner; patika (3) kalır
              else if (v >= 4) {
                // Sürülmüş toprak: üstü boşsa ekilmeyi bekler (köylüler bu listeye bakar); uzun süre boş kalırsa düzleşir, üstüne bir şey konursa bozulur.
                if (u === HAVA) { if (v < 8 && qB < 320) bosTarlaL[qB++] = i; if (rnd() < 3e-5 * olcek) { d[i] = 0; deg++; } }      // oyuncunun sürdüğü toprak (12–15) köylülere bildirilmez
                else if (u !== EKIN && u !== BUHAR && u !== ATES && !OT[u]) { d[i] = 0; deg++; }
              }
            } else if (d[i]) { d[i] = 0; deg++; }
            break;
          }
          case SU: {
            nSu++;
            const a = i - SY, ta = g[a];
            if (BOSLUK[ta]) { tasi(i, a); break; }
            if (ta === KAR) { sizan += 1 + (d[a] & 3); g[a] = HAVA; d[a] = 0; deg++; break; }      // su, üstüne düştüğü karı eritir
            let ince = d[i] & 4;
            if (ince) {
              // İnce su birikip derinleşmez: başka bir suyun üstüne düşünce ya da derin suya değince ona karışır (deniz yağmurla kabarmaz).
              // Üstüne derin su dökülürse o da derin su olur.
              if (g[i + SY] === SU && !(d[i + SY] & 4)) { d[i] &= 3; ince = 0; deg++; }
              else {
                let karisir = ta === SU;
                for (let q = 0; q < 4 && !karisir; q++) { const n = i + YAN[q]; if (g[n] === SU && !(d[n] & 4)) karisir = true; }
                if (karisir) { g[i] = HAVA; d[i] = 0; sizan += 1; deg++; break; }
              }
            }
            // Dört yöne bak: yakında bir boşluk (altı boş hücre) varsa oraya ak.
            let k = d[i] & 3, akti = false;
            for (let n = 0; n < 4; n++, k = (k + 1) & 3) {
              const o = YAN[k];
              if (g[i + o] === KAR) { sizan += 1 + (d[i + o] & 3); g[i + o] = HAVA; d[i + o] = 0; deg++; }      // akan su önündeki karı eritir
              if (g[i + o] !== HAVA) continue;
              let j = i + o, m = 1;
              while (g[j - SY] !== HAVA && m < 7 && g[j + o] === HAVA) { j += o; m++; }
              if (g[j - SY] === HAVA) {
                d[i] = k | ince; tasi(i, j); akti = true;
                // Akan su, altındaki gevşek taneyi (kum, kül) bir adım sürükler: dereler zamanla kumdaki yatağını oyar. Toprağı sürüklemez; ince su hiç oymaz.
                if (m === 1 && !ince) {
                  const zt = g[a];
                  if ((zt === KUM && (rs() & 1023) < 18) || (zt === KUL && (rs() & 7) === 0)) { d[a] = 0; tasi(a, j - SY); olay(K_DERE); }
                }
                break;
              }
            }
            if (akti) break;
            const u = g[i + SY];
            if (!ince && u === HAVA && mevsimW[3] > .5 && rnd() < 1.5e-3 * olcek && suDonar(i)) break;      // 1.1: kışın yüzey donar
            if (ta === EKIN) {
              // Ekinin üstüne düşen damlayı ekin emer: sulanan ekin bir sonraki aşamaya çabuk geçer. Su altında kalan ekin çürür.
              if (u !== SU) { g[i] = HAVA; d[i] = 0; nem += 1; deg++; if ((d[a] & 3) < 3) d[a] |= 16; }
              else if ((rs() & 127) === 0) { g[a] = HAVA; d[a] = 0; deg++; }
              break;
            }
            if (ince) {
              // İnce su yerde kalmaz: bitki, toprak ve kum çabuk emer; taşın, çatının üstünde ağır ağır kurur.
              const em = OT[ta] ? 12 : (ta === TOPRAK || ta === KUM || ta === KUL) ? 3 : 2;      // fizik saniyede 30 adım: toprakta 11, taşta 17 saniye kadar kalır
              if ((rs() & 1023) < em * olcek) { g[i] = HAVA; d[i] = 0; sizan += 1; deg++; }
              break;
            }
            if (ta === BITKI || ta === CICEK || (ta === FILIZ && !(d[a] & 128))) {
              // Otun üstünde kalan damlayı bitki emer; gölün altında kalan ot çürür.
              if (u !== SU && (rs() & 15) === 0) {
                let yalniz = true;
                for (let q = 0; q < 4; q++) if (g[i + YAN[q]] === SU) { yalniz = false; break; }
                if (yalniz) { g[i] = HAVA; d[i] = 0; nem += 1; deg++; break; }
              }
              if ((rs() & 31) === 0) { g[a] = HAVA; d[a] = 0; deg++; }
              break;
            }
            // Düz zeminde tek başına kalmış damla zamanla buharlaşır.
            if (u === HAVA && (rs() & 4095) < 5 * olcek) {
              let yalniz = g[a] !== SU;
              for (let q = 0; q < 4 && yalniz; q++) if (g[i + YAN[q]] === SU) yalniz = false;
              if (yalniz) { g[i] = HAVA; d[i] = 0; nem += 1; deg++; }
            }
            break;
          }
          case LAV: {
            nLav++;
            let tepki = false;
            for (let q = 0; q < 6; q++) {
              const n = i + K6[q], tn = g[n];
              if (tn === SU) {
                g[n] = BUHAR; d[n] = 60 + (rs() % 80); dam[n] = st;
                g[i] = BAZALT; d[i] = 0; deg++; tepki = true; olay(K_BUHAR); olay(K_BAZALT); break;
              }
              if ((tn >= TOHUM && tn <= YOSUN) || tn === YAPRAK || tn === ODUN || tn === SAMAN || tn === TAHTA || tn === EKIN) { tutustur(n); olay(K_YANGIN); }
              else if (tn === KUM && rnd() < .0025 * olcek) { g[n] = CAM; d[n] = 0; deg++; olay(K_CAM); }
              else if (tn === KUL) { g[n] = HAVA; d[n] = 0; deg++; }
              else if (tn === KAR) { g[n] = SU; d[n] = 4; deg++; }
              else if (tn === TOPRAK && d[n] === 1) {
                d[n] = 2; deg++;
                if (g[n + SY] === HAVA) { g[n + SY] = ATES; d[n + SY] = 10 + (rs() & 15); dam[n + SY] = st; }
              }
            }
            if (tepki) break;
            if (rnd() < (g[i + SY] === HAVA ? .001 : .00012) * olcek) { g[i] = BAZALT; d[i] = 0; deg++; olay(K_BAZALT); break; }
            if ((tik + i) & 3) break;
            const a = i - SY, ta = g[a];
            if (BOSLUK[ta]) { tasi(i, a); break; }
            const o = YAN[rs() & 3];
            if (g[i + o] === HAVA) {
              if (g[a + o] === HAVA) tasi(i, a + o);
              else if (g[i + SY] === LAV && (rs() & 1)) tasi(i, i + o);
            }
            break;
          }
          case BUHAR: {
            let v = d[i];
            if ((tik & 3) === 0 && v > 0) d[i] = --v;
            const u = i + SY, tu = g[u];
            // Ömrü biten ya da fanusun tavanına varan buhar havaya karışır; bulutta birikip yağmur olur.
            if (v === 0 || tu === DUVAR) { g[i] = HAVA; d[i] = 0; nem += 1; deg++; break; }
            deg++;
            if (rs() & 1) break;
            if (tu === HAVA || tu === SU) { tasi(i, u); break; }
            const o = YAN[rs() & 3];
            if (g[u + o] === HAVA) { tasi(i, u + o); break; }
            if (g[i + o] === HAVA) tasi(i, i + o);
            break;
          }
          case FILIZ: {
            nBitki++;
            if (d[i] < 128 && (rs() & 7) === 0 && !bitkiTutunur(i)) { g[i] = HAVA; d[i] = 0; deg++; break; }      // karadaki filiz: dayanağı gittiyse yok olur
            if (rnd() > .03 * olcek) break;
            const v = d[i], sualti = v & 128, en = v & 31, ortam = sualti ? SU : HAVA;
            let h = 0;
            if (en > 0) {
              h = i + SY + (rnd() < .22 ? YAN[rs() & 3] : 0);
              if (g[h] !== ortam) { h = i + SY; if (g[h] !== ortam) h = 0; }
              if (h && sualti && g[h + SY] !== SU) h = 0;
            }
            if (!h) {
              if (sualti) { g[i] = YOSUN; d[i] = 0; deg++; olay(K_YOSUN); } else cicekKoy(i, rs() % 5);
              break;
            }
            g[i] = sualti ? YOSUN : BITKI; d[i] = 0;
            g[h] = FILIZ; d[h] = sualti | (en - 1); dam[h] = st; deg++;
            if (!sualti && rnd() < .35) { const yan = i + YAN[rs() & 3]; if (g[yan] === HAVA) { g[yan] = BITKI; d[yan] = 2; } }
            break;
          }
          case CICEK: {
            nBitki++;
            if ((rs() & 7) === 0 && !bitkiTutunur(i)) { g[i] = HAVA; d[i] = 0; deg++; break; }
            if (d[i] !== 5) break;
            nCicek++;
            // Çiçek ara sıra tohum savurur; fanus kendi kendine yeşerir.
            if (sayBitki < EN_BITKI && rnd() < 6e-6 * olcek) {
              const dx = (rs() % 13) - 6, dz = (rs() % 13) - 6, x = i % NX + dx, z = ((i / NX) | 0) % NZ + dz;
              if ((dx || dz) && x > 0 && x < NX - 1 && z > 0 && z < NZ - 1) {
                const j = i + dx + dz * SZ;
                if (g[j] === HAVA) { g[j] = TOHUM; d[j] = 0; deg++; }
              }
            }
            break;
          }
          case YOSUN: {
            nBitki++;
            if (rnd() < 4e-5 * olcek && sayBitki < EN_BITKI && g[i + SY] === SU && g[i + 2 * SY] === SU) { g[i + SY] = YOSUN; d[i + SY] = 0; dam[i + SY] = st; deg++; }
            break;
          }
          case ATES: {
            nAtes++;
            if (qY < 192 && (rs() & 1)) yb[qY++] = i;
            const v = d[i];
            deg++;
            if (v === 0) { g[i] = HAVA; break; }
            d[i] = v - 1;
            for (let q = 0; q < 14; q++) {
              const n = i + K14[q], tn = g[n];
              if ((tn >= TOHUM && tn <= YOSUN) || tn === EKIN) { if ((rs() & 127) < 13) tutustur(n); }
              else if (tn === YAPRAK || tn === SAMAN) { if ((rs() & 127) < 9) { tutustur(n); olay(K_YANGIN); } }
              else if ((tn === ODUN && d[n] !== 4) || tn === TAHTA) { if ((rs() & 127) < 3) { tutustur(n); olay(K_YANGIN); } }      // 1.4: kömürleşmiş odun bir daha tutuşmaz
              else if (tn === KAR) { g[n] = SU; d[n] = 4; }
              else if (tn === TOPRAK && d[n] === 1) {
                if ((rs() & 127) < 6) {
                  d[n] = 2;
                  if (g[n + SY] === HAVA) { g[n + SY] = ATES; d[n + SY] = 10 + (rs() & 15); dam[n + SY] = st; }
                }
              } else if (tn === SU && q < 6) { g[i] = HAVA; d[i] = 0; break; }
            }
            break;
          }
          case KOR: {
            // Tutuşmuş odun: uzun uzun yanar, çevresini tutuşturur, sonunda küle döner. Su söndürür.
            nAtes++;
            if (qY < 192) yb[qY++] = i;
            let v = d[i];
            deg++;
            if ((tik & 3) === 0) d[i] = v = v > 0 ? v - 1 : 0;
            let sondu = false;
            for (let q = 0; q < 6; q++) {
              const n = i + K6[q], tn = g[n];
              if (tn === SU) { sondu = true; g[n] = BUHAR; d[n] = 30 + (rs() & 31); dam[n] = st; break; }
              if (tn === KAR) { g[n] = SU; d[n] = 4; continue; }
              if ((tn === ODUN && d[n] !== 4) || tn === TAHTA) { if ((rs() & 255) < 5) tutustur(n); }
              else if (tn === YAPRAK || tn === SAMAN || (tn >= TOHUM && tn <= CICEK) || tn === EKIN) { if ((rs() & 63) < 5) tutustur(n); }
              else if (tn === HAVA && q === 0 && (rs() & 15) < 3) { g[n] = ATES; d[n] = 6 + (rs() & 7); dam[n] = st; }
            }
            if (sondu) { g[i] = ODUN; d[i] = 4; break; }      // söndü: kömürleşmiş odun
            if (v === 0) { if (rs() & 3) { g[i] = KUL; d[i] = 0; } else { g[i] = HAVA; d[i] = 0; } cokmeBak(i); }      // 1.4: yanıp giden odun dayanaktı
            break;
          }
          case ODUN: {
            // Altı boşalan ve yanında tutunacak odun kalmayan gövde parçası düşer.
            const a = i - SY, ta = g[a];
            if (BOSLUK[ta] || ta === SU || OT[ta]) {
              if (g[i + 1] === ODUN || g[i - 1] === ODUN || g[i + SZ] === ODUN || g[i - SZ] === ODUN) break;
              if (OT[ta]) { g[a] = HAVA; d[a] = 0; }
              tasi(i, a);
            }
            break;
          }
          case YAPRAK: {
            if ((rs() & 1023) < 2 * olcek && !yaprakTutunur(i)) { g[i] = HAVA; d[i] = 0; deg++; }
            break;
          }
          case EKIN: {
            // Ekin: altındaki toprak gittiyse yok olur; gündüz ağır ağır, yağmurda daha hızlı büyür; olgunlaşınca biçilmeyi bekler.
            const a = i - SY;
            if (g[a] !== TOPRAK) { g[i] = HAVA; d[i] = 0; deg++; break; }
            const v = d[i], as = v & 3;
            if (d[a] < 4) { d[a] = (v & 32 ? 12 : 4) + ((v >> 2) & 3); deg++; }
            if (qE < 640) ekinL[qE++] = i;
            if (as === 3) { if (v & 16) { d[i] = v & 47; deg++; } if (!(v & 32)) qO++; break; }      // oyuncunun olgun ekini köylülerin işi sayılmaz
            // Sulanan ekin (16) yedi kat hızlı büyür; aşama atlayınca toprağı kurur, yeniden sulanmayı bekler.
            if (rnd() < 5.5e-4 * (v & 16 ? 7 : yagiyordu ? 2 : 1) * olcek * (gece > .6 ? .4 : 1) * mevsimEkin) { d[i] = ((v & 15) + 1) | (v & 32); deg++; }      // mevsim: kışın neredeyse durur
            break;
          }
          case BUZ: {
            // 1.1: Buz kışın durur; mevsim dönünce bir iki dakikada, yanında ateş ya da lav varsa hemen çözülür (yeniden su olur).
            let eri = mevsimW[3] < .5 && rnd() < 2e-3 * olcek * (1 + 2 * mevsimW[1]);
            for (let q = 0; q < 6 && !eri; q++) { const tn = g[i + K6[q]]; if (tn === ATES || tn === LAV || tn === KOR) eri = true; }
            if (eri) { g[i] = SU; d[i] = 0; deg++; break; }
            // Kıyıya uzaklık donma sırasına göre büyük yazılmış olabilir: komşulardan en kısa yol alınır (görünüşü değiştirmez)
            let ku = d[i];
            for (let q = 0; q < 4 && ku; q++) { const n = i + YAN[q], tn = g[n]; if (tn === BUZ) { if (d[n] + 1 < ku) ku = d[n] + 1; } else if (DOLU[tn] && tn !== ESYA) ku = 0; }
            d[i] = ku;
            break;
          }
          case KAR: {
            // Kar ince bir örtüdür: düşer, yere, yaprağa, çatıya tutunur. Üst üste yığılmaz; üstüne yağan kar onu yalnızca biraz kalınlaştırır
            // (veri: kalınlık 0–3). Suya ve sıcağa değince erir, gündüz ağır ağır çözülür.
            const a = i - SY, ta = g[a];
            if (BOSLUK[ta]) { tasi(i, a); break; }
            if (ta === KAR) { if (d[a] < 3) d[a]++; else sizan += 1; g[i] = HAVA; d[i] = 0; deg++; break; }
            if (ta === SU) { sizan += 1 + (d[i] & 3); g[i] = HAVA; d[i] = 0; deg++; break; }      // suya düşen kar erir, suya karışır
            if (ta === LAV || ta === KOR) { g[i] = BUHAR; d[i] = 40; deg++; break; }
            if (ta === ESYA || OT[ta]) { sizan += 1 + (d[i] & 3); g[i] = HAVA; d[i] = 0; deg++; break; }      // eşyanın, ekinin, otun ve çiçeğin üstünde tutunmaz (onları ezmez)
            if (gece < .5 && rnd() * 8192 < olcek * mevsimErime) {      // ince örtü olduğu için eskisinden ağır erir: tam örtü gündüz on dakika kadar dayanır (kışın erimez, yazın çabuk erir)
              if (d[i] > 0) { d[i]--; sizan += 1; }
              else if (rs() & 3) { g[i] = HAVA; sizan += 1; }
              else { g[i] = SU; d[i] = 4 | (rs() & 3); }      // eriyen karın son suyu: ince bir tabaka
              deg++;
            }
            break;
          }
        }
      }
    }
  }
  saySu = nSu; sayBitki = nBitki; sayCicek = nCicek; sayLav = nLav; sayAtes = nAtes;
  yanginB = yanginA; yanginA = yb; nYangin = qY;
  nEkin = qE; nOlgun = qO; nBosTarla = qB;
  yDin = Math.max(yUst, yDin - 1);
  cokmeAdim();      // 1.4: yangında dayanağı kalmayan yapı parçası düşer
  if (islak.size && (tik & 255) === 0) for (const [i, t] of islak) if (t <= tik) islak.delete(i);
  if (deg) { kirli = true; sakin = 0; } else sakin++;
}

