/* ---------- 1.6: Sincap ----------
   Ağaçların tepesinde yaşar: ağaçtan ağaca atlar, arada bir gövdeden başaşağı inip yerde koşturur, koklanır, yine tırmanır.
   Güz gelince meşelerin altına palamut düşer: sincap palamudu ağzına alıp birkaç küp öteye götürür, toprağa gömer. Kışın gömdüklerinin
   bir kısmını bulup yer; unuttukları baharda meşe fidanı olur. Köpekten, kediden, imleçten, yanına gelen köylüden kaçıp ağaca tırmanır.
   Geceyi ağacındaki yuvasında geçirir (görünmez). Gömülü palamutlar kaydedilir; sincaplar ve yerdeki palamutlar kaydedilmez. */
let sincaplar = [], palamutlar = [], gomuler = [];
const EN_SINCAP = BUYUK ? 4 : 2, EN_PALAMUT = BUYUK ? 24 : 12, EN_GOMU = BUYUK ? 30 : 16, KR_TOPRAK = 9;
let sincapSayac = 60 * 20, palamutSayac = 0, gomuSayac = 0;

const yetiskinAgac = a => a.asama >= AGAC_ASAMA && a.tur !== T_PALMIYE && g[a.y * SY + a.z * SZ + a.x] === ODUN;
// Ağacın tepesi: gövdenin üstündeki en yüksek küpün üstü (sincabın oturduğu yer)
const agacTepe = a => [a.x + .5, ustKati(a.x, a.z) + 1, a.z + .5];
// Gövdenin dışa bakan yüzü: gövdenin dibinde yanı boş olan yön (yoksa ilk yön)
// 1.6.1: önce dibinde basılacak yer olan yan (yoksa sincap uçurum ya da su tarafına iniyor, ağacına geri dönemeyip adadan gidiyordu)
function govdeYani(a) {
  let yedek = -1;
  for (let q = 0; q < 4; q++) {
    const j = (a.y + 1) * SY + (a.z + YON_Z[q]) * SZ + a.x + YON_X[q];
    if (DOLU[g[j]] || g[j] === SU) continue;
    if (sincapZemin(a.x + YON_X[q], a.z + YON_Z[q], a.y) >= 0) return q;
    if (yedek < 0) yedek = q;
  }
  return yedek < 0 ? 0 : yedek;
}
// Yerde sincabın basabileceği yer: yy yüksekliğinin çevresinde (ağacın tacının altında da) toprak, kum, taş, tahta; üstü boş, ot ya da yaprak.
// Ayağının yüksekliği, yoksa -1 (su, duvar, eşya, uçurum)
const SINCAP_YER = new Uint8Array(64);
for (const t of [TOPRAK, KUM, TAS, KAR, BAZALT, TAHTA, KESME, BUZ]) SINCAP_YER[t] = 1;
const sincapGecer = t => (!DOLU[t] || t === YAPRAK) && t !== SU && t !== LAV && t !== ATES;
function sincapZemin(x, z, yy) {
  if (x < 2 || z < 2 || x > NX - 3 || z > NZ - 3) return -1;
  const y0 = Math.min(NY - 3, Math.floor(yy === undefined ? ustKati(x, z) : yy) + 2);
  for (let y = y0; y >= Math.max(1, y0 - 7); y--) {
    const i = y * SY + z * SZ + x, t = g[i];
    if (SINCAP_YER[t]) return sincapGecer(g[i + SY]) && sincapGecer(g[i + 2 * SY]) && y + 3 < tavan[z * NX + x] ? y + 1 : -1;
    if (t === SU || t === LAV) return -1;
  }
  return -1;
}
function sincapYap(a) {
  const p = agacTepe(a);
  return { x: p[0], y: p[1], z: p[2], yon: rnd() * 6.283, durum: 'tepe', takil: 0, agac: a, t: 120 + (rnd() * 300 | 0), faz: rnd() * 6, palamut: false, gizli: false, hed: null, is: null, yerde: 0, atl: null, kuyruk: 0, kac: 0, yan: 0, bak: 0 };
}
function sincapGel(zorla) {
  if (!zorla) {
    if (--sincapSayac > 0) return null;
    sincapSayac = 60 * 30;
    if (sincaplar.length >= EN_SINCAP || gece > .3 || mevsimW[3] > .5 || rnd() > .4) return null;
  }
  const aday = agaclar.filter(yetiskinAgac), mese = aday.filter(a => a.tur === T_MESE);
  if (aday.length < (zorla ? 1 : 3)) return null;
  const l = mese.length && rnd() < .6 ? mese : aday;      // çoğu zaman meşede
  const s = sincapYap(l[(rnd() * l.length) | 0]);
  sincaplar.push(s);
  return s;
}
// Yakındaki (atlanabilecek) bir ağaç: 2,5 ile 8 küp arası, tepe yüksekliği çok farklı değil
function komsuAgac(s) {
  const a = s.agac, p = agacTepe(a), l = [];
  for (const b of agaclar) {
    if (b === a || !yetiskinAgac(b)) continue;
    const u = Math.hypot(b.x - a.x, b.z - a.z);
    if (u < 2.5 || u > 9) continue;
    const q = agacTepe(b);
    if (Math.abs(q[1] - p[1]) <= 6) l.push(b);
  }
  return l.length ? l[(rnd() * l.length) | 0] : null;
}
// En yakın ağaç (kaçarken, akşam): yerdeki sincaba göre
function yakinAgac(s, enCok) {
  let iyi = null, iyiU = (enCok || 20) ** 2;
  for (const a of agaclar) { if (!yetiskinAgac(a)) continue; const u = (a.x + .5 - s.x) ** 2 + (a.z + .5 - s.z) ** 2; if (u < iyiU) { iyiU = u; iyi = a; } }
  return iyi;
}
// Gezmeye çıkacağı başka bir ağaç: 16 küp içinde, bulunduğundan başka (yoksa null)
function uzakAgac(s) {
  const l = agaclar.filter(a => a !== s.agac && yetiskinAgac(a) && (a.x + .5 - s.x) ** 2 + (a.z + .5 - s.z) ** 2 < 16 * 16);
  return l.length ? l[(rnd() * l.length) | 0] : null;
}
// Tehlike: köpek, kedi, imleç, yanına gelen köylü (oyuncu dahil)
function sincapTehlike(s) {
  if (imlec.var && !imlec.sakin && (s.x - imlec.x) ** 2 + (s.y - imlec.y) ** 2 + (s.z - imlec.z) ** 2 < 6) return true;
  for (const c of yuruyenler) {
    if (c.gizle || c.durum === D_UYU) continue;
    const r = c.tur === Y_KOPEK || c.tur === Y_KEDI ? 4.5 : c.tur === Y_KOYLU ? 2.2 : 0;
    if (r && (c.fx - s.x) ** 2 + (c.fz - s.z) ** 2 < r * r && Math.abs(c.fy - s.y) < 2.5) return true;
  }
  return false;
}
// Yerde gidilecek yer: yöne göre birkaç küp ötede basılabilir bir küp
function sincapHedef(s, enAz, enCok) {
  for (let n = 0; n < 16; n++) {
    const a = rnd() * 6.283, u = enAz + rnd() * (enCok - enAz), x = Math.floor(s.x + Math.cos(a) * u), z = Math.floor(s.z + Math.sin(a) * u), y = sincapZemin(x, z, s.y);
    if (y > 0 && Math.abs(y - s.y) <= 4) return [x + .5, y, z + .5];
  }
  return null;
}
// Palamut gömülecek yer: çimenli toprak; ağaç gövdesinden, başka gömüden biraz uzak
function gomuYeri(s) {
  for (let n = 0; n < 24; n++) {
    const a = rnd() * 6.283, u = 3 + rnd() * 6, x = Math.floor(s.x + Math.cos(a) * u), z = Math.floor(s.z + Math.sin(a) * u);
    if (x < 3 || z < 3 || x > NX - 4 || z > NZ - 4) continue;
    const ty = ustKati(x, z), i = ty * SY + z * SZ + x;
    if (g[i] !== TOPRAK || (g[i + SY] !== HAVA && !OT[g[i + SY]]) || ty + 4 >= tavan[z * NX + x]) continue;
    if (agaclar.some(o => Math.abs(o.x - x) < 2 && Math.abs(o.z - z) < 2) || gomuler.some(o => Math.abs(o.x - x) < 2 && Math.abs(o.z - z) < 2)) continue;
    return [x + .5, ty + 1, z + .5];
  }
  return null;
}
// Yerde yol (sütunlar üstünde, dört yönde; bir adımda en çok iki küp iner çıkar; ağacın tacının altından da geçer).
// [[x, y, z], …] küplerin ortası (başlangıç yok), varılamıyorsa null
function sincapYol(s, hx, hz, enCok) {
  const x0 = Math.floor(s.x), z0 = Math.floor(s.z), bas = x0 + z0 * NX, son = hx + hz * NX;
  if (bas === son) return [];
  const once = new Map([[bas, -1]]), yuk = new Map([[bas, Math.round(s.y)]]), kuyruk = [bas];
  for (let q = 0; q < kuyruk.length && q < enCok; q++) {
    const j = kuyruk[q], x = j % NX, z = (j / NX) | 0, y = yuk.get(j);
    for (let k = 0; k < 4; k++) {
      const nx = x + YON_X[k], nz = z + YON_Z[k], nj = nx + nz * NX;
      if (once.has(nj)) continue;
      const ny = sincapZemin(nx, nz, y);
      if (ny < 0 || Math.abs(ny - y) > 2) continue;
      once.set(nj, j); yuk.set(nj, ny);
      if (nj === son) { const yol = []; for (let p = nj; p !== bas; p = once.get(p)) yol.push([p % NX + .5, yuk.get(p), ((p / NX) | 0) + .5]); return yol.reverse(); }
      kuyruk.push(nj);
    }
  }
  return null;
}
// Yerde bir yere gider (yolunu bularak); varılamıyorsa false
function sincapGit(s, h, is) {
  const yol = sincapYol(s, Math.floor(h[0]), Math.floor(h[2]), 1600);
  if (!yol) return false;
  s.hed = h; s.is = is; s.yol = yol; s.durum = 'yer';
  return true;
}
// Ağaca tırmanmaya gider: önce gövdenin dibine koşar (gövdenin dört yanından varılabilenine). Varamıyorsa false
function sincapTirman(s, a) {
  if (!a) return false;
  const q0 = govdeYani(a);
  for (let k = 0; k < 4; k++) {
    const q = (q0 + k) & 3;
    const gy = sincapZemin(a.x + YON_X[q], a.z + YON_Z[q], a.y);
    if (gy < 0) continue;
    if (sincapGit(s, [a.x + .5 + YON_X[q] * .62, gy, a.z + .5 + YON_Z[q] * .62], 'tirman')) { s.agac = a; s.yan = q; return true; }
  }
  return false;
}
// Ağaca döner: istenen ağaca, olmazsa en yakınına, o da olmazsa indiği ağaca. Hiçbirine varamıyorsa false (sincap çalılığa girip gider)
function sincapDon(s, a) {
  if (sincapTirman(s, a)) return true;
  const y = yakinAgac(s);
  if (y && y !== a && sincapTirman(s, y)) return true;
  return !!(s.agac && s.agac !== a && s.agac !== y && agaclar.includes(s.agac) && sincapTirman(s, s.agac));
}
// Yerdeyken ne yapacağına karar verir: palamut toplar, gömer, (kışın) gömdüğünü arar, koklanır ya da ağaca döner. false: gidecek ağaç yok
function sincapYerKarar(s) {
  if (s.palamut) { const h = gomuYeri(s); if (h && sincapGit(s, h, 'gom')) return true; }
  if (!s.palamut && palamutlar.length && gece < .45) {
    let iyi = null, iyiU = 16 * 16;
    for (const p of palamutlar) { if (p.alan) continue; const u = (p.x - s.x) ** 2 + (p.z - s.z) ** 2; if (u < iyiU) { iyiU = u; iyi = p; } }
    if (iyi && sincapGit(s, [iyi.x, iyi.y, iyi.z], 'al')) { iyi.alan = s; s.av = iyi; return true; }
  }
  if (mevsimW[3] > .5 && gomuler.length && gece < .45 && rnd() < .5) {
    let iyi = null, iyiU = 16 * 16;
    for (const o of gomuler) { if (!o.hatir) continue; const u = (o.x + .5 - s.x) ** 2 + (o.z + .5 - s.z) ** 2; if (u < iyiU) { iyiU = u; iyi = o; } }
    if (iyi && sincapGit(s, [iyi.x + .5, iyi.y + 1, iyi.z + .5], 'bul')) { s.av = iyi; return true; }
  }
  if (s.yerde < 3 && gece < .45 && rnd() < .65) {
    for (let n = 0; n < 3; n++) { const h = sincapHedef(s, 1.5, 5); if (h && sincapGit(s, h, 'koku')) return true; }
  }
  return sincapDon(s, gece < .45 && rnd() < .5 ? uzakAgac(s) || yakinAgac(s) : yakinAgac(s));
}
function sincapAdim(s) {
  if (s.agac && (!yetiskinAgac(s.agac) || !agaclar.includes(s.agac))) {
    // Ağacı kesildi, yandı: yere atlar
    s.agac = null; s.gizli = false;
    if (s.durum === 'tepe' || s.durum === 'tir' || s.durum === 'in' || s.durum === 'atla' || s.durum === 'yuva') {
      const y = sincapZemin(Math.floor(s.x), Math.floor(s.z), s.y);
      s.y = y > 0 ? y : s.y; s.durum = 'yer'; s.hed = null; s.yol = null; s.is = null; s.t = 20;
    } else if (s.is === 'tirman') { s.hed = null; s.yol = null; s.is = null; s.t = 20; }      // tırmanmaya gittiği ağaç gitti: yeniden karar verir
  }
  if (!s.agac && (s.durum === 'tepe' || s.durum === 'tir' || s.durum === 'in' || s.durum === 'atla' || s.durum === 'yuva')) { s.durum = 'yer'; s.hed = null; s.yol = null; s.is = null; s.t = 20; s.gizli = false; }      // ağaçsız ağaç işi olmaz
  s.faz += .08;
  if (s.bak > 0) s.bak--;
  if (s.durum === 'yuva') {
    // Gece yuvasında; kışın gündüz de çoğu zaman
    if (gece < .3 && (mevsimW[3] < .5 || rnd() < .0003)) { s.gizli = false; s.durum = 'tepe'; s.t = 200; const p = agacTepe(s.agac); s.x = p[0]; s.y = p[1]; s.z = p[2]; }
    return true;
  }
  if (s.durum === 'tepe') {
    const p = agacTepe(s.agac); s.x += (p[0] - s.x) * .2; s.y += (p[1] - s.y) * .2; s.z += (p[2] - s.z) * .2;
    if (rnd() < .01) { s.yon += (rnd() - .5) * 2.5; s.bak = 30; }
    if (gece > .55 || (mevsimW[3] > .5 && gece > .2)) { s.durum = 'yuva'; s.gizli = true; return true; }
    if (--s.t > 0) return true;
    const b = komsuAgac(s);
    if (b && rnd() < .7) {
      // Ağaçtan ağaca atlar: tepeler arasında yay çizer
      const q = agacTepe(b), u = Math.hypot(q[0] - s.x, q[2] - s.z);
      s.atl = { x0: s.x, y0: s.y, z0: s.z, x1: q[0], y1: q[1], z1: q[2], n: 0, son: Math.round(26 + u * 6), tepe: Math.max(s.y, q[1]) + 1 + u * .18 };
      s.yon = Math.atan2(q[2] - s.z, q[0] - s.x); s.durum = 'atla'; s.agac = b;
      if (rnd() < .3) sesCal('sincap', .2);
      return true;
    }
    // Gövdeden iner
    s.yan = govdeYani(s.agac); s.durum = 'in'; s.t = 0;
    return true;
  }
  if (s.durum === 'atla') {
    const A = s.atl, f = ++A.n / A.son;
    s.x = A.x0 + (A.x1 - A.x0) * f; s.z = A.z0 + (A.z1 - A.z0) * f;
    s.y = A.y0 + (A.y1 - A.y0) * f + 4 * (A.tepe - Math.max(A.y0, A.y1)) * f * (1 - f);
    if (f >= 1) { s.durum = 'tepe'; s.t = 90 + (rnd() * 360 | 0); s.atl = null; olay(K_SINCAP); }
    return true;
  }
  if (s.durum === 'in' || s.durum === 'tir') {
    // Gövdede: in: başaşağı aşağı, tir: yukarı. Gövdenin yanından, kabuğa yapışık
    const a = s.agac, q = s.yan, gx = a.x + .5 + YON_X[q] * .62, gz = a.z + .5 + YON_Z[q] * .62, tepe = agacTepe(a)[1], dip = a.y;
    s.x += (gx - s.x) * .25; s.z += (gz - s.z) * .25; s.yon = Math.atan2(-YON_Z[q], -YON_X[q]);
    if (s.durum === 'in') {
      if (s.y < tepe - 2 && sincapTehlike(s)) { s.durum = 'tir'; s.kac = 1; sesCal('sincap', .35); return true; }      // aşağıda tehlike: geri tırmanır
      s.y -= s.kac ? .09 : .05;
      if (s.y <= dip) {
        s.durum = 'yer'; s.yerde = 0; s.hed = null; s.yol = null; s.is = null; s.t = 10;
        const x = a.x + YON_X[q], z = a.z + YON_Z[q], y = sincapZemin(x, z, dip);
        s.x = a.x + .5 + YON_X[q] * .9; s.z = a.z + .5 + YON_Z[q] * .9; s.y = y > 0 ? y : dip;
      }
    } else {
      s.y += s.kac ? .11 : .06;
      if (s.y >= tepe) { s.y = tepe; s.durum = 'tepe'; s.t = 120 + (rnd() * 300 | 0); s.kac = 0; }
    }
    return true;
  }
  if (s.durum === 'kaz') {
    s.faz += .4;
    if ((s.t % 14) === 0) for (let q = 0; q < 2; q++) tozEkle(T_KIRINTI, s.x + Math.cos(s.yon) * .2, s.y + .05, s.z + Math.sin(s.yon) * .2, (rnd() - .5) * .05, .04 + rnd() * .03, (rnd() - .5) * .05, 35, .05, KR_TOPRAK);
    if ((s.t % 40) === 0) sesCal('kaz', .12);
    if (--s.t > 0) return true;
    const x = Math.floor(s.x), z = Math.floor(s.z), ty = ustKati(x, z);
    if (s.is === 'gom' && s.palamut) {
      s.palamut = false;
      if (gomuler.length < EN_GOMU && g[ty * SY + z * SZ + x] === TOPRAK && Math.abs(ty + 1 - s.y) < 1.5) gomuler.push({ x, y: ty, z, yeni: 60 * 50, hatir: rnd() < .5 });      // yarısının yerini hatırlar
      olay(K_SINCAP);
    } else if (s.is === 'bul' && s.av) { const n = gomuler.indexOf(s.av); if (n >= 0) gomuler.splice(n, 1); s.yedi = 120; }
    s.is = null; s.av = null; s.hed = null; s.yol = null; s.durum = 'yer'; s.t = s.yedi ? 120 : 20; s.yerde++;
    return true;
  }
  // Yerde
  if (!s.kac && sincapTehlike(s)) {
    s.kac = 1; sesCal('sincap', .35);
    if (s.av && s.av.alan === s) s.av.alan = null;
    s.av = null; s.yedi = 0;
    if (!sincapDon(s, yakinAgac(s))) return false;
  }
  if (s.yedi > 0) { s.yedi--; s.faz += .3; return true; }      // ön ayaklarıyla tutup yer
  if (!s.hed) {
    if (--s.t > 0) return true;
    if (!sincapYerKarar(s)) return false;      // gidecek ağaç yok: çalılığa girip gider (yenisi gelir)
  }
  // Yolu izler: ara noktalar küplerin ortası; sonra hedefin kendisi
  const ara = s.yol && s.yol.length, p = ara ? s.yol[0] : s.hed, dx = p[0] - s.x, dz = p[2] - s.z, u = Math.hypot(dx, dz);
  if (ara && u < .15) { s.yol.shift(); return true; }
  if (!ara && u < .1) {
    const is = s.is;
    s.hed = null; s.is = null; s.yol = null;
    if (is === 'tirman') { if (s.agac) s.durum = 'tir'; else s.t = 20; return true; }
    if (is === 'al') {
      const q = s.av, n = palamutlar.indexOf(q);
      if (n >= 0 && q.alan === s) { palamutlar.splice(n, 1); s.palamut = true; sesCal('kemir', .15); }
      s.av = null; s.t = 30; s.yerde++;
      return true;
    }
    if (is === 'gom' || is === 'bul') { s.is = is; s.durum = 'kaz'; s.t = 150; return true; }
    s.t = 50 + (rnd() * 90 | 0); s.bak = 40; s.yerde++;      // koku: durur, burnunu oynatır
    return true;
  }
  s.yon = Math.atan2(dz, dx);
  const hiz = s.kac || gece > .45 ? .085 : .05, dy = p[1] - s.y;
  let ad = Math.min(hiz, u);
  if (dy > .03) { s.y += Math.min(.14, dy); if (dy > .3) ad *= .15; }      // çıkarken önce sıçrar
  else if (dy < -.03 && u < .55) s.y += Math.max(-.18, dy);      // inerken basamağın kenarını geçince düşer
  s.x += dx / u * ad; s.z += dz / u * ad; s.faz += .5;
  return true;
}
// Güzün meşelerin altına palamut düşer; mevsim geçince yerdekiler kaybolur
function palamutAdim() {
  if (++palamutSayac < 240) return;
  palamutSayac = 0;
  if (mevsimW[2] > .5 && gece < .4) {
    if (palamutlar.length >= EN_PALAMUT) return;
    const meseler = agaclar.filter(a => a.tur === T_MESE && yetiskinAgac(a));
    if (!meseler.length) return;
    const a = meseler[(rnd() * meseler.length) | 0];
    if (palamutlar.filter(p => p.a === a).length >= 3) return;
    const ac = rnd() * 6.283, u = 1.5 + rnd() * 2, x = Math.floor(a.x + .5 + Math.cos(ac) * u), z = Math.floor(a.z + .5 + Math.sin(ac) * u);
    const y = sincapZemin(x, z, a.y);
    if (y > 0 && g[(y - 1) * SY + z * SZ + x] !== KUM) palamutlar.push({ x: x + .2 + rnd() * .6, y, z: z + .2 + rnd() * .6, a, yon: rnd() * 6.283, alan: null });
  } else if (palamutlar.length && mevsimW[2] < .3 && rnd() < .5) { const p = palamutlar.shift(); if (p.alan) p.alan.av = null; }
}
// Baharda unutulan palamutlar filizlenir (yer varsa meşe fidanı olur); yaz gelince kalanlar çürür
function gomuAdim() {
  for (const o of gomuler) if (o.yeni > 0) o.yeni--;
  if (++gomuSayac < 300) return;
  gomuSayac = 0;
  if (mevsimW[0] > .5) {
    for (let n = gomuler.length - 1; n >= 0; n--) {
      if (rnd() > .012) continue;
      const o = gomuler[n], ty = ustKati(o.x, o.z);
      gomuler.splice(n, 1);
      if (g[ty * SY + o.z * SZ + o.x] !== TOPRAK || Math.abs(ty - o.y) > 1) continue;
      if (agacDik(o.x, ty + 1, o.z, 0, 3, 0, T_MESE) === '') olay(K_PALAMUT);
    }
  } else if (mevsimW[1] > .5 && gomuler.length && rnd() < .3) gomuler.shift();
}
function sincaplarAdim() {
  sincapGel(false);
  for (let n = sincaplar.length - 1; n >= 0; n--) if (!sincapAdim(sincaplar[n])) sincaplar.splice(n, 1);
  palamutAdim();
  gomuAdim();
}
const gomuKayit = () => gomuler.map(o => [o.x, o.y, o.z, o.hatir ? 1 : 0]);
function gomuYukle(a) {
  gomuler = (Array.isArray(a) ? a : []).filter(o => Array.isArray(o) && o.length >= 3 && o.slice(0, 3).every(Number.isFinite) && o[0] >= 1 && o[0] < NX - 1 && o[1] >= 1 && o[1] < NY - 1 && o[2] >= 1 && o[2] < NZ - 1)
    .slice(0, EN_GOMU).map(o => ({ x: o[0] | 0, y: o[1] | 0, z: o[2] | 0, yeni: 0, hatir: o[3] === 1 }));
}
