/* ---------- Çizim: dünyayı yüzlere ve kutulara çevirme ---------- */
const HX = NX >> 2, HY = NY >> 2, HZ = NZ >> 2;       // ışık hacmi: 16×12×16 (1.6, büyük fanus: 24×14×24)
const YUZ_N = [1, -1, SY, -SY, SZ, -SZ], YUZ_U = [SY, SZ, SZ, 1, 1, SY], YUZ_V = [SZ, SY, 1, SZ, SY, 1];
let yuzV = new Uint8Array(8 * 70000), camV = new Uint8Array(8 * 3000), suV = new Uint8Array(8 * 26000), damlaV = new Uint8Array(8 * 6000);
let nYuz = 0, nCam = 0, nSuY = 0, nDamla = 0;
const KUTU_B = 56;
let kutuSA = new ArrayBuffer(KUTU_B * 12000), kutuSF = new Float32Array(kutuSA), kutuSU = new Uint8Array(kutuSA), nKutuS = 0;
const KUTU_D_EN = BUYUK ? 6400 : 4200, kutuDA = new ArrayBuffer(KUTU_B * KUTU_D_EN), kutuDF = new Float32Array(kutuDA), kutuDU = new Uint8Array(kutuDA);
let nKutuD = 0;
const buharL = new Int32Array(alanla(1200)), atesL = new Int32Array(alanla(1600)), lavL = new Int32Array(alanla(700));
let nBuhar = 0, nAtesL = 0, nLavL = 0;
const hacimF = new Float32Array(HX * HY * HZ * 3), hacimG = new Float32Array(HX * HY * HZ * 3), hacimU = new Uint8Array(HX * HY * HZ * 4);
const hacimTaban = new Uint8Array(HX * HY * HZ * 4);
let hacimKirli = true, hacimDolu = false, hacimHam = true;
const yuklenen = { yuz: -1, cam: -1, su: -1, damla: -1, kutu: -1 };
let catiGizli = false;                                // çatıları gizle: evlerin içi görünsün
const kapiL = [];                                     // kilitli kapıların alt küpleri: kanatları her karede çizilir (açık kapınınki açık)
let bekciFenerOnce = false;      // 1.6
const alevL = [], fiskiyeL = [], pervaneL = [], fenerL = [], yuzenL = [], nilL = [];      // eşyalardan toplanan: alev noktaları, fıskiyeler, değirmen kanatları, fener ışıkları, sandallar

const suGibi = j => { const t = g[j]; return t === SU || t === YOSUN || (t === FILIZ && d[j] > 127); };
const suAcik = j => { const t = g[j]; return !(DOLU[t] || t === SU || t === YOSUN || (t === FILIZ && d[j] > 127)); };
const ruz = h => Math.min(255, (Math.min(1, h * .15) * 127.5) | 0);

function kutuYaz(F, U, n, cx, cy, cz, ax, ay, az, bx, by, bz, ex, ey, ez, r, gg, b, w0, w1, isi, tur) {
  const o = n * 14;
  F[o] = cx; F[o + 1] = cy; F[o + 2] = cz; F[o + 3] = ax; F[o + 4] = ay; F[o + 5] = az;
  F[o + 6] = bx; F[o + 7] = by; F[o + 8] = bz; F[o + 9] = ex; F[o + 10] = ey; F[o + 11] = ez;
  const q = n * 56 + 48;
  U[q] = r; U[q + 1] = gg; U[q + 2] = b; U[q + 3] = 255; U[q + 4] = w0; U[q + 5] = w1; U[q + 6] = isi; U[q + 7] = tur;
}
// Sabit kutu ekle (otlar, çiçekler); gerekirse tamponu büyüt.
function kutuSYer() {
  if ((nKutuS + 1) * KUTU_B > kutuSA.byteLength) {
    const yeni = new ArrayBuffer(kutuSA.byteLength * 2);
    new Uint8Array(yeni).set(kutuSU); kutuSA = yeni; kutuSF = new Float32Array(yeni); kutuSU = new Uint8Array(yeni);
  }
}
function KS(cx, cy, cz, ax, ay, az, bx, by, bz, ex, ey, ez, r, gg, b, w0, w1, tur, isi) {
  kutuSYer();
  kutuYaz(kutuSF, kutuSU, nKutuS++, cx, cy, cz, ax, ay, az, bx, by, bz, ex, ey, ez, r, gg, b, w0, w1, isi || 0, tur);
}
// Eksenlere dik sabit kutu (eşyalar, süsler): merkez, yarı ölçüler, renk, ışıma, malzeme
function KE(cx, cy, cz, hx, hy, hz, r, gg, b, isi, mat) {
  kutuSYer();
  kutuYaz(kutuSF, kutuSU, nKutuS++, cx, cy, cz, hx, 0, 0, 0, hy, 0, 0, 0, hz, r, gg, b, 0, 0, isi, mat || 0);
}
// Eşyanın kutularını yönüne göre çevirip sırayla verir. Yalnızca gece yanan parçalar gündüz ışımaz.
// Kutu: [x0, y0, z0, x1, y1, z1, renk, ışıma, yalnızca gece, malzeme]. Malzeme yazılmamışsa renginden çıkarılır.
const kutuCoz = q => { const n = parseInt(q[6].slice(1), 16); return [q[0], q[1], q[2], q[3], q[4], q[5], n >> 16, (n >> 8) & 255, n & 255, q[7] || 0, q[8] || 0, q[9] !== undefined ? q[9] : q[7] ? 0 : RENK_MALZ[q[6]] || 0, q[10] || 0]; };
for (const T of ESYA_T) T.kr = T.kutu.map(kutuCoz);
function esyaKutular(k, x, y, z, yon, f, V) {
  const T = ESYA_T[k], en = T.en, yanar = gece > .5 || karanlikMi(x + .5, y + .5, z + .5);      // 1.5: karanlıkta (mağarada) gündüz de
  for (const q of T.kr) {
    const a = don2(en, yon, q[0], q[2]), b = don2(en, yon, q[3], q[5]), c = V && q[12] ? V[q[12]] : null;
    f(x + (a[0] + b[0]) / 2, y + (q[1] + q[4]) / 2, z + (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) / 2, (q[4] - q[1]) / 2, Math.abs(b[1] - a[1]) / 2, c ? c[0] : q[6], c ? c[1] : q[7], c ? c[2] : q[8], q[10] && !yanar ? 0 : q[9], q[11]);
  }
}
/* 1.4: Çitler komşularına göre birleşir. Her kurulumda hücre → çit haritası yeniden yapılır. Yanında (aynı katta) çit ya da o yöne uzanan çit kapısı
   olan yöne çit bağlanır. Yalnızca kendi ekseni boyunca bağlı (ya da hiç bağsız) çit eskisi gibi çizilir: iki ucunda direk, arasında kuşaklar ve çıtalar.
   Ekseninin yanlarından da bağı olan çit (köşe, T, artı) ortada bir direk ve her bağlı yöne yarım bir kuşakla çizilir; böylece köşeler boşluksuz birleşir. */
