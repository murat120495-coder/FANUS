/* ---------- Hazır manzara: denizle çevrili ada ---------- */
function mulberry32(a) {
  return () => {
    a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// Sütundaki en üst dolu hücrenin yüksekliği; sütun boşsa 0.
function ustKati(x, z) {
  for (let y = tavan[z * NX + x]; y >= 1; y--) { const t = g[y * SY + z * SZ + x]; if (t !== HAVA && t !== BUHAR) return y; }
  return 0;
}

// Açıkta kalan toprağı çimlendir (yeni dünyada ve kayıt açılırken).
function cimlendir() {
  for (let i = SY; i < N - SY; i++) if (g[i] === TOPRAK && d[i] < 2) { const u = g[i + SY]; d[i] = (u === HAVA || OT[u] || u === YAPRAK) ? 1 : 0; }
}

function yeniDunya(tohum) {
  const r = mulberry32(tohum);
  rs_ = (Math.imul(tohum | 0, 0x9E3779B1) >>> 0) | 1;      // aynı tohum her zaman aynı adayı versin
  bosalt();
  tik = 0; dam.fill(0);      // 1.6.1: benzetimin sayacı, tarama yönü, bu adımda oynayanlar da baştan (yoksa önceki dünyadan kalanlar adayı değiştiriyordu)
  const G = 11, kafes = new Float32Array(G * G);
  for (let k = 0; k < G * G; k++) kafes[k] = r();
  const gur = (x, z, olc) => {
    const fx = x / olc, fz = z / olc, x0 = fx | 0, z0 = fz | 0, tx = fx - x0, tz = fz - z0;
    const ax = tx * tx * (3 - 2 * tx), az = tz * tz * (3 - 2 * tz);
    const a = kafes[(z0 % G) * G + x0 % G], b = kafes[(z0 % G) * G + (x0 + 1) % G], c = kafes[((z0 + 1) % G) * G + x0 % G], e = kafes[((z0 + 1) % G) * G + (x0 + 1) % G];
    return a + (b - a) * ax + (c - a) * az + (a - b - c + e) * ax * az;
  };

  // Ada: ortada toprak tepeler ve kayalık doruklar, kıyıda kumsal, çevrede sığ deniz tabanı
  const DENIZ = 9;
  const ox = CX + (r() - .5) * 6 * OLCEK, oz = CZ + (r() - .5) * 6 * OLCEK, ada = (27 + r() * 2.5) * OLCEK;      // 1.3: ada biraz büyüdü (senin evine ve zengin köye yer olsun); 1.6: büyük fanusta bir buçuk katı
  for (let z = 1; z < NZ - 1; z++) for (let x = 1; x < NX - 1; x++) {
    if (!tavan[z * NX + x]) continue;
    const n1 = gur(x, z, 20 * OLCEK), n2 = gur(x + 31, z + 17, 8.5), n3 = gur(x + 57, z + 71, 4.2);
    const u = Math.hypot(x + .5 - ox, z + .5 - oz) / ada + (n2 - .5) * .32;
    const icte = 1 - yumusak(.5, 1.12, u);
    const h = Math.max(1, Math.min(BUYUK ? 29 : 25, Math.round(1.6 + n2 * 2.2 + (n3 - .5) * .9 + icte * (7.6 + (BUYUK ? 15 : 12.5) * n1 * n1 + 2.2 * n2 + (n3 - .5) * 1.6))));
    for (let y = 1; y <= h; y++) {
      const i = y * SY + z * SZ + x;
      if (ic[i]) g[i] = h <= DENIZ + 2 ? KUM : (h >= 20 && y >= 17 + ((n3 * 3) | 0)) ? TAS : y > h - 4 ? TOPRAK : TAS;
    }
  }
  for (let n = 0; n < alanla(10); n++) {
    const a = r() * 6.283, u = r() * 27 * OLCEK, sx = Math.round(CX + Math.cos(a) * u), sz = Math.round(CZ + Math.sin(a) * u), rr = 1.5 + r() * 1.9;
    const sy = ustKati(sx, sz);
    if (!sy) continue;
    for (let dy = -4; dy <= 4; dy++) for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) {
      if (dx * dx + dy * dy * 1.6 + dz * dz > rr * rr || sy + dy < 1) continue;
      const x = sx + dx, z = sz + dz;
      if (x < 1 || x > NX - 2 || z < 1 || z > NZ - 2) continue;
      const i = (sy + dy) * SY + z * SZ + x;
      if (ic[i]) g[i] = TAS;
    }
  }
  yerlesiyor = true;      // yalnızca kurulurken: toprak yamaçları oturur
  for (let k = 0; k < 50; k++) adim(1);
  yerlesiyor = false;

  // Deniz
  for (let y = 1; y <= DENIZ; y++) for (let z = 1; z < NZ - 1; z++) for (let x = 1; x < NX - 1; x++) {
    const i = y * SY + z * SZ + x;
    if (ic[i] && g[i] === HAVA) { g[i] = SU; d[i] = (r() * 4) | 0; }
  }
  // Tepede bir göl: çevresi en iyi tutan yeri seç, çanak aç, kenarından taşmayacak kadar doldur. 1.6: büyük adada iki göl (birbirinden uzak)
  const goller = [];
  for (let gn = 0; gn < (BUYUK ? 2 : 1); gn++) {
  let iyi = null;
  for (let n = 0; n < (BUYUK ? 60 : 24); n++) {      // 1.6: büyük adada ikinci göle yer bulunsun diye daha çok dene
    const a = r() * 6.283, u = ada * (.1 + r() * .4), lx = Math.round(ox + Math.cos(a) * u), lz = Math.round(oz + Math.sin(a) * u);
    if (lx < 10 || lx > NX - 11 || lz < 10 || lz > NZ - 11) continue;
    if (goller.some(q => Math.hypot(q.lx - lx, q.lz - lz) < 24)) continue;
    const hh = ustKati(lx, lz);
    if (hh < DENIZ + 4 || hh > 19) continue;
    let kenar = 99;
    for (let dz = -7; dz <= 7; dz++) for (let dx = -7; dx <= 7; dx++) { const m = dx * dx + dz * dz; if (m > 23 && m <= 40) kenar = Math.min(kenar, ustKati(lx + dx, lz + dz)); }
    const derin = Math.min(kenar - 1, hh - 1) - (hh - 4);
    if (derin >= 1 && (!iyi || derin > iyi.derin)) iyi = { lx, lz, hh, derin, seviye: Math.min(kenar - 1, hh - 1) };
  }
  if (iyi) {
    for (let dz = -6; dz <= 6; dz++) for (let dx = -6; dx <= 6; dx++) {
      const m = dx * dx + dz * dz + (gur(iyi.lx + dx + 40, iyi.lz + dz + 9, 3) - .5) * 9;
      if (m > 23) continue;
      const x = iyi.lx + dx, z = iyi.lz + dz, dip = Math.max(1, iyi.hh - 4 + Math.round(Math.max(0, m) / 8));
      for (let y = ustKati(x, z); y > dip; y--) g[y * SY + z * SZ + x] = HAVA;
      const ty = ustKati(x, z);
      if (ty) g[ty * SY + z * SZ + x] = KUM;
      for (let y = ty + 1; y <= iyi.seviye; y++) { const i = y * SY + z * SZ + x; if (ic[i] && g[i] === HAVA) { g[i] = SU; d[i] = (r() * 4) | 0; } }
    }
    goller.push(iyi);
  }
  }
  cimlendir();
  const evim = evimKur(r);      // 1.3: önce senin evin (adanın ortasına yakın, önü dışa bakar)
  koyKur(r, false, evim);      // sonra köy, senin evinin çevresine: ağaçlar ve çiçekler evlerin çevresine göre yerleşir
  if (evim && !benEv) evimBahce(r, evim);      // köye yer bulunamadıysa bahçe yine kurulur
  cimlendir();
  yesert(r, DENIZ, true, true);
  canliAyikla();
  if (balonIste) { balonIste = false; balonKoy(r); }      // 1.6: balon ağaçlardan sonra: tacı zarfa değmesin, yanına ağaç bitmesin
  if (evim) { kapilarBak(true); bahcedenCikar(evim); }      // evinin kapısı kapalı: içi senin (köylüler girmez, eşyalarını kullanmaz). 1.4: bahçesi de
  magaraKur(r, false) || (BUYUK && (magaraKur(r, false, 1) || magaraKur(r, false, 2)));      // 1.5: adanın altında bir mağara (en sonda: köy ve ağaçlar yerini bulmuş olur)
  for (let n = 0; n < (BUYUK ? 2 : 1); n++) sincapGel(true);      // 1.6: yeni adanın ağaçlarında sincap baştan olsun (sonrakiler kendiliğinden gelir)
  olaylar = 0; nem = 0; gun = .375; havaSayac = 60 * 70; buharlasma = 0;
  kirli = true; uyandir();
}

// 1.4: Kurulurken senin çitli bahçende (ya da evinde) kalan hayvan çit kapısının önüne çıkar (köylüleri kapilarBak çıkarır)
function bahcedenCikar(q) {
  const p = q.bahce || yapiNokta(q, 'kapi'), b = evimKutusu(q);
  if (!p) return;
  for (const c of yuruyenler) {
    if (c.ben || c.tur === Y_KOYLU || c.tur === Y_KEDI || !ozelHucre.has(yurI(c)) || c.x < b[0] || c.x >= b[2] || c.z < b[1] || c.z >= b[3]) continue;      // ağıldaki koyun yerinde kalır
    for (let u = 0, n = 0; u <= 5; u++) for (let a = 0; a < 8; a++) {
      const k = yerBul(p[0] + Math.round(Math.cos(a * .785) * u), p[2] + Math.round(Math.sin(a * .785) * u), p[1], Y_BOY[c.tur]);
      if (k > 0 && !ozelHucre.has(k) && !n) { c.x = k % NX; c.z = ((k / NX) | 0) % NZ; c.y = (k / SY) | 0; c.fx = c.x + .5; c.fy = c.y; c.fz = c.z + .5; c.yol = null; n = 1; }
    }
  }
}
// 1.3: Kurulurken bir ağaç ya da eşya bir canlının üstüne geldiyse canlı yakındaki boş bir yere çıkar
function canliAyikla() {
  for (const c of yuruyenler) {
    const boy = Y_BOY[c.tur];
    if (durulur(yurI(c), boy)) continue;
    let j = -1;
    for (let u = 1; u <= 6 && j < 0; u++) for (let q = 0; q < 8 && j < 0; q++) { const k = yerBul(c.x + Math.round(Math.cos(q * .785) * u), c.z + Math.round(Math.sin(q * .785) * u), c.y, boy); if (k > 0 && Math.abs(((k / SY) | 0) - c.y) <= 3) j = k; }
    if (j > 0) { c.x = j % NX; c.z = ((j / NX) | 0) % NZ; c.y = (j / SY) | 0; c.fx = c.x + .5; c.fy = c.y; c.fz = c.z + .5; c.yol = null; }
  }
}
// Araziyi yeşert: çimene çiçek ve ağaç, kumsala palmiye, denize yosun; istenirse balık ve yengeç de koy.
function yesert(r, DENIZ, canliKoy, bol) {      // bol (1.3, stok ada): daha çok ağaç ve çiçek
  const cimen = [], kumsal = [], deniz = [];
  // Yapıların dibine ağaç ve çiçek gelmesin
  const yp = BUYUK ? 5 : 4, yasak = yapilar.map(q => { const en = yapiPlan(q.k, q.yon).en; return [q.x - yp, q.z - yp, q.x + en[0] + yp, q.z + en[1] + yp]; });
  if (koyMeydan) yasak.push([koyMeydan[0] - 9, koyMeydan[1] - 9, koyMeydan[0] + 10, koyMeydan[1] + 10]);      // 1.6.1: köy meydanı açık kalsın
  for (const q of yapilar) if (YAPI_T[q.k].oyuncu) { const b = evimKutusu(q), on = donYon(q.yon, 0, -1); yasak.push([b[0] - 3 + Math.min(0, on[0] * 7), b[1] - 3 + Math.min(0, on[1] * 7), b[2] + 3 + Math.max(0, on[0] * 7), b[3] + 3 + Math.max(0, on[1] * 7)]); }      // 1.3: senin evinin önü açık kalsın (oraya ağaç dikilmez)
  if (tarlaKutu) yasak.push([tarlaKutu[0] - 4, tarlaKutu[1] - 4, tarlaKutu[2] + 4, tarlaKutu[3] + 4]);      // tarlanın üstünü ağaç gölgelemesin
  for (let z = 3; z < NZ - 3; z++) for (let x = 3; x < NX - 3; x++) {
    const c = z * NX + x;
    if (!tavan[c] || yasak.some(b => x >= b[0] && x < b[2] && z >= b[1] && z < b[3])) continue;
    const ty = ustKati(x, z);
    if (!ty || ty + 8 >= tavan[c]) continue;
    const tt = g[ty * SY + z * SZ + x];
    if (tt === SU) {
      let der = 0;
      while (g[(ty - der) * SY + z * SZ + x] === SU) der++;
      if (der >= 3 && g[(ty - der) * SY + z * SZ + x] === KUM) deniz.push([x, z, ty - der + 1, der]);
    } else if (tt === TOPRAK) cimen.push([x, z, ty]);
    else if (tt === KUM && ty > DENIZ) kumsal.push([x, z, ty]);
  }
  const sec = (dizi, adet, aralik, dolu) => {
    const out = [];
    for (let n = 0; n < 700 * ALAN && out.length < adet && dizi.length; n++) {
      const s = dizi[(r() * dizi.length) | 0];
      if (out.every(o => Math.abs(o[0] - s[0]) + Math.abs(o[1] - s[1]) >= aralik) && (!dolu || dolu.every(o => Math.abs(o[0] - s[0]) + Math.abs(o[1] - s[1]) >= 4))) out.push(s);
    }
    return out;
  };
  const agacYeri = sec(cimen, alanla(bol ? 11 : 8), bol ? 8 : 9), palmiyeYeri = sec(kumsal, alanla(bol ? 5 : 4), 10);
  for (const [x, z, ty] of agacYeri) agacDik(x, ty + 1, z, AGAC_ASAMA, 6, 1 + ((r() * 0x7ffffffe) | 0));
  for (const [x, z, ty] of palmiyeYeri) agacDik(x, ty + 1, z, AGAC_ASAMA, 6, 1 + ((r() * 0x7ffffffe) | 0));
  for (const [x, z, ty] of sec(cimen, alanla(bol ? 38 : 26), bol ? 3 : 4, agacYeri)) {
    let i = (ty + 1) * SY + z * SZ + x;
    if (g[i] !== HAVA) continue;
    const boy = 1 + (r() * 3 | 0);
    for (let k = 0; k < boy && g[i] === HAVA && g[i + SY] === HAVA; k++, i += SY) {
      g[i] = BITKI; d[i] = 0;
      if (k > 0 && r() < .45) { const yan = i + YAN[(r() * 4) | 0]; if (g[yan] === HAVA) { g[yan] = BITKI; d[yan] = 2; } }
    }
    if (g[i] === HAVA) { if (r() < .75) cicekKoy(i, (r() * 5) | 0); else { g[i] = FILIZ; d[i] = 2 + (r() * 4 | 0); } }
  }
  for (const [x, z, y0, der] of sec(deniz, alanla(14), 3)) {
    const boy = Math.min(der - 2, 1 + (r() * 3 | 0));
    for (let k = 0; k < boy; k++) { const i = (y0 + k) * SY + z * SZ + x; g[i] = YOSUN; d[i] = 0; }
  }
  if (!canliKoy) return;
  for (let n = 0; n < alanla(6) && deniz.length; n++) { const s = deniz[(r() * deniz.length) | 0]; baliklar.push(balikYap(s[0], s[2] + 1 + ((r() * (s[3] - 2)) | 0), s[1], n)); }
  const sahil = kumsal.length ? kumsal : cimen;
  for (let n = 0; n < alanla(3) && sahil.length; n++) { const s = sahil[(r() * sahil.length) | 0]; yengecler.push(yengecYap(s[0], s[2] + 1, s[1])); }
  for (let n = 0; n < alanla(2) && agaclar.length; n++) { const a = agaclar[(r() * agaclar.length) | 0]; kuslar.push(kusYap(a.x + .5, Math.min(NY - 8, a.y + a.boy + 5), a.z + .5, n + ((r() * 2) | 0))); }
}

