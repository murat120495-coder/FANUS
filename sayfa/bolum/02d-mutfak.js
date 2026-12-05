/* ---------- 1.2: Mutfak ve pazar ----------
   Fırın (Taş fırın ya da kuzine): oynarken yanında E; ambardaki erzak, yumurta ve sütten ekmek, sütlaç, pasta pişer, pişen ambara girer.
   Köylüler de ambarda erzak çokken boş bir fırında ekmek pişirir; köy ekmeği erzaktan önce yer (bir ekmek iki öğün doyurur).
   Şölen: ambarda pasta varken bir masanın yanında E; pasta masaya konur, köylüler toplanır, dilim dilim yer. Köy on dakika tok kalır.
   Pazar: Pazar tezgâhının önünde E (gündüz). Yün, yumurta, süt, bal, ekmek, sütlaç, pasta akçeye satılır; akçeyle yalnızca pazarda
   bulunan eşyalar alınır (çantada "Pazardan" başlığında görünürler). Gramofon E ile plak çalar, yakındaki köylüler dans eder.
   Arı kovanı: yanında çiçek varsa arılar bal yapar (kışın ve gece yapmaz); kovan dolunca E ile bal alınır.
   Bu bölüm benzetimdir (Node'daki köy benzetimleri de yükler); fırının ve pazarın paneli 07c-mutfak.js'tedir. */
let mutfakArayuz = null;      // 07c doldurur: panel açıkken fırının pişmesini ve uzaklaşmayı bildirir

// Ambar ürünleri. Erzak köyün yiyeceğidir, pazarda satılmaz; ötekilerin tanesi bu kadar akçeye gider.
const URUN = {
  erzak: { ad: 'Erzak', fiyat: 0, en: () => EN_ERZAK, al: () => erzak, ver: v => { erzak = v; } },
  yun: { ad: 'Yün', fiyat: 2, en: () => EN_YUN, al: () => yunAmbar, ver: v => { yunAmbar = v; } },
  yumurta: { ad: 'Yumurta', fiyat: 1, en: () => EN_URUN, al: () => yumurtaAmbar, ver: v => { yumurtaAmbar = v; } },
  sut: { ad: 'Süt', fiyat: 2, en: () => EN_SUT, al: () => sutAmbar, ver: v => { sutAmbar = v; } },
  bal: { ad: 'Bal', fiyat: 4, en: () => EN_URUN, al: () => balAmbar, ver: v => { balAmbar = v; } },
  ekmek: { ad: 'Ekmek', fiyat: 2, en: () => EN_URUN, al: () => ekmekAmbar, ver: v => { ekmekAmbar = v; } },
  sutlac: { ad: 'Sütlaç', fiyat: 4, en: () => EN_URUN, al: () => sutlacAmbar, ver: v => { sutlacAmbar = v; } },
  pasta: { ad: 'Pasta', fiyat: 9, en: () => EN_URUN, al: () => pastaAmbar, ver: v => { pastaAmbar = v; } },
  // 1.5: madenden
  komur: { ad: 'Kömür', fiyat: 1, en: () => EN_URUN, al: () => komurAmbar, ver: v => { komurAmbar = v; } },
  demir: { ad: 'Demir', fiyat: 3, en: () => EN_URUN, al: () => demirAmbar, ver: v => { demirAmbar = v; } },
  altin: { ad: 'Altın', fiyat: 8, en: () => EN_URUN, al: () => altinAmbar, ver: v => { altinAmbar = v; } },
  kristal: { ad: 'Kristal', fiyat: 6, en: () => EN_URUN, al: () => kristalAmbar, ver: v => { kristalAmbar = v; } },
};
const SATILIR = ['yun', 'yumurta', 'sut', 'bal', 'ekmek', 'sutlac', 'pasta', 'komur', 'demir', 'altin', 'kristal'];
const kucuk = s => s.toLocaleLowerCase('tr');
// Ambara ekler (sınırı aşmaz); gerçekten girenin sayısını döndürür
function urunEkle(k, n) { const U = URUN[k], once = U.al(); U.ver(sinirla(once + n, 0, U.en())); return U.al() - once; }

