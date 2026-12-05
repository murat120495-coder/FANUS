/* ---------- 1.5: Yaz günleri ve plaj ----------
   Yazın, güneşli bir gündüz köylüler kumsala iner: boş bir şezlong varsa ona uzanır (güneş gözlüğüyle), yoksa ya denize girip kıyıya
   yakın yüzer, ya da kumda havlusunu serip güneşlenir. Çocuklar suyun yakınında kumdan kale yapar; arada bir onlar da yüzer.
   Kumdan kaleyi yağmur ya da (denize bitişikse) bir dalga yıkar. Yüzen köylü akşam olunca, yağmur ya da fırtına başlayınca sudan çıkar. */
const EN_KUMKALE = 3, EN_YUZEN = 5, EN_GUNESLENEN = 4;
let kaleSon = -1e9;      // en son kale yapıldığı an: bir sonrakine yarım dakika ara
const HAVLU_R = [[226, 84, 76], [64, 136, 208], [246, 196, 64], [84, 172, 116], [236, 132, 176]];
// Yaz mı, gündüz mü, hava açık mı: plaj günü
const plajGunu = () => mevsimW[1] > .5 && gece < .22 && !yagiyordu && firtinaK < .1;
const yolaKoy = (c, yol, hed) => { c.yol = yol; c.hed = hed; c.durum = D_GEZ; c.poz = null; return true; };
// j'den r küp içinde (yatayda; aynı katta ya da bir iki kat aşağıda) suyun yüzü var mı
function kiyiYakin(j, r) {
  const x = j % NX, z = ((j / NX) | 0) % NZ, y = (j / SY) | 0;
  for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
    if (dx * dx + dz * dz > r * r + 1) continue;
    const xx = x + dx, zz = z + dz;
    if (xx < 1 || xx > NX - 2 || zz < 1 || zz > NZ - 2) continue;
    for (let dy = -2; dy <= 0; dy++) { const k = (y + dy) * SY + zz * SZ + xx; if (derinSu(k) && yurGecer(g[k + SY])) return true; }
  }
  return false;
}
// Kumsalda durulan j küpünden suya giriş: bitişikte, yüzü açık su (aynı katta ya da bir iki kat aşağıda; yoksa −1)
function yuzmeGiris(j) {
  for (let q = 0; q < 4; q++) {
    const n = j + YAN[q];
    for (const w of [n - SY, n - 2 * SY, n]) if (derinSu(w) && yurGecer(g[w + SY]) && (w !== n - 2 * SY || yurGecer(g[n - SY]))) return w;
  }
  return -1;
}
const yuzenSay = () => yuruyenler.reduce((n, o) => n + (o.yuz || (o.hed && o.hed.tip === 'yuz') ? 1 : 0), 0);
function yuzmeIsi(c) {
  if (yuzenSay() >= EN_YUZEN) return false;
  const yol = yolAra(c, j => g[j - SY] === KUM && yuzmeGiris(j) >= 0);
  return !!yol && yolaKoy(c, yol, { tip: 'yuz' });
}
// Suya girer: yanındaki derin suyun yüzüne
function yuzBasla(c) {
  const j = yurI(c), w = yuzmeGiris(j);
  if (w < 0) return;
  c.yuz = { t: 900 + (rnd() * 1200 | 0), x0: c.x, y0: c.y, z0: c.z, j, bekle: 30 };
  c.yon = Math.atan2(((w / NX) | 0) % NZ - c.z, w % NX - c.x);
  c.x = w % NX; c.z = ((w / NX) | 0) % NZ; c.y = (w / SY) | 0;
  c.durum = D_YUZ; c.sure = 99999; c.poz = null; c.yol = null;
  for (let q = 0; q < 10; q++) tozEkle(T_SICRAMA, c.x + .5 + (rnd() - .5) * .6, c.y + .9, c.z + .5 + (rnd() - .5) * .6, (rnd() - .5) * .06, .05 + rnd() * .05, (rnd() - .5) * .06, 18 + rnd() * 12, .09);
  sesCal('sicra', .4); olay(K_PLAJ);
}
// Yüzen köylünün adımı: arada bir yanındaki su küpüne geçer (girdiği yerden en çok beş küp açılır); süresi dolunca girdiği yere döner, çıkar
function yuzAdim(c) {
  const y = c.yuz, i = yurI(c);
  if (g[i] !== SU || !yurGecer(g[i + SY])) { if (g[i + SY] === SU) c.y++; else { yuzBitir(c); return; } }
  if (gece > .25 || yagiyordu || firtinaK > .15) y.t = Math.min(y.t, 0);      // akşam, yağmur, fırtına: kıyıya döner
  y.t--;
  if (rnd() < .03) tozEkle(T_SICRAMA, c.fx + Math.cos(c.fyon) * .5 + (rnd() - .5) * .3, c.fy + .9, c.fz + Math.sin(c.fyon) * .5 + (rnd() - .5) * .3, (rnd() - .5) * .04, .04 + rnd() * .03, (rnd() - .5) * .04, 16 + rnd() * 8, .07);
  if (--y.bekle > 0) return;
  y.bekle = 36 + (rnd() * 40 | 0);
  if (y.t <= 0) {
    // Dönüş: girdiği kıyıya bitişikse çıkar, değilse ona bir küp yaklaşır
    if (Math.abs(c.x - y.x0) + Math.abs(c.z - y.z0) <= 1) { yuzBitir(c); return; }
    let iyi = -1, iyiU = 1e9;
    for (let q = 0; q < 4; q++) { const n = i + YAN[q]; if (g[n] === SU && yurGecer(g[n + SY])) { const u = (n % NX - y.x0) ** 2 + (((n / NX) | 0) % NZ - y.z0) ** 2; if (u < iyiU) { iyiU = u; iyi = n; } } }
    if (iyi < 0 || y.t < -900) { yuzBitir(c); return; }
    c.yon = Math.atan2(((iyi / NX) | 0) % NZ - c.z, iyi % NX - c.x); c.x = iyi % NX; c.z = ((iyi / NX) | 0) % NZ;
    return;
  }
  const d0 = rs() & 3;
  for (let k = 0; k < 4; k++) {
    const q = (k + d0) & 3, n = i + YAN[q], nx = n % NX, nz = ((n / NX) | 0) % NZ;
    if (g[n] !== SU || !yurGecer(g[n + SY]) || Math.max(Math.abs(nx - y.x0), Math.abs(nz - y.z0)) > 5) continue;
    if (yuruyenler.some(o => o !== c && o.x === nx && o.z === nz && o.y === c.y)) continue;
    c.yon = Math.atan2(YON_Z[q], YON_X[q]); c.x = nx; c.z = nz;
    return;
  }
}
// Sudan çıkar: girdiği kıyıya (orası kapandıysa yakında durulacak bir yere)
function yuzBitir(c) {
  const y = c.yuz;
  c.yuz = null; c.durum = D_DUR; c.sure = 60; c.yol = null; c.hed = null;
  if (!y) return;
  const j = y.y0 * SY + y.z0 * SZ + y.x0;
  if (durulur(j, 2)) { c.x = y.x0; c.y = y.y0; c.z = y.z0; }
  else { const k = yerBul(c.x, c.z, c.y + 1, 2); if (k > 0) { c.x = k % NX; c.y = (k / SY) | 0; c.z = ((k / NX) | 0) % NZ; } }
  for (let q = 0; q < 8; q++) tozEkle(T_SICRAMA, c.fx + (rnd() - .5) * .5, c.fy + .5 + rnd() * .8, c.fz + (rnd() - .5) * .5, (rnd() - .5) * .03, -.01, (rnd() - .5) * .03, 18 + rnd() * 10, .06);
}
// Havlu: kumda, yanında bir boş kum küpü daha (başı oraya uzanır). Yönü (0–3) ya da −1.
// Havlu serilmiş (ya da serilecek) küp; kumdan kale yapılan küp de dolu sayılır (kale havlunun üstüne konmasın, havlu kalenin yerine serilmesin)
const havluDolu = j => yuruyenler.some(o => o.kale === j || ((o.durum === D_GUNES || (o.hed && o.hed.tip === 'gunes')) && (yurI(o) === j || o.havluBas === j || (o.yol && o.yol.length && o.yol[o.yol.length - 1] === j))));
function havluYonu(j) {
  if (havluDolu(j)) return -1;
  for (let q = 0; q < 4; q++) { const n = j + YAN[q]; if (yurGecer(g[n]) && g[n - SY] === KUM && yurGecer(g[n + SY]) && !havluDolu(n)) return q; }
  return -1;
}
function gunesIsi(c) {
  if (yuruyenler.reduce((n, o) => n + (o.durum === D_GUNES || (o.hed && o.hed.tip === 'gunes') ? 1 : 0), 0) >= EN_GUNESLENEN) return false;
  const yol = yolAra(c, j => g[j - SY] === KUM && kiyiYakin(j, 4) && havluYonu(j) >= 0);
  return !!yol && yolaKoy(c, yol, { tip: 'gunes' });
}
function gunesVardi(c) {
  const j = yurI(c), q = havluYonu(j);
  if (q < 0) return;
  c.durum = D_GUNES; c.sure = 1500 + (rnd() * 1500 | 0); c.havlu = 1 + ((rnd() * HAVLU_R.length) | 0); c.havluBas = j + YAN[q];
  c.yon = Math.atan2(-YON_Z[q], -YON_X[q]);      // başı yandaki küpe uzanır
  olay(K_PLAJ);
}
// En yakın boş şezlong
function sezlongAra(c, uzak) {
  let iyi = null, iyiU = uzak * uzak;
  for (const o of nesneler) {
    const T = ESYA_T[o.k];
    if (!T.uzan || o.ozel) continue;
    const u = (o.x - c.x) ** 2 + (o.z - c.z) ** 2 + (o.y - c.y) ** 2 * 4;
    if (u >= iyiU) continue;
    const p = nesneNokta(o, T.otur[0]);
    if (!pozDolu(c, p)) { iyi = { o, p }; iyiU = u; }
  }
  return iyi;
}
// Yetişkin köylü plaja: önce şezlong, yoksa yüzmeye ya da güneşlenmeye. Bir şey bulduysa true.
function plajIsi(c) {
  if (c.plajYok && ctik < c.plajYok) return false;
  const sz = sezlongAra(c, 40);
  if (sz && yurGit(c, sz.o.y * SY + Math.floor(sz.p[2]) * SZ + Math.floor(sz.p[0]), true, { tip: 'otur', o: sz.o, p: sz.p, plaj: 1 })) return true;
  if ((rnd() < .6 && yuzmeIsi(c)) || gunesIsi(c) || yuzmeIsi(c)) return true;
  c.plajYok = ctik + 60 * 60;      // yakında kumsal yok: bir dakika sormaz
  return false;
}

