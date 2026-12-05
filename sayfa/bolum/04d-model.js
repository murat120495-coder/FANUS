/* ---------- Çizim: canlıların gövdeleri, bulutlar, parçacıklar ---------- */
const YENGEC_M = .85;      // yengecin ölçeği (1.6.1: 1,5'ten küçüldü; köylünün yanında kocaman duruyordu)
const BALIK_R = [[[240, 130, 50], [250, 236, 214], [226, 96, 40]], [[66, 140, 214], [220, 236, 246], [40, 100, 180]], [[246, 204, 64], [252, 244, 210], [230, 150, 40]], [[226, 84, 96], [250, 222, 220], [190, 56, 76]]];
const KELEBEK_R = [[[240, 140, 40], [226, 96, 30]], [[70, 150, 235], [48, 108, 210]], [[250, 246, 230], [244, 224, 146]], [[236, 120, 190], [170, 110, 220]]];
const TEN_R = [[238, 194, 154], [218, 164, 122], [176, 122, 84]], SAC_R = [[72, 50, 36], [36, 32, 32], [156, 104, 52], [196, 196, 190]];
const GIYSI_R = [[198, 76, 68], [68, 120, 192], [90, 152, 86], [224, 174, 64], [142, 98, 180], [72, 162, 162]], PANTOLON_R = [[70, 76, 104], [96, 74, 54], [60, 66, 72]];
const YUN_R = [[244, 240, 230], [232, 222, 204], [250, 248, 244], [226, 228, 232], [240, 232, 216], [74, 66, 62]];
const TAVUK_R = [[248, 246, 240], [176, 112, 64], [248, 246, 240], [60, 54, 52], [214, 170, 110], [248, 246, 240]];
const KUS_R = [[[70, 130, 210], [240, 214, 90]], [[196, 84, 60], [110, 80, 66]], [[240, 204, 70], [120, 110, 60]], [[150, 150, 158], [236, 236, 232]]];
const HASIR = [222, 190, 110], SARI = [240, 180, 50], KIZIL = [214, 50, 44], GOZ = [28, 26, 30];
// Oyuncunun kendi karakteri: turuncu gömlek, sırt çantası, kırmızı atkı, tüylü yeşil şapka (köylülerden bir bakışta ayrılır)
const KOVA_R = [138, 100, 64], KOVA_DEMIR = [96, 99, 106], KOVA_SU = [79, 180, 222];      // 1.4: köylünün su kovası
const BEN_GIYSI = [232, 126, 48], BEN_IKINCI = [46, 92, 110], BEN_PANT = [58, 62, 84], BEN_CANTA = [124, 86, 54], BEN_BATTANIYE = [218, 202, 164], BEN_ATKI = [206, 58, 50], BEN_SAPKA = [70, 130, 78];
let onizle = null;      // yerleştirilecek eşyanın, yapının ya da elde taşınan canlının önizlemesi (araçlar her karede yazar)
let sonZs = 0;
let kd = 0, kdAlfa = 255;      // kdAlfa < 255: kutu yarı saydam çizilir (elek deseniyle) ve gölge düşürmez
function KD(cx, cy, cz, ax, ay, az, bx, by, bz, ex, ey, ez, r, gg, b, isi, tur) {
  if (kd < KUTU_D_EN) { kutuYaz(kutuDF, kutuDU, kd++, cx, cy, cz, ax, ay, az, bx, by, bz, ex, ey, ez, r, gg, b, 0, 0, isi, tur); if (kdAlfa < 255) kutuDU[(kd - 1) * KUTU_B + 51] = kdAlfa; }
}
// Yapıştırılacak kalıbın önizlemesi: dışı görünen küpleri (en çok 900) ve eşyaları. Dolu yere denk gelen küp kırmızı (oraya konmaz).
function alanCiz(q) {
  const c = q.hayalet.alan, s = c.s, h = s.hucre;
  let say = 0;
  for (const n of c.yuzey) {
    if (say++ >= 900) break;
    const x = q.x + h[n], y = q.y + h[n + 1], z = q.z + h[n + 2], i = y * SY + z * SZ + x;
    const bos = x > 0 && x < NX - 1 && y > 0 && y < NY - 1 && z > 0 && z < NZ - 1 && ic[i] === 1 && kupBos(g[i]), r = bos ? turRenk(h[n + 3], h[n + 4]) : [232, 72, 62];
    KD(x + .5, y + .5, z + .5, .47, 0, 0, 0, .47, 0, 0, 0, .47, r[0], r[1], r[2], bos ? 16 : 80, 0);
  }
  for (const [k, x, y, z, yon] of s.esya) esyaKutular(k, q.x + x, q.y + y, q.z + z, yon, (cx, cy, cz, hx, hy, hz, r, gg, b, isi, mat) => KD(cx, cy, cz, hx, 0, 0, 0, hy, 0, 0, 0, hz, r, gg, b, 16, mat));
}
// Konacak merdivenin, çatı küpünün ya da kapının önizlemesi (q.hayalet: tür, çeşit, yön kodu). Konamıyorsa kırmızı.
function hayaletBlok(q) {
  const { t, v, kod } = q.hayalet, y = q.y, cx = q.x + .5, cz = q.z + .5, ux = kod === 2 ? -1 : kod === 3 ? 1 : 0, uz = kod === 0 ? -1 : kod === 1 ? 1 : 0;
  const R3 = (r, gg, b) => q.olur ? [r, gg, b] : [232, 72, 62], isi = q.olur ? 22 : 90;
  if (t === MERDIVEN) {
    const R = MERDIVEN_R[(v >> 2) & 3], a = R3(R[0], R[1], R[2]), b = R3(R[3], R[4], R[5]);
    KD(cx, y + .22, cz, .5, 0, 0, 0, .22, 0, 0, 0, .5, a[0], a[1], a[2], isi, R[6]);
    KD(cx + ux * .23, y + .47, cz + uz * .23, ux ? .27 : .5, 0, 0, 0, .03, 0, 0, 0, uz ? .27 : .5, b[0], b[1], b[2], isi, R[6]);
    KD(cx - ux * .25, y + .72, cz - uz * .25, ux ? .25 : .5, 0, 0, 0, .22, 0, 0, 0, uz ? .25 : .5, a[0], a[1], a[2], isi, R[6]);
    KD(cx - ux * .25, y + .97, cz - uz * .25, ux ? .25 : .5, 0, 0, 0, .03, 0, 0, 0, uz ? .25 : .5, b[0], b[1], b[2], isi, R[6]);
  } else if (t === YARIM) {
    // Yarım küp: alt ya da üst yarı; iki yarım birleşecekse tam küp (ust 2)
    const ust = q.hayalet.ust, c = q.olur ? turRenk(YARIM, v) : [232, 72, 62];
    KD(cx, y + (ust === 2 ? .5 : ust ? .75 : .25), cz, .5, 0, 0, 0, ust === 2 ? .5 : .25, 0, 0, 0, .5, c[0], c[1], c[2], isi, 0);
  } else if (t === KAPI && (v & 12) === 8) {
    // Çit kapısı: iki direk, iki kuşak
    const fx = KAPI_ON[kod][0], fz = KAPI_ON[kod][1], rx = -fz, rz = fx, c = R3(172, 130, 86);
    for (const s of [-1, 1]) KD(cx + rx * s * .45, y + .5, cz + rz * s * .45, .065, 0, 0, 0, .5, 0, 0, 0, .065, c[0], c[1], c[2], isi, M_AHSAP);
    for (const h of [.28, .7]) KD(cx, y + h, cz, rx * .42, 0, rz * .42, 0, .05, 0, -fx * .03, 0, -fz * .03, c[0], c[1], c[2], isi, M_AHSAP);
  } else if (t === KAPI) {
    // Kanat ortada, ön yüze dik; yanlarda iki dikme
    const fx = KAPI_ON[kod][0], fz = KAPI_ON[kod][1], rx = -fz, rz = fx, boy = q.yuk >= 2 ? 1.9 : .9, c = R3(150, 104, 62), k2 = R3(92, 62, 40);
    KD(cx, y + boy / 2 + .01, cz, rx * .44, 0, rz * .44, 0, boy / 2, 0, -fx * .045, 0, -fz * .045, c[0], c[1], c[2], isi, M_AHSAP);
    for (const s of [-1, 1]) KD(cx + rx * s * .46, y + q.yuk / 2, cz + rz * s * .46, rx * .04, 0, rz * .04, 0, q.yuk / 2, 0, -fx * .09, 0, -fz * .09, k2[0], k2[1], k2[2], isi, M_AHSAP);
  } else {
    // Kiremit, saman: eğimin indiği yöne doğru inen ince bir levha
    const C = t === SAMAN ? [222, 188, 104] : [[196, 98, 70], [105, 120, 140], [133, 94, 71], [112, 138, 99]][(v >> 2) & 3], c = R3(C[0], C[1], C[2]);
    KD(cx, y + .5, cz, -uz * .5, 0, ux * .5, ux * .035, .035, uz * .035, -ux * .5, .5, -uz * .5, c[0], c[1], c[2], isi, t === SAMAN ? M_SAMAN : M_MAT);
  }
}

// Gövde parçası: o başlangıç noktası; R, U, F birim eksenler (sağ, yukarı, ileri; R × U = F); p merkezin yerel konumu, h yarı ölçüler
function parca(o, R, U, F, px, py, pz, hx, hy, hz, c, mat, isi) {
  KD(o[0] + R[0] * px + U[0] * py + F[0] * pz, o[1] + R[1] * px + U[1] * py + F[1] * pz, o[2] + R[2] * px + U[2] * py + F[2] * pz,
    R[0] * hx, R[1] * hx, R[2] * hx, U[0] * hy, U[1] * hy, U[2] * hy, F[0] * hz, F[1] * hz, F[2] * hz, c[0], c[1], c[2], isi || 0, mat || 0);
}
// Uzuv: p noktasından (omuz, kalça) aşağı sarkar; a kadar öne savrulur (a = π/2 yatay, π yukarı)
function uzuv(o, R, U, F, px, py, pz, a, boy, hx, hz, c, mat) {
  const ca = Math.cos(a), sa = Math.sin(a), b2 = boy / 2;
  const u0 = U[0] * ca - F[0] * sa, u1 = U[1] * ca - F[1] * sa, u2 = U[2] * ca - F[2] * sa;
  const e0 = F[0] * ca + U[0] * sa, e1 = F[1] * ca + U[1] * sa, e2 = F[2] * ca + U[2] * sa;
  KD(o[0] + R[0] * px + U[0] * py + F[0] * pz - u0 * b2, o[1] + R[1] * px + U[1] * py + F[1] * pz - u1 * b2, o[2] + R[2] * px + U[2] * py + F[2] * pz - u2 * b2,
    R[0] * hx, R[1] * hx, R[2] * hx, u0 * b2, u1 * b2, u2 * b2, e0 * hz, e1 * hz, e2 * hz, c[0], c[1], c[2], 0, mat || 0);
}
// Uzvun bir bölümü: p noktasından (omuz, kalça) sarkan uzvun t0..t1 arası; a kadar öne savrulur. ileri: uzvun kendi önüne doğru kaydırma (ayakkabının burnu).
function uzuvP(o, R, U, F, px, py, pz, a, t0, t1, hx, hz, c, mat, ileri) {
  const ca = Math.cos(a), sa = Math.sin(a), b2 = (t1 - t0) / 2, tm = (t0 + t1) / 2, il = ileri || 0;
  const u0 = U[0] * ca - F[0] * sa, u1 = U[1] * ca - F[1] * sa, u2 = U[2] * ca - F[2] * sa;
  const e0 = F[0] * ca + U[0] * sa, e1 = F[1] * ca + U[1] * sa, e2 = F[2] * ca + U[2] * sa;
  KD(o[0] + R[0] * px + U[0] * py + F[0] * pz - u0 * tm + e0 * il, o[1] + R[1] * px + U[1] * py + F[1] * pz - u1 * tm + e1 * il, o[2] + R[2] * px + U[2] * py + F[2] * pz - u2 * tm + e2 * il,
    R[0] * hx, R[1] * hx, R[2] * hx, u0 * b2, u1 * b2, u2 * b2, e0 * hz, e1 * hz, e2 * hz, c[0], c[1], c[2], 0, mat || 0);
}
// Yürüme canlandırmasının gücü (0–1). Yönetilen canlıda tuşa göre yumuşatılmış hız; öbürlerinde gideceği küpe uzaklık.
const yurHiz = c => c.kontrollu ? (c.kosar || 0) : Math.min(1, Math.hypot(c.x + .5 - c.fx, c.z + .5 - c.fz) * 3.2);
const koyult = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const AYAKKABI = [72, 52, 40], BEYAZ_K = [244, 240, 232], YANAK = [236, 150, 136], AGIZ = [150, 78, 66];

// Küçük küplerden kalp: başın üstünde yükselir, kendi ekseninde döner (çiftler buluşunca, bebek ya da yavru olunca)
function kalpCiz(x, y, z, zs, faz, guc) {
  for (let k = 0; k < 2; k++) {
    const t = (zs * .55 + k * .5 + faz) % 1, s = .036 * guc * (t < .15 ? t / .15 : 1 - (t - .15) * .6), a = zs * 2.2 + k * 2.4, c = Math.cos(a), n = Math.sin(a);
    const yy = y + t * .55, xx = x + Math.sin(t * 6 + k * 3) * .08, zz = z + Math.cos(t * 5 + k) * .08;
    const K = (u, v, hu, hv) => KD(xx + c * u * s, yy + v * s, zz + n * u * s, c * hu * s, 0, n * hu * s, 0, hv * s, 0, -n * .55 * s, 0, c * .55 * s, 236, 70, 104, 110, 0);
    K(-1, 2, .5, .5); K(1, 2, .5, .5); K(0, .5, 2.5, 1); K(0, -1, 1.5, .5); K(0, -2, .5, .5);
  }
}
// Yavrunun boyu: doğduğunda yarım, büyüdükçe tam
const yavruBoy = c => c.yas >= YAS_YAVRU[c.tur] ? 1 : .5 + .5 * c.yas / YAS_YAVRU[c.tur];

/* Köylü. Giysisi, teni ve saçı renk sayısından; tipi cinsinden, yaşından ve görünüşünden çıkar
   (0 hasır şapkalı çiftçi, 1 başörtülü ve önlüklü, 2 yelekli genç, 3 topuzlu ve elbiseli, 4 kasketli ak sakallı, 5 oğlan çocuk, 6 kız çocuk).
   Çocuk küçük doğar, büyüdükçe boyu uzar; başı gövdesine göre iridir. Yaşlının saçı ağarır. */