/* Fırın */
const TARIF = [
  { k: 'ekmek', ad: 'Ekmek', gerek: [['erzak', 2]], cikar: 2, sure: 600, K: K_EKMEK },
  { k: 'sutlac', ad: 'Sütlaç', gerek: [['erzak', 1], ['sut', 2]], cikar: 2, sure: 720, K: K_SUTLAC },
  { k: 'pasta', ad: 'Pasta', gerek: [['erzak', 1], ['yumurta', 2], ['sut', 1]], cikar: 1, sure: 900, K: K_PASTA },
];
const BACA = { firin: [.65, 1.72, .69], kuzine: [.29, 1.12, .35] };      // dumanın çıktığı yer (eşyanın kendi düzleminde)
const tarifOlur = t => t.gerek.every(([u, m]) => URUN[u].al() >= m);
const firinMi = o => !!ESYA_T[o.k].firin;
function pisirBasla(o, n, oyuncu) {
  const t = TARIF[n];
  if (!t || o.pisen || !tarifOlur(t)) return false;
  for (const [u, m] of t.gerek) URUN[u].ver(URUN[u].al() - m);
  o.pisen = { t: n, kalan: t.sure, oyuncu: !!oyuncu };
  kirli = true;
  sesCal('firin', .5);
  return true;
}
function pisti(o) {
  const t = TARIF[o.pisen.t], oyuncu = o.pisen.oyuncu;
  o.pisen = null; kirli = true;
  const n = urunEkle(t.k, t.cikar);
  olay(t.K); sesCal('ding', .55);
  const p = nesneNokta(o, ESYA_T[o.k].k === 'firin' ? [.5, .7, .05] : [.38, .4, .05]);
  for (let q = 0; q < 6; q++) tozEkle(T_PARILTI, p[0] + (rnd() - .5) * .3, p[1] + rnd() * .2, p[2] + (rnd() - .5) * .3, (rnd() - .5) * .01, .015 + rnd() * .01, (rnd() - .5) * .01, 40 + rnd() * 20, .07);
  if (oyuncu) bildir(n ? t.ad + ' pişti: ambara ' + n + ' ' + kucuk(t.ad) + ' girdi.' : t.ad + ' pişti ama ambar dolu: sığmadı.', 'Fırın');
  if (mutfakArayuz) mutfakArayuz.pisti(o);
}
// Köylü ekmek pişirir: gündüz, ambarda erzak çokken ve ekmek azken en yakın boş fırına gider (oyuncunun kapalı evindekine değil)
function firinIsi(c) {
  if (erzak < 6 || ekmekAmbar >= 8 || gece > .5) return false;
  let iyi = null, iyiU = 26 * 26;
  for (const o of nesneler) { if (!firinMi(o) || o.pisen || o.ozel) continue; const u = (o.x - c.x) ** 2 + (o.z - c.z) ** 2; if (u < iyiU) { iyiU = u; iyi = o; } }
  if (!iyi) return false;
  const f = donYon(iyi.yon, 0, -1), j = yerBul(iyi.x + f[0], iyi.z + f[1], iyi.y, 2);      // fırının ağzının önü
  return j > 0 && yurGit(c, j, false, { tip: 'firin', o: iyi });
}
function firinVardi(c, o) {
  if (!nesneler.includes(o) || !firinMi(o) || !pisirBasla(o, 0, false)) return;
  c.durum = D_CALIS; c.sure = 150; c.yon = Math.atan2(o.z + .5 - c.fz, o.x + .5 - c.fx);
}

