/* ---------- 1.5: Ördek, tavşan, kurbağa ---------- */
// Kırıntı parçacığının renkleri (T_KIRINTI; çizimdeki KIRINTI_R ile aynı sırada)
const KR_YESIL = 0, KR_TURUNCU = 1, KR_KUM = 2, KR_TAS = 3, KR_KOMUR = 4, KR_DEMIR = 5, KR_ALTIN = 6, KR_KRISTAL = 7;

/* Ördek: ana önde, yavruları arkasında sıra olup suyun üstünde yüzer. Ana suyun içinde bir yer seçip ağır ağır yüzer; her yavru
   önündekinin izinden gider. Gece kıyıya yakın bir yerde başını kanadının altına sokup uyurlar. İmleç yaklaşınca ana vaklar, aile uzaklaşır.
   Suyu çekilen ya da donan yerden yakındaki bir suya uçarlar, yakında su yoksa uçup giderler. İlkbaharda ve yazın gölü olan adaya
   kendiliğinden bir ördek ailesi gelir. Yavrular sekiz dakikada büyür. */
let ordekler = [];
const EN_ORDEK = 15, ORDEK_BUYU = 60 * 60 * 8;
// (x, z) sütununda y'ye yakın suyun yüzü: üstü boş, derin bir su küpü (yağmurun bıraktığı ince su sayılmaz). Yoksa −1.
function suYuzu(x, z, y) {
  if (x < 1 || x > NX - 2 || z < 1 || z > NZ - 2) return -1;
  for (let k = Math.min(NY - 3, y + 2); k >= Math.max(1, y - 3); k--) {
    const i = k * SY + z * SZ + x;
    if (g[i] === SU && !(d[i] & 4) && (g[i + SY] === HAVA || OT[g[i + SY]] === 1)) return k;
  }
  return -1;
}
// Ördeğin yüzebildiği yer: aynı düzeyde suyun yüzü; kenarından .22 içeride (kıyıya gömülmesin)
const ordekSuMu = (x, z, sy) => suYuzu(x | 0, z | 0, sy) === sy;
function ordekYap(x, sy, z, yavru, on, renk) {
  return { x, sy, z, vx: 0, vz: 0, yon: rnd() * 6.283, on, yavru: yavru ? 1 : 0, yas: yavru ? 0 : ORDEK_BUYU, faz: rnd() * 6.283, uyu: 0, urk: 0, hed: null, bekle: 0, renk: renk & 3, ucus: null, takil: 0 };
}
const ordekKok = o => { let k = o, n = 0; while (k.on && n++ < 20) k = k.on; return k; };
const ordekAilesi = ana => ordekler.filter(o => ordekKok(o) === ana);
// Bir ana ve n yavru: yavrular ananın arkasında sıralanır
function ordekAile(x, sy, z, n, renk) {
  n = Math.min(n, EN_ORDEK - ordekler.length - 1);
  if (n < 0) return null;
  const ana = ordekYap(x, sy, z, 0, null, renk);
  ordekler.push(ana);
  let on = ana;
  for (let k = 0; k < n; k++) {
    const bx = on.x - Math.cos(ana.yon) * .42, bz = on.z - Math.sin(ana.yon) * .42, s = ordekSuMu(bx, bz, sy);
    const y = ordekYap(s ? bx : on.x, sy, s ? bz : on.z, 1, on, renk);
    y.yon = ana.yon; ordekler.push(y); on = y;
  }
  return ana;
}
// Ananın yüzeceği yer: aynı düzeyde suyun yüzü. kacX, kacZ verilirse ondan uzağa; gece kıyıya yakın bir yer.
function ordekHedef(o, kacX, kacZ) {
  for (let n = 0; n < 14; n++) {
    let a = rnd() * 6.283;
    if (kacX !== undefined) a = Math.atan2(o.z - kacZ, o.x - kacX) + (rnd() - .5) * 1.4;
    const u = (kacX !== undefined ? 3.5 : 1.5) + rnd() * 5.5, x = o.x + Math.cos(a) * u, z = o.z + Math.sin(a) * u;
    if (!ordekSuMu(x, z, o.sy)) continue;
    let kiyi = 0;
    for (let q = 0; q < 4; q++) if (!ordekSuMu(x + YON_X[q], z + YON_Z[q], o.sy)) kiyi++;
    if (gece > .5 ? kiyi === 0 && n < 10 : kiyi > 1 && n < 10) continue;      // gündüz açıkta, gece kıyıda
    return [(x | 0) + .5, (z | 0) + .5];
  }
  return null;
}
// Yakında (yarıçap içinde) başka bir suyun yüzü: [x, y, z] ya da null
function suAra(x, z, y, yari) {
  for (let n = 0; n < 60; n++) {
    const a = rnd() * 6.283, u = 1 + rnd() * yari, sx = Math.round(x + Math.cos(a) * u), sz = Math.round(z + Math.sin(a) * u);
    if (sx < 2 || sx > NX - 3 || sz < 2 || sz > NZ - 3 || !tavan[sz * NX + sx]) continue;
    const ty = ustKati(sx, sz), sy = ty && g[ty * SY + sz * SZ + sx] === SU ? suYuzu(sx, sz, ty) : -1;
    if (sy > 0) return [sx + .5, sy, sz + .5];
  }
  return null;
}
// Aile uçar: yeni bir suya (hedef) ya da fanustan çıkıp gider (hedef yok)
function ordekUc(ana, hedef) {
  const aile = ordekAilesi(ana);
  aile.forEach((o, n) => {
    const y0 = o.ucus ? o.uy : o.sy + .85;
    const x1 = hedef ? hedef[0] + (rnd() - .5) * .8 : CX + Math.cos(Math.atan2(o.z - CZ, o.x - CX)) * (RAD - 4), z1 = hedef ? hedef[2] + (rnd() - .5) * .8 : CZ + Math.sin(Math.atan2(o.z - CZ, o.x - CX)) * (RAD - 4);
    o.ucus = { x0: o.x, z0: o.z, y0, x1, z1, y1: hedef ? hedef[1] + .85 : NY - 12, sy1: hedef ? hedef[1] : 0, t: -n * .08, sure: hedef ? 110 : 160, h: hedef ? 2.5 : 3, git: !hedef };
    o.uy = y0; o.hed = null; o.uyu = 0;
  });
  if (aile.length) sesCal('vak', .4);
}
function ordekAdim(o) {
  if (o.ucus) {
    const u = o.ucus;
    u.t += 1 / u.sure;
    const e = Math.max(0, Math.min(1, u.t)), s = e * e * (3 - 2 * e);
    o.x = u.x0 + (u.x1 - u.x0) * s; o.z = u.z0 + (u.z1 - u.z0) * s; o.uy = u.y0 + (u.y1 - u.y0) * s + Math.sin(e * Math.PI) * u.h;
    if (u.x1 !== u.x0 || u.z1 !== u.z0) o.yon = Math.atan2(u.z1 - u.z0, u.x1 - u.x0);
    o.faz += .55;
    if (e >= 1) {
      if (u.git) return false;
      o.ucus = null; o.sy = u.sy1;
      if (!ordekSuMu(o.x, o.z, o.sy)) { const s2 = suAra(o.x, o.z, o.sy, 3); if (s2) { o.x = s2[0]; o.z = s2[2]; o.sy = s2[1]; } }
      for (let q = 0; q < 5; q++) tozEkle(T_SICRAMA, o.x + (rnd() - .5) * .4, o.sy + .9, o.z + (rnd() - .5) * .4, (rnd() - .5) * .05, .04 + rnd() * .04, (rnd() - .5) * .05, 18 + rnd() * 10, .08);
    }
    return true;
  }
  const cx = o.x | 0, cz = o.z | 0, ci = o.sy * SY + cz * SZ + cx, t = g[ci];
  if (t === LAV || t === ATES || t === KOR || g[ci + SY] === ATES) { if (!o.on) ordekUc(o, suAra(o.x, o.z, o.sy, 12)); else o.on = null; return true; }
  const sy = suYuzu(cx, cz, o.sy);
  if (sy < 0) {
    // Su çekildi ya da dondu: ana ailesini yakındaki bir suya götürür, yoksa uçup giderler. Yavru ananın yanına geçer.
    if (!o.on) ordekUc(o, suAra(o.x, o.z, o.sy, 12));
    else if (!o.on.ucus) { o.x = o.on.x; o.z = o.on.z; o.sy = o.on.sy; }
    return true;
  }
  o.sy = sy;
  if (o.yavru && ++o.yas >= ORDEK_BUYU) {
    o.yavru = 0;
    for (let q = 0; q < 8; q++) tozEkle(T_PARILTI, o.x + (rnd() - .5) * .4, o.sy + 1 + rnd() * .3, o.z + (rnd() - .5) * .4, 0, .015 + rnd() * .015, 0, 30 + rnd() * 20, .07);
  }
  if (!o.on) {
    // Ana
    if (gece > .6) { if (!o.uyu && !o.hed) o.uyu = 1; } else if (o.uyu && gece < .4) o.uyu = 0;
    if (o.urk > 0) o.urk--;
    if (imlec.var && !imlec.sakin && o.urk < 60) {
      const e2 = (o.x - imlec.x) ** 2 + (o.z - imlec.z) ** 2 + (o.sy + 1 - imlec.y) ** 2 * .5;
      if (e2 < 12) { o.urk = 160; o.uyu = 0; o.hed = ordekHedef(o, imlec.x, imlec.z); o.bekle = 300; sesCal('vak', .45); olay(K_ORDEK); }
    }
    if (o.uyu) { o.vx *= .94; o.vz *= .94; }
    else {
      if (!o.hed || --o.bekle <= 0 || (o.hed[0] - o.x) ** 2 + (o.hed[1] - o.z) ** 2 < .2) {
        o.hed = rnd() < .25 && !o.urk ? null : ordekHedef(o);
        o.bekle = 300 + (rnd() * 500 | 0);
        if (!o.hed && gece > .6) o.uyu = 1;
      }
      const hiz = o.urk > 0 ? .032 : .011;
      if (o.hed) {
        const dx = o.hed[0] - o.x, dz = o.hed[1] - o.z, u = Math.hypot(dx, dz) || 1, h = Math.min(hiz, u * .03 + .002);
        o.vx += (dx / u * h - o.vx) * .05; o.vz += (dz / u * h - o.vz) * .05;
      } else { o.vx *= .95; o.vz *= .95; }
      if (rnd() < .0012) sesCal('vak', .22);
    }
  } else {
    // Yavru (ya da büyümüş yavru): önündekinin izinden, bir adım geride
    const on = o.on;
    if (on.ucus || !ordekler.includes(on)) { o.on = null; return true; }
    o.uyu = on.uyu;
    const ara = o.yavru ? .4 : .58, tx = on.x - Math.cos(on.yon) * ara, tz = on.z - Math.sin(on.yon) * ara, dx = tx - o.x, dz = tz - o.z, u = Math.hypot(dx, dz);
    if (u > 4 || on.sy !== o.sy) {
      // Çok geride kaldı (kıyıya takıldı): önündekinin yanına çırpınarak yetişir
      if (ordekSuMu(tx, tz, on.sy)) { o.x = tx; o.z = tz; o.sy = on.sy; o.vx = o.vz = 0; tozEkle(T_SICRAMA, o.x, o.sy + .9, o.z, 0, .05, 0, 16, .07); }
    } else if (u > .02) {
      const h = Math.min(.05, u * .09);
      o.vx += (dx / u * h - o.vx) * .25; o.vz += (dz / u * h - o.vz) * .25;
    } else { o.vx *= .8; o.vz *= .8; }
    if (o.yavru && !o.uyu && rnd() < .0012) sesCal('civ', .18);
  }
  // Yürü: suyun dışına çıkmaz; kıyıya değince kayar
  const pay = (v, a) => a + (v > 0 ? .22 : v < 0 ? -.22 : 0);
  let nx = o.x + o.vx, nz = o.z + o.vz;
  if (!ordekSuMu(pay(o.vx, nx), pay(o.vz, nz), o.sy)) {
    if (ordekSuMu(pay(o.vx, nx), o.z, o.sy)) nz = o.z;
    else if (ordekSuMu(o.x, pay(o.vz, nz), o.sy)) nx = o.x;
    else { nx = o.x; nz = o.z; }
    o.vx *= .5; o.vz *= .5;
    if (!o.on && ++o.takil > 30) { o.hed = null; o.takil = 0; }
  } else o.takil = 0;
  o.x = nx; o.z = nz;
  const h2 = o.vx * o.vx + o.vz * o.vz;
  if (h2 > 4e-6) { let f = Math.atan2(o.vz, o.vx) - o.yon; f -= Math.round(f / 6.2832) * 6.2832; o.yon += f * (o.on ? .2 : .1); }
  o.faz += .04 + Math.sqrt(h2) * 3;
  return true;
}
// Gölet: deniz düzeyinin üstündeki suyun yüzleri (ördek ailesinin kendiliğinden geleceği yer)
function goletYeri() {
  const yer = [];
  for (let n = 0; n < 400 && yer.length < 40; n++) {
    const x = 2 + ((rnd() * (NX - 4)) | 0), z = 2 + ((rnd() * (NZ - 4)) | 0);
    if (!tavan[z * NX + x]) continue;
    const ty = ustKati(x, z);
    if (ty > DENIZ_Y && g[ty * SY + z * SZ + x] === SU && suYuzu(x, z, ty) === ty) yer.push([x + .5, ty, z + .5]);
  }
  return yer;
}
const DENIZ_Y = 9;      // hazır adanın deniz düzeyi (03-ada.js)
let ordekBak = 0;
function ordeklerAdim() {
  for (let n = ordekler.length - 1; n >= 0; n--) if (!ordekAdim(ordekler[n])) { const o = ordekler[n]; ordekler.splice(n, 1); for (const q of ordekler) if (q.on === o) q.on = null; }
  // İlkbaharda ve yazın gölü olan adaya kendiliğinden bir aile gelir (fanusta ördek yoksa)
  if (++ordekBak >= 60 * 45) {
    ordekBak = 0;
    if (!ordekler.length && gece < .3 && mevsimW[3] < .2 && mevsimW[2] < .6 && rnd() < .35) {
      const yer = goletYeri();
      if (yer.length >= 6) {
        const p = yer[(rnd() * yer.length) | 0], ana = ordekAile(p[0], p[1], p[2], 3 + ((rnd() * 2) | 0), (rnd() * 3) | 0);
        if (ana) {
          for (const o of ordekAilesi(ana)) { o.ucus = { x0: o.x - 9, z0: o.z - 6, y0: NY - 14, x1: o.x, z1: o.z, y1: o.sy + .85, sy1: o.sy, t: -ordekler.indexOf(o) * .03, sure: 150, h: 1, git: false }; o.uy = NY - 14; }
          olay(K_ORDEK);
        }
      }
    }
  }
}