const YURUYEN_CIZ = [(c, zs) => koyluCiz(c, zs), (c, zs) => koyunCiz(c, zs), (c, zs) => tavukCiz(c, zs), (c, zs) => kopekCiz(c, zs), (c, zs) => inekCiz(c, zs), (c, zs) => atCiz(c, zs), (c, zs) => kediCiz(c, zs), (c, zs) => tavsanCiz(c, zs)];
const BEKCI_GIYSI = [46, 56, 92], BEKCI_IKINCI = [70, 82, 120], BEKCI_PANT = [36, 40, 58];
const ATKI_R = [[196, 62, 54], [64, 104, 178], [70, 142, 92], [226, 178, 58], [138, 84, 162], [230, 120, 60]];
function koyluCiz(c, zs) {
  const cy = Math.cos(c.fyon), sy = Math.sin(c.fyon), o = [c.fx, c.fy, c.fz], r = c.renk | 0;
  let F = [cy, 0, sy], U = [0, 1, 0];
  const R = [sy, 0, -cy];
  const cocuk = c.yas < YAS_ERGEN, yasli = c.yas >= YAS_YASLI, buyume = cocuk ? c.yas / YAS_ERGEN : 1;
  const tip = c.ben ? 7 : cocuk ? (c.cins ? 6 : 5) : c.cins ? (c.gor ? 3 : 1) : yasli ? 4 : c.gor ? 2 : 0;
  const m = cocuk ? .5 + .38 * buyume : c.cins ? .95 : 1, kb = cocuk ? 1.24 - .2 * buyume : 1, etekli = tip === 1 || tip === 3 || tip === 6;
  const bekci = c.meslek === 'bekci' && !c.ben;      // 1.6: gece bekçisinin lacivert üniforması
  const ten = TEN_R[r % 3], sac = yasli ? SAC_R[3] : SAC_R[(r * 7 + 1) % 3], giysi = c.ben ? BEN_GIYSI : bekci ? BEKCI_GIYSI : GIYSI_R[r % 6], ikinci = c.ben ? BEN_IKINCI : bekci ? BEKCI_IKINCI : GIYSI_R[(r + 2) % 6], pant = c.ben ? BEN_PANT : bekci ? BEKCI_PANT : cocuk ? PANTOLON_R[0] : PANTOLON_R[(r >> 1) % 3];
  const hiz = yurHiz(c), sal = Math.sin(c.faz) * .65 * hiz, d = c.durum, uyur = d === D_UYU, calis = d === D_CALIS && !uyur, vur_ = calis ? Math.sin(zs * 7 + c.faz) : 0;
  const gunes = d === D_GUNES && !c.kontrollu, yatar = uyur || gunes, yuzer = !!c.yuz && !c.kontrollu && !yatar;      // 1.5: havluda güneşlenir; denizde yüzer
  let bacakA = sal, bacakB = -sal, kolA = -sal * .8, kolB = sal * .8, kafa = 0, otur = 0, bas = 0, uzan = 0;
  if (calis) {
    // Tarlada: öne eğilir, çapayı kaldırıp indirir
    const eg = .22 - vur_ * .09, ce = Math.cos(eg), se = Math.sin(eg);
    U = [cy * se, ce, sy * se]; F = [cy * ce, -se, sy * ce];
    kolA = kolB = .95 + vur_ * .5; bacakA = .12; bacakB = -.16;
  }
  if (yatar) {
    // Yatar: baş −ileri yönünde, yüz yukarı. Güneşlenirken kolları başının altında.
    U = [-cy, 0, -sy]; F = [0, 1, 0];
    o[0] += cy * .86 * m; o[2] += sy * .86 * m; o[1] += .13;
    bacakA = bacakB = kolA = kolB = 0;
    if (gunes) kolA = kolB = 2.85;
  } else if (yuzer) { const t = zs * 3.2 + c.faz; kolA = 6.2832 - (t % 6.2832); kolB = 6.2832 - ((t + 3.1416) % 6.2832); bacakA = Math.sin(t * 2.4) * .3; bacakB = -bacakA; bas = Math.sin(t) * .22; }      // kulaç atar
  else if (d === D_KALE) { otur = 2; kolA = .95 + Math.sin(zs * 6 + c.faz) * .35; kolB = .95 - Math.sin(zs * 6 + c.faz + 1) * .35; }      // 1.5: kumda oturup kale yapar
  else if (d === D_OTUR) {
    otur = c.poz || c.binek ? 1 : 2; kolA = kolB = c.binek ? .9 : .4; bas = c.binek ? 0 : Math.sin(zs * .5 + c.faz) * .3;
    uzan = otur === 1 && !c.binek && c.pozO && ESYA_T[c.pozO.k] ? ESYA_T[c.pozO.k].uzan || 0 : 0;      // 1.4.1: şezlongda sırtlığa yaslanır
    if (uzan) { kolA = kolB = .12; bas = Math.sin(zs * .35 + c.faz) * .12; }
  }
  else if (d === D_OLTA) kolA = kolB = 1.15;
  else if (d === D_KONUS) { kolA = .5 + Math.sin(zs * 4 + c.faz) * .45; kolB = .2; kafa = Math.sin(zs * 3 + c.faz) * .025; bas = Math.sin(zs * 1.7 + c.faz) * .18; }
  else if (d === D_OTLA) kolA = kolB = .9 + Math.sin(zs * 5) * .25;
  else if (calis) bas = 0;
  else if (hiz < .05) bas = Math.sin(zs * .6 + c.faz * 3) * .42;                 // dururken çevresine bakınır
  if (c.selam > 0 && !uyur) { kolA = 2.7 + Math.sin(zs * 11) * .35; bas = 0; }
  if (c.balikEl > 0 && !uyur && !otur) { kolB = 2.55 + Math.sin(zs * 3 + c.faz) * .08; bas = 0; }      // 1.6: tuttuğu balığı kaldırıp gösterir
  if (c.mektupOku > 0 && !uyur) { kolA = kolB = 1.25; bas = Math.sin(zs * .9 + c.faz) * .06; kafa = -.02; }      // 1.6: mektup okur
  if (c.duduk > 0 && !uyur && !otur) { kolA = 2.45; bas = 0; }      // 1.6: bekçi düdük çalar
  if (c.itfaiye && !uyur && !otur) { if (c.serp > 0) { const t = c.serp / 26; kolA = kolB = .9 + Math.sin(t * Math.PI) * .9; bas = 0; } else kolB = .12 + Math.sin(c.faz) * .1; }      // 1.4: kovayla
  if (c.dans > 0 && !uyur && !otur) { const t = Math.sin(zs * 7 + c.faz); kolA = 2.3 + t * .5; kolB = 2.3 - t * .5; bas = t * .25; bacakA = t * .3; bacakB = -t * .3; o[1] += Math.abs(t) * .07 * m; }      // 1.2: dans
  if (c.binek) o[1] += 1.38;                                      // 1.1: atın sırtında, eyerin üstünde
  if (otur) o[1] -= (otur === 1 ? .6 : .5) * m;                 // kalça oturağın (ya da yerin) hizasına iner
  if (yuzer) {
    // 1.5: Yüzüstü yüzer: kalça suyun yüzünde, gövde öne yatık, baş sudan çıkar
    const ct = Math.cos(1.28), st = -Math.sin(1.28), h = .68 * m;
    o[1] = c.fy + .84 - h + Math.sin(zs * 2.1 + c.faz) * .025;
    const U2 = [U[0] * ct - F[0] * st, U[1] * ct - F[1] * st, U[2] * ct - F[2] * st], F2 = [F[0] * ct + U[0] * st, F[1] * ct + U[1] * st, F[2] * ct + U[2] * st];
    for (let q = 0; q < 3; q++) o[q] += (U[q] - U2[q]) * h;
    U = U2; F = F2;
  } else if (uzan) {
    // Kalçanın çevresinde arkaya yaslanır: gövde sırtlığa, bacaklar düz önde oturağa uzanır
    const ct = Math.cos(uzan), st = Math.sin(uzan), h = .68 * m;
    const U2 = [U[0] * ct - F[0] * st, U[1] * ct - F[1] * st, U[2] * ct - F[2] * st], F2 = [F[0] * ct + U[0] * st, F[1] * ct + U[1] * st, F[2] * ct + U[2] * st];
    for (let q = 0; q < 3; q++) o[q] += (U[q] - U2[q]) * h;
    U = U2; F = F2;
  }
  else if (!yatar) o[1] += Math.abs(Math.cos(c.faz)) * (c.kontrollu ? .012 : .02) * hiz * m;          // yürürken adım başına hafifçe yükselir
  const P = (px, py, pz, hx, hy, hz, renk, mat) => parca(o, R, U, F, px * m, py * m, pz * m, hx * m, hy * m, hz * m, renk, mat);
  const L = (px, py, pz, a, t0, t1, hx, hz, renk, mat, il) => uzuvP(o, R, U, F, px * m, py * m, pz * m, a, t0 * m, t1 * m, hx * m, hz * m, renk, mat, (il || 0) * m);
  // Bacaklar ve ayakkabılar
  const bacakR = etekli ? ten : pant, bacakM = etekli ? M_TEN : M_KUMAS;
  if (uzan) for (const s of [-1, 1]) { L(s * .1, .68, 0, 1.5708 - uzan, 0, .6, .085, .085, bacakR, bacakM); L(s * .1, .68, 0, 1.5708 - uzan, .58, .7, .086, .12, AYAKKABI, M_MAT, .035); }
  else if (otur === 1) for (const s of [-1, 1]) { L(s * .1, .68, 0, 1.5708, 0, .34, .085, .085, bacakR, bacakM); L(s * .1, .62, .3, 0, 0, .28, .08, .08, bacakR, bacakM); L(s * .1, .62, .3, 0, .28, .38, .086, .12, AYAKKABI, M_MAT, .035); }
  else if (otur === 2) for (const s of [-1, 1]) { L(s * .1, .68, 0, 1.45, 0, .52, .085, .085, bacakR, bacakM); L(s * .1, .68, 0, 1.45, .52, .64, .088, .1, AYAKKABI, M_MAT, .02); }
  else for (const [s, a] of [[-1, bacakA], [1, bacakB]]) { L(s * .1, .62, 0, a, 0, .51, .085, .085, bacakR, bacakM); L(s * .1, .62, 0, a, .5, .62, .09, .125, AYAKKABI, M_MAT, .035); }
  // Gövde
  P(0, .94, 0, .2, .32, .12, giysi, M_KUMAS);
  if (etekli) {
    // Etek: aşağı doğru genişler
    const boy = otur ? .16 : .3;
    if (uzan) L(0, .68, 0, 1.5708 - uzan, -.02, .36, .215, .1, giysi, M_KUMAS);      // yaslanınca etek dizlere uzanır
    else P(0, .62 - boy / 2 + .04, otur === 1 ? .1 : 0, .215, boy / 2 + .04, otur === 1 ? .2 : .135, giysi, M_KUMAS);
    if (!otur) P(0, .34, 0, .235, .07, .15, koyult(giysi, .9), M_KUMAS);
    if (tip === 1) { P(0, .78, .128, .14, .24, .012, BEYAZ_K, M_KUMAS); P(0, 1.07, .124, .09, .09, .008, BEYAZ_K, M_KUMAS); }
    else P(0, .7, 0, .207, .03, .127, koyult(ikinci, .85), M_KUMAS);
  } else {
    P(0, .68, 0, .205, .04, .125, koyult(pant, .72), M_MAT);                       // kemer
    if (tip === 0) for (const s of [-1, 1]) { P(s * .1, .98, .123, .022, .28, .006, AYAKKABI, M_MAT); P(s * .1, .98, -.123, .022, .28, .006, AYAKKABI, M_MAT); }
    else if (tip === 2 || tip === 4) { const y = koyult(ikinci, .62); for (const s of [-1, 1]) P(s * .13, .98, .122, .075, .27, .008, y, M_KUMAS); P(0, .98, -.122, .2, .27, .008, y, M_KUMAS); }
    else if (tip === 5) { P(0, .86, 0, .203, .035, .123, BEYAZ_K, M_KUMAS); P(0, 1.04, 0, .203, .035, .123, BEYAZ_K, M_KUMAS); }
    else if (tip === 7 && !uzan) {      // şezlongda yaslanınca çanta sırtında görünmez (sırtlığa gömülmesin)
      // Oyuncu: sırt çantası (kapağı ve üstünde dürülü battaniyesiyle), göğüste iki askı
      P(0, .98, -.2, .155, .2, .075, BEN_CANTA, M_KUMAS); P(0, 1.04, -.282, .1, .09, .012, koyult(BEN_CANTA, .8), M_KUMAS); P(0, 1.225, -.2, .17, .05, .062, BEN_BATTANIYE, M_KUMAS);
      for (const s of [-1, 1]) P(s * .11, .99, .123, .024, .27, .006, koyult(BEN_CANTA, .85), M_MAT);
    }
  }
  if (tip === 7) { P(0, 1.25, .012, .125, .04, .125, BEN_ATKI, M_KUMAS); P(.085, 1.13, .13, .04, .1, .012, BEN_ATKI, M_KUMAS); }      // atkı
  else if (c.atki) { const a = ATKI_R[(c.atki - 1) % ATKI_R.length]; P(0, 1.25, .012, .128, .045, .128, a, M_KUMAS); P(-.08, 1.12, .135, .042, .115, .014, a, M_KUMAS); P(-.08, 1.01, .136, .043, .01, .015, koyult(a, .8), M_KUMAS); }      // 1.0: kışın yünden örülmüş atkı
  else P(0, 1.245, .02, .09, .025, .1, etekli ? BEYAZ_K : koyult(giysi, 1.12), M_KUMAS);          // yaka
  // Kollar: kol ağzı giysi, bilek ve el ten
  for (const [s, a] of [[-1, kolA], [1, kolB]]) { L(s * .265, 1.24, 0, a, 0, .34, .066, .07, giysi, M_KUMAS); L(s * .265, 1.24, 0, a, .33, .5, .05, .054, ten, M_TEN); L(s * .265, 1.24, 0, a, .48, .57, .057, .062, ten, M_TEN); }
  // Baş: boyun ekseninde sağa sola döner
  const cb = Math.cos(bas), sb = Math.sin(bas), Rh = [R[0] * cb - F[0] * sb, R[1] * cb - F[1] * sb, R[2] * cb - F[2] * sb], Fh = [F[0] * cb + R[0] * sb, F[1] * cb + R[1] * sb, F[2] * cb + R[2] * sb];
  const mk = m * kb;      // baş: çocukta gövdeye göre iri; boyun hizasından yukarı doğru büyür
  const H = (px, py, pz, hx, hy, hz, renk, mat) => parca(o, Rh, U, Fh, px * mk, (1.3 + (py - 1.3) * kb + kafa) * m, pz * mk, hx * mk, hy * mk, hz * mk, renk, mat);
  P(0, 1.275, 0, .07, .03, .07, ten, M_TEN);
  H(0, 1.47, 0, .175, .17, .17, ten, M_TEN);
  for (const s of [-1, 1]) { H(s * .182, 1.46, -.01, .02, .04, .032, ten, M_TEN); H(s * .112, 1.415, .171, .026, .018, .005, YANAK, M_TEN); }
  H(0, 1.44, .18, .019, .022, .014, koyult(ten, .92), M_TEN);
  H(0, 1.385, .171, cocuk ? .03 : .038, .008, .005, AGIZ, M_MAT);
  // Gözler: arada bir kırpar; uyurken kapalıdır
  const kirp = uyur || ((zs * .31 + c.faz * .7) % 1) > .955;
  if (gunes || (uzan && mevsimW[1] > .5 && gece < .3)) { H(0, 1.49, .177, .155, .034, .008, [32, 32, 38], M_PARLAK); H(0, 1.52, .177, .03, .008, .008, [32, 32, 38], M_PARLAK); }      // 1.5: yazın güneş gözlüğü
  else for (const s of [-1, 1]) { H(s * .072, 1.49, .172, .024, kirp ? .006 : .03, .007, GOZ, M_MAT); if (!kirp) H(s * .066, 1.5, .178, .008, .009, .003, BEYAZ_K, M_MAT); }
  // Saç, şapka, sakal
  if (tip === 1) {
    H(0, 1.655, -.01, .192, .045, .192, ikinci, M_KUMAS); H(0, 1.48, -.172, .192, .16, .034, ikinci, M_KUMAS);
    for (const s of [-1, 1]) H(s * .183, 1.5, -.04, .022, .125, .13, ikinci, M_KUMAS);
    H(0, 1.615, .166, .13, .022, .018, sac, M_MAT); H(0, 1.3, .15, .05, .032, .03, ikinci, M_KUMAS);
  } else {
    H(0, 1.65, -.01, .185, .04, .185, sac, M_MAT); H(0, 1.5, -.167, .185, .13, .03, sac, M_MAT);
    for (const s of [-1, 1]) H(s * .178, 1.57, -.05, .02, .065, .12, sac, M_MAT);
    if (tip === 0 && !c.meslek) { H(0, 1.685, 0, .31, .018, .31, HASIR, M_SAMAN); H(0, 1.745, 0, .16, .055, .16, HASIR, M_SAMAN); H(0, 1.712, 0, .165, .018, .165, ikinci, M_KUMAS); }
    else if (tip === 2) H(0, 1.62, .15, .15, .03, .035, sac, M_MAT);
    else if (tip === 3) { H(0, 1.61, .155, .16, .03, .03, sac, M_MAT); H(0, 1.64, -.21, .085, .085, .07, sac, M_MAT); H(.13, 1.69, .09, .035, .03, .035, YANAK, M_YAPRAK); }
    else if (tip === 4) { const kasket = koyult(ikinci, .55); if (!c.meslek) { H(0, 1.685, -.02, .195, .035, .2, kasket, M_KUMAS); H(0, 1.66, .21, .14, .014, .07, kasket, M_KUMAS); } H(0, 1.36, .155, .12, .07, .035, BEYAZ_K, M_KUMAS); H(0, 1.425, .178, .075, .014, .008, BEYAZ_K, M_KUMAS); }
    else if (tip === 5) { H(0, 1.69, -.02, .19, .04, .195, ikinci, M_KUMAS); H(0, 1.665, .2, .13, .014, .07, koyult(ikinci, .8), M_KUMAS); H(0, 1.61, .15, .14, .025, .03, sac, M_MAT); }
    else if (tip === 7) {
      // Oyuncu: yeşil keçe şapka, yanında beyaz bir tüy
      H(0, 1.685, -.01, .2, .04, .2, BEN_SAPKA, M_KUMAS); H(0, 1.755, -.02, .15, .045, .16, BEN_SAPKA, M_KUMAS); H(0, 1.665, .19, .15, .014, .06, koyult(BEN_SAPKA, .85), M_KUMAS);
      H(.165, 1.81, -.06, .012, .095, .035, [246, 240, 224], M_KUMAS); H(0, 1.61, .15, .14, .025, .03, sac, M_MAT);
    }
    else if (tip === 6) {
      // Kız çocuk: kâkül, iki yanda kurdeleli örgü
      H(0, 1.61, .155, .16, .03, .03, sac, M_MAT);
      for (const s of [-1, 1]) { H(s * .22, 1.5, -.03, .045, .075, .05, sac, M_MAT); H(s * .225, 1.39, -.03, .034, .05, .04, sac, M_MAT); H(s * .205, 1.6, -.03, .034, .028, .04, ikinci, M_KUMAS); }
    }
  }
  if (c.itfaiye && !uyur && !otur) {
    // 1.4: kova: yürürken sağ elde; serperken iki elle önde. Doluysa ağzında su görünür.
    const atar = c.serp > 0, a = atar ? kolA : kolB, sx = atar ? 0 : .265, ey = 1.24 - Math.cos(a) * .55 - (atar ? .02 : .15), ez = Math.sin(a) * .55 + (atar ? .05 : 0);
    P(sx, ey, ez, .085, .095, .085, KOVA_R, M_AHSAP); P(sx, ey - .05, ez, .092, .018, .092, KOVA_DEMIR, M_PARLAK); P(sx, ey + .06, ez, .092, .018, .092, KOVA_DEMIR, M_PARLAK);
    if (c.kova) P(sx, ey + .096, ez, .07, .005, .07, KOVA_SU, M_PARLAK);
    if (!atar) P(sx, ey + .15, ez, .012, .055, .075, KOVA_DEMIR, M_PARLAK);
  }
  if (calis) {
    // Çapa: ellerden öne ve yere uzanan sap, ucunda demir ağız
    const a = kolA, ey = (1.24 - Math.cos(a) * .5) * m, ez = Math.sin(a) * .5 * m, uy = (.25 + vur_ * .35) * m, uzn = ez + .62 * m;
    const A0 = [o[0] + U[0] * (ey + .16 * m) + F[0] * (ez - .12 * m), o[1] + U[1] * (ey + .16 * m) + F[1] * (ez - .12 * m), o[2] + U[2] * (ey + .16 * m) + F[2] * (ez - .12 * m)];
    const B0 = [o[0] + U[0] * uy + F[0] * uzn, o[1] + U[1] * uy + F[1] * uzn, o[2] + U[2] * uy + F[2] * uzn];
    const hx = (B0[0] - A0[0]) / 2, hy = (B0[1] - A0[1]) / 2, hz = (B0[2] - A0[2]) / 2, L = Math.hypot(hx, hy, hz) || 1, n0 = hx / L, n1 = hy / L, n2 = hz / L;
    const k0 = R[1] * n2 - R[2] * n1, k1 = R[2] * n0 - R[0] * n2, k2 = R[0] * n1 - R[1] * n0;      // sapa ve sağa dik yön
    KD((A0[0] + B0[0]) / 2, (A0[1] + B0[1]) / 2, (A0[2] + B0[2]) / 2, R[0] * .017, R[1] * .017, R[2] * .017, hx, hy, hz, k0 * .017, k1 * .017, k2 * .017, 134, 98, 62, 0, M_AHSAP);
    if (c.ben && c.kontrollu && typeof elGozler !== 'undefined' && elGozler[elSecili] === 'kazma') KD(B0[0], B0[1], B0[2], R[0] * .028 * m, R[1] * .028 * m, R[2] * .028 * m, n0 * .03, n1 * .03, n2 * .03, k0 * .2, k1 * .2, k2 * .2, 150, 156, 164, 0, M_PARLAK);      // 1.5: kazmanın sivri başı
    else KD(B0[0] + k0 * .05, B0[1] + k1 * .05, B0[2] + k2 * .05, R[0] * .07 * m, R[1] * .07 * m, R[2] * .07 * m, n0 * .014, n1 * .014, n2 * .014, k0 * .06, k1 * .06, k2 * .06, 150, 156, 164, 0, M_PARLAK);
  }
  if (gunes && c.havlu) {
    // 1.5: Havlu: kumun üstünde, başın uzandığı yana doğru; ortasında açık bir şerit
    const HR = HAVLU_R[(c.havlu - 1) % HAVLU_R.length], hx = -Math.cos(c.fyon), hz = -Math.sin(c.fyon), cx = c.fx + hx * .42, cz = c.fz + hz * .42;
    KD(cx, c.fy + .012, cz, hx * .98, 0, hz * .98, 0, .012, 0, -hz * .42, 0, hx * .42, HR[0], HR[1], HR[2], 0, M_KUMAS);
    KD(cx, c.fy + .018, cz, hx * .98, 0, hz * .98, 0, .008, 0, -hz * .1, 0, hx * .1, 246, 242, 232, 0, M_KUMAS);
  }
  if (d === D_KALE && c.kale) {
    // 1.5: Yapılmakta olan kale: kum yığını yükselir, üstünde bir kule belirir
    const t = Math.min(1, 1 - (c.sure - 20) / 460), kx = c.kale % NX + .5, ky = (c.kale / SY) | 0, kz = ((c.kale / NX) | 0) % NZ + .5, w = .2 + .14 * t, hh = .03 + .1 * t;
    KD(kx, ky + hh, kz, w, 0, 0, 0, hh, 0, 0, 0, w, 222, 198, 140, 0, M_TAS);
    if (t > .5) KD(kx, ky + 2 * hh + .1 * (t - .5), kz, .1, 0, 0, 0, .1 * (t - .5) + .01, 0, 0, 0, .1, 228, 206, 150, 0, M_TAS);
  }
  if (!yatar && !calis && ((c.meslek === 'bekci' && c.devriye) || (c.ben && c.kontrollu && typeof elGozler !== 'undefined' && elGozler[elSecili] === 'fener'))) {      // 1.6: gece bekçisinin feneri
    // 1.5: Elde fener: sağ elden sarkar, camı ışır
    const a = kolB, hx = o[0] + R[0] * .265 * m + U[0] * 1.24 * m + (-U[0] * Math.cos(a) + F[0] * Math.sin(a)) * .56 * m, hy = o[1] + U[1] * 1.24 * m + (-U[1] * Math.cos(a) + F[1] * Math.sin(a)) * .56 * m, hz = o[2] + R[2] * .265 * m + U[2] * 1.24 * m + (-U[2] * Math.cos(a) + F[2] * Math.sin(a)) * .56 * m;
    KD(hx, hy - .04, hz, .008, 0, 0, 0, .04, 0, 0, 0, .008, 70, 72, 78, 0, M_PARLAK);
    KD(hx, hy - .1, hz, .065, 0, 0, 0, .018, 0, 0, 0, .065, 70, 72, 78, 0, M_PARLAK);
    KD(hx, hy - .2, hz, .052, 0, 0, 0, .085, 0, 0, 0, .052, 255, 226, 150, 230, 0);
    KD(hx, hy - .3, hz, .07, 0, 0, 0, .018, 0, 0, 0, .07, 70, 72, 78, 0, M_PARLAK);
  }
  if (c.balikEl > 0 && !uyur && !otur) {
    // 1.6: Elde balık: kuyruğundan tutulmuş, aşağı sarkar, çırpınır
    const a = kolB, ux = -U[0] * Math.cos(a) + F[0] * Math.sin(a), uy = -U[1] * Math.cos(a) + F[1] * Math.sin(a), uz = -U[2] * Math.cos(a) + F[2] * Math.sin(a);
    const hx = o[0] + (R[0] * .265 + U[0] * 1.24 + ux * .58) * m, hy = o[1] + (R[1] * .265 + U[1] * 1.24 + uy * .58) * m, hz = o[2] + (R[2] * .265 + U[2] * 1.24 + uz * .58) * m;
    const ya = c.fyon + 1.57 + Math.sin(zs * 9 + c.faz) * .35, ca = Math.cos(ya), sa = Math.sin(ya);
    KD(hx, hy - .03, hz, ca * .075, 0, sa * .075, 0, .035, 0, -sa * .012, 0, ca * .012, 84, 128, 166, 0, M_PARLAK);
    KD(hx, hy - .22, hz, ca * .068, 0, sa * .068, 0, .16, 0, -sa * .032, 0, ca * .032, 140, 182, 210, 0, M_PARLAK);
    KD(hx + ca * .03, hy - .26, hz + sa * .03, ca * .03, 0, sa * .03, 0, .1, 0, -sa * .034, 0, ca * .034, 228, 238, 244, 0, M_PARLAK);
    KD(hx - ca * .045, hy - .22, hz - sa * .045, ca * .02, 0, sa * .02, 0, .14, 0, -sa * .034, 0, ca * .034, 70, 110, 150, 0, M_PARLAK);
    KD(hx + ca * .02, hy - .34, hz + sa * .02, .014, 0, 0, 0, .014, 0, 0, 0, .014, 24, 28, 32, 0, 0);
  }
  if (c.meslek && !uyur && tip !== 1) {
    // 1.6: Meslek şapkası: postacının mavi, sarı şeritli kasketi; bekçinin lacivert, rozetli kasketi
    const ps = c.meslek === 'posta', sr = ps ? [54, 88, 160] : [38, 44, 70], kn = koyult(sr, .75);
    H(0, 1.69, -.02, .19, .042, .195, sr, M_KUMAS); H(0, 1.665, .2, .14, .014, .075, kn, M_KUMAS);
    if (ps) H(0, 1.668, -.02, .193, .012, .198, [238, 196, 64], M_KUMAS); else H(0, 1.7, .198, .03, .026, .008, [226, 196, 96], M_PARLAK);
  }
  if (c.meslek === 'posta' && !uyur) {
    // Postacının çantası: sol kalçada deri çanta, göğüste askısı; mektup taşırken çantadan zarflar görünür
    P(-.255, .8, .02, .055, .12, .15, [126, 82, 46], M_KUMAS); P(-.255, .91, .02, .058, .02, .155, [98, 62, 34], M_KUMAS);
    P(-.06, 1.0, .126, .028, .26, .006, [98, 62, 34], M_MAT); P(.07, 1.0, -.126, .028, .26, .006, [98, 62, 34], M_MAT);
    if (mektuplar.some(m => m.durum === M_CANTADA)) { P(-.255, .95, .0, .01, .045, .09, [250, 248, 240], M_MAT); P(-.255, .955, .06, .01, .04, .06, [246, 232, 210], M_MAT); }
  }
  if (c.duduk > 0 && !uyur) H(0, 1.385, .2, .014, .014, .045, [196, 200, 208], M_PARLAK);      // düdük
  if (c.mektupOku > 0 && !uyur) {
    // Okuduğu mektup: iki elinde, göğsünün önünde; üstünde satırlar
    P(0, 1.02, .4, .13, .16, .006, [252, 250, 244], M_MAT);
    for (let k = 0; k < 4; k++) P(-.01, 1.1 - k * .045, .408, .095, .006, .002, [120, 120, 130], M_MAT);
  }
  if (c.kizgin > 0 && !uyur) {
    // 1.6: Balığını martıya kaptıran köylü: başının üstünde kırmızı bir ünlem
    const yy = c.fy + (otur ? 1.6 : 2.12) * m + Math.sin(zs * 8) * .03;
    KD(c.fx, yy + .13, c.fz, .03, 0, 0, 0, .085, 0, 0, 0, .03, 226, 64, 52, 40, 0);
    KD(c.fx, yy - .03, c.fz, .03, 0, 0, 0, .03, 0, 0, 0, .03, 226, 64, 52, 40, 0);
  }
  if (c.kalp > 0 && !uyur) kalpCiz(c.fx, c.fy + (otur ? 1.5 : 2.02) * m, c.fz, zs, c.faz, Math.min(1, c.kalp / 40));
  if (c.ben && !c.kontrollu) {
    // Fanusa dışarıdan bakarken oyuncunun karakteri kolay bulunsun: başının üstünde dönen küçük, ışıltılı bir işaret
    const a = zs * 1.7, ca = Math.cos(a), sa = Math.sin(a), yy = c.fy + (uyur ? .95 : otur ? 1.72 : 2.24) + Math.sin(zs * 2.6) * .045;
    KD(c.fx, yy, c.fz, ca * .05, .05, sa * .05, -ca * .05, .05, -sa * .05, -sa * .05, 0, ca * .05, 250, 196, 60, 70, M_PARLAK);
  }
  if (uyur) {
    // Uykuda: başın üstünde yükselip kaybolan üç küçük kutu
    const bx = o[0] + U[0] * 1.5 * m, bz = o[2] + U[2] * 1.5 * m, by = o[1] + .3;
    for (let k = 0; k < 3; k++) { const t = (zs * .32 + k / 3 + c.faz) % 1, b = (.025 + t * .045) * (1 - t * t); KD(bx + Math.sin(t * 5 + k) * .1, by + t * .95, bz + Math.cos(t * 4 + k) * .1, b, 0, 0, 0, b, 0, 0, 0, b, 226, 236, 250, 40, 0); }
  }
  if (d === D_OLTA) {
    // Olta: ellerden ileri ve yukarı uzanan kamış, ucundan suya inen ip, ipin ucunda mantar
    const ex = o[0] + F[0] * .49 * m, ey = o[1] + 1.02 * m, ez = o[2] + F[2] * .49 * m, c5 = .8, s5 = .6, Lo = 1.9, salin = Math.sin(zs * 1.3 + c.faz) * .03;
    const dx = F[0] * c5, dz = F[2] * c5;
    KD(ex + dx * Lo / 2, ey + s5 * Lo / 2, ez + dz * Lo / 2, R[0] * .02, 0, R[2] * .02, dx * Lo / 2, s5 * Lo / 2, dz * Lo / 2, F[0] * s5 * .02, -c5 * .02, F[2] * s5 * .02, 130, 96, 60, 0, M_AHSAP);
    const ux = ex + dx * Lo, uy = ey + s5 * Lo, uz = ez + dz * Lo;
    oltaIp(ux, uy, uz, c.kontrollu && kontrol && kontrol.olta ? kontrol.olta : null, c.y - .35, salin);
  }
}
// Sandalı her açıda çizer: (px, py, pz) gövdenin ortası (su üstündeki küpün tabanı), a burnun baktığı yön, yal yana yatma, bur burnun kalkması,
// yel yelkenin direğin çevresinde açılması. Yerelde burun +z, gövdenin ortası tabanın ortasıdır; dört ana yönde eşyanın düz çizimiyle aynı yere düşer.
function tekneKutular(k, px, py, pz, a, yal, bur, yel) {
  const T = ESYA_T[k], ca = Math.cos(a), sa = Math.sin(a), cr = Math.cos(yal), sr = Math.sin(yal), ct = Math.cos(bur), st = Math.sin(bur), yanar = gece > .5;
  const R = [sa * cr, sr, -ca * cr], U0 = [-sa * sr, cr, ca * sr];
  const F = [ca * ct + U0[0] * st, U0[1] * st, sa * ct + U0[2] * st], U = [-ca * st + U0[0] * ct, U0[1] * ct, -sa * st + U0[2] * ct];
  const ox = T.en[0] / 2, oz = T.en[1] / 2, cs = Math.cos(yel), ss = Math.sin(yel), dx = T.direk ? T.direk[0] - ox : 0, dz = T.direk ? T.direk[1] - oz : 0;
  const Rs = [R[0] * cs - F[0] * ss, R[1] * cs - F[1] * ss, R[2] * cs - F[2] * ss], Fs = [F[0] * cs + R[0] * ss, F[1] * cs + R[1] * ss, F[2] * cs + R[2] * ss];
  for (let n = 0; n < T.kr.length; n++) {
    const q = T.kr[n], yelk = yel !== 0 && n >= T.yelken, A = yelk ? Rs : R, B = yelk ? Fs : F;
    const ly = (q[1] + q[4]) / 2, hx = (q[3] - q[0]) / 2, hy = (q[4] - q[1]) / 2, hz = (q[5] - q[2]) / 2;
    // Yelken takımı direğe göre, gövde ortaya göre yerleşir
    const bx = yelk ? dx : 0, bz = yelk ? dz : 0, lx = (q[0] + q[3]) / 2 - ox - bx, lz = (q[2] + q[5]) / 2 - oz - bz;
    KD(px + R[0] * bx + F[0] * bz + A[0] * lx + U[0] * ly + B[0] * lz, py + R[1] * bx + F[1] * bz + A[1] * lx + U[1] * ly + B[1] * lz, pz + R[2] * bx + F[2] * bz + A[2] * lx + U[2] * ly + B[2] * lz,
      A[0] * hx, A[1] * hx, A[2] * hx, U[0] * hy, U[1] * hy, U[2] * hy, B[0] * hz, B[1] * hz, B[2] * hz, q[6], q[7], q[8], q[10] && !yanar ? 0 : q[9], q[11]);
  }
}
// Olta ipi ve mantarı. Kendi kendine balık tutan köylüde ip dümdüz iner; yönetilen köylüde mantarın düştüğü yere uzanır.
// Balık vurunca mantar batıp çıkar; tutulduysa balık ipin ucunda çırpınarak oltanın ucuna doğru çekilir.
function oltaIp(ux, uy, uz, o, suY, salin) {
  let fx = o ? o.x : ux, fz = o ? o.z : uz, fy = (o ? o.y : Math.min(suY, uy - .4)) + salin;
  if (o && o.vurdu > 0) {
    if (o.tuttu) {
      const p = 1 - o.vurdu / OLTA_CEKIS, e = p * p * (3 - 2 * p) * .86, cir = Math.sin(o.vurdu * .9) * (1 - p) * .12;
      fx += (ux - fx) * e; fz += (uz - fz) * e; fy += (uy - .25 - fy) * e + Math.sin(p * Math.PI) * .35;
      // Balık: ipin ucunda asılı, gümüş mavi gövde, kuyruk ve göz; çırpındıkça sağa sola döner
      const ya = o.a + 1.57 + cir * 4, c = Math.cos(ya), s = Math.sin(ya), by = fy - .2;
      KD(fx, by, fz, c * .055, 0, s * .055, 0, .13, 0, -s * .028, 0, c * .028, 120, 170, 200, 0, 0);
      KD(fx, by - .17, fz, c * .075, 0, s * .075, 0, .045, 0, -s * .014, 0, c * .014, 92, 140, 176, 0, 0);
      KD(fx, by + .02, fz, c * .056, 0, s * .056, 0, .05, 0, -s * .029, 0, c * .029, 214, 228, 236, 0, 0);
      KD(fx + c * .03, by + .09, fz + s * .03, .012, 0, 0, 0, .012, 0, 0, 0, .012, 24, 28, 32, 0, 0);
    } else fy -= Math.sin(o.vurdu * .4) * .09 + .06;
  }
  KD((ux + fx) / 2, (uy + fy) / 2, (uz + fz) / 2, .008, 0, 0, (fx - ux) / 2, (fy - uy) / 2, (fz - uz) / 2, 0, 0, .008, 236, 236, 230, 0, 0);
  KD(fx, fy, fz, .05, 0, 0, 0, .05, 0, 0, 0, .05, 226, 70, 60, 0, 0);
}
// Köylünün gözünden bakarken eldeki olta: görüşün sağ altından ileri uzanır.
function elOltaCiz(zs) {
  const k = kontrol, o = k.olta, cy = Math.cos(k.bakY), sy = Math.sin(k.bakY), cp = Math.cos(k.bakE), sp = Math.sin(k.bakE);
  const F = [cy * cp, sp, sy * cp], R = [-sy, 0, cy], U = [-cy * sp, cp, -sy * sp], g0 = kam.goz;
  // Sap: gözün sağ altında başlar; ucu atış yönünde, yukarı doğru
  const ax = g0[0] + F[0] * .42 + R[0] * .24 - U[0] * .26, ay = g0[1] + F[1] * .42 + R[1] * .24 - U[1] * .26, az = g0[2] + F[2] * .42 + R[2] * .24 - U[2] * .26;
  const ca = Math.cos(o.a), sa = Math.sin(o.a), L = 1.7, hx = ca * .78 * L / 2, hy = .62 * L / 2, hz = sa * .78 * L / 2;
  KD(ax + hx, ay + hy, az + hz, -sa * .014, 0, ca * .014, hx, hy, hz, ca * .62 * .014, -.78 * .014, sa * .62 * .014, 130, 96, 60, 0, M_AHSAP);
  oltaIp(ax + hx * 2, ay + hy * 2, az + hz * 2, o, 0, Math.sin(zs * 1.3) * .03);
}
/* Koyun: yün öbeklerinden kabarık gövde, koyu yüz, sarkık kulak, toynak */
function koyunCiz(c, zs) {
  const by = yavruBoy(c), cy = Math.cos(c.fyon), sy = Math.sin(c.fyon), F = [cy * by, 0, sy * by], R = [sy * by, 0, -cy * by], U = [0, by, 0], o = [c.fx, c.fy, c.fz];      // kuzu küçük çizilir
  if (c.kalp > 0) kalpCiz(c.fx, c.fy + 1.05 * by, c.fz, zs, c.faz, Math.min(1, c.kalp / 40));
  const kara = c.renk % 6 === 5, yun = YUN_R[c.renk % 6], acik = [Math.min(255, yun[0] + 10), Math.min(255, yun[1] + 10), Math.min(255, yun[2] + 10)], golge = koyult(yun, .9), koyu = kara ? [40, 36, 34] : [86, 72, 64], toynak = [44, 38, 36];
  const hiz = yurHiz(c), sal = Math.sin(c.faz) * .6 * hiz, uyur = c.durum === D_UYU, alcak = uyur ? -.22 : Math.abs(Math.cos(c.faz)) * .02 * hiz;
  const P = (px, py, pz, hx, hy, hz, renk, mat) => parca(o, R, U, F, px, py + alcak, pz, hx, hy, hz, renk, mat);
  // Yün (1.0): kırkılınca gövde incelir, açık tenli görünür; yün uzadıkça kabarıp eski rengine döner
  const w = c.yun === undefined ? 1 : c.yun, kb = .56 + .44 * w, zo = .86 + .14 * w, yy = .55 - (1 - kb) * .1, ten = kara ? [96, 84, 80] : [238, 198, 184], ka = Math.min(1, w * 1.4);
  const Y = (px, py, pz, hx, hy, hz, renk) => P(px * kb, yy + (py - .55) * kb, pz * zo, hx * kb, hy * kb, hz * zo, w >= 1 ? renk : [ten[0] + (renk[0] - ten[0]) * ka, ten[1] + (renk[1] - ten[1]) * ka, ten[2] + (renk[2] - ten[2]) * ka], M_KUMAS);
  Y(0, .55, -.02, .2, .185, .3, yun);
  Y(0, .725, -.05, .16, .065, .24, acik); Y(0, .77, .12, .1, .05, .08, acik);
  for (const s of [-1, 1]) { Y(s * .2, .57, -.02, .05, .13, .24, golge); Y(s * .14, .68, -.2, .08, .07, .1, acik); }
  Y(0, .58, -.33, .17, .15, .05, golge); Y(0, .5, .28, .17, .14, .05, yun);
  Y(0, .62, -.4, .05, .06, .04, acik);
  // Baş: otlarken yere iner
  const egil = c.durum === D_OTLA ? .5 + .5 * Math.sin(zs * 3 + c.faz) : 0, ky = uyur ? .58 : .66 - egil * .38, kz = .37 + egil * .06, cigne = c.durum === D_OTLA ? Math.sin(zs * 9) * .008 : 0;
  P(0, ky, kz, .1, .105, .12, koyu, M_MAT);
  P(0, ky - .055 + cigne, kz + .1, .07, .045, .035, koyult(koyu, 1.25), M_MAT);
  P(0, ky + .105, kz - .05, .115, .05, .1, acik, M_KUMAS);
  for (const s of [-1, 1]) {
    P(s * .145, ky + .02, kz - .05, .05, .022, .035, koyu, M_MAT);
    if (uyur) P(s * .058, ky + .025, kz + .121, .022, .005, .004, toynak, M_MAT);
    else { P(s * .058, ky + .03, kz + .121, .022, .024, .004, BEYAZ_K, M_MAT); P(s * .055, ky + .028, kz + .125, .011, .014, .003, GOZ, M_MAT); }
  }
  if (!uyur) for (const [sx, sz, f] of [[-1, 1, 1], [1, 1, -1], [-1, -1, -1], [1, -1, 1]]) { uzuvP(o, R, U, F, sx * .12, .4, sz * .2, sal * f, 0, .33, .042, .042, koyu, M_MAT); uzuvP(o, R, U, F, sx * .12, .4, sz * .2, sal * f, .32, .4, .047, .05, toynak, M_MAT, .008); }
}
// Köpek (1.0): kahve, sarı, kara-ak, gri. [tüy, açık (göğüs, ağız), koyu (kulak, burun)]
const KOPEK_R = [[[150, 98, 58], [232, 208, 172], [74, 48, 32]], [[214, 166, 92], [246, 230, 196], [126, 88, 50]], [[50, 46, 48], [236, 232, 226], [26, 24, 26]], [[150, 150, 156], [228, 228, 230], [72, 72, 80]]];
function kopekCiz(c, zs) {
  const cy = Math.cos(c.fyon), sy = Math.sin(c.fyon), F = [cy, 0, sy], R = [sy, 0, -cy], U = [0, 1, 0], o = [c.fx, c.fy, c.fz];
  if (c.kalp > 0) kalpCiz(c.fx, c.fy + .9, c.fz, zs, c.faz, Math.min(1, c.kalp / 40));
  const K = KOPEK_R[(c.renk | 0) % 4], tuy = K[0], acik = K[1], koyu = K[2];
  const hiz = yurHiz(c), sal = Math.sin(c.faz) * .75 * hiz, uyur = c.durum === D_UYU, otur = c.durum === D_OTUR;
  const P = (px, py, pz, hx, hy, hz, renk, mat) => parca(o, R, U, F, px, py, pz, hx, hy, hz, renk, mat);
  // Kuyruk: gövdenin arkasından yukarı kalkık; sevinçliyken (sevilince, yanında otururken) hızlı sallanır
  const kuyruk = (by, bz, kalk) => {
    const sev = c.kalp > 0 || otur, a = Math.sin(zs * (sev ? 15 : 4) + c.faz) * (sev ? .75 : .25), e = kalk, ce = Math.cos(e);
    const t = [-F[0] * ce * Math.cos(a) + R[0] * ce * Math.sin(a), Math.sin(e), -F[2] * ce * Math.cos(a) + R[2] * ce * Math.sin(a)];
    const b = [t[2], 0, -t[0]], bl = Math.hypot(b[0], b[2]) || 1; b[0] /= bl; b[2] /= bl;
    const z_ = [b[1] * t[2] - b[2] * t[1], b[2] * t[0] - b[0] * t[2], b[0] * t[1] - b[1] * t[0]];
    const x = o[0] + F[0] * bz + t[0] * .11, y = o[1] + by + t[1] * .11, z = o[2] + F[2] * bz + t[2] * .11;
    KD(x, y, z, b[0] * .028, 0, b[2] * .028, t[0] * .11, t[1] * .11, t[2] * .11, z_[0] * .028, z_[1] * .028, z_[2] * .028, tuy[0], tuy[1], tuy[2], 0, M_KUMAS);
  };
  const kafa = (hy, hz, egik) => {
    P(0, hy, hz, .09, .085, .09, tuy, M_KUMAS);
    P(0, hy - .035 - egik, hz + .1, .052, .042, .06, acik, M_KUMAS);
    P(0, hy - .008 - egik, hz + .162, .022, .018, .012, koyu, M_MAT);
    for (const s of [-1, 1]) {
      P(s * .088, hy - .005, hz - .015, .022, .07, .042, koyu, M_KUMAS);      // sarkık kulaklar
      if (uyur) P(s * .045, hy + .028, hz + .088, .016, .003, .004, koyu, M_MAT);
      else { P(s * .045, hy + .03, hz + .088, .016, .017, .004, BEYAZ_K, M_MAT); P(s * .043, hy + .028, hz + .092, .009, .011, .003, GOZ, M_MAT); }
    }
    if (!uyur && (c.kalp > 0 || hiz > .3)) P(0, hy - .085 - egik, hz + .12, .022, .028, .012, [224, 96, 108], M_MAT);      // dil
  };
  if (uyur) {
    // Yatar: gövde yerde, başı patilerinin üstünde, kuyruğu yanında
    P(0, .12, -.02, .12, .095, .23, tuy, M_KUMAS); P(0, .13, .19, .1, .085, .07, acik, M_KUMAS);
    for (const s of [-1, 1]) P(s * .06, .04, .33, .032, .03, .08, tuy, M_KUMAS);
    kafa(.15, .33, .02);
    kuyruk(.08, -.24, .05);
    return;
  }
  if (otur) {
    // Oturur: kalçası yerde, ön ayakları dik, göğsü kalkık
    P(0, .2, -.1, .115, .12, .13, tuy, M_KUMAS);
    P(0, .38, .06, .105, .14, .1, tuy, M_KUMAS); P(0, .4, .15, .08, .11, .04, acik, M_KUMAS);
    for (const s of [-1, 1]) { P(s * .065, .15, .16, .03, .15, .032, tuy, M_KUMAS); P(s * .065, .02, .19, .034, .02, .045, acik, M_KUMAS); P(s * .115, .1, -.06, .05, .09, .11, tuy, M_KUMAS); }
    kafa(.6, .17, 0);
    kuyruk(.12, -.24, .25);
    return;
  }
  const gy = .4 + Math.abs(Math.cos(c.faz)) * .018 * hiz;
  P(0, gy, -.03, .11, .1, .24, tuy, M_KUMAS); P(0, gy + .005, .17, .1, .105, .07, acik, M_KUMAS);
  for (const [sx, sz, f] of [[-1, 1, 1], [1, 1, -1], [-1, -1, -1], [1, -1, 1]]) { uzuvP(o, R, U, F, sx * .07, gy - .05, sz * .16, sal * f, 0, gy - .06, .034, .034, tuy, M_KUMAS); uzuvP(o, R, U, F, sx * .07, gy - .05, sz * .16, sal * f, gy - .08, gy - .04, .038, .05, acik, M_KUMAS, .012); }
  kafa(gy + .2, .31, 0);
  kuyruk(gy + .06, -.27, .85);
}
/* 1.2: Masadaki pasta (kalan dilimleri), fırındaki tepsi, kovanın balı ve arıları */
function mutfakCiz(zs) {
  for (const o of nesneler) {
    const T = ESYA_T[o.k];
    if (T.k === 'pasta') {
      const x = o.x + .5, z = o.z + .5, y = o.y + esyaOturma(o), Q = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      KD(x, y + .012, z, .27, 0, 0, 0, .012, 0, 0, 0, .27, 241, 237, 228, 0, 5);      // tabak
      for (let n = 0; n < Math.min(4, o.dilim | 0); n++) {
        const cx = x + Q[n][0] * .1, cz = z + Q[n][1] * .1;
        KD(cx, y + .095, cz, .095, 0, 0, 0, .07, 0, 0, 0, .095, 236, 200, 142, 0, 0);      // pandispanya
        KD(cx, y + .1, cz, .097, 0, 0, 0, .012, 0, 0, 0, .097, 248, 240, 230, 0, 0);       // aradaki krema
        KD(cx, y + .175, cz, .097, 0, 0, 0, .011, 0, 0, 0, .097, 252, 248, 242, 0, 0);      // üstteki krema
        KD(cx + Q[n][0] * .04, y + .205, cz + Q[n][1] * .04, .025, 0, 0, 0, .02, 0, 0, 0, .025, 214, 58, 54, 0, 5);      // çilek
      }
    } else if (T.k === 'kovan') {
      if (o.bal >= 1) { const p = nesneNokta(o, [.5, .215, .1]); KD(p[0], p[1], p[2], .09, 0, 0, 0, .018, 0, 0, 0, .05, 240, 172, 36, 90, 5); }      // kovanın ağzından bal sızar
      if (mevsim === 3 || gece > .5) continue;
      const b = nesneNokta(o, [.5, .24, .08]);
      for (let n = 0; n < 4; n++) {
        const t = zs * (.55 + n * .13) + n * 1.7, r = .45 + .8 * (.5 + .5 * Math.sin(t * .7 + n)), a = t * (n & 1 ? -1 : 1) + n * 1.57;
        const x = b[0] + Math.cos(a) * r, z = b[2] + Math.sin(a) * r, y = b[1] + .25 + Math.sin(t * 2.3) * .2 + r * .25;
        KD(x, y, z, .028, 0, 0, 0, .02, 0, 0, 0, .02, 242, 192, 46, 0, 0); KD(x, y + .002, z, .01, 0, 0, 0, .022, 0, 0, 0, .022, 34, 28, 24, 0, 0);
      }
    } else if (o.pisen && T.firin) {
      const t = TARIF[o.pisen.t], p = nesneNokta(o, T.k === 'firin' ? [.5, .52, .24] : [.38, .26, .2]), r = t.k === 'ekmek' ? [200, 138, 66] : t.k === 'sutlac' ? [246, 232, 204] : [244, 222, 190];
      KD(p[0], p[1], p[2], .13, 0, 0, 0, .012, 0, 0, 0, .09, 66, 66, 72, 0, 5);      // tepsi
      KD(p[0], p[1] + .04, p[2], .085, 0, 0, 0, .03, 0, 0, 0, .06, r[0], r[1], r[2], 70, 0);      // pişen (közün ışığıyla)
    }
  }
}
/* 1.1: İnek. Alacalı, kahve, sarı, kara. Otlarken başı iner; yatarken bacaklarını altına alır. */
const INEK_R = [[[236, 234, 228], [40, 38, 40], [232, 186, 178]], [[128, 82, 52], [236, 230, 220], [214, 168, 150]], [[196, 150, 92], [236, 222, 196], [222, 176, 150]], [[44, 40, 42], [234, 230, 224], [210, 160, 152]]];
function inekCiz(c, zs) {
  const by = yavruBoy(c), cy = Math.cos(c.fyon), sy = Math.sin(c.fyon), F = [cy * by, 0, sy * by], R = [sy * by, 0, -cy * by], U = [0, by, 0], o = [c.fx, c.fy, c.fz];
  if (c.kalp > 0) kalpCiz(c.fx, c.fy + 1.55 * by, c.fz, zs, c.faz, Math.min(1, c.kalp / 40));
  const K = INEK_R[(c.renk | 0) % 4], gov = K[0], ala = K[1], pembe = K[2], boynuz = [232, 224, 200], toynak = [52, 44, 40];
  const hiz = yurHiz(c), sal = Math.sin(c.faz) * .5 * hiz, uyur = c.durum === D_UYU, gy = uyur ? .5 : .92;
  const P = (px, py, pz, hx, hy, hz, renk, mat) => parca(o, R, U, F, px, py, pz, hx, hy, hz, renk, mat);
  P(0, gy, -.04, .3, .25, .56, gov, M_KUMAS);
  // Alaca lekeler: yanlarda ve sırtta, gövdeden biraz taşkın
  for (const s of [-1, 1]) { P(s * .302, gy + .02, .18, .004, .14, .15, ala, M_KUMAS); P(s * .302, gy - .04, -.3, .004, .12, .12, ala, M_KUMAS); }
  P(.06, gy + .252, -.12, .15, .004, .17, ala, M_KUMAS);
  if (!uyur) {
    for (const [sx, sz, f] of [[-1, 1, 1], [1, 1, -1], [-1, -1, -1], [1, -1, 1]]) { uzuvP(o, R, U, F, sx * .19, gy - .2, sz * .4, sal * f, 0, gy - .27, .07, .07, gov, M_KUMAS); uzuvP(o, R, U, F, sx * .19, gy - .2, sz * .4, sal * f, gy - .3, gy - .2, .075, .08, toynak, M_MAT, .01); }
    P(0, gy - .27, -.3, .11, .05, .1, pembe, M_TEN);      // meme
  } else for (const s of [-1, 1]) P(s * .2, .16, .1, .1, .07, .3, gov, M_KUMAS);
  // Kuyruk: arkadan sarkar, ucu püsküllü; ağır ağır sallanır
  const ks = Math.sin(zs * 1.3 + c.faz) * .05;
  P(ks, gy - .05, -.61, .025, .22, .025, gov, M_KUMAS); P(ks * 1.6, gy - .3, -.61, .04, .07, .04, koyult(ala, .5), M_KUMAS);
  // Baş: otlarken yere iner
  const egil = c.durum === D_OTLA ? .5 + .5 * Math.sin(zs * 3 + c.faz) : 0, hy = uyur ? .62 : gy + .1 - egil * .55, hz = .62 + egil * .05;
  P(0, hy, hz, .16, .17, .19, gov, M_KUMAS);
  P(0, hy - .1, hz + .18, .13, .08, .06, pembe, M_TEN);
  for (const s of [-1, 1]) {
    P(s * .055, hy - .1, hz + .24, .018, .018, .004, koyult(pembe, .6), M_MAT);
    P(s * .21, hy + .08, hz - .06, .07, .03, .045, gov, M_KUMAS);      // kulak
    P(s * .12, hy + .2, hz - .08, .025, .06, .025, boynuz, M_PARLAK);      // boynuz
    if (uyur) P(s * .09, hy + .06, hz + .192, .03, .004, .004, toynak, M_MAT);
    else { P(s * .09, hy + .06, hz + .19, .03, .03, .004, BEYAZ_K, M_MAT); P(s * .088, hy + .055, hz + .195, .018, .02, .003, GOZ, M_MAT); }
  }
  P(0, hy + .1, hz + .02, .1, .04, .16, ala, M_KUMAS);      // alnındaki ak
}
/* 1.1: At. Doru, kara, kır, al. Biniliyken sırtında eyer olur; koşarken uzun adım atar. */
const AT_R = [[[124, 78, 46], [36, 30, 28]], [[42, 38, 38], [24, 22, 22]], [[212, 210, 204], [150, 148, 146]], [[172, 98, 52], [214, 170, 112]]];
function atCiz(c, zs) {
  const by = yavruBoy(c), cy = Math.cos(c.fyon), sy = Math.sin(c.fyon), F = [cy * by, 0, sy * by], R = [sy * by, 0, -cy * by], U = [0, by, 0], o = [c.fx, c.fy, c.fz];
  if (c.kalp > 0) kalpCiz(c.fx, c.fy + 2.05 * by, c.fz, zs, c.faz, Math.min(1, c.kalp / 40));
  const K = AT_R[(c.renk | 0) % 4], gov = K[0], yele = K[1], toynak = [46, 40, 36];
  const hiz = yurHiz(c), sal = Math.sin(c.faz) * .7 * hiz, uyur = c.durum === D_UYU, gy = uyur ? .62 : 1.12;
  const P = (px, py, pz, hx, hy, hz, renk, mat) => parca(o, R, U, F, px, py, pz, hx, hy, hz, renk, mat);
  P(0, gy, -.05, .21, .24, .6, gov, M_KUMAS);
  if (!uyur) for (const [sx, sz, f] of [[-1, 1, 1], [1, 1, -1], [-1, -1, -1], [1, -1, 1]]) { uzuvP(o, R, U, F, sx * .13, gy - .16, sz * .45, sal * f, 0, gy - .1, .055, .06, gov, M_KUMAS); uzuvP(o, R, U, F, sx * .13, gy - .16, sz * .45, sal * f, gy - .12, gy - .02, .065, .07, toynak, M_MAT, .01); }
  else for (const s of [-1, 1]) P(s * .15, .16, .1, .08, .07, .35, gov, M_KUMAS);
  // Boyun ve baş: öne eğik; otlarken iner
  const egil = c.durum === D_OTLA ? .55 + .45 * Math.sin(zs * 2.4 + c.faz) : 0, a = .55 + egil * 1.2 + (uyur ? .5 : 0), ca = Math.cos(a), sa = Math.sin(a);
  const Ub = [U[0] * ca + F[0] * sa, U[1] * ca + F[1] * sa, U[2] * ca + F[2] * sa], Fb = [F[0] * ca - U[0] * sa, F[1] * ca - U[1] * sa, F[2] * ca - U[2] * sa];
  const ob = [o[0] + F[0] * .5 + U[0] * (gy + .12), o[1] + F[1] * .5 + U[1] * (gy + .12), o[2] + F[2] * .5 + U[2] * (gy + .12)];
  const B = (py, pz, hx, hy, hz, renk, mat) => parca(ob, R, Ub, Fb, 0, py, pz, hx, hy, hz, renk, mat);
  B(.3, 0, .12, .34, .16, gov, M_KUMAS); B(.3, -.17, .035, .34, .04, yele, M_KUMAS);      // boyun, yele
  // Baş: boynun ucunda, burnu aşağı
  const a2 = a + 1.2, c2 = Math.cos(a2), s2 = Math.sin(a2), Uh = [U[0] * c2 + F[0] * s2, U[1] * c2 + F[1] * s2, U[2] * c2 + F[2] * s2], Fh = [F[0] * c2 - U[0] * s2, F[1] * c2 - U[1] * s2, F[2] * c2 - U[2] * s2];
  const oh = [ob[0] + Ub[0] * .62, ob[1] + Ub[1] * .62, ob[2] + Ub[2] * .62];
  const H = (px, py, pz, hx, hy, hz, renk, mat) => parca(oh, R, Uh, Fh, px, py, pz, hx, hy, hz, renk, mat);
  H(0, .2, -.02, .1, .24, .12, gov, M_KUMAS); H(0, .38, -.01, .085, .08, .1, koyult(gov, .8), M_KUMAS);
  for (const s of [-1, 1]) {
    H(s * .06, -.06, -.06, .025, .06, .02, gov, M_KUMAS);      // kulak
    if (uyur) H(s * .102, .1, .03, .004, .03, .004, toynak, M_MAT); else { H(s * .101, .1, .03, .004, .03, .03, BEYAZ_K, M_MAT); H(s * .104, .1, .04, .003, .02, .018, GOZ, M_MAT); }
  }
  H(0, -.02, -.12, .03, .12, .03, yele, M_KUMAS);      // perçem
  // Kuyruk
  const ks = Math.sin(zs * 1.6 + c.faz) * .06 + (hiz > .3 ? .1 : 0);
  P(ks, gy - .1, -.68, .05, .3, .05, yele, M_KUMAS);
  // Eyer: biniliyken
  if (c.kontrollu && kontrol && kontrol.at === c) {
    P(0, gy + .25, .02, .23, .03, .22, [120, 70, 40], M_KUMAS); P(0, gy + .29, -.1, .16, .04, .05, [96, 56, 32], M_KUMAS);
    P(0, gy + .25, .02, .24, .012, .26, [176, 54, 48], M_KUMAS);
    for (const s of [-1, 1]) P(s * .245, gy + .05, .04, .01, .2, .03, [60, 40, 30], M_MAT);
  }
}
/* 1.1: Kedi. Turuncu tekir, gri, kara, ak. Oturur, uyur (kıvrılır), yürür; kuyruğu dik ve kıvrık. */
const KEDI_R = [[[226, 140, 60], [180, 96, 36], [246, 226, 196]], [[140, 140, 146], [104, 104, 110], [230, 228, 226]], [[44, 42, 46], [30, 28, 32], [236, 232, 226]], [[236, 232, 226], [226, 150, 80], [246, 240, 232]]];
function kediCiz(c, zs) {
  const cy = Math.cos(c.fyon), sy = Math.sin(c.fyon), F = [cy, 0, sy], R = [sy, 0, -cy], U = [0, 1, 0], o = [c.fx, c.fy, c.fz];
  if (c.kalp > 0) kalpCiz(c.fx, c.fy + .62, c.fz, zs, c.faz, Math.min(1, c.kalp / 40));
  const K = KEDI_R[(c.renk | 0) % 4], tuy = K[0], cizgi = K[1], acik = K[2], burun = [222, 130, 140], goz = [120, 190, 80];
  const hiz = yurHiz(c), sal = Math.sin(c.faz) * .7 * hiz, uyur = c.durum === D_UYU, otur = c.durum === D_OTUR;
  const P = (px, py, pz, hx, hy, hz, renk, mat) => parca(o, R, U, F, px, py, pz, hx, hy, hz, renk, mat);
  const kafa = (hy, hz) => {
    P(0, hy, hz, .07, .062, .062, tuy, M_KUMAS); P(0, hy - .025, hz + .055, .035, .025, .015, acik, M_KUMAS); P(0, hy - .008, hz + .068, .012, .009, .004, burun, M_MAT);
    for (const s of [-1, 1]) {
      P(s * .045, hy + .07, hz - .01, .018, .022, .012, tuy, M_KUMAS); P(s * .045, hy + .066, hz + .003, .01, .014, .003, burun, M_MAT);      // sivri kulak
      if (uyur) P(s * .032, hy + .015, hz + .063, .012, .002, .003, cizgi, M_MAT); else { P(s * .032, hy + .015, hz + .063, .013, .012, .003, goz, M_MAT); P(s * .032, hy + .015, hz + .066, .003, .011, .002, GOZ, M_MAT); }
    }
    P(0, hy + .055, hz - .01, .04, .006, .05, cizgi, M_KUMAS);      // tekir çizgisi
  };
  const kuyruk = (bx, by_, bz, egik) => {
    const a = Math.sin(zs * 2.2 + c.faz) * .25;
    P(bx + a * .05, by_ + .12 * (1 - egik), bz - .02 - egik * .12, .016, .12 * (1 - egik) + .02, .016 + egik * .1, tuy, M_KUMAS);
    P(bx + a * .1, by_ + .25 * (1 - egik), bz + .02 - egik * .24, .016, .03, .03, cizgi, M_KUMAS);
  };
  if (uyur) {
    // Kıvrılıp yatar: gövde yuvarlak bir yığın, başı patilerinde, kuyruğu çevresinde
    P(0, .065, 0, .12, .065, .13, tuy, M_KUMAS); P(0, .12, -.02, .08, .02, .08, cizgi, M_KUMAS);
    kafa(.07, .12);
    P(.1, .03, .05, .02, .02, .1, tuy, M_KUMAS);
    return;
  }
  if (otur) {
    P(0, .1, -.05, .075, .09, .085, tuy, M_KUMAS); P(0, .2, .01, .06, .08, .055, tuy, M_KUMAS); P(0, .19, .05, .045, .06, .02, acik, M_KUMAS);
    for (const s of [-1, 1]) { P(s * .035, .065, .07, .014, .065, .014, tuy, M_KUMAS); P(s * .085, .05, -.04, .03, .05, .07, tuy, M_KUMAS); }
    kafa(.33, .04);
    P(.07, .015, .04, .014, .014, .11, tuy, M_KUMAS); P(.1, .02, .12, .016, .016, .03, cizgi, M_KUMAS);      // kuyruğu önüne dolanır
    return;
  }
  const gy = .19 + Math.abs(Math.cos(c.faz)) * .012 * hiz;
  P(0, gy, -.02, .065, .06, .16, tuy, M_KUMAS); P(0, gy + .062, -.02, .04, .004, .12, cizgi, M_KUMAS);
  for (const [sx, sz, f] of [[-1, 1, 1], [1, 1, -1], [-1, -1, -1], [1, -1, 1]]) uzuvP(o, R, U, F, sx * .04, gy - .03, sz * .11, sal * f, 0, gy - .03, .016, .016, sx < 0 && sz > 0 ? acik : tuy, M_KUMAS);
  kafa(gy + .11, .19);
  kuyruk(0, gy + .03, -.17, 0);
}
/* 1.5: Tavşan: uzun kulaklar, pamuk kuyruk, iri arka ayaklar. Gezerken küpten küpe hoplar; kemirirken burnu oynar; kaçarken kulakları yatar.
   Renk: [tüy, açık (ağız, kuyruk, karın)] kahverengi, gri, ak, kara */
