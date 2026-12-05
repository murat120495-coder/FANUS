/* ---------- Yaşam: aileler, çocuklar, büyüme; tarla, ekin, hasat ---------- */
// Ekin türleri (küpün verisindeki tür sırasıyla). verim: biçilince ambara giren erzak.
const EKIN_T = [
  { k: 'bugday', ad: 'Buğday', verim: 2 },
  { k: 'havuc', ad: 'Havuç', verim: 2 },
  { k: 'balkabagi', ad: 'Balkabağı', verim: 3 },
  { k: 'aycicegi', ad: 'Ayçiçeği', verim: 2 },
];
const BEBEK_ERZAK = 6;      // bir bebek için ambardan düşen erzak
const koyluBul = id => { if (id) for (const c of yuruyenler) if (c.kimlik === id && c.tur === Y_KOYLU) return c; return null; };
// Yakın akraba mı: biri ötekinin annesi ya da babası, ya da kardeşler (çift olmazlar)
const akraba = (a, b) => a.anne === b.kimlik || a.baba === b.kimlik || b.anne === a.kimlik || b.baba === a.kimlik || (a.anne !== 0 && a.anne === b.anne) || (a.baba !== 0 && a.baba === b.baba);

/* Ekin */
// Bu küpe ekin ekilir mi: altı toprak (patika değil), kendisi boş ya da yabani ot, üstü açık
function ekilir(i) {
  if (i < 2 * SY || i >= N - SY || !ic[i]) return false;
  const t = g[i], u = g[i + SY];
  if (g[i - SY] !== TOPRAK || d[i - SY] === 3) return false;
  if (!(t === HAVA || t === BITKI || t === CICEK || t === TOHUM || (t === FILIZ && d[i] < 128))) return false;
  return u === HAVA || u === BUHAR || u === BITKI || u === CICEK || (u === FILIZ && d[i + SY] < 128);
}
// benim: oyuncunun kendi ektiği (köylüler biçmez; toprağı da ona ayrılır)
function ekinEk(i, tur, benim) {
  // Yerindeki yabani ot bütünüyle gider (sapı, yaprakları, çiçeği)
  if (g[i] === BITKI || g[i] === FILIZ || g[i] === CICEK) for (const j of bitkiTopla(i)) { g[j] = HAVA; d[j] = 0; }
  g[i] = EKIN; d[i] = ((tur & 3) << 2) | (benim ? 32 : 0); d[i - SY] = (benim ? 12 : 4) + (tur & 3);
  kirli = true; uyandir(); olay(K_EKIN);
}
// Ekini sula: dokunulan ekin ve bitişiğindekiler bir sonraki aşamaya çabuk geçer (olgun ekine etkisi olmaz). Kaç ekinin sulandığını döndürür.
function ekinSula(i) {
  let n = 0;
  for (const j of [i, i + 1, i - 1, i + SZ, i - SZ]) if (g[j] === EKIN && (d[j] & 3) < 3 && !(d[j] & 16)) { d[j] |= 16; n++; }
  const x = i % NX + .5, y = (i / SY) | 0, z = ((i / NX) | 0) % NZ + .5;
  for (let q = 0; q < 9; q++) tozEkle(T_SICRAMA, x + (rnd() - .5) * 1.5, y + .5 + rnd() * .5, z + (rnd() - .5) * 1.5, (rnd() - .5) * .02, -.01 - rnd() * .02, (rnd() - .5) * .02, 18 + rnd() * 12, .07);
  if (n) { kirli = true; uyandir(); }
  return n;
}
// Olgun ekini biç: ürün ambara girer. yeniden: yerine hemen aynısı ekilir (köylüler böyle yapar).
function ekinBic(i, yeniden) {
  const tur = (d[i] >> 2) & 3, verim = EKIN_T[tur].verim;
  erzak = Math.min(EN_ERZAK, erzak + verim);
  if (yeniden) d[i] = tur << 2; else { g[i] = HAVA; d[i] = 0; }
  const x = i % NX + .5, y = (i / SY) | 0, z = ((i / NX) | 0) % NZ + .5;
  for (let q = 0; q < 6; q++) tozEkle(T_PARILTI, x + (rnd() - .5) * .6, y + .3 + rnd() * .5, z + (rnd() - .5) * .6, (rnd() - .5) * .02, .02 + rnd() * .02, (rnd() - .5) * .02, 30 + rnd() * 20, .09);
  kirli = true; uyandir(); olay(K_HASAT);
  return verim;
}

