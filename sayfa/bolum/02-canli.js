/* ---------- Canlılar, ağaçlar, hava ve zaman ---------- */
const yuzulur = t => t === SU || t === YOSUN;
const kati = t => DOLU[t] === 1;
let ctik = 0;
const imlec = { x: 0, y: 0, z: 0, var: false, sakin: false };      // imlecin dünyadaki yeri: canlılar yaklaşınca tepki verir. sakin: El ya da Yönet seçiliyken ürkmezler (yoksa tutulamazlardı)
let cicekL = [];                                     // çiçeklerin yeri (çizim hazırlanırken toplanır): kelebekler buraya konar

// Zaman: gün 0–1 arası (0 = gece yarısı). Güneş 05.30'da doğar, 20.30'da batar; bir gün on dakika sürer.
const GUN_SN = 600, SAFAK = 5.5 / 24;
let gun = .375, zamanAkar = true, gece = 0, havaAcik = true;
function gunesYuksekligi(v) {
  const s = v * 24;
  return s >= 5.5 && s <= 20.5 ? Math.sin(Math.PI * (s - 5.5) / 15) : -Math.sin(Math.PI * ((s + 3.5) % 24) / 9);
}

function hash3(x, y, z, s) {
  let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ Math.imul(s, 2654435761);
  h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; h = Math.imul(h, 3266489917); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/* Balık */
function balikYap(x, y, z, renk, boy) {
  return { x: x + .5, y: y + .5, z: z + .5, vx: 0, vy: 0, vz: 0, hx: (rnd() - .5) * .14, hy: 0, hz: (rnd() - .5) * .14, ux: 1, uz: 0, r: renk & 3, k: 0, ac: 2400 + (rnd() * 4800 | 0), tok: 0, bekle: 0, faz: rnd() * 6.283, boy: boy || 1, urk: 0 };
}
function balikAdim(b) {
  const cx = b.x | 0, cy = b.y | 0, cz = b.z | 0, i = cy * SY + cz * SZ + cx, t = g[i];
  if (t === BUZ) { b.y -= 1; return true; }      // 1.1: üstü donan balık aşağı iner
  if (t === LAV || t === ATES || t === KOR) return false;
  if (b.kontrollu) return true;
  if (b.boy < 1) b.boy = Math.min(1, b.boy + 6e-5);
  if (yuzulur(t)) {
    b.k = 0;
    if (b.urk > 0) b.urk--;
    if (imlec.var && !imlec.sakin) {
      // İmleç yaklaşınca kaçar
      const ex = b.x - imlec.x, ey = b.y - imlec.y, ez = b.z - imlec.z, e2 = ex * ex + ey * ey + ez * ez;
      if (e2 < 34 && e2 > .01) { const e = Math.sqrt(e2); b.hx = ex / e * .15; b.hz = ez / e * .15; b.hy = ey / e * .04; b.bekle = 0; b.urk = 45; olay(K_URKEK); }
    }
    if (b.bekle > 0) b.bekle--;
    else if (b.urk === 0 && rnd() < .02) {
      let a = rnd() * 6.283;
      const hiz = .03 + rnd() * .06;
      if (rnd() < .5) {
        // Kendi renginden bir balığa doğru yüzer: küçük sürüler oluşur.
        const o = baliklar[(rnd() * baliklar.length) | 0];
        if (o !== b && o.r === b.r && (o.x - b.x) ** 2 + (o.z - b.z) ** 2 < 200) a = Math.atan2(o.z - b.z, o.x - b.x) + (rnd() - .5);
      }
      b.hx = Math.cos(a) * hiz; b.hz = Math.sin(a) * hiz; b.hy = (rnd() - .5) * hiz * .8;
      if (rnd() < .15) { b.hx = b.hy = b.hz = 0; b.bekle = 40 + (rnd() * 90 | 0); }
    }
    const cev = b.urk > 0 ? .2 : .06;
    b.vx += (b.hx - b.vx) * cev; b.vy += (b.hy - b.vy) * cev; b.vz += (b.hz - b.vz) * cev;
    let nx = b.x + b.vx, ny = b.y + b.vy, nz = b.z + b.vz;
    if (!yuzulur(g[(ny | 0) * SY + (nz | 0) * SZ + (nx | 0)])) {
      if (!yuzulur(g[cy * SY + cz * SZ + (nx | 0)])) { nx = b.x; b.hx = -b.hx; b.vx = 0; }
      if (!yuzulur(g[cy * SY + (nz | 0) * SZ + (nx | 0)])) { nz = b.z; b.hz = -b.hz; b.vz = 0; }
      if (!yuzulur(g[(ny | 0) * SY + (nz | 0) * SZ + (nx | 0)])) { ny = b.y; b.hy = -b.hy; b.vy = 0; }
      if (!yuzulur(g[(ny | 0) * SY + (nz | 0) * SZ + (nx | 0)])) { nx = b.x; ny = b.y; nz = b.z; }
    } else if (!yuzulur(g[(ny | 0) * SY + (nz | 0) * SZ + (nx | 0) + SY]) && b.hy >= 0) b.hy = -Math.abs(b.hy) - .01;
    b.x = nx; b.y = ny; b.z = nz;
    const h2 = b.vx * b.vx + b.vz * b.vz;
    if (h2 > 4e-5) { const h = Math.sqrt(h2); b.ux += (b.vx / h - b.ux) * .12; b.uz += (b.vz / h - b.uz) * .12; }
    b.faz += .12 + Math.sqrt(h2) * 4;
    if (rnd() < .0025) tozEkle(T_KABARCIK, b.x, b.y + .2, b.z, 0, .012, 0, 90, .16);
    // Yosunun ucunu yer (kökü bırakır); üç öğünden sonra, su yetiyorsa yavrular.
    if (b.ac > 0) b.ac--;
    else if (rnd() < .02) {
      for (let q = 0; q < 6; q++) {
        const n = i + K6[q];
        if (g[n] === YOSUN && g[n - SY] === YOSUN) {
          g[n] = SU; d[n] = 0; kirli = true; b.ac = 7200 + (rnd() * 7200 | 0);
          if (++b.tok >= 3) {
            b.tok = 0;
            if (baliklar.length < Math.min(EN_BALIK, saySu / 240)) { baliklar.push(balikYap(cx, cy, cz, b.r, .45)); olay(K_YAVRU); }
          }
          break;
        }
      }
    }
    return true;
  }
  // Su dışında: yakındaki suya atlar, yoksa düşer ya da çırpınır.
  b.k++;
  for (let q = 1; q < 14; q++) {
    const n = i + K14[q];
    if (g[n] === SU) { b.x = n % NX + .5; b.z = ((n / NX) | 0) % NZ + .5; b.y = ((n / SY) | 0) + .5; return true; }
  }
  if (!kati(t)) {
    if (!kati(g[i - SY])) b.y -= .25;
    else if (rnd() < .04) { const q = (rnd() * 4) | 0; if (g[i + YAN[q]] === HAVA) { b.x += YON_X[q]; b.z += YON_Z[q]; } }
  }
  b.faz += .5;
  return b.k <= 480;
}

/* Yengeç */
function yengecYap(x, y, z) {
  return { x, y, z, fx: x, fy: y, fz: z, yon: (rnd() * 4) | 0, bekle: 0, mola: 0, urk: 0, faz: rnd() * 6, fyon: 0 };
}
function yengecAdim(c) {
  const i = c.y * SY + c.z * SZ + c.x, t = g[i];
  if (t === LAV || t === ATES || t === KOR) return false;
  if (c.kontrollu) return true;
  if (c.urk > 0) c.urk--;
  if (kati(t)) { if ((ctik & 15) === 0 && c.y < NY - 3 && g[i + SY] !== DUVAR) c.y++; return true; }
  if (!kati(g[i - SY])) { if ((ctik & (t === SU ? 15 : 7)) === 0) c.y--; return true; }
  if (imlec.var && c.urk < 30) {
    const e2 = (c.x + .5 - imlec.x) ** 2 + (c.y + .5 - imlec.y) ** 2 + (c.z + .5 - imlec.z) ** 2;
    if (e2 < 20) { c.urk = 80; olay(K_KISKAC); }
  }
  if (c.bekle > 0) { c.bekle--; return true; }
  c.bekle = 22 + (rnd() * 18 | 0);
  if (c.urk > 20) return true;                    // kıskaçlarını kaldırmış, bekliyor
  if (c.mola > 0) { c.mola--; return true; }
  if (rnd() < .1) { c.mola = 1 + (rnd() * 5 | 0); if (rnd() < .6) c.yon = (rnd() * 4) | 0; return true; }
  const j = i + YAN[c.yon], tj = g[j];
  if (tj === DUVAR || tj === LAV || tj === ATES || tj === KOR || g[j - SY] === LAV) { c.yon = (rnd() * 4) | 0; return true; }
  if (!kati(tj)) { c.x += YON_X[c.yon]; c.z += YON_Z[c.yon]; }
  else if (!kati(g[j + SY]) && !kati(g[i + SY])) { c.x += YON_X[c.yon]; c.z += YON_Z[c.yon]; c.y++; }
  else c.yon = (rnd() * 4) | 0;
  return true;
}

/* Kelebek */
function kelebekYap(x, y, z, renk) {
  return { x, y, z, vx: 0, vy: 0, vz: 0, hx: x, hy: y, hz: z, r: renk & 3, faz: rnd() * 6.283, kon: 0, yon: rnd() * 6.283, sure: 0, cicek: false };
}
function kelebekHedef(k, kac) {
  k.sure = 420 + (rnd() * 300 | 0);
  if (!kac && gece > .5) {
    // Gece en yakın yüzeye konup uyur.
    const x = sinirla(k.x | 0, 1, NX - 2), z = sinirla(k.z | 0, 1, NZ - 2), ty = ustKati(x, z);
    k.hx = x + .5; k.hz = z + .5; k.hy = ty + 1.15; k.cicek = true;
    return;
  }
  if (!kac && cicekL.length && rnd() < .7) {
    let iyi = -1, iyiU = 1e9;
    for (let n = 0; n < 3; n++) {
      const c = cicekL[(rnd() * cicekL.length) | 0], u = (c % NX - k.x) ** 2 + (((c / NX) | 0) % NZ - k.z) ** 2 + rnd() * 60;
      if (u < iyiU) { iyiU = u; iyi = c; }
    }
    k.hx = iyi % NX + .5; k.hz = ((iyi / NX) | 0) % NZ + .5; k.hy = ((iyi / SY) | 0) + 1.2; k.cicek = true;
    return;
  }
  for (let n = 0; n < 8; n++) {
    const a = rnd() * 6.283, u = 3 + rnd() * 11;
    const x = Math.round(k.x + Math.cos(a) * u), z = Math.round(k.z + Math.sin(a) * u);
    if (x < 2 || x > NX - 3 || z < 2 || z > NZ - 3 || (x + .5 - CX) ** 2 + (z + .5 - CZ) ** 2 > (RAD - 4) ** 2) continue;
    const ty = ustKati(x, z);
    k.hx = x + .5; k.hz = z + .5; k.hy = Math.min(tavan[z * NX + x] - 2, ty + 2.5 + rnd() * 4); k.cicek = false;
    return;
  }
  k.hx = CX; k.hz = CZ; k.hy = Math.min(NY - 8, k.y + 2); k.cicek = false;
}
function kelebekAdim(k) {
  const cx = sinirla(k.x | 0, 1, NX - 2), cy = sinirla(k.y | 0, 1, NY - 2), cz = sinirla(k.z | 0, 1, NZ - 2), i = cy * SY + cz * SZ + cx, t = g[i];
  if (t === LAV || t === ATES || t === KOR) return false;
  if (k.kontrollu) return true;
  if (!ic[i]) { k.x += (CX - k.x) * .08; k.z += (CZ - k.z) * .08; k.y = Math.min(k.y, NY - 6) - .05; k.kon = 0; return true; }
  if (t === SU || DOLU[t]) { k.y += .14; k.kon = 0; k.sure = 0; return true; }
  const yakin = imlec.var && !imlec.sakin && (k.x - imlec.x) ** 2 + (k.y - imlec.y) ** 2 + (k.z - imlec.z) ** 2 < 12;
  if (k.kon > 0) {
    k.faz += .05;
    const alt = g[i - SY];
    if (yakin || alt === HAVA || alt === SU || alt === ATES) { k.kon = 0; kelebekHedef(k, true); return true; }
    if (gece < .5 || k.kon > 40) k.kon--;
    return true;
  }
  const dx = k.hx - k.x, dy = k.hy - k.y, dz = k.hz - k.z, u = Math.hypot(dx, dy, dz);
  if (yakin && k.sure < 400) kelebekHedef(k, true);
  else if (--k.sure <= 0 || u < .35) {
    if (u < .35 && k.cicek) { k.kon = 150 + (rnd() * 260 | 0); k.vx = k.vy = k.vz = 0; k.x = k.hx; k.y = k.hy; k.z = k.hz; return true; }
    kelebekHedef(k, false);
  }
  const hiz = .05 / Math.max(u, .5);
  k.vx += (dx * hiz - k.vx) * .07; k.vy += (dy * hiz - k.vy) * .07; k.vz += (dz * hiz - k.vz) * .07;
  k.faz += .55;
  const sal = u > 2 ? 1 : u / 2;
  const nx = k.x + k.vx + Math.cos(k.faz * .23) * .028 * sal, ny = k.y + k.vy + Math.sin(k.faz * .31) * .04 * sal, nz = k.z + k.vz + Math.sin(k.faz * .19) * .028 * sal;
  const tn = g[sinirla(ny | 0, 1, NY - 2) * SY + sinirla(nz | 0, 1, NZ - 2) * SZ + sinirla(nx | 0, 1, NX - 2)];
  if (DOLU[tn] || tn === SU) { k.y += .1; k.vx *= .5; k.vz *= .5; if (rnd() < .05) k.sure = 0; }
  else { k.x = nx; k.y = ny; k.z = nz; }
  if (k.vx * k.vx + k.vz * k.vz > 1e-5) { const a = Math.atan2(k.vz, k.vx); let f = a - k.yon; f -= Math.round(f / 6.2832) * 6.2832; k.yon += f * .12; }
  return true;
}

/* Ateş böceği: gece otların arasında belirir, sabaha karşı söner. Kaydedilmez. */
function bocekAdim() {
  const hedefSayi = gece > .6 ? Math.min(26, 3 + (sayBitki / 14 | 0) + agaclar.length * 2) : 0;
  if (bocekler.length < hedefSayi && rnd() < .06) {
    const a = rnd() * 6.283, u = Math.sqrt(rnd()) * (RAD - 4), x = Math.round(CX + Math.cos(a) * u), z = Math.round(CZ + Math.sin(a) * u), ty = ustKati(x, z);
    if (ty) {
      const tt = g[ty * SY + z * SZ + x];
      if ((tt === TOPRAK && d[ty * SY + z * SZ + x] === 1) || tt === YAPRAK || OT[tt]) {
        bocekler.push({ ax: x + .5, ay: Math.min(tavan[z * NX + x] - 3, ty + 1.6 + rnd() * 3), az: z + .5, x: x + .5, y: ty + 2, z: z + .5, faz: rnd() * 100, hiz: .012 + rnd() * .012, sol: 0, p: rnd() * 6.283 });
        olay(K_BOCEK);
      }
    }
  }
  for (let k = bocekler.length - 1; k >= 0; k--) {
    const b = bocekler[k];
    b.faz += b.hiz;
    b.x = b.ax + Math.sin(b.faz * .7 + b.p) * 2.4; b.y = b.ay + Math.sin(b.faz * .9 + b.p * 2) * 1.1; b.z = b.az + Math.cos(b.faz * .6 + b.p * 3) * 2.4;
    if (k < hedefSayi) b.sol = Math.min(1, b.sol + .01);
    else { b.sol -= .008; if (b.sol <= 0) bocekler.splice(k, 1); }
  }
}

/* Ağaç: fidan aşama aşama büyür. Türü zemine göre belirlenir: kumda palmiye, toprakta meşe, kiraz ya da çam. */
const AGAC_ASAMA = 5, T_MESE = 0, T_CAM = 1, T_PALMIYE = 2, T_KIRAZ = 3;
const AGAC_ADI = ['Meşe', 'Çam', 'Palmiye', 'Kiraz'];
function agacPlan(a, asama) {
  const f = asama / AGAC_ASAMA, od = [], yp = [], T = a.tohum, tur = a.tur;
  const h = asama === 0 ? 1 : Math.max(2, Math.round(a.boy * (.3 + .7 * f)));
  const golge = (x, y, z) => (hash3(x + 11, y, z + 5, T) * 4) | 0;
  if (tur === T_PALMIYE) {
    const ed = (hash3(1, 0, 0, T) * 4) | 0, ex = YON_X[ed], ez = YON_Z[ed], kirik = Math.round(h * .55);
    let px = 0, pz = 0;
    for (let k = 0; k < h; k++) {
      if (k === kirik && h >= 4) { od.push([px + ex, k - 1, pz + ez]); px += ex; pz += ez; }
      od.push([px, k, pz]);
    }
    const n = asama >= 3 ? 6 : 4, L = 1 + Math.round(3 * f), egik = [1, 1, 0, -1];
    yp.push([px, h, pz, 1]);
    for (let k = 0; k < n; k++) {
      const ac = k / n * 6.2832 + hash3(2, k, 0, T) * .5, c = Math.cos(ac), s = Math.sin(ac);
      for (let j = 1; j <= L; j++) yp.push([px + Math.round(c * j), h - 1 + egik[j - 1], pz + Math.round(s * j), (j + k) & 3]);
    }
    return { od, yp, h };
  }
  for (let k = 0; k < h; k++) od.push([0, k, 0]);
  if (tur === T_CAM) {
    const y0 = Math.max(1, Math.round(h * .28)), ust = h + 1;
    for (let yy = y0; yy <= ust; yy++) {
      const u = (yy - y0) / Math.max(1, ust - y0);
      let r = (1 - u) * (.5 + 2.9 * f) + .35;
      if ((yy - y0) & 1) r *= .68;
      const m = Math.ceil(r);
      for (let dz = -m; dz <= m; dz++) for (let dx = -m; dx <= m; dx++) {
        if (dx * dx + dz * dz > r * r || (!dx && !dz && yy < h)) continue;
        yp.push([dx, yy, dz, golge(dx, yy, dz)]);
      }
    }
    return { od, yp, h };
  }
  // Meşe ve kiraz: yuvarlak, hafif düzensiz taç
  const kiraz = tur === T_KIRAZ;
  const top = (ox, oy, oz, rx, ry) => {
    const mx = Math.ceil(rx) + 1, my = Math.ceil(ry) + 1;
    for (let dy = -my; dy <= my; dy++) for (let dz = -mx; dz <= mx; dz++) for (let dx = -mx; dx <= mx; dx++) {
      const yy = Math.round(oy) + dy, ddy = yy - oy;
      if (ddy < -ry * .6) continue;
      const q = (dx * dx + dz * dz) / (rx * rx) + ddy * ddy / (ry * ry) + (hash3(dx + ox, yy, dz + oz, T) - .5) * .5;
      if (q > 1 || (!(dx + ox) && !(dz + oz) && yy < h)) continue;
      yp.push([dx + ox, yy, dz + oz, golge(dx + ox, yy, dz + oz)]);
    }
  };
  const rx = .9 + (kiraz ? 2.3 : 2.8) * f, ry = .8 + (kiraz ? 1.8 : 2.1) * f;
  top(0, h - 1 + ry * .6, 0, rx, ry);
  if (asama >= 3) {
    const sx = Math.round((hash3(7, 7, 7, T) - .5) * 4.4), sz = Math.round((hash3(8, 8, 8, T) - .5) * 4.4);
    top(sx, h - 1 + ry * .6 + 1, sz, rx * .62, ry * .62);
    const ed = (hash3(3, 0, 0, T) * 4) | 0, hb = h - 2;
    if (hb >= 2) { od.push([YON_X[ed], hb, YON_Z[ed]]); od.push([YON_X[ed], hb + 1, YON_Z[ed]]); od.push([-YON_X[ed], hb - 1 + 1, -YON_Z[ed]]); }
  }
  // aynı hücreye iki kez yazma
  const gor = new Set(), tek = [];
  for (const p of yp) { const kk = p[0] + 16 + (p[1] + 8) * 64 + (p[2] + 16) * 4096; if (!gor.has(kk)) { gor.add(kk); tek.push(p); } }
  return { od, yp: tek, h };
}
function agacHucre(a, p) {
  const x = a.x + p[0], y = a.y + p[1], z = a.z + p[2];
  if (x < 1 || x > NX - 2 || y < 1 || y > NY - 2 || z < 1 || z > NZ - 2) return -1;
  const i = y * SY + z * SZ + x;
  return ic[i] ? i : -1;
}
// Bu küp bir ağacın (gövdesinin ya da yaprağının) parçası mı? O ağaç, yoksa null.
function agacBul(i) {
  const t = g[i];
  if (t !== ODUN && t !== YAPRAK) return null;
  const x = i % NX, z = ((i / NX) | 0) % NZ, y = (i / SY) | 0;
  for (const a of agaclar) {
    if (Math.abs(a.x - x) > 7 || Math.abs(a.z - z) > 7 || y < a.y || y > a.y + a.boy + 7) continue;
    const pl = agacPlan(a, a.asama);
    for (const p of t === ODUN ? pl.od : pl.yp) if (agacHucre(a, p) === i) return a;
  }
  return null;
}
// Fidanı (yetişmemiş ağacı) bütünüyle söker: gövdesi de yaprakları da gider
function fidanSok(a) {
  const pl = agacPlan(a, a.asama);
  for (const p of pl.od) { const j = agacHucre(a, p); if (j >= 0 && g[j] === ODUN) { g[j] = HAVA; d[j] = 0; } }
  for (const p of pl.yp) { const j = agacHucre(a, p); if (j >= 0 && g[j] === YAPRAK) { g[j] = HAVA; d[j] = 0; } }
  const n = agaclar.indexOf(a);
  if (n >= 0) agaclar.splice(n, 1);
  kirli = true; uyandir();
}
function agacKur(a, eski) {
  if (eski >= 0) for (const p of agacPlan(a, eski).yp) { const i = agacHucre(a, p); if (i >= 0 && g[i] === YAPRAK) { g[i] = HAVA; d[i] = 0; } }
  const pl = agacPlan(a, a.asama);
  for (const p of pl.od) { const i = agacHucre(a, p); if (i < 0) continue; const t = g[i]; if (t === HAVA || t === YAPRAK || OT[t] || t === BUHAR) { g[i] = ODUN; d[i] = a.tur === T_PALMIYE ? 2 : a.tur === T_CAM ? 1 : a.tur === T_KIRAZ ? 3 : 0; } }
  for (const p of pl.yp) { const i = agacHucre(a, p); if (i < 0) continue; const t = g[i]; if (t === HAVA || OT[t]) { g[i] = YAPRAK; d[i] = a.tur | (p[3] << 2); } }
  kirli = true; uyandir();
}
function agacYap(x, y, z, tur, tohum, asama) {
  const boylar = [[6, 3], [8, 4], [6, 4], [5, 2]][tur];
  const a = { x, y, z, tur, tohum, boy: 0, asama: asama || 0, yas: 0, sure: 0 };
  a.boy = Math.max(3, Math.min(boylar[0] + Math.round(hash3(4, 4, 4, tohum) * boylar[1]), tavan[z * NX + x] - y - 5));
  a.sure = 60 * (16 + hash3(5, 5, 5, tohum) * 10) | 0;
  return a;
}
// Fidan dik. Olmazsa nedenini döndürür: 'zemin', 'yer', 'yakin', 'dolu'.
function agacDik(x, y, z, asama, aralik, tohumI, turI) {
  if (agaclar.length >= EN_AGAC) return 'dolu';
  if (x < 2 || x > NX - 3 || z < 2 || z > NZ - 3 || y < 2 || y > NY - 8) return 'yer';
  const i = y * SY + z * SZ + x, zemin = g[i - SY];
  if (zemin !== KUM && zemin !== TOPRAK) return 'zemin';
  for (let k = 0; k < 3; k++) { const t = g[i + k * SY]; if (!ic[i + k * SY] || (t !== HAVA && !OT[t])) return 'yer'; }
  const ara = aralik || 3;
  for (const o of agaclar) if (Math.abs(o.x - x) < ara && Math.abs(o.z - z) < ara) return 'yakin';
  const tohum = tohumI || (rnd() * 0x7fffffff) | 0, s = hash3(6, 6, 6, tohum);
  const tur = turI !== undefined ? turI : zemin === KUM ? T_PALMIYE : y >= 20 ? (s < .7 ? T_CAM : T_MESE) : s < .5 ? T_MESE : s < .76 ? T_KIRAZ : T_CAM;      // 1.6: unutulan palamuttan meşe
  const a = agacYap(x, y, z, tur, tohum, asama);
  agaclar.push(a); agacKur(a, -1);
  return '';
}
function agaclarAdim() {
  for (let k = agaclar.length - 1; k >= 0; k--) {
    const a = agaclar[k], t = g[a.y * SY + a.z * SZ + a.x];
    if (t !== ODUN && t !== KOR) { agaclar.splice(k, 1); continue; }
    if (a.asama >= AGAC_ASAMA) {
      // Yetişkin ağaç ara sıra yakınına bir fidan düşürür.
      if (agaclar.length < EN_AGAC * .45 && rnd() < .0005) {
        const ac = rnd() * 6.283, u = 5 + rnd() * 7, x = Math.round(a.x + Math.cos(ac) * u), z = Math.round(a.z + Math.sin(ac) * u);
        if (x > 2 && x < NX - 3 && z > 2 && z < NZ - 3) {
          const ty = ustKati(x, z), tt = g[ty * SY + z * SZ + x];
          if (ty && ((tt === TOPRAK && a.tur !== T_PALMIYE) || (tt === KUM && a.tur === T_PALMIYE))) agacDik(x, ty + 1, z, 0, 7);
        }
      }
      continue;
    }
    a.yas += 30 * mevsimAgac;      // mevsim: kışın fidan ağır büyür
    if (a.yas >= a.sure) { a.yas = 0; const e = a.asama; a.asama++; agacKur(a, e); if (a.asama >= AGAC_ASAMA) olay(K_AGAC); }
  }
}

/* ---------- Mevsimler (1.0) ----------
   Mevsim dönünce bir bildirim çıkar; baharda köylüler atkılarını çıkarır. Mevsimin büyümeye, yağışa ve renklere etkisi mevsimW ağırlıklarıyla karışır. */
const MEVSIM_YAZI = [
  'Her yer yeşerir, kiraz ağaçları çiçek açar; ekinler hızlı büyür.',
  'Ekinler en hızlı yazın büyür; yağmur seyrekleşir, kar çabuk erir.',
  'Yapraklar sararıp dökülür, çimen solar; ekinler ağır büyür.',
  'Bulutlar kar yağdırır, kar erimez, ekinler büyümez. Ambarda yün varsa köylüler atkı örer.',
];
function mevsimGeldi(s) {
  olay(K_MEVSIM);
  if (s === 0) for (const c of yuruyenler) c.atki = 0;
  if (s !== 3) kardanAdamlarEri();      // 1.1: kış bitince kardan adamlar erir
  bildir(MEVSIM_YAZI[s], MEVSIM_AD[s] + ' geldi');
  sesCal('kesif', .25);
}
function mevsimBak() {
  const s = mevsimHesap();
  if (s === mevsim) return;
  mevsim = s;
  mevsimGeldi(s);
}
// Elle mevsim seçimi (Saat ve mevsim paneli): mevsimin başına, geçişten hemen sonrasına geçer
function mevsimSec(s) {
  mevsimGun = sinirla(s | 0, 0, 3) * MEVSIM_GUN + .3;
  mevsimBak();
}

/* Bulut ve yağmur. Buharlaşan her su küpü `nem`e eklenir; nem bulutta toplanır ve yağmur olarak geri düşer. */
let havaSayac = 60 * 70, buharlasma = 0;
let gokkusagi = 0, gokkusagiSure = 0, yagiyordu = false;      // yağmur dinince, gündüzse, bir süre gökkuşağı çıkar
function bulutYap(x, z, nemI, sus) {
  const u = Math.min(RAD - 13, Math.hypot(x - CX, z - CZ));
  return { x, z, y: 38, rad: u, aci: Math.atan2(z - CZ, x - CX), hiz: (.0005 + rnd() * .0005) * (rnd() < .5 ? -1 : 1), r: sus ? 2.2 + rnd() * 1.2 : 3.4 + rnd() * 1.2, nem: nemI, b: 0, sus: !!sus, kar: false, omur: sus ? 60 * (50 + rnd() * 70) : 0, bekle: 0, yag: 0, tohum: (rnd() * 1e9) | 0 };
}
function yagmurBulutu(x, z, miktar, karMi) {
  let c = null;
  for (const o of bulutlar) if (!o.sus && o.kar === !!karMi && (o.x - x) ** 2 + (o.z - z) ** 2 < 64) { c = o; break; }
  if (!c) { if (bulutlar.length >= 7) return null; c = bulutYap(x, z, 0, false); c.kar = !!karMi; bulutlar.push(c); }
  c.nem = Math.min(400, c.nem + miktar);
  if (!c.kar && c.nem >= FIRTINA_NEM) firtinaYap(c);      // 1.5: uzun basılı tutulan yağmur fırtınaya döner
  return c;
}
function havaAdim() {
  let yagiyor_ = false;
  for (const c of bulutlar) if (c.yag > 0 && !c.kar) yagiyor_ = true;
  if (yagiyordu && !yagiyor_ && gece < .15) gokkusagiSure = 60 * 50;
  yagiyordu = yagiyor_;
  if (gokkusagiSure > 0 && gece < .3) { gokkusagiSure--; gokkusagi = Math.min(1, gokkusagi + .004); if (gokkusagi > .6) olay(K_GOKKUSAGI); } else { gokkusagiSure = 0; gokkusagi = Math.max(0, gokkusagi - .003); }
  if (sizan > 900) sizan = 900;
  // Doğal döngü: birkaç dakikada bir denizden bir miktar su buharlaşır.
  if (havaAcik) {
    if (--havaSayac <= 0) { havaSayac = 60 * (200 + rnd() * 220) * mevsimKarisim([.85, 1.5, .8, 1]); if (saySu > 900) buharlasma = 70 + (rnd() * 70 | 0); }      // yaz kurak, bahar ve güz yağışlı
    // Önce toprağın emdiği, denize karışan su buharlaşır (sizan); o bitince denizden küp eksilir. Böylece yağmur yağdıkça deniz alçalmaz.
    if (buharlasma > 0 && sizan >= 1) { if (rnd() < .25) { sizan -= 1; nem += 1; buharlasma--; } }
    else if (buharlasma > 0 && rnd() < .25) {
      const a = rnd() * 6.283, u = Math.sqrt(rnd()) * (RAD - 1), x = sinirla(Math.round(CX + Math.cos(a) * u), 1, NX - 2), z = sinirla(Math.round(CZ + Math.sin(a) * u), 1, NZ - 2), ty = ustKati(x, z), i = ty * SY + z * SZ + x;
      if (ty > 2 && g[i] === SU && g[i - SY] === SU && g[i - 2 * SY] === SU) {
        g[i] = HAVA; d[i] = 0; nem += 1; buharlasma--; kirli = true; sakin = 0;
        tozEkle(T_BUHAR, x + .5, ty + .6, z + .5, 0, .03, 0, 160, .9);
      }
    }
    let susSayi = 0;
    for (const c of bulutlar) if (c.sus) susSayi++;
    if (susSayi < Math.round(2 * OLCEK) && rnd() < .002) { const a = rnd() * 6.283, u = 3 + rnd() * 13 * OLCEK; bulutlar.push(bulutYap(CX + Math.cos(a) * u, CZ + Math.sin(a) * u, 0, true)); }
  }
  if (nem >= 24) {
    // Biriken nem bir yağmur bulutunda toplanır; bulut karanın üstünde belirmeye çalışır.
    // Kışın doğal bulutlar kar yağdırır (1.0)
    let c = null;
    const kisMi = mevsimW[3] > .5;
    for (const o of bulutlar) if (!o.sus && o.kar === kisMi && (!c || o.nem > c.nem)) c = o;
    if (!c) {
      let bx = CX, bz = CZ;
      for (let n = 0; n < 6; n++) {
        const a = rnd() * 6.283, u = rnd() * 15, x = Math.round(CX + Math.cos(a) * u), z = Math.round(CZ + Math.sin(a) * u), ty = ustKati(x, z);
        bx = x; bz = z;
        if (ty && g[ty * SY + z * SZ + x] !== SU) break;
      }
      c = bulutYap(bx, bz, 0, false); c.kar = kisMi; bulutlar.push(c);
      if (!kisMi && rnd() < mevsimKarisim([.3, .5, .3, 0])) firtinaYap(c);      // 1.5: yağmurların bir kısmı fırtına (yazın daha sık)
    }
    c.nem += nem; nem = 0;
  }
  for (let k = bulutlar.length - 1; k >= 0; k--) {
    const c = bulutlar[k], yagiyor = c.yag > 0;
    c.aci += c.hiz * (yagiyor ? .15 : 1);
    c.x = CX + Math.cos(c.aci) * c.rad; c.z = CZ + Math.sin(c.aci) * c.rad;
    const cx = sinirla(c.x | 0, 1, NX - 2), cz = sinirla(c.z | 0, 1, NZ - 2);
    c.y += (Math.min(38, tavan[cz * NX + cx] - 4.5) - c.y) * .02;
    if (c.sus) {
      c.omur--;
      c.b = c.omur > 0 ? Math.min(1, c.b + .004) : c.b - .004;
      if (!havaAcik) c.omur = 0;
      if (c.b <= 0 && c.omur <= 0) bulutlar.splice(k, 1);
      continue;
    }
    if (c.nem >= 1) {
      c.b = Math.min(1, c.b + .012);
      c.bekle++;
      if (c.b > .75 && (c.nem >= 40 || c.bekle > 420 || yagiyor)) {
        c.yag = 90;
        if (rnd() < (c.firtina ? .3 : .13)) {      // 1.5: fırtına sağanak yağdırır
          const a = rnd() * 6.283, u = Math.sqrt(rnd()) * c.r * .9, x = Math.round(c.x + Math.cos(a) * u), z = Math.round(c.z + Math.sin(a) * u), y = Math.floor(c.y - 1.6);
          if (x > 0 && x < NX - 1 && z > 0 && z < NZ - 1) {
            const i = y * SY + z * SZ + x;
            if (ic[i] && g[i] === HAVA) { g[i] = c.kar ? KAR : SU; d[i] = c.kar ? 0 : 4 | (rs() & 3); c.nem -= 1; kirli = true; uyandir(); olay(c.kar ? K_KAR : K_YAGMUR); }
          }
        }
        for (let n = 0, m = c.firtina ? 5 : 2; n < m; n++) {
          const a = rnd() * 6.283, u = Math.sqrt(rnd()) * c.r;
          if (c.kar) { if (n === 0) tozEkle(T_KAR, c.x + Math.cos(a) * u, c.y - 1.2, c.z + Math.sin(a) * u, (rnd() - .5) * .02, -.08 - rnd() * .04, (rnd() - .5) * .02, 330, .09 + rnd() * .06); }
          else tozEkle(T_YAGMUR, c.x + Math.cos(a) * u, c.y - 1.2, c.z + Math.sin(a) * u, c.firtina ? .09 : 0, -.55, 0, 70, .5);      // fırtınada rüzgâr damlaları eğer
        }
      }
    } else {
      c.nem = 0; c.bekle = 0;
      if (c.yag > 0) c.yag--;
      else { c.b -= .006; if (c.b <= 0) bulutlar.splice(k, 1); }
    }
  }
  firtinaAdim();      // 1.5
}

function canlilar() {
  ctik++;
  for (let k = baliklar.length - 1; k >= 0; k--) if (!balikAdim(baliklar[k])) baliklar.splice(k, 1);
  for (let k = yengecler.length - 1; k >= 0; k--) {
    const c = yengecler[k];
    if (!yengecAdim(c)) { yengecler.splice(k, 1); continue; }
    if (c.kontrollu) continue;
    const hx = c.x - c.fx, hz = c.z - c.fz;
    c.faz += Math.min(.5, Math.hypot(hx, hz) * 1.6);
    c.fx += hx * .14; c.fy += (c.y - c.fy) * .22; c.fz += hz * .14;
    let f = Math.atan2(YON_Z[c.yon], YON_X[c.yon]) - c.fyon; f -= Math.round(f / 6.2832) * 6.2832; c.fyon += f * .1;
  }
  for (let k = kelebekler.length - 1; k >= 0; k--) if (!kelebekAdim(kelebekler[k])) kelebekler.splice(k, 1);
  bocekAdim();
  havaAdim();
  koyAdim();
  hayvanlarAdim();      // 1.5: ördek, kurbağa; tavşanın gelişi
  plajAdim();      // 1.5: kumdan kaleler
  kiyiAdim();      // 1.6: deniz kaplumbağası, martılar
  sincaplarAdim();      // 1.6: sincaplar, palamut
  mesleklerAdim();      // 1.6: postacı, gece bekçisi
  if (kartoplari.length) kartopuAdim();
  mutfakAdim();      // 1.2: fırın, şölen, gramofon
  if (ctik % 30 === 0) agaclarAdim();
  // Çiçekler çoğalınca kelebekler kendiliğinden gelir.
  if (ctik % 600 === 0 && gece < .3 && mevsimW[3] < .5 && cicekL.length && kelebekler.length < Math.min(6, (sayCicek / 3) | 0)) {
    const c = cicekL[(rnd() * cicekL.length) | 0];
    kelebekler.push(kelebekYap(c % NX + .5, ((c / SY) | 0) + 3, ((c / NX) | 0) % NZ + .5, (rnd() * 4) | 0));
    olay(K_KELEBEK);
  }
  if (zamanAkar) {
    const once = gun;
    gun = (gun + 1 / (GUN_SN * 60)) % 1;
    if (once < SAFAK && gun >= SAFAK) olay(K_SAFAK);
    if (mevsimAkar) mevsimGun = (mevsimGun + 1 / (GUN_SN * 60)) % (4 * MEVSIM_GUN);
  }
  mevsimBak();
  if (mevsimW[3] > .6 && kelebekler.length && rnd() < .002) kelebekler.pop();      // kışın kelebekler gider
  const onceki = gece;
  gece = yumusak(.1, -.1, gunesYuksekligi(gun));
  if ((onceki > .5) !== (gece > .5)) kirli = true;      // lambalar yanar ya da söner
}