const TAVSAN_R = [[[156, 118, 84], [238, 226, 206]], [[132, 128, 126], [230, 228, 224]], [[244, 242, 236], [252, 250, 246]], [[64, 58, 56], [238, 234, 228]]];
const PEMBE = [228, 146, 156];
function tavsanCiz(c, zs) {
  const by = yavruBoy(c), cy = Math.cos(c.fyon), sy = Math.sin(c.fyon), F = [cy * by, 0, sy * by], R = [sy * by, 0, -cy * by], U = [0, by, 0], o = [c.fx, c.fy, c.fz];
  if (c.kalp > 0) kalpCiz(c.fx, c.fy + .55 * by, c.fz, zs, c.faz, Math.min(1, c.kalp / 40));
  const K = TAVSAN_R[(c.renk | 0) % 4], tuy = K[0], acik = K[1], uyur = c.durum === D_UYU, kemir = c.durum === D_OTLA;
  // Hop: gideceği küpe kalan yol 1'den 0'a iner; yay onun üstünde (yolun yarısında en yüksek)
  const kal = c.kontrollu ? (yurHiz(c) > .05 ? (c.faz * .5) % 1 : 0) : Math.min(1, Math.hypot(c.x + .5 - c.fx, c.z + .5 - c.fz)), hop = kal > .02 ? Math.sin(kal * Math.PI) : 0;
  const h = hop * .2, ger = hop, kulak = c.urk > 0 || hop > .3 ? 1 : 0;
  const P = (px, py, pz, hx, hy, hz, renk, mat) => parca(o, R, U, F, px, py + h, pz, hx, hy, hz, renk, mat || M_KUMAS);
  const alc = uyur ? -.035 : 0, egil = kemir ? .045 + Math.sin(zs * 6 + c.faz) * .012 : 0;
  P(0, .13 + alc, -.06 - ger * .03, .095, .1 + alc * .5, .1, tuy);       // sağrı
  P(0, .16 + alc, .03, .085, .085 + alc * .5, .1 + ger * .03, tuy);       // sırt
  P(0, .14 + alc, .1 + ger * .04, .07, .08, .05, tuy);       // göğüs
  P(0, .075 + alc, .03, .07, .035, .1, acik);       // karın
  P(0, .17 + alc, -.17 - ger * .04, .038, .038, .034, acik);       // pamuk kuyruk
  // Baş
  const ky = .275 + alc * 1.3 - egil, kz = .14 + ger * .05, bur = kemir ? Math.sin(zs * 22) * .004 : Math.sin(zs * 9 + c.faz) * .002;
  P(0, ky, kz, .062, .062, .072, tuy);
  P(0, ky - .03 + bur, kz + .065, .04, .03, .018, acik);
  P(0, ky - .012 + bur, kz + .084, .013, .01, .004, PEMBE, M_MAT);
  for (const s of [-1, 1]) {
    if (uyur) P(s * .058, ky + .012, kz + .02, .004, .003, .014, GOZ, M_MAT);
    else P(s * .06, ky + .012, kz + .02, .004, .014, .014, GOZ, M_MAT);
    // Kulaklar: dik; kaçarken ya da hoplarken geriye yatar; uyurken sırtına yatık
    if (uyur) { P(s * .032, ky + .02, kz - .14, .02, .016, .09, tuy); P(s * .032, ky + .037, kz - .14, .012, .002, .07, PEMBE, M_MAT); }
    else {
      const ka = kulak ? .9 : .12 + Math.sin(zs * 1.3 + c.faz + s) * .05, ca = Math.cos(ka), sa = Math.sin(ka), u0 = U[0] * ca - F[0] * sa, u1 = U[1] * ca - F[1] * sa, u2 = U[2] * ca - F[2] * sa;
      const bx = o[0] + R[0] * s * .032 + U[0] * (ky + h + .05) + F[0] * (kz - .01), byy = o[1] + U[1] * (ky + h + .05), bz = o[2] + R[2] * s * .032 + U[2] * (ky + h + .05) + F[2] * (kz - .01);
      const e0 = F[0] * ca + U[0] * sa, e1 = F[1] * ca + U[1] * sa, e2 = F[2] * ca + U[2] * sa, b = .09;
      KD(bx + u0 * b, byy + u1 * b, bz + u2 * b, R[0] * .02, R[1] * .02, R[2] * .02, u0 * b, u1 * b, u2 * b, e0 * .03, e1 * .03, e2 * .03, tuy[0], tuy[1], tuy[2], 0, M_KUMAS);
      KD(bx + u0 * b + e0 * .031, byy + u1 * b + e1 * .031, bz + u2 * b + e2 * .031, R[0] * .012, R[1] * .012, R[2] * .012, u0 * b * .8, u1 * b * .8, u2 * b * .8, e0 * .003, e1 * .003, e2 * .003, PEMBE[0], PEMBE[1], PEMBE[2], 0, M_MAT);
    }
  }
  // Ayaklar: arka ayaklar uzun; hoplarken geriye açılır, ön ayaklar öne uzanır
  for (const s of [-1, 1]) {
    P(s * .07, .025 - h * .45 + ger * .03, -.04 - ger * .08, .028, .025, .085, tuy);
    P(s * .04, .045 - h * .5 + alc, .12 + ger * .07, .018, .045, .02, tuy);
  }
}
/* Tavuk: ibik, sakal, kanat, yelpaze kuyruk; yem toplarken gagalar */
function tavukCiz(c, zs) {
  const by = yavruBoy(c), civciv = by < .86, cy = Math.cos(c.fyon), sy = Math.sin(c.fyon), F = [cy * by, 0, sy * by], R = [sy * by, 0, -cy * by], U = [0, by, 0], o = [c.fx, c.fy, c.fz];
  if (c.kalp > 0) kalpCiz(c.fx, c.fy + .75 * by, c.fz, zs, c.faz, Math.min(1, c.kalp / 40));
  // Civciv sarıdır; büyüdükçe kendi tüy rengini alır
  const tuy = civciv ? [250, 222, 110] : TAVUK_R[c.renk % 6], koyu = koyult(tuy, .8), acik = [Math.min(255, tuy[0] + 12), Math.min(255, tuy[1] + 12), Math.min(255, tuy[2] + 12)];
  const hiz = yurHiz(c), sal = Math.sin(c.faz) * .7 * hiz, uyur = c.durum === D_UYU, alcak = uyur ? -.12 : Math.abs(Math.cos(c.faz)) * .012 * hiz;
  const gaga = c.durum === D_OTLA ? Math.max(0, Math.sin(zs * 7 + c.faz)) : 0, ky = .46 + alcak - gaga * .27 + (hiz > .05 ? Math.sin(c.faz * 2) * .008 : 0), kz = .15 + gaga * .08 + (hiz > .05 ? Math.sin(c.faz * 2) * .02 : 0);
  const P = (px, py, pz, hx, hy, hz, renk, mat) => parca(o, R, U, F, px, py, pz, hx, hy, hz, renk, mat);
  P(0, .28 + alcak, -.01, .1, .1, .15, tuy, M_KUMAS); P(0, .25 + alcak, .11, .085, .085, .05, acik, M_KUMAS);
  P(0, .41 + alcak, -.17, .05, .09, .035, koyu, M_KUMAS); P(0, .48 + alcak, -.205, .035, .055, .02, koyult(tuy, .68), M_KUMAS);
  for (const s of [-1, 1]) P(s * .1, .3 + alcak, -.02, .02, .07, .11, koyu, M_KUMAS);
  P(0, ky - .07, kz - .03, .05, .07, .05, tuy, M_KUMAS);
  P(0, ky, kz, .06, .07, .06, tuy, M_KUMAS);
  P(0, ky + .09, kz + .02, .014, .028, .02, KIZIL, M_MAT); P(0, ky + .08, kz - .025, .014, .02, .018, KIZIL, M_MAT);
  P(0, ky - .008, kz + .083, .024, .018, .034, SARI, M_MAT); P(0, ky - .072, kz + .052, .014, .024, .014, KIZIL, M_MAT);
  for (const s of [-1, 1]) P(s * .061, ky + .018, kz + .02, .004, uyur ? .003 : .013, .013, GOZ, M_MAT);
  if (!uyur) for (const s of [-1, 1]) { uzuvP(o, R, U, F, s * .05, .19, 0, sal * s, 0, .18, .014, .014, SARI, M_MAT); uzuvP(o, R, U, F, s * .05, .19, 0, sal * s, .17, .19, .03, .04, SARI, M_MAT, .02); }
}
function kusCiz(k, zs) {
  const cy = Math.cos(k.yon), sy = Math.sin(k.yon), F = [cy, 0, sy], R = [sy, 0, -cy], U = [0, 1, 0], o = [k.x, k.y, k.z], C = KUS_R[k.r & 3], koyu = koyult(C[0], .8);
  parca(o, R, U, F, 0, .08, 0, .065, .07, .13, C[0], M_KUMAS);
  parca(o, R, U, F, 0, .035, .02, .05, .035, .09, C[1], M_KUMAS);
  parca(o, R, U, F, 0, .17, .12, .055, .055, .055, C[0], M_KUMAS);
  parca(o, R, U, F, 0, .16, .19, .018, .015, .03, SARI);
  for (const s of [-1, 1]) parca(o, R, U, F, s * .056, .185, .14, .004, .012, .012, GOZ);
  parca(o, R, U, F, 0, .09, -.19, .05, .012, .08, C[1], M_KUMAS); parca(o, R, U, F, 0, .1, -.27, .035, .01, .04, koyu, M_KUMAS);
  const a = k.kon > 0 ? -1.25 : Math.sin(k.faz) * .9, ca = Math.cos(a), sa = Math.sin(a);
  for (const s of [-1, 1]) {
    // Kanat: gövdeden yana açılır; a kadar kalkar, iner. Ucu daha koyu.
    const w0 = -R[0] * s * ca, w1 = sa, w2 = -R[2] * s * ca, n0 = R[0] * sa, n1 = ca * s, n2 = R[2] * sa, kx = k.x - R[0] * s * .05, kz = k.z - R[2] * s * .05;
    KD(kx + w0 * .1, k.y + .12 + w1 * .1, kz + w2 * .1, F[0] * .09, 0, F[2] * .09, n0 * .012, n1 * .012, n2 * .012, w0 * .1, w1 * .1, w2 * .1, C[0][0] * .9, C[0][1] * .9, C[0][2] * .9, 0, M_KUMAS);
    KD(kx + w0 * .26, k.y + .12 + w1 * .26, kz + w2 * .26, F[0] * .07, 0, F[2] * .07, n0 * .01, n1 * .01, n2 * .01, w0 * .07, w1 * .07, w2 * .07, koyu[0], koyu[1], koyu[2], 0, M_KUMAS);
  }
}