/* Tarla işi: köylü olgun ekini biçer, boş sürülmüş toprağı eker, tarla küçükse genişletir; hiç tarla yoksa evin yakınında bir tane açar. İş bulduysa true. */
const tarlaTutuldu = (i, c) => yuruyenler.some(o => o !== c && ((o.hed && o.hed.tip === 'tarla' && o.hed.i === i) || (o.is && o.is.i === i)));
function tarlaYeriBul(c) {
  const r = c.ev ? yapilar.find(y => y.id === c.ev) : null, kapi = r && yapiNokta(r, 'kapi'), mx = kapi ? kapi[0] : c.x, mz = kapi ? kapi[2] : c.z;
  for (let n = 0; n < 36; n++) {
    const a = rnd() * 6.283, u = 5 + rnd() * 7, x = Math.round(mx + Math.cos(a) * u), z = Math.round(mz + Math.sin(a) * u);
    if (x < 4 || x > NX - 5 || z < 4 || z > NZ - 5) continue;
    const ty = zeminKati(x, z), i = (ty + 1) * SY + z * SZ + x;
    if (!ty || Math.abs(ty + 1 - c.y) > 3) continue;
    // Kendisi ve aynı düzeydeki sekiz komşusundan en az dördü çıplak ya da çimenli toprak olsun (tarla büyüyebilsin); yapılara değmesin
    if (!ekilir(i) || d[i - SY] >= 2) continue;
    let uygun = 0;
    for (let q = 0; q < 8; q++) { const j = i + YAN8[q]; if (ekilir(j) && d[j - SY] < 2) uygun++; }
    if (uygun < 4) continue;
    if (yapilar.some(q => { const en = yapiPlan(q.k, q.yon).en; return x >= q.x - 2 && x < q.x + en[0] + 2 && z >= q.z - 2 && z < q.z + en[1] + 2; })) continue;
    return i;
  }
  return -1;
}
function tarlaIsi(c) {
  const cx = c.x, cz = c.z, cyy = c.y, R2 = 17 * 17;
  const uz = i => { const dx = i % NX - cx, dz = ((i / NX) | 0) % NZ - cz, dy = ((i / SY) | 0) - cyy; return dx * dx + dz * dz + dy * dy * 4; };
  let iyi = -1, iyiU = R2, yakinda = false;
  // 1) Olgun ekin: biç
  for (let n = 0; n < nEkin; n++) {
    const i = ekinL[n];
    if (g[i] !== EKIN || (d[i] & 32)) continue;      // oyuncunun ektiği ekin köylülerin tarlası sayılmaz
    const u = uz(i);
    if (u < R2) yakinda = true;
    if ((d[i] & 3) === 3 && u < iyiU && !tarlaTutuldu(i, c)) { iyiU = u; iyi = i; }
  }
  if (iyi > 0 && yurGit(c, iyi, true, { tip: 'tarla', is: 0, i: iyi })) return true;
  if (gece > .5) return false;                              // gece yalnızca başladığı işi bitirir
  // 2) Boş sürülmüş toprak: ek
  iyi = -1; iyiU = R2;
  for (let n = 0; n < nBosTarla; n++) {
    const i = bosTarlaL[n] + SY;
    if (d[i - SY] < 4 || d[i - SY] > 7 || !ekilir(i)) continue;
    const u = uz(i);
    if (u < R2) yakinda = true;
    if (u < iyiU && !tarlaTutuldu(i, c)) { iyiU = u; iyi = i; }
  }
  if (iyi > 0 && yurGit(c, iyi, true, { tip: 'tarla', is: 1, i: iyi, tur: d[iyi - SY] - 4 })) return true;
  // 3) Tarla küçükse genişlet
  const buyuk = yuruyenler.reduce((n, o) => n + (o.tur === Y_KOYLU && !o.ben && o.yas >= YAS_ERGEN ? 1 : 0), 0);
  if (nEkin + nBosTarla >= Math.min(56, 8 + buyuk * 5)) return false;
  iyi = -1; iyiU = 1e9;
  let iyiTur = 0;
  const bak = (i, tur) => {
    for (let q = 0; q < 4; q++) {
      const j = i + YAN[q];
      if (!ekilir(j) || d[j - SY] >= 2) continue;        // yalnızca çıplak ya da çimenli toprak sürülür
      const u0 = uz(j);
      if (u0 >= R2) continue;
      let komsu = 0;
      for (let w = 0; w < 4; w++) { const m = j + YAN[w]; if ((g[m] === EKIN && !(d[m] & 32)) || (g[m - SY] === TOPRAK && d[m - SY] >= 4 && d[m - SY] < 8)) komsu++; }
      const u = u0 - komsu * 40;                         // derli toplu büyüsün: çok komşusu olan küp yeğlenir
      if (u < iyiU && !tarlaTutuldu(j, c)) { iyiU = u; iyi = j; iyiTur = tur; }
    }
  };
  for (let n = 0; n < nEkin; n++) { const i = ekinL[n]; if (g[i] === EKIN && !(d[i] & 32)) bak(i, (d[i] >> 2) & 3); }
  for (let n = 0; n < nBosTarla; n++) { const i = bosTarlaL[n]; if (g[i] === TOPRAK && d[i] >= 4 && d[i] < 8) bak(i + SY, d[i] - 4); }
  if (iyi > 0) { if (rnd() < .1) iyiTur = (rnd() * 4) | 0; }      // arada bir başka ürün: tarla alaca olur
  else if (!yakinda) { iyi = tarlaYeriBul(c); iyiTur = (c.kimlik + (c.ev | 0)) & 3; }
  return iyi > 0 && yurGit(c, iyi, true, { tip: 'tarla', is: 1, i: iyi, tur: iyiTur });
}
// Tarlaya vardı: eğilip çalışmaya başlar; iş, hareketin ortasında olur (tarlaYap).
function tarlaVardi(c, h) {
  const i = h.i, x = i % NX, z = ((i / NX) | 0) % NZ;
  if (Math.abs(x - c.x) + Math.abs(z - c.z) > 1) return;
  if (x !== c.x || z !== c.z) c.yon = Math.atan2(z - c.z, x - c.x);
  c.durum = D_CALIS; c.sure = 96; c.is = { i, is: h.is, tur: h.tur | 0 };
}
function tarlaYap(c) {
  const q = c.is;
  c.is = null;
  if (!q) return;
  if (q.is === 0) { if (g[q.i] === EKIN && (d[q.i] & 3) === 3) { ekinBic(q.i, true); sesCal('koy', .22); } }
  else if (ekilir(q.i)) { ekinEk(q.i, q.tur); sesCal('tohum', .3); }
}

