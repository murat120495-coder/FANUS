/* ---------- Köylüler, koyunlar, tavuklar, köpek ve kuşlar ---------- */
const Y_KOYLU = 0, Y_KOYUN = 1, Y_TAVUK = 2, Y_KOPEK = 3, Y_INEK = 4, Y_AT = 5, Y_KEDI = 6, Y_TAVSAN = 7;      // köpek (1.0): oyuncunun dostu; inek, at, kedi (1.1); tavşan (1.5)
const Y_AD = ['köylü', 'koyun', 'tavuk', 'köpek', 'inek', 'at', 'kedi', 'tavşan'], Y_BOY = [2, 1, 1, 1, 2, 2, 1, 1], Y_ADIM = [24, 34, 16, 11, 40, 20, 17, 15];
const HAYVAN_SES = ['selam', 'mee', 'git', 'hav', 'mo', 'kisne', 'miyav', 'pit'];
const D_GEZ = 0, D_DUR = 1, D_OTUR = 2, D_UYU = 3, D_OLTA = 4, D_OTLA = 5, D_KONUS = 6, D_CALIS = 7, D_KALE = 8, D_YUZ = 9, D_GUNES = 10;      // 1.5: kumdan kale, yüzme, güneşlenme
// Yaş (saniyede 60 adım sayılır): köylü çocuğu sekiz dakikada büyür; kuzu beş, civciv dört dakikada.
const YAS_ERGEN = 60 * 60 * 8, YAS_YASLI = 60 * 60 * 70, YAS_YAVRU = [YAS_ERGEN, 60 * 60 * 5, 60 * 60 * 4, 60 * 60 * 3, 60 * 60 * 6, 60 * 60 * 6, 60 * 60 * 3, 60 * 60 * 3];
const cocukMu = c => c.tur === Y_KOYLU && c.yas < YAS_ERGEN;
const yurAdimi = c => cocukMu(c) ? 19 : c.itfaiye ? 12 : c.tur === Y_TAVSAN && c.urk > 0 ? 8 : Y_ADIM[c.tur];      // 1.5: kaçan tavşan iki kat hızlı      // çocuklar daha çevik; 1.4: yangına koşan köylü iki kat hızlı
const yurGecer = t => t === HAVA || OT[t] === 1 || t === BUHAR;
// Oyuncunun kendi karakteri (c.ben): köylülerden ayrıdır. Köyün nüfusuna, evlerine, ailelerine karışmaz; yaşlanmaz, yönetilmezken bıraktığın yerde bekler.
const benBul = () => { for (const c of yuruyenler) if (c.ben) return c; return null; };
// Bu küpte ayakta durulur mu: kendisi (ve boyu ikiyse üstü) boş, altı sağlam
function durulur(i, boy) {
  if (!ic[i] || !yurGecer(g[i])) return false;
  if (boy > 1 && !yurGecer(g[i + SY])) return false;
  const a = g[i - SY];
  return DOLU[a] === 1 && a !== LAV && a !== KOR && a !== ESYA && a !== YAPRAK && a !== KAPI;      // kapının, çit kapısının üstüne çıkılmaz
}
// Sütunda, verilen yüksekliğe yakın durulacak küp
function yerBul(x, z, yRef, boy) {
  if (x < 1 || x > NX - 2 || z < 1 || z > NZ - 2) return -1;
  for (let y = Math.min(NY - 3, yRef + 3); y >= Math.max(1, yRef - 8); y--) { const i = y * SY + z * SZ + x; if (durulur(i, boy)) return i; }
  return -1;
}
// 1.5: başının üstünde (dört küp içinde) doğal küp var mı: mağaranın içi, yamacın altı
const ortulu = (i, boy) => { for (let k = boy; k < boy + 5; k++) { const j = i + k * SY; if (j >= N) return false; if (DOGAL[g[j]]) return true; } return false; };
// Yürüyerek geçilebilen komşu: düz, bir basamak yukarı, bir ya da iki basamak aşağı (doğal örtünün altına iki basamak inilmez: mağarada geri çıkılamaz, köylü orada kapalı kalırdı)
let yolTirman = false;      // 1.6: sıkışan (iki küplük basamağın altında kalan) köylü iki küp tırmanabilir
function yurKomsu(i, boy, q) {
  const n = i + YAN[q];
  if (!ic[n] && !ic[n - SY] && !ic[n + SY]) return -1;
  if (durulur(n, boy)) return n;
  if (durulur(n + SY, boy) && yurGecer(g[i + SY * boy])) return n + SY;
  if (yolTirman && durulur(n + 2 * SY, boy) && !ortulu(n + 2 * SY, boy) && yurGecer(g[i + SY * boy]) && yurGecer(g[i + SY * (boy + 1)])) return n + 2 * SY;      // örtünün altına (mağarada bir sekiye) tırmanılmaz: oradan inilemez
  if (yurGecer(g[n]) && (boy < 2 || yurGecer(g[n + SY]))) {
    if (durulur(n - SY, boy)) return n - SY;
    if (yurGecer(g[n - SY]) && n - 2 * SY > 0 && durulur(n - 2 * SY, boy) && !ortulu(n - 2 * SY, boy)) return n - 2 * SY;
  }
  return -1;
}
// Genişlik öncelikli yol arama. yakin: hedefin kendisine girilemiyorsa bitişiğine varmak yeter.
const yolIz = new Int32Array(N), yolAta = new Int32Array(N), yolKuyruk = new Int32Array(20000);
let yolNesil = 0;
function yolBul(bas, hedefI, boy, yakin, enCok) {
  if (bas === hedefI) return [];
  yolNesil++;
  let ilk = 0, son = 0, bulunan = -1;
  const hx = hedefI % NX, hz = ((hedefI / NX) | 0) % NZ, hy = (hedefI / SY) | 0, d0 = rs() & 3, sinir = enCok || 3200, kSinir = enCok ? 20000 : 5000;      // 1.6: postacı, bekçi köyün öbür ucuna gider (uzun yol)
  yolKuyruk[son++] = bas; yolIz[bas] = yolNesil; yolAta[bas] = -1;
  while (ilk < son && ilk < sinir) {
    const i = yolKuyruk[ilk++];
    if (i === hedefI) { bulunan = i; break; }
    if (yakin) { const x = i % NX, z = ((i / NX) | 0) % NZ, y = (i / SY) | 0; if (Math.abs(x - hx) + Math.abs(z - hz) === 1 && Math.abs(y - hy) <= 1) { bulunan = i; break; } }
    for (let q = 0; q < 4; q++) {
      const n = yurKomsu(i, boy, (q + d0) & 3);
      if (n > 0 && yolIz[n] !== yolNesil && son < kSinir) { yolIz[n] = yolNesil; yolAta[n] = i; yolKuyruk[son++] = n; }
    }
  }
  if (bulunan < 0) return null;
  const yol = [];
  for (let i = bulunan; i !== bas && i >= 0; i = yolAta[i]) yol.push(i);
  return yol.reverse();
}
// 1.4: Köylünün yürüyerek varabileceği, kosul(i) tutan en yakın küpe yol (yoksa null; zaten oradaysa boş dizi)
function yolAra(c, kosul) {
  const bas = yurI(c), boy = Y_BOY[c.tur], d0 = rs() & 3;
  yolNesil++;
  let ilk = 0, son = 0, bulunan = -1;
  yolKuyruk[son++] = bas; yolIz[bas] = yolNesil; yolAta[bas] = -1;
  while (ilk < son && ilk < 3200) {
    const i = yolKuyruk[ilk++];
    if (kosul(i)) { bulunan = i; break; }
    for (let q = 0; q < 4; q++) {
      const n = yurKomsu(i, boy, (q + d0) & 3);
      if (n > 0 && yolIz[n] !== yolNesil && son < 5000) { yolIz[n] = yolNesil; yolAta[n] = i; yolKuyruk[son++] = n; }
    }
  }
  if (bulunan < 0) return null;
  const yol = [];
  for (let i = bulunan; i !== bas && i >= 0; i = yolAta[i]) yol.push(i);
  return yol.reverse();
}