/* 1.5: Ördek: suyun üstünde yarı batık gövde, kalkık kuyruk, yassı gaga. Ana önde yüzer, yavrular (sarı, ufak) arkasında sıra olur.
   Uyurken başını sırtına yatırır; uçarken kanat çırpar. Renk: [tüy, koyu (sırt, kanat), baş, gaga, kanat aynası] */
const ORDEK_R = [[[160, 122, 84], [112, 82, 56], [146, 110, 76], [228, 142, 62], [68, 98, 204]], [[248, 246, 238], [234, 230, 220], [250, 248, 242], [246, 168, 52], null], [[190, 186, 176], [126, 100, 76], [42, 112, 74], [232, 204, 72], [68, 98, 204]]];
const YAVRU_R = [[250, 216, 96], [232, 186, 74], [250, 222, 112], [228, 150, 70], null];
const dalgaY = (x, z, zs) => Math.sin(x * .9 + zs * 1.3) * .035 + Math.sin(z * 1.1 - zs * 1.1 + x * .35) * .03 + Math.sin((x + z) * .45 + zs * .7) * .035;
function ordekCiz(o, zs) {
  const by = (o.yavru ? .48 + .3 * Math.min(1, o.yas / ORDEK_BUYU) : 1) * 1.25, C = o.yavru ? YAVRU_R : ORDEK_R[o.renk % 3], tuy = C[0], koyu = C[1], bas = C[2], gaga = C[3];
  const cy = Math.cos(o.yon), sy = Math.sin(o.yon), F = [cy * by, 0, sy * by], R = [sy * by, 0, -cy * by], U = [0, by, 0];
  const ucar = !!o.ucus && o.ucus.t > 0, y = ucar ? o.uy : o.sy + .84 + dalgaY(o.x, o.z, zs) * .8, og = [o.x, y, o.z];
  const P = (px, py, pz, hx, hy, hz, renk, mat) => parca(og, R, U, F, px, py, pz, hx, hy, hz, renk, mat || M_KUMAS);
  const kuyruk = Math.sin(zs * 4 + o.faz) * .012;
  P(0, .02, -.01, .095, .065, .155, tuy);
  P(0, .075, -.03, .08, .02, .12, koyu);
  P(0, .03, .12, .08, .058, .05, o.renk % 3 === 2 && !o.yavru ? [128, 76, 52] : tuy);       // göğüs (yeşilbaşta kestane)
  P(kuyruk, .08, -.18, .05, .028, .04, koyu); P(kuyruk * 1.5, .105, -.21, .028, .02, .022, koyu);
  if (!ucar) for (const s of [-1, 1]) { P(s * .088, .052, -.035, .016, .04, .1, koyu); if (C[4]) P(s * .104, .055, -.06, .003, .016, .04, C[4], M_PARLAK); }
  if (o.uyu && !ucar) {
    // Başını sırtına yatırmış: gaga kanadın altında
    P(0, .1, .02, .048, .042, .055, bas); P(.04, .1, -.04, .02, .012, .03, gaga, M_MAT);
  } else {
    const b = Math.sin(o.faz * .5) * .012;
    P(0, .11 + b * .3, .12, .034, .055, .034, bas);
    P(0, .19 + b, .14, .05, .048, .06, bas);
    if (o.renk % 3 === 2 && !o.yavru) P(0, .145, .125, .036, .006, .036, [244, 242, 236]);       // yeşilbaşın ak boyun halkası
    if (o.yavru) P(0, .232 + b, .13, .03, .008, .05, koyu);       // yavrunun başındaki koyu çizgi
    P(0, .175 + b, .215, .028, .012, .036, gaga, M_MAT);
    for (const s of [-1, 1]) P(s * .047, .2 + b, .155, .004, .009, .009, GOZ, M_MAT);
  }
  if (ucar) {
    // Kanatlar gövdeden yana açılır, çırpar
    const a = Math.sin(o.faz) * .9, ca = Math.cos(a), sa = Math.sin(a);
    for (const s of [-1, 1]) {
      const w0 = -R[0] * s * ca / by, w1 = sa, w2 = -R[2] * s * ca / by, n0 = R[0] * sa / by, n1 = ca * s, n2 = R[2] * sa / by, kx = o.x - R[0] * s * .06, kz = o.z - R[2] * s * .06;
      KD(kx + w0 * .13 * by, y + .07 + w1 * .13 * by, kz + w2 * .13 * by, F[0] * .1, 0, F[2] * .1, n0 * .012, n1 * .012, n2 * .012, w0 * .13 * by, w1 * .13 * by, w2 * .13 * by, koyu[0], koyu[1], koyu[2], 0, M_KUMAS);
      if (C[4]) KD(kx + w0 * .16 * by - F[0] * .5, y + .07 + w1 * .16 * by, kz + w2 * .16 * by - F[2] * .5, F[0] * .04, 0, F[2] * .04, n0 * .014, n1 * .014, n2 * .014, w0 * .05 * by, w1 * .05 * by, w2 * .05 * by, C[4][0], C[4][1], C[4][2], 0, M_PARLAK);
    }
    for (const s of [-1, 1]) P(s * .04, -.05, -.1, .012, .01, .03, gaga, M_MAT);       // ayaklar
  }
}
/* 1.5: Kurbağa: yassı yeşil gövde, tepesinde iri gözler, katlanmış arka bacaklar. Vıraklarken boğazı şişer; hoplarken bacakları geriye uzanır. */
const KURBAGA_R = [[98, 160, 64], [124, 152, 58], [82, 142, 92]];
function kurbagaCiz(k, zs) {
  const s_ = 1.35, cy = Math.cos(k.yon) * s_, sy = Math.sin(k.yon) * s_, F = [cy, 0, sy], R = [sy, 0, -cy], U = [0, s_, 0], o = [k.fx, k.fy, k.fz];
  const yesil = KURBAGA_R[k.renk % 3], koyu = koyult(yesil, .72), karin = [212, 222, 158], ucuyor = k.zip > 0, nefes = Math.sin(zs * 2.4 + k.renk) * .004;
  const P = (px, py, pz, hx, hy, hz, renk, mat) => parca(o, R, U, F, px, py, pz, hx, hy, hz, renk, mat || M_PARLAK);
  P(0, .065 + nefes, -.01, .07, .042 + nefes, .08, yesil);
  P(0, .11 + nefes, -.03, .05, .008, .05, koyu);
  P(0, .04, .0, .062, .02, .07, karin, M_KUMAS);
  P(0, .085, .075, .062, .036, .045, yesil);
  P(0, .062, .1, .05, .012, .03, karin, M_KUMAS);
  for (const s of [-1, 1]) {
    P(s * .042, .125, .078, .022, .022, .022, [236, 220, 120]); P(s * .046, .13, .098, .008, .014, .005, GOZ, M_MAT);
    if (ucuyor) { P(s * .055, .05, -.13, .02, .018, .07, yesil); P(s * .05, .04, -.21, .025, .008, .03, koyu); P(s * .045, .03, .13, .014, .012, .03, yesil); }
    else { P(s * .078, .04, -.045, .026, .032, .06, yesil); P(s * .088, .012, .005, .028, .01, .03, koyu); P(s * .05, .025, .085, .014, .028, .014, yesil); P(s * .056, .006, .105, .018, .006, .016, koyu); }
  }
  if (k.kese > 0) { const s = Math.sin(k.kese / 40 * Math.PI); P(0, .05, .12, .018 + .03 * s, .012 + .026 * s, .01 + .022 * s, [238, 232, 178], M_PARLAK); }
}