/* Şölen */
let solen = null;      // { o: masadaki pasta, t: geçen kare, son: son dilimin yendiği kare }
const MASA_K = new Set(['masa', 'yemekmasasi', 'sehpa']);
// Oyuncunun yanındaki masanın üstünde pastanın konacağı boş küp
function pastaYeri(k) {
  let iyi = null;
  for (const o of nesneler) {
    const T = ESYA_T[o.k];
    if (!MASA_K.has(T.k)) continue;
    const a = ayak(T.en, o.yon), y = o.y + T.yuk;
    for (let dz = 0; dz < a[1]; dz++) for (let dx = 0; dx < a[0]; dx++) {
      const x = o.x + dx, z = o.z + dz, i = y * SY + z * SZ + x;
      if (y > NY - 2 || !ic[i] || !esyaGecer(g[i])) continue;
      const u = (x + .5 - k.px) ** 2 + (z + .5 - k.pz) ** 2;
      if (u < 4.4 && Math.abs(y - 1 - k.py) < 1.6 && (!iyi || u < iyi.u)) iyi = { masa: o, x, y, z, u };
    }
  }
  return iyi;
}
function pastaKoy(m) {
  if (pastaAmbar < 1 || solen) return null;
  const o = nesneKoy(ESYA_NO.pasta, m.x, m.y, m.z, 0, 0);
  if (!o) return null;
  o.dilim = 4; pastaAmbar--;
  solen = { o, t: 0, son: 0 };
  sesCal('birak', .5);
  return o;
}
function solenAdim() {
  const s = solen;
  if (!nesneler.includes(s.o)) {
    // Pasta El ile başka bir masaya taşındıysa şölen orada sürer; kaldırıldıysa biter
    const p = nesneler.find(q => ESYA_T[q.k].k === 'pasta' && q.dilim > 0);
    if (!p) { solenBitir(false); return; }
    s.o = p;
  }
  const o = s.o;
  if (gece > .6) return;      // gece şölen durur, sabah sürer
  s.t++;
  // Köylüler çağrılır: uyumayan, başkasının yönetmediği, kırk küp içindekiler
  if (s.t % 90 === 1) for (const c of yuruyenler) {
    if (c.tur !== Y_KOYLU || c.ben || c.kontrollu || c.solende === o || c.durum === D_UYU || (c.x - o.x) ** 2 + (c.z - o.z) ** 2 > 1600) continue;
    c.solende = o; c.yol = null; c.hed = null; c.poz = null; c.pozO = null; c.sure = 0; c.bekle = 0;
  }
  // Masanın başındakiler (oyuncu da sayılır) yer: yedi saniyede bir dilim
  const yakin = yuruyenler.filter(c => c.tur === Y_KOYLU && (c.solende === o || c.kontrollu) && (c.fx - o.x - .5) ** 2 + (c.fz - o.z - .5) ** 2 < 9 && Math.abs(c.fy - o.y) < 2.5);
  if (yakin.length && s.t - s.son >= 420) {
    s.son = s.t; o.dilim--; kirli = true;
    for (const c of yakin) { c.kalp = Math.max(c.kalp || 0, 70); if (!c.kontrollu && !c.poz) c.selam = 40; }
    sesCal('yemek', .5);
    if (o.dilim <= 0) { solenBitir(true); return; }
  }
  // Konfeti
  if (yakin.length >= 2 && s.t % 45 === 0) for (let q = 0; q < 5; q++) tozEkle(T_FISEK, o.x + .5 + (rnd() - .5) * 1.4, o.y + 1.2 + rnd() * .5, o.z + .5 + (rnd() - .5) * 1.4, (rnd() - .5) * .03, .02 + rnd() * .02, (rnd() - .5) * .03, 50 + rnd() * 30, .06, (rnd() * FISEK_R.length) | 0);
}
function solenBitir(tamam) {
  const o = solen && solen.o;
  solen = null;
  for (const c of yuruyenler) if (c.solende) { c.solende = null; if (tamam) { c.kalp = 150; if (!c.poz) c.selam = 60; } }
  if (!o) return;
  if (nesneler.includes(o)) nesneKaldir(o);
  if (!tamam) return;
  tokluk = 600; olay(K_SOLEN);
  // Üstü açıksa küçük bir havai fişek
  let acik = true;
  for (let y = o.y + 1; y < Math.min(NY - 2, o.y + 9) && acik; y++) if (DOLU[g[y * SY + o.z * SZ + o.x]]) acik = false;
  if (acik) havaiFisek(o.x + .5, o.y + 1, o.z + .5);
  bildir('Şölen bitti: köy doydu, herkes mutlu. On dakika ambardan erzak gitmez.', 'Şölen');
}
// Şölene çağrılan köylü: masanın başına gider (önce boş bir sandalye), varınca yüzünü pastaya döner, el sallar
function solenKarar(c) {
  const o = c.solende;
  if (!solen || solen.o !== o || !nesneler.includes(o)) { c.solende = null; return false; }
  if (gece > .6) return false;
  const u = (c.fx - o.x - .5) ** 2 + (c.fz - o.z - .5) ** 2;
  if (u < 9 && Math.abs(c.fy - o.y) < 2.5) {
    c.yon = Math.atan2(o.z + .5 - c.fz, o.x + .5 - c.fx); c.durum = D_DUR; c.sure = 90 + (rnd() * 90 | 0);
    if (rnd() < (c.yas < YAS_ERGEN ? .6 : .25)) c.selam = 50;
    return true;
  }
  for (const q of nesneler) {
    const T = ESYA_T[q.k];
    if (!T.otur || q.ozel || T.yuzer) continue;
    for (const yer of T.otur) {
      const p = nesneNokta(q, yer);
      if ((p[0] - o.x - .5) ** 2 + (p[2] - o.z - .5) ** 2 < 5 && Math.abs(p[1] - o.y) < 1.5 && !pozDolu(c, p) && yurGit(c, q.y * SY + Math.floor(p[2]) * SZ + Math.floor(p[0]), true, { tip: 'otur', o: q, p })) return true;
    }
  }
  for (let n = 0; n < 8; n++) {
    const a = rnd() * 6.283, r = 1.2 + rnd() * 1.1, j = yerBul(Math.floor(o.x + .5 + Math.cos(a) * r), Math.floor(o.z + .5 + Math.sin(a) * r), o.y, 2);
    if (j > 0 && yurGit(c, j, false, { tip: 'solen' })) return true;
  }
  c.solende = null;      // masaya yol yok
  return false;
}