// Köylünün kimliği: cins (0 erkek, 1 kadın), gor (yetişkin görünüşünün iki çeşidinden biri), yas, es (eşinin kimliği), anne ve baba (kimlik), dogum (bir sonraki bebeğe kalan süre).
// Renk sayısı giysinin, tenin ve saçın rengini verir. Eski kayıtlarda ve renk verilerek yapılan köylülerde cins, görünüş ve yaş da ondan çıkarılır
// (0 hasır şapkalı çiftçi, 1 başörtülü kadın, 2 yelekli genç, 3 topuzlu kadın, 4 ak sakallı, 5 çocuk).
function gorunusAta(c) {
  const r = c.renk | 0, tip = (r + ((r / 6) | 0)) % 6;
  if (c.tur !== Y_KOYLU) { c.cins = r & 1; c.gor = 0; c.yas = YAS_YAVRU[c.tur] + 1; return; }
  c.cins = tip === 1 || tip === 3 ? 1 : tip === 5 ? (r >> 3) & 1 : 0;
  c.gor = tip === 2 || tip === 3 ? 1 : tip === 4 ? (r >> 1) & 1 : 0;
  c.yas = tip === 5 ? (YAS_ERGEN * (.3 + ((r * 37) % 40) / 100)) | 0 : tip === 4 ? YAS_YASLI + 1 : YAS_ERGEN + 3600 * (1 + (r % 7));
}
function yuruyenYap(tur, x, y, z, renk) {
  const c = { tur, x, y, z, fx: x + .5, fy: y, fz: z + .5, yon: rnd() * 6.283, fyon: 0, yol: null, bekle: (rnd() * 40) | 0, durum: D_DUR, sure: 30 + (rnd() * 60 | 0), faz: rnd() * 6, renk: renk === undefined ? (rnd() * (tur === Y_KOYLU ? 48 : 6)) | 0 : renk, ev: 0, urk: 0, selam: 0, hed: null, poz: null, kontrollu: false, gizle: false, sesZ: 0,
    kimlik: yuruyenNo++, cins: 0, gor: 0, yas: 0, es: 0, anne: 0, baba: 0, dogum: 0, kalp: 0, is: null, zincir: 0 };
  gorunusAta(c);
  return c;
}
const yurI = c => c.y * SY + c.z * SZ + c.x;
function yurGit(c, hedefI, yakin, hed, enCok) {
  let yol = hedefI > 0 ? yolBul(yurI(c), hedefI, Y_BOY[c.tur], yakin, enCok) : null;
  // 1.6: art arda yol bulamayan (iki küplük basamağın altında, kumsalda sıkışmış) canlı iki küp tırmanarak dener
  if (!yol && hedefI > 0 && c.yolHata >= 3) { yolTirman = true; try { yol = yolBul(yurI(c), hedefI, Y_BOY[c.tur], yakin, enCok); } finally { yolTirman = false; } }
  if (!yol) { c.yolHata = (c.yolHata | 0) + 1; c.durum = D_DUR; c.sure = 50 + (rnd() * 80 | 0); c.hed = null; return false; }
  c.yolHata = 0; c.yol = yol; c.hed = hed || { tip: 'gez' }; c.durum = D_GEZ; c.poz = null;
  return true;
}
function rastgeleYer(c, uzak) {
  for (let n = 0; n < 6; n++) {
    const a = rnd() * 6.283, u = 3 + rnd() * uzak, i = yerBul(Math.round(c.x + Math.cos(a) * u), Math.round(c.z + Math.sin(a) * u), c.y, Y_BOY[c.tur]);
    if (i > 0 && !ortulu(i, Y_BOY[c.tur])) return i;      // 1.5: gezerken mağaraya girilmez
  }
  return -1;
}
const pozDolu = (c, p) => yuruyenler.some(o => o !== c && o.poz && Math.abs(o.poz[0] - p[0]) + Math.abs(o.poz[2] - p[2]) < .5 && Math.abs(o.poz[1] - p[1]) < 1);
// En yakın boş oturma yeri ya da yatak
function esyaAra(c, alan, uzak, sahip) {
  let iyi = null, iyiU = uzak * uzak;
  for (const o of nesneler) {
    const T = ESYA_T[o.k], yerler = alan === 'yat' ? (T.yat ? (T.yat2 ? [T.yat, T.yat2] : [T.yat]) : null) : alan === 'toplan' ? (T.toplan ? [[.5, 0, .5]] : null) : T.otur;
    if (!yerler || o.ozel || (sahip && o.sahip !== sahip)) continue;      // ozel: oyuncunun kapalı evindeki eşya (köylüler kullanmaz)
    const u = (o.x - c.x) ** 2 + (o.z - c.z) ** 2 + (o.y - c.y) ** 2 * 4;
    if (u >= iyiU) continue;
    for (const yer of yerler) { const p = nesneNokta(o, yer); if (!pozDolu(c, p)) { iyi = { o, p }; iyiU = u; break; } }
  }
  return iyi;
}
// Boş yatağı olan en yakın ev. Yatakları yetişkinler doldurur; çocuklar anne babasının evinde kalır.
// İçinde karşı cinsten, eşi olmayan biri yaşıyorsa o ev yeğlenir: aynı evi paylaşan bir erkekle bir kadın çift olur.
function evAta(c) {
  let iyi = 0, iyiU = 1e9;
  const yetiskin = c.yas >= YAS_ERGEN, es = c.es ? koyluBul(c.es) : null;
  for (const r of yapilar) {
    const kap = YAPI_T[r.k].yatak || 0;
    if (!kap) continue;
    if (es && es.ev === r.id && yuruyenler.filter(o => o !== c && o.tur === Y_KOYLU && o.ev === r.id && o.yas >= YAS_ERGEN).length < kap) { iyi = r.id; break; }      // eşinin evinde yer varsa orası
    let dolu = 0, uygun = false;
    for (const o of yuruyenler) if (o !== c && o.tur === Y_KOYLU && o.ev === r.id && o.yas >= YAS_ERGEN) { dolu++; if (!o.es && o.cins !== c.cins && !akraba(o, c)) uygun = true; }
    if (dolu >= kap && yetiskin) continue;
    const u = (r.x - c.x) ** 2 + (r.z - c.z) ** 2 - (yetiskin && uygun && !c.es ? 1200 : 0);
    if (u < iyiU) { iyiU = u; iyi = r.id; }
  }
  c.ev = iyi;
}
function koyluKarar(c) {
  if (c.itfaiye) { if (yanginIsi(c)) return; yanginBirak(c); }      // 1.4: yangın söndürüyor
  if (c.ev && !yapilar.some(r => r.id === c.ev)) c.ev = 0;
  const cocuk = c.yas < YAS_ERGEN;
  if (c.solende && solenKarar(c)) return;      // 1.2: şölen
  if (c.meslek === 'bekci' && bekciKarar(c)) return;      // 1.6: gece bekçisi gündüz uyur, gece devriye gezer
  if (c.pazarci && (gece > .45 || rnd() < .2)) c.pazarci = 0;      // 1.2: pazarcı akşam (ya da canı sıkılınca) tezgâhtan ayrılır
  else if (c.pazarci) { const r = yapilar.find(y => y.id === c.pazarci), p = r && yapiNokta(r, 'satici'); if (p && Math.abs(p[0] - c.x) + Math.abs(p[2] - c.z) <= 1) { c.durum = D_DUR; c.sure = 600 + (rnd() * 600 | 0); return; } c.pazarci = 0; }
  if (c.meslek === 'posta' && postaciKarar(c)) return;      // 1.6: postacı mektupları toplar, dağıtır
  if (mektupOkuKarar(c)) return;      // 1.6: mektubu gelen kutusuna gidip okur
  if (gece > .6) {
    if (!c.ev && !cocuk) evAta(c);
    if (c.ev) {
      const yt = cocuk ? null : esyaAra(c, 'yat', 60, c.ev);      // yataklar büyüklerin; çocuk evin içinde, yerde uyur
      if (yt && yurGit(c, yt.o.y * SY + Math.floor(yt.p[2]) * SZ + Math.floor(yt.p[0]), true, { tip: 'yat', o: yt.o, p: yt.p })) return;
      const r = yapilar.find(y => y.id === c.ev), ic_ = r && yapiNokta(r, 'ic');
      if (ic_ && yurGit(c, ic_[1] * SY + ic_[2] * SZ + ic_[0], false, { tip: 'uyu' })) return;
    }
    const at = esyaAra(c, 'toplan', 24, 0);
    if (at && (Math.abs(at.o.x - c.x) + Math.abs(at.o.z - c.z) <= 2 || yurGit(c, at.o.y * SY + at.o.z * SZ + at.o.x, true, { tip: 'isin', o: at.o }))) { if (!c.yol || !c.yol.length) { c.durum = D_OTUR; c.sure = 900; c.yon = Math.atan2(at.o.z - c.z, at.o.x - c.x); } return; }
    c.durum = D_UYU; c.sure = 1200; return;
  }
  // Yağmur yağıyorsa evi olan eve sığınır
  if (yagiyordu && c.ev && rnd() < .7) { const r = yapilar.find(y => y.id === c.ev), p = r && yapiNokta(r, 'ic'); if (p && (Math.abs(p[0] - c.x) + Math.abs(p[2] - c.z) <= 2 || yurGit(c, p[1] * SY + p[2] * SZ + p[0], false))) { if (!c.yol || !c.yol.length) { c.durum = D_DUR; c.sure = 240; } return; } }
  if (gramofonCalan && gece < .7 && rnd() < ((gramofonCalan.x - c.x) ** 2 + (gramofonCalan.z - c.z) ** 2 < 16 ? .95 : .7) && dansKarar(c)) return;      // 1.2: plak çalıyorsa dansa
  if (cocuk) { cocukKarar(c); return; }
  if (plajGunu() && rnd() < .3 && plajIsi(c)) return;      // 1.5: yazın plaja
  // Tarla işi: biçilecek ekin, ekilecek toprak varsa önce o. Tarlaya giden köylü art arda birkaç küp işler (zincir).
  if (!yagiyordu && rnd() < (nOlgun || nBosTarla ? .6 : .4)) { c.zincir = 3; if (tarlaIsi(c)) return; c.zincir = 0; }
  if (rnd() < .12 && firinIsi(c)) return;      // 1.2: fırında ekmek
  if (rnd() < .06 && pazarciIsi(c)) return;      // 1.2: pazar tezgâhında satıcı
  const s = rnd();
  if (s < .26) { yurGit(c, rastgeleYer(c, 13), false); return; }
  if (s < .4) { const ot = esyaAra(c, 'otur', 24, 0); if (ot && yurGit(c, ot.o.y * SY + Math.floor(ot.p[2]) * SZ + Math.floor(ot.p[0]), true, { tip: 'otur', o: ot.o, p: ot.p })) return; }
  else if (s < .55) {
    // Balık tutmaya: varsa iskelenin ucuna, yoksa kıyıda bir yere
    for (const r of yapilar) { const p = yapiNokta(r, 'olta'); if (p && rnd() < .7 && !yuruyenler.some(o => o !== c && o.x === p[0] && o.z === p[2]) && yurGit(c, p[1] * SY + p[2] * SZ + p[0], false, { tip: 'olta' })) return; }
    for (let n = 0; n < 8; n++) {
      const i = rastgeleYer(c, 16);
      if (i < 0) continue;
      for (let q = 0; q < 4; q++) if (g[i + YAN[q] - SY] === SU && !(d[i + YAN[q] - SY] & 4) && g[i + YAN[q]] === HAVA) { if (yurGit(c, i, false, { tip: 'olta', q })) return; break; }      // yağmurun bıraktığı ince suda balık tutulmaz
    }
  } else if (s < .61) { if (yurGit(c, rastgeleYer(c, 9), false, { tip: 'ek' })) return; }
  else if (s < .78) {
    // Sohbet: eşi yakındaysa önce onunla
    let o = null, u = 400;
    for (const k of yuruyenler) if (k !== c && k.tur === Y_KOYLU && (k.durum === D_DUR || k.durum === D_GEZ) && !k.kontrollu && !(k.dans > 0)) { const e = ((k.x - c.x) ** 2 + (k.z - c.z) ** 2) * (k.kimlik === c.es ? .25 : 1); if (e < u) { u = e; o = k; } }
    if (o && yurGit(c, yurI(o), true, { tip: 'konus', o })) return;
  } else if (s < .86 && c.ev) { const r = yapilar.find(y => y.id === c.ev), p = r && yapiNokta(r, 'ic'); if (p && yurGit(c, p[1] * SY + p[2] * SZ + p[0], false)) return; }
  c.durum = D_DUR; c.sure = 90 + (rnd() * 200 | 0);
}
function hayvanKarar(c) {
  if (gece > .6) { if (ahiraGit(c)) return; c.durum = D_UYU; c.sure = 900; return; }      // 1.1: ahır varsa gece oraya girer
  const s = rnd();
  // Yavru annesinden uzaklaşmaz
  if (c.yas < YAS_YAVRU[c.tur] && c.anne && s < .55) {
    const a = yuruyenler.find(o => o.kimlik === c.anne);
    if (a && Math.abs(a.x - c.x) + Math.abs(a.z - c.z) > 2 && yurGit(c, yurI(a), true)) return;
  }
  if (s < .6) {
    for (let n = 0; n < 5; n++) { const i = rastgeleYer(c, c.tur === Y_KOYUN || c.tur === Y_INEK ? 8 : c.tur === Y_AT ? 11 : 5); if (i > 0 && (g[i - SY] === TOPRAK || n > 2)) { if (yurGit(c, i, false, { tip: 'otla' })) return; } }
  }
  if (rnd() < .05) sesCal(HAYVAN_SES[c.tur], .22, c.renk);
  if (s < .8 && g[yurI(c) - SY] === TOPRAK) { c.durum = D_OTLA; c.sure = 120 + (rnd() * 240 | 0); return; }
  c.durum = D_DUR; c.sure = 60 + (rnd() * 160 | 0);
}
// Yolun sonuna varınca ne yapacak
function yurVardi(c) {
  const h = c.hed;
  c.hed = null;
  if (!h) return;
  if (h.tip === 'otur' || h.tip === 'yat') {
    if (!nesneler.includes(h.o) || pozDolu(c, h.p)) return;
    c.poz = h.p; c.pozO = h.o; c.yon = oturYon(h.o, h.tip);
    if (h.tip === 'yat') { c.durum = D_UYU; c.sure = 99999; olay(K_UYKU); } else { c.durum = D_OTUR; c.sure = 500 + (rnd() * 900 | 0); if (h.plaj) { c.sure += 700; olay(K_PLAJ); } }      // 1.5: plajda şezlongda
  } else if (h.tip === 'uyu') { c.durum = D_UYU; c.sure = 99999; }
  else if (h.tip === 'isin') { c.durum = D_OTUR; c.sure = 900; if (nesneler.includes(h.o)) c.yon = Math.atan2(h.o.z - c.z, h.o.x - c.x); }
  else if (h.tip === 'olta') {
    const i = yurI(c);
    const derinSu = j => g[j] === SU && !(d[j] & 4);
    for (let q = 0; q < 4; q++) { const n = i + YAN[q]; if (derinSu(n - SY) || derinSu(n - 2 * SY) || derinSu(n)) { c.yon = Math.atan2(YON_Z[q], YON_X[q]); c.durum = D_OLTA; c.sure = 800 + (rnd() * 1000 | 0); olay(K_OLTA); return; } }
  } else if (h.tip === 'ek') {
    const i = yurI(c) + YAN[rs() & 3];
    if (sayBitki < EN_BITKI * .8 && g[i] === HAVA && g[i - SY] === TOPRAK) { g[i] = TOHUM; d[i] = 0; kirli = true; uyandir(); }
    c.durum = D_OTLA; c.sure = 90;
  } else if (h.tip === 'konus') {
    const o = h.o;
    if (yuruyenler.includes(o) && Math.abs(o.x - c.x) + Math.abs(o.z - c.z) <= 2 && o.durum <= D_DUR) {
      const sure = 260 + (rnd() * 300 | 0);
      c.durum = o.durum = D_KONUS; c.sure = o.sure = sure; o.yol = null; o.hed = null;
      c.yon = Math.atan2(o.z - c.z, o.x - c.x); o.yon = c.yon + Math.PI;
      if (o.kimlik === c.es) c.kalp = o.kalp = Math.max(c.kalp, 150);
    }
  } else if (h.tip === 'otla') { c.durum = D_OTLA; c.sure = 150 + (rnd() * 300 | 0); }
  else if (h.tip === 'tarla') tarlaVardi(c, h);
  else if (h.tip === 'firin') firinVardi(c, h.o);      // 1.2
  else if (h.tip === 'pazarci') pazarciVardi(c, h.r);
  else if (h.tip === 'solen') { const o = c.solende; if (o) c.yon = Math.atan2(o.z + .5 - c.fz, o.x + .5 - c.fx); c.durum = D_DUR; c.sure = 60; }
  else if (h.tip === 'dans') { c.durum = D_DUR; c.dans = 400 + (rnd() * 300 | 0); c.sure = c.dans; }
  else if (h.tip === 'bulus') { const o = h.o; if (yuruyenler.includes(o)) { c.yon = Math.atan2(o.z - c.z, o.x - c.x); c.durum = D_DUR; c.sure = 120; } }
  else if (h.tip === 'kova') { if (c.itfaiye) kovaDoldur(c); }      // 1.4
  else if (h.tip === 'havuc') tavsanVardi(c, h);      // 1.5
  else if (h.tip === 'yuz') yuzBasla(c);
  else if (h.tip === 'gunes') gunesVardi(c);
  else if (h.tip === 'kale') kaleVardi(c);
  else if (h.tip === 'sondur') { if (c.itfaiye && c.kova) { const f = yakinAtes(c.x, c.y, c.z, 6); if (f >= 0) kovaSerp(c, f); } }
  else if (h.tip === 'posta') postaVardi(c, h.ev);      // 1.6
  else if (h.tip === 'mektup') mektupVardi(c, h.m);
  else if (h.tip === 'devriye') devriyeVardi(c);
}
/* ---------- 1.4: Yangın söndürme ----------
   Yakında (yirmi küp içinde) yangın çıkınca yetişkin köylüler işini bırakır (uyuyan, on iki küp içindeyse uyanır): en yakın suya (kuyunun önüne,
   gölün ya da denizin kıyısına; yürüyerek varabileceği en yakın suya) koşup kovasını doldurur, yangının yanına (varılabilen en yakın yere) koşup suyu alevlere serper. Serpilen su üç küp içindeki alevleri söndürür;
   yanan tahta, odun kömürleşip yerinde kalır; ıslanan tahta bir süre tutuşmaz. Yangın sürdükçe yeniden suya döner; söndü ya da suya yol yoksa işine döner.
   Çocuklar karışmaz; senin karakterin ve yönettiğin köylü de. Alevin içinde kalan köylü yanmaz: ayağıyla söndürüp çekilir. */