/* 1.6: Martı: ak gövde ve baş, kül rengi sırt ve kanatlar, kara kanat uçları, sarı gaga (alt ucunda kırmızı benek), pembe ayaklar.
   Süzülürken uzun kanatlarını ağır ağır çırpar, dalarken sık çırpar; konunca katlar, uyurken başını sırtına gömer. Kaptığı balık bir süre gagasında. */
const MARTI_AK = [246, 246, 242], MARTI_KUL = [170, 178, 188], MARTI_KARA = [46, 46, 52], MARTI_GAGA = [240, 198, 64], MARTI_AYAK = [232, 166, 146];
const MARTI_B = 1.2;      // martının boyu (çizimde)
function martiCiz(m, zs) {
  const S = MARTI_B, cy = Math.cos(m.yon), sy = Math.sin(m.yon), F = [cy * S, 0, sy * S], R = [sy * S, 0, -cy * S], U = [0, S, 0], kon = m.durum === 'kon', o = [m.x, m.y, m.z];
  const P = (px, py, pz, hx, hy, hz, renk, mat) => parca(o, R, U, F, px, py, pz, hx, hy, hz, renk, mat || M_KUMAS);
  const b = kon ? .16 : 0, e = kon && !m.uyu ? Math.sin(zs * 1.3 + m.faz) * .012 : 0;
  P(0, b, 0, .075, .062, .17, MARTI_AK);
  P(0, b + .05, -.03, .068, .02, .13, MARTI_KUL);
  P(0, b + .02, -.215, .05, .016, .055, MARTI_AK);
  if (m.uyu) { P(0, b + .07, .1, .052, .045, .055, MARTI_AK); P(-.045, b + .075, .05, .012, .012, .04, MARTI_GAGA, M_MAT); }
  else {
    P(0, b + .1 + e, .17, .054, .056, .062, MARTI_AK);
    P(0, b + .085 + e, .262, .015, .017, .046, MARTI_GAGA, M_MAT);
    P(0, b + .07 + e, .29, .009, .008, .012, [214, 66, 54], M_MAT);
    for (const s of [-1, 1]) P(s * .055, b + .118 + e, .19, .004, .012, .012, GOZ, M_MAT);
    if (m.balik > 900) {
      // Gagasındaki balık: yana sarkar, çırpınır
      const c = Math.sin(zs * 14) * .2;
      P(.05 + c * .05, b + .06 + e, .29, .07, .018, .022, [150, 186, 208], M_PARLAK);
      P(.13 + c * .08, b + .06 + e, .29, .02, .03, .01, [96, 140, 176], M_PARLAK);
    }
  }
  if (kon) {
    for (const s of [-1, 1]) {
      P(s * .074, b + .015, -.03, .012, .048, .15, MARTI_KUL);
      P(s * .058, b + .04, -.235, .012, .024, .075, MARTI_KARA);
      P(s * .035, .05, 0, .01, .05, .01, MARTI_AYAK, M_MAT);
      P(s * .035, .006, .03, .022, .006, .036, MARTI_AYAK, M_MAT);
    }
    return;
  }
  const hizli = m.durum === 'dal' || m.durum === 'in', a = hizli ? Math.sin(m.faz) * .75 : Math.sin(m.faz) * .3 + .1;
  for (const s of [-1, 1]) {
    // Kanat iki parça: iç yarısı biraz kalkık, dış yarısı aşağı kırık (martı kanadı); ucu kara
    // R, F boylu (S); kanat yönleri birim yöndür, uzunluklar S ile büyür
    const a1 = a + .18, a2 = a - .22, c1 = Math.cos(a1), s1 = Math.sin(a1), c2 = Math.cos(a2), s2 = Math.sin(a2), r0 = R[0] / S, r2 = R[2] / S;
    const w1 = [-r0 * s * c1, s1, -r2 * s * c1], n1 = [r0 * s1, c1 * s, r2 * s1], w2 = [-r0 * s * c2, s2, -r2 * s * c2], n2 = [r0 * s2, c2 * s, r2 * s2];
    const kx = m.x - R[0] * s * .06, ky = m.y + .03 * S, kz = m.z - R[2] * s * .06, L1 = .17 * S, L2 = .14 * S, L3 = .06 * S;
    KD(kx + w1[0] * L1, ky + w1[1] * L1, kz + w1[2] * L1, F[0] * .095, 0, F[2] * .095, n1[0] * .013 * S, n1[1] * .013 * S, n1[2] * .013 * S, w1[0] * L1, w1[1] * L1, w1[2] * L1, MARTI_KUL[0], MARTI_KUL[1], MARTI_KUL[2], 0, M_KUMAS);
    const ex = kx + w1[0] * 2 * L1 - F[0] * .02, ey = ky + w1[1] * 2 * L1, ez = kz + w1[2] * 2 * L1 - F[2] * .02;
    KD(ex + w2[0] * L2, ey + w2[1] * L2, ez + w2[2] * L2, F[0] * .072, 0, F[2] * .072, n2[0] * .011 * S, n2[1] * .011 * S, n2[2] * .011 * S, w2[0] * L2, w2[1] * L2, w2[2] * L2, MARTI_KUL[0] * .95, MARTI_KUL[1] * .95, MARTI_KUL[2] * .95, 0, M_KUMAS);
    KD(ex + w2[0] * (2 * L2 + L3) - F[0] * .02, ey + w2[1] * (2 * L2 + L3), ez + w2[2] * (2 * L2 + L3) - F[2] * .02, F[0] * .05, 0, F[2] * .05, n2[0] * .01 * S, n2[1] * .01 * S, n2[2] * .01 * S, w2[0] * L3, w2[1] * L3, w2[2] * L3, MARTI_KARA[0], MARTI_KARA[1], MARTI_KARA[2], 0, M_KUMAS);
  }
  for (const s of [-1, 1]) P(s * .03, -.07, -.13, .01, .008, .035, MARTI_AYAK, M_MAT);      // uçarken ayaklar geriye uzanır
}
/* 1.6: Deniz kaplumbağası: kubbeli kabuk (koyu zeytin, üstünde açık pullar), krem karın, yeşilimsi kül baş ve yüzgeçler. Kumda iki ön yüzgeciyle
   birlikte kürek çeker; suda kanat gibi çırpar; kazarken ve örterken arka yüzgeçleri kumu savurur. Yavru: küçük, koyu, yüzgeçleri hızlı. */
