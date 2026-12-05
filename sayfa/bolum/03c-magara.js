/* ---------- 1.5: Mağara ve maden ----------
   Adanın taş çekirdeğinde dolambaçlı bir mağara: yamaçtan açılan bir ağız, içeride genişleyip daralan koridorlar, dipte bir oda.
   Duvarlarında kömür, demir, altın ve kristal damarları; ağza yakın kömür, derinde altın ve kristal. Gün ışığı ağızdan içeri birkaç küp
   sızar, ötesi karanlıktır: fener koyarsan ya da oynarken çantadan Fener'i alırsan aydınlanır. Kristal hafifçe ışır.
   Oynarken çantadaki Kazma ile cevheri çıkarırsın (üç vuruş): ambara girer, pazarda satılır.
   Yeni adada mağara kurulurken açılır; 1.5'ten önceki bir dünyada da ilk açılışta, uygun bir yer bulunursa (evlere, ağaçlara, suya uzak). */
const CEVHER = new Uint8Array(64);
for (const t of [KOMUR, DEMIR_C, ALTIN_C, KRISTAL]) CEVHER[t] = 1;
const CEVHER_URUN = { [KOMUR]: 'komur', [DEMIR_C]: 'demir', [ALTIN_C]: 'altin', [KRISTAL]: 'kristal' };
const CEVHER_KR = { [KOMUR]: KR_KOMUR, [DEMIR_C]: KR_DEMIR, [ALTIN_C]: KR_ALTIN, [KRISTAL]: KR_KRISTAL };
// Sütunun en üstteki doğal küpü (taş, toprak, kum, bazalt, cevher); yoksa 0
function dogalUst(x, z) {
  if (x < 1 || x > NX - 2 || z < 1 || z > NZ - 2) return 0;
  for (let y = tavan[z * NX + x] - 1; y >= 1; y--) if (DOGAL[g[y * SY + z * SZ + x]]) return y;
  return 0;
}
// Mağaranın ağzı: bir yapının içinde ya da dibinde, eşyanın yanında, suyun kıyısında (su dolmasın), senin evinin içinde olmaz
function agizUygun(x, z, y, eski) {
  for (const r of yapilar) { const b = yapiKutu(r); if (x >= b[0] - 1 && x < b[2] + 1 && z >= b[1] - 1 && z < b[3] + 1) return false; }
  for (const o of nesneler) if (Math.abs(o.x - x) <= 1 && Math.abs(o.z - z) <= 1) return false;
  for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) for (let dy = -1; dy <= 2; dy++) {
    const xx = x + dx, zz = z + dz, yy = y + dy;
    if (xx < 1 || xx > NX - 2 || zz < 1 || zz > NZ - 2 || yy < 1 || yy > NY - 2) continue;
    const i = yy * SY + zz * SZ + xx, t = g[i];
    if (t === SU || t === LAV || (eski && ozelHucre.has(i))) return false;
  }
  return true;
}
/* Mağarayı kazar. r: rastgele sayı üreteci. eski: kayıtlı bir dünyaya sonradan ekleniyor (daha temkinli). Açıldıysa ağzının yeri, yoksa null. */
function magaraKur(r, eski, gevsek = 0) {      // gevsek (1.6.1, büyük ada, yeni dünya): yer bulunamadıysa 1: yalnızca senin evinin çevresi gözetilir, 2: hiçbir yer
  const DZ = 9;      // deniz düzeyi: mağara bunun üstünde kalır (suyla dolmasın)
  // Kayıtlı dünyada yapıların ve eşyaların altı (iki küp payla) kazılmaz
  const yapiAlti = new Uint8Array(NX * NZ);
  // 1.6.1: Büyük adada yeni dünyada da: yapıların dibinde, senin evinin bahçesinde (üç küp payla), köy meydanında mağara ağzı açılmaz
  const agizYasak = [];      // 1.6.1: ağzın açılamayacağı yerler [x0, z0, x1, z1]
  if (eski || (BUYUK && gevsek < 2)) {
    const isle = (b, p) => { for (let z = b[1] - p; z < b[3] + p; z++) for (let x = b[0] - p; x < b[2] + p; x++) if (x >= 0 && x < NX && z >= 0 && z < NZ) yapiAlti[z * NX + x] = 1; };
    for (const q of yapilar) {
      const ev = !eski && YAPI_T[q.k].oyuncu;
      if (!ev && gevsek) continue;
      const b = ev ? evimKutusu(q) : yapiKutu(q);
      isle(b, ev ? 3 : 2);
      if (!eski) agizYasak.push(ev ? [b[0] - 5, b[1] - 5, b[2] + 5, b[3] + 5] : [b[0] - 3, b[1] - 3, b[2] + 3, b[3] + 3]);
    }
    if (!eski && !gevsek && koyMeydan) { const b = [koyMeydan[0] - 5, koyMeydan[1] - 5, koyMeydan[0] + 6, koyMeydan[1] + 6]; isle(b, 2); agizYasak.push([b[0] - 3, b[1] - 3, b[2] + 3, b[3] + 3]); }
  }
  if (eski) {
    for (const o of nesneler) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const x = o.x + dx, z = o.z + dz; if (x >= 0 && x < NX && z >= 0 && z < NZ) yapiAlti[z * NX + x] = 1; }
  }
  for (let deneme = 0; deneme < 130; deneme++) {
    const alcak = deneme >= 90;      // alçak adada son denemeler: koridor iki küp yüksek, tepe daha az örtülü
    // Tepenin içinde bir çekirdek nokta: üstünde en az beş küp doğal örtü
    const a0 = r() * 6.283, u0 = 2 + r() * 15, px = Math.round(CX + Math.cos(a0) * u0), pz = Math.round(CZ + Math.sin(a0) * u0);
    const ph = dogalUst(px, pz);
    if (ph < DZ + (alcak ? 5 : 6)) { magaraTani.ph++; continue; }
    const fy0 = Math.max(DZ + 1, Math.min(ph - 5, DZ + 1 + ((r() * 3) | 0)));
    // Ağız yönü: yüzeyin en hızlı alçaldığı yan
    let enA = -1, enD = 0;
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * 6.283, x = Math.round(px + Math.cos(a) * 9), z = Math.round(pz + Math.sin(a) * 9), h = dogalUst(x, z);
      if (!h || h < DZ + 1) continue;
      const dus = ph - h + r() * 1.5;
      if (dus > enD) { enD = dus; enA = a; }
    }
    if (enA < 0 || enD < 3) { magaraTani.yon++; continue; }
    // Plan: önce ağza giden ana koridor (çekirdekten dışarı), sonra iki yan kol ve dipte oda. Kazılacak küpler önce listelenir; uygunsa kazılır.
    const kaz = new Map();      // küp → derinlik (ağızdan uzaklık, adım)
    let agiz = null, tamam = true;
    // Bir küp kazılabilir mi: 0 kazılacak, 1 zaten açık (dışarı), −2 bu küp kalır (tavanı ince, yapının altı), −1 olmaz (su, lav, yapı küpü: bu yer bırakılır)
    const kazHucre = (x, y, z, der, acik) => {
      if (x < 2 || x > NX - 3 || z < 2 || z > NZ - 3 || y < DZ + 1 || y > NY - 4) return -2;
      const i = y * SY + z * SZ + x, t = g[i];
      if (!ic[i]) return -2;
      if (kaz.has(i)) return 0;
      if (t === HAVA || OT[t] || t === BUHAR) return 1;      // dışarıya çıktı
      if (t !== TAS && t !== TOPRAK && t !== KUL && !(acik && t === KUM)) return -2;      // kum çöker; yapı, ağaç küpü kazılmaz (1.6: ağzın önündeki kum kazılır, çevresi taşlaşır)
      for (let q = 0; q < 6; q++) { const n = i + K6[q]; if (g[n] === SU || g[n] === LAV) return -1; }
      const ust = g[i + SY];
      if (ust !== HAVA && !DOGAL[ust] && !OT[ust] && ust !== BUHAR && !kaz.has(i + SY)) return -2;      // üstündeki ağacı, yapıyı, eşyayı taşıyan küp kalır
      if (yapiAlti[z * NX + x]) return -2;
      if (!acik) {
        // Tavanda en az iki küp sağlam örtü (taş ya da toprak; kum çöker)
        const a1 = g[i + SY], a2 = g[i + 2 * SY];
        if (!((a1 === TAS || a1 === TOPRAK || kaz.has(i + SY)) && (a2 === TAS || a2 === TOPRAK || kaz.has(i + 2 * SY) || kaz.has(i + SY)))) return -2;
        if (dogalUst(x, z) < y + 3) return -2;
      }
      kaz.set(i, der);
      return 0;
    };
    // Koridor dilimi: (cx, cz) çevresinde rw yarıçaplı, fy tabandan hh yükseklikte; kenarı alçak (yuvarlak tavan)
    const dilim = (cx, fy, cz, rw, hh, der, acik) => {
      let disari = 0;
      for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
        const e = ((Math.round(cx) + dx - cx) ** 2 + (Math.round(cz) + dz - cz) ** 2) / (rw * rw);
        if (e > 1) continue;
        const ust = hh - (e > .55 ? 1 : 0);
        for (let y = fy; y <= fy + ust; y++) { const s = kazHucre(Math.round(cx) + dx, y, Math.round(cz) + dz, der, acik); if (s === -1 && !acik) return -1; if (s > 0) disari++; }
      }
      return disari;
    };
    // Ana koridor: çekirdekten ağıza
    let x = px, z = pz, fy = fy0, a = enA, adim = 0;
    const iz = [];
    for (; adim < 40; adim++) {
      iz.push([x, fy, z]);
      const h = dogalUst(Math.round(x), Math.round(z));
      const acik = h < fy + 3;      // yüzeye yaklaştı: ağız kazılır
      const s = dilim(x, fy, z, 1.25 + r() * .5, alcak ? 1 : 2, adim, acik);
      if (s < 0) { tamam = false; break; }
      if (acik && (h <= fy || s > 3)) { agiz = [Math.round(x), fy, Math.round(z)]; break; }
      a += (r() - .5) * .5;
      x += Math.cos(a) * .9; z += Math.sin(a) * .9;
      if (r() < .12 && !acik) fy = Math.max(DZ + 2, Math.min(fy + (r() < .5 ? 1 : -1), dogalUst(Math.round(x), Math.round(z)) - 4));
    }
    if (!tamam) { magaraTani.koridor++; continue; }
    if (!agiz) { magaraTani.agizYok++; continue; }
    if (iz.length < 8) { magaraTani.kisa++; continue; }
    if (!agizUygun(agiz[0], agiz[2], agiz[1], eski) || agizYasak.some(b => agiz[0] >= b[0] && agiz[0] < b[2] && agiz[2] >= b[1] && agiz[2] < b[3])) { magaraTani.uygun++; continue; }
    // Derinlik: ağızdan uzaklık (ana koridorda adım sayısının tersi)
    const N_ANA = iz.length;
    for (const [i, der] of kaz) kaz.set(i, N_ANA - der);
    // Dipte oda: çekirdeğin çevresinde, kubbeli
    const oda = (cx, fy_, cz, R, H, der) => {
      for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) {
        const e = (dx * dx + dz * dz) / (R * R);
        if (e > 1) continue;
        const ust = Math.max(1, Math.round(H * Math.sqrt(1 - e)));
        for (let y = fy_; y <= fy_ + ust; y++) if (kazHucre(cx + dx, y, cz + dz, der, false) < 0) { /* kazılamayan küp kalır: oda biraz düzensiz olur */ }
      }
    };
    oda(px, fy0, pz, 3 + r() * .6, alcak ? 2 : 3, N_ANA + 2);
    // Yan kollar: çekirdekten ya da ana koridorun ortasından içeri doğru
    for (let k = 0; k < 2; k++) {
      const bas = k === 0 ? [px, fy0, pz] : iz[(N_ANA / 2) | 0];
      let bx = bas[0], bz = bas[2], by = bas[1], ba = enA + Math.PI + (r() - .5) * 2.2 + (k ? 1.4 : 0);
      for (let s = 0; s < 9 + r() * 7; s++) {
        if (dilim(bx, by, bz, 1.1 + r() * .45, alcak ? 1 : 2, (k === 0 ? N_ANA : N_ANA / 2) + s, false) < 0) break;
        ba += (r() - .5) * .7; bx += Math.cos(ba) * .9; bz += Math.sin(ba) * .9;
        if (r() < .15) by = Math.max(DZ + 2, Math.min(by + (r() < .5 ? 1 : -1), dogalUst(Math.round(bx), Math.round(bz)) - 4));
      }
      if (k === 0 && r() < .7) oda(Math.round(bx), by, Math.round(bz), 2.4, 2, N_ANA + 10);
    }
    // Kaz: küpler hava olur. Tabandaki toprak taşa döner (karanlıkta çim bitmez).
    for (const i of kaz.keys()) { g[i] = HAVA; d[i] = 0; }
    // 1.6: Açılan yere bitişik kum ve ağzın çevresindeki kum taşlaşır: yoksa kayıp ağzı ve koridoru kapatır, ardından su gelir (içerideki köylü kapalı kalırdı)
    const taslas = j => { if (j > SY && j < N - SY && g[j] === KUM) { g[j] = TAS; d[j] = 0; } };
    for (const i of kaz.keys()) for (let dy = 0; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) taslas(i + dy * SY + dz * SZ + dx);
    for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) for (let dy = -1; dy <= 4; dy++) { const xx = agiz[0] + dx, zz = agiz[2] + dz; if (xx > 0 && xx < NX - 1 && zz > 0 && zz < NZ - 1) taslas((agiz[1] + dy) * SY + zz * SZ + xx); }
    for (const i of kaz.keys()) { const a_ = i - SY; if (g[a_] === TOPRAK && !kaz.has(a_)) { g[a_] = TAS; d[a_] = 0; } }
    // Cevher: duvarlarda, tabanda, tavanda. Derinlik arttıkça değerlisi çıkar; kümeler hâlinde.
    const duvar = [];
    for (const [i, der] of kaz) for (let q = 0; q < 6; q++) { const n = i + K6[q]; if (g[n] === TAS && !kaz.has(n)) duvar.push([n, der]); }
    for (let k = duvar.length - 1; k > 0; k--) { const j = (r() * (k + 1)) | 0, t = duvar[k]; duvar[k] = duvar[j]; duvar[j] = t; }
    const sayi = { [KOMUR]: 0, [DEMIR_C]: 0, [ALTIN_C]: 0, [KRISTAL]: 0 };
    const koy = (n, t) => {
      if (g[n] !== TAS) return;
      g[n] = t; d[n] = 0; sayi[t]++;
      const kume = t === KOMUR ? 3 : t === KRISTAL ? 2 : 1;
      for (let m = 0; m < kume; m++) { const e = n + K6[(r() * 6) | 0]; if (g[e] === TAS && r() < .6) { g[e] = t; d[e] = 0; sayi[t]++; } }
    };
    const tur = der => {
      const p = r();
      if (der < 6) return p < .1 ? KOMUR : 0;
      if (der < 14) return p < .06 ? KOMUR : p < .1 ? DEMIR_C : 0;
      return p < .03 ? KOMUR : p < .065 ? DEMIR_C : p < .085 ? ALTIN_C : p < .105 ? KRISTAL : 0;
    };
    for (const [n, der] of duvar) { const t = tur(der); if (t) koy(n, t); }
    // Her cevherden en az birkaç tane olsun (derin yerlerde)
    const derin = duvar.filter(q => q[1] >= 10);
    for (const [t, en] of [[KOMUR, 6], [DEMIR_C, 4], [ALTIN_C, 2], [KRISTAL, 3]]) {
      const yer = t === KOMUR ? duvar : derin.length ? derin : duvar;
      for (let m = 0; m < 30 && sayi[t] < en && yer.length; m++) koy(yer[(r() * yer.length) | 0][0], t);
    }
    kirli = true; uyandir();
    magaraAgiz = agiz;
    return agiz;
  }
  return null;
}
let magaraAgiz = null;      // son açılan mağaranın ağzı (sınamalar için)
const magaraTani = { ph: 0, yon: 0, koridor: 0, agizYok: 0, kisa: 0, uygun: 0 };