/* Tavşan (yürüyen bir canlı, Y_TAVSAN): çayırda hoplayarak gezer, otlar. Yakında havuç varsa gidip yeşilini kemirir; havuç bir aşama geriler.
   Köpek ya da köylü yaklaşınca, imleç gelince kaçar; gece uyur. Havuç ekilen adaya kendiliğinden de gelir. */
const EN_TAVSAN = 6;
const kemiriliyor = i => yuruyenler.some(o => o.tur === Y_TAVSAN && (o.kemir === i || (o.hed && o.hed.i === i)));
const kemirilen = new Map();      // havuç küpü → kemirildiği an (aynı havuç bir dakika kemirilmez)
// En yakın, yeşili kemirilecek kadar büyümüş havuç (yoksa −1)
function havucBul(c, uzak) {
  let iyi = -1, iyiU = uzak * uzak;
  for (let n = 0; n < nEkin; n++) {
    const i = ekinL[n], v = d[i];
    if (g[i] !== EKIN || ((v >> 2) & 3) !== 1 || (v & 3) < 2 || ctik - (kemirilen.get(i) ?? -1e9) < 3600) continue;      // filizine dokunmaz
    const u = (i % NX - c.x) ** 2 + (((i / NX) | 0) % NZ - c.z) ** 2 + (((i / SY) | 0) - c.y) ** 2 * 4;
    if (u < iyiU && !kemiriliyor(i)) { iyiU = u; iyi = i; }
  }
  return iyi;
}
function tavsanKarar(c) {
  c.kemir = 0;
  if (gece > .6) { c.durum = D_UYU; c.sure = 900; return; }
  const s = rnd();
  if (c.yas < YAS_YAVRU[Y_TAVSAN] && c.anne && s < .5) {
    const a = yuruyenler.find(o => o.kimlik === c.anne);
    if (a && Math.abs(a.x - c.x) + Math.abs(a.z - c.z) > 2 && yurGit(c, yurI(a), true)) return;
  }
  if (s < .3 && mevsimW[3] < .6) { const i = havucBul(c, 16); if (i > 0 && yurGit(c, i, true, { tip: 'havuc', i })) return; }
  if (s < .8) for (let n = 0; n < 4; n++) { const i = rastgeleYer(c, 7); if (i > 0 && yurGit(c, i, false)) return; }
  if (rnd() < .05) sesCal('pit', .2);
  c.durum = s < .9 && g[yurI(c) - SY] === TOPRAK ? D_OTLA : D_DUR; c.sure = 70 + (rnd() * 150 | 0);
}
// Havucun yanına vardı: ona dönüp kemirmeye başlar
function tavsanVardi(c, h) {
  const i = h.i;
  if (g[i] !== EKIN || ((d[i] >> 2) & 3) !== 1 || (d[i] & 3) < 2) return;
  c.kemir = i; c.durum = D_OTLA; c.sure = 280 + (rnd() * 160 | 0);
  c.yon = Math.atan2(((i / NX) | 0) % NZ - c.z, i % NX - c.x);
}
// Kemirirken: arada bir kırpıntı saçar; sonunda havuç bir aşama geriler
function tavsanKemir(c) {
  const i = c.kemir;
  if (!i || g[i] !== EKIN || ((d[i] >> 2) & 3) !== 1) { c.kemir = 0; return; }
  const x = i % NX + .5, y = ((i / SY) | 0) + .25, z = ((i / NX) | 0) % NZ + .5;
  if (c.sure % 40 === 0) {
    sesCal('kemir', .2);
    for (let q = 0; q < 2; q++) tozEkle(T_KIRINTI, x + (rnd() - .5) * .3, y + rnd() * .2, z + (rnd() - .5) * .3, (rnd() - .5) * .03, .03 + rnd() * .02, (rnd() - .5) * .03, 40 + rnd() * 20, .045, KR_YESIL);
  }
  if (c.sure === 30) {
    const v = d[i];
    if ((v & 3) >= 2) { d[i] = (v & ~3) | ((v & 3) - 1); kirli = true; }
    kemirilen.set(i, ctik);
    if (kemirilen.size > 200) kemirilen.clear();
    for (let q = 0; q < 4; q++) tozEkle(T_KIRINTI, x + (rnd() - .5) * .3, y + .1, z + (rnd() - .5) * .3, (rnd() - .5) * .04, .04 + rnd() * .03, (rnd() - .5) * .04, 40 + rnd() * 20, .05, (v & 3) >= 2 ? KR_TURUNCU : KR_YESIL);
    c.kemir = 0; c.kalp = 60; olay(K_TAVSAN);
  }
}
// Köpek ya da yürüyen bir köylü yakındaysa kaçar (kendi aralığında, yarım saniyede bir bakılır). Kaçtıysa true.
function tavsanKac(c) {
  if (c.urk > 0 || c.kontrollu) return false;
  let tehlike = null;
  for (const o of yuruyenler) {
    if (o === c || (o.tur !== Y_KOPEK && o.tur !== Y_KOYLU && o.tur !== Y_KEDI) || o.durum === D_UYU || o.durum === D_OTUR) continue;
    if ((o.fx - c.fx) ** 2 + (o.fz - c.fz) ** 2 < (o.tur === Y_KOPEK ? 16 : 7) && Math.abs(o.fy - c.fy) < 2) { tehlike = o; break; }
  }
  if (!tehlike) return false;
  tavsanUrk(c, tehlike.fx, tehlike.fz);
  return true;
}
function tavsanUrk(c, kx, kz) {
  c.urk = 200; c.poz = null; c.kemir = 0; c.durum = D_GEZ;
  const a = Math.atan2(c.fz - kz, c.fx - kx);
  for (let n = 0; n < 6; n++) {
    const b = a + (rnd() - .5) * 1.2, u = 4 + rnd() * 4, i = yerBul(Math.round(c.x + Math.cos(b) * u), Math.round(c.z + Math.sin(b) * u), c.y, 1);
    if (i > 0 && yurGit(c, i, false)) break;
  }
  sesCal('pit', .35);
}
// Havuç ekilmiş adaya tavşan gelir: tarlanın birkaç küp ötesinde, çimenden çıkar (fanusta ikiden az tavşan varsa)
let tavsanBak = 0;
function tavsanGel() {
  if (++tavsanBak < 60 * 40) return;
  tavsanBak = 0;
  if (gece > .3 || mevsimW[3] > .3 || rnd() > .3) return;
  let n = 0;
  for (const c of yuruyenler) if (c.tur === Y_TAVSAN) n++;
  if (n >= 2) return;
  const havuc = [];
  for (let k = 0; k < nEkin; k++) { const i = ekinL[k]; if (g[i] === EKIN && ((d[i] >> 2) & 3) === 1) havuc.push(i); }
  if (havuc.length < 2) return;
  const h = havuc[(rnd() * havuc.length) | 0], hx = h % NX, hz = ((h / NX) | 0) % NZ, hy = (h / SY) | 0;
  for (let k = 0; k < 10; k++) {
    const a = rnd() * 6.283, u = 6 + rnd() * 6, i = yerBul(Math.round(hx + Math.cos(a) * u), Math.round(hz + Math.sin(a) * u), hy, 1);
    if (i < 0 || g[i - SY] !== TOPRAK || ozelHucre.has(i)) continue;
    const c = yuruyenYap(Y_TAVSAN, i % NX, (i / SY) | 0, ((i / NX) | 0) % NZ);
    yuruyenler.push(c);
    for (let q = 0; q < 6; q++) tozEkle(T_KIRINTI, c.fx + (rnd() - .5) * .5, c.fy + .1, c.fz + (rnd() - .5) * .5, (rnd() - .5) * .04, .04 + rnd() * .03, (rnd() - .5) * .04, 40 + rnd() * 20, .05, KR_YESIL);
    return;
  }
}