const citHucre = new Map();
function citHaritasi() { citHucre.clear(); for (const o of nesneler) if (ESYA_T[o.k].cit !== undefined) citHucre.set(o.y * SY + o.z * SZ + o.x, o); }
// Çit kapısının ekseni (kanadın uzandığı yön): 0 x boyunca, 1 z boyunca
const kapiEksen = i => (d[i] & 3) < 2 ? 0 : 1;
// i küpündeki çitten q yönüne (YAN sırası: +x, −x, +z, −z) bağ: 0 yok, 1 çit, 2 çit kapısı
function citBag(i, q) { const j = i + YAN[q]; if (citHucre.has(j)) return 1; return g[j] === KAPI && kapiCit(j) && kapiEksen(j) === q >> 1 ? 2 : 0; }
// Çit kapısının renkleri: iki yanındaki çitlerden birininki (yoksa doğal ahşap)
function citKapiRenk(i) { const s = kapiEksen(i) ? SZ : 1, a = citHucre.get(i + s) || citHucre.get(i - s); return CIT_RENK[a ? ESYA_T[a.k].cit : 0]; }
const CIT_SAYI = CIT_RENK.map(R => ({ d: hex3(R.direk), b: hex3(R.bas), c: hex3(R.cita) }));
function citCiz(o, dy) {
  const i = o.y * SY + o.z * SZ + o.x, R = CIT_SAYI[ESYA_T[o.k].cit], ex = o.yon & 1 ? 0 : 1, yb = o.y + dy;      // ex: kendi ekseni (0 x, 1 z)
  const b = [citBag(i, 0), citBag(i, 1), citBag(i, 2), citBag(i, 3)];
  // a ekseni boyunca u (0–1), dikinde w (0–1), yukarı y: küp içindeki kutu
  const K = (a, u0, u1, y0, y1, w0, w1, c) => {
    const x0 = a ? w0 : u0, x1 = a ? w1 : u1, z0 = a ? u0 : w0, z1 = a ? u1 : w1;
    KE(o.x + (x0 + x1) / 2, yb + (y0 + y1) / 2, o.z + (z0 + z1) / 2, (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2, c[0], c[1], c[2], 0, M_AHSAP);
  };
  // Kuşak ve çıtanın yanı: yön 2 ve 3'te ayna (eşyanın kendi çiziminde olduğu gibi)
  const W = (ayna, w0, w1) => ayna ? [1 - w1, 1 - w0] : [w0, w1];
  if (!(b[ex ? 0 : 2] || b[ex ? 1 : 3])) {
    // Düz çit: iki ucunda direk (yanında çit kapısı olan uçta direk yok: kapının dikmesi yeter, kuşak ona uzanır)
    const ayna = o.yon >= 2, ra = W(ayna, .47, .55), ca = W(ayna, .41, .47), uc0 = b[ex ? 3 : 1] !== 2, uc1 = b[ex ? 2 : 0] !== 2;
    if (uc0) { K(ex, 0, .12, 0, .9, .42, .58, R.d); K(ex, 0, .14, .9, .96, .4, .6, R.b); }
    if (uc1) { K(ex, .88, 1, 0, .9, .42, .58, R.d); K(ex, .86, 1, .9, .96, .4, .6, R.b); }
    const u0 = uc0 ? .12 : 0, u1 = uc1 ? .88 : 1;
    K(ex, u0, u1, .26, .38, ra[0], ra[1], R.d); K(ex, u0, u1, .6, .72, ra[0], ra[1], R.d);
    for (const [p0, p1, h] of [[.2, .32, .8], [.44, .56, .86], [.68, .8, .8]]) K(ex, p0, p1, .04, h, ca[0], ca[1], R.c);
    return;
  }
  // Köşe, T, artı: ortada direk; her bağlı yöne yarım kuşak ve bir çıta (yandaki çitin aynasıyla, kuşakları hizalansın)
  K(0, .4, .6, 0, .92, .4, .6, R.d); K(0, .38, .62, .92, .98, .38, .62, R.b);
  for (let q = 0; q < 4; q++) {
    if (!b[q]) continue;
    const a = q >> 1, art = !(q & 1), n = citHucre.get(i + YAN[q]), ayna = n ? n.yon >= 2 : o.yon >= 2, ra = W(ayna, .47, .55), ca = W(ayna, .41, .47);
    const u0 = art ? .6 : 0, u1 = art ? 1 : .4;
    K(a, u0, u1, .26, .38, ra[0], ra[1], R.d); K(a, u0, u1, .6, .72, ra[0], ra[1], R.d);
    K(a, art ? .74 : .14, art ? .86 : .26, .04, .8, ca[0], ca[1], R.c);
  }
}
// Eşyanın sahibi olan yapının takım renkleri (kapı kepenklerle aynı renge boyanır)
function sahipRenk(o) { if (!o.sahip) return null; for (const r of yapilar) if (r.id === o.sahip) return yapiVaryant(r).renk; return null; }
// Masa, sandık gibi bir eşyanın üstüne konan şey onun yüzeyine oturur (küpün tepesinde havada kalmaz).
function esyaOturma(o) {
  const a = nesneBul(o.x, o.y - 1, o.z);
  if (!a || a === o) return 0;
  const T = ESYA_T[a.k];
  return T.ust && a.y + T.yuk === o.y ? T.ust - T.yuk : 0;
}
function isikEkle(x, y, z, r, gg, b) {
  const hi = (sinirla(x >> 2, 0, HX - 1) + (sinirla(y >> 2, 0, HY - 1) + sinirla(z >> 2, 0, HZ - 1) * HY) * HX) * 3;
  hacimF[hi] += r; hacimF[hi + 1] += gg; hacimF[hi + 2] += b;
}
const TAC_R = [[226, 74, 70], [240, 128, 176], [247, 208, 72], [246, 244, 236], [150, 112, 222]];
// Yaprak küplerinin rengi (gölgelendiricideki ile aynı): tür × ton. Dallardan taşan öbekler bu renkle çizilir.
const YAPRAK_R = [];
for (let tur = 0; tur < 4; tur++) for (let ton = 0; ton < 4; ton++) {
  const A = [[.25, .49, .21], [.13, .33, .23], [.34, .56, .22]][tur], B = [[.4, .63, .27], [.2, .44, .28], [.48, .66, .27]][tur], C = [[.96, .66, .77], [.91, .55, .69], [.98, .79, .85]][ton % 3];
  YAPRAK_R.push(tur === 3 ? C.map(v => v * 255) : A.map((v, k) => (v + (B[k] - v) * ton / 3) * 255));
}
const b255 = v => v > 255 ? 255 : v < 0 ? 0 : v;

// Bitkinin kökünden bu hücreye kadar kaç hücre var (rüzgârda uç daha çok sallansın diye)
function kokYuksekligi(i) {
  let h = 0;
  for (let j = i - SY; h < 12; j -= SY, h++) { const t = g[j]; if (!(t === BITKI || t === FILIZ || t === YOSUN || (t === CICEK && d[j] === 5))) break; }
  return h;
}

// Tam küpün yüz malzemesi ve çeşidi (yarım küpler aynı malzemeyle çizilir): [malzeme, ek]
const malEk = (t, v) => t === TAHTA ? [12, (v & 15) << 4] : t === TUGLA ? [13, (v & 15) << 4] : t === KESME ? [14, (v & 15) << 4] : t === SIVA ? [15, (v & 15) << 4] : t === TAS ? [3, 0] : [12, 0];
function ornekle() {
  let ny = 0, nc = 0, ns = 0, nd = 0;
  gokGuncelle();      // 1.5: doğal küpler değiştiyse gün ışığı hacmi yeniden (karanlıktaki lambalar buna bakar)
  // Yarım küpün bir yüzü: köşe gölgesi tam küpünki gibi; yb 1 alt yarı, 2 üst yarı (gölgelendirici yüzü yarıya indirir)
  const yarimYuz = (x, y, z, i, f, m, ek, cs, yb) => {
    if (ny * 8 + 48 > yuzV.length) { const yeni = new Uint8Array(yuzV.length * 2); yeni.set(yuzV); yuzV = yeni; }
    const nn = i + YUZ_N[f], u = YUZ_U[f], v = YUZ_V[f];
    const a = OPAK[g[nn - u]], b = OPAK[g[nn + u]], c = OPAK[g[nn - v]], e = OPAK[g[nn + v]];
    let a00 = a && c ? 0 : 3 - a - c - OPAK[g[nn - u - v]], a10 = b && c ? 0 : 3 - b - c - OPAK[g[nn + u - v]];
    let a01 = a && e ? 0 : 3 - a - e - OPAK[g[nn - u + v]], a11 = b && e ? 0 : 3 - b - e - OPAK[g[nn + u + v]];
    if ((f === 2 && yb === 1) || (f === 3 && yb === 2)) a00 = a10 = a01 = a11 = 3;      // küpün ortasındaki yüz: köşe gölgesi yok
    const o = ny * 8;
    yuzV[o] = x; yuzV[o + 1] = y; yuzV[o + 2] = z; yuzV[o + 3] = f | ((a00 + a11 < a10 + a01 ? 1 : 0) << 3);
    yuzV[o + 4] = a00 | (a10 << 2) | (a01 << 4) | (a11 << 6); yuzV[o + 5] = m | (yb << 6); yuzV[o + 6] = cs; yuzV[o + 7] = ek;
    ny++;
  };
  nKutuS = 0; nBuhar = 0; nAtesL = 0; nLavL = 0; cicekL.length = 0; kapiL.length = 0;
  alevL.length = fiskiyeL.length = pervaneL.length = fenerL.length = yuzenL.length = nilL.length = 0;
  hacimF.fill(0);
  citHaritasi();      // 1.4: çitlerin ve çit kapılarının komşuluğu
  let isikVar = false;
  const geceMi = gece > .5;
  // Çatılar gizliyken çatı küpleri ve yapıların çatı hizasından yukarısı bu kurulumda yok sayılır: evlerin içi görünür.
  let sakli = null;
  if (catiGizli) {
    sakli = [];
    for (let i = SY; i < N - SY; i++) { const t = g[i]; if (t === KIREMIT || t === SAMAN) { sakli.push(i, t); g[i] = HAVA; } }
    for (const r of yapilar) {
      const cati = YAPI_T[r.k].cati;
      if (cati === undefined) continue;
      for (const [dx, dy, dz, t] of yapiPlan(r.k, r.yon).h) {
        if (!t || dy < cati) continue;
        const cx = r.x + dx, cy = r.y + dy, cz = r.z + dz;
        if (cx < 1 || cx > NX - 2 || cy < 1 || cy > NY - 2 || cz < 1 || cz > NZ - 2) continue;
        const i = cy * SY + cz * SZ + cx;
        if (g[i] === t) { sakli.push(i, t); g[i] = HAVA; }
      }
    }
  }
  for (let y = 1; y < NY - 1; y++) {
    for (let z = 1; z < NZ - 1; z++) {
      const x0 = satirBas[y * NZ + z], x1 = satirSon[y * NZ + z];
      if (!x1) continue;
      let i = (y * NZ + z) * NX + x0;
      for (let x = x0; x < x1; x++, i++) {
        const t = g[i];
        if (t === HAVA) continue;
        if (OPAK[t]) {
          if (ny * 8 + 48 > yuzV.length) { const yeni = new Uint8Array(yuzV.length * 2); yeni.set(yuzV); yuzV = yeni; }
          const dv = d[i], cs = (hs(i, 1) * 256) | 0;
          let mal = 0, ekU = 0, islak = -1, acik = 0;
          switch (t) {
            case KUM: mal = 0; break;
            case TOPRAK: mal = 1; break;
            case TAS: mal = 3; break;
            case KOMUR: case DEMIR_C: case ALTIN_C: mal = 23; ekU = (t - KOMUR) << 4; break;      // 1.5: cevher
            case KRISTAL: mal = 23; ekU = 3 << 4; { const hi = (x >> 2) + ((y >> 2) + (z >> 2) * HY) * HX; hacimF[hi * 3] += .003; hacimF[hi * 3 + 1] += .008; hacimF[hi * 3 + 2] += .013; isikVar = true; } break;      // kristal hafifçe ışır
            case BAZALT: mal = 4; break;
            case LAV: mal = 5; { const hi = (x >> 2) + ((y >> 2) + (z >> 2) * HY) * HX; hacimF[hi * 3] += .1; hacimF[hi * 3 + 1] += .038; hacimF[hi * 3 + 2] += .008; isikVar = true; } break;
            case ODUN: mal = 6; ekU = (dv & 7) << 4; break;
            case YAPRAK: mal = 7; ekU = (dv & 15) << 4; break;
            case KUL: mal = 8; break;
            case TAHTA: mal = 12; ekU = (dv & 15) << 4; break;      // çeşit: verinin alt dört biti (0.6'dan beri üçten fazla renk var)
            case TUGLA: mal = 13; ekU = (dv & 15) << 4; break;
            case KESME: mal = 14; ekU = (dv & 15) << 4; break;
            case SIVA: mal = 15; ekU = (dv & 15) << 4; break;
            case KIREMIT: mal = 16; ekU = (dv & 15) << 4; break;
            case SAMAN: mal = 17; ekU = (dv & 3) << 4; break;
            case KAR: mal = 18; break;
            case KOR: mal = 9; { const hi = (x >> 2) + ((y >> 2) + (z >> 2) * HY) * HX; hacimF[hi * 3] += .12; hacimF[hi * 3 + 1] += .04; hacimF[hi * 3 + 2] += .006; isikVar = true; if (nAtesL < atesL.length) atesL[nAtesL++] = i; } break;
          }
          for (let f = 0; f < 6; f++) {
            const nn = i + YUZ_N[f], tn = g[nn];
            if (OPAK[tn]) continue;
            let bay = 0, m = mal, ek = ekU;
            if (tn === DUVAR) { if (f === 3) continue; bay = 2; }
            else acik |= 1 << f;
            const u = YUZ_U[f], v = YUZ_V[f];
            const a = OPAK[g[nn - u]], b = OPAK[g[nn + u]], c = OPAK[g[nn - v]], e = OPAK[g[nn + v]];
            const a00 = a && c ? 0 : 3 - a - c - OPAK[g[nn - u - v]], a10 = b && c ? 0 : 3 - b - c - OPAK[g[nn + u - v]];
            const a01 = a && e ? 0 : 3 - a - e - OPAK[g[nn - u + v]], a11 = b && e ? 0 : 3 - b - e - OPAK[g[nn + u + v]];
            if (a00 + a11 < a10 + a01) bay |= 1;
            if (tn === SU || tn === YOSUN || (tn === FILIZ && d[nn] > 127)) {
              bay |= 4;
              let der = 0, j = nn;
              while (der < 15 && suGibi(j)) { j += SY; der++; }
              ek |= der;
            } else if (t === KUM) {
              if (islak < 0) islak = (g[i + 1] === SU || g[i - 1] === SU || g[i + SZ] === SU || g[i - SZ] === SU || g[i + SY] === SU || g[i + 2] === SU || g[i - 2] === SU || g[i + 2 * SZ] === SU || g[i - 2 * SZ] === SU || g[i + 1 + SZ] === SU || g[i - 1 - SZ] === SU || g[i + 1 - SZ] === SU || g[i - 1 + SZ] === SU) ? 1 : 0;
              if (islak && tn !== DUVAR) bay |= 8;
            }
            if (t === TOPRAK) {
              if (f === 2) { if (dv === 1) m = 2; else if (dv === 2) m = 11; else if (dv === 3) m = 20; else if (dv >= 4 && (dv < 8 || dv >= 12)) m = 21; }      // 8–11: dökülmüş, henüz oturmamış toprak (çıplak görünür); 12–15: oyuncunun sürdüğü
              else if (dv === 1 && f !== 3 && (tn === HAVA || OT[tn])) bay |= 8;
            }
            const o = ny * 8;
            yuzV[o] = x; yuzV[o + 1] = y; yuzV[o + 2] = z; yuzV[o + 3] = f | (bay << 3);
            yuzV[o + 4] = a00 | (a10 << 2) | (a01 << 4) | (a11 << 6); yuzV[o + 5] = m; yuzV[o + 6] = cs; yuzV[o + 7] = ek;
            ny++;
            if (t === LAV && f === 2 && tn === HAVA && nLavL < lavL.length) lavL[nLavL++] = i;
          }
          // Ağaçlar: açıktaki yaprak küplerinden taşan küçük öbekler dalları doldurur; kimi dalda elma olur.
          if (t === YAPRAK && acik) {
            const h = hs(i, 5);
            if (h < .62) {
              let f = ((h * 61) | 0) % 6;
              for (let n = 0; n < 6 && !((acik >> f) & 1); n++) f = (f + 1) % 6;
              const b = .14 + hs(i, 6) * hs(i, 7) * .26, cik = .56 + hs(i, 16) * .1 - b * .45, o1 = (hs(i, 26) - .5) * .46, o2 = (hs(i, 36) - .5) * .46;
              const C = YAPRAK_R[(dv & 3) * 4 + ((dv >> 2) & 3)], par = .93 + hs(i, 46) * .16;
              KS(x + .5 + (f === 0 ? cik : f === 1 ? -cik : o1), y + .5 + (f === 2 ? cik : f === 3 ? -cik : f < 2 ? o1 : o2), z + .5 + (f === 4 ? cik : f === 5 ? -cik : o2),
                b, 0, 0, 0, b, 0, 0, 0, b, b255(C[0] * par), b255(C[1] * par), b255(C[2] * par), 12, 12, 11, dv & 3);      // 11: mevsimle renk değiştirir (1.0)
            }
            if ((dv & 3) === 0 && (acik & 8) && hs(i, 56) < .045) {
              const ox = (hs(i, 66) - .5) * .5, oz = (hs(i, 76) - .5) * .5;
              KS(x + .5 + ox, y - .1, z + .5 + oz, .075, 0, 0, 0, .075, 0, 0, 0, .075, 214, 58, 48, 8, 8, 5);
              KS(x + .5 + ox, y - .012, z + .5 + oz, .012, 0, 0, 0, .02, 0, 0, 0, .012, 90, 62, 40, 8, 8, 0);
            }
          }
          // Süsler: çimende ot öbekleri, kır çiçekleri, çalı, mantar ve taş; kumda çakıl, deniz kabuğu, deniz yıldızı
          const ust = g[i + SY];
          if (ust === HAVA) {
            if (t === TOPRAK && dv === 1) {
              const h = hs(i, 7);
              if (h < .5) {
                const adet = h < .2 ? 3 : 2;
                for (let k = 0; k < adet; k++) {
                  const ox = (hs(i, 11 + k) - .5) * .72, oz = (hs(i, 21 + k) - .5) * .72, boy = .26 + hs(i, 31 + k) * .44, ya = hs(i, 41 + k) * 6.283, lx = (hs(i, 51 + k) - .5) * .5, lz = (hs(i, 61 + k) - .5) * .5;
                  const c = Math.cos(ya) * .055, s = Math.sin(ya) * .055, ton = hs(i, 71 + k);
                  KS(x + .5 + ox + lx * boy * .5, y + 1 + boy * .5, z + .5 + oz + lz * boy * .5, c, 0, s, lx * boy * .5, boy * .5, lz * boy * .5, -s * .4, 0, c * .4,
                    ton < .4 ? 100 : ton < .8 ? 86 : 128, ton < .4 ? 172 : ton < .8 ? 156 : 186, ton < .4 ? 72 : ton < .8 ? 60 : 84, 0, ruz(boy * 8), 12);      // 12: kır otu, mevsimle solar
                }
              } else if (h < .535) {
                const ox = (hs(i, 12) - .5) * .5, oz = (hs(i, 22) - .5) * .5, r = h < .518 ? 250 : 252, gg = h < .518 ? 250 : 222, b = h < .518 ? 244 : 96;
                KS(x + .5 + ox, y + 1.2, z + .5 + oz, .028, 0, 0, 0, .2, 0, 0, 0, .028, 96, 164, 70, 0, ruz(1.6), 14);
                KS(x + .5 + ox, y + 1.45, z + .5 + oz, .1, 0, 0, 0, .06, 0, 0, 0, .1, r, gg, b, ruz(1.6), ruz(1.8), 13);
              } else if (h < .552) {
                // Çalı: birkaç yaprak öbeği; kimi böğürtlenli
                const ox = (hs(i, 12) - .5) * .3, oz = (hs(i, 22) - .5) * .3, ton = hs(i, 32), r = ton < .5 ? 58 : 76, gg = ton < .5 ? 132 : 150, b = ton < .5 ? 56 : 62, w = ruz(.9), bx = x + .5 + ox, bz = z + .5 + oz;
                KS(bx, y + 1.17, bz, .22, 0, 0, 0, .17, 0, 0, 0, .22, r, gg, b, 0, w, 11, 4);
                KS(bx - .17, y + 1.12, bz + .1, .14, 0, 0, 0, .12, 0, 0, 0, .15, r + 14, gg + 14, b + 8, 0, w, 11, 4);
                KS(bx + .15, y + 1.11, bz - .13, .15, 0, 0, 0, .11, 0, 0, 0, .14, r - 8, gg - 6, b, 0, w, 11, 4);
                KS(bx + .03, y + 1.36, bz + .02, .13, 0, 0, 0, .09, 0, 0, 0, .13, r + 20, gg + 20, b + 10, w, w, 11, 4);
                if (ton > .55) for (let k = 0; k < 4; k++) KS(bx + (hs(i, 42 + k) - .5) * .4, y + 1.12 + hs(i, 52 + k) * .22, bz + (k & 1 ? .235 : -.235), .035, 0, 0, 0, .035, 0, 0, 0, .035, 196, 52, 78, 0, 0, 5);
              } else if (h < .566) {
                // Mantar: bir ya da iki tane; kırmızı benekli ya da kahverengi
                const kirmizi = hs(i, 13) < .55;
                for (let k = 0; k < (hs(i, 14) < .5 ? 2 : 1); k++) {
                  const mx = x + .5 + (hs(i, 23 + k) - .5) * .56, mz = z + .5 + (hs(i, 33 + k) - .5) * .56, s = .75 + hs(i, 43 + k) * .5;
                  KS(mx, y + 1 + .075 * s, mz, .032 * s, 0, 0, 0, .075 * s, 0, 0, 0, .032 * s, 244, 236, 220, 0, 0, 0);
                  KS(mx, y + 1 + .18 * s, mz, .095 * s, 0, 0, 0, .04 * s, 0, 0, 0, .095 * s, kirmizi ? 214 : 164, kirmizi ? 56 : 112, kirmizi ? 48 : 72, 0, 0, 5);
                  KS(mx, y + 1 + .235 * s, mz, .055 * s, 0, 0, 0, .02 * s, 0, 0, 0, .055 * s, kirmizi ? 226 : 178, kirmizi ? 70 : 124, kirmizi ? 58 : 82, 0, 0, 5);
                  if (kirmizi) { KS(mx + .045 * s, y + 1 + .222 * s, mz + .05 * s, .016 * s, 0, 0, 0, .006, 0, 0, 0, .016 * s, 250, 248, 240, 0, 0, 0); KS(mx - .05 * s, y + 1 + .222 * s, mz - .03 * s, .014 * s, 0, 0, 0, .006, 0, 0, 0, .014 * s, 250, 248, 240, 0, 0, 0); }
                }
              } else if (h < .58) {
                // Taş: bir iri, yanında kimi zaman bir küçük
                const ya = hs(i, 15) * 3.14, c = Math.cos(ya), s = Math.sin(ya), b = .1 + hs(i, 25) * .08, ton = 138 + ((hs(i, 35) * 40) | 0), tx = x + .5 + (hs(i, 45) - .5) * .4, tz = z + .5 + (hs(i, 55) - .5) * .4;
                KS(tx, y + 1 + b * .6, tz, c * b * 1.3, 0, s * b * 1.3, 0, b * .6, 0, -s * b, 0, c * b, ton, ton + 3, ton + 10, 0, 0, 9);
                if (hs(i, 65) < .5) KS(tx + c * b * 1.6, y + 1 + b * .3, tz + s * b * 1.2, s * b * .6, 0, c * b * .6, 0, b * .3, 0, -c * b * .5, 0, s * b * .5, ton - 14, ton - 10, ton - 2, 0, 0, 9);
              }
            } else if (t === KUM) {
              const h = hs(i, 8);
              if (h < .05) {
                const ya = hs(i, 9) * 6.283, c = Math.cos(ya), s = Math.sin(ya), ox = (hs(i, 13) - .5) * .5, oz = (hs(i, 23) - .5) * .5;
                if (h < .032) KS(x + .5 + ox, y + 1.06, z + .5 + oz, c * .15, 0, s * .15, 0, .07, 0, -s * .11, 0, c * .11, 150 + (h * 900 | 0), 150 + (h * 800 | 0), 152, 0, 0, 0);
                else KS(x + .5 + ox, y + 1.045, z + .5 + oz, c * .13, 0, s * .13, 0, .05, 0, -s * .1, 0, c * .1, 244, h < .041 ? 228 : 196, h < .041 ? 214 : 190, 0, 0, 0);
              } else if (h < .058) {
                // Deniz yıldızı: üç kol çapraz
                const ya = hs(i, 9) * 1.05, sx = x + .5 + (hs(i, 13) - .5) * .5, sz = z + .5 + (hs(i, 23) - .5) * .5;
                for (let k = 0; k < 3; k++) { const a = ya + k * 1.0472, c = Math.cos(a), s = Math.sin(a); KS(sx, y + 1.02, sz, c * .14, 0, s * .14, 0, .02, 0, -s * .038, 0, c * .038, 232, 116, 76, 0, 0, 0); }
                KS(sx, y + 1.035, sz, .04, 0, 0, 0, .014, 0, 0, 0, .04, 244, 150, 104, 0, 0, 0);
              } else if (h < .065) {
                // Kıyıya vurmuş dal
                const ya = hs(i, 9) * 3.14, c = Math.cos(ya), s = Math.sin(ya);
                KS(x + .5, y + 1.045, z + .5, c * .27, 0, s * .27, 0, .045, 0, -s * .05, 0, c * .05, 150, 128, 104, 0, 0, 3);
                KS(x + .5 + c * .08 - s * .1, y + 1.05, z + .5 + s * .08 + c * .1, -s * .09, .02, c * .09, 0, .025, 0, c * .025, 0, s * .025, 138, 116, 94, 0, 0, 3);
              }
            }
          }
          continue;
        }
        const sulu = t === SU || t === YOSUN || (t === FILIZ && d[i] > 127);
        if (sulu) {
          const sol = g[i - 1], sag = g[i + 1], on = g[i + SZ], ar = g[i - SZ];
          const tutunur = sol === SU || sag === SU || on === SU || ar === SU || DOLU[sol] || DOLU[sag] || DOLU[on] || DOLU[ar] || t !== SU;
          // Kıyıda sazlar, sığ suda nilüfer yaprakları
          if (t === SU && g[i + SY] === HAVA && !(d[i] & 4)) {      // ince su tabakasında saz ve nilüfer olmaz
            const alt = g[i - SY], h = hs(i, 9);
            if ((alt === KUM || alt === TOPRAK) && h < .15 && (sol === KUM || sol === TOPRAK || sag === KUM || sag === TOPRAK || on === KUM || on === TOPRAK || ar === KUM || ar === TOPRAK)) {
              for (let k = 0; k < 3; k++) {
                const sx = x + .5 + (hs(i, 19 + k) - .5) * .6, sz = z + .5 + (hs(i, 29 + k) - .5) * .6, boy = 1.1 + hs(i, 39 + k) * .8;
                KS(sx, y + .1 + boy / 2, sz, .022, 0, 0, 0, boy / 2, 0, 0, 0, .022, 96, 148, 78, ruz(.3), ruz(boy * 2.2), 1);
                if (k < 2) KS(sx, y + .08 + boy, sz, .04, 0, 0, 0, .12, 0, 0, 0, .04, 112, 76, 48, ruz(boy * 2), ruz(boy * 2.3), 0);
              }
            } else if (h > .94 && nilL.length < 320 && tutunur && (DOLU[alt] || DOLU[g[i - 2 * SY]])) nilL.push(x + .5 + (hs(i, 19) - .5) * .4, y + .83, z + .5 + (hs(i, 29) - .5) * .4, hs(i, 39));
          }
          const ince = t === SU && (d[i] & 4) !== 0, dusuyor = BOSLUK[g[i - SY]] === 1;
          if (dusuyor || !tutunur || ince) {
            // Düşen damla, tek başına akıntı ya da yerdeki ince su tabakası (yağmur, eriyen kar). Biçim: 0 damla, 1 ince tabaka, 2 yağmur damlası.
            if (nd * 8 + 48 > damlaV.length) { const yeni = new Uint8Array(damlaV.length * 2); yeni.set(damlaV); damlaV = yeni; }
            const bicim = ince ? (dusuyor ? 2 : 1) : 0;
            for (let f = 0; f < 6; f++) {
              const tn = g[i + YUZ_N[f]];
              if (OPAK[tn] || (tn === SU && (bicim !== 1 || (d[i + YUZ_N[f]] & 4)))) continue;
              const o = nd * 8;
              damlaV[o] = x; damlaV[o + 1] = y; damlaV[o + 2] = z; damlaV[o + 3] = f | (bicim << 3); damlaV[o + 4] = 255; damlaV[o + 5] = 0; damlaV[o + 6] = 0; damlaV[o + 7] = 0;
              nd++;
            }
          } else {
            if (ns * 8 + 48 > suV.length) { const yeni = new Uint8Array(suV.length * 2); yeni.set(suV); suV = yeni; }
            const yuzey = suGibi(i + SY) ? 0 : 2, ustYuzey = !yuzey && !suGibi(i + 2 * SY) ? 8 : 0;
            for (let f = 0; f < 6; f++) {
              const nn = i + YUZ_N[f], tn = g[nn];
              if (OPAK[tn] || tn === SU || tn === YOSUN || (tn === FILIZ && d[nn] > 127)) continue;
              if (tn === DUVAR && f === 3) continue;
              let kenar = 0;
              if (f === 2) {
                // Üst yüzün her köşesi: çevresindeki dört hücreden biri boşsa köşe aşağı eğilir
                if (yuzey) for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) {
                  const oz = a ? SZ : -SZ, ox = b ? 1 : -1;
                  if (suAcik(i + oz) || suAcik(i + ox) || suAcik(i + oz + ox)) kenar |= 1 << (a + 2 * b);
                }
              } else if (f !== 3 && yuzey && tn !== DUVAR && tn !== CAM) continue;      // eğilen yüzey bu yan yüzün yerini tutar
              const o = ns * 8;
              suV[o] = x; suV[o + 1] = y; suV[o + 2] = z; suV[o + 3] = f | ((yuzey | (tn === DUVAR ? 4 : 0) | (ustYuzey && f !== 2 && f !== 3 && tn !== DUVAR && tn !== CAM ? 8 : 0)) << 3); suV[o + 4] = kenar; suV[o + 5] = 0; suV[o + 6] = 0; suV[o + 7] = 0;
              ns++;
            }
          }
          if (t === SU) continue;
        }
        switch (t) {
          case KAR: {
            // Kar örtüsü: altındaki yüzeyin üstünde ince bir tabaka (veri: kalınlık 0–3). Havada düşen kar küçük bir topaktır.
            if (BOSLUK[g[i - SY]]) { KS(x + .5, y + .5, z + .5, .08, 0, 0, 0, .08, 0, 0, 0, .08, 246, 249, 255, 0, 0, 10); break; }
            const kal = d[i] & 3, h = .085 + kal * .075 + hs(i, 3) * .03;
            KS(x + .5, y + h / 2, z + .5, .5, 0, 0, 0, h / 2, 0, 0, 0, .5, 243, 247, 255, 0, 0, 10);
            if (kal >= 2 && hs(i, 4) < .28) { const b = .16 + hs(i, 5) * .12; KS(x + .5 + (hs(i, 6) - .5) * .4, y + h + b * .22, z + .5 + (hs(i, 7) - .5) * .4, b, 0, 0, 0, b * .3, 0, 0, 0, b, 247, 250, 255, 0, 0, 10); }      // kalın örtüde küçük tümsekler
            break;
          }
          case CAM: {
            if (nc * 8 + 48 > camV.length) { const yeni = new Uint8Array(camV.length * 2); yeni.set(camV); camV = yeni; }
            for (let f = 0; f < 6; f++) {
              const tn = g[i + YUZ_N[f]];
              if (OPAK[tn] || tn === CAM || (tn === DUVAR && f === 3)) continue;
              const o = nc * 8;
              camV[o] = x; camV[o + 1] = y; camV[o + 2] = z; camV[o + 3] = f | ((tn === DUVAR ? 2 : 0) << 3); camV[o + 4] = 255; camV[o + 5] = 10; camV[o + 6] = (hs(i, 1) * 256) | 0; camV[o + 7] = 0;
              nc++;
            }
            break;
          }
          case BUZ: {
            // 1.1: Buz, cam gibi yarı saydam çizilir (malzeme 22): altındaki su görünür
            if (nc * 8 + 48 > camV.length) { const yeni = new Uint8Array(camV.length * 2); yeni.set(camV); camV = yeni; }
            for (let f = 0; f < 6; f++) {
              const tn = g[i + YUZ_N[f]];
              if (OPAK[tn] || tn === BUZ || (tn === DUVAR && f === 3)) continue;
              const o = nc * 8;
              camV[o] = x; camV[o + 1] = y; camV[o + 2] = z; camV[o + 3] = f | ((tn === DUVAR ? 2 : 0) << 3); camV[o + 4] = 255; camV[o + 5] = 22; camV[o + 6] = (hs(i, 1) * 256) | 0; camV[o + 7] = 0;
              nc++;
            }
            break;
          }
          case EKIN: {
            // Ekin: aşamasına ve türüne göre küçük kutulardan kurulur. Sapların ucu rüzgârda sallanır.
            const dv = d[i], as = dv & 3, tur = (dv >> 2) & 3, bx = x + .5, bz = z + .5;
            if (dv & 16) {
              // Sulanmış: toprağı koyu ve ıslak, üstünde damlalar
              KS(bx, y + .008, bz, .5, 0, 0, 0, .008, 0, 0, 0, .5, 70, 50, 36, 0, 0, 5);
              for (let k = 0; k < 3; k++) KS(bx + (hs(i, 71 + k) - .5) * .7, y + .12 + hs(i, 81 + k) * .3, bz + (hs(i, 91 + k) - .5) * .7, .028, 0, 0, 0, .028, 0, 0, 0, .028, 120, 196, 236, 0, 0, 5);
            }
            if (as === 0) {
              // Yeni filiz: toprağın üstünde iki yapraklı küçük sürgünler
              for (let k = 0; k < (tur === 0 ? 5 : tur === 2 ? 1 : 2); k++) {
                const ox = tur === 0 ? ((k % 3) - 1) * .3 + (hs(i, 3 + k) - .5) * .14 : (k ? .22 : tur === 2 ? 0 : -.22) + (hs(i, 3 + k) - .5) * .12, oz = tur === 0 ? (k < 3 ? -.17 : .17) : (hs(i, 13 + k) - .5) * .3;
                KS(bx + ox, y + .06, bz + oz, .02, 0, 0, 0, .06, 0, 0, 0, .02, 118, 188, 88, 0, ruz(.4), 1);
                KS(bx + ox, y + .125, bz + oz, .065, .02, 0, 0, .012, 0, 0, 0, .028, 134, 204, 100, ruz(.4), ruz(.6), 1);
              }
            } else if (tur === 0) {
              // Buğday: sık saplar; olgunlaşınca sararır, başak verir
              const boy = as === 1 ? .34 : as === 2 ? .64 : .8, olgun = as === 3;
              for (let k = 0; k < 6; k++) {
                const ox = ((k % 3) - 1) * .3 + (hs(i, 3 + k) - .5) * .16, oz = (k < 3 ? -.18 : .18) + (hs(i, 13 + k) - .5) * .16, b = boy * (.86 + hs(i, 23 + k) * .28), lx = (hs(i, 33 + k) - .5) * .14;
                KS(bx + ox + lx * .5, y + b * .5, bz + oz, .018, 0, 0, lx * .5, b * .5, 0, 0, 0, .018, olgun ? 214 : 108, olgun ? 180 : 174, olgun ? 84 : 74, 0, ruz(b * 5), 1);
                if (as >= 2) KS(bx + ox + lx * 1.05, y + b + .05, bz + oz, .033, 0, 0, lx * .08, .078, 0, 0, 0, .033, olgun ? 238 : 148, olgun ? 198 : 190, olgun ? 92 : 84, ruz(b * 5), ruz(b * 5.6), 1);
              }
            } else if (tur === 1) {
              // Havuç: yelpaze gibi açılan yapraklar; olgunlaşınca turuncu başı topraktan çıkar
              const boy = as === 1 ? .2 : as === 2 ? .34 : .42;
              for (let k = 0; k < 2; k++) {
                const px = bx + (k ? .22 : -.22) + (hs(i, 3 + k) - .5) * .12, pz = bz + (hs(i, 13 + k) - .5) * .36;
                for (let j = 0; j < 4; j++) {
                  const a = j * 1.5708 + hs(i, 23 + k) * 1.5, c = Math.cos(a), s = Math.sin(a), e = boy * .22;
                  KS(px + c * e, y + boy * .5, pz + s * e, -s * .042, 0, c * .042, c * e, boy * .5, s * e, c * .012, 0, s * .012, j & 1 ? 78 : 92, j & 1 ? 158 : 172, j & 1 ? 66 : 74, 0, ruz(boy * 4), 1);
                }
                if (as === 3) KS(px, y + .035, pz, .06, 0, 0, 0, .045, 0, 0, 0, .06, 236, 128, 44, 0, 0, 0);
              }
            } else if (tur === 2) {
              // Balkabağı: yere yayılan yapraklar; önce yeşil küçük bir kabak, sonra turuncu, dilimli iri bir kabak
              for (let k = 0; k < (as === 1 ? 3 : 5); k++) {
                const a = hs(i, 3 + k) * 6.283, c = Math.cos(a), s = Math.sin(a), u = .14 + hs(i, 13 + k) * .2, b = .1 + hs(i, 23 + k) * .05;
                KS(bx + Math.cos(k * 1.3 + a) * u, y + .06 + k * .014, bz + Math.sin(k * 1.3 + a) * u, c * b, .01, s * b, 0, .014, 0, -s * b, 0, c * b, k & 1 ? 58 : 70, k & 1 ? 128 : 142, k & 1 ? 56 : 62, 0, ruz(.3), 6);
              }
              const kx = bx + (hs(i, 43) - .5) * .2, kz = bz + (hs(i, 53) - .5) * .2;
              if (as === 2) KS(kx, y + .1, kz, .095, 0, 0, 0, .085, 0, 0, 0, .095, 126, 164, 74, 0, 0, 0);
              else if (as === 3) {
                KS(kx, y + .15, kz, .2, 0, 0, 0, .15, 0, 0, 0, .2, 236, 134, 40, 0, 0, 0);
                KS(kx, y + .15, kz, .215, 0, 0, 0, .12, 0, 0, 0, .075, 222, 118, 32, 0, 0, 0);
                KS(kx, y + .15, kz, .075, 0, 0, 0, .12, 0, 0, 0, .215, 222, 118, 32, 0, 0, 0);
                KS(kx, y + .33, kz, .025, 0, 0, 0, .04, 0, 0, 0, .025, 96, 120, 60, 0, 0, 0);
              }
            } else {
              // Ayçiçeği: uzun sap, iki yaprak; önce yeşil tomurcuk, sonra güneşe dönük sarı tabla
              const boy = as === 1 ? .5 : as === 2 ? .9 : 1.16, ox = (hs(i, 3) - .5) * .24, oz = (hs(i, 13) - .5) * .24, px = bx + ox, pz = bz + oz;
              KS(px, y + boy * .5, pz, .026, 0, 0, 0, boy * .5, 0, 0, 0, .026, 98, 152, 70, 0, ruz(boy * 3), 1);
              for (let k = 0; k < 2; k++) { const s = k ? 1 : -1, h = boy * (k ? .42 : .64); KS(px + s * .13, y + h, pz + s * .04, .11, .03 * s, 0, 0, .014, 0, 0, 0, .06, 84, 146, 66, ruz(h * 3), ruz(h * 3.2), 6); }
              if (as === 2) KS(px, y + boy + .05, pz, .075, 0, 0, 0, .07, 0, 0, 0, .075, 120, 170, 76, ruz(boy * 3), ruz(boy * 3.2), 1);
              else if (as === 3) {
                // Tabla yukarıya, güneşe dönüktür: her yönden bakınca sarı yüzü görünür
                const ya = .6 + hs(i, 23) * .5, cf = Math.cos(ya), sf = Math.sin(ya), w = ruz(boy * 3.1), ty = y + boy + .04, tx = px + cf * .04, tz = pz + sf * .04;
                KS(tx, ty, tz, -sf * .2, 0, cf * .2, -cf * .167, .11, -sf * .167, cf * .011, .0167, sf * .011, 250, 206, 44, w, w, 6);
                KS(tx + cf * .008, ty + .012, tz + sf * .008, -sf * .1, 0, cf * .1, -cf * .0835, .055, -sf * .0835, cf * .0138, .021, sf * .0138, 112, 74, 40, w, w, 0);
              }
            }
            break;
          }
          case BITKI: {
            if (d[i] === 2) {
              // Yan yaprak: sapa doğru tutunur, ucu yukarı kalkık
              let lx = 0, lz = 0, kok = 0;
              for (let q = 0; q < 4; q++) { const n = i + YAN[q], tn = g[n]; if ((tn === BITKI && d[n] !== 2) || tn === FILIZ || (tn === CICEK && d[n] === 5)) { lx = -YON_X[q]; lz = -YON_Z[q]; kok = kokYuksekligi(n); break; } }
              if (!lx && !lz) { lx = 1; }
              const w = ruz(kok + .6);
              KS(x + .5 - lx * .22, y + .46, z + .5 - lz * .22, lx * .36, .12, lz * .36, 0, .045, 0, -lz * .15, 0, lx * .15, 94, 174, 84, w, w, 14);
            } else {
              const kok = kokYuksekligi(i), yesil = hs(i, 3) < .5;
              KS(x + .5, y + .5, z + .5, .085, 0, 0, 0, .5, 0, 0, 0, .085, yesil ? 74 : 86, yesil ? 150 : 162, yesil ? 70 : 76, ruz(kok), ruz(kok + 1), 14);
            }
            break;
          }
          case FILIZ: {
            const kok = kokYuksekligi(i);
            if (d[i] > 127) {
              const ya = hs(i, 4) * 3.14, c = Math.cos(ya), s = Math.sin(ya);
              KS(x + .5, y + .4, z + .5, c * .12, 0, s * .12, 0, .4, 0, -s * .045, 0, c * .045, 64, 158, 116, ruz(kok * 1.3), ruz(kok * 1.3 + 1), 0);
            } else {
              KS(x + .5, y + .3, z + .5, .07, 0, 0, 0, .3, 0, 0, 0, .07, 96, 172, 80, ruz(kok), ruz(kok + .6), 14);
              KS(x + .5, y + .62, z + .5, .2, .05, 0, 0, .04, 0, 0, 0, .09, 122, 196, 96, ruz(kok + .6), ruz(kok + .7), 14);
              KS(x + .5, y + .56, z + .5, 0, .05, .18, 0, .04, 0, .09, 0, 0, 108, 186, 88, ruz(kok + .6), ruz(kok + .7), 14);
            }
            break;
          }
          case CICEK: {
            if (d[i] === 5) {
              const kok = kokYuksekligi(i), w = ruz(kok + 1);
              let renk = 2;
              for (let q = 0; q < 4; q++) { const n = i + YAN[q]; if (g[n] === CICEK && d[n] < 5) { renk = d[n]; break; } }
              KS(x + .5, y + .3, z + .5, .06, 0, 0, 0, .3, 0, 0, 0, .06, 80, 156, 72, ruz(kok), w, 14);
              KS(x + .5, y + .64, z + .5, .16, 0, 0, 0, .11, 0, 0, 0, .16, renk === 2 ? 206 : 250, renk === 2 ? 122 : 204, renk === 2 ? 44 : 66, w, w, 13);
              if (cicekL.length < 400) cicekL.push(i);
            } else {
              let lx = 0, lz = 0, kok = 0;
              for (let q = 0; q < 4; q++) { const n = i + YAN[q]; if (g[n] === CICEK && d[n] === 5) { lx = -YON_X[q]; lz = -YON_Z[q]; kok = kokYuksekligi(n) + 1; break; } }
              const r = TAC_R[d[i] % 5], w = ruz(kok);
              if (!lx && !lz) KS(x + .5, y + .2, z + .5, .2, 0, 0, 0, .04, 0, 0, 0, .2, r[0], r[1], r[2], 0, 0, 13);
              else KS(x + .5 - lx * .3, y + .66, z + .5 - lz * .3, lx * .3, .07, lz * .3, 0, .05, 0, -lz * .21, 0, lx * .21, r[0], r[1], r[2], w, w, 13);
            }
            break;
          }
          case YOSUN: {
            const kok = kokYuksekligi(i), ya = hs(i - kok * SY, 4) * 3.14, c = Math.cos(ya), s = Math.sin(ya), w0 = ruz(kok * 1.3), w1 = ruz(kok * 1.3 + 1.3);
            KS(x + .5, y + .5, z + .5, c * .15, 0, s * .15, 0, .5, 0, -s * .045, 0, c * .045, 52, 140, 104, w0, w1, 0);
            KS(x + .5, y + .5, z + .5, -s * .11, 0, c * .11, 0, .5, 0, -c * .04, 0, -s * .04, 40, 122, 94, w0, w1, 0);
            break;
          }
          case MERDIVEN: {
            // Merdiven: iki basamak. Alt basamak küpün tamamını, üst basamak inişin tersindeki yarısını kaplar; her basamağın üstünde açık renkli bir döşeme var.
            // Komşu merdivenle köşe yapınca (merdivenBicim) üst basamak dış köşede bir çeyrek, iç köşede yarım ve bir çeyrek olur.
            const dv = d[i], yon = dv & 3, R = MERDIVEN_R[(dv >> 2) & 3], ux = yon === 2 ? -1 : yon === 3 ? 1 : 0, uz = yon === 0 ? -1 : yon === 1 ? 1 : 0, cx = x + .5, cz = z + .5, bc = merdivenBicim(i);
            const ust = (ox, oz, hx, hz) => { KS(cx + ox, y + .72, cz + oz, hx, 0, 0, 0, .22, 0, 0, 0, hz, R[0], R[1], R[2], 0, 0, R[6]); KS(cx + ox, y + .97, cz + oz, hx, 0, 0, 0, .03, 0, 0, 0, hz, R[3], R[4], R[5], 0, 0, R[6]); };
            const doseme = (ox, oz, hx, hz) => KS(cx + ox, y + .47, cz + oz, hx, 0, 0, 0, .03, 0, 0, 0, hz, R[3], R[4], R[5], 0, 0, R[6]);
            KS(cx, y + .22, cz, .5, 0, 0, 0, .22, 0, 0, 0, .5, R[0], R[1], R[2], 0, 0, R[6]);
            if (!bc) { doseme(ux * .23, uz * .23, ux ? .27 : .5, uz ? .27 : .5); ust(-ux * .25, -uz * .25, ux ? .25 : .5, uz ? .25 : .5); }
            else {
              const c4 = (a, b) => [ux * a + bc.sx * b, uz * a + bc.sz * b];      // çeyreğin ortası: iniş yönünde a, köşe yanında b
              if (bc.tip === 1) {
                const q = c4(-.25, .25), r = c4(-.25, -.25);
                ust(q[0], q[1], .25, .25); doseme(ux * .23, uz * .23, ux ? .27 : .5, uz ? .27 : .5); doseme(r[0], r[1], .25, .25);
              } else {
                const q = c4(.25, .25), r = c4(.25, -.25);
                ust(-ux * .25, -uz * .25, ux ? .25 : .5, uz ? .25 : .5); ust(q[0], q[1], .25, .25); doseme(r[0], r[1], .25, .25);
              }
            }
            break;
          }
          case YARIM: {
            // Yarım küp: tam küpün yüzleriyle, yarı boyda. Açık yüzü (alt yarıda üstü, üst yarıda altı) hep çizilir; yanındaki aynı yarıdaki yarım küple arası çizilmez.
            const ust = (d[i] & YARIM_UST) !== 0, T = YARIM_TAM[d[i] & 15] || YARIM_TAM[0], me = malEk(T[0], T[1]), cs = (hs(i, 1) * 256) | 0, acik = ust ? 3 : 2;
            for (let f = 0; f < 6; f++) {
              if (f !== acik) {
                const nn = i + YUZ_N[f], tn = g[nn];
                if (OPAK[tn] || (tn === DUVAR && f === 3)) continue;
                if (tn === YARIM && f !== 2 && f !== 3 && ((d[nn] & YARIM_UST) !== 0) === ust) continue;
                if (tn === YARIM && (f === 2 ? !ust && (d[nn] & YARIM_UST) === 0 : f === 3 && ust && (d[nn] & YARIM_UST) !== 0)) continue;      // üstteki alt yarım / alttaki üst yarım bu yüzü kapatır
              }
              yarimYuz(x, y, z, i, f, me[0], me[1], cs, ust ? 2 : 1);
            }
            break;
          }
          case KAPI: {
            // Kilitli kapı: sabit kasası burada (yanlarda iki dikme, en üstte başlık), kanadı her karede çizilir. Alt küpler kapiL'ye yazılır.
            const yon = d[i] & 3, fx = KAPI_ON[yon][0], fz = KAPI_ON[yon][1], cx = x + .5, cz = z + .5, alt = kapiAlt(i);
            if (kapiCit(i)) {
              // Çit kapısı: iki yanda çit direği, tepeleri biraz yüksek; kanadı her karede çizilir. 1.4: yanındaki çitin rengini alır.
              const R = citKapiRenk(i), kd = R.kd, kb = R.kb;
              for (const s of [-1, 1]) { KS(cx - fz * s * .45, y + .5, cz + fx * s * .45, .065, 0, 0, 0, .5, 0, 0, 0, .065, kd[0], kd[1], kd[2], 0, 0, 3); KS(cx - fz * s * .45, y + 1.02, cz + fx * s * .45, .08, 0, 0, 0, .03, 0, 0, 0, .08, kb[0], kb[1], kb[2], 0, 0, 3); }
              kapiL.push(i);
              break;
            }
            for (const s of [-1, 1]) KS(cx - fz * s * .46, y + .5, cz + fx * s * .46, fx ? .09 : .04, 0, 0, 0, .5, 0, 0, 0, fz ? .09 : .04, 92, 62, 40, 0, 0, 3);
            if (!(alt && g[i + SY] === KAPI)) KS(cx, y + .95, cz, fx ? .1 : .5, 0, 0, 0, .05, 0, 0, 0, fz ? .1 : .5, 92, 62, 40, 0, 0, 3);
            if (alt) kapiL.push(i);
            break;
          }
          case PENCERE: {
            if (d[i] & PENCERE_ACIK) {
              // Açık pencere: camı yok; duvar düzleminde kasası, iki yanda menteşeli kanatları dışarı dik açık
              const n = pencereYuz(i), s = d[i] & PENCERE_YAN ? -1 : 1, nx = n[0] * s, nz = n[1] * s, rx = n[1], rz = n[0], cx = x + .5, cz = z + .5;
              const W = (a, c, b, ha, hc, hb, r, gg, bb, mat) => KS(cx + rx * a + nx * b, y + c, cz + rz * a + nz * b, rx * ha + Math.abs(nx) * hb, 0, 0, 0, hc, 0, 0, 0, rz * ha + Math.abs(nz) * hb, r, gg, bb, 0, 0, mat);
              for (const q of [-1, 1]) W(q * .46, .5, 0, .04, .5, .07, 107, 74, 48, 3);
              for (const c of [.04, .96]) W(0, c, 0, .5, .04, .07, 107, 74, 48, 3);
              for (const q of [-1, 1]) {
                W(q * .41, .5, .4, .025, .4, .025, 107, 74, 48, 3);
                for (const c of [.12, .88]) W(q * .41, c, .21, .025, .025, .21, 107, 74, 48, 3);
                W(q * .41, .5, .2, .008, .36, .18, 206, 234, 242, 5);      // cam
              }
              if (geceMi) { isikEkle(x, y, z, .34, .22, .09); isikVar = true; }
              break;
            }
            if (nc * 8 + 48 > camV.length) { const yeni = new Uint8Array(camV.length * 2); yeni.set(camV); camV = yeni; }
            for (let f = 0; f < 6; f++) {
              const tn = g[i + YUZ_N[f]];
              if (OPAK[tn] || tn === PENCERE || tn === DUVAR) continue;
              const o = nc * 8;
              camV[o] = x; camV[o + 1] = y; camV[o + 2] = z; camV[o + 3] = f; camV[o + 4] = 255; camV[o + 5] = 19; camV[o + 6] = (hs(i, 1) * 256) | 0; camV[o + 7] = 0;
              nc++;
            }
            if (geceMi) { isikEkle(x, y, z, .34, .22, .09); isikVar = true; }
            break;
          }
          case TOHUM: KS(x + .5, y + .07, z + .5, .09, 0, 0, 0, .06, 0, 0, 0, .09, 150, 112, 70, 0, 0, 0); break;
          case BUHAR: if (nBuhar < buharL.length) buharL[nBuhar++] = i; break;
          case ATES: {
            if (nAtesL < atesL.length) atesL[nAtesL++] = i;
            const hi = (x >> 2) + ((y >> 2) + (z >> 2) * HY) * HX;
            hacimF[hi * 3] += .2; hacimF[hi * 3 + 1] += .1; hacimF[hi * 3 + 2] += .025; isikVar = true;
            break;
          }
        }
      }
    }
  }
  // Yapıların süsleri: bağlandıkları küp yerinde duruyorsa çizilir (çatı gizliyken çatıya bağlı olanlar görünmez).
  for (const r of yapilar) {
    const p = yapiPlan(r.k, r.yon), S = p.sus, V = yapiVaryant(r).renk, rx = r.x, ry = r.y, rz = r.z;
    for (let q = 0; q < S.length; q += SUS_B) {
      const bt = S[q + 24];
      if (bt) { const bx = rx + S[q + 21], by = ry + S[q + 22], bz = rz + S[q + 23]; if (bx < 1 || bx > NX - 2 || by < 1 || by > NY - 2 || bz < 1 || bz > NZ - 2 || g[by * SY + bz * SZ + bx] !== bt) continue; }
      if (catiGizli && S[q + 25]) continue;
      const c = S[q + 20] ? V[S[q + 20]] : null;
      kutuSYer();
      kutuYaz(kutuSF, kutuSU, nKutuS++, rx + S[q], ry + S[q + 1], rz + S[q + 2], S[q + 3], S[q + 4], S[q + 5], S[q + 6], S[q + 7], S[q + 8], S[q + 9], S[q + 10], S[q + 11],
        c ? c[0] : S[q + 12], c ? c[1] : S[q + 13], c ? c[2] : S[q + 14], S[q + 18], S[q + 19], S[q + 16] && !geceMi ? 0 : S[q + 15], S[q + 17]);
    }
    for (const L of p.isik) {
      if (L[6] && !geceMi) continue;
      if (L[10]) { const bx = rx + L[7], by = ry + L[8], bz = rz + L[9]; if (bx < 1 || bx > NX - 2 || by < 1 || by > NY - 2 || bz < 1 || bz > NZ - 2 || g[by * SY + bz * SZ + bx] !== L[10]) continue; }
      if (catiGizli && L[11]) continue;
      isikEkle(rx + L[0], ry + L[1], rz + L[2], L[3], L[4], L[5]); isikVar = true;
    }
  }
  if (sakli) for (let k = 0; k < sakli.length; k += 2) g[sakli[k]] = sakli[k + 1];
  // Eşyalar: kutuları, ışıkları, alev ve su noktaları
  for (const o of nesneler) {
    const T = ESYA_T[o.k];
    if (T.k === 'pervane') { pervaneL.push(o); continue; }
    if (T.yuzer) { yuzenL.push(o); continue; }
    const dy = esyaOturma(o);
    if (T.cit !== undefined) { citCiz(o, dy); continue; }      // 1.4: komşularına göre birleşen çit
    esyaKutular(o.k, o.x, o.y + dy, o.z, o.yon, KE, sahipRenk(o));
    if (T.isik && (!T.isik[4] || geceMi || karanlikMi(o.x + .5, o.y + .5, o.z + .5))) {      // 1.5: gündüz de karanlıkta (mağarada) yanar
      const a = ayak(T.en, o.yon), s = T.isik[3] * 3;
      isikEkle(o.x + a[0] / 2, o.y + Math.max(1, T.yuk) * .75, o.z + a[1] / 2, T.isik[0] * s, T.isik[1] * s, T.isik[2] * s); isikVar = true;
    }
    if (T.alev) { const p = nesneNokta(o, T.alev); p[1] += dy; p[3] = T.alevBoy || (T.toplan ? 1.5 : 1); alevL.push(p); }
    if (T.fiskiye) fiskiyeL.push(nesneNokta(o, T.fiskiye));
    if (T.k === 'fenerisik') fenerL.push(o);
  }
  nYuz = ny; nCam = nc; nSuY = ns; nDamla = nd;
  if (isikVar || hacimDolu) { hacimKirli = true; hacimHam = true; }
  hacimDolu = isikVar;
  if (!gl) return;
  const yukle = (buf, veri, n, ad) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    if (yuklenen[ad] !== veri.byteLength) { gl.bufferData(gl.ARRAY_BUFFER, veri.byteLength, gl.DYNAMIC_DRAW); yuklenen[ad] = veri.byteLength; }
    if (n) gl.bufferSubData(gl.ARRAY_BUFFER, 0, veri, 0, n);
  };
  yukle(bufYuz, yuzV, ny * 8, 'yuz'); yukle(bufCam, camV, nc * 8, 'cam'); yukle(bufSu, suV, ns * 8, 'su'); yukle(bufDamla, damlaV, nd * 8, 'damla');
  yukle(bufKutuS, kutuSU, nKutuS * KUTU_B, 'kutu');
}