/* Çocuklar: anne babasının peşinde dolaşır, yakında oynar, hayvan kovalar */
function cocukKarar(c) {
  const s = rnd(), buyuk = koyluBul(c.anne) || koyluBul(c.baba);
  if (mevsim === 3 && gece < .3 && s < .3) {
    // 1.1: Kışın kartopu: yakındaki bir çocuğa, ara sıra oyuncunun karakterine
    let o = null, u = 110;
    for (const k of yuruyenler) if (k !== c && k.tur === Y_KOYLU && !k.gizle && (k.yas < YAS_ERGEN || (k.ben && rnd() < .35))) { const e = (k.x - c.x) ** 2 + (k.z - c.z) ** 2; if (e > 3 && e < u) { u = e; o = k; } }
    if (o) { c.yon = Math.atan2(o.fz - c.fz, o.fx - c.fx); c.selam = 40; kartopuHedefe(c, o.fx, o.fy + (o.yas < YAS_ERGEN ? .7 : 1.1), o.fz); c.durum = D_DUR; c.sure = 60 + (rnd() * 80 | 0); return; }
  }
  if (mevsim === 3 && gece < .3 && s > .93 && nesneler.filter(o => ESYA_T[o.k].k === 'kardanadam').length < 4) {
    // Kışın kardan adam (fanusta en çok dört tane)
    for (let q = 0; q < 4; q++) { const j = kardanYeri(c.x + YON_X[q], c.y, c.z + YON_Z[q]); if (j >= 0 && kardanAdamKoy(j, (q + 2) & 3 /* yaklaşık: yüzü çocuğa */)) { c.durum = D_DUR; c.sure = 120; c.selam = 60; return; } }
  }
  if (plajGunu() && s < .32) { if (s < .22 ? kumKaleIsi(c) : yuzmeIsi(c)) return; }      // 1.5: yazın kumdan kale, yüzme
  if (buyuk && s < .45 && Math.abs(buyuk.x - c.x) + Math.abs(buyuk.z - c.z) > 3 && buyuk.durum !== D_UYU) { if (yurGit(c, yurI(buyuk), true)) return; }
  if (s < .72) { if (yurGit(c, rastgeleYer(c, 6), false)) return; }
  else if (s < .9) {
    let o = null, u = 220;
    for (const k of yuruyenler) if (k.tur !== Y_KOYLU) { const e = (k.x - c.x) ** 2 + (k.z - c.z) ** 2; if (e < u) { u = e; o = k; } }
    if (o && yurGit(c, yurI(o), true)) return;
  }
  c.durum = D_DUR; c.sure = 40 + (rnd() * 90 | 0);
}
// Yavru büyüdü (köylü çocuğu, kuzu ya da civciv)
function buyudu(c) {
  for (let q = 0; q < 14; q++) tozEkle(T_PARILTI, c.fx + (rnd() - .5) * .7, c.fy + .3 + rnd() * 1.4, c.fz + (rnd() - .5) * .7, (rnd() - .5) * .02, .015 + rnd() * .02, (rnd() - .5) * .02, 40 + rnd() * 30, .1);
  if (c.tur !== Y_KOYLU) return;
  c.gor = rnd() < .5 ? 0 : 1;
  olay(K_BUYUDU); sesCal('kesif', .4);
  bildir('Köyün çocuklarından biri büyüdü. Artık tarlada çalışır; boş yatağı olan bir ev bulursa oraya yerleşir.');
}
const CEVRE = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [0, 0]];
// Bebek: annenin yanında belirir; teni anneden ya da babadan gelir.
function bebekKoy(k, e) {
  let yer = -1;
  for (const [dx, dz] of CEVRE) { const j = yerBul(k.x + dx, k.z + dz, k.y, 2); if (j > 0 && Math.abs(((j / SY) | 0) - k.y) <= 1 && !yuruyenler.some(o => o !== k && yurI(o) === j)) { yer = j; break; } }
  if (yer < 0) return null;
  const ten = (rnd() < .5 ? k.renk : e.renk) % 3;
  const b = yuruyenYap(Y_KOYLU, yer % NX, (yer / SY) | 0, ((yer / NX) | 0) % NZ, ten + 3 * ((rnd() * 16) | 0));
  b.cins = rnd() < .5 ? 0 : 1; b.gor = 0; b.yas = 0; b.es = 0; b.anne = k.kimlik; b.baba = e.kimlik; b.ev = k.ev; b.selam = 140;
  yuruyenler.push(b);
  erzak = Math.max(0, erzak - BEBEK_ERZAK);
  k.dogum = 60 * 60 * (4.5 + rnd() * 2);
  k.kalp = e.kalp = 320;
  for (let q = 0; q < 12; q++) tozEkle(T_PARILTI, b.fx + (rnd() - .5) * .6, b.fy + .2 + rnd() * .9, b.fz + (rnd() - .5) * .6, (rnd() - .5) * .02, .015 + rnd() * .02, (rnd() - .5) * .02, 40 + rnd() * 30, .09);
  olay(K_BEBEK); sesCal('kesif', .5);
  bildir('Köyde bir bebek doğdu: ' + (b.cins ? 'kız.' : 'oğlan.') + ' Birkaç dakikada büyür.');
  return b;
}
// Kuzu ve civciv: iki yetişkin yan yanaysa ara sıra bir yavru olur (sürü altıyı geçmez)
function yavruBak() {
  for (const tur of [Y_KOYUN, Y_TAVUK, Y_INEK, Y_AT, Y_TAVSAN]) {      // 1.1: buzağı ve tay da doğar; 1.5: yavru tavşan
    const suru = yuruyenler.filter(c => c.tur === tur), buyuk = suru.filter(c => c.yas >= YAS_YAVRU[tur] && !c.kontrollu);
    if (tur === Y_TAVUK) { yumurtla(buyuk); continue; }      // 1.0: tavuk yumurtlar, civciv yumurtadan çıkar
    if (buyuk.length < 2 || suru.length >= (tur === Y_INEK ? EN_INEK : tur === Y_AT ? EN_AT : tur === Y_TAVSAN ? EN_TAVSAN : 6) || gece > .5 || rnd() > .06) continue;
    const a = buyuk[(rnd() * buyuk.length) | 0], b = buyuk.find(o => o !== a && Math.abs(o.x - a.x) + Math.abs(o.z - a.z) <= 9);
    if (!b) continue;
    const j = yerBul(a.x + (rs() % 3) - 1, a.z + (rs() % 3) - 1, a.y, 1);
    if (j < 0) continue;
    const y = yuruyenYap(tur, j % NX, (j / SY) | 0, ((j / NX) | 0) % NZ, rnd() < .5 ? a.renk : b.renk);
    y.yas = 0; y.anne = a.kimlik;
    yuruyenler.push(y);
    a.kalp = b.kalp = 200;
    sesCal(HAYVAN_SES[tur], .3);
  }
}

