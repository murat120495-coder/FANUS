/* ---------- 1.6: Sıcak hava balonu ----------
   Yeni adada bir tepede durur (Eşyalar'da da var). Oynarken yanına gidip E ile binilir: balon eşya olmaktan çıkar, sepetinde seninle uçar.
   Boşluk tuşu ateşi yakar, balon ısınıp yükselir; bırakınca yavaş yavaş soğur, iner; Shift havasını boşaltır, daha çabuk iner.
   Yükseldikçe rüzgâr balonu sürükler; W A S D ile biraz yön verirsin. Fanusun camına, ağaçlara, çatılara değince durur, kayar.
   Suyun üstüne inilmez; karaya oturunca E ile inersin, balon indiğin yerde kalır. Altından geçtiğin köylüler el sallar.
   balon: { k, sahip, x, y (sepetin tabanı), z, vx, vy, vz, isi (0–1), alev, yerde, zemin, eski (bindiği yerdeki eşya), binis (bindiğin küp) } */
// Zarfın sınandığı yükseklikler ve yarıçaplar: çizilen zarfa göre (sepetin 2,15 küp üstünde başlar). 1.6.1: eskiden en altta, iplerin
// hizasında olmayan geniş bir halka sınanıyordu; balon iki küp ötedeki bir basamağa takılıp hiç yükselemiyordu.
const BALON_RUZGAR = .016, BALON_ZARF = [[2.3, .45], [2.7, .9], [3.2, 1.3], [3.8, 1.65], [4.65, 1.8], [5.4, 1.6], [6, 1.15]];
let balonIpucu = false;
// Balonun bu konumda bir engele değip değmediği: sepet (köşeleri, içindeki kişiyle iki küp) ve zarf (çember boyunca noktalar).
// Fanusun dışı da engeldir; yapraklar engel değildir (balon dalların arasından sıyrılır).
const balonBos = (px, py, pz) => {
  const cx = Math.floor(px), cy = Math.floor(py), cz = Math.floor(pz);
  if (cx < 1 || cx > NX - 2 || cy < 1 || cy > NY - 2 || cz < 1 || cz > NZ - 2) return false;
  const i = cy * SY + cz * SZ + cx;
  return ic[i] === 1 && (!DOLU[g[i]] || g[i] === YAPRAK);
};
// Sepet (köşeleri, içindeki kişiyle iki küp) ya da zarfın tepesi bir engelde mi (fanusun dışı da engel): bunlara hiç girilmez
function balonSert(x, y, z) {
  for (const dy of [.05, .9, 1.8]) for (const [ox, oz] of [[-.36, -.36], [.36, -.36], [-.36, .36], [.36, .36]]) if (!balonBos(x + ox, y + dy, z + oz)) return true;
  return !balonBos(x, y + 7, z);      // zarfın tepesi (6,45) camın altında kalsın
}
// Zarfın kaç noktası bir engelde (0: değmiyor)
function balonZarfDeger(x, y, z) {
  let n = 0;
  for (const [h, r] of BALON_ZARF) for (let q = 0; q < 8; q++) { const a = q * .7854; if (!balonBos(x + Math.cos(a) * r, y + h, z + Math.sin(a) * r)) n++; }
  return n;
}
function balonDeger(x, y, z) { return balonSert(x, y, z) || balonZarfDeger(x, y, z) > 0; }
// 1.6.1: Balon yeni yere geçebilir mi: sepet ve tepe hiç değmez; zarf ya hiç değmez ya da şimdikinden fazla değmez
// (sıkışık bir yere konmuş balon böylece takılı kalmaz, oradan sıyrılır; ama yeni bir engelin içine girmez).
const balonGecer = (b, x, y, z, simdi) => !balonSert(x, y, z) && balonZarfDeger(x, y, z) <= simdi;
// Sepetin altındaki zemin: oturulabilir (dolu, su değil) en yüksek küpün üstü; altı suysa ya da çok aşağıdaysa -1
function balonZemin(x, y, z) {
  let en = -1;
  for (const [ox, oz] of [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3], [0, 0]]) {
    const cx = Math.floor(x + ox), cz = Math.floor(z + oz);
    for (let cy = Math.min(NY - 2, Math.floor(y + .5)); cy >= Math.max(1, Math.floor(y) - 1); cy--) {
      const t = g[cy * SY + cz * SZ + cx];
      if (t === SU) return -1;
      if (DOLU[t]) { if (cy + 1 > en) en = cy + 1; break; }
    }
  }
  return en;
}
function balonBin(o) {
  const k = kontrol, c = k.c;
  if (k.otur) yonetKalk();
  k.olta = null;
  // 1.6.1: binince hava biraz ılık (kaldırmaya yakın): Boşluk'a basınca balon hemen kalkar
  const b = { k: o.k, sahip: o.sahip, x: o.x + .5, y: o.y, z: o.z + .5, vx: 0, vy: 0, vz: 0, isi: .4, alev: 0, yerde: true, zemin: o.y, faz: rnd() * 6, eski: [o.x, o.y, o.z, o.yon], binis: [c.x, c.y, c.z], uzak0: k.uzak, olay: false, selamT: 0 };
  b.ox = b.gx = b.x; b.oy = b.gy = b.y; b.oz = b.gz = b.z;
  nesneKaldir(o);
  k.balon = b; k.vy = 0; k.bas = 0; k.is = 0; k.yerde = true;
  if (!k.birinci) k.uzak = Math.max(k.uzak, 9.5);      // balon bütünüyle görünsün
  k.bakE = Math.max(k.bakE, -.15);
  balonOtur(k, c);
  k.ox = k.px; k.oy = k.sy; k.oz = k.pz;
  sesCal('al', .5); yonetYaz();
  if (!balonIpucu) { balonIpucu = true; bildir('Balondasın. Boşluk ateşi yakar, balon yükselir; bırakınca yavaş yavaş iner, Shift daha çabuk indirir. Rüzgâr seni sürükler, W A S D ile biraz yön verirsin. Karaya inince E ile inersin.', 'Sıcak hava balonu'); }
}
// Köylü sepette ayakta durur; konumu balonla birlikte gider
function balonOtur(k, c) {
  const b = k.balon;
  k.px = b.x; k.pz = b.z; k.py = k.sy = b.y + .14;
  c.x = sinirla(Math.floor(k.px), 1, NX - 2); c.z = sinirla(Math.floor(k.pz), 1, NZ - 2); c.y = sinirla(Math.floor(k.py + .5), 1, NY - 2);
  c.kosar = 0; c.durum = D_DUR; c.poz = null; c.pozO = null;
}
function balonAdim(k, c, t) {
  const b = k.balon;
  b.ox = b.x; b.oy = b.y; b.oz = b.z;
  const ates = !!t.bosluk, bosalt = !!t.Shift;
  b.isi = sinirla(b.isi + (ates ? .0065 : -.0021) - (bosalt ? .006 : 0), 0, 1);
  b.alev = ates ? Math.min(1, b.alev + .25) : Math.max(0, b.alev - .12);
  if (ates && (ctik % 22) === 0) sesCal('alev', .35);
  // Kaldırma: ısınan hava balonu kaldırır, soğuyan indirir; hava direnci hızı sönümler
  b.vy += (b.isi - .45) * .0032 - b.vy * .035;
  b.vy = sinirla(b.vy, -.055, .045);
  // Rüzgâr: yerden yükseldikçe güçlenir, yönü ağır ağır döner. W A S D bakış yönüne göre hafifçe iter (havadayken).
  const yuk = Math.max(0, b.y - b.zemin), ra = RUZGAR_A + Math.sin(ctik * .0006) * .7, rh = BALON_RUZGAR * Math.min(1, yuk / 7);
  const ileri = (t.w || t.ArrowUp ? 1 : 0) - (t.s || t.ArrowDown ? 1 : 0), yan = (t.d ? 1 : 0) - (t.a ? 1 : 0), cy = Math.cos(k.bakY), sy = Math.sin(k.bakY);
  if (!b.yerde) {
    b.vx += (Math.cos(ra) * rh - b.vx) * .015 + (cy * ileri - sy * yan) * .0011;
    b.vz += (Math.sin(ra) * rh - b.vz) * .015 + (sy * ileri + cy * yan) * .0011;
  } else { b.vx *= .7; b.vz *= .7; }
  const hs = Math.hypot(b.vx, b.vz);
  if (hs > .055) { b.vx *= .055 / hs; b.vz *= .055 / hs; }
  // Yatayda: engele değerse o yönde durur (öbür yönde kayar)
  let simdi = balonZarfDeger(b.x, b.y, b.z);
  if (b.vx && balonGecer(b, b.x + b.vx, b.y, b.z, simdi)) b.x += b.vx; else { if (Math.abs(b.vx) > .02) sesCal('kaz', .15); b.vx *= -.2; }
  simdi = balonZarfDeger(b.x, b.y, b.z);
  if (b.vz && balonGecer(b, b.x, b.y, b.z + b.vz, simdi)) b.z += b.vz; else { if (Math.abs(b.vz) > .02) sesCal('kaz', .15); b.vz *= -.2; }
  simdi = balonZarfDeger(b.x, b.y, b.z);
  // Dikeyde: yukarıda cama, çatıya değince durur; aşağıda zemine oturur (suya inilmez, suyun biraz üstünde kalır)
  const ny = b.y + b.vy;
  let takildi = false;
  if (b.vy > 0) {
    if (balonGecer(b, b.x, ny, b.z, simdi)) { b.y = ny; b.yerde = false; } else { b.vy = 0; takildi = true; }
  } else {
    const z0 = balonZemin(b.x, b.y, b.z);
    if (z0 >= 0 && ny <= z0) { b.y = z0; b.vy = 0; if (!b.yerde && b.y < b.oy + .01) { b.yerde = true; b.zemin = z0; sesCal('adim', .4); } }
    else if (z0 < 0 && suUstunde(b.x, ny, b.z)) { b.vy = Math.max(0, b.vy); b.yerde = false; }
    else if (balonGecer(b, b.x, ny, b.z, simdi)) { b.y = ny; b.yerde = false; }
    else b.vy = 0;
  }
  // 1.6.1: Ateş yanıyor, balon ısındı ama yerden kalkamıyorsa (üstünde çatı, dal, gövde) neden kalkmadığı bir kez söylenir
  b.takili = takildi && b.y - b.zemin < 3 && b.isi > .6 ? (b.takili || 0) + 1 : 0;      // yerin yakınında (fanusun tepesindeki cam değil)
  if (b.takili > 90 && !b.uyardi) { b.uyardi = true; bildir('Balon burada yükselemiyor: üstü kapalı. İnip balonu açık bir yere taşı (Eşya aracıyla).', 'Sıcak hava balonu'); }
  if (b.yerde && b.vy > .002) b.yerde = false;
  if (!b.yerde && b.y - b.zemin > 5 && !b.olay) { b.olay = true; olay(K_BALON); }
  // Altından geçtiği köylüler başlarını kaldırıp el sallar
  if (!b.yerde && ++b.selamT >= 40) {
    b.selamT = 0;
    for (const q of yuruyenler) {
      if (q === c || q.tur !== Y_KOYLU || q.durum === D_UYU || q.kontrollu || q.selam > 0 || q.fy > b.y - 1.5) continue;
      if ((q.fx - b.x) ** 2 + (q.fz - b.z) ** 2 > 12 * 12 || rnd() > .35) continue;
      q.selam = 110; if (!q.poz) q.yon = Math.atan2(b.z - q.fz, b.x - q.fx);
      if (rnd() < .3) sesCal('selam', .3, q.renk);
    }
  }
  b.faz += .02;
  balonOtur(k, c);
  c.fyon += ((k.birinci ? k.bakY : c.fyon) - c.fyon) * .2;
}
// Sepetin altı su mu (suyun hemen üstünde)
function suUstunde(x, y, z) {
  const cx = Math.floor(x), cz = Math.floor(z);
  for (let cy = Math.floor(y + .3); cy >= Math.floor(y) - 1; cy--) { if (cy < 1) break; const t = g[cy * SY + cz * SZ + cx]; if (t === SU) return true; if (DOLU[t]) return false; }
  return false;
}
// Balonun indiği yerde köylünün çıkacağı yer: sepetin dört yanından birinde ayakta durulabilen boşluk
function balonInis(b) {
  for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    for (const oy of [0, 1, -1]) {
      const x = Math.floor(b.x) + ox, z = Math.floor(b.z) + oz, y = Math.round(b.y) + oy;
      if (x < 1 || x > NX - 2 || z < 1 || z > NZ - 2 || y < 2 || y > NY - 3) continue;
      const alt = g[(y - 1) * SY + z * SZ + x];
      if (!DOLU[alt] || alt === LAV || alt === ESYA || !yonetBos(x + .5, y, z + .5, 2, false)) continue;
      return [x + .5, y, z + .5];
    }
  }
  return null;
}
// Balonu bulunduğu yere eşya olarak koyar (sığmazsa bir küp yana; o da olmazsa bindiği yere)
function balonBirak(b) {
  const x0 = Math.floor(b.x), z0 = Math.floor(b.z), y0 = Math.round(b.y);
  for (const [ox, oz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) for (const oy of [0, 1, -1]) {
    const x = x0 + ox, z = z0 + oz, y = y0 + oy;
    if (nesneSigar(b.k, x, y, z, b.eski[3]) && DOLU[g[(y - 1) * SY + z * SZ + x]]) { const o = nesneKoy(b.k, x, y, z, b.eski[3], b.sahip); if (o) return o; }
  }
  let o = nesneKoy(b.k, b.eski[0], b.eski[1], b.eski[2], b.eski[3], b.sahip);
  if (!o) { o = { k: b.k, x: b.eski[0], y: b.eski[1], z: b.eski[2], yon: b.eski[3], sahip: b.sahip }; nesneler.push(o); kirli = true; }      // yeri dolmuş: yine de kaybolmasın
  return o;
}
function balonIn(p) {
  const k = kontrol, c = k.c, b = k.balon;
  balonBirak(b);
  k.balon = null;
  k.px = p[0]; k.py = k.sy = p[1]; k.pz = p[2]; k.vy = 0; k.bas = 0; k.yerde = true;
  k.uzak = Math.min(k.uzak, b.uzak0);
  c.poz = null; c.durum = D_GEZ;
  sesCal('birak', .5); yonetYaz();
}
// Yönetimden çıkarken balondaysa: yerdeyse olduğu yere konur, köylü yanına iner; havadaysa bindiği yere döner
function balonBitir(k, c) {
  const b = k.balon, p = b.yerde ? balonInis(b) : null;
  if (p) balonBirak(b);
  else { const o = nesneKoy(b.k, b.eski[0], b.eski[1], b.eski[2], b.eski[3], b.sahip) || (() => { const q = { k: b.k, x: b.eski[0], y: b.eski[1], z: b.eski[2], yon: b.eski[3], sahip: b.sahip }; nesneler.push(q); kirli = true; return q; })(); void o; }
  const q = p || [b.binis[0] + .5, b.binis[1], b.binis[2] + .5];
  k.balon = null;
  k.px = q[0]; k.py = k.sy = q[1]; k.pz = q[2];
  c.fx = k.px; c.fy = k.py; c.fz = k.pz;
}
// Uçan balonun çizimi: eşyanın kutuları balonun yerinde; zarf hafifçe salınır, ateş yanarken brülörden alev çıkar
function balonCiz(b, zs) {
  const s = Math.sin(zs * .9 + b.faz) * .03, x0 = b.gx - .5, z0 = b.gz - .5, y0 = b.gy;
  esyaKutular(b.k, x0, y0, z0, b.eski[3], (cx, cy, cz, hx, hy, hz, r, gg, bl, isi, mat) => {
    const yuk = cy - y0, k = yuk > 2 ? s * (yuk - 2) * .25 : 0;      // zarf rüzgârda biraz yatar
    KD(cx + k, cy, cz + k * .6, hx, 0, 0, 0, hy, 0, 0, 0, hz, r, gg, bl, isi, mat);
  });
  if (b.alev > .05) {
    const a = b.alev, t = Math.sin(zs * 23) * .03;
    KD(b.gx, y0 + 1.62 + .1 * a, b.gz, .07 * a, 0, 0, 0, .14 * a + t, 0, 0, 0, .07 * a, 255, 176, 64, 255, 0);
    KD(b.gx, y0 + 1.55 + .05 * a, b.gz, .045 * a, 0, 0, 0, .08 * a, 0, 0, 0, .045 * a, 255, 236, 170, 255, 0);
  }
}