/* Pazar */
// Oyuncunun yanındaki pazar tezgâhı (önünde ya da arkasında durulur)
function tezgahYakin(k) {
  let iyi = null;
  for (const r of yapilar) {
    if (YAPI_T[r.k].k !== 'tezgah') continue;
    for (const ad of ['musteri', 'satici']) {
      const p = yapiNokta(r, ad);
      if (!p) continue;
      const u = (p[0] + .5 - k.px) ** 2 + (p[2] + .5 - k.pz) ** 2;
      if (u < 7 && Math.abs(p[1] - k.py) < 2 && (!iyi || u < iyi.u)) iyi = { r, u };
    }
  }
  return iyi;
}
function pazarSat(k, hepsi) {
  const U = URUN[k], n = hepsi ? U.al() : Math.min(1, U.al());
  if (!n || !U.fiyat) return 0;
  U.ver(U.al() - n); akce = Math.min(EN_AKCE, akce + n * U.fiyat); kirli = true;
  olay(K_PAZAR); sesCal('akce', .5);
  return n;
}
// Pazarcı: gündüz bir köylü tezgâhın arkasında durur
function pazarciIsi(c) {
  if (gece > .45 || yuruyenler.some(o => o !== c && o.pazarci)) return false;
  for (const r of yapilar) {
    if (YAPI_T[r.k].k !== 'tezgah') continue;
    const p = yapiNokta(r, 'satici');
    if (p && yurGit(c, p[1] * SY + p[2] * SZ + p[0], false, { tip: 'pazarci', r })) return true;
  }
  return false;
}
function pazarciVardi(c, r) {
  if (!yapilar.includes(r)) return;
  const p = yapiNokta(r, 'musteri');
  c.pazarci = r.id; c.durum = D_DUR; c.sure = 900 + (rnd() * 900 | 0);
  if (p) c.yon = Math.atan2(p[2] - c.z, p[0] - c.x);
}