const YANGIN_UZAK = 20;
// (x, y, z)'ye en yakın yanan küp (yatayda uzak içinde); yoksa −1
function yakinAtes(x, y, z, uzak) {
  let iyi = -1, iyiU = uzak * uzak;
  for (let k = 0; k < nYangin; k++) {
    const i = yanginA[k], t = g[i];
    if (t !== ATES && t !== KOR) continue;
    const dx = i % NX - x, dz = ((i / NX) | 0) % NZ - z, dy = ((i / SY) | 0) - y;
    if (dy > 12 || dy < -8) continue;
    const u = dx * dx + dz * dz + dy * dy * .3;
    if (u < iyiU) { iyiU = u; iyi = i; }
  }
  return iyi;
}
// Kovayı dolduracak yere yol: kuyunun önü ya da derin suyun kıyısı; yürüyerek varılabilen en yakını (yoksa null)
const derinSu = j => g[j] === SU && !(d[j] & 4);
function suYolu(c) {
  const kuyular = new Set();
  for (const r of yapilar) { const p = yapiNokta(r, 'su'); if (p) { const j = yerBul(p[0], p[2], p[1], 2); if (j > 0) kuyular.add(j); } }
  return yolAra(c, j => {
    if (kuyular.has(j)) return true;
    for (let q = 0; q < 4; q++) { const n = j + YAN[q]; if (derinSu(n) || derinSu(n - SY)) return true; }
    return false;
  });
}
function suYeri(c) { const y = suYolu(c); return !y ? -1 : y.length ? y[y.length - 1] : yurI(c); }
// Su serpilecek yere yol: yanan bir küpün yatayda üç küp yakınında, alev en çok beş küp yukarıda, üç küp aşağıda (yürüyerek varılabilen en yakını)
const atesSut = new Int32Array(NX * NZ), atesAlt = new Int16Array(NX * NZ), atesUst = new Int16Array(NX * NZ);
let atesNesil = 0;
function atesYolu(c) {
  atesNesil++;
  let var_ = false;
  const uz = (YANGIN_UZAK + 8) ** 2;
  for (let k = 0; k < nYangin; k++) {
    const f = yanginA[k], t = g[f];
    if (t !== ATES && t !== KOR) continue;
    const fx = f % NX, fz = ((f / NX) | 0) % NZ, fy = (f / SY) | 0;
    if ((fx - c.x) ** 2 + (fz - c.z) ** 2 > uz) continue;
    var_ = true;
    for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
      const x = fx + dx, z = fz + dz;
      if (dx * dx + dz * dz > 10 || x < 0 || x >= NX || z < 0 || z >= NZ) continue;
      const s = z * NX + x;
      if (atesSut[s] !== atesNesil) { atesSut[s] = atesNesil; atesAlt[s] = fy; atesUst[s] = fy; }
      else if (fy < atesAlt[s]) atesAlt[s] = fy;
      else if (fy > atesUst[s]) atesUst[s] = fy;
    }
  }
  if (!var_) return null;
  return yolAra(c, j => { const s = j % SY, y = (j / SY) | 0; return atesSut[s] === atesNesil && y >= atesAlt[s] - 5 && y <= atesUst[s] + 3; });
}
function atesYeri(c) { const y = atesYolu(c); return !y ? -1 : y.length ? y[y.length - 1] : yurI(c); }
// Köylü yangına koşar: işini, oturduğu yeri, sohbeti bırakır. Yangın yakında değilse false.
function yanginBasla(c) {
  if (c.itfaiye || c.yas < YAS_ERGEN || c.binek || (c.itfaiyeBekle && ctik < c.itfaiyeBekle)) return false;
  if (yakinAtes(c.x, c.y, c.z, c.alarm > ctik ? 40 : c.durum === D_UYU ? 12 : YANGIN_UZAK) < 0) return false;      // 1.6: bekçi düdük çaldıysa uzaktakiler de koşar
  c.itfaiye = { t: ctik }; c.kova = 0; c.serp = 0;
  c.poz = null; c.pozO = null; c.yol = null; c.hed = null; c.dans = 0; c.pazarci = 0; c.bekle = 0; c.durum = D_DUR; c.sure = 0;
  if ((rs() & 3) === 0) sesCal('selam', .4, c.renk);
  return true;
}
// Sıradaki iş: kova boşsa suya, doluysa yangına. Yapacak bir şey kalmadıysa false (köylü işine döner).
function yanginIsi(c) {
  const f = yakinAtes(c.x, c.y, c.z, (c.alarm > ctik ? 40 : YANGIN_UZAK) + 4);
  if (f < 0) return false;
  const fx = f % NX + .5, fz = ((f / NX) | 0) % NZ + .5, fy = (f / SY) | 0;
  if (c.kova && (fx - c.x - .5) ** 2 + (fz - c.z - .5) ** 2 <= 10 && fy - c.y <= 5 && c.y - fy <= 3) { kovaSerp(c, f); return true; }
  const yol = c.kova ? atesYolu(c) : suYolu(c);      // kova boşsa suya, doluysa yangının yanına: yürüyerek varılabilen en yakın yer
  if (!yol) return false;
  if (!yol.length) {
    if (!c.kova) { kovaDoldur(c); return true; }
    const y = yakinAtes(c.x, c.y, c.z, 6);
    kovaSerp(c, y >= 0 ? y : f); return true;
  }
  c.yol = yol; c.hed = { tip: c.kova ? 'sondur' : 'kova' }; c.durum = D_GEZ; c.poz = null;
  return true;
}
function yanginBirak(c) { c.itfaiye = null; c.kova = 0; c.itfaiyeBekle = ctik + 240; }
function kovaDoldur(c) {
  const i = yurI(c);
  for (let q = 0; q < 4; q++) { const n = i + YAN[q]; if (g[n] === SU || g[n - SY] === SU) { c.yon = Math.atan2(YON_Z[q], YON_X[q]); tozEkle(T_SICRAMA, n % NX + .5, c.y - .1, ((n / NX) | 0) % NZ + .5, 0, .07, 0, 18, .09); break; } }
  c.kova = 1; c.durum = D_DUR; c.sure = 22; sesCal('su', .35);
}
// Kovadaki suyu f'ye doğru serper: üç küp içindeki alev söner, yanan odun kömürleşir; dört küp içindeki tahta, odun, saman ıslanıp otuz saniye tutuşmaz
function kovaSerp(c, f) {
  const fx = f % NX, fy = (f / SY) | 0, fz = ((f / NX) | 0) % NZ;
  c.yon = Math.atan2(fz - c.z, fx - c.x);
  const hx = c.x + .5 + Math.cos(c.yon) * .35, hz = c.z + .5 + Math.sin(c.yon) * .35, hy = c.y + 1.2;
  let n = 0;
  for (let dy = -2; dy <= 4; dy++) for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) {
    const u2 = dx * dx + dz * dz + dy * dy * .5;
    if (u2 > 16.5) continue;
    const x = fx + dx, y = fy + dy, z = fz + dz;
    if (x < 1 || x > NX - 2 || y < 1 || y > NY - 2 || z < 1 || z > NZ - 2) continue;
    const j = y * SY + z * SZ + x, t = g[j];
    if (t === TAHTA || t === ODUN || t === SAMAN || t === YAPRAK || t === EKIN || (t >= TOHUM && t <= YOSUN)) { islak.set(j, tik + 900); continue; }      // dört küp içi ıslanır: yangın oraya sıçramaz
    if (u2 > 9.5) continue;      // söndürmek üç küp içinde
    if (t === ATES) { g[j] = HAVA; d[j] = 0; n++; }
    else if (t === KOR) { g[j] = ODUN; d[j] = 4; n++; islak.set(j, tik + 900); }      // söndü: kömürleşmiş odun
    else continue;
    if (n < 14) tozEkle(T_BUHAR, x + .5, y + .5, z + .5, (rnd() - .5) * .01, .02 + rnd() * .015, (rnd() - .5) * .01, 70 + rnd() * 40, .3);
  }
  // Su kavis çizerek gider
  const T = 26, vy = (fy + .5 - hy + .5 * .009 * T * T) / T;
  for (let k = 0; k < 14; k++) { const s = .8 + rnd() * .4; tozEkle(T_SICRAMA, hx, hy, hz, (fx + .5 - hx) / T * s + (rnd() - .5) * .01, vy * (.9 + rnd() * .2), (fz + .5 - hz) / T * s + (rnd() - .5) * .01, T + 6, .08); }
  c.kova = 0; c.serp = 26; c.durum = D_DUR; c.sure = 26;
  sesCal('sicra', .55);
  if (n) { kirli = true; uyandir(); sesCal('tiss', .45); olay(K_SONDUR); }
}
/* ---------- Köpek (1.0): oyuncunun dostu ----------
   Oyna'ya ilk basışta karakterin yanında belirir; dünyada bir tane olur. E ile sevilir. Ürkmez, sürüye karışmaz.
   1.3: Artık sürekli peşinden gelmez. Yuvasının (evinin önü ya da onu bıraktığın yer) çevresinde dolanır, gece orada uyur;
   sen yanına gelince koşup seni karşılar, biraz yanında oturur, sonra kendi işine döner.
   G ile "peşimden gel" dersen eskisi gibi seninle gezer (c.pes): uzaklaşınca yolunu kurup koşar, yanına varınca oturur;
   yol bulamazsa ya da çok geride kalırsa bir süre sonra yanında belirir; sen yatınca yanına uzanır. Yine G ile "burada kal" dersen kalır. */