/* Kumdan kale: çocuk suyun yakınında, kumda oturup yapar (yedi sekiz saniye); bitince orada bir kale eşyası durur. */
const kaleSay = () => nesneler.reduce((n, o) => n + (ESYA_T[o.k].kumkale ? 1 : 0), 0);
function kaleYonu(j) {
  const d0 = (j * 7) & 3;
  for (let k = 0; k < 4; k++) {
    const q = (k + d0) & 3, n = j + YAN[q], nx = n % NX, nz = ((n / NX) | 0) % NZ;
    if (!yurGecer(g[n]) || g[n - SY] !== KUM || !yurGecer(g[n + SY]) || g[n] === EKIN) continue;
    if (havluDolu(n) || yuruyenler.some(o => o.x === nx && o.z === nz && Math.abs(o.y - ((n / SY) | 0)) <= 1)) continue;      // 1.5: güneşlenenin havlusuna (başının uzandığı küp de) kale yapılmaz
    let yakin = false;
    for (const o of nesneler) if (ESYA_T[o.k].kumkale && Math.abs(o.x - nx) <= 1 && Math.abs(o.z - nz) <= 1) { yakin = true; break; }
    if (!yakin) return q;
  }
  return -1;
}
function kumKaleIsi(c) {
  if ((c.plajYok && ctik < c.plajYok) || ctik - kaleSon < 60 * 30 || kaleSay() >= EN_KUMKALE || yuruyenler.some(o => o.durum === D_KALE || (o.hed && o.hed.tip === 'kale'))) return false;
  const yol = yolAra(c, j => g[j - SY] === KUM && kiyiYakin(j, 3) && kaleYonu(j) >= 0);
  if (!yol) { c.plajYok = ctik + 60 * 60; return false; }
  return yolaKoy(c, yol, { tip: 'kale' });
}
function kaleVardi(c) {
  const j = yurI(c), q = kaleYonu(j);
  if (q < 0) return;
  c.kale = j + YAN[q]; c.durum = D_KALE; c.sure = 480; c.yon = Math.atan2(YON_Z[q], YON_X[q]);
}
// Yaparken: kum serpilir; sonunda kale eşyası konur
function kaleIsle(c) {
  const n = c.kale;
  if (!n) return;
  const x = n % NX + .5, y = (n / SY) | 0, z = ((n / NX) | 0) % NZ + .5;
  if (c.sure % 45 === 0) { sesCal('kum', .18); for (let q = 0; q < 3; q++) tozEkle(T_KIRINTI, x + (rnd() - .5) * .4, y + .15, z + (rnd() - .5) * .4, (rnd() - .5) * .03, .03 + rnd() * .03, (rnd() - .5) * .03, 30 + rnd() * 20, .045, KR_KUM); }
  if (c.sure === 20) {
    c.kale = 0;
    if (!yurGecer(g[n]) || g[n - SY] !== KUM || havluDolu(n) || yuruyenler.some(o => o !== c && yurI(o) === n)) return;      // bu arada oraya biri uzandıysa ya da geldiyse kale olmaz
    if (g[n] !== HAVA) { g[n] = HAVA; d[n] = 0; }      // kumun üstündeki ot ya da kar kalkar
    const o = nesneKoy(ESYA_NO.kumkale, n % NX, y, ((n / NX) | 0) % NZ, rs() & 3, 0);
    if (o) { kaleSon = ctik; olay(K_KUMKALE); sesCal('kum', .4); c.selam = 70; for (let q = 0; q < 8; q++) tozEkle(T_PARILTI, x + (rnd() - .5) * .7, y + .3 + rnd() * .6, z + (rnd() - .5) * .7, 0, .012 + rnd() * .01, 0, 30 + rnd() * 20, .07); }
  }
}
// Kale yıkılır: kum kırıntıları saçılır. dalga: denizden gelen bir dalganın serpintisi önce vurur.
function kaleYik(o, dalga) {
  const x = o.x + .5, y = o.y, z = o.z + .5;
  if (dalga) {
    const a = dalga;
    for (let q = 0; q < 16; q++) tozEkle(T_SICRAMA, x + a[0] * (.9 + rnd() * .4) + (rnd() - .5) * .8, y + .1 + rnd() * .3, z + a[1] * (.9 + rnd() * .4) + (rnd() - .5) * .8, -a[0] * (.03 + rnd() * .04), .07 + rnd() * .06, -a[1] * (.03 + rnd() * .04), 22 + rnd() * 14, .1);
    sesCal('dalga', .45);
  }
  nesneKaldir(o);
  for (let q = 0; q < 14; q++) tozEkle(T_KIRINTI, x + (rnd() - .5) * .7, y + .1 + rnd() * .5, z + (rnd() - .5) * .7, (rnd() - .5) * .05, .02 + rnd() * .04, (rnd() - .5) * .05, 40 + rnd() * 30, .05, KR_KUM);
  sesCal('kum', .35); kirli = true;
}
// Kalenin denize bakan yanı: [dx, dz] (bitişikte, aynı katta ya da bir kat aşağıda deniz suyu); yoksa null
function kaleDeniz(o) {
  const i = o.y * SY + o.z * SZ + o.x;
  for (let q = 0; q < 4; q++) { const n = i + YAN[q]; if (derinSu(n) || derinSu(n - SY)) return [YON_X[q], YON_Z[q]]; }
  return null;
}
let plajSay = 0;
function plajAdim() {
  if (++plajSay < 30) return;
  plajSay = 0;
  for (const o of nesneler.slice()) {
    if (!ESYA_T[o.k].kumkale) continue;
    // Yağmur yağan bir bulutun altındaysa ıslanıp çöker; denize bitişikse arada bir bir dalga vurur
    if (bulutlar.some(c => c.yag > 0 && !c.kar && (c.x - o.x - .5) ** 2 + (c.z - o.z - .5) ** 2 < (c.r + .8) ** 2) && rnd() < .2) { kaleYik(o, null); continue; }
    const yan = kaleDeniz(o);
    if (yan && rnd() < .008) kaleYik(o, yan);
  }
}