/* Gramofon */
let gramofonCalan = null;
function gramofonCal(o, ac) {
  if (gramofonCalan && gramofonCalan !== o) gramofonCalan.calar = false;
  o.calar = !!ac; gramofonCalan = ac ? o : null;
  if (ac) olay(K_GRAMOFON);
  else for (const c of yuruyenler) c.dans = 0;
}
// Köylü dansa gider: plak çalan gramofonun iki üç küp çevresi
function dansKarar(c) {
  const o = gramofonCalan;
  if (!nesneler.includes(o)) { gramofonCalan = null; return false; }
  const u = (o.x + .5 - c.fx) ** 2 + (o.z + .5 - c.fz) ** 2;
  if (u > 196 || Math.abs(o.y - c.y) > 4) return false;
  if (u < 12) { c.durum = D_DUR; c.dans = 400 + (rnd() * 300 | 0); c.sure = c.dans; return true; }
  for (let n = 0; n < 5; n++) {
    const a = rnd() * 6.283, r = 1.5 + rnd() * 1.4, j = yerBul(Math.floor(o.x + .5 + Math.cos(a) * r), Math.floor(o.z + .5 + Math.sin(a) * r), o.y, 2);
    if (j > 0 && yurGit(c, j, false, { tip: 'dans' })) return true;
  }
  return false;
}

// Ezginin kaynağı: plak çalan gramofon; yoksa gündüz süren şölen (09b-ses yarım saniyede bir sorar)
const ezgiKaynak = () => gramofonCalan ? { x: gramofonCalan.x + .5, y: gramofonCalan.y + 1, z: gramofonCalan.z + .5, hiz: .22 } : solen && gece < .6 ? { x: solen.o.x + .5, y: solen.o.y, z: solen.o.z + .5, hiz: .19 } : null;

/* Arı kovanı */
function cicekSay(o) {
  let n = 0;
  for (let dz = -5; dz <= 5; dz++) for (let dx = -5; dx <= 5; dx++) for (let dy = -2; dy <= 2; dy++) {
    const x = o.x + dx, y = o.y + dy, z = o.z + dz;
    if (x < 1 || x > NX - 2 || z < 1 || z > NZ - 2 || y < 1 || y > NY - 2) continue;
    if (g[y * SY + z * SZ + x] === CICEK) n++;
  }
  for (const q of nesneler) if ((ESYA_T[q.k].k === 'tarh' || ESYA_T[q.k].k === 'saksi') && Math.abs(q.x - o.x) <= 5 && Math.abs(q.z - o.z) <= 5) n += 3;      // çiçek tarhı, saksı
  return n;
}
// Saniyede bir: çiçek yanındaki kovan iki buçuk dakikada dolar; kışın ve gece arılar dışarı çıkmaz
function kovanAdim() {
  for (const o of nesneler) {
    if (ESYA_T[o.k].k !== 'kovan') continue;
    if (o.bal === undefined) o.bal = 0;
    if (o.cicek === undefined || (yasamSay + o.x) % 10 === 0) o.cicek = cicekSay(o);
    if (mevsim === 3 || gece > .5 || o.bal >= 1 || o.cicek < 2) continue;
    o.bal = Math.min(1, o.bal + 1 / 150);
  }
}

/* Her kare */
let mutfakSay = 0;
function mutfakAdim() {
  mutfakSay++;
  for (const o of nesneler) {
    const p = o.pisen;
    if (!p) continue;
    if (--p.kalan > 0) {
      if (mutfakSay % 14 === 0) { const b = nesneNokta(o, BACA[ESYA_T[o.k].k] || [.5, 1.1, .5]); tozEkle(T_DUMAN, b[0] + (rnd() - .5) * .08, b[1], b[2] + (rnd() - .5) * .08, (rnd() - .5) * .006, .02 + rnd() * .01, (rnd() - .5) * .006, 90 + rnd() * 60, .28); }
      continue;
    }
    pisti(o);
  }
  if (solen) solenAdim();
  if (gramofonCalan) {
    if (!nesneler.includes(gramofonCalan)) gramofonCalan = null;
    else if (mutfakSay % 24 === 0) { const p = nesneNokta(gramofonCalan, [.55, 1.05, .45]); tozEkle(T_PARILTI, p[0] + (rnd() - .5) * .2, p[1], p[2] + (rnd() - .5) * .2, (rnd() - .5) * .008, .012 + rnd() * .006, (rnd() - .5) * .008, 70 + rnd() * 30, .07); }
  }
  if (mutfakArayuz && mutfakSay % 10 === 0) mutfakArayuz.bak();
}
