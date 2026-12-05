/* ---------- 1.5: Fırtına, şimşek, yıldırım, paratoner ----------
   Fırtına bulutu (bulut.firtina): kara, geniş bir bulut; yağmurdan iki kat sık, rüzgârla eğik yağan bir sağanak bırakır.
   Yağarken birkaç saniyede bir şimşek çakar: gök bir an aydınlanır, ardından gök gürler (uzaktaysa biraz gecikerek).
   Yıldırım bulutun altındaki en yüksek yere düşer. Düştüğü yer ot, yaprak, ağaç, tahta, saman ya da ekinse tutuşur; kiremit, sıva
   ya da taş bir çatıya düşerse hemen altında yanacak bir şey arar. Kuma düşen yıldırım kumu cama çevirir (yıldırım camı), suya düşen
   köpürtür. Yakındaki canlılar ürker. Paratoner: yatayda dokuz küp içine düşecek yıldırımı kendine çeker, yangın çıkmaz.
   Doğal fırtına: ilkbahar, yaz ve güzde biriken nemle kurulan yağmur bulutlarının bir kısmı fırtınadır (yazın daha sık).
   Yağmur aracını uzun basılı tutunca bulut fırtınaya döner; Yıldırım aracı tıklanan yere yıldırım düşürür.
   Bu bölüm benzetimdir (Node'daki köy benzetimleri de yükler); çizimi 04b (gök), 04c (ışık), 04d (bulut, yıldırım) yapar. */
let firtinaK = 0, simsekP = 0, simsekCakma = 0;      // gökteki karartı (0–1), şimşeğin parıltısı (0–1), ikinci çakmaya kalan tık
const simsekler = [];      // çizilen yıldırımlar: { yol: [[x, y, z]…], dal: [[p, q]…], x, y, z (düştüğü yer), omur, en }
const PARATONER_R = 9, FIRTINA_NEM = 300;
const yanarMi = (t, v) => (t >= TOHUM && t <= YOSUN) || t === EKIN || t === YAPRAK || t === SAMAN || t === TAHTA || (t === ODUN && v !== 4);

function firtinaYap(c) {
  if (!c || c.kar || c.sus) return;
  if (!c.firtina) { c.firtina = 1; c.simsek = 60 + ((rnd() * 80) | 0); }
  c.r = Math.max(c.r, 4.8 + rnd() * 1.1);
}

