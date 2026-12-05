/* ---------- Fareyle hedef bulma ---------- */
function isin(e) {
  const k = kanvas.getBoundingClientRect();
  const nx = (e.clientX - k.left) / k.width * 2 - 1, ny = 1 - (e.clientY - k.top) / k.height * 2;
  const vx = (nx - kam.kx) / kam.sx, vy = (ny - kam.ky) / kam.sy, vz = 120, { r0, r1, r2 } = kam;
  return [CX + vx * r0[0] + vy * r1[0] + vz * r2[0], YC + vx * r0[1] + vy * r1[1] + vz * r2[1], CZ + vx * r0[2] + vy * r1[2] + vz * r2[2], -r2[0], -r2[1], -r2[2]];
}

// Işını küp küp izle; fanusun içinde havadan başka bir şeye ya da zemine çarpınca dur.
function vur(ox, oy, oz, dx, dy, dz) {
  let t0 = 0, t1 = 1e9;
  for (const [o, dd, en] of [[ox, dx, NX], [oy, dy, NY], [oz, dz, NZ]]) {
    if (Math.abs(dd) < 1e-9) { if (o < 0 || o > en) return null; continue; }
    const a = -o / dd, b = (en - o) / dd;
    t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b));
  }
  if (t0 > t1) return null;
  t0 += 1e-4;
  const px = ox + dx * t0, py = oy + dy * t0, pz = oz + dz * t0;
  let x = Math.max(0, Math.min(NX - 1, Math.floor(px))), y = Math.max(0, Math.min(NY - 1, Math.floor(py))), z = Math.max(0, Math.min(NZ - 1, Math.floor(pz)));
  const ax = dx > 0 ? 1 : -1, ay = dy > 0 ? 1 : -1, az = dz > 0 ? 1 : -1;
  const ex = dx ? Math.abs(1 / dx) : 1e9, ey = dy ? Math.abs(1 / dy) : 1e9, ez = dz ? Math.abs(1 / dz) : 1e9;
  let tx = dx ? (dx > 0 ? x + 1 - px : px - x) * ex : 1e9, ty = dy ? (dy > 0 ? y + 1 - py : py - y) * ey : 1e9, tz = dz ? (dz > 0 ? z + 1 - pz : pz - z) * ez : 1e9;
  let once = -1, orta = -1, ortaU = 1e9, tc = t0;      // tc: ışının bu küpe girdiği uzaklık
  for (let n = 0; n < 360; n++) {
    const i = y * SY + z * SZ + x;
    if (ic[i]) {
      const t = g[i];
      if (t === YARIM) {
        // Yarım küp: ışın yalnızca dolu yarısına değerse durur; değdiği yüzün önündeki küp "önceki" olur. Boş yarısından geçerse yoluna devam eder.
        const ust = (d[i] & YARIM_UST) !== 0, r = kutuVur(ox, oy, oz, dx, dy, dz, x, y + (ust ? .5 : 0), z, x + 1, y + (ust ? 1 : .5), z + 1);
        if (r) return { i, b: i + r.n, hava: false, t: r.t };
        once = i;
      } else if (t !== HAVA && t !== BUHAR) return { i, b: once < 0 ? i : once, hava: false, t: tc };
      else once = i;
      const ux = x + .5 - CX, uz = z + .5 - CZ, u = ux * ux + uz * uz;
      if (u < ortaU) { ortaU = u; orta = i; }
    } else if (y === 0 && tavan[z * NX + x]) return { i: i + SY, b: once < 0 ? i + SY : once, hava: false };
    if (tx < ty && tx < tz) { tc = t0 + tx; x += ax; tx += ex; if (x < 0 || x >= NX) break; }
    else if (ty < tz) { tc = t0 + ty; y += ay; ty += ey; if (y < 0 || y >= NY) break; }
    else { tc = t0 + tz; z += az; tz += ez; if (z < 0 || z >= NZ) break; }
  }
  return orta < 0 ? null : { i: orta, b: orta, hava: true };
}
// Işın eksenlere dik bir kutuya değiyor mu? Değerse { t: uzaklık, n: girdiği yüzün dışındaki küpe giden adım }
function kutuVur(ox, oy, oz, dx, dy, dz, x0, y0, z0, x1, y1, z1) {
  let t0 = -1e9, t1 = 1e9, n = 0;
  const E = [[ox, dx, x0, x1, 1], [oy, dy, y0, y1, SY], [oz, dz, z0, z1, SZ]];
  for (const [o, r, a, b, adim] of E) {
    if (Math.abs(r) < 1e-9) { if (o < a || o > b) return null; continue; }
    let ta = (a - o) / r, tb = (b - o) / r, nn = -adim;
    if (ta > tb) { const q = ta; ta = tb; tb = q; nn = adim; }
    if (ta > t0) { t0 = ta; n = nn; }
    if (tb < t1) t1 = tb;
  }
  if (t0 > t1 || t1 < 0) return null;
  return { t: Math.max(0, t0), n };
}

function hedefYap(i, b, hava) {
  return { x: i % NX, z: ((i / NX) | 0) % NZ, y: (i / SY) | 0, bx: b % NX, bz: ((b / NX) | 0) % NZ, by: (b / SY) | 0, hava: !!hava };
}
function hedefBul(e) {
  const s = isin(e), h = vur(s[0], s[1], s[2], s[3], s[4], s[5]);
  return h ? hedefYap(h.i, h.b, h.hava) : null;
}
// Klavye imleci: seçili sütunun yüzeyi.
function klavyeHedef() {
  const ty = ustKati(klX, klZ), s = klZ * SZ + klX;
  return ty ? hedefYap(ty * SY + s, Math.min(ty + 1, tavan[klZ * NX + klX]) * SY + s) : hedefYap(SY + s, SY + s);
}
// Dökülen şeyin belireceği yükseklik: hedefin biraz üstü, fanusun tavanını aşmadan.
function dokumY(h) { return h.hava ? h.by : Math.max(h.by, Math.min(h.by + 9, tavan[h.bz * NX + h.bx] - 1)); }

// Işın, ekseni fanusun ekseni olan sonlu bir silindiri kesiyor mu?
function silindirde(s, R, y0, y1) {
  const fx = s[0] - CX, fz = s[2] - CZ, a = s[3] * s[3] + s[5] * s[5], b = 2 * (fx * s[3] + fz * s[5]), c = fx * fx + fz * fz - R * R;
  if (a < 1e-9) return c <= 0;
  const disk = b * b - 4 * a * c;
  if (disk < 0) return false;
  const k = Math.sqrt(disk), ya = s[1] + (-b - k) / (2 * a) * s[4], yb = s[1] + (-b + k) / (2 * a) * s[4];
  return Math.max(Math.min(ya, yb), y0) <= Math.min(Math.max(ya, yb), y1);
}
// Ahşap tabanın üstünde mi (masaüstü modunda tabandan tutup pencereyi taşımak için)?
const tabanda = e => silindirde(isin(e), RP, YB, Y0);
// Fanusun (kubbe ya da taban) üstünde mi? Masaüstü modunda bunun dışındaki tıklamalar arkadaki programa geçer.
function siluet(x, y) {
  const s = isin({ clientX: x, clientY: y });
  return vur(s[0], s[1], s[2], s[3], s[4], s[5]) !== null || silindirde(s, RP, YB, Y0) || silindirde(s, RG, Y0, Y0 + HC + 4);
}

