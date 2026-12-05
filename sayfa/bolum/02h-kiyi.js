/* ---------- 1.6: Kıyı: deniz kaplumbağası ve martılar ----------
   Kaplumbağa: yaz gecesi denizden kumsala çıkar, kumu kazıp yumurtalarını bırakır, üstünü örtüp denize döner. Yuva aşağı yukarı bir gün
   sonra gün ağarırken açılır: yavrular kumdan çıkıp denize koşar. Martılar kumsalda ve iskelede dolaşır, gece kıyıda uyur, olta tutanın
   balığını kapar; yavrular denize koşarken üstlerinde döner, alçalır ama kapamaz (yavruların hepsi denize varır). Yuvalar kaydedilir;
   kaplumbağa, yavrular ve martılar kaydedilmez (martılar yine gelir). */
let kaplumbagalar = [], yuvalar = [], yavrular = [], martilar = [];
const EN_YUVA = BUYUK ? 8 : 5, EN_MARTI = BUYUK ? 5 : 3, YUVA_ACIL = 60 * GUN_SN;      // yuva yaklaşık bir günde açılır (şafağı bekler)
let kumsalL = [], kumsalSay = 0, kiyiD = DENIZ_Y, kaplumSayac = 60 * 30, martiSayac = 60 * 8;
const yonetilen = () => typeof kontrol !== 'undefined' && kontrol ? kontrol : null;      // yönetilen canlı (çizimsiz sınamada yok)

// Kumsal küpü: üstü kum, deniz düzeyinde ya da biraz üstünde, üç küp içinde deniz suyu var
function kumsalMi(x, z) {
  if (x < 2 || z < 2 || x > NX - 3 || z > NZ - 3) return false;
  const ty = ustKati(x, z);
  if (!ty || ty < kiyiD - 1 || ty > kiyiD + 2 || g[ty * SY + z * SZ + x] !== KUM || ty + 4 >= tavan[z * NX + x]) return false;
  return !!denizYani(x, z, 3);
}
// (x, z)'ye en yakın deniz yüzeyi (üstü su, deniz düzeyinde ya da altında): [x, y, z] ya da null
function denizYani(x, z, r) {
  let iyi = null, iyiU = 1e9;
  for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
    const u = dx * dx + dz * dz;
    if (u >= iyiU || u > r * r) continue;
    const nx = x + dx, nz = z + dz;
    if (nx < 1 || nz < 1 || nx > NX - 2 || nz > NZ - 2) continue;
    const ty = ustKati(nx, nz);
    if (ty && ty <= kiyiD && g[ty * SY + nz * SZ + nx] === SU) { iyi = [nx, ty, nz]; iyiU = u; }
  }
  return iyi;
}
// Kumsal küplerinin listesi ara sıra yenilenir (martıların konacağı, kaplumbağanın çıkacağı yerler)
function kumsalTara() {
  kiyiD = denizSeviyesi() || DENIZ_Y;
  kumsalL = [];
  for (let z = 2; z < NZ - 2; z += 2) for (let x = 2; x < NX - 2; x += 2) if (kumsalMi(x, z)) kumsalL.push([x, z]);
}

/* Kaplumbağa: durum cik (denizden yuvaya sürünür), kaz, yum (yumurtlar), ort (üstünü örter), don (denize döner), git (suda uzaklaşıp batar).
   Yolunu kıyı ızgarasında arar: kumsalda kale, kaya, iskele direği varsa dolanır. */