const kopekBul = () => { for (const c of yuruyenler) if (c.tur === Y_KOPEK) return c; return null; };
// Bir noktanın yakınında köpeğe yer: önce bir iki küp ötesi (sahibinin tam üstü değil)
function kopekYeri(x, y, z) {
  const x0 = Math.floor(x), z0 = Math.floor(z), y0 = Math.round(y);
  for (const u of [1, 2, 3]) for (let q = 0; q < 8; q++) {
    const j = yerBul(x0 + Math.round(Math.cos(q * .785) * u), z0 + Math.round(Math.sin(q * .785) * u), y0, 1);
    if (j > 0 && Math.abs(((j / SY) | 0) - y0) <= 2) return j;
  }
  return yerBul(x0, z0, y0, 1);
}
function kopekIsinla(c, x, y, z) {
  const j = kopekYeri(x, y, z);
  if (j < 0) return false;
  c.x = j % NX; c.z = ((j / NX) | 0) % NZ; c.y = (j / SY) | 0; c.fx = c.x + .5; c.fy = c.y; c.fz = c.z + .5;
  c.yol = null; c.hed = null; c.poz = null; c.durum = D_DUR; c.sure = 20; c.kayip = 0; c.bekle = 0;
  for (let q = 0; q < 8; q++) tozEkle(T_PARILTI, c.fx + (rnd() - .5) * .6, c.fy + .2 + rnd() * .5, c.fz + (rnd() - .5) * .6, (rnd() - .5) * .02, .015 + rnd() * .02, (rnd() - .5) * .02, 30 + rnd() * 20, .08);
  return true;
}
function kopekYarat(x, y, z) {
  const j = kopekYeri(x, y, z);
  if (j < 0) return null;
  const c = yuruyenYap(Y_KOPEK, j % NX, (j / SY) | 0, ((j / NX) | 0) % NZ, (rnd() * 4) | 0);
  c.yon = c.fyon = Math.atan2(z - c.fz, x - c.fx); c.kalp = 160;
  yuruyenler.push(c);
  return c;
}
// Her adımda: sahibine göre ne yapacağını seçer. true: bu adımı kendisi bitirdi; false: genel yürüme işlesin (kurulan yolda ilerler)
function kopekBak(c) {
  const ben = benBul();
  if (!c.pes) return kopekSerbest(c, ben);      // 1.3
  if (!ben) return false;
  const k = kontrol && kontrol.c === ben ? kontrol : null;
  if (k && (k.tekne || k.balon)) { if (c.durum !== D_OTUR) { c.yol = null; c.hed = null; c.durum = D_OTUR; c.sure = 60; } return false; }      // sen sandaldayken kıyıda bekler
  const tx = k ? k.px : ben.fx, tz = k ? k.pz : ben.fz, ty = k ? k.py : ben.y;
  const dx = tx - c.x - .5, dz = tz - c.z - .5, u = Math.hypot(dx, dz), dy = ty - c.y;
  if (u > 16 || Math.abs(dy) > 5 || (c.kayip || 0) > 200) { kopekIsinla(c, tx, ty, tz); return true; }
  if (u > 3.2 || Math.abs(dy) > 1.5) {
    // Uzakta: yolu yoksa ya da sahibi yer değiştirdiyse yeniden kurar. Kuramazsa sayaç işler; dolunca yanında belirir.
    if (c.bekle <= 0 && (!c.yol || !c.yol.length || (ctik % 30) === 0)) {
      const j = yerBul(Math.floor(tx), Math.floor(tz), Math.round(ty), 1);
      if (j > 0 && yurGit(c, j, true, { tip: 'kopek' })) { c.kayip = Math.max(0, (c.kayip || 0) - 10); if (c.yol.length > 22) c.kayip = 201; }
      else c.kayip = (c.kayip || 0) + 30;
    }
    if (c.durum === D_OTUR || c.durum === D_UYU) c.durum = D_GEZ;
    return false;
  }
  // Yanında: oturur (sen yatıyorsan ya da gece beklerken uzanır), sana döner
  c.kayip = 0;
  if (c.yol && c.yol.length && u > 2.2) return false;      // varmak üzere: yürümeyi sürdür
  c.yol = null; c.hed = null; c.poz = null;
  const yat = k ? !!(k.otur && k.otur.tip === 'yat') : ben.durum === D_UYU;
  c.durum = yat || (!k && gece > .6) ? D_UYU : D_OTUR; c.sure = 30;
  if (u > .3) { const a = Math.atan2(dz, dx); let f = a - c.yon; f -= Math.round(f / 6.2832) * 6.2832; if (Math.abs(f) > .3) c.yon = a; }
  return true;
}
// 1.3: Serbest köpek. Yuvası yoksa durduğu yer yuvası olur. Oyuncunun karakteri (sen yönetirken) yakına gelince koşup karşılar;
// karşılaması bitince (ya da sen uzaklaşınca) bir dakika kadar yeniden karşılamaz. Yuvasından çok uzaklaşmışsa geri döner;
// yolunu bulamazsa bir süre sonra yuvasında belirir. Yanmaz: lavdan, ateşten yuvasına kaçar (yuruyenAdim).
const KOPEK_KARSILA = 260, KOPEK_ARA = 3600, KOPEK_ALAN = 7;      // karşılama süresi, iki karşılama arası (adım), yuvasının çevresinde dolaştığı uzaklık
function kopekSerbest(c, ben) {
  if (!c.yuva) c.yuva = [c.x, c.y, c.z];
  const [yx, yy, yz] = c.yuva, k = ben && kontrol && kontrol.c === ben ? kontrol : null;
  if (c.selamS > 0) c.selamS--;
  if (k) {
    const dx = k.px - c.x - .5, dz = k.pz - c.z - .5, u = Math.hypot(dx, dz), dy = k.py - c.y;
    if (!(c.karsila > 0) && !(c.selamS > 0) && !k.tekne && c.durum !== D_UYU && gece < .6 && u < 6 && Math.abs(dy) < 2) {
      c.karsila = KOPEK_KARSILA; c.selamS = KOPEK_ARA; c.selamlandi = false; c.yol = null; c.hed = null; c.poz = null; c.bekle = 0;
    }
    if (c.karsila > 0) {
      c.karsila--;
      if (u > 9 || Math.abs(dy) > 2.5 || k.tekne) c.karsila = 0;      // sen uzaklaştın: işine döner
      else if (u > 2.2 || Math.abs(dy) > 1.5) {
        if (c.bekle <= 0 && (!c.yol || !c.yol.length || (ctik % 30) === 0)) {
          const j = yerBul(Math.floor(k.px), Math.floor(k.pz), Math.round(k.py), 1);
          if (!(j > 0 && yurGit(c, j, true, { tip: 'kopek' }))) c.karsila = 0;
        }
        if (c.durum === D_OTUR || c.durum === D_UYU) c.durum = D_GEZ;
        return false;
      } else {
        if (c.yol && c.yol.length && u > 1.6) return false;
        c.yol = null; c.hed = null; c.poz = null; c.durum = D_OTUR; c.sure = 30;
        if (u > .3) { const a = Math.atan2(dz, dx); let f = a - c.yon; f -= Math.round(f / 6.2832) * 6.2832; if (Math.abs(f) > .3) c.yon = a; }
        if (!c.selamlandi) { c.selamlandi = true; c.kalp = Math.max(c.kalp, 90); sesCal('hav', .32); }
        return true;
      }
    }
  } else c.karsila = 0;
  // Yuvasından uzak: geri döner
  if (Math.abs(yx - c.x) + Math.abs(yz - c.z) > KOPEK_ALAN + 6 || Math.abs(yy - c.y) > 4) {
    if (c.bekle <= 0 && (!c.yol || !c.yol.length)) {
      const j = yerBul(yx, yz, yy, 1);
      if (j > 0 && yurGit(c, j, true, { tip: 'kopek' })) c.kayip = Math.max(0, (c.kayip || 0) - 10);
      else c.kayip = (c.kayip || 0) + 30;
      if (c.kayip > 200) { kopekIsinla(c, yx + .5, yy, yz + .5); return true; }
    }
    if (c.durum === D_OTUR || c.durum === D_UYU) c.durum = D_GEZ;
    return false;
  }
  c.kayip = 0;
  return false;
}
// Yuvasının çevresinde gidilecek bir yer
function kopekGezYeri(c) {
  const y = c.yuva || [c.x, c.y, c.z];
  for (let n = 0; n < 6; n++) {
    const a = rnd() * 6.283, u = 1 + rnd() * KOPEK_ALAN, i = yerBul(Math.round(y[0] + Math.cos(a) * u), Math.round(y[2] + Math.sin(a) * u), y[1], 1);
    if (i > 0 && Math.abs(((i / SY) | 0) - y[1]) <= 3) return i;
  }
  return -1;
}
// Yolda değilken ne yapacağı: peşindeyse ortalıkta dolanır; serbestse yuvasının çevresini koklar, oturur, gece yuvasına dönüp uyur
function kopekKarar(c) {
  if (gece > .6) {
    const y = c.yuva;
    if (!c.pes && y && Math.abs(y[0] - c.x) + Math.abs(y[2] - c.z) > 1 && !c.yuvada) { c.yuvada = true; const j = yerBul(y[0], y[2], y[1], 1); if (j > 0 && yurGit(c, j, false)) return; }
    c.durum = D_UYU; c.sure = 600; return;
  }
  c.yuvada = false;
  if (rnd() < .55) { const i = c.pes ? rastgeleYer(c, 4) : kopekGezYeri(c); if (i > 0 && yurGit(c, i, false)) return; }
  c.durum = D_OTUR; c.sure = 120 + (rnd() * 200 | 0);
}
// G: köpeği yanına çağır ya da bulunduğu yerde bırak. Ne olduğunu yazar.
function kopekSoyle() {
  const c = kopekBul();
  if (!c) return '';
  c.pes = !c.pes; c.karsila = 0; c.kayip = 0; c.yol = null; c.hed = null; c.poz = null; c.bekle = 0;
  if (c.pes) { if (c.durum === D_UYU || c.durum === D_OTUR) { c.durum = D_DUR; c.sure = 10; } return 'gel'; }
  c.yuva = [c.x, c.y, c.z]; c.durum = D_OTUR; c.sure = 160; c.selamS = KOPEK_ARA;
  return 'kal';
}
/* ---------- 1.1: Ahır ----------
   Gece koyun, tavuk, inek ve at en yakın ahıra (otuz küp içinde) girip orada uyur; sabah çıkar. Ahır yoksa olduğu yerde uyur. */