/* Kurbağa: yağmur yağarken suyun kıyısında belirir (en çok altı tane). Oturur, boğazını şişirip vıraklar, arada bir hoplar; imleç yaklaşınca
   hoplayıp kaçar. Yağmur dinince bir süre daha kalır, sonra suya atlayıp kaybolur. Kayıtta saklanmaz. */
let kurbagalar = [];
const EN_KURBAGA = 6;
// Kıyıda, suya bir iki küp yakın, üstü boş bir yer (yoksa −1)
function kiyiYeri() {
  for (let n = 0; n < 40; n++) {
    const x = 2 + ((rnd() * (NX - 4)) | 0), z = 2 + ((rnd() * (NZ - 4)) | 0);
    if (!tavan[z * NX + x]) continue;
    const ty = ustKati(x, z), i = ty * SY + z * SZ + x;
    if (!ty || g[i] !== SU || suYuzu(x, z, ty) !== ty) continue;
    for (let q = 0; q < 8; q++) {
      const a = rnd() * 6.283, u = 1 + rnd() * 1.6, jx = Math.round(x + Math.cos(a) * u), jz = Math.round(z + Math.sin(a) * u), j = yerBul(jx, jz, ty + 1, 1);
      if (j > 0 && Math.abs(((j / SY) | 0) - ty - 1) <= 1 && g[j - SY] !== SU && !kurbagalar.some(k => k.x === jx && k.z === jz)) return j;
    }
  }
  return -1;
}
function kurbagaYap(i) {
  const x = i % NX, y = (i / SY) | 0, z = ((i / NX) | 0) % NZ;
  return { x, y, z, fx: x + .5, fy: y, fz: z + .5, yon: rnd() * 6.283, bekle: 30 + (rnd() * 120 | 0), zip: 0, z0: null, kese: 0, kal: 0, dal: 0, renk: (rnd() * 3) | 0 };
}
// Hopla: bir iki küp öteye (kac verilirse ondan uzağa); suya hoplarsa (dal) dalıp kaybolur
function kurbagaHopla(k, kacX, kacZ, suya) {
  const ki = k.y * SY + k.z * SZ + k.x;
  for (let n = 0; n < 10; n++) {
    const a = kacX !== undefined ? Math.atan2(k.fz - kacZ, k.fx - kacX) + (rnd() - .5) * 1.3 : rnd() * 6.283, u = 1 + rnd() * 1.2;
    const x = Math.round(k.x + Math.cos(a) * u), z = Math.round(k.z + Math.sin(a) * u);
    if ((x === k.x && z === k.z) || x < 2 || x > NX - 3 || z < 2 || z > NZ - 3) continue;
    const sy = suYuzu(x, z, k.y - 1);
    if (sy > 0 && (suya || kacX !== undefined) && Math.abs(sy + 1 - k.y) <= 1) { k.z0 = [k.fx, k.fy, k.fz, x + .5, sy + .7, z + .5]; k.zip = 1; k.dal = 1; k.yon = Math.atan2(z - k.z, x - k.x); return true; }
    if (suya) continue;
    const j = yerBul(x, z, k.y, 1);
    if (j < 0 || Math.abs(((j / SY) | 0) - k.y) > 1 || j === ki || (kacX === undefined && !kiyiYakin(j, 3))) continue;      // kaçmıyorsa suyun yakınında kalır
    k.z0 = [k.fx, k.fy, k.fz, x + .5, (j / SY) | 0, z + .5]; k.zip = 1; k.yon = Math.atan2(z - k.z, x - k.x);
    k.x = x; k.y = (j / SY) | 0; k.z = z;
    return true;
  }
  return false;
}
function kurbagaAdim(k) {
  const i = k.y * SY + k.z * SZ + k.x, t = g[i];
  if (t === LAV || t === ATES || t === KOR) return false;
  if (k.zip > 0) {
    // Havada: yayla öteki yere
    k.zip -= 1 / 22;
    const e = 1 - Math.max(0, k.zip), p = k.z0;
    k.fx = p[0] + (p[3] - p[0]) * e; k.fz = p[2] + (p[5] - p[2]) * e; k.fy = p[1] + (p[4] - p[1]) * e + Math.sin(e * Math.PI) * .55;
    if (k.zip <= 0) {
      k.zip = 0;
      if (k.dal) { for (let q = 0; q < 6; q++) tozEkle(T_SICRAMA, k.fx + (rnd() - .5) * .3, k.fy + .2, k.fz + (rnd() - .5) * .3, (rnd() - .5) * .05, .04 + rnd() * .05, (rnd() - .5) * .05, 16 + rnd() * 10, .07); sesCal('sicra', .25); return false; }
      k.fx = k.x + .5; k.fy = k.y; k.fz = k.z + .5;
    }
    return true;
  }
  if (!DOLU[g[i - SY]] && g[i - SY] !== SU) { k.y--; k.fy = k.y; return k.y > 1; }      // altı boşaldı: düşer
  if (DOLU[t]) { k.y++; k.fy = k.y; return k.y < NY - 3; }
  if (k.kese > 0) k.kese--;
  if (!yagiyordu) k.kal++; else k.kal = Math.max(0, k.kal - 2);
  if (imlec.var && !imlec.sakin && (k.fx - imlec.x) ** 2 + (k.fz - imlec.z) ** 2 + (k.fy + .3 - imlec.y) ** 2 < 6) { if (kurbagaHopla(k, imlec.x, imlec.z, false)) { olay(K_KURBAGA); return true; } }
  if (--k.bekle > 0) return true;
  k.bekle = 50 + (rnd() * 160 | 0);
  if (k.kal > 60 * 25) { if (!kurbagaHopla(k, undefined, undefined, true)) { if (k.kal > 60 * 50) return false; kurbagaHopla(k); } return true; }      // yağmur dineli epey oldu: suya döner
  if (rnd() < (gece > .5 ? .6 : .4)) { k.kese = 40; sesCal('vrak', .26, k.renk); olay(K_KURBAGA); }
  else if (rnd() < .5) kurbagaHopla(k);
  return true;
}
let kurbagaSay = 0;
function kurbagalarAdim() {
  for (let n = kurbagalar.length - 1; n >= 0; n--) if (!kurbagaAdim(kurbagalar[n])) kurbagalar.splice(n, 1);
  // Yağmurda kıyıda belirir
  if (yagiyordu && mevsimW[3] < .5 && kurbagalar.length < EN_KURBAGA && ++kurbagaSay >= 140) {
    kurbagaSay = 0;
    const j = kiyiYeri();
    if (j > 0) {
      const k = kurbagaYap(j);
      k.fy = k.y - .4; k.z0 = [k.fx, k.y - .4, k.fz, k.fx, k.y, k.fz]; k.zip = 1;      // sudan çıkar gibi
      kurbagalar.push(k);
    }
  }
}