const kiyiGecer = t => t === KUM || t === SU || t === TOPRAK || t === TAS || t === KUL;
// Kıyıda kısa yol (sütunlar üstünde, dört yönde): kumdan, topraktan, taştan, sudan geçer; bir adımda en çok bir küp iner çıkar, eşyaya takılmaz.
// varis(x, z, ty, t) sağlanan ilk sütuna: [[x, z], …] (başlangıç yok) ya da null
function kiyiYol(x0, z0, varis, enCok) {
  const bas = x0 + z0 * NX, once = new Map([[bas, -1]]), kuyruk = [bas];
  for (let q = 0; q < kuyruk.length && q < enCok; q++) {
    const j = kuyruk[q], x = j % NX, z = (j / NX) | 0, ty = ustKati(x, z);
    for (let k = 0; k < 4; k++) {
      const nx = x + YON_X[k], nz = z + YON_Z[k], nj = nx + nz * NX;
      if (nx < 2 || nz < 2 || nx > NX - 3 || nz > NZ - 3 || once.has(nj)) continue;
      const nty = ustKati(nx, nz), t = g[nty * SY + nz * SZ + nx];
      if (!kiyiGecer(t) || Math.abs(nty - ty) > 1 || nty + 3 >= tavan[nz * NX + nx]) continue;
      once.set(nj, j);
      if (varis(nx, nz, nty, t)) { const yol = []; for (let p = nj; p !== bas; p = once.get(p)) yol.push([p % NX, (p / NX) | 0]); return yol.reverse(); }
      kuyruk.push(nj);
    }
  }
  return null;
}
const denizMi = (x, z, ty, t) => t === SU && ty <= kiyiD;
function kaplumbagaGel(zorla) {
  if (!zorla) {
    if (kaplumbagalar.length || yuvalar.length >= EN_YUVA || !(mevsimW[1] > .5) || gece < .6 || firtinaK > .2) return null;
    if (--kaplumSayac > 0) return null;
    kaplumSayac = 60 * 25;
    if (rnd() > .45) return null;
  }
  if (!kumsalL.length) kumsalTara();
  for (let n = 0; n < 40 && kumsalL.length; n++) {
    const [x, z] = kumsalL[(rnd() * kumsalL.length) | 0];
    if (yuvalar.some(y => Math.abs(y.x - x) + Math.abs(y.z - z) < 4)) continue;
    // Yuva denizden bir iki küp içeride olsun: denizin ters yönüne doğru kum
    const s = denizYani(x, z, 3);
    if (!s) continue;
    let yx = x, yz = z;
    const ux = Math.sign(x - s[0]), uz = Math.sign(z - s[2]);
    for (let k = 0; k < 2; k++) { const nx = yx + ux, nz = yz + uz; if (kumYeri(nx, nz)) { yx = nx; yz = nz; } }
    if (!kumYeri(yx, yz)) continue;
    // Denizde birkaç küp açıktan gelir; yuvaya sürünerek varılabilmeli
    let bx = s[0], bz = s[2];
    for (let k = 0; k < 3; k++) { const nx = bx - ux, nz = bz - uz; if (nx < 2 || nz < 2 || nx > NX - 3 || nz > NZ - 3) break; const ty = ustKati(nx, nz); if (ty > kiyiD || g[ty * SY + nz * SZ + nx] !== SU || ty + 3 >= tavan[nz * NX + nx]) break; bx = nx; bz = nz; }
    const yol = kiyiYol(bx, bz, (px, pz) => px === yx && pz === yz, 500);
    if (!yol) continue;
    const by = ustKati(bx, bz);
    const k = { x: bx + .5, y: by + .62, z: bz + .5, yon: Math.atan2(yz - bz, yx - bx), durum: 'cik', t: 0, hed: [yx, yz], yol, faz: rnd() * 6, takil: 0, bekle: 0, suda: true };
    kaplumbagalar.push(k);
    return k;
  }
  return null;
}
// Yuva kurulabilecek kum: üstü kum, üstü boş, dalga yalamasın (yanında su yok), başka yuva üstünde değil
function kumYeri(x, z) {
  if (x < 2 || z < 2 || x > NX - 3 || z > NZ - 3) return false;
  const ty = ustKati(x, z), i = ty * SY + z * SZ + x;
  if (!(ty >= kiyiD - 1) || g[i] !== KUM || g[i + SY] !== HAVA || g[i + 2 * SY] !== HAVA || ty + 3 >= tavan[z * NX + x]) return false;
  for (let q = 0; q < 4; q++) if (g[i + YAN[q]] === SU || g[i + YAN[q] + SY] === SU) return false;
  return !yuvalar.some(y => y.x === x && y.z === z);
}
// Sürünme: (hx, hz)'ye doğru; suda yüzer, kumda ağır ağır. Yükseklik üstteki küpe uyar. true: yakin kadar yaklaştı
function kaplumbagaYuru(k, hx, hz, hiz, yakin) {
  const dx = hx - k.x, dz = hz - k.z, u = Math.hypot(dx, dz);
  if (u < yakin) return true;
  let f = Math.atan2(dz, dx) - k.yon; f -= Math.round(f / 6.2832) * 6.2832; k.yon += f * .08;
  const ad = Math.min(hiz * (k.suda ? 2.2 : 1), u) * (Math.abs(f) > 1.2 ? .3 : 1), nx = k.x + Math.cos(k.yon) * ad, nz = k.z + Math.sin(k.yon) * ad;
  const tx = sinirla(Math.floor(nx), 1, NX - 2), tz = sinirla(Math.floor(nz), 1, NZ - 2), ty = ustKati(tx, tz), t = g[ty * SY + tz * SZ + tx];
  const ny = t === SU ? ty + .62 : ty + 1;
  if (ny - k.y > 1.4 || !kiyiGecer(t) || !ic[(ty + 1) * SY + tz * SZ + tx]) { k.takil++; return false; }
  k.x = nx; k.z = nz; k.y += (ny - k.y) * .15; k.faz += ad * (t === SU ? 5 : 11); k.suda = t === SU;
  return false;
}
// Yolu izler: her ara noktaya yaklaşınca sıradakine geçer. true: yolun sonuna vardı. Takılırsa yolu yeniden arar (yeniden(): yeni yol ya da null).
function kaplumbagaIzle(k, hiz, yeniden) {
  if (!k.yol || !k.yol.length) return true;
  const p = k.yol[0], son = k.yol.length === 1;
  if (kaplumbagaYuru(k, p[0] + .5, p[1] + .5, hiz, son ? .1 : .3)) { k.yol.shift(); k.takil = 0; return !k.yol.length; }
  if (k.takil > 90) { k.takil = 0; k.yol = yeniden(); if (!k.yol) k.bekle++; }
  return false;
}
// Kaplumbağanın bulunduğu sütun
const kaplumYeri = k => [sinirla(Math.floor(k.x), 2, NX - 3), sinirla(Math.floor(k.z), 2, NZ - 3)];
function kaplumbagaAdim(k) {
  if (k.durum === 'cik') {
    const vardi = kaplumbagaIzle(k, .0085, () => { const [x, z] = kaplumYeri(k); return kiyiYol(x, z, (px, pz) => px === k.hed[0] && pz === k.hed[1], 500); });
    if (k.bekle > 3) { k.durum = 'don'; k.yol = null; k.bekle = 0; return true; }      // yuvaya yol kalmadı
    if (!vardi) return true;
    if (!kumYeri(k.hed[0], k.hed[1])) {
      // Yuvanın yeri bozulduysa (kale yapılmış, kum kaymış) hemen yanında başka bir yer arar
      const [x, z] = kaplumYeri(k);
      let yeni = null;
      for (let q = 0; q < 9 && !yeni; q++) { const nx = x + (q % 3) - 1, nz = z + ((q / 3) | 0) - 1; if (kumYeri(nx, nz)) yeni = [nx, nz]; }
      if (!yeni) { k.durum = 'don'; k.yol = null; return true; }
      k.hed = yeni; k.yol = [yeni]; return true;
    }
    k.durum = 'kaz'; k.t = 420;
  } else if (k.durum === 'kaz' || k.durum === 'ort') {
    k.faz += .12;
    if ((k.t % 30) === 0) {
      // Arka yüzgeçlerle kum savurur
      const ay = k.yon + Math.PI;
      for (let q = 0; q < 3; q++) tozEkle(T_KIRINTI, k.x + Math.cos(ay) * .45, k.y + .1, k.z + Math.sin(ay) * .45, Math.cos(ay) * .03 + (rnd() - .5) * .03, .04 + rnd() * .03, Math.sin(ay) * .03 + (rnd() - .5) * .03, 40, .06, KR_KUM);
      if ((k.t % 90) === 0) sesCal('kum', .16);
    }
    if (--k.t <= 0) {
      if (k.durum === 'kaz') { k.durum = 'yum'; k.t = 300; }
      else { k.durum = 'don'; k.yol = null; k.takil = 0; }
    }
  } else if (k.durum === 'yum') {
    if (--k.t <= 0) {
      const ty = ustKati(k.hed[0], k.hed[1]);
      if (yuvalar.length < EN_YUVA && g[ty * SY + k.hed[1] * SZ + k.hed[0]] === KUM) yuvalar.push({ x: k.hed[0], y: ty, z: k.hed[1], kalan: (YUVA_ACIL * (.75 + rnd() * .35)) | 0, n: 4 + ((rnd() * 4) | 0) });
      k.durum = 'ort'; k.t = 240;
    }
  } else if (k.durum === 'don') {
    const ara = () => { const [x, z] = kaplumYeri(k); return kiyiYol(x, z, denizMi, 900); };
    if (!k.yol) { k.yol = ara(); if (!k.yol) k.bekle++; }
    const vardi = k.yol && kaplumbagaIzle(k, .0095, ara);
    if (vardi || (k.suda && (!k.yol || k.yol.length <= 1))) { k.durum = 'git'; k.t = 360; k.yon = Math.atan2(k.z - CZ, k.x - CX); k.yol = null; }
    else if (k.bekle > 600) { k.durum = 'git'; k.t = 200; k.yol = null; }      // denize yol yoksa (çevresi kapandıysa) kuma gömülüp kaybolur
  } else if (k.durum === 'git') {
    const nx = k.x + Math.cos(k.yon) * .014, nz = k.z + Math.sin(k.yon) * .014;
    if (ic[Math.floor(k.y) * SY + sinirla(Math.floor(nz), 0, NZ - 1) * SZ + sinirla(Math.floor(nx), 0, NX - 1)]) { k.x = nx; k.z = nz; }
    k.y -= .003; k.faz += .08;
    if (--k.t <= 0) return false;
  }
  return true;
}
// Yuva şafakta açılır (kalan süre dolduysa): yavrular birer birer kumdan çıkar. Kum biraz kaydıysa yuva onunla iner çıkar;
// üstüne eşya (kumdan kale) konduysa yavrular yanından çıkar; kum gittiyse (kazıldı, cama döndü, su bastı) yuva yok olur.
function yuvaAdim(y) {
  if (y.kalan > 0) { y.kalan--; return true; }
  if (!(gun > SAFAK - .025 && gun < SAFAK + .09) && !y.zorla) return true;
  let cx = y.x, cz = y.z, ty = ustKati(cx, cz);
  if (g[ty * SY + cz * SZ + cx] === ESYA && g[y.y * SY + cz * SZ + cx] === KUM) {
    let yan = null;
    for (let q = 0; q < 4 && !yan; q++) { const nx = cx + YON_X[q], nz = cz + YON_Z[q], nt = ustKati(nx, nz); if (g[nt * SY + nz * SZ + nx] === KUM && Math.abs(nt - y.y) <= 1) yan = [nx, nz, nt]; }
    if (!yan) return true;      // ertesi şafağı bekler
    [cx, cz, ty] = yan;
  }
  if (g[ty * SY + cz * SZ + cx] !== KUM || Math.abs(ty - y.y) > 2) return false;
  const yol = kiyiYol(cx, cz, denizMi, 900), s = yol ? yol[yol.length - 1] : denizYani(cx, cz, 7);
  if (!s) return false;
  const deniz = yol ? null : [s[0], s[2]];
  for (let n = 0; n < y.n; n++) yavrular.push({ x: cx + .5 + (rnd() - .5) * .3, y: ty + 1, z: cz + .5 + (rnd() - .5) * .3, yon: rnd() * 6.283, t: 30 + n * 40, yol: yol ? yol.map(p => [p[0] + .5 + (rnd() - .5) * .5, p[1] + .5 + (rnd() - .5) * .5]) : [[deniz[0] + .5, deniz[1] + .5]], faz: rnd() * 6, suda: 0, hiz: .009 + rnd() * .005, takil: 0 });
  // Kıyıdaki martılar yuvanın üstüne gelir (adada martı yoksa biri denizden gelir)
  let gelen = 0;
  for (const m of martilar) if (!m.balik && (m.x - cx) ** 2 + (m.z - cz) ** 2 < 40 * 40) { if (m.durum === 'kon') { m.durum = 'uc'; m.vy = .1; m.uyu = false; } if (m.durum === 'in') { m.durum = 'uc'; m.hed = null; } m.cx = cx + .5; m.cz = cz + .5; gelen++; }
  if (!gelen && martilar.length < EN_MARTI) { const m = martiGel(true); if (m) { m.cx = cx + .5; m.cz = cz + .5; } }
  for (let q = 0; q < 10; q++) tozEkle(T_KIRINTI, cx + .5 + (rnd() - .5) * .5, ty + 1.05, cz + .5 + (rnd() - .5) * .5, (rnd() - .5) * .04, .05 + rnd() * .04, (rnd() - .5) * .04, 45, .06, KR_KUM);
  sesCal('kum', .3);
  olay(K_KAPLUMBAGA);
  return false;
}
// Yavru: kumdan çıkar, yolu izleyip denize koşar; denizde biraz yüzüp derine dalar, gözden kaybolur
function yavruAdim(v) {
  if (v.t > 0) { v.t--; if (v.t === 0) { tozEkle(T_KIRINTI, v.x, v.y + .05, v.z, 0, .05, 0, 30, .05, KR_KUM); } return true; }
  if (v.suda > 0) {
    const nx = v.x + Math.cos(v.yon) * .016, nz = v.z + Math.sin(v.yon) * .016;
    if (ic[Math.floor(v.y) * SY + sinirla(Math.floor(nz), 0, NZ - 1) * SZ + sinirla(Math.floor(nx), 0, NX - 1)]) { v.x = nx; v.z = nz; }
    v.y -= .0025; v.faz += .25;
    return --v.suda > 0;
  }
  const p = v.yol[0], dx = p[0] - v.x, dz = p[1] - v.z, u = Math.hypot(dx, dz);
  if (u < .2 && v.yol.length > 1) { v.yol.shift(); return true; }
  let f = Math.atan2(dz, dx) - v.yon; f -= Math.round(f / 6.2832) * 6.2832; v.yon += f * .2 + (rnd() - .5) * .16;
  const ad = Math.min(v.hiz, u), nx = v.x + Math.cos(v.yon) * ad, nz = v.z + Math.sin(v.yon) * ad;
  const tx = sinirla(Math.floor(nx), 1, NX - 2), tz = sinirla(Math.floor(nz), 1, NZ - 2), ty = ustKati(tx, tz), t = g[ty * SY + tz * SZ + tx], ny = t === SU ? ty + .6 : ty + 1;
  if (ny - v.y > 1.2 || !kiyiGecer(t)) { v.yon += (rnd() - .5) * 2; if (++v.takil > 600) v.suda = 60; return true; }
  v.x = nx; v.z = nz; v.y += (ny - v.y) * .3; v.faz += .55;
  if (t === SU || (u < .1 && v.yol.length <= 1)) { v.suda = 170; v.yon = Math.atan2(v.z - CZ, v.x - CX) + (rnd() - .5) * .6; }
  return true;
}