const KAPLUM_KABUK = [98, 88, 52], KAPLUM_PUL = [140, 122, 72], KAPLUM_TEN = [116, 132, 100], KAPLUM_KARIN = [218, 204, 156], YAVRU_KABUK = [70, 64, 54], YAVRU_TEN = [96, 98, 86];
function kaplumbagaCiz(k, zs, yavru) {
  const s_ = yavru ? .44 : 1.1, cu = Math.cos(k.yon), su = Math.sin(k.yon), F = [cu * s_, 0, su * s_], R = [su * s_, 0, -cu * s_], U = [0, s_, 0], o = [k.x, k.y, k.z];
  const P = (px, py, pz, hx, hy, hz, renk, mat) => parca(o, R, U, F, px, py, pz, hx, hy, hz, renk, mat || M_MAT);
  const kabuk = yavru ? YAVRU_KABUK : KAPLUM_KABUK, ten = yavru ? YAVRU_TEN : KAPLUM_TEN, d = k.durum, suda = yavru ? k.suda > 0 : k.suda && d !== 'kaz' && d !== 'yum' && d !== 'ort';
  P(0, .06, 0, .26, .04, .33, yavru ? koyult(kabuk, 1.25) : KAPLUM_KARIN);
  P(0, .1, -.01, .3, .035, .4, kabuk);
  P(0, .15, -.02, .25, .04, .34, kabuk);
  P(0, .2, -.03, .17, .03, .24, yavru ? koyult(kabuk, 1.12) : KAPLUM_PUL);
  if (!yavru) { const pul = koyult(KAPLUM_PUL, 1.12); P(0, .232, -.03, .06, .006, .075, pul); for (const s of [-1, 1]) { P(s * .12, .2, .1, .05, .008, .065, pul); P(s * .12, .2, -.15, .05, .008, .065, pul); } }
  // Baş: kumda ileri uzanır, nefes alırken hafifçe kalkar
  const bk = d === 'yum' ? -.02 : Math.sin(zs * .8 + k.faz) * .012;
  P(0, .11, .38, .06, .05, .05, ten); P(0, .13 + bk, .46, .075, .065, .085, ten); P(0, .105 + bk, .535, .04, .025, .022, koyult(ten, .7));
  for (const s of [-1, 1]) P(s * .072, .15 + bk, .48, .006, .013, .015, GOZ);
  // Yüzgeçler: ön yüzgeç omuzdan yana ve öne uzanır; kumda ikisi birlikte öne arkaya, suda aşağı yukarı çırpılır
  const cuz = Math.cos(k.yon), suz = Math.sin(k.yon), Fu = [cuz, 0, suz], Ru = [suz, 0, -cuz], kurek = d === 'cik' || d === 'don' || (yavru && !suda);
  const sal = Math.sin(k.faz), kaz = d === 'kaz' || d === 'ort';
  for (const s of [-1, 1]) for (const on of [1, 0]) {
    const L = (on ? .44 : .22) * s_, W = (on ? .085 : .07) * s_;
    let fi, th;
    if (on) { fi = suda ? .25 : kurek ? .35 + sal * .55 : .55; th = suda ? sal * .65 : -.18; }
    else { fi = kaz ? -1.25 + Math.sin(k.faz * 2 + (s > 0 ? 0 : 3.1)) * .45 : -.7 + (suda ? sal * .2 : 0); th = suda ? -sal * .3 : -.12; }
    const ct = Math.cos(th), st = Math.sin(th), cf = Math.cos(fi), sf = Math.sin(fi);
    const dx = (Ru[0] * s * cf + Fu[0] * sf) * ct, dy = st, dz = (Ru[2] * s * cf + Fu[2] * sf) * ct, wx = Fu[0] * cf - Ru[0] * s * sf, wz = Fu[2] * cf - Ru[2] * s * sf;
    const px = o[0] + Ru[0] * s * .24 * s_ + Fu[0] * (on ? .2 : -.28) * s_, py = o[1] + .09 * s_, pz = o[2] + Ru[2] * s * .24 * s_ + Fu[2] * (on ? .2 : -.28) * s_;
    KD(px + dx * L / 2, py + dy * L / 2, pz + dz * L / 2, dx * L / 2, dy * L / 2, dz * L / 2, wx * W, 0, wz * W, 0, .016 * s_, 0, ten[0], ten[1], ten[2], 0, M_MAT);
  }
  P(0, .07, -.45, .04, .02, .06, ten);      // kuyruk
}
// 1.6: Kaplumbağa yuvası: kumda hafif kabarık, biraz koyu bir öbek
function yuvaCiz(y) {
  if (g[y.y * SY + y.z * SZ + y.x] !== KUM || g[(y.y + 1) * SY + y.z * SZ + y.x] !== HAVA) return;
  KD(y.x + .5, y.y + 1.012, y.z + .5, .36, 0, 0, 0, .014, 0, 0, 0, .32, 206, 182, 126, 0, M_TAS);
  KD(y.x + .5, y.y + 1.03, y.z + .5, .2, 0, 0, 0, .012, 0, 0, 0, .17, 214, 190, 134, 0, M_TAS);
}

/* 1.6: Sincap: kızıl kahve gövde, krem karın, püsküllü kulaklar, gövdesi kadar iri, kıvrık, kabarık kuyruk. Yerde zıplayarak koşar; gövdede
   kabuğa yapışık durur (inerken başaşağı); atlarken kuyruğu arkasında uzanır. Ağzında palamut taşıyabilir; yerken ön ayaklarıyla tutar. */
const SINCAP_R = [150, 74, 38], SINCAP_K = [112, 52, 28], SINCAP_KARIN = [240, 220, 188], PALAMUT_R = [150, 98, 46], PALAMUT_S = [104, 78, 48];
function sincapCiz(s, zs) {
  if (s.gizli) return;
  const S = 2, govde = s.durum === 'in' || s.durum === 'tir';
  let F, U, R;
  if (govde) {
    // Gövdede: sırtı dışarı, başı yukarı (tırmanırken) ya da aşağı (inerken)
    const nx = YON_X[s.yan], nz = YON_Z[s.yan], yuk = s.durum === 'tir' ? 1 : -1;
    F = [0, yuk * S, 0]; U = [nx * S, 0, nz * S]; R = yuk > 0 ? [-nz * S, 0, nx * S] : [nz * S, 0, -nx * S];
  } else {
    const cy = Math.cos(s.yon), sy = Math.sin(s.yon);
    F = [cy * S, 0, sy * S]; U = [0, S, 0]; R = [sy * S, 0, -cy * S];
  }
  const o = govde ? [s.x - U[0] / S * .1, s.y, s.z - U[2] / S * .1] : [s.x, s.y, s.z];      // gövdede: ayakları kabukta
  const P = (px, py, pz, hx, hy, hz, renk, mat) => parca(o, R, U, F, px, py, pz, hx, hy, hz, renk, mat || M_KUMAS);
  const kos = s.durum === 'yer' && s.hed, zip = kos ? Math.abs(Math.sin(s.faz)) * .06 : 0, atla = s.durum === 'atla', yer = s.yedi > 0, dik = (s.bak > 0 || yer) && !kos && !govde && !atla;
  const b = zip + (atla ? .02 : 0);
  if (dik) {
    // Arka ayakları üstünde doğrulmuş: koklanır ya da palamut yer
    P(0, .13, 0, .05, .085, .05, SINCAP_R); P(0, .12, .035, .038, .06, .02, SINCAP_KARIN);
    P(0, .25, .02, .042, .042, .046, SINCAP_R); P(0, .245, .065, .022, .022, .02, SINCAP_R); P(0, .25, .085, .007, .007, .005, GOZ, M_MAT);
    for (const k of [-1, 1]) { P(k * .03, .25, .045, .004, .008, .008, GOZ, M_MAT); P(k * .026, .3, .01, .01, .025, .008, SINCAP_K); P(k * .026, .33, .005, .006, .012, .006, SINCAP_K); }
    for (const k of [-1, 1]) P(k * .025, .17, .055, .01, .02, .012, SINCAP_K);
    if (yer) P(0, .17, .07, .018, .02, .018, PALAMUT_R, M_PARLAK);
    for (const k of [-1, 1]) P(k * .04, .03, .01, .02, .03, .04, SINCAP_K);
    const kf = Math.sin(zs * 3 + s.faz) * .03;
    P(0, .1, -.1, .04, .05, .04, SINCAP_R); P(0, .2, -.13 + kf, .045, .07, .045, SINCAP_R); P(0, .31, -.1 + kf, .042, .05, .042, SINCAP_K);
    return;
  }
  P(0, .085 + b, 0, .05, .05, .095, SINCAP_R);
  P(0, .072 + b, .02, .04, .035, .07, SINCAP_KARIN);
  P(0, .14 + b, .1, .04, .042, .046, SINCAP_R);
  P(0, .13 + b, .145, .022, .022, .02, SINCAP_R); P(0, .135 + b, .165, .007, .007, .005, GOZ, M_MAT);
  for (const k of [-1, 1]) { P(k * .03, .15 + b, .12, .004, .008, .008, GOZ, M_MAT); P(k * .025, .19, .085, .01, .025, .008, SINCAP_K); P(k * .025, .22, .08, .006, .012, .006, SINCAP_K); }
  if (s.palamut) { P(0, .118 + b, .175, .02, .02, .02, PALAMUT_R, M_PARLAK); P(0, .135 + b, .175, .022, .008, .022, PALAMUT_S); }
  const ay = kos ? Math.sin(s.faz) * .03 : 0;
  for (const k of [-1, 1]) { P(k * .03, .025, .07 + ay, .012, .028, .014, SINCAP_K); P(k * .04, .035, -.055 - ay, .02, .035, .04, SINCAP_K); }
  // Kuyruk: atlarken arkaya uzanır, öbür zamanlar sırtına doğru kıvrılır; ara sıra silkinir
  const kf = Math.sin(zs * 2.4 + s.faz) * .025 + (s.bak > 0 ? Math.sin(zs * 18) * .02 : 0);
  if (atla || s.kac) { P(0, .12 + b, -.17, .042, .042, .07, SINCAP_R); P(0, .15 + b, -.29, .045, .05, .06, SINCAP_R); P(0, .17 + b, -.38, .04, .045, .04, SINCAP_K); }
  else { P(0, .1 + b, -.13, .04, .045, .045, SINCAP_R); P(0, .19 + b, -.17 + kf, .046, .07, .046, SINCAP_R); P(0, .29 + b, -.15 + kf, .046, .05, .046, SINCAP_R); P(0, .34 + b, -.09 + kf * 1.5, .04, .035, .04, SINCAP_K); }
}
// 1.6: Palamut (yerde): kahve tane, üstünde koyu şapkası
function palamutCiz(p) {
  const c = Math.cos(p.yon) * .042, s = Math.sin(p.yon) * .042;
  KD(p.x, p.y + .05, p.z, c, 0, s, 0, .05, 0, -s, 0, c, PALAMUT_R[0], PALAMUT_R[1], PALAMUT_R[2], 0, M_PARLAK);
  KD(p.x, p.y + .108, p.z, c * 1.15, 0, s * 1.15, 0, .02, 0, -s * 1.15, 0, c * 1.15, PALAMUT_S[0], PALAMUT_S[1], PALAMUT_S[2], 0, M_MAT);
  KD(p.x, p.y + .135, p.z, .008, 0, 0, 0, .014, 0, 0, 0, .008, PALAMUT_S[0], PALAMUT_S[1], PALAMUT_S[2], 0, M_MAT);
}
// 1.6: Yeni gömülmüş palamut: bir süre kazılmış toprak belli olur
function gomuCiz(o) {
  if (!(o.yeni > 0) || g[o.y * SY + o.z * SZ + o.x] !== TOPRAK) return;
  const a = Math.min(1, o.yeni / 600);
  KD(o.x + .5, o.y + 1.01, o.z + .5, .16 * a + .04, 0, 0, 0, .014, 0, 0, 0, .13 * a + .04, 112, 80, 54, 0, M_MAT);
}