// Bulutun altındaki en yüksek yer: sütunların en üst dolu küpü; neredeyse eşit olanlar arasında rastgele
// Sütunda yıldırımın düşeceği küp: en üstteki dolu ya da sıvı küp; havada düşen yağmur damlası (ince su) ve buhar sayılmaz
function yildirimUst(x, z) {
  for (let y = tavan[z * NX + x] - 1; y >= 1; y--) { const i = y * SY + z * SZ + x, t = g[i]; if (t !== HAVA && t !== BUHAR && !(t === SU && (d[i] & 4))) return y; }
  return 0;
}
function yildirimHedef(c) {
  let iyi = null, iyiS = -1;
  const R = c.r + 1.5;
  for (let z = Math.max(1, Math.floor(c.z - R)); z <= Math.min(NZ - 2, Math.ceil(c.z + R)); z++) for (let x = Math.max(1, Math.floor(c.x - R)); x <= Math.min(NX - 2, Math.ceil(c.x + R)); x++) {
    if ((x + .5 - c.x) ** 2 + (z + .5 - c.z) ** 2 > R * R || !tavan[z * NX + x]) continue;
    const y = yildirimUst(x, z);
    if (!y || g[y * SY + z * SZ + x] === DUVAR) continue;
    const s = y + rnd() * 1.3;
    if (s > iyiS) { iyiS = s; iyi = [x, y, z]; }
  }
  return iyi;
}
// Yatayda PARATONER_R içindeki en yakın paratoner (yoksa null)
function paratonerBul(x, z) {
  let iyi = null, iyiU = PARATONER_R * PARATONER_R;
  for (const o of nesneler) {
    if (!ESYA_T[o.k].paratoner) continue;
    const u = (o.x - x) ** 2 + (o.z - z) ** 2;
    if (u <= iyiU) { iyiU = u; iyi = o; }
  }
  return iyi;
}
// Yukarıdan aşağı kırık bir çizgi: ortası iki yana savrulur, uçları yerinde
function simsekYol(x0, y0, z0, x1, y1, z1) {
  const n = Math.max(5, Math.round((y0 - y1) / 1.3)), yol = [[x0, y0, z0]];
  for (let k = 1; k < n; k++) {
    const t = k / n, s = Math.sin(t * Math.PI) * .95;
    yol.push([x0 + (x1 - x0) * t + (rnd() - .5) * 1.7 * s, y0 + (y1 - y0) * t + (rnd() - .5) * .45, z0 + (z1 - z0) * t + (rnd() - .5) * 1.7 * s]);
  }
  yol.push([x1, y1, z1]);
  return yol;
}
// Gök gürültüsünün gecikmesi (ms): dinleyene uzaklıkla
function gokGecikme(x, y, z) {
  const k = typeof kontrol !== 'undefined' && kontrol ? [kontrol.px, kontrol.py + 1, kontrol.pz] : typeof kam !== 'undefined' && kam.persp && kam.goz ? kam.goz : [CX, 22, CZ];
  return Math.min(1100, Math.hypot(x - k[0], y - k[1], z - k[2]) * 16);
}
// Yıldırım: c bulutundan, (hx, hz) verildiyse o sütuna, yoksa bulutun altındaki en yüksek yere düşer.
// Düştüğü küpü ve paratonere düşüp düşmediğini döndürür ({ x, y, z, paratoner }), düşecek yer yoksa null.
function yildirimDus(c, hx, hz) {
  let h;
  if (hx === undefined) h = yildirimHedef(c);
  else { const y = yildirimUst(hx, hz); h = y ? [hx, y, hz] : null; }
  if (!h) return null;
  const p = paratonerBul(h[0], h[2]);
  let ux = h[0] + .5, uy = h[1] + 1, uz = h[2] + .5;
  if (p) { ux = p.x + .5; uy = p.y + ESYA_T[p.k].paratoner; uz = p.z + .5; }
  const by = Math.min(NY - 3, Math.max(uy + 6, c ? c.y - .7 : uy + 14));
  const bx = (hx === undefined && c ? c.x + (rnd() - .5) * c.r * .6 : ux + (rnd() - .5) * 2), bz = (hx === undefined && c ? c.z + (rnd() - .5) * c.r * .6 : uz + (rnd() - .5) * 2);
  const yol = simsekYol(bx, by, bz, ux, uy, uz), dal = [];
  if (yol.length > 4) {
    // Bir dal: üst yarıdan yana ve aşağı üç kısa parça
    let q = yol[1 + ((rnd() * (yol.length / 2 - 1)) | 0)];
    const a = rnd() * 6.283;
    for (let m = 0; m < 3; m++) { const s = [q[0] + Math.cos(a) * .9 + (rnd() - .5) * .5, q[1] - .8 - rnd() * .6, q[2] + Math.sin(a) * .9 + (rnd() - .5) * .5]; dal.push([q, s]); q = s; }
  }
  simsekler.push({ yol, dal, x: ux, y: uy, z: uz, omur: 24, en: 24 });
  if (simsekler.length > 4) simsekler.shift();
  simsekP = 1; simsekCakma = 6;
  sesCal('gok', 1, gokGecikme(ux, uy, uz));
  olay(K_FIRTINA);
  if (p) {
    // Paratoner yakaladı: ucunda kıvılcımlar, yangın yok
    for (let k = 0; k < 12; k++) tozEkle(T_PARILTI, ux, uy, uz, (rnd() - .5) * .12, rnd() * .1, (rnd() - .5) * .12, 22 + rnd() * 20, .1);
    olay(K_PARATONER);
    return { x: p.x, y: p.y, z: p.z, paratoner: p };
  }
  yildirimEtki(h[0], h[1], h[2]);
  olay(K_YILDIRIM);
  return { x: h[0], y: h[1], z: h[2], paratoner: null };
}
// Yıldırımın düştüğü küpe etkisi
function yildirimEtki(x, y, z) {
  const i = y * SY + z * SZ + x, t = g[i];
  for (let k = 0; k < 10; k++) tozEkle(T_PARILTI, x + .5, y + 1, z + .5, (rnd() - .5) * .16, .02 + rnd() * .12, (rnd() - .5) * .16, 16 + rnd() * 16, .09);
  for (let k = 0; k < 4; k++) tozEkle(T_DUMAN, x + .5 + (rnd() - .5) * .6, y + 1.1, z + .5 + (rnd() - .5) * .6, 0, .02, 0, 90 + rnd() * 50, .5);
  if (t === KUM) {
    // Yıldırım camı: kum ve altındaki bir iki küp cama döner
    for (let k = 0; k < 3; k++) { const j = i - k * SY; if (g[j] !== KUM) break; g[j] = CAM; d[j] = 0; }
    olay(K_FULGURIT);
  } else if (t === SU) {
    for (let k = 0; k < 14; k++) tozEkle(T_SICRAMA, x + .5, y + .9, z + .5, (rnd() - .5) * .14, .06 + rnd() * .1, (rnd() - .5) * .14, 20 + rnd() * 14, .1);
    for (let k = 0; k < 4; k++) tozEkle(T_BUHAR, x + .5, y + 1, z + .5, 0, .03, 0, 100, .8);
  } else if (yanarMi(t, d[i])) {
    tutustur(i);
    for (let k = 0; k < 6; k++) { const j = i + K14[(rs() % 14)]; if (yanarMi(g[j], d[j])) tutustur(j); }
  } else if (t === TOPRAK && d[i] === 1) {
    d[i] = 2;
    if (g[i + SY] === HAVA) { g[i + SY] = ATES; d[i + SY] = 14 + (rs() & 15); }
  } else {
    // Kiremit, sıva, taş, eşya: hemen altında (üç küp içinde) yanacak bir şey varsa o tutuşur
    let j = -1;
    for (let dy = 0; dy >= -3 && j < 0; dy--) for (let dz = -1; dz <= 1 && j < 0; dz++) for (let dx = -1; dx <= 1 && j < 0; dx++) {
      const q = i + dy * SY + dz * SZ + dx;
      if (q > SY && q < N - SY && yanarMi(g[q], d[q])) j = q;
    }
    if (j >= 0) tutustur(j);
  }
  // Yakındaki canlılar ürker, kaçar
  for (const c of yuruyenler) {
    if (c.kontrollu || c.ben || c.binek || (c.fx - x - .5) ** 2 + (c.fz - z - .5) ** 2 > 20 || Math.abs(c.fy - y) > 6) continue;
    if (c.tur === Y_KOYLU) { c.selam = 0; c.poz = null; c.bekle = 0; yurGit(c, rastgeleYer(c, 7), false); }
    else { c.urk = 200; c.poz = null; yurGit(c, rastgeleYer(c, 7), false); }
  }
  kirli = true; uyandir();
}
// Her tık: fırtınalı bulut yağarken yıldırım düşürür; gökteki karartı ve şimşek parıltısı söner
function firtinaAdim() {
  let hedef = 0;
  for (const c of bulutlar) {
    if (!c.firtina || c.kar) continue;
    hedef = Math.max(hedef, c.b);
    if (c.yag > 0 && c.nem >= 1 && c.b > .75 && --c.simsek <= 0) { c.simsek = 200 + ((rnd() * 440) | 0); yildirimDus(c); }
  }
  firtinaK += (hedef - firtinaK) * .012;
  if (firtinaK < .002) firtinaK = 0;
  if (simsekCakma > 0 && --simsekCakma === 0) simsekP = Math.max(simsekP, .65);
  simsekP = simsekP > .01 ? simsekP * .8 : 0;
  for (let k = simsekler.length - 1; k >= 0; k--) if (--simsekler[k].omur <= 0) simsekler.splice(k, 1);
}
// Yıldırım aracı: tıklanan sütuna. Yakında fırtına bulutu yoksa tepesinde bir tane belirir (yağmuru da gelir).
function yildirimAt(x, z) {
  let c = null, iyiU = 81;
  for (const o of bulutlar) { if (o.sus || o.kar) continue; const u = (o.x - x - .5) ** 2 + (o.z - z - .5) ** 2; if (u < iyiU) { iyiU = u; c = o; } }
  if (!c) {
    if (bulutlar.length >= 7) { const k = bulutlar.findIndex(o => o.sus); if (k >= 0) bulutlar.splice(k, 1); else return null; }
    c = bulutYap(x + .5, z + .5, 0, false); c.b = .9; bulutlar.push(c);
  }
  c.nem = Math.max(c.nem, 70);
  firtinaYap(c);
  return yildirimDus(c, x, z);
}