function ahiraGit(c) {
  if (c.tur === Y_KOPEK || c.tur === Y_KEDI || c.tur === Y_KOYLU) return false;
  let r = null, enU = 30 * 30;
  for (const y of yapilar) { if (!YAPI_T[y.k].ahir) continue; const p = yapiNokta(y, 'ic'); if (!p) continue; const u = (p[0] - c.x) ** 2 + (p[2] - c.z) ** 2; if (u < enU) { enU = u; r = y; } }
  if (!r) return false;
  const p = yapiNokta(r, 'ic');
  if (Math.abs(p[0] - c.x) <= 2 && Math.abs(p[2] - c.z) <= 2 && Math.abs(p[1] - c.y) <= 1) { c.durum = D_UYU; c.sure = 900; olay(K_AHIR); return true; }
  for (let n = 0; n < 5; n++) {
    const j = yerBul(p[0] + (rs() % 5) - 2, p[2] + (rs() % 3) - 1, p[1], Y_BOY[c.tur]);
    if (j > 0 && Math.abs(((j / SY) | 0) - p[1]) <= 1 && yurGit(c, j, false, { tip: 'uyu' })) return true;
  }
  return false;
}
/* ---------- 1.1: Kedi ----------
   Oyuncunun bir evi olunca (yattığı yatak ya da kapısını kapattığı ev) oraya bir kedi yerleşir; dünyada bir tane olur.
   Evinin dört beş küp çevresinde dolaşır, çok oturur, çok uyur; gece evin içinde uyur. Evden çok uzağa düşerse evine döner. E ile sevilir (mırlar). */