// Yeni gelen: evinde boş yatağı olan, köyde eş olabileceği kimse bulunmayan bir yetişkin varsa adaya karşı cinsten biri gelir, onun evine yerleşir.
// (Tek aileyle başlayan köyde kardeşler birbiriyle eşleşmez; köy böyle büyümeyi sürdürür.)
function yeniGelenBak(kisi) {
  if (kisi.length >= EN_KOYLU - 1 || gece > .5) return null;
  for (const c of kisi) {
    if (c.es || c.yas < YAS_ERGEN || c.yas >= YAS_YASLI || c.kontrollu || !c.ev) continue;
    const r = yapilar.find(y => y.id === c.ev);
    if (!r || kisi.filter(o => o.ev === c.ev && o.yas >= YAS_ERGEN).length >= (YAPI_T[r.k].yatak || 0)) continue;
    if (kisi.some(o => o !== c && !o.es && o.cins !== c.cins && o.yas >= YAS_ERGEN && o.yas < YAS_YASLI && !akraba(o, c))) continue;      // köyde bir aday var: önce onlar buluşsun
    // Varsa iskelenin ucunda, yoksa evin kapısında belirir
    let yer = -1;
    for (const q of yapilar) { const p = yapiNokta(q, 'olta'); if (p) { yer = yerBul(p[0], p[2], p[1], 2); if (yer > 0) break; } }
    if (yer < 0) { const p = yapiNokta(r, 'kapi'); if (p) for (const [dx, dz] of CEVRE) { yer = yerBul(p[0] + dx, p[2] + dz, p[1], 2); if (yer > 0) break; } }
    if (yer < 0) continue;
    const n = yuruyenYap(Y_KOYLU, yer % NX, (yer / SY) | 0, ((yer / NX) | 0) % NZ, (rnd() * 48) | 0);
    n.cins = 1 - c.cins; n.gor = (rnd() * 2) | 0; n.yas = YAS_ERGEN + 3600 * (1 + (rnd() * 5 | 0)); n.es = n.anne = n.baba = 0; n.ev = c.ev; n.selam = 160;
    yuruyenler.push(n);
    sesCal('selam', .5, n.renk);
    bildir('Adaya yeni biri geldi: ' + (n.cins ? 'bir kadın.' : 'bir erkek.') + ' Evinde boş yatağı olan köylünün yanına yerleşiyor.');
    return n;
  }
  return null;
}