/* Gün ışığı (gök) hacmi: her küpe göğün ne kadar ulaştığı (0 karanlık … 255 açık). Göğü yalnızca doğal küpler (taş, toprak, kum, cevher)
   kapatır: evin çatısı, yaprak, tahta kapatmaz (evlerin içi eskisi gibi aydınlık kalır). Üstü doğal küple örtülü küpe ışık yandan,
   saydam küplerin (hava, su, cam…) içinden gelir ve her küpte azalır: mağaranın ağzından içeri birkaç küp sızar.
   Doğal küpler değişince (kazılınca, dökülünce) yeniden hesaplanır; çizim onu dokuya yükler. */
const DOGAL = new Uint8Array(64);
for (const t of [TAS, TOPRAK, KUM, BAZALT, KUL, KOMUR, DEMIR_C, ALTIN_C, KRISTAL]) DOGAL[t] = 1;
const gokI = new Uint8Array(N), gokK = new Int32Array(N);
let gokIz = -1, gokSurum = 0;      // doğal küplerin izi (değişince yeniden hesaplanır); hesaplandıkça artar (çizim yükler)
const GOK_AZAL = 34;
function gokHesapla() {
  gokI.fill(0);
  for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) {
    let acik = true;
    for (let y = NY - 1; y >= 0; y--) {
      const i = y * SY + z * SZ + x;
      if (!ic[i]) { gokI[i] = 255; continue; }
      if (acik && DOGAL[g[i]]) acik = false;
      if (acik) gokI[i] = 255;
    }
  }
  // Yayılım: aydınlık, saydam küplerden karanlık komşulara
  let bas = 0, son = 0;
  for (let i = SY; i < N - SY; i++) {
    if (gokI[i] !== 255 || OPAK[g[i]] || !ic[i]) continue;
    for (let q = 0; q < 6; q++) { const n = i + K6[q]; if (gokI[n] < 255 - GOK_AZAL && !OPAK[g[n]] && ic[n]) { gokK[son++] = i; break; } }
  }
  while (bas < son) {
    const i = gokK[bas++], v = gokI[i] - GOK_AZAL;
    if (v <= 0) continue;
    for (let q = 0; q < 6; q++) {
      const n = i + K6[q];
      if (n < SY || n >= N - SY || gokI[n] >= v || OPAK[g[n]] || !ic[n]) continue;
      gokI[n] = v;
      if (son < N) gokK[son++] = n;
    }
  }
  gokSurum++;
}
// Doğal küplerin izi: yalnızca onlar değiştiyse yeniden hesaplanır
function gokGuncelle() {
  let h = 0;
  for (let i = 0; i < N; i++) if (DOGAL[g[i]]) h = (Math.imul(h, 31) + i) | 0;
  if (h === gokIz) return false;
  gokIz = h; gokHesapla();
  return true;
}
const gokDegeri = (x, y, z) => { const xi = x | 0, yi = y | 0, zi = z | 0; return xi < 0 || xi >= NX || yi < 0 || yi >= NY || zi < 0 || zi >= NZ ? 255 : gokI[yi * SY + zi * SZ + xi]; };
const karanlikMi = (x, y, z) => gokDegeri(x, y, z) < 140;