/* Martılar: durum uc (kıyının üstünde döner), in (konacağı yere süzülür), kon (kumda, iskelede durur; gece uyur), dal (balığa ya da yavruya dalar) */
function martiYap(x, y, z) {
  return { x, y, z, vx: 0, vy: 0, vz: 0, yon: rnd() * 6.283, faz: rnd() * 6, durum: 'uc', cx: x, cz: z, rad: 4 + rnd() * 5, aci: rnd() * 6.283, hiz: (.07 + rnd() * .03) * (rnd() < .5 ? -1 : 1), yuk: kiyiD + 8 + rnd() * 5, kon: 0, hed: null, av: null, dalT: 0, balik: 0, uyu: false, cigla: 120 + (rnd() * 600 | 0), yurT: 0, yurHed: null };
}
const martiZemin = t => t === KUM || t === TAHTA || t === TAS || t === ODUN;
// Konacak yer: kıyıdaki kum, iskelenin tahtası, direğin, kayanın, sandalın üstü (üstü boş)
function martiKonak(m, uzak) {
  if (!kumsalL.length) kumsalTara();
  for (let n = 0; n < 14; n++) {
    let x, z;
    if (kumsalL.length && rnd() < .7) { const p = kumsalL[(rnd() * kumsalL.length) | 0]; x = p[0] + ((rnd() * 3) | 0) - 1; z = p[1] + ((rnd() * 3) | 0) - 1; }
    else { const a = rnd() * 6.283, u = rnd() * uzak; x = Math.round(m.x + Math.cos(a) * u); z = Math.round(m.z + Math.sin(a) * u); }
    if (x < 2 || z < 2 || x > NX - 3 || z > NZ - 3) continue;
    if ((x + .5 - m.x) ** 2 + (z + .5 - m.z) ** 2 > uzak * uzak * 4) continue;
    const ty = ustKati(x, z), t = g[ty * SY + z * SZ + x];
    if (!ty || ty + 3 >= tavan[z * NX + x] || g[(ty + 1) * SY + z * SZ + x] !== HAVA || g[(ty + 2) * SY + z * SZ + x] !== HAVA) continue;
    if (ty > kiyiD + 4 || !denizYani(x, z, 5)) continue;      // denizden uzaklaşmaz
    if (martiZemin(t) || (t === ESYA && nesneler.some(o => o.x === x && o.z === z && o.y === ty && ESYA_T[o.k].k === 'sandal'))) {
      if (martilar.some(o => o !== m && o.hed && Math.abs(o.hed[0] - x - .5) < .6 && Math.abs(o.hed[2] - z - .5) < .6)) continue;
      return [x + .5 + (rnd() - .5) * .3, ty + 1.02, z + .5 + (rnd() - .5) * .3];
    }
  }
  return null;
}
function martiGel(zorla) {
  if (!zorla) {
    if (--martiSayac > 0) return null;
    martiSayac = 60 * 12;
    if (++kumsalSay % 5 === 0 || !kumsalL.length) kumsalTara();
    if (martilar.length >= EN_MARTI || gece > .4 || firtinaK > .3 || kumsalL.length < 4 || rnd() > .5) return null;
  } else if (!kumsalL.length) kumsalTara();
  if (!kumsalL.length) return null;
  // Denizin üstünden, fanusun kıyısından gelir
  const p = kumsalL[(rnd() * kumsalL.length) | 0], a = Math.atan2(p[1] - CZ, p[0] - CX), u = RAD - 4;
  let x = CX + Math.cos(a) * u, z = CZ + Math.sin(a) * u, y = kiyiD + 11;
  if (!ic[Math.floor(y) * SY + Math.floor(z) * SZ + Math.floor(x)]) { x = p[0] + .5; z = p[1] + .5; }
  const m = martiYap(x, y, z);
  m.cx = p[0] + .5; m.cz = p[1] + .5;
  martilar.push(m);
  if (!zorla) sesCal('marti', .3);
  return m;
}
// Balık tutan biri (köylü ya da senin oltan) yakındaysa en yakın uyanık martı ona dalar
function martiCagir(x, z, hedef) {
  let iyi = null, iyiU = 16 * 16;
  for (const m of martilar) {
    if (m.uyu || m.av || m.balik > 0) continue;
    const u = (m.x - x) ** 2 + (m.z - z) ** 2;
    if (u < iyiU) { iyiU = u; iyi = m; }
  }
  if (!iyi || rnd() > (TEST && window.__martiKesin ? 1 : .45)) return null;
  iyi.av = hedef; iyi.durum = 'dal'; iyi.dalT = 420; iyi.kon = 0; iyi.hed = null; iyi.vy = Math.max(iyi.vy, .08);
  sesCal('marti', .45);
  return iyi;
}
// Senin oltanın ucundaki balığın yeri (çizimdekine yakın: kamışın ucuna çekilmiş hâli)
function oltaBalikYeri(o) {
  const k = yonetilen(), c = k && k.c;
  if (!c) return [o.x, o.y + .6, o.z];
  const ux = c.fx + Math.cos(o.a) * 1.9, uy = c.fy + 2.2, uz = c.fz + Math.sin(o.a) * 1.9, p = 1 - Math.max(0, o.vurdu) / OLTA_CEKIS, e = p * p * (3 - 2 * p) * .86;
  return [o.x + (ux - o.x) * e, o.y + (uy - .25 - o.y) * e + Math.sin(p * Math.PI) * .35 - .2, o.z + (uz - o.z) * e];
}
function martiAdim(m) {
  const cx = sinirla(Math.floor(m.x), 1, NX - 2), cy = sinirla(Math.floor(m.y), 1, NY - 2), cz = sinirla(Math.floor(m.z), 1, NZ - 2), i = cy * SY + cz * SZ + cx;
  if (g[i] === LAV || g[i] === ATES) { m.durum = 'uc'; m.y += .3; m.hed = null; }
  m.faz += m.durum === 'kon' ? 0 : m.durum === 'dal' ? .42 : m.durum === 'in' ? .3 : .16;
  if (m.yurT > 0) m.yurT--;
  if (m.balik > 0) m.balik--;
  if (--m.cigla <= 0) { m.cigla = 700 + (rnd() * 1800 | 0); if (!m.uyu) sesCal('marti', .2); }
  const yakinImlec = imlec.var && !imlec.sakin && (m.x - imlec.x) ** 2 + (m.y - imlec.y) ** 2 + (m.z - imlec.z) ** 2 < 6;
  const ben = yonetilen() && kontrol.c, benYakin = !!ben && (m.x - ben.fx) ** 2 + (m.z - ben.fz) ** 2 < 2.6 && Math.abs(m.y - ben.fy) < 2.5;
  const yavruVar = !m.balik && gece < .6 && yavrular.some(v => v.t <= 0 && !v.suda && (v.x - m.x) ** 2 + (v.z - m.z) ** 2 < 40 * 40);
  if (m.durum === 'kon') {
    const alt = g[sinirla(Math.floor(m.y - .5), 1, NY - 2) * SY + cz * SZ + cx];
    m.uyu = gece > .6;
    if (yavruVar) { m.durum = 'uc'; m.vy = .12; m.kon = 0; m.uyu = false; sesCal('marti', .3); return true; }      // yavrular kumdan çıktı: kalkar
    if (!DOLU[alt] && alt !== ESYA) { m.durum = 'uc'; m.vy = .05; m.uyu = false; return true; }
    if (yakinImlec || benYakin || (!m.uyu && firtinaK > .5 && rnd() < .01)) { m.durum = 'uc'; m.vy = .12; m.kon = 0; m.uyu = false; m.yuk = kiyiD + 7 + rnd() * 5; sesCal('marti', .3); return true; }
    if (!m.uyu && --m.kon <= 0) {
      // Kalkar; ara sıra kıyının başka bir yerine geçer
      m.durum = 'uc'; m.vy = .09; m.yuk = kiyiD + 7 + rnd() * 6;
      if (kumsalL.length && rnd() < .5) { const p = kumsalL[(rnd() * kumsalL.length) | 0]; if ((p[0] - m.x) ** 2 + (p[1] - m.z) ** 2 < 30 * 30) { m.cx = p[0] + .5; m.cz = p[1] + .5; } }
      else { m.cx = m.x; m.cz = m.z; }
      return true;
    }
    // Kumda birkaç adım yürür
    if (!m.uyu && m.yurT === 0 && rnd() < .008) {
      const a = rnd() * 6.283, nx = m.x + Math.cos(a) * .8, nz = m.z + Math.sin(a) * .8, tx = Math.floor(nx), tz = Math.floor(nz), ty = ustKati(tx, tz), t = g[ty * SY + tz * SZ + tx];
      if (martiZemin(t) && Math.abs(ty + 1.02 - m.y) < .6 && g[(ty + 1) * SY + tz * SZ + tx] === HAVA) { m.yurHed = [nx, ty + 1.02, nz]; m.yurT = 60; m.yon = a; }
    }
    if (m.yurT > 0 && m.yurHed) { const h = m.yurHed; m.x += (h[0] - m.x) * .035; m.y += (h[1] - m.y) * .1; m.z += (h[2] - m.z) * .035; m.faz += .35; }
    return true;
  }
  m.uyu = false;
  let tx, ty, tz, sinir = .17;
  if (m.durum === 'dal') {
    const a = m.av;
    let p = null;
    if (--m.dalT > 0 && a) {
      if (a.c) {
        if (a.c.balikEl > 0 && yuruyenler.includes(a.c)) {
          a.c.balikEl = Math.max(a.c.balikEl, 30); a.c.sure = Math.max(a.c.sure, 30);      // martı gelirken balığı elinde tutar
          p = [a.c.fx + Math.cos(a.c.fyon) * .12, a.c.fy + 1.72, a.c.fz + Math.sin(a.c.fyon) * .12];
        }
      } else if (a.olta) { const k = yonetilen(); if (k && k.olta === a.olta && a.olta.tuttu && a.olta.vurdu > 0) p = oltaBalikYeri(a.olta); }
      else if (a.yavru) { if (yavrular.includes(a.yavru) && !a.yavru.suda && a.yavru.t <= 0) p = [a.yavru.x, a.yavru.y + .3, a.yavru.z]; }
    }
    if (!p) { m.av = null; m.durum = 'uc'; m.yuk = kiyiD + 8 + rnd() * 5; }
    else {
      tx = p[0]; ty = p[1]; tz = p[2]; sinir = .34;
      const u2 = (tx - m.x) ** 2 + (ty - m.y) ** 2 + (tz - m.z) ** 2;
      if (u2 < (a.yavru ? 1.3 : .3)) {
        if (a.c) {
          a.c.balikEl = 0; a.c.selam = 100; a.c.kizgin = 150; a.c.yon = Math.atan2(m.z - a.c.fz, m.x - a.c.fx);
          m.balik = 1200; olay(K_MARTI); sesCal('selam', .4, a.c.renk);
        } else if (a.olta) {
          a.olta.vurdu = 0; a.olta.tuttu = false; erzak = Math.max(0, erzak - 2); m.balik = 1200; olay(K_MARTI);
          bildir('Bir martı balığını kapıp kaçtı! Ambara giren 2 erzak geri gitti.');
        }
        // Yavruya yetişemez: hemen yanından geçip yükselir
        m.av = null; m.durum = 'uc'; m.vy = .16; m.yuk = kiyiD + 9 + rnd() * 4; sesCal('marti', .35);
        if (m.balik) { m.cx = m.x + (m.x - CX) * .15; m.cz = m.z + (m.z - CZ) * .15; }
      }
    }
  }
  if (m.durum === 'in') {
    tx = m.hed[0]; ty = m.hed[1]; tz = m.hed[2];
    const u2 = (tx - m.x) ** 2 + (ty - m.y) ** 2 + (tz - m.z) ** 2;
    if (u2 < .1) { m.x = tx; m.y = ty; m.z = tz; m.vx = m.vy = m.vz = 0; m.durum = 'kon'; m.kon = 420 + (rnd() * 1000 | 0); m.hed = null; return true; }
    sinir = u2 < 4 ? .08 : .16;
    if (yavruVar || (gece < .55 && firtinaK < .5 && rnd() < .0004)) { m.durum = 'uc'; m.hed = null; }
  }
  if (m.durum === 'uc') {
    // Yavrular kumdaysa onların üstünde döner, arada bir dalar; gece ya da canı isteyince konar
    let kum = null;
    for (const v of yavrular) if (v.t <= 0 && !v.suda && (v.x - m.x) ** 2 + (v.z - m.z) ** 2 < 40 * 40) { kum = kum || []; kum.push(v); }
    if (kum && !m.balik && gece < .6) {
      let sx = 0, sz = 0, sy = 0; for (const v of kum) { sx += v.x; sz += v.z; sy = Math.max(sy, v.y); }
      m.cx = sx / kum.length; m.cz = sz / kum.length; m.rad = 2.2 + (m.hiz > 0 ? .8 : 0); m.yuk = sy + 3 + (m.hiz > 0 ? .8 : 0);
      if (Math.hypot(m.cx - m.x, m.cz - m.z) < m.rad + 3 && rnd() < .01) { m.av = { yavru: kum[(rnd() * kum.length) | 0] }; m.durum = 'dal'; m.dalT = 300; sesCal('marti', .3); }
    } else if (gece > .55 || firtinaK > .6 || rnd() < .0016) {
      const h = martiKonak(m, 10);
      if (h) { m.hed = h; m.durum = 'in'; }
      else if (rnd() < .01) { m.rad = 4 + rnd() * 5; }
    }
    if (m.durum === 'uc') {
      const du = Math.hypot(m.cx - m.x, m.cz - m.z);
      if (du > m.rad + 4) {
        // Uzaktan gelir: döneceği çemberin kenarına dosdoğru uçar
        m.aci = Math.atan2(m.z - m.cz, m.x - m.cx); sinir = .22;
        tx = m.cx + Math.cos(m.aci) * m.rad; tz = m.cz + Math.sin(m.aci) * m.rad;
      } else {
        m.aci += m.hiz / Math.max(1.5, m.rad);
        tx = m.cx + Math.cos(m.aci) * m.rad; tz = m.cz + Math.sin(m.aci) * m.rad;
      }
      const tc = tavan[sinirla(Math.floor(tz), 0, NZ - 1) * NX + sinirla(Math.floor(tx), 0, NX - 1)];
      ty = Math.min(m.yuk + Math.sin(m.aci * 2) * .7, (tc || NY) - 3);
    } else if (m.durum === 'in') { tx = m.hed[0]; ty = m.hed[1]; tz = m.hed[2]; }
    else if (m.durum === 'dal') { tx = m.av.yavru.x; ty = m.av.yavru.y + .3; tz = m.av.yavru.z; sinir = .3; }
  }
  if (tx === undefined) return true;
  const dx = tx - m.x, dy = ty - m.y, dz = tz - m.z, u = Math.hypot(dx, dy, dz) || 1, hz_ = Math.min(sinir, u * .18 + .015);
  m.vx += (dx / u * hz_ - m.vx) * .08; m.vy += (dy / u * hz_ - m.vy) * .08; m.vz += (dz / u * hz_ - m.vz) * .08;
  const nx = m.x + m.vx, ny = m.y + m.vy, nz = m.z + m.vz, ni = sinirla(Math.floor(ny), 1, NY - 2) * SY + sinirla(Math.floor(nz), 1, NZ - 2) * SZ + sinirla(Math.floor(nx), 1, NX - 2);
  if (!ic[ni] || DOLU[g[ni]] || g[ni] === SU || g[ni] === ESYA) {
    m.vx *= .6; m.vz *= .6; m.vy = Math.max(m.vy, .04); m.y += .06;
    if (!ic[ni]) { m.x += (CX - m.x) * .02; m.z += (CZ - m.z) * .02; m.y -= .1; }
    if (m.durum === 'in' && rnd() < .04) { m.durum = 'uc'; m.hed = null; }
  } else { m.x = nx; m.y = ny; m.z = nz; }
  if (m.vx * m.vx + m.vz * m.vz > 1e-5) { let f = Math.atan2(m.vz, m.vx) - m.yon; f -= Math.round(f / 6.2832) * 6.2832; m.yon += f * .14; }
  return true;
}