// Işık hacmi: kaynakları yumuşatıp dokuya yaz. Ateş böcekleri her karede eklenir.
function hacimYukle() {
  const n = HX * HY * HZ;
  if (hacimHam) {
    let a = hacimF, b = hacimG;
    if (hacimDolu) {
      for (let gec = 0; gec < 2; gec++) {
        for (const [ad, en] of [[1, HX], [HX, HY], [HX * HY, HZ]]) {
          for (let i = 0; i < n; i++) {
            const k = ((i / ad) | 0) % en, o = i * 3, e = k > 0 ? o - ad * 3 : o, s = k < en - 1 ? o + ad * 3 : o;
            b[o] = (a[e] + a[o] * 2 + a[s]) * .25; b[o + 1] = (a[e + 1] + a[o + 1] * 2 + a[s + 1]) * .25; b[o + 2] = (a[e + 2] + a[o + 2] * 2 + a[s + 2]) * .25;
          }
          const t = a; a = b; b = t;
        }
      }
    }
    const K = 255 * 2.6;
    for (let i = 0, o = 0, q = 0; i < n; i++, o += 3, q += 4) { hacimTaban[q] = Math.min(255, a[o] * K); hacimTaban[q + 1] = Math.min(255, a[o + 1] * K); hacimTaban[q + 2] = Math.min(255, a[o + 2] * K); hacimTaban[q + 3] = 255; }
    hacimHam = false;
  }
  hacimU.set(hacimTaban);
  // Ateş böcekleri: küçük, yeşilimsi ışık
  for (const c of bocekler) {
    const par = Math.max(0, Math.sin(c.faz * 2.3 + c.p)) ** 2 * c.sol;
    if (par < .05) continue;
    const hx = sinirla((c.x / 4) | 0, 0, HX - 1), hy = sinirla((c.y / 4) | 0, 0, HY - 1), hz = sinirla((c.z / 4) | 0, 0, HZ - 1), q = (hx + (hy + hz * HY) * HX) * 4;
    hacimU[q] = Math.min(255, hacimU[q] + 46 * par); hacimU[q + 1] = Math.min(255, hacimU[q + 1] + 58 * par); hacimU[q + 2] = Math.min(255, hacimU[q + 2] + 16 * par);
  }
  const ekle = (x, y, z, r, gg, b) => {
    const q = (sinirla((x / 4) | 0, 0, HX - 1) + (sinirla((y / 4) | 0, 0, HY - 1) + sinirla((z / 4) | 0, 0, HZ - 1) * HY) * HX) * 4;
    hacimU[q] = Math.min(255, hacimU[q] + r); hacimU[q + 1] = Math.min(255, hacimU[q + 1] + gg); hacimU[q + 2] = Math.min(255, hacimU[q + 2] + b);
  };
  // Deniz fenerinin dönen ışığı ve havai fişek parlamaları
  const fenerYanar = gece > .5 && fenerL.length > 0;
  if (fenerYanar) for (const o of fenerL) {
    const ac = sonZs * .8 + o.x;
    for (let k = 1; k <= 3; k++) ekle(o.x + .5 + Math.cos(ac) * (2 + k * 6), o.y - 2 - k * 2, o.z + .5 + Math.sin(ac) * (2 + k * 6), 46 - k * 8, 40 - k * 7, 26 - k * 5);
  }
  for (const p of parlamalar) { const u = p[6] / p[7]; ekle(p[0], p[1], p[2], p[3] * u, p[4] * u, p[5] * u); ekle(p[0], p[1] - 5, p[2], p[3] * u * .6, p[4] * u * .6, p[5] * u * .6); }
  for (const s of simsekler) { const u = s.omur / s.en; ekle(s.x, s.y + .5, s.z, 150 * u, 160 * u, 200 * u); ekle(s.x, s.y + 5, s.z, 90 * u, 100 * u, 130 * u); }      // 1.5: yıldırımın düştüğü yer bir an aydınlanır
  // 1.5: Oynarken elde fener: çevresini aydınlatır. Işık çevresindeki sekiz hücreye uzaklığına göre paylaşılır (yürürken sıçramadan kayar).
  const elFener = !!kontrol && koyluMu(kontrol) && elGozler[elSecili] === 'fener';
  const yayIsik = (px, py, pz, r, gg, b) => {
    const fx = px / 4 - .5, fy = py / 4 - .5, fz = pz / 4 - .5, x0 = Math.floor(fx), y0 = Math.floor(fy), z0 = Math.floor(fz), wx = fx - x0, wy = fy - y0, wz = fz - z0;
    for (let k = 0; k < 8; k++) {
      const ax = k & 1, ay = (k >> 1) & 1, az = k >> 2, w = (ax ? wx : 1 - wx) * (ay ? wy : 1 - wy) * (az ? wz : 1 - wz);
      if (w > .01) ekle((x0 + ax) * 4 + 2, (y0 + ay) * 4 + 2, (z0 + az) * 4 + 2, r * w, gg * w, b * w);
    }
  };
  if (elFener) yayIsik(kontrol.px, kontrol.py + 1.3, kontrol.pz, 420, 330, 180);
  // 1.6: Uçan balonun ateşi zarfı aydınlatır
  const balonAtes = !!kontrol && !!kontrol.balon && kontrol.balon.alev > .05;
  if (balonAtes) { const b = kontrol.balon, a = b.alev; yayIsik(b.x, b.y + 2.4, b.z, 330 * a, 200 * a, 70 * a); }
  // 1.6: Devriyedeki gece bekçisinin feneri
  const bekci = meslekli('bekci'), bekciFener = !!bekci && !!bekci.devriye && !bekci.gizle && gece > .3;
  if (bekciFener) yayIsik(bekci.fx, bekci.fy + 1.1, bekci.fz, 380, 290, 150);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_3D, hacimT);
  gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, 0, HX, HY, HZ, gl.RGBA, gl.UNSIGNED_BYTE, hacimU);
  hacimKirli = bocekler.length > 0 || fenerYanar || parlamalar.length > 0 || simsekler.length > 0 || elFener || bekciFener || balonAtes;
  if (bekciFener) bekciFenerOnce = true; else if (bekciFenerOnce) { bekciFenerOnce = false; hacimKirli = true; }      // fener sönünce ışığı da kalksın
}