const kediBul = () => { for (const c of yuruyenler) if (c.tur === Y_KEDI) return c; return null; };
function kediYarat() {
  if (!benEv) return null;
  const j = yerBul(Math.floor(benEv[0]), Math.floor(benEv[2]), Math.round(benEv[1]), 1);
  if (j < 0) return null;
  const c = yuruyenYap(Y_KEDI, j % NX, (j / SY) | 0, ((j / NX) | 0) % NZ, (rnd() * 4) | 0);
  c.durum = D_OTUR; c.sure = 200;
  yuruyenler.push(c);
  for (let q = 0; q < 8; q++) tozEkle(T_PARILTI, c.fx + (rnd() - .5) * .6, c.fy + .2 + rnd() * .5, c.fz + (rnd() - .5) * .6, (rnd() - .5) * .02, .015 + rnd() * .02, (rnd() - .5) * .02, 30 + rnd() * 20, .08);
  return c;
}
function kediKarar(c) {
  const ev = benEv;
  if (!ev) { hayvanKarar(c); return; }
  const ex = Math.floor(ev[0]), ez = Math.floor(ev[2]), ey = Math.round(ev[1]), u = Math.hypot(ex - c.x, ez - c.z);
  if (u > 12 || Math.abs(ey - c.y) > 4) {
    const j = yerBul(ex, ez, ey, 1);
    if (j > 0) { c.x = j % NX; c.z = ((j / NX) | 0) % NZ; c.y = (j / SY) | 0; c.fx = c.x + .5; c.fy = c.y; c.fz = c.z + .5; c.yol = null; c.hed = null; }
    c.durum = D_OTUR; c.sure = 120; return;
  }
  if (gece > .6) {
    if (u > 2.5) { const j = yerBul(ex, ez, ey, 1); if (j > 0 && yurGit(c, j, true, { tip: 'uyu' })) return; }
    c.durum = D_UYU; c.sure = 900; return;
  }
  const s = rnd();
  if (s < .4) for (let n = 0; n < 5; n++) { const j = yerBul(ex + (rs() % 9) - 4, ez + (rs() % 9) - 4, ey, 1); if (j > 0 && Math.abs(((j / SY) | 0) - ey) <= 2 && yurGit(c, j, false)) return; }
  if (s < .5 && rnd() < .3) sesCal('miyav', .2, c.renk);
  c.durum = s < .75 ? D_OTUR : D_UYU; c.sure = 200 + (rnd() * 500 | 0);      // kedi çok oturur, çok uyur
}
/* ---------- 1.1: Kardan adam ve kartopu ----------
   Kardan adam: önündeki küp boş (ya da kar örtüsü), altı dolu ve iki küp içinde en az üç küp kar varsa yapılır; yakındaki üç küp kar alınır.
   Mevsim dönünce bütün kardan adamlar erir, yerlerinde bir su birikintisi kalır.
   Kartopu: oyuncu çantadan atar, kışın çocuklar birbirine (ara sıra sana) atar. Kavisle uçar; değdiği yerde dağılır, kışın yere biraz kar bırakır.
   Köylüye değerse el sallar (çocuk karşılık verir), hayvan kaçar, köpek sevinir. */