// Kilitli kapıların kanatları: oyuncunun karakteri yaklaşınca ondan öteye doğru açılır, uzaklaşınca kapanır. Kanat menteşesinin çevresinde döner.
const kapiAci = new Map();      // kapı (alt küpün yeri) → { a: açıklık 0–1, s: açıldığı yan }
// Kanadın duruşu: r ön yüze bakınca sağ; menteşe solda (r yönünde −.44). l kanadın menteşeden ucuna yönü, n yüzüne dik.
function kanatYeri(i, q) {
  const x = i % NX, z = ((i / NX) | 0) % NZ, y = (i / SY) | 0, yon = d[i] & 3, fx = KAPI_ON[yon][0], fz = KAPI_ON[yon][1];
  const th = q.a * 1.5 * q.s, c = Math.cos(th), s = Math.sin(th), rx = -fz, rz = fx, lx = rx * c + fx * s, lz = rz * c + fz * s, boy = kapiEsi(i) >= 0 ? 1.9 : .9;
  return { lx, lz, nx: -lz, nz: lx, mx: x + .5 - rx * .44, mz: z + .5 - rz * .44, boy, cy: y + boy / 2 + .01 };
}
// Işın (birim yön) açık bir kapının kanadına tEn'den önce değiyor mu? Açık kanat küpünün dışına taşar; ona tıklanınca kapı seçilsin.
// En yakın değme: { i: kapının değilen yarısı, t: uzaklık }
function kanatVur(ox, oy, oz, dx, dy, dz, tEn) {
  let iyi = null;
  for (const [i, q] of kapiAci) {
    if (q.a < .04 || g[i] !== KAPI) continue;
    const K = kanatYeri(i, q), ex = [K.lx, 0, K.nx], ey = [0, 1, 0], ez = [K.lz, 0, K.nz], h = [.44, K.boy / 2, .06];
    const cx = K.mx + K.lx * .44 - ox, cy = K.cy - oy, cz = K.mz + K.lz * .44 - oz;
    let t0 = 0, t1 = tEn;
    for (let a = 0; a < 3 && t0 <= t1; a++) {
      const e = ex[a] * cx + ey[a] * cy + ez[a] * cz, f = ex[a] * dx + ey[a] * dy + ez[a] * dz;
      if (Math.abs(f) < 1e-9) { if (Math.abs(e) > h[a]) t0 = t1 + 1; continue; }
      const ta = (e - h[a]) / f, tb = (e + h[a]) / f;
      t0 = Math.max(t0, Math.min(ta, tb)); t1 = Math.min(t1, Math.max(ta, tb));
    }
    if (t0 <= t1) { tEn = t0; iyi = { i: oy + dy * t0 >= ((i / SY) | 0) + 1 && g[i + SY] === KAPI ? i + SY : i, t: t0 }; }
  }
  return iyi;
}
function kapilarCiz() {
  if (kapiAci.size > kapiL.length) for (const i of kapiAci.keys()) if (g[i] !== KAPI) kapiAci.delete(i);
  if (!kapiL.length) return;
  const hiz = 1 - Math.pow(.84, kareDt / 16.6);      // kare hızından bağımsız yumuşatma
  for (const i of kapiL) {
    const ac = d[i] & KAPI_ACIK ? 1 : 0, cift = kapiEsi(i) >= 0;
    let q = kapiAci.get(i);
    if (!q) { q = { a: ac, s: 1 }; kapiAci.set(i, q); }      // kayıttan açık gelen kapı açık başlar
    q.s = d[i] & KAPI_YAN ? -1 : 1;      // açılırken seçildi: kanat açandan öteye gider, kapanırken aynı yoldan döner
    q.a += (ac - q.a) * hiz;
    if (Math.abs(ac - q.a) < .002) q.a = ac;
    const { lx, lz, nx, nz, mx, mz, boy, cy } = kanatYeri(i, q);
    const K = (u, v, w, hu, hv, hw, r, gg, b, mat) => KD(mx + lx * u + nx * w, cy + v, mz + lz * u + nz * w, lx * hu, 0, lz * hu, 0, hv, 0, nx * hw, 0, nz * hw, r, gg, b, 0, mat);
    if (kapiCit(i)) {
      // Çit kapısı: iki yatay kuşak, üç dikey çıta, ortada çapraz destek; ucunda demir mandal. 1.4: renkleri yanındaki çitten.
      const C = citKapiRenk(i), kk = C.kk, kc = C.kc;
      for (const v of [-.22, .2]) K(.44, v, 0, .42, .05, .032, kk[0], kk[1], kk[2], M_AHSAP);
      for (const u of [.1, .44, .78]) K(u, -.03, 0, .05, .4, .026, kc[0], kc[1], kc[2], M_AHSAP);
      K(.76, .02, 0, .03, .05, .045, 58, 58, 64, M_PARLAK);
      continue;
    }
    if ((d[i] & 12) === 4) {
      // Tahta kapı: koyu bir arkalığın önünde üç dikey tahta, iki yüzde iki yatay kuşak, menteşe tarafında demir menteşeler, ortada pirinç mandal
      const vb = cift ? .62 : .25;
      K(.44, 0, 0, .44, boy / 2, .034, 74, 50, 32, M_AHSAP);
      for (const [u, a] of [[.148, 0], [.44, 1], [.732, 0]]) K(u, 0, 0, .14, boy / 2 - .005, .045, a ? 154 : 140, a ? 105 : 95, a ? 62 : 56, M_AHSAP);
      for (const v of [-vb, vb]) for (const w of [-1, 1]) { K(.44, v, w * .052, .41, .06, .008, 94, 63, 38, M_AHSAP); K(.07, v, w * .062, .075, .045, .007, 58, 58, 64, M_PARLAK); }
      for (const w of [-1, 1]) K(.78, 0, w * .066, .04, .055, .012, 220, 170, 60, M_PARLAK);
      continue;
    }
    K(.44, 0, 0, .44, boy / 2, .045, 150, 104, 62, M_AHSAP);
    for (const v of cift ? [-.5, .42] : [0]) for (const w of [-1, 1]) K(.44, v, w * .047, .3, cift ? .34 : .3, .008, 131, 88, 47, M_AHSAP);      // iki yüzde tablalar
    for (const w of [-1, 1]) { K(.76, cift ? -.05 : .1, w * .07, .035, .035, .03, 220, 170, 60, M_PARLAK); K(.76, cift ? -.2 : -.06, w * .052, .045, .07, .008, 196, 150, 52, M_PARLAK); }      // tokmak ve kilit aynası
  }
}
function canliOrnekle(zs) {
  kd = 0;
  for (const c of yuruyenler) if (!c.gizle) YURUYEN_CIZ[c.tur](c, zs);
  for (const b of kartoplari) KD(b.x, b.y, b.z, .085, 0, 0, 0, .085, 0, 0, 0, .085, 246, 249, 252, 0, 10);      // 1.1: uçan kartopu
  mutfakCiz(zs);      // 1.2
  for (const y of yumurtalar) {
    // Yumurta: ak, ucu daralan; civciv çıkmaya yakın sallanır
    const p = yumurtaYeri(y), s = y.yas > YUMURTA_CIK - 25 ? Math.sin(zs * 18 + y.i) * .012 : 0;
    KD(p[0] + s, p[1] + .062, p[2], .052, 0, 0, 0, .062, 0, 0, 0, .052, 246, 238, 222, 0, M_PARLAK);
    KD(p[0] + s * 1.6, p[1] + .14, p[2], .036, 0, 0, 0, .026, 0, 0, 0, .036, 246, 238, 222, 0, M_PARLAK);
  }
  kapilarCiz();
  if (kontrol && kontrol.olta && kontrol.birinci) elOltaCiz(zs);
  for (const k of kuslar) if (!k.gizle) kusCiz(k, zs);
  for (const o of ordekler) ordekCiz(o, zs);      // 1.5
  for (const k of kurbagalar) kurbagaCiz(k, zs);
  for (const m of martilar) martiCiz(m, zs);      // 1.6: martılar, kaplumbağalar, yavrular, yuvalar
  for (const k of kaplumbagalar) kaplumbagaCiz(k, zs, false);
  for (const v of yavrular) if (v.t <= 0) kaplumbagaCiz(v, zs, true);
  for (const y of yuvalar) yuvaCiz(y);
  for (const s of sincaplar) sincapCiz(s, zs);      // 1.6: sincaplar, palamutlar, yeni gömüler
  for (const p of palamutlar) palamutCiz(p);
  for (const o of gomuler) gomuCiz(o);
  if (mektuplar.length) {
    // 1.6: Posta kutuları: gönderilecek mektup varsa kırmızı bayrak kalkık; gelen mektup varsa kutunun ağzından zarf görünür
    const bekler = new Set(), gelen = new Set();
    for (const m of mektuplar) { if (m.durum === M_BEKLER) bekler.add(m.evden); else if (m.durum === M_KUTUDA) gelen.add(m.eve); }
    for (const ev of new Set([...bekler, ...gelen])) {
      const o = evKutusu(ev);
      if (!o) continue;
      const tek = (o.yon & 1) === 1;
      if (bekler.has(ev)) { const p = nesneNokta(o, [.695, 1.4, .44]); KD(p[0], p[1], p[2], tek ? .065 : .016, 0, 0, 0, .055, 0, 0, 0, tek ? .016 : .065, 214, 52, 44, 0, M_PARLAK); }
      if (gelen.has(ev)) { const p = nesneNokta(o, [.5, 1.06, .17]); KD(p[0], p[1], p[2], tek ? .06 : .09, 0, 0, 0, .01, 0, 0, 0, tek ? .09 : .06, 250, 248, 240, 0, 0); }
    }
  }
  // Değirmen kanatları: göbek ve dört kol; her kolda çıtalı çerçeve, üstünde yelken bezi
  for (const o of pervaneL) {
    const A = donYon(o.yon, 0, -1), S = donYon(o.yon, 1, 0), cx = o.x + .5 + A[0] * .85, cy = o.y + .5, cz = o.z + .5 + A[1] * .85, th = zs * .7 + o.x;
    KD(cx, cy, cz, S[0] * .15, 0, S[1] * .15, 0, .15, 0, -A[0] * .2, 0, -A[1] * .2, 86, 62, 42, 0, M_AHSAP);
    KD(cx + A[0] * .22, cy, cz + A[1] * .22, S[0] * .08, 0, S[1] * .08, 0, .08, 0, -A[0] * .05, 0, -A[1] * .05, 60, 63, 68, 0, M_PARLAK);
    for (let j = 0; j < 4; j++) {
      const f = th + j * 1.5708, c = Math.cos(f), s = Math.sin(f), b0 = S[0] * c, b1 = s, b2 = S[1] * c, p0 = -S[0] * s, p1 = c, p2 = -S[1] * s;
      // b: kol boyunca, p: kola dik (yelkenin açıldığı yan), A: öne
      const K = (ub, up, hb, hp, ha, r, gg, bl, mat, one) => KD(cx + b0 * ub + p0 * up + A[0] * one, cy + b1 * ub + p1 * up, cz + b2 * ub + p2 * up + A[1] * one, b0 * hb, b1 * hb, b2 * hb, p0 * hp, p1 * hp, p2 * hp, -A[0] * ha, 0, -A[1] * ha, r, gg, bl, 0, mat);
      K(1.75, 0, 1.75, .05, .045, 104, 76, 50, M_AHSAP, 0);
      K(2.15, .74, 1.3, .028, .03, 122, 92, 62, M_AHSAP, 0);
      for (let q = 0; q < 5; q++) K(.9 + q * .625, .37, .03, .37, .028, 122, 92, 62, M_AHSAP, 0);
      K(2.15, .38, 1.24, .33, .012, 244, 236, 218, M_KUMAS, .02);
    }
  }
  // Nilüfer yaprakları suyun dalgasıyla yükselip alçalır; kiminde çiçek var
  for (let q = 0; q < nilL.length; q += 4) {
    const x = nilL[q], z = nilL[q + 2], h = nilL[q + 3], ya = h * 6.283, c = Math.cos(ya), s = Math.sin(ya), b = .24 + ((h * 7) % 1) * .1;
    const y = nilL[q + 1] + Math.sin(x * .9 + zs * 1.3) * .035 + Math.sin(z * 1.1 - zs * 1.1 + x * .35) * .03 + Math.sin((x + z) * .45 + zs * .7) * .035 + .014;
    KD(x, y, z, c * b, 0, s * b, 0, .012, 0, -s * b, 0, c * b, 74, 150, 70, 0, M_YAPRAK);
    KD(x + c * b * .62, y + .003, z + s * b * .62, c * b * .4, 0, s * b * .4, 0, .012, 0, -s * b * .13, 0, c * b * .13, 52, 118, 62, 0, M_YAPRAK);
    if (((h * 13) % 1) > .5) { KD(x - c * .05, y + .055, z - s * .05, .085, 0, 0, 0, .045, 0, 0, 0, .085, 246, 176, 202, 0, M_YAPRAK); KD(x - c * .05, y + .11, z - s * .05, .05, 0, 0, 0, .03, 0, 0, 0, .05, 252, 222, 232, 0, M_YAPRAK); KD(x - c * .05, y + .15, z - s * .05, .024, 0, 0, 0, .018, 0, 0, 0, .024, 250, 214, 96, 0, 0); }
  }
  // Sandallar suyun üstünde hafifçe sallanır. Yeni bırakılan sandal (kay) bırakıldığı duruştan bağlandığı yere kayarak yanaşır.
  for (const o of yuzenL) {
    const orta = tekneOrta(o), dy = Math.sin(zs * 1.3 + o.x * 1.7) * .05 - .02;
    let x = orta[0], y = o.y + dy, z = orta[1], a = TEKNE_ACI[o.yon & 3];
    if (o.kay) {
      const q = o.kay, e = q.t * q.t * (3 - 2 * q.t);
      let da = q.a - a; da -= Math.round(da / 6.2832) * 6.2832;
      x += (q.x - x) * e; y += (q.dy - y) * e; z += (q.z - z) * e; a += da * e;
      tekneKutular(o.k, x, y, z, a, q.yal * e, q.bur * e, q.yel * e);
      q.t -= kareDt / 650; if (q.t <= 0) o.kay = null;
    } else tekneKutular(o.k, x, y, z, a, 0, 0, 0);
  }
  // Sürülen sandal: köylüyle birlikte, kareler arasında yumuşatılmış duruşuyla
  if (kontrol && kontrol.tekne) { const b = kontrol.tekne; tekneKutular(b.k, b.gx, b.gy, b.gz, b.ga, b.yal, b.bur, b.yel); }
  if (kontrol && kontrol.balon) balonCiz(kontrol.balon, zs);      // 1.6
  // Önizleme: konacak eşya, yapının tabanı ve yüksekliği, elde taşınan canlı
  if (onizle) {
    const q = onizle;
    if (q.tip === 'canli') YURUYEN_CIZ[q.c.tur](q.c, zs);
    else {
      if (q.hayalet) kdAlfa = q.olur ? 150 : 110;      // köylüyle oynarken: konacak şey yarı saydam
      if (q.tip === 'blok' && q.hayalet) hayaletBlok(q);
      if (q.tip === 'alan') alanCiz(q);
      if (q.tip === 'esya') esyaKutular(q.k, q.x, q.y + (q.dy || 0), q.z, q.yon, (cx, cy, cz, hx, hy, hz, r, gg, b, isi, mat) => KD(cx, cy, cz, hx, 0, 0, 0, hy, 0, 0, 0, hz, q.olur ? r : 232, q.olur ? gg : 72, q.olur ? b : 62, q.olur ? 22 : 90, mat));
      kdAlfa = 255;
      const r_ = q.olur ? 255 : 244, g_ = q.olur ? 232 : 84, b_ = q.olur ? 160 : 72, t = q.ince ? .009 : .04, x0 = q.x, z0 = q.z, x1 = q.x + q.en[0], z1 = q.z + q.en[1], y0 = q.y + .03, y1 = q.y + Math.max(q.yuk, .06);
      const cubuk = (ax, ay, az, bx, by, bz) => KD((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, Math.max(t, (bx - ax) / 2), 0, 0, 0, Math.max(t, (by - ay) / 2), 0, 0, 0, Math.max(t, (bz - az) / 2), r_, g_, b_, q.ince ? 9 : 64, 0);
      for (const y of q.yuk >= 1 ? [y0, y1] : [y0]) { cubuk(x0, y, z0, x1, y, z0); cubuk(x0, y, z1, x1, y, z1); cubuk(x0, y, z0, x0, y, z1); cubuk(x1, y, z0, x1, y, z1); }
      if (q.yuk >= 1) for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) cubuk(x, y0, z, x, y1, z);
      // Köylüyle oynarken: küpün gösterilen yüzünde küçük bir kare (yeni küp bu yüze konur)
      if (q.yuz && Math.abs(q.yuz[0]) + Math.abs(q.yuz[1]) + Math.abs(q.yuz[2]) === 1) {
        const n = q.yuz, s = .06, e = .008;
        KD(q.x + .5 + n[0] * .508, q.y + .5 + n[1] * .508, q.z + .5 + n[2] * .508, n[0] ? e : s, 0, 0, 0, n[1] ? e : s, 0, 0, 0, n[2] ? e : s, r_, g_, b_, 12, 0);
      }
      // Ön yüzü (kapı tarafı) gösteren küçük ok
      if (q.on) { const m = [(x0 + x1) / 2, (z0 + z1) / 2]; cubuk(m[0] + q.on[0] * (q.en[0] / 2 + .2) - .18, y0, m[1] + q.on[1] * (q.en[1] / 2 + .2) - .18, m[0] + q.on[0] * (q.en[0] / 2 + .9) + .18, y0, m[1] + q.on[1] * (q.en[1] / 2 + .9) + .18); }
    }
  }
  for (const b of baliklar) {
    if (b.gizle) continue;
    const s = (.55 + .5 * b.boy) * 1.5, L = Math.hypot(b.ux, b.uz) || 1, f0 = b.ux / L, f2 = b.uz / L, r0 = -f2, r2 = f0, C = BALIK_R[b.r & 3], x = b.x, y = b.y, z = b.z;
    KD(x, y, z, f0 * .42 * s, 0, f2 * .42 * s, 0, .23 * s, 0, r0 * .14 * s, 0, r2 * .14 * s, C[0][0], C[0][1], C[0][2], 0, 0);
    KD(x + f0 * .5 * s, y - .01 * s, z + f2 * .5 * s, f0 * .15 * s, 0, f2 * .15 * s, 0, .18 * s, 0, r0 * .115 * s, 0, r2 * .115 * s, C[0][0], C[0][1], C[0][2], 0, 0);
    KD(x + f0 * .04 * s, y - .13 * s, z + f2 * .04 * s, f0 * .36 * s, 0, f2 * .36 * s, 0, .11 * s, 0, r0 * .15 * s, 0, r2 * .15 * s, C[1][0], C[1][1], C[1][2], 0, 0);
    const a = Math.sin(b.faz) * .55, ca = Math.cos(a), sa = Math.sin(a), t0 = -(f0 * ca + r0 * sa), t2 = -(f2 * ca + r2 * sa), hx = x - f0 * .42 * s, hz = z - f2 * .42 * s;
    KD(hx + t0 * .17 * s, y, hz + t2 * .17 * s, t0 * .17 * s, 0, t2 * .17 * s, 0, .15 * s, 0, -t2 * .03 * s, 0, t0 * .03 * s, C[2][0], C[2][1], C[2][2], 0, 0);
    KD(hx + t0 * .38 * s, y, hz + t2 * .38 * s, t0 * .08 * s, 0, t2 * .08 * s, 0, .26 * s, 0, -t2 * .03 * s, 0, t0 * .03 * s, C[2][0], C[2][1], C[2][2], 0, 0);
    KD(x - f0 * .05 * s, y + .28 * s, z - f2 * .05 * s, f0 * .2 * s, 0, f2 * .2 * s, 0, .07 * s, 0, r0 * .025 * s, 0, r2 * .025 * s, C[2][0], C[2][1], C[2][2], 0, 0);
    for (let k = -1; k <= 1; k += 2) KD(x + f0 * .53 * s + r0 * .115 * s * k, y + .05 * s, z + f2 * .53 * s + r2 * .115 * s * k, f0 * .04 * s, 0, f2 * .04 * s, 0, .045 * s, 0, r0 * .014 * s, 0, r2 * .014 * s, 20, 22, 28, 0, 0);
  }
  for (const c of yengecler) {
    if (c.gizle) continue;      // (yengeç ölçeği YENGEC_M: dosyanın başında)
    // m: yengecin ölçeği (YENGEC_M). s: yürüdüğü yan yön, f: baktığı yön.
    const m = YENGEC_M, s0 = Math.cos(c.fyon) * m, s2 = Math.sin(c.fyon) * m, f0 = -s2, f2 = s0, x = c.fx + .5, y = c.fy, z = c.fz + .5;
    const kalk = Math.min(1, c.urk / 20), ac = kalk > 0 ? .5 + .5 * Math.sin(zs * 9) : 0;
    KD(x, y + .3 * m, z, f0 * .3, 0, f2 * .3, 0, .15 * m, 0, s0 * .46, 0, s2 * .46, 212, 70, 44, 0, 0);
    KD(x - f0 * .03, y + .43 * m, z - f2 * .03, f0 * .22, 0, f2 * .22, 0, .05 * m, 0, s0 * .36, 0, s2 * .36, 238, 112, 74, 0, 0);
    for (let k = -1; k <= 1; k += 2) {
      const ex = x + f0 * .27 + s0 * .15 * k, ez = z + f2 * .27 + s2 * .15 * k;
      KD(ex, y + .52 * m, ez, .03 * m, 0, 0, 0, .1 * m, 0, 0, 0, .03 * m, 156, 44, 32, 0, 0);
      KD(ex, y + .64 * m, ez, .052 * m, 0, 0, 0, .052 * m, 0, 0, 0, .052 * m, 24, 20, 22, 0, 0);
      const kx = x + s0 * .52 * k, kz = z + s2 * .52 * k;
      KD(kx + f0 * .38, y + (.27 + kalk * .2) * m, kz + f2 * .38, f0 * .14, kalk * .06 * m, f2 * .14, 0, .06 * m, 0, s0 * .07, 0, s2 * .07, 212, 70, 44, 0, 0);
      KD(kx + f0 * .6, y + (.3 + kalk * .36) * m, kz + f2 * .6, f0 * .13, kalk * .05 * m, f2 * .13, 0, (.1 + ac * .03) * m, 0, s0 * .1, 0, s2 * .1, 244, 130, 90, 0, 0);
      for (let j = 0; j < 3; j++) {
        const kal = Math.max(0, Math.sin(c.faz * 2 + j * 2.1 + (k > 0 ? 0 : 3.14))) * .1;
        const bx = x + s0 * .56 * k + f0 * (-.2 + j * .17), bz = z + s2 * .56 * k + f2 * (-.2 + j * .17);
        KD(bx + s0 * .1 * k, y + (.13 + kal) * m, bz + s2 * .1 * k, s0 * .16 * k, -.1 * m, s2 * .16 * k, 0, .035 * m, 0, f0 * .035, 0, f2 * .035, 190, 58, 38, 0, 0);
      }
    }
  }
  for (const k of kelebekler) {
    if (k.gizle) continue;
    const m = 1.9, f0 = Math.cos(k.yon) * m, f2 = Math.sin(k.yon) * m, r0 = -f2, r2 = f0, C = KELEBEK_R[k.r & 3];
    const a = k.kon > 0 ? .55 + .45 * Math.sin(k.faz * 2) : Math.sin(k.faz * 1.7) * 1.05 + .15, ca = Math.cos(a), sa = Math.sin(a) * m;
    KD(k.x, k.y, k.z, f0 * .17, 0, f2 * .17, 0, .035 * m, 0, r0 * .035, 0, r2 * .035, 44, 36, 32, 0, 0);
    for (let s = -1; s <= 1; s += 2) {
      const w0 = r0 * s * ca, w1 = sa, w2 = r2 * s * ca, n0 = -r0 * s * sa / m, n1 = ca * m, n2 = -r2 * s * sa / m;
      KD(k.x + f0 * .07 + w0 * .21, k.y + w1 * .21, k.z + f2 * .07 + w2 * .21, f0 * .14, 0, f2 * .14, n0 * .012, n1 * .012, n2 * .012, w0 * .21, w1 * .21, w2 * .21, C[0][0], C[0][1], C[0][2], 0, 0);
      KD(k.x - f0 * .1 + w0 * .15, k.y + w1 * .15, k.z - f2 * .1 + w2 * .15, f0 * .1, 0, f2 * .1, n0 * .012, n1 * .012, n2 * .012, w0 * .15, w1 * .15, w2 * .15, C[1][0], C[1][1], C[1][2], 0, 0);
    }
  }
  for (const c of bulutlar) {
    if (c.b <= .01) continue;
    const koyu = c.sus ? 0 : Math.min(1, c.nem / 110), fk = c.firtina ? 1 : 0, r = kar(kar(250, 138, koyu), 86, fk) | 0, gg = kar(kar(251, 148, koyu), 87, fk) | 0, b = kar(kar(255, 168, koyu), 92, fk) | 0, bb = c.b * c.b * (3 - 2 * c.b);      // 1.5: fırtına bulutu kara
    // Gövde, çevresinde yedi öbek, üstte dört kabarıklık: yassı levha yerine küme küme, kabarık bir bulut
    KD(c.x, c.y - .1, c.z, c.r * .66 * bb, 0, 0, 0, .85 * bb, 0, 0, 0, c.r * .54 * bb, r, gg, b, 0, 2);
    for (let k = 0; k < 7; k++) {
      const h1 = hash3(k, 1, 0, c.tohum), h2 = hash3(k, 2, 0, c.tohum), h3 = hash3(k, 3, 0, c.tohum), h4 = hash3(k, 4, 0, c.tohum);
      const ac = k / 7 * 6.283 + h1, u = c.r * (.5 + h2 * .36);
      KD(c.x + Math.cos(ac) * u, c.y + (h3 - .5) * .7 - .1, c.z + Math.sin(ac) * u * .85, c.r * (.24 + h4 * .16) * bb, 0, 0, 0, (.5 + h1 * .45) * bb, 0, 0, 0, c.r * (.22 + h3 * .16) * bb, r, gg, b, 0, 2);
    }
    for (let k = 0; k < 4; k++) {
      const h1 = hash3(k, 5, 0, c.tohum), h2 = hash3(k, 6, 0, c.tohum), ac = k * 1.5708 + h1 * 1.5, u = c.r * (.14 + h2 * .26);
      KD(c.x + Math.cos(ac) * u, c.y + (.75 + h1 * .3) * bb, c.z + Math.sin(ac) * u * .8, c.r * (.2 + h2 * .12) * bb, 0, 0, 0, (.45 + h2 * .35) * bb, 0, 0, 0, c.r * (.18 + h1 * .12) * bb, Math.min(255, r + 5), Math.min(255, gg + 4), b, 0, 2);
    }
  }
  // 1.5: Yıldırım: bulutla yer arasında kırık, ışıyan bir çizgi; titreyerek söner
  for (const s of simsekler) {
    if (s.omur < s.en - 6 && (s.omur & 3) === 1) continue;      // titreyerek söner: arada bir kare görünmez
    const isi = 255;
    const seg = (p, q, k) => {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], u = Math.hypot(dx, dy, dz) || 1, ux = dx / u, uy = dy / u, uz = dz / u;
      const w = Math.abs(uy) < .9 ? [0, 1, 0] : [1, 0, 0];
      let ax = uy * w[2] - uz * w[1], ay = uz * w[0] - ux * w[2], az = ux * w[1] - uy * w[0];
      const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
      const ex = uy * az - uz * ay, ey = uz * ax - ux * az, ez = ux * ay - uy * ax;
      KD((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, ax * k, ay * k, az * k, dx / 2, dy / 2, dz / 2, ex * k, ey * k, ez * k, 232, 238, 255, isi, 0);
    };
    for (let n = 1; n < s.yol.length; n++) seg(s.yol[n - 1], s.yol[n], .06);
    for (const [p, q] of s.dal) seg(p, q, .035);
  }
  for (const c of bocekler) {
    const par = Math.max(0, Math.sin(c.faz * 2.3 + c.p)) ** 2 * c.sol;
    KD(c.x, c.y, c.z, .05, 0, 0, 0, .05, 0, 0, 0, .05, 216, 255, 120, (40 + 215 * par) | 0, 0);
  }
  // Alevlerin çekirdeği: titreşen, ışıyan kutular
  const adim_ = nAtesL > 240 ? Math.ceil(nAtesL / 240) : 1;
  for (let n = 0; n < nAtesL; n += adim_) {
    const i = atesL[n];
    if (g[i] !== ATES) continue;
    const x = i % NX, z = ((i / NX) | 0) % NZ, y = (i / SY) | 0, tt = Math.sin(zs * 13 + i * 1.7) * .5 + .5, h = .2 + tt * .2 + Math.min(.2, d[i] * .012);
    KD(x + .5, y + h, z + .5, .2 + tt * .08, 0, 0, 0, h, 0, 0, 0, .2 + (1 - tt) * .08, 255, 150 + (tt * 60 | 0), 40, 235, 0);
  }
  nKutuD = kd;
}