/* Kazma: oynarken çantadan seçilir. Cevhere üç kez vurulunca çıkar, ambara girer (kömürden iki tane). Geri alınmaz. */
const kazVurus = new Map();
function cevherKaz(i, tekrar) {
  const t = g[i];
  if (!CEVHER[t]) return false;
  if (elGozler[elSecili] !== 'kazma') { if (!tekrar) bildir('Cevheri kazmayla çıkarırsın: çantadan Kazma’yı seç (R).'); return false; }
  const x = i % NX + .5, y = ((i / SY) | 0) + .5, z = ((i / NX) | 0) % NZ + .5, kr = CEVHER_KR[t];
  const n = (kazVurus.get(i) || 0) + 1;
  for (let q = 0; q < 4; q++) tozEkle(T_KIRINTI, x + (rnd() - .5) * .9, y + (rnd() - .5) * .9, z + (rnd() - .5) * .9, (rnd() - .5) * .04, .02 + rnd() * .03, (rnd() - .5) * .04, 30 + rnd() * 20, .05, rnd() < .5 ? KR_TAS : kr);
  sesCal('kazma', .5);
  if (n < 3) { kazVurus.set(i, n); if (kazVurus.size > 40) kazVurus.clear(); return true; }
  kazVurus.delete(i);
  g[i] = HAVA; d[i] = 0; kirli = true; uyandir();
  const k = CEVHER_URUN[t], adet = urunEkle(k, t === KOMUR ? 2 : 1);
  for (let q = 0; q < 12; q++) tozEkle(T_KIRINTI, x + (rnd() - .5) * .6, y + (rnd() - .5) * .6, z + (rnd() - .5) * .6, (rnd() - .5) * .06, .03 + rnd() * .04, (rnd() - .5) * .06, 40 + rnd() * 25, .055, kr);
  for (let q = 0; q < 6; q++) tozEkle(T_PARILTI, x + (rnd() - .5) * .6, y + (rnd() - .5) * .6, z + (rnd() - .5) * .6, 0, .02, 0, 30 + rnd() * 15, .08);
  sesCal('cevher', .5); olay(K_MADEN);
  etiket(adet ? URUN[k].ad + ' çıkardın: ambarda ' + URUN[k].al() : 'Ambarda ' + URUN[k].ad.toLocaleLowerCase('tr') + ' dolu (' + EN_URUN + ').');
  return true;
}
// Oynarken mağaraya girince (karanlıkta, üstü taşla örtülü): keşif ve bir kez ipucu
let magaraIpucu = false;
function magaraBak() {
  if (!kontrol || !koyluMu(kontrol) || (ctik & 31)) return;
  const x = kontrol.px | 0, y = (kontrol.py + 1.2) | 0, z = kontrol.pz | 0;
  if (gokDegeri(x, y, z) > 150 || dogalUst(x, z) <= y) return;
  olay(K_MAGARA);
  if (!magaraIpucu && elGozler[elSecili] !== 'fener') { magaraIpucu = true; bildir('Mağaradasın. İçerisi karanlık: çantadan Fener’i seç (R) ya da bir fener koy. Cevheri Kazma ile çıkarırsın.'); }
}