function kiyiAdim() {
  kaplumbagaGel(false);
  for (let n = kaplumbagalar.length - 1; n >= 0; n--) if (!kaplumbagaAdim(kaplumbagalar[n])) kaplumbagalar.splice(n, 1);
  for (let n = yuvalar.length - 1; n >= 0; n--) if (!yuvaAdim(yuvalar[n])) yuvalar.splice(n, 1);
  for (let n = yavrular.length - 1; n >= 0; n--) if (!yavruAdim(yavrular[n])) yavrular.splice(n, 1);
  martiGel(false);
  for (let n = martilar.length - 1; n >= 0; n--) { const m = martilar[n]; martiAdim(m); if (!ic[sinirla(Math.floor(m.y), 0, NY - 1) * SY + sinirla(Math.floor(m.z), 0, NZ - 1) * SZ + sinirla(Math.floor(m.x), 0, NX - 1)] && m.y < 2) martilar.splice(n, 1); }
  // Köylünün elindeki balık: bir süre gösterir, sonra sepetine koyar. Balığı kapılan köylü bir süre martıya kızar.
  for (const c of yuruyenler) { if (c.balikEl > 0) c.balikEl--; if (c.kizgin > 0) c.kizgin--; }
}
// Köylü oltayla balık tuttu: balığı elinde kaldırıp gösterir; yakında martı varsa dalar
function koyluBalik(c) {
  c.balikEl = 170; c.durum = D_DUR; c.sure = 170;
  martiCagir(c.fx, c.fz, { c });
}
const yuvaKayit = () => yuvalar.map(y => [y.x, y.y, y.z, y.kalan, y.n]);
function yuvaYukle(a) {
  yuvalar = (Array.isArray(a) ? a : []).filter(y => Array.isArray(y) && y.length >= 5 && y.slice(0, 5).every(Number.isFinite) && y[0] >= 1 && y[0] < NX - 1 && y[1] >= 1 && y[1] < NY - 1 && y[2] >= 1 && y[2] < NZ - 1).slice(0, EN_YUVA)
    .map(y => ({ x: y[0] | 0, y: y[1] | 0, z: y[2] | 0, kalan: Math.max(0, y[3] | 0), n: sinirla(y[4] | 0, 1, 8) }));
}