function kardanYeri(x, y, z) {
  if (x < 3 || x > NX - 4 || z < 3 || z > NZ - 4 || y < 2 || y > NY - 4) return -1;
  const i = y * SY + z * SZ + x, alt = g[i - SY];
  if (!ic[i] || !esyaGecer(g[i]) || !esyaGecer(g[i + SY]) || !DOLU[alt] || alt === ESYA || alt === KAPI || alt === BUZ) return -1;
  if (yuruyenler.some(c => c.x === x && c.z === z && Math.abs(c.y - y) <= 1)) return -1;
  let kar = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) if (g[i + dy * SY + dz * SZ + dx] === KAR) kar++;
  return kar >= 3 ? i : -1;
}
function kardanAdamKoy(i, yon) {
  const x = i % NX, y = (i / SY) | 0, z = ((i / NX) | 0) % NZ, o = nesneKoy(ESYA_NO.kardanadam, x, y, z, yon, 0);
  if (!o) return null;
  let al = 3;
  for (let dy = -1; dy <= 1 && al; dy++) for (let dz = -2; dz <= 2 && al; dz++) for (let dx = -2; dx <= 2 && al; dx++) { const j = i + dy * SY + dz * SZ + dx; if (g[j] === KAR) { g[j] = HAVA; d[j] = 0; al--; } }
  for (let q = 0; q < 10; q++) tozEkle(T_KAR, x + .5 + (rnd() - .5) * .8, y + .3 + rnd() * 1.2, z + .5 + (rnd() - .5) * .8, (rnd() - .5) * .03, .01 + rnd() * .02, (rnd() - .5) * .03, 50 + rnd() * 30, .07);
  kirli = true; uyandir(); olay(K_KARDANADAM); sesCal('kum', .5);
  return o;
}
function kardanAdamlarEri() {
  let n = 0;
  for (const o of nesneler.slice()) {
    if (ESYA_T[o.k].k !== 'kardanadam') continue;
    nesneKaldir(o); n++;
    const i = o.y * SY + o.z * SZ + o.x;
    for (let q = 0; q < 8; q++) tozEkle(T_SICRAMA, o.x + .5 + (rnd() - .5) * .6, o.y + .2 + rnd() * .8, o.z + .5 + (rnd() - .5) * .6, (rnd() - .5) * .03, .02 + rnd() * .03, (rnd() - .5) * .03, 30 + rnd() * 20, .08);
    if (g[i] === HAVA && DOLU[g[i - SY]] && g[i - SY] !== ESYA) { g[i] = SU; d[i] = 4; }      // eriyen kardan bir su birikintisi
  }
  if (n) { kirli = true; uyandir(); }
  return n;
}
let kartoplari = [];
const KARTOPU_G = .006;
function kartopuFirlat(x, y, z, vx, vy, vz, atan) {
  if (kartoplari.length >= 24) return null;
  const b = { x, y, z, vx, vy, vz, atan, omur: 200 };
  kartoplari.push(b);
  sesCal('firlat', .3);
  return b;
}
// c'den (elinin hizasından) bir noktaya kavisle: uçuş süresi uzaklığa göre, yer çekimi hesaba katılır
function kartopuHedefe(c, tx, ty, tz, hiz) {
  const sx = c.fx, sy = c.fy + (c.yas < YAS_ERGEN ? .8 : 1.25), sz = c.fz, dx = tx - sx, dz = tz - sz, u = Math.hypot(dx, dz) || 1, T = Math.max(10, Math.hypot(u, ty - sy) / (hiz || .32));
  return kartopuFirlat(sx + dx / u * .35, sy, sz + dz / u * .35, dx / T, (ty - sy) / T + KARTOPU_G * T / 2, dz / T, c);
}
function kartopuAdim() {
  for (let n = kartoplari.length - 1; n >= 0; n--) {
    const b = kartoplari[n];
    b.vy -= KARTOPU_G;
    let carpti = null, onceki = -1;
    for (let s = 0; s < 3 && !carpti; s++) {
      onceki = Math.floor(b.y) * SY + Math.floor(b.z) * SZ + Math.floor(b.x);
      b.x += b.vx / 3; b.y += b.vy / 3; b.z += b.vz / 3;
      const cx = Math.floor(b.x), cy = Math.floor(b.y), cz = Math.floor(b.z);
      if (cx < 1 || cx > NX - 2 || cy < 1 || cy > NY - 2 || cz < 1 || cz > NZ - 2) { carpti = 'dis'; break; }
      const i = cy * SY + cz * SZ + cx, t = g[i];
      if (!ic[i] || !(t === HAVA || t === BUHAR || t === ATES || OT[t])) { carpti = 'kup'; break; }
      for (const c of yuruyenler) {
        if (c === b.atan || c.gizle) continue;
        const boy = c.tur === Y_KOYLU ? (c.yas < YAS_ERGEN ? 1.3 : 1.8) : c.tur === Y_TAVUK ? .55 : c.tur === Y_KEDI || c.tur === Y_TAVSAN ? .5 : c.tur === Y_KOPEK ? .8 : 1.2, r = c.tur === Y_KOYLU ? .4 : .45;
        if ((c.fx - b.x) ** 2 + (c.fz - b.z) ** 2 < r * r && b.y > c.fy && b.y < c.fy + boy) { carpti = c; break; }
      }
    }
    if (!carpti && --b.omur > 0) continue;
    kartoplari.splice(n, 1);
    for (let q = 0; q < 8; q++) tozEkle(T_KAR, b.x, b.y, b.z, (rnd() - .5) * .06, .01 + rnd() * .04, (rnd() - .5) * .06, 40 + rnd() * 30, .06 + rnd() * .03);
    sesCal('kum', .22);
    if (carpti && typeof carpti === 'object') kartopuDegdi(carpti, b);
    else if (carpti === 'kup' && mevsim === 3 && onceki > 0 && g[onceki] === HAVA && DOLU[g[onceki - SY]] && g[onceki - SY] !== ESYA && rnd() < .5) { g[onceki] = KAR; d[onceki] = 0; kirli = true; uyandir(); }
  }
}
let kartopuIpucu = 0;
function kartopuDegdi(c, b) {
  const a = b.atan;
  olay(K_KARTOPU);
  if (c.tur === Y_KOYLU) {
    if (!c.kontrollu) { c.selam = 70; c.yol = null; c.hed = null; c.poz = null; c.bekle = Math.max(c.bekle, 50); if (a) c.yon = Math.atan2(a.fz - c.fz, a.fx - c.fx); }
    if (!c.kontrollu && a && c.yas < YAS_ERGEN && mevsim === 3) c.atis = { o: a, sure: 30 + (rnd() * 50 | 0) };      // çocuk karşılık verir
    if (c.kontrollu && c.ben && a && a.tur === Y_KOYLU && performance.now() > kartopuIpucu) { kartopuIpucu = performance.now() + 60000; bildir('Bir çocuk sana kartopu attı! Çantadan Kartopu’nu seç, sağ tıkla karşılık ver.'); }
  } else if (c.tur === Y_KOPEK) { c.kalp = 60; sesCal('hav', .4); }
  else if (!c.kontrollu) { c.urk = 200; c.poz = null; yurGit(c, rastgeleYer(c, 6), false); sesCal(HAYVAN_SES[c.tur], .35, c.renk); }
}
// Oyuncunun karakterine yer: (x0, z0) çevresinde, açık havada, doğal zeminin üstünde, yakınında ateş olmayan en yakın küp. Yoksa −1.
// yRef verilirse o yüksekliğe yakın yerler yeğlenir (tepedeki evin önü yerine aşağıdaki kumsal seçilmesin).
function benYeri(x0, z0, yRef) {
  let iyi = -1, iyiU = 1e9;
  for (const gevsek of [false, true]) {
    for (let z = 3; z < NZ - 3; z++) for (let x = 3; x < NX - 3; x++) {
      const u0 = (x - x0) ** 2 + (z - z0) ** 2;
      if (u0 >= iyiU || !tavan[z * NX + x]) continue;
      let i = -1;
      if (gevsek) { for (let y = Math.min(NY - 4, tavan[z * NX + x] - 2); y >= 1 && i < 0; y--) { const j = y * SY + z * SZ + x; if (durulur(j, 2)) i = j; } }      // boş fanusta camın tabanı da olur
      else { const ty = zeminKati(x, z), j = (ty + 1) * SY + z * SZ + x, t = g[j - SY]; if (ty && (t === TOPRAK || t === KUM || t === TAS || t === BAZALT) && durulur(j, 2)) i = j; }
      if (i < 0) continue;
      let sicak = false;
      for (let q = 0; q < 14 && !sicak; q++) { const tn = g[i + K14[q]]; if (tn === LAV || tn === ATES || tn === KOR) sicak = true; }
      const u = u0 + (yRef === undefined ? 0 : (((i / SY) | 0) - yRef) ** 2 * 6);
      if (!sicak && u < iyiU) { iyi = i; iyiU = u; }
    }
    if (iyi >= 0) break;      // doğal zemin bulunamadıysa ikinci turda durulabilen herhangi bir yer
  }
  return iyi;
}
// Oyuncunun karakteri yanmaz, kaybolmaz: ateşe ya da lava düşerse yakındaki güvenli bir yere konur.
function benKurtar(c) {
  const yer = benYeri(c.x, c.z, c.y);
  if (yer < 0) return;
  c.x = yer % NX; c.z = ((yer / NX) | 0) % NZ; c.y = (yer / SY) | 0; c.fx = c.x + .5; c.fy = c.y; c.fz = c.z + .5;
  c.poz = null; c.pozO = null; c.yol = null; c.hed = null; c.durum = D_DUR;
  if (kontrol && kontrol.c === c) yonetIsinla(c.fx, c.y, c.fz);
  bildir('Yandın! Yakındaki güvenli bir yere döndün.');
}
// Oyuncunun karakteri yönetilmezken bıraktığın yerde bekler: kendi başına gezmez, ev aramaz. Oturuyor ya da yatıyorsa öyle kalır.
// Kilitli kapı onun için boşluktur (içinde durabilir, üstünde durmaz).
function benDur(c, i, t) {
  c.urk = 0; c.yol = null; c.hed = null; c.is = null;
  if (c.selam > 0) c.selam--;
  if (c.kalp > 0) c.kalp--;
  if (c.poz) {
    if (c.pozO && (ctik & 31) === 0 && !nesneler.includes(c.pozO)) { c.poz = null; c.pozO = null; c.durum = D_DUR; }
    return true;
  }
  if (DOLU[t] && t !== KAPI) { if ((ctik & 7) === 0 && c.y < NY - 4) c.y++; return true; }      // durduğu yere küp kondu: üstüne çıkar
  if (t === SU) { if ((ctik & 7) === 0 && g[i + SY] === SU) c.y++; c.durum = D_DUR; return true; }
  const a = g[i - SY];
  if (!DOLU[a] || a === KAPI) { if ((ctik & 3) === 0 && c.y > 1) c.y--; return true; }
  if (c.durum !== D_DUR && --c.sure <= 0) c.durum = D_DUR;      // yanına gelen köylüyle sohbet bitti
  return true;
}
function yuruyenAdim(c) {
  const i = yurI(c), t = g[i], boy = Y_BOY[c.tur];
  if (c.dans > 0) { if (!gramofonCalan || c.durum !== D_DUR) c.dans = 0; else { c.dans--; if ((c.dans & 63) === 0) c.yon += 1.6; } }      // 1.2: dans ederken ara sıra döner
  if (t === ATES && c.tur === Y_KOYLU && !c.ben) {
    // 1.4: alevin içinde kalan köylü yanmaz: ayağıyla söndürür, yol arar
    g[i] = HAVA; d[i] = 0; kirli = true; tozEkle(T_DUMAN, c.fx, c.fy + .3, c.fz, 0, .02, 0, 40, .2); c.yol = null; c.bekle = 6;
  } else if (t === LAV || t === ATES || t === KOR) {
    if (c.tur === Y_KOPEK && !c.kontrollu) { const b = c.pes ? benBul() : null, y = c.yuva; if ((b ? kopekIsinla(c, b.fx, b.y, b.fz) : y && kopekIsinla(c, y[0] + .5, y[1], y[2] + .5)) && g[yurI(c)] !== LAV && g[yurI(c)] !== ATES) return true; }      // köpek yanmaz: sahibinin yanına ya da yuvasına kaçar
    if (!c.ben) return false; benKurtar(c); return true;
  }
  if (c.kontrollu) return true;
  if (c.atis && --c.atis.sure <= 0) {
    // 1.1: kartopuna karşılık
    const o = c.atis.o; c.atis = null;
    if (yuruyenler.includes(o) && (o.fx - c.fx) ** 2 + (o.fz - c.fz) ** 2 < 150) { c.yon = Math.atan2(o.fz - c.fz, o.fx - c.fx); c.selam = 40; kartopuHedefe(c, o.fx, o.fy + (o.yas < YAS_ERGEN ? .7 : 1.1), o.fz); }
  }
  if (c.ben) return benDur(c, i, t);
  if (c.yuz) { yuzAdim(c); return true; }      // 1.5: denizde yüzüyor
  if (c.serp > 0) c.serp--;
  // 1.4: yakında yangın varsa yetişkin köylü işini bırakıp söndürmeye koşar (yarım saniyede bir bakar)
  if (c.tur === Y_KOYLU && nYangin && !c.itfaiye && ((ctik + c.kimlik * 7) & 31) === 0 && yanginBasla(c)) return true;
  if (c.urk > 0) c.urk--;
  if (c.selam > 0) c.selam--;
  if (c.kalp > 0) c.kalp--;
  // Oturduğu ya da yattığı eşya kaldırıldıysa ayağa kalkar
  if (c.poz && c.pozO && (ctik & 31) === 0 && !nesneler.includes(c.pozO)) { c.poz = null; c.pozO = null; c.durum = D_DUR; c.sure = 40; }
  if (t === ESYA && c.poz) { /* oturuyor ya da yatıyor: eşyanın küpünde değil, yanında durur */ }
  else if (DOLU[t]) { if ((ctik & 7) === 0 && c.y < NY - 4) c.y++; c.yol = null; c.poz = null; return true; }
  if (t === SU) {
    // Suya düştü: yüzeye çıkar, kıyıya doğru çırpınır
    c.yol = null; c.poz = null; c.durum = D_GEZ; c.hed = null;
    if ((ctik & 7) === 0) {
      if (g[i + SY] === SU) c.y++;
      else { const q = rs() & 3, n = i + YAN[q]; if (ic[n] && (g[n] === SU || durulur(n, boy))) { c.x += YON_X[q]; c.z += YON_Z[q]; c.yon = Math.atan2(YON_Z[q], YON_X[q]); } else if (ic[n + SY] && durulur(n + SY, boy)) { c.x += YON_X[q]; c.z += YON_Z[q]; c.y++; } }
    }
    return true;
  }
  if (!c.poz && !DOLU[g[i - SY]]) { if ((ctik & 3) === 0 && c.y > 1) c.y--; c.yol = null; return true; }
  if (c.tur === Y_KOPEK && kopekBak(c)) return true;      // köpek yuvasının çevresinde dolanır, seni karşılar; G ile peşine takılır (1.3)
  // İmleç yaklaşınca köylü el sallar, hayvan ürker (köpek ürkmez)
  if (imlec.var && !imlec.sakin && c.urk === 0 && c.durum !== D_UYU && c.tur !== Y_KOPEK) {
    const e2 = (c.x + .5 - imlec.x) ** 2 + (c.y + 1 - imlec.y) ** 2 + (c.z + .5 - imlec.z) ** 2;
    if (e2 < 14) {
      c.urk = 500;
      if (c.tur === Y_KOYLU) { c.selam = 110; c.bekle = Math.max(c.bekle, 100); if (!c.poz) c.yon = Math.atan2(imlec.z - c.z - .5, imlec.x - c.x - .5); olay(K_SELAM); sesCal('selam', .5, c.renk); }
      else if (c.tur === Y_TAVSAN) tavsanUrk(c, imlec.x, imlec.z);      // 1.5: tavşan imleçten uzağa kaçar
      else { c.urk = 200; c.poz = null; yurGit(c, rastgeleYer(c, 6), false); sesCal(HAYVAN_SES[c.tur], .4, c.renk); }
    }
  }
  if (c.tur === Y_TAVSAN && ((ctik + c.kimlik) & 15) === 0 && tavsanKac(c)) return true;      // 1.5: köpekten, köylüden kaçar
  if (c.bekle > 0) { c.bekle--; return true; }
  if (c.durum !== D_GEZ) {
    if (c.durum === D_UYU && c.sure > 0 && (c.meslek === 'bekci' ? gece > .5 : gece < .3)) c.sure = 0;      // 1.6: bekçi akşam uyanır
    if (c.durum === D_GUNES && (yagiyordu || gece > .35 || firtinaK > .1)) c.sure = 0;      // 1.5: yağmur, akşam: havlusunu toplar
    if (--c.sure > 0) {
      if (c.durum === D_OLTA && (c.sure % 360) === 0) { const n = i + Math.round(Math.cos(c.yon)) * 2 + Math.round(Math.sin(c.yon)) * 2 * SZ; tozEkle(T_SICRAMA, n % NX + .5, c.y - .3, ((n / NX) | 0) % NZ + .5, 0, .08, 0, 20, .09); sesCal('sicra', .3); }
      else if (c.durum === D_KONUS && (c.sure % 70) === 0) sesCal('selam', .28, c.renk);
      else if (c.durum === D_CALIS && c.sure === 44) tarlaYap(c);
      else if (c.kemir) tavsanKemir(c);      // 1.5: tavşan havuç kemiriyor
      else if (c.durum === D_KALE) kaleIsle(c);      // 1.5: çocuk kumdan kale yapıyor
      else if (c.durum === D_OTLA && (c.tur === Y_KOYUN || c.tur === Y_INEK || c.tur === Y_AT) && c.sure === 20 && g[i - SY] === TOPRAK && d[i - SY] === 1 && rnd() < .5) { d[i - SY] = 0; kirli = true; olay(K_OTLA); }
      return true;
    }
    const calisti = c.durum === D_CALIS, oltaci = c.durum === D_OLTA;
    c.durum = D_GEZ; c.poz = null; c.is = null;
    if (oltaci && c.tur === Y_KOYLU && !c.kontrollu && rnd() < .6) { koyluBalik(c); return true; }      // 1.6: tuttuğu balığı kaldırıp gösterir (martı kapabilir)
    if (calisti && c.zincir > 0 && gece < .6) { c.zincir--; if (tarlaIsi(c)) return true; c.zincir = 0; }      // sıradaki ekine geç
  }
  if (c.yol && c.yol.length) {
    const n = c.yol.shift(), nx = n % NX, nz = ((n / NX) | 0) % NZ, ny = (n / SY) | 0;
    if (Math.abs(nx - c.x) + Math.abs(nz - c.z) !== 1 || Math.abs(ny - c.y) > 2 || !durulur(n, boy)) { c.yol = null; c.hed = null; c.bekle = 30; return true; }
    c.yon = Math.atan2(nz - c.z, nx - c.x); c.x = nx; c.y = ny; c.z = nz; c.bekle = yurAdimi(c);
    return true;
  }
  if (c.hed) { yurVardi(c); return true; }
  if (c.tur === Y_KOYLU) koyluKarar(c); else if (c.tur === Y_KOPEK) kopekKarar(c); else if (c.tur === Y_KEDI) kediKarar(c); else if (c.tur === Y_TAVSAN) tavsanKarar(c); else hayvanKarar(c);
  if (!c.yol && c.durum === D_GEZ) { c.durum = D_DUR; c.sure = 60; }
  return true;
}