/* Parçacıklar */
const T_KABARCIK = 0, T_BUHAR = 1, T_YAGMUR = 2, T_ALEV = 3, T_KIVILCIM = 4, T_DUMAN = 5, T_SICRAMA = 6, T_YAPRAK = 7, T_POLEN = 8, T_PARILTI = 9, T_KAR = 10, T_ROKET = 11, T_FISEK = 12, T_KIRINTI = 13;
// 1.5: Kırıntı: düşen, sekmeyen küçük parça (kemirilen havuç, yıkılan kumdan kale, kazılan cevher). Renkleri KR_ sırasıyla (02f-hayvan.js).
const KIRINTI_R = [[104, 170, 70], [238, 132, 40], [226, 202, 146], [132, 134, 140], [44, 42, 44], [176, 112, 84], [244, 200, 70], [150, 214, 236], [248, 246, 240], [118, 84, 56]];      // 1.6: toprak (sincap kazarken)
const TOZ_EN = 2000, TOZ_B = 24;
const FISEK_R = [[255, 96, 84], [255, 204, 76], [116, 226, 126], [96, 176, 255], [232, 126, 255], [255, 255, 238]];
const parlamalar = [];      // havai fişeğin çevreye vurduğu ışık: [x, y, z, r, g, b, kalan, ömür]
let fisekSay = 0;
const tzX = new Float32Array(TOZ_EN), tzY = new Float32Array(TOZ_EN), tzZ = new Float32Array(TOZ_EN), tzVX = new Float32Array(TOZ_EN), tzVY = new Float32Array(TOZ_EN), tzVZ = new Float32Array(TOZ_EN);
const tzO = new Float32Array(TOZ_EN), tzO0 = new Float32Array(TOZ_EN), tzB = new Float32Array(TOZ_EN), tzT = new Uint8Array(TOZ_EN), tzR = new Uint8Array(TOZ_EN);
let nToz = 0, nTozCiz = 0;
const TOZ_CIZ_EN = TOZ_EN + 1500, tozA = new ArrayBuffer(TOZ_CIZ_EN * TOZ_B), tozF = new Float32Array(tozA), tozU = new Uint8Array(tozA);

function tozEkle(tur, x, y, z, vx, vy, vz, omur, boyut, renk) {
  if (nToz >= TOZ_EN) return;
  const n = nToz++;
  tzT[n] = tur; tzX[n] = x; tzY[n] = y; tzZ[n] = z; tzVX[n] = vx; tzVY[n] = vy; tzVZ[n] = vz; tzO[n] = tzO0[n] = omur; tzB[n] = boyut; tzR[n] = renk | 0;
}
function tozSil(n) {
  const s = --nToz;
  if (n !== s) { tzT[n] = tzT[s]; tzX[n] = tzX[s]; tzY[n] = tzY[s]; tzZ[n] = tzZ[s]; tzVX[n] = tzVX[s]; tzVY[n] = tzVY[s]; tzVZ[n] = tzVZ[s]; tzO[n] = tzO[s]; tzO0[n] = tzO0[s]; tzB[n] = tzB[s]; tzR[n] = tzR[s]; }
}
// Havai fişek: roket yükselir, tepede renkli bir küre gibi açılır
function havaiFisek(x, y, z) {
  tozEkle(T_ROKET, x, y, z, (rnd() - .5) * .03, .3 + rnd() * .06, (rnd() - .5) * .03, 28 + rnd() * 16, .1, (rnd() * FISEK_R.length) | 0);
  sesCal('havai', .5); olay(K_HAVAI);
}
function fisekPatla(x, y, z, renk) {
  const ikinci = (renk + 1 + ((rnd() * 4) | 0)) % FISEK_R.length, adet = 56, c = FISEK_R[renk];
  for (let k = 0; k < adet; k++) {
    const u = 1 - 2 * (k + .5) / adet, rr = Math.sqrt(1 - u * u), ac = k * 2.39996 + rnd() * .3, hiz = .15 + rnd() * .05;
    tozEkle(T_FISEK, x, y, z, Math.cos(ac) * rr * hiz, u * hiz, Math.sin(ac) * rr * hiz, 55 + rnd() * 35, .1, (k & 3) === 0 ? ikinci : renk);
  }
  parlamalar.push([x, y, z, c[0] * .55, c[1] * .55, c[2] * .55, 28, 28]); fisekSay++;
  hacimKirli = true;
  sesCal('patla', .8);
}
const hucreTur = (x, y, z) => (x < 1 || x >= NX - 1 || y < 1 || y >= NY - 1 || z < 1 || z >= NZ - 1) ? DUVAR : g[(y | 0) * SY + (z | 0) * SZ + (x | 0)];

// Ateşten alev ve duman, lavdan kıvılcım, kirazdan yaprak, gün ışığında uçuşan tozlar
// Düşen yaprak: 0–2 kiraz çiçeği (pembe), 3–6 güz yaprağı (turuncu, kızıl, sarı, kahve)
const YAPRAK_TOZ = [[250, 176, 200], [240, 150, 184], [252, 206, 220], [232, 128, 40], [204, 70, 42], [236, 188, 62], [156, 104, 58]];
function tozYay(k) {
  if (nAtesL) {
    const adet = Math.min(7, 1 + (nAtesL >> 3));
    for (let n = 0; n < adet; n++) {
      const i = atesL[(rnd() * nAtesL) | 0], t = g[i];
      if (t !== ATES && t !== KOR) continue;
      const x = i % NX + .5 + (rnd() - .5) * .6, z = ((i / NX) | 0) % NZ + .5 + (rnd() - .5) * .6, y = ((i / SY) | 0) + (t === KOR ? 1 : .5);
      tozEkle(T_ALEV, x, y, z, (rnd() - .5) * .012, .035 + rnd() * .03, (rnd() - .5) * .012, 22 + rnd() * 20, .34 + rnd() * .22);
      if (rnd() < .1) tozEkle(T_KIVILCIM, x, y + .3, z, (rnd() - .5) * .05, .05 + rnd() * .05, (rnd() - .5) * .05, 50 + rnd() * 50, .04);
      if (rnd() < .16) tozEkle(T_DUMAN, x, y + .9, z, (rnd() - .5) * .01, .03 + rnd() * .015, (rnd() - .5) * .01, 110 + rnd() * 70, .5);
    }
  }
  if (nLavL && rnd() < .12 * k) {
    const i = lavL[(rnd() * nLavL) | 0];
    if (g[i] === LAV) tozEkle(T_KIVILCIM, i % NX + rnd(), ((i / SY) | 0) + 1.05, ((i / NX) | 0) % NZ + rnd(), (rnd() - .5) * .03, .03 + rnd() * .05, (rnd() - .5) * .03, 40 + rnd() * 50, .045);
  }
  // Meşale ve kamp ateşi alevleri, bacalardan duman, fıskiyelerden su
  for (let n = Math.min(alevL.length, 10); n > 0; n--) {
    const p = alevL.length > 10 ? alevL[(rnd() * alevL.length) | 0] : alevL[n - 1], b = p[3];
    if (rnd() < .75 * k) tozEkle(T_ALEV, p[0] + (rnd() - .5) * .16 * b, p[1], p[2] + (rnd() - .5) * .16 * b, (rnd() - .5) * .008, .022 + rnd() * .02, (rnd() - .5) * .008, 16 + rnd() * 16, (.2 + rnd() * .14) * b);
    if (rnd() < .03 * k * b) tozEkle(T_KIVILCIM, p[0], p[1] + .2, p[2], (rnd() - .5) * .04, .04 + rnd() * .04, (rnd() - .5) * .04, 40 + rnd() * 40, .035);
    if (b > 1 && rnd() < .08 * k) tozEkle(T_DUMAN, p[0], p[1] + .7, p[2], (rnd() - .5) * .008, .026 + rnd() * .012, (rnd() - .5) * .008, 100 + rnd() * 60, .4);
  }
  for (const r of yapilar) {
    if (rnd() > .09 * k) continue;
    const p = yapiNokta(r, 'baca');
    if (p && g[p[1] * SY + p[2] * SZ + p[0]] === HAVA) tozEkle(T_DUMAN, p[0] + .5, p[1] + .1, p[2] + .5, (rnd() - .5) * .006 + .004, .022 + rnd() * .01, (rnd() - .5) * .006, 150 + rnd() * 90, .42);
  }
  for (const p of fiskiyeL) {
    const a = rnd() * 6.283, h = .012 + rnd() * .012;
    tozEkle(T_SICRAMA, p[0], p[1], p[2], Math.cos(a) * h, .13 + rnd() * .03, Math.sin(a) * h, 34, .06);
  }
  // Kiraz baharda çiçek döker; sonbaharda meşe ve kiraz yaprak döker (turuncu, kızıl, sarı, kahve)
  if (agaclar.length && rnd() < (.05 + .14 * mevsimW[2]) * k) {
    const a = agaclar[(rnd() * agaclar.length) | 0], guz = rnd() < mevsimW[2] / (mevsimW[0] + mevsimW[2] + 1e-6);
    if (a.asama >= 3 && (guz ? a.tur === T_MESE || a.tur === T_KIRAZ : a.tur === T_KIRAZ && rnd() < mevsimW[0])) {
      const ac = rnd() * 6.283, u = rnd() * 3;
      tozEkle(T_YAPRAK, a.x + .5 + Math.cos(ac) * u, a.y + a.boy + 1 + rnd() * 2, a.z + .5 + Math.sin(ac) * u, (rnd() - .5) * .02, -.012 - rnd() * .01, (rnd() - .5) * .02, 400, guz ? .12 : .11, guz ? 3 + ((rnd() * 4) | 0) : (rnd() * 3) | 0);
    }
  }
  // Kışın fanusun içinde ince kar serpiştirir
  if (mevsimW[3] > .3 && rnd() < .3 * mevsimW[3] * k) {
    const ac = rnd() * 6.283, u = Math.sqrt(rnd()) * (RAD - 2), x = CX + Math.cos(ac) * u, z = CZ + Math.sin(ac) * u, ty = tavan[sinirla(z | 0, 0, NZ - 1) * NX + sinirla(x | 0, 0, NX - 1)];
    if (ty > 6) tozEkle(T_KAR, x, ty - 1.5 - rnd() * 2, z, (rnd() - .5) * .01, -.03 - rnd() * .02, (rnd() - .5) * .01, 900, .05 + rnd() * .04);
  }
  if (IS.gunduz > .5 && rnd() < .04 * k * (1 - mevsimW[3])) {
    const ac = rnd() * 6.283, u = Math.sqrt(rnd()) * (RAD - 5), x = CX + Math.cos(ac) * u, z = CZ + Math.sin(ac) * u, ty = ustKati(x | 0, z | 0);
    tozEkle(T_POLEN, x, ty + 1.5 + rnd() * 9, z, (rnd() - .5) * .008, (rnd() - .5) * .004, (rnd() - .5) * .008, 380 + rnd() * 240, .055);
  }
}

function tozGuncelle(k) {
  for (let n = parlamalar.length - 1; n >= 0; n--) { parlamalar[n][6] -= k; if (parlamalar[n][6] <= 0) parlamalar.splice(n, 1); }
  for (let n = nToz - 1; n >= 0; n--) {
    const t = tzT[n];
    tzO[n] -= k;
    if (tzO[n] <= 0) { if (t === T_ROKET) fisekPatla(tzX[n], tzY[n], tzZ[n], tzR[n]); tozSil(n); continue; }
    tzX[n] += tzVX[n] * k; tzY[n] += tzVY[n] * k; tzZ[n] += tzVZ[n] * k;
    if (t === T_YAGMUR) {
      const c = hucreTur(tzX[n], tzY[n], tzZ[n]);
      if (c !== HAVA && c !== BUHAR) {
        if (c !== DUVAR) for (let q = 0; q < 2; q++) tozEkle(T_SICRAMA, tzX[n], Math.ceil(tzY[n]) + .05, tzZ[n], (rnd() - .5) * .07, .05 + rnd() * .05, (rnd() - .5) * .07, 16 + rnd() * 10, .07);
        tozSil(n);
      }
    } else if (t === T_KABARCIK) {
      tzX[n] += Math.sin(tzO[n] * .3) * .004 * k;
      if (hucreTur(tzX[n], tzY[n] + .2, tzZ[n]) !== SU) tozSil(n);
    } else if (t === T_SICRAMA) tzVY[n] -= .009 * k;
    else if (t === T_KIRINTI) {
      tzVY[n] -= .006 * k;
      const c = hucreTur(tzX[n], tzY[n] - .04, tzZ[n]);
      if (c !== HAVA && c !== BUHAR && !OT[c] && tzVY[n] < 0) { tzVX[n] = tzVY[n] = tzVZ[n] = 0; if (c === SU) tozSil(n); else if (tzO[n] > 30) tzO[n] = 30; }
    }
    else if (t === T_KIVILCIM) { tzVY[n] -= .0012 * k; tzVX[n] += (rnd() - .5) * .006 * k; tzVZ[n] += (rnd() - .5) * .006 * k; }
    else if (t === T_YAPRAK) {
      tzVX[n] += Math.sin(tzO[n] * .11 + n) * .0012 * k; tzVZ[n] += Math.cos(tzO[n] * .09 + n) * .0012 * k;
      const c = hucreTur(tzX[n], tzY[n] - .1, tzZ[n]);
      if (c !== HAVA && c !== YAPRAK && tzO[n] > 40) { tzVX[n] = tzVY[n] = tzVZ[n] = 0; tzO[n] = 40; }
    } else if (t === T_KAR) {
      tzX[n] += Math.sin(tzO[n] * .05 + n) * .006 * k; tzZ[n] += Math.cos(tzO[n] * .04 + n * 1.7) * .006 * k;
      const c = hucreTur(tzX[n], tzY[n], tzZ[n]);
      if (c !== HAVA && c !== BUHAR) tozSil(n);
    } else if (t === T_ROKET) {
      if (rnd() < .8 * k) tozEkle(T_KIVILCIM, tzX[n], tzY[n] - .2, tzZ[n], (rnd() - .5) * .02, -.02, (rnd() - .5) * .02, 14 + rnd() * 10, .035);
      const c = hucreTur(tzX[n], tzY[n] + 1.5, tzZ[n]);
      if (c !== HAVA && c !== BUHAR) tzO[n] = 0;              // tavana ya da bir şeye yaklaştı: şimdi patlar
    } else if (t === T_FISEK) {
      const s = Math.pow(.955, k);
      tzVX[n] *= s; tzVY[n] = tzVY[n] * s - .0016 * k; tzVZ[n] *= s;
    } else if (t === T_DUMAN || t === T_BUHAR) { tzVX[n] *= .99; tzVZ[n] *= .99; if (hucreTur(tzX[n], tzY[n] + .6, tzZ[n]) === DUVAR) tzVY[n] = 0; }
  }
}

// Parçacıkları ve her karede yeniden kurulan benekleri (buhar, ateş böceği ışığı) çizim tamponuna yaz
function tozOrnekle(zs) {
  let m = 0;
  const yaz = (x, y, z, boy, r, gg, b, a, uz, katki, sert) => {
    if (m >= TOZ_CIZ_EN) return;
    const o = m * 6, q = m * TOZ_B + 16;
    tozF[o] = x; tozF[o + 1] = y; tozF[o + 2] = z; tozF[o + 3] = boy;
    tozU[q] = r; tozU[q + 1] = gg; tozU[q + 2] = b; tozU[q + 3] = a; tozU[q + 4] = uz; tozU[q + 5] = katki; tozU[q + 6] = sert; tozU[q + 7] = 0;
    m++;
  };
  const gunIsik = Math.min(1, .25 + IS.gunduz);
  for (let n = 0; n < nBuhar; n++) {
    const i = buharL[n];
    if (g[i] !== BUHAR) continue;
    const x = i % NX, z = ((i / NX) | 0) % NZ, y = (i / SY) | 0, f = i * .7;
    yaz(x + .5 + Math.sin(zs * 1.3 + f) * .25, y + .5 + Math.sin(zs * 1.7 + f * 1.3) * .2, z + .5 + Math.cos(zs * 1.1 + f) * .25, .85 + Math.sin(zs + f) * .15, 255 * gunIsik, 255 * gunIsik, 255 * gunIsik, Math.min(120, 40 + d[i]), 0, 0, 0);
  }
  for (let n = 0; n < nToz; n++) {
    const t = tzT[n], u = tzO[n] / tzO0[n], x = tzX[n], y = tzY[n], z = tzZ[n], b = tzB[n];
    switch (t) {
      case T_KABARCIK: yaz(x, y, z, b * .5, 220, 240, 255, 150, 0, 0, 255); break;
      case T_BUHAR: yaz(x, y, z, b * (1.6 - u * .8), 255 * gunIsik, 255 * gunIsik, 255 * gunIsik, 90 * u, 0, 0, 0); break;
      case T_YAGMUR: yaz(x, y, z, .05, 205, 228, 252, 150, 200, 0, 255); break;
      case T_ALEV: yaz(x, y, z, b * (.35 + u * .75), 255, 110 + 120 * u, 30 + 60 * u * u, 200 * Math.min(1, u * 2), 0, 255, 0); break;
      case T_KIVILCIM: yaz(x, y, z, b, 255, 190, 80, 255 * Math.min(1, u * 3), 0, 255, 255); break;
      case T_DUMAN: yaz(x, y, z, b * (2.1 - u * 1.2), 60, 58, 60, 70 * u * Math.min(1, (1 - u) * 6), 0, 0, 0); break;
      case T_SICRAMA: yaz(x, y, z, b, 205, 228, 250, 210 * u, 0, 0, 255); break;
      case T_YAPRAK: { const c = YAPRAK_TOZ[tzR[n] % YAPRAK_TOZ.length]; yaz(x, y, z, b, c[0], c[1], c[2], 255 * Math.min(1, tzO[n] / 30) * gunIsik + 40 * (1 - gunIsik), 0, 0, 255); break; }
      case T_KIRINTI: { const c = KIRINTI_R[tzR[n] % KIRINTI_R.length], gi = .35 + .65 * gunIsik; yaz(x, y, z, b, c[0] * gi, c[1] * gi, c[2] * gi, 255 * Math.min(1, tzO[n] / 20), 0, tzR[n] === 7 ? 120 : 0, 255); break; }
      case T_POLEN: yaz(x, y, z, b, 255, 246, 200, 150 * Math.sin(u * 3.1416) * IS.gunduz * (.6 + .4 * Math.sin(zs * 3 + n)), 0, 255, 0); break;
      case T_PARILTI: yaz(x, y, z, b * u, 255, 250, 220, 255 * u, 0, 255, 0); break;
      case T_KAR: yaz(x, y, z, b, 255 * gunIsik, 255 * gunIsik, 255 * gunIsik, 230 * Math.min(1, tzO[n] / 20), 0, 0, 255); break;
      case T_ROKET: yaz(x, y, z, b, 255, 226, 150, 255, 0, 255, 0); break;
      case T_FISEK: { const c = FISEK_R[tzR[n] % FISEK_R.length], p = u > .25 ? 1 : .5 + .5 * Math.sin(zs * 40 + n); yaz(x, y, z, b * (.55 + .45 * u), c[0], c[1], c[2], 255 * Math.min(1, u * 2.2) * p, 0, 255, 0); break; }
    }
  }
  // 1.5: Yıldırımın çevresindeki mavimsi ışıltı
  for (const s of simsekler) {
    if (s.omur < s.en - 6 && (s.omur & 3) === 1) continue;
    const a = Math.min(1, s.omur / 8) * 110;
    for (let n = 1; n < s.yol.length; n++) { const p = s.yol[n - 1], q = s.yol[n]; for (let t = 0; t < 1; t += .34) yaz(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, .7, 160, 190, 255, a, 0, 255, 0); }
  }
  // Deniz fenerinin gece dönen ışık demeti
  if (gece > .5) for (const o of fenerL) {
    const ac = zs * .8 + o.x, c = Math.cos(ac), s = Math.sin(ac);
    for (let j = 1; j <= 9; j++) yaz(o.x + .5 + c * j * 1.5, o.y + .3 - j * .32, o.z + .5 + s * j * 1.5, .55 + j * .2, 255, 240, 190, 62 - j * 6, 0, 255, 0);
    yaz(o.x + .5, o.y + .3, o.z + .5, 1.3, 255, 240, 190, 120, 0, 255, 0);
  }
  for (const c of bocekler) {
    const par = Math.max(0, Math.sin(c.faz * 2.3 + c.p)) ** 2 * c.sol;
    if (par > .02) yaz(c.x, c.y, c.z, .75, 190, 255, 90, 120 * par, 0, 255, 0);
  }
  nTozCiz = m;
}