/* 1.0: Yumurta. Tavuklar gündüz yürüdükleri yere yumurtlar (yerde en çok sekiz; kışın seyrek). E ile toplanan yumurta ambara girer (1.2'ye kadar erzak olurdu).
   Toplanmayan yumurtadan üç dakikada civciv çıkar (sürü altıdan azsa ve yakında yetişkin bir tavuk varsa); çıkmazsa zamanla kaybolur.
   Altı oyulur ya da üstüne bir şey konursa yumurta kırılır. */
function yumurtla(buyuk) {
  if (!buyuk.length || gece > .5 || yumurtalar.length >= EN_YUMURTA || rnd() > Math.min(.3, .06 * buyuk.length) * mevsimKarisim(MEVSIM_YUMURTA)) return null;
  const a = buyuk[(rnd() * buyuk.length) | 0], i = yurI(a);
  if (a.poz || g[i] !== HAVA || !DOLU[g[i - SY]] || g[i - SY] === KAPI || yumurtalar.some(y => y.i === i)) return null;
  const y = { i, ox: (rnd() - .5) * .44, oz: (rnd() - .5) * .44, yas: 0 };
  yumurtalar.push(y);
  sesCal('git', .25, a.renk);
  return y;
}
const yumurtaYeri = y => [y.i % NX + .5 + y.ox, (y.i / SY) | 0, ((y.i / NX) | 0) % NZ + .5 + y.oz];
function yumurtaAdim() {
  for (let n = yumurtalar.length - 1; n >= 0; n--) {
    const y = yumurtalar[n], i = y.i;
    y.yas++;
    if (!ic[i] || g[i] !== HAVA || !DOLU[g[i - SY]]) { yumurtalar.splice(n, 1); continue; }      // kırıldı
    if (y.yas < YUMURTA_CIK) continue;
    const p = yumurtaYeri(y), suru = yuruyenler.filter(c => c.tur === Y_TAVUK);
    if (suru.length < 6 && suru.some(c => c.yas >= YAS_YAVRU[Y_TAVUK] && Math.abs(c.x - p[0]) + Math.abs(c.z - p[2]) <= 12)) {
      const c = yuruyenYap(Y_TAVUK, i % NX, (i / SY) | 0, ((i / NX) | 0) % NZ);
      c.yas = 0; yuruyenler.push(c);
      if (gece > .6) { c.durum = D_UYU; c.sure = 300; }      // gece çıkan civciv öbürleri gibi uyur
      for (let q = 0; q < 6; q++) tozEkle(T_PARILTI, p[0] + (rnd() - .5) * .3, p[1] + .1 + rnd() * .3, p[2] + (rnd() - .5) * .3, (rnd() - .5) * .02, .012 + rnd() * .02, (rnd() - .5) * .02, 30 + rnd() * 20, .07);
      sesCal('git', .3);
      yumurtalar.splice(n, 1);
    } else if (y.yas > YUMURTA_CIK * 3) yumurtalar.splice(n, 1);
  }
}