/* Kuşlar: adanın üstünde döner, ağaçlara ve çatılara konar */
function kusYap(x, y, z, renk) {
  return { x, y, z, vx: 0, vy: 0, vz: 0, rad: 8 + rnd() * 14, aci: rnd() * 6.283, hiz: (.09 + rnd() * .04) * (rnd() < .5 ? -1 : 1), yuk: y, kon: 0, hed: null, r: renk & 3, faz: rnd() * 6, yon: 0, kontrollu: false, gizle: false };
}
function kusTunek(k) {
  for (let n = 0; n < 6; n++) {
    const a = rnd() * 6.283, u = rnd() * 18, x = Math.round(CX + Math.cos(a) * u), z = Math.round(CZ + Math.sin(a) * u), ty = ustKati(x, z), t = g[ty * SY + z * SZ + x];
    if (ty && (t === YAPRAK || t === KIREMIT || t === SAMAN || t === TAS || t === KESME || t === TAHTA) && ty + 2 < tavan[z * NX + x]) { k.hed = [x + .5, ty + 1.02, z + .5]; return; }
  }
}
function kusAdim(k) {
  const cx = sinirla(k.x | 0, 1, NX - 2), cy = sinirla(k.y | 0, 1, NY - 2), cz = sinirla(k.z | 0, 1, NZ - 2), i = cy * SY + cz * SZ + cx, t = g[i];
  if (t === LAV || t === ATES || t === KOR) return false;
  if (k.kontrollu) return true;
  const yakin = imlec.var && !imlec.sakin && (k.x - imlec.x) ** 2 + (k.y - imlec.y) ** 2 + (k.z - imlec.z) ** 2 < 16;
  if (k.kon > 0) {
    const alt = g[i - SY];
    if (gece < .5 || k.kon > 60) k.kon--;
    if (yakin || !DOLU[alt] || k.kon <= 0) { k.kon = 0; k.hed = null; k.yuk = Math.min(NY - 10, k.y + 4 + rnd() * 8); k.vy = .08; }
    else if (gece < .4 && rnd() < .004) sesCal('cik', .25, k.r);
    return true;
  }
  k.faz += .6;
  if (!k.hed && (rnd() < .0025 || gece > .6)) kusTunek(k);
  let tx, ty, tz;
  if (k.hed) { tx = k.hed[0]; ty = k.hed[1]; tz = k.hed[2]; if ((tx - k.x) ** 2 + (ty - k.y) ** 2 + (tz - k.z) ** 2 < .3) { k.x = tx; k.y = ty; k.z = tz; k.vx = k.vy = k.vz = 0; k.kon = 240 + (rnd() * 700 | 0); k.hed = null; return true; } }
  else { k.aci += k.hiz / k.rad; tx = CX + Math.cos(k.aci) * k.rad; tz = CZ + Math.sin(k.aci) * k.rad; ty = Math.min(k.yuk + Math.sin(k.aci * 3) * 1.5, tavan[cz * NX + cx] - 3); }
  const dx = tx - k.x, dy = ty - k.y, dz = tz - k.z, u = Math.hypot(dx, dy, dz) || 1, hz_ = Math.min(.12, u * .2 + .02);
  k.vx += (dx / u * hz_ - k.vx) * .08; k.vy += (dy / u * hz_ - k.vy) * .08; k.vz += (dz / u * hz_ - k.vz) * .08;
  const nx = k.x + k.vx, ny = k.y + k.vy, nz = k.z + k.vz, ni = sinirla(ny | 0, 1, NY - 2) * SY + sinirla(nz | 0, 1, NZ - 2) * SZ + sinirla(nx | 0, 1, NX - 2);
  if (!ic[ni] || DOLU[g[ni]] || g[ni] === SU) { k.y += .09; k.vx *= .6; k.vz *= .6; if (!ic[ni]) { k.x += (CX - k.x) * .03; k.z += (CZ - k.z) * .03; k.y -= .15; } if (k.hed && rnd() < .05) k.hed = null; }
  else { k.x = nx; k.y = ny; k.z = nz; }
  if (k.vx * k.vx + k.vz * k.vz > 1e-5) { let f = Math.atan2(k.vz, k.vx) - k.yon; f -= Math.round(f / 6.2832) * 6.2832; k.yon += f * .15; }
  return true;
}

function koyAdim() {
  for (let n = yuruyenler.length - 1; n >= 0; n--) {
    const c = yuruyenler[n];
    if (!yuruyenAdim(c)) { yuruyenler.splice(n, 1); continue; }
    if (!c.ben && ++c.yas === YAS_YAVRU[c.tur]) buyudu(c);
    if (c.kontrollu) { if (c.kalp > 0) c.kalp--; if (c.selam > 0) c.selam--; continue; }
    // Merdivenin üstünde duran, basamağın ortasına basar; alt yarım küpün üstünde duran onun yüzüne (küpün tepesinde havada durmaz)
    const ai = yurI(c) - SY, ayakAlt = g[ai] === MERDIVEN ? .25 : g[ai] === YARIM && !(d[ai] & YARIM_UST) ? .5 : 0;      // (köpek de)
    const hx = (c.poz ? c.poz[0] : c.x + .5) - c.fx, hy = (c.poz ? c.poz[1] : c.y - ayakAlt) - c.fy, hz = (c.poz ? c.poz[2] : c.z + .5) - c.fz, k = c.poz ? .12 : 2.6 / yurAdimi(c);
    c.faz += c.tur === Y_TAVUK ? Math.min(.4, Math.hypot(hx, hz) * 3) : Math.min(.22, Math.hypot(hx, hz) * (c.tur === Y_KOYLU ? .9 : 1.2));      // adım sıklığı gidilen yola uysun
    c.fx += hx * k; c.fy += hy * .25; c.fz += hz * k;
    let f = c.yon - c.fyon; f -= Math.round(f / 6.2832) * 6.2832; c.fyon += f * .14;
  }
  for (let n = kuslar.length - 1; n >= 0; n--) if (!kusAdim(kuslar[n])) kuslar.splice(n, 1);
  // Ağaçlar çoğalınca kuşlar kendiliğinden gelir
  if (ctik % 900 === 450 && gece < .3 && agaclar.length >= 3 && kuslar.length < Math.min(4, agaclar.length >> 1)) {
    const a = agaclar[(rnd() * agaclar.length) | 0];
    kuslar.push(kusYap(a.x + .5, Math.min(NY - 8, a.y + a.boy + 6), a.z + .5, (rnd() * 4) | 0));
  }
  if (ctik % 30 === 15) nesnelerAdim();
  if (ctik % 240 === 120) yapilarBak();
  if (ctik % 120 === 60) kapilarBak();
  if (ctik % 60 === 30) yasamAdim();
}