// Canlıların adımından çağrılır
function hayvanlarAdim() {
  ordeklerAdim();
  kurbagalarAdim();
  tavsanGel();
}
// Kayıt: [x, suyun düzeyi, z, yavru, önündekinin sırası (−1: ana), yaş, renk]. Uçup gitmekte olanlar yazılmaz; gelmekte olan indiği yerde yazılır.
function ordekKayit() {
  const kal = ordekler.filter(o => !(o.ucus && o.ucus.git));
  return kal.map(o => [+(o.ucus ? o.ucus.x1 : o.x).toFixed(2), o.ucus ? o.ucus.sy1 : o.sy, +(o.ucus ? o.ucus.z1 : o.z).toFixed(2), o.yavru, o.on ? kal.indexOf(o.on) : -1, o.yas | 0, o.renk]);
}
function ordekYukle(a) {
  ordekler = [];
  for (const q of a.slice(0, EN_ORDEK)) {
    if (!Number.isFinite(q[0]) || !Number.isFinite(q[1]) || !Number.isFinite(q[2]) || q[0] < 1 || q[0] >= NX - 1 || q[2] < 1 || q[2] >= NZ - 1 || q[1] < 1 || q[1] >= NY - 2) continue;
    const o = ordekYap(+q[0], q[1] | 0, +q[2], q[3] === 1, null, q[6] | 0);
    o.yas = Math.max(0, Math.min(ORDEK_BUYU, q[5] | 0));
    const on = q[4] | 0;
    if (on >= 0 && on < ordekler.length) o.on = ordekler[on];
    ordekler.push(o);
  }
}