/* Saniyede bir: çiftler, evler, bebekler, yavrular */
let kediSayac = 0, yasamSay = 0, yemek = 0, tokluk = 0, ekmekYarim = 0;
function yasamAdim() {
  yasamSay++;
  const kisi = yuruyenler.filter(c => c.tur === Y_KOYLU && !c.ben);      // oyuncunun karakteri köy halkından sayılmaz
  // Köy ambardan yer: kişi başı kırk beş saniyede bir erzak. Ambar boşalırsa kimse aç kalmaz; yalnızca bebek olmaz.
  // 1.2: ambarda ekmek varsa önce o yenir; bir ekmek iki öğün doyurur. Şölenden sonra köy bir süre tok kalır.
  if (tokluk > 0) tokluk--; else yemek += kisi.length;
  if (yemek >= 45) { yemek -= 45; if (ekmekYarim) ekmekYarim = 0; else if (ekmekAmbar > 0) { ekmekAmbar--; ekmekYarim = 1; } else if (erzak > 0) erzak--; }
  yumurtaAdim();
  kovanAdim();      // 1.2: arılar bal yapar
  // 1.0: kırkılan koyunun yünü dört dakikada yeniden uzar
  for (const c of yuruyenler) if (c.tur === Y_KOYUN && c.yun !== undefined && c.yun < 1) c.yun = Math.min(1, c.yun + 1 / 240);
  // 1.1: sağılan ineğin sütü üç dakikada yeniden dolar; evi olan oyuncuya bir kedi gelir
  for (const c of yuruyenler) if (c.tur === Y_INEK && c.sut !== undefined && c.sut < 1) c.sut = Math.min(1, c.sut + 1 / 180);
  kediSayac = benEv ? kediSayac + 1 : 0;      // kedi, ev edinildikten yarım dakika kadar sonra gelir; sen yatarken ya da otururken gelmez
  if (kediSayac >= 30 && yasamSay % 15 === 0 && !kediBul() && benBul() && !(kontrol && (kontrol.otur || kontrol.uyku)) && rnd() < .5 && kediYarat()) { olay(K_KEDI); bildir('Evine bir kedi yerleşti. Evinin çevresinde dolaşır, geceleri içeride uyur; E ile seversin.', 'Kedi'); }
  // Kışın köylüler ambardaki yünden atkı örer: üç saniyede bir kişi, kişi başı bir yün (baharda çıkarırlar)
  if (mevsim === 3 && yunAmbar > 0 && yasamSay % 3 === 0) { const c = kisi.find(o => !o.atki); if (c) { c.atki = 1 + c.kimlik % 6; yunAmbar--; } }
  for (const c of kisi) if (c.es && !kisi.some(o => o.kimlik === c.es)) c.es = 0;      // eşi artık yok
  // Çift: aynı evde yaşayan, eşi olmayan bir erkekle bir kadın
  for (const k of kisi) {
    if (k.cins !== 1 || k.es || k.yas < YAS_ERGEN || !k.ev) continue;
    const e = kisi.find(o => o.cins === 0 && !o.es && o.yas >= YAS_ERGEN && o.ev === k.ev && !akraba(o, k));
    if (!e) continue;
    k.es = e.kimlik; e.es = k.kimlik; k.kalp = e.kalp = 260;
    k.dogum = Math.max(k.dogum, 60 * (70 + rnd() * 60));
  }
  // Evsiz ya da kalabalık evde kalan bekâr yetişkin, boş yatağı olan bir ev arar
  if (yasamSay % 5 === 0) for (const c of kisi) {
    if (c.yas < YAS_ERGEN || c.es || c.kontrollu) continue;
    const r = c.ev ? yapilar.find(y => y.id === c.ev) : null;
    if (r && kisi.filter(o => o.ev === c.ev && o.yas >= YAS_ERGEN).length <= (YAPI_T[r.k].yatak || 0)) continue;
    const eski = r ? c.ev : 0;
    evAta(c);
    if (!c.ev) c.ev = eski;
  }
  // Bebek: çift yan yanayken, ambarda erzak varken, köyde yer varken
  for (const k of kisi) {
    if (k.cins !== 1 || !k.es || k.yas >= YAS_YASLI) continue;
    if (k.dogum > 0) { k.dogum -= 60; continue; }
    const e = kisi.find(o => o.kimlik === k.es);
    if (!e || k.kontrollu || e.kontrollu) continue;
    if (kisi.length >= EN_KOYLU || erzak < BEBEK_ERZAK || gece > .5 || kisi.filter(o => o.anne === k.kimlik && o.yas < YAS_ERGEN).length >= 2) { k.dogum = 600; continue; }
    if (Math.abs(k.x - e.x) + Math.abs(k.z - e.z) > 3 || Math.abs(k.y - e.y) > 1) {
      // Önce buluşsunlar
      if (k.durum !== D_UYU && e.durum !== D_UYU && k.durum !== D_CALIS && !(k.hed && k.hed.tip === 'bulus')) yurGit(k, yurI(e), true, { tip: 'bulus', o: e });
      k.dogum = 180;
      continue;
    }
    if (!bebekKoy(k, e)) k.dogum = 300;
  }
  if (yasamSay % 10 === 0) yavruBak();
  if (yasamSay % 30 === 0 && rnd() < .3) yeniGelenBak(kisi);
}
