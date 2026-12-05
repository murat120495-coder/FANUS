/* ---------- Yönetme: bir canlının gözünden ya da arkasından fanusu gezme ---------- */
let kontrol = null;      // { tip, c, birinci, bakY, bakE, uzak, px, py, pz, vy, yerde, tus, … }
const yonetCubuk = document.getElementById('yonetCubuk'), yonetAd = document.getElementById('yonetAd'), yonetIpucu = document.getElementById('yonetIpucu'), yonetBakis = document.getElementById('yonetBakis');
const YONET_LISTE = { yuruyen: () => yuruyenler, balik: () => baliklar, kus: () => kuslar, kelebek: () => kelebekler, yengec: () => yengecler };
const yonetAdi = k => k.tip === 'yuruyen' ? (k.c.ben ? 'Sen' : ['Köylü', 'Koyun', 'Tavuk', 'Köpek', 'İnek', 'At', 'Kedi', 'Tavşan'][k.c.tur]) : { balik: 'Balık', kus: 'Kuş', kelebek: 'Kelebek', yengec: 'Yengeç' }[k.tip];
const yonetGoz = k => k.tip !== 'yuruyen' ? (k.tip === 'yengec' ? .5 : .12) : k.c.tur !== Y_KOYLU ? [1.5, .72, .46, .62, 1.15, 1.75, .36, .32][k.c.tur] :
  1.5 * (k.c.yas < YAS_ERGEN ? .5 + .38 * k.c.yas / YAS_ERGEN : 1) * (k.tekne && !k.olta ? .6 : k.otur ? (k.otur.tip === 'yat' ? .34 : .74) : 1) + (k.at ? 1.02 : 0);      // 1.1: atın üstünde göz yükselir
const yonetBoy = k => k.tip === 'yuruyen' ? Y_BOY[k.c.tur] + (k.at ? 1 : 0) : 1;      // binici atın üstünde: bir küp daha
const elCubuk = document.getElementById('elCubuk'), elCanta = document.getElementById('elCanta'), elCantaIc = document.getElementById('elCantaIc'), elCantaAd = document.getElementById('elCantaAd'), yonetIstem = document.getElementById('yonetIstem');
const UZANMA = 5;                 // köylünün kolu en çok bu kadar küp öteye uzanır
let elKoy = false;                // sol tık ne yapar: false kırar, true koyar (sağ tık hep öbürünü yapar)
const koyluMu = k => !!k && k.tip === 'yuruyen' && k.c.tur === Y_KOYLU;

/* ---------- Çanta ve malzeme çubuğu ----------
   Çanta, köylünün koyabildiği her şeydir: yapı malzemeleri (BLOK; kimliği 'b' + sırası), doğadan yedi şey, ekin tohumları ('t' + tür)
   ve eşyalar ('m:' + eşyanın anahtarı). Çubuğun on gözüne bunlardan istediğin konur (1–9, 0 ile seçilir); gözler tercihlerde saklanır. */
const DOGA = [
  { k: 'su', ad: 'Su', sim: 'su' }, { k: 'kum', ad: 'Kum', sim: 'kum' }, { k: 'toprak', ad: 'Toprak', sim: 'toprak' }, { k: 'kar', ad: 'Kar', sim: 'kartopu' },
  { k: 'lav', ad: 'Lav', sim: 'lav' }, { k: 'tohum', ad: 'Tohum', sim: 'tohum' }, { k: 'fidan', ad: 'Fidan', sim: 'fidan' },
];
// Araçlar: malzeme değil, iş gören şeyler. Alan kopyala: iki köşesine tıklanan alanı (duvar, ev) kopyalar, başka yere yapıştırır.
const ARACLAR = [{ k: 'alan', ad: 'Alan kopyala', sim: 'alan' }, { k: 'kartopu', ad: 'Kartopu', sim: 'kartopu' },      // 1.1: kartopu (sağ tıkla atılır)
  { k: 'kazma', ad: 'Kazma', sim: 'kazma' }, { k: 'fener', ad: 'Fener', sim: 'e:elfeneri' }];      // 1.5: kazma cevheri çıkarır; fener elde yanar, sağ tıkla bir fener konur
const dogaArac = id => DOGA.find(D => D.k === id) || ARACLAR.find(A => A.k === id);
const GOZ_ILK = ['b0', 'b1', 'b2', 'b3', 'b4', 'b19', 'b6', 'toprak', 'kum', 'su'];
let elGozler = GOZ_ILK.slice(), elSecili = 0, cantaAcik = false;
const blokNo = id => /^b\d+$/.test(id) ? +id.slice(1) : -1;
const ekinNo = id => /^t[0-3]$/.test(id) ? +id[1] : -1;
const esyaNo = id => { const k = typeof id === 'string' && id.startsWith('m:') ? id.slice(2) : ''; return k && Object.hasOwn(ESYA_NO, k) && !ESYA_T[ESYA_NO[k]].gizli && !ESYA_T[ESYA_NO[k]].yapiya && !pazarKilitli(k) ? ESYA_NO[k] : -1; };
// 0.8.1'e kadar çantadaki süs "Kapı"nın gözü artık gerçek kapıyı (Tahta kapı) koyar
const gozDuzelt = id => id === 'm:kapi' ? 'b' + KAPI_TAHTA_NO : id;
const gozGecerli = id => typeof id === 'string' && (blokNo(id) >= 0 ? blokNo(id) < BLOK.length : ekinNo(id) >= 0 || esyaNo(id) >= 0 || !!dogaArac(id));
const gozAdi = id => blokNo(id) >= 0 ? BLOK[blokNo(id)].ad : ekinNo(id) >= 0 ? EKIN_T[ekinNo(id)].ad + ' tohumu' : esyaNo(id) >= 0 ? ESYA_T[esyaNo(id)].ad : dogaArac(id).ad;
const gozSimge = id => simge(blokNo(id) >= 0 ? 'b:' + blokNo(id) : ekinNo(id) >= 0 ? EKIN_SIMGE[ekinNo(id)] : esyaNo(id) >= 0 ? 'e:' + id.slice(2) : dogaArac(id).sim);
// Saklanmış gözleri yükler: tanınmayan ya da eksik göz ilk hâline döner
function gozlerAyarla(dizi) { elGozler = GOZ_ILK.map((ilk, n) => { const id = Array.isArray(dizi) ? gozDuzelt(dizi[n]) : null; return gozGecerli(id) ? id : ilk; }); if (kontrol) elCiz(); }
const odakla = () => { try { kanvas.focus({ preventScroll: true }); } catch (_) {} };
const IK = ic => '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ic + '</svg>';
const IK_CANTA = IK('<rect x="3" y="3" width="4.6" height="4.6" rx="1.1"/><rect x="10.4" y="3" width="4.6" height="4.6" rx="1.1"/><rect x="3" y="10.4" width="4.6" height="4.6" rx="1.1"/><rect x="10.4" y="10.4" width="4.6" height="4.6" rx="1.1"/>');
const IK_GOZ = IK('<path d="M1.8 9s2.7-4.6 7.2-4.6S16.2 9 16.2 9s-2.7 4.6-7.2 4.6S1.8 9 1.8 9z"/><circle cx="9" cy="9" r="2.1"/>');
const IK_ARKA = IK('<circle cx="9" cy="5.3" r="2.4"/><path d="M4 15.4c.5-3.1 2.4-4.8 5-4.8s4.5 1.7 5 4.8"/>');
const IK_CIK = IK('<path d="M4.6 4.6l8.8 8.8M13.4 4.6l-8.8 8.8"/>');
// Çubuk: iş düğmesi (Q), on göz, çanta (R), bakış (V) ve çıkış (X)
function elCiz() {
  const var_ = koyluMu(kontrol);
  elCubuk.hidden = !var_; kok.classList.toggle('elde', var_);
  if (!var_) { cantaAc(false); return; }
  const bn = blokNo(elGozler[elSecili]);
  if (bn >= 0) blokSec = bn;
  elCubuk.textContent = '';
  const dugme = (sinif, ic, baslik, f) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'el-goz' + (sinif ? ' ' + sinif : ''); b.innerHTML = ic; b.title = baslik; b.setAttribute('aria-label', baslik);
    b.addEventListener('click', () => { f(); odakla(); });
    elCubuk.appendChild(b);
    return b;
  };
  dugme('el-is', simge(elKoy ? 'blok' : 'kazma') + '<i>Q</i>', (elKoy ? 'Sol tık koyar, sağ tık kırar' : 'Sol tık kırar, sağ tık koyar') + ' (Q ile değişir)', elIsDegis);
  for (let n = 0; n < 10; n++) {
    const id = elGozler[n], b = dugme('', gozSimge(id) + '<i>' + ((n + 1) % 10) + '</i>', gozAdi(id) + ' (' + ((n + 1) % 10) + ')', () => elSec(n));
    b.dataset.goz = n; b.setAttribute('aria-pressed', n === elSecili ? 'true' : 'false');
  }
  dugme('el-canta', IK_CANTA + '<i>R</i>', 'Çanta: bütün malzemeler (R)', () => cantaAc(!cantaAcik)).setAttribute('aria-expanded', cantaAcik ? 'true' : 'false');
  const ayrac = document.createElement('span'); ayrac.className = 'el-ayrac'; elCubuk.appendChild(ayrac);
  dugme('el-kucuk', kontrol.birinci ? IK_ARKA : IK_GOZ, kontrol.birinci ? 'Arkasından bak (V)' : 'Gözünden bak (V)', yonetBakisDegis);
  dugme('el-kucuk el-cik', IK_CIK, 'Çık (X)', yonetBitir);
}
function elIsDegis() { elKoy = !elKoy; sesCal('tik', .5); elCiz(); yonetYaz(); bildir(elKoy ? 'Sol tık koyar, sağ tık kırar.' : 'Sol tık kırar, sağ tık koyar.'); }
function elSec(n) { if (n < 0 || n > 9) return; elSecili = n; sesCal('tik', .5); elCiz(); if (cantaAcik) cantaCiz(); etiket(gozAdi(elGozler[n])); }
// Çanta: bütün malzemeler bir arada. Dokunulan şey seçili göze konur; çubukta zaten varsa o göz seçilir.
function cantaAc(v) {
  v = !!v && koyluMu(kontrol);
  if (v === cantaAcik) return;
  cantaAcik = v; elCanta.hidden = !v; kok.classList.toggle('canta-acik', v);
  if (v) cantaCiz();
  const b = elCubuk.querySelector('.el-canta');
  if (b) b.setAttribute('aria-expanded', v ? 'true' : 'false');
  sesCal('tik', .5);
}
function cantaCiz() {
  elCantaIc.textContent = '';
  const secili = elGozler[elSecili];
  elCantaAd.textContent = 'Seçili göz: ' + gozAdi(secili) + '. Bir şeye dokun, o göze konsun.';
  const grup = (ad, idler) => {
    const h = document.createElement('div'); h.className = 'canta-grup'; h.textContent = ad; elCantaIc.appendChild(h);
    for (const id of idler) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'canta-oge' + (elGozler.includes(id) ? ' gozde' : ''); b.dataset.id = id; b.innerHTML = gozSimge(id) + (elGozler.includes(id) ? '<i>' + ((elGozler.indexOf(id) + 1) % 10) + '</i>' : ''); b.title = gozAdi(id); b.setAttribute('aria-label', gozAdi(id));
      b.setAttribute('aria-pressed', id === secili ? 'true' : 'false');
      b.addEventListener('click', () => { cantaKoy(id); odakla(); });
      b.addEventListener('pointerenter', () => { elCantaAd.textContent = gozAdi(id) + (elGozler.includes(id) ? ' (çubukta, ' + ((elGozler.indexOf(id) + 1) % 10) + ')' : ''); });
      elCantaIc.appendChild(b);
    }
  };
  grup('Yapı malzemeleri', BLOK.map((B, n) => 'b' + n));
  grup('Doğa', DOGA.map(D => D.k));
  grup('Araçlar', ARACLAR.map(A => A.k));
  grup('Tohumlar', EKIN_T.map((E, n) => 't' + n));
  grup('Eşyalar', cesitler('esya').map(c => 'm:' + ESYA_T[c.n].k));
}
function cantaKoy(id) {
  id = gozDuzelt(id);
  if (!gozGecerli(id)) return;
  const var_ = elGozler.indexOf(id);
  if (var_ >= 0) elSecili = var_; else elGozler[elSecili] = id;
  sesCal('tik', .5); elCiz(); if (cantaAcik) cantaCiz(); etiket(gozAdi(id)); tercihSakla();
}

/* ---------- Yönetme çubuğu kendiliğinden gizlenir; yerine o an ne yapılabileceğini söyleyen küçük ipucu çıkar ---------- */
let cubukZ = 0, cubukUst = false;
// Çubuğu gösterir; süre dolunca (fare üstünde değilse) gizler. Köylüde tümüyle kaybolur (düğmeleri malzeme çubuğundadır), öbür canlılarda küçülür.
function yonetCubukGoster(sure) {
  kok.classList.remove('cubuk-sakli'); clearTimeout(cubukZ);
  cubukZ = setTimeout(() => { if (kontrol && !cubukUst) kok.classList.add('cubuk-sakli'); }, sure || 6500);
}
function yonetCubukDegis() { if (kok.classList.contains('cubuk-sakli')) yonetCubukGoster(8000); else { clearTimeout(cubukZ); kok.classList.add('cubuk-sakli'); } }
// Fare alttaki çubukların üstünde bir süre durursa yönetme çubuğu geri gelir (göz seçmek için üstünden geçmek yetmez); ayrılınca yine çekilir.
let cubukBekle = 0;
for (const el of [yonetCubuk, elCubuk]) {
  el.addEventListener('pointerenter', () => { cubukUst = true; clearTimeout(cubukBekle); if (el === elCubuk) cubukBekle = setTimeout(() => { if (kontrol && cubukUst) yonetCubukGoster(2500); }, 650); });      // küçülmüş çubuk üstüne gelince açılmaz: düğmeleri imlecin altından kaymasın
  el.addEventListener('pointerleave', () => { cubukUst = false; clearTimeout(cubukBekle); if (kontrol && !kok.classList.contains('cubuk-sakli')) yonetCubukGoster(2500); });
}
// Kısa bir etiket (seçilen malzemenin adı): ipucunun yerinde bir iki saniye durur
function etiket(m) { if (kontrol) { kontrol.etiket = { m, z: ctik + 85 }; yonetIstemYaz(); } }
const htmlKac = m => m.replace(/[&<>]/g, h => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[h]));
function yonetIstemYaz() {
  const k = kontrol;
  let m = '';
  if (koyluMu(k)) {
    if (k.etiket && ctik < k.etiket.z) m = '<b>' + htmlKac(k.etiket.m) + '</b>';
    else {
      const e = yonetIsNe(), parca = [];
      if (k.tasi) parca.push('<b>' + htmlKac(ESYA_T[k.tasi.k].ad) + '</b> elinde', '<kbd>Tık</kbd>Bırak', '<kbd>T</kbd>Çevir', '<kbd>C</kbd>Yerine koy');      // 1.3
      if (e && e.ad) parca.push('<kbd>E</kbd>' + htmlKac(e.ad));
      if (k.tasi) { /* taşırken alan ve kartopu ipuçları çıkmaz */ }
      else if (elGozler[elSecili] === 'alan' && !k.otur) {
        const kir = elKoy ? 'Sağ tık' : 'Tık', koy = elKoy ? 'Tık' : 'Sağ tık';
        if (alanKose && alanKose.goz === elSecili) parca.push('<kbd>' + kir + '</kbd>Karşı köşe');
        else { parca.push('<kbd>' + kir + '</kbd>' + (alanSablon ? 'Yeni alan' : 'İlk köşe')); if (alanSablon) parca.push('<kbd>' + koy + '</kbd>Yapıştır'); }
      }
      if (elGozler[elSecili] === 'kartopu' && !k.otur && !k.tasi) parca.push('<kbd>' + (elKoy ? 'Tık' : 'Sağ tık') + '</kbd>Kartopu at');
      if (onizle && onizle.hayalet && !onizle.donmez && !k.tasi) parca.push('<kbd>T</kbd>Çevir');
      if (!k.otur) { const f = k.olta ? 'Oltayı topla' : k.c.yas >= YAS_ERGEN && oltaYeri(k, k.c) ? 'Olta at' : ''; if (f) parca.push('<kbd>F</kbd>' + f); }
      if (k.c.ben && !k.tasi && !k.tekne) { const kp = kopekBul(); if (kp && !kp.kontrollu && (kp.fx - k.px) ** 2 + (kp.fz - k.pz) ** 2 < 49 && Math.abs(kp.fy - k.py) < 3) parca.push('<kbd>G</kbd>' + (kp.pes ? 'Köpek burada kalsın' : 'Köpek peşimden gelsin')); }      // 1.3
      m = parca.join('<i></i>');
    }
  }
  if (m !== k.istemM) { k.istemM = m; yonetIstem.innerHTML = m; yonetIstem.hidden = !m; }
}

/* ---------- Köylüyle oynamak: tek tek küp kırma ve koyma, su, olta, sandal, eşya kullanma ---------- */
// İmlecin gösterdiği küp: kameradan çıkan ışının ilk değdiği yer. uzak: köylünün uzanamayacağı kadar ötede.
function yonetHedef(e) {
  const k = kontrol, r = kanvas.getBoundingClientRect();
  if (!r.width || !kam.persp) return null;
  const nx = (e.clientX - r.left) / r.width * 2 - 1, ny = 1 - (e.clientY - r.top) / r.height * 2, { r0, r1, r2 } = kam, a = nx / kam.px, b = ny / kam.py;
  let dx = r0[0] * a + r1[0] * b - r2[0], dy = r0[1] * a + r1[1] * b - r2[1], dz = r0[2] * a + r1[2] * b - r2[2];
  const u = Math.hypot(dx, dy, dz);
  let ox = kam.goz[0], oy = kam.goz[1], oz = kam.goz[2];
  dx /= u; dy /= u; dz /= u;
  let h0 = vur(ox, oy, oz, dx, dy, dz);
  // Göze çok yakın, seyrelip neredeyse görünmeyen küpler hedef olmaz: ışın onların ardından yeniden atılır
  for (let n = 0, yol = 0, atla = kam.silik * .6; n < 8 && atla > 0 && h0 && !h0.hava; n++) {
    if (yol + (h0.t !== undefined ? h0.t : hucreT(ox, oy, oz, dx, dy, dz, h0.i)) >= atla) break;
    const c = hucreCikis(ox, oy, oz, dx, dy, dz, h0.i) + 1e-3;
    ox += dx * c; oy += dy * c; oz += dz * c; yol += c;
    h0 = vur(ox, oy, oz, dx, dy, dz);
  }
  // Açık kapının kanadı küpünün dışına taşar: kanada değen ışın kapıyı seçer
  const hT = () => h0.t !== undefined ? h0.t : hucreT(ox, oy, oz, dx, dy, dz, h0.i);
  const kv = kapiAci.size ? kanatVur(ox, oy, oz, dx, dy, dz, h0 && !h0.hava ? hT() : 1e9) : null;
  if (kv) h0 = { i: kv.i, b: kv.i, hava: false };
  // Köy evlerinin süs kapısı ve sandal küp tutmaz: ışın onlara değiyorsa onlar seçilir (kaldırılabilsin, kopyalanabilsin; arkadaki su silinmesin)
  const sv = susKapiVur(ox, oy, oz, dx, dy, dz, kv ? kv.t : h0 && !h0.hava ? hT() : 1e9);
  if (sv) { const i = sv.o.y * SY + sv.o.z * SZ + sv.o.x; h0 = { i, b: i, hava: false }; }
  if (!h0 || h0.hava) return null;
  const h = hedefYap(h0.i, h0.b, false), ux = h.x + .5 - k.px, uy = h.y + .5 - (k.py + 1), uz = h.z + .5 - k.pz;
  h.yy = sinirla(oy + dy * (kv || sv ? hucreT(ox, oy, oz, dx, dy, dz, h0.i) : hT()) - h.y, 0, 1);      // ışının küpe değdiği yerin yüksekliği (0–1): yarım küp üst yarıya mı
  h.uzak = ux * ux + uy * uy + uz * uz > UZANMA * UZANMA;
  if (sv) h.esya = sv.o;
  return h;
}
// Köy evlerinin süs kapısı ("Kapı" eşyası) ve sandal küp tutmaz: ışın (birim yön) kutularına tEn'den önce değiyor mu? En yakını: { o, t }
function susKapiVur(ox, oy, oz, dx, dy, dz, tEn) {
  let iyi = null;
  const kk = ESYA_NO.kapi;
  for (const o of nesneler) {
    if ((o.k !== kk && !ESYA_T[o.k].yuzer) || (o.x + .5 - ox) ** 2 + (o.y + 1 - oy) ** 2 + (o.z + .5 - oz) ** 2 > 144) continue;
    esyaKutular(o.k, o.x, o.y, o.z, o.yon, (bx, by, bz, hx, hy, hz) => {
      let t0 = 0, t1 = tEn;
      for (const [c, hh, r, s] of [[bx, hx, dx, ox], [by, hy, dy, oy], [bz, hz, dz, oz]]) {
        if (Math.abs(r) < 1e-9) { if (Math.abs(s - c) > hh) t0 = t1 + 1; continue; }
        const ta = (c - hh - s) / r, tb = (c + hh - s) / r;
        t0 = Math.max(t0, Math.min(ta, tb)); t1 = Math.min(t1, Math.max(ta, tb));
      }
      if (t0 <= t1) { tEn = t0; iyi = { o, t: t0 }; }
    });
  }
  return iyi;
}
// Işının (birim yön) i küpüne girdiği uzaklık
function hucreT(ox, oy, oz, dx, dy, dz, i) {
  const b = [i % NX, (i / SY) | 0, ((i / NX) | 0) % NZ], o = [ox, oy, oz], r = [dx, dy, dz];
  let t0 = 0;
  for (let a = 0; a < 3; a++) if (Math.abs(r[a]) > 1e-9) t0 = Math.max(t0, Math.min((b[a] - o[a]) / r[a], (b[a] + 1 - o[a]) / r[a]));
  return t0;
}
// Işının (birim yön) i küpünden çıktığı uzaklık
function hucreCikis(ox, oy, oz, dx, dy, dz, i) {
  const b = [i % NX, (i / SY) | 0, ((i / NX) | 0) % NZ], o = [ox, oy, oz], r = [dx, dy, dz];
  let t1 = 1e9;
  for (let a = 0; a < 3; a++) if (Math.abs(r[a]) > 1e-9) t1 = Math.min(t1, Math.max((b[a] - o[a]) / r[a], (b[a] + 1 - o[a]) / r[a]));
  return Math.max(0, t1);
}
// Bu küp köylünün kendi durduğu yer mi?
const kendiYeri = yer => { const k = kontrol; return Math.abs(yer[0] + .5 - k.px) < .76 && Math.abs(yer[2] + .5 - k.pz) < .76 && yer[1] >= Math.floor(k.py + .08) && yer[1] <= Math.floor(k.py + 1); };
// Tıklama (sürüklemeden): sol tuş dokunulan küpü kırar (suyu, lavı, ateşi siler), sağ tuş seçili gözdekinden bir tane koyar; kapıyı açar ya da kapatır.
// tekrar: tuş basılı tutuluyor. Yalnızca dökülen şeyler (su, kum, toprak, kar, lav, tohum) akmayı sürdürür, su ve lav boşaltılmayı sürdürür;
// küpler tek tek konur ve kırılır. Bir şey yaptıysa true döner.
function yonetTikla(e, tus, tekrar) {
  const k = kontrol;
  if (!koyluMu(k) || kilitli) return false;
  const h = yonetHedef(e);
  if (!h) return false;
  const i = h.y * SY + h.z * SZ + h.x, t = g[i], id = elGozler[elSecili], bn = blokNo(id), tn = ekinNo(id), en = esyaNo(id), koyar = (tus === 2) !== elKoy, akar = t === SU || t === LAV || t === ATES;
  if (k.tasi) { if (tekrar) return false; if (k.otur) yonetKalk(); const b = yonetTasiBirak(h); k.hedef = yonetHedef(e); return b; }      // 1.3: elde taşınan eşya: tıklanan yere konur
  if (tekrar && (koyar ? bn >= 0 || tn >= 0 || en >= 0 || id === 'fidan' : !akar)) return false;
  if (id === 'alan') { if (!tekrar && k.otur) yonetKalk(); return alanTikla(h, koyar, tekrar); }      // alan seçmek, yapıştırmak: uzaktan da olur
  if (id === 'kazma' && koyar) { if (!tekrar) bildir('Kazmayla sol tıkla: küpü kırar, cevheri (üç vuruşta) çıkarır.'); return false; }      // 1.5
  if (id === 'kartopu' && koyar) { if (tekrar && ctik - (k.sonAtis || -99) < 16) return false; if (k.otur) yonetKalk(); return kartopuAt(e); }      // 1.1: kartopu uzağa da atılır
  if (h.uzak) { if (!tekrar) bildir('Oraya uzanamıyor. Biraz yaklaş.'); return false; }
  if (k.otur) yonetKalk();
  k.olta = null;
  let oldu = false;
  if (koyar) {
    if (h.esya) { if (!tekrar) bildir(ESYA_T[h.esya.k].yuzer ? 'Sandala binmek için yanına git, E. Sol tık sandalı kaldırır.' : 'Bu, köy evinin süs kapısı: açılmaz, içinden herkes geçer. Sol tıkla kaldırıp yerine kendi kapını koyabilirsin (çantada Kilitli kapı ya da Tahta kapı).'); return false; }
    if (t === KAPI) { if (tekrar) return false; oldu = kapiCevir(i); }      // kapıya sağ tık onu açar ya da kapatır
    else if (bn >= 0) {
      blokSec = bn;
      const B = BLOK[bn], yer = cizimYeri(h, false).bas, yUst = B.t === YARIM && yarimUstMu(h), birles = B.t === YARIM ? yarimBirlesim(h, B.v, yUst) : -1;
      if (birles >= 0) {
        // Aynı malzemeden yarım küpün boş yarısına: ikisi birleşip tam küp olur
        if (kendiYeri([birles % NX, (birles / SY) | 0, ((birles / NX) | 0) % NZ])) { bildir('Kendi durduğun yere koyamazsın; bir adım geri çekil.'); return false; }
        oldu = yarimBirlestir(birles);
      } else {
        if (kendiYeri(yer)) { bildir('Kendi durduğun yere koyamazsın; bir adım geri çekil.'); return false; }
        const eskiYon = parcaYon;
        if (B.yonlu) parcaYon = yonetYonu(yer[0], yer[2]);      // merdiven ve çatı sana doğru iner, kapının yüzü sana bakar (T ile çevrilmediyse)
        yarimUst = yUst;
        oldu = cizimBasla(h, null, false, 1) && cizimBitir() > 0;
        parcaYon = eskiYon; yarimUst = false;      // fanusa dışarıdan bakarken seçilmiş yön bozulmasın
        if (oldu && B.t === KAPI) kapiKondu(yer);
      }
    } else if (tn >= 0) oldu = tohumEk(h, tn);
    else if (en >= 0) oldu = esyaKoy(h, en);
    else if (id === 'fener') { if (tekrar) return false; oldu = esyaKoy(h, ESYA_NO.elfeneri); }      // 1.5: elindeki fenerden bir tane yere konur
    else oldu = dogaKoy(h, id, tekrar);
  } else {
    const esya = h.esya || (t === ESYA ? nesneBul(h.x, h.y, h.z) : yassiEsya(h)), fidan = t === ODUN || t === YAPRAK ? agacBul(i) : null;
    if (esya && !ESYA_T[esya.k].gizli) oldu = esyaSok(esya);
    else if (t === ESYA) { bildir('Bu kaldırılamıyor.'); return false; }
    else if (t === EKIN) {
      // Olgun ekin biçilir; olgunlaşmamış ekine dokunulmaz (yanlışlıkla sökülmesin). Kaldırmak için altındaki toprağı kır.
      if (k.c.yas < YAS_ERGEN) { bildir('Çocuklar tarlada çalışmaz; biraz büyüsün.'); return false; }
      if ((d[i] & 3) !== 3) { bildir(d[i] & 16 ? 'Sulandı, büyüyor. Olgunlaşınca sol tıkla biçersin.' : 'Henüz olgunlaşmadı. Su seçip sağ tıkla: sulanan ekin çabuk büyür.'); return false; }
      const verim = ekinBic(i, false);
      k.is = 46; sesCal('koy', .35); bildir('Biçildi: ambara ' + verim + ' erzak girdi.'); oldu = true;
    }
    else if (t === BUZ) {
      // 1.1: Buz kırılınca altı su olur (geri alınmaz)
      g[i] = SU; d[i] = 0; kirli = true; uyandir(); oldu = true;
      if (!tekrar) sesCal('kaz', .45);
      for (let q = 0; q < 6; q++) tozEkle(T_KAR, h.x + .2 + rnd() * .6, h.y + .9 + rnd() * .3, h.z + .2 + rnd() * .6, (rnd() - .5) * .04, .02 + rnd() * .03, (rnd() - .5) * .04, 40 + rnd() * 20, .07);
    }
    else if (CEVHER[t]) { if (tekrar) return false; oldu = cevherKaz(i, tekrar); if (oldu) { k.is = 22; k.hedef = yonetHedef(e); } return oldu; }      // 1.5: kazmayla cevher
    else if (akar) {
      // Su, lav ve ateş kovayla alınır gibi silinir. Geri alınmaz: boşalan yeri çevredeki su doldurabilir.
      g[i] = HAVA; d[i] = 0; kirli = true; uyandir(); oldu = true;
      if (!tekrar || (ctik % 21) === 0) sesCal(t === SU ? 'su' : 'kaz', tekrar ? .3 : .45);
    } else if (fidan && fidan.asama < AGAC_ASAMA) { fidanSok(fidan); sesCal('kaz', .4); etiket('Fidan söküldü'); oldu = true; }      // fidan bütünüyle gider (geri alınmaz)
    else oldu = cizimBasla(h, null, true, 1) && cizimBitir() > 0;
    if (oldu && t !== EKIN) for (let q = 0; q < (tekrar ? 3 : 7); q++) tozEkle(T_SICRAMA, h.x + .2 + rnd() * .6, h.y + .3 + rnd() * .5, h.z + .2 + rnd() * .6, (rnd() - .5) * .05, .03 + rnd() * .04, (rnd() - .5) * .05, 18 + rnd() * 14, .1);
  }
  if (oldu && k.is < 16) k.is = 16;
  k.hedef = yonetHedef(e);
  return oldu;
}
// Bu yere konan şeyin ön yüzü oyuncuya baksın diye yerleştirme yönü (0–3). Oyuncu tam üstündeyse bakışının tersi alınır.
// Köylüyle koyarken yön: sana doğru (yonBana) ve T ile eklenen çeyrek dönüşler. Elindeki şey değişince dönüş sıfırlanır.
function yonetYonu(x, z) {
  const k = kontrol, id = elGozler[elSecili];
  if (k.donusId !== id) { k.donusId = id; k.donus = 0; }
  return (yonBana(x, z) + k.donus) & 3;
}
// Elinde yönlü bir şey (eşya, merdiven, çatı küpü, kapı) varken konacağı yer ve yön: yarı saydam bir önizleme çizilir, T onu koymadan çevirir.
// Gösterilen kapı ya da sandal seçiliyse önizleme yok (T ve sağ tık onlara işler).
function yonetHayalet(h) {
  if (kontrol.tasi) {
    // 1.3: elde taşınan eşya: konacağı yerde, konacağı yönde; uzanılamayan yerde kırmızı
    const t = kontrol.tasi, T = ESYA_T[t.k], { p, yon } = tasiKonum(h);
    const olur = !h.uzak && nesneSigar(t.k, p[0], p[1], p[2], yon) && !tasiUstunde(t.k, p, yon);
    return { tip: 'esya', k: t.k, x: p[0], y: p[1], z: p[2], yon, en: ayak(T.en, yon), yuk: T.duvar ? 1 : T.yuk, olur, on: donYon(yon, 0, -1), hayalet: true, donmez: !!T.duvar };
  }
  const i = h.y * SY + h.z * SZ + h.x, id = elGozler[elSecili], bn = blokNo(id), en = esyaNo(id);
  if (id === 'alan') return alanHayalet(h);
  if (h.esya || g[i] === KAPI || (bn < 0 && en < 0) || (bn >= 0 && !BLOK[bn].yonlu && BLOK[bn].t !== YARIM)) return null;
  if (bn >= 0 && BLOK[bn].t === YARIM) {
    // Yarım küp: döndürülmez (donmez); gösterilen yere göre alt ya da üst yarı, boş yarısına konunca tam küp
    const B = BLOK[bn], ust = yarimUstMu(h), j = yarimBirlesim(h, B.v, ust);
    const p = j >= 0 ? [j % NX, (j / SY) | 0, ((j / NX) | 0) % NZ] : cizimYeri(h, false).bas, pi = p[1] * SY + p[2] * SZ + p[0];
    const olur = !kendiYeri(p) && p[1] >= 1 && p[1] <= NY - 2 && ic[pi] === 1 && (j >= 0 || kupBos(g[pi]));
    return { tip: 'blok', x: p[0], y: p[1], z: p[2], en: [1, 1], yuk: 1, olur, on: null, ince: true, yuz: null, donmez: true, hayalet: { t: YARIM, v: B.v, ust: j >= 0 ? 2 : ust ? 1 : 0 } };
  }
  if (bn >= 0) {
    const B = BLOK[bn], yer = cizimYeri(h, false), yon = yonetYonu(yer.bas[0], yer.bas[2]);
    const kb = cizimKutu({ sok: false, e: yer.e, yon: yer.yon, bas: yer.bas, son: yer.bas.slice(), kat: 1, alan: false, t: B.t, dv: B.v });
    let olur = true;
    for (let y = kb[1]; y <= kb[4]; y++) { const j = y * SY + kb[2] * SZ + kb[0]; if (y < 1 || y > NY - 2 || !ic[j] || !kupBos(g[j]) || kendiYeri([kb[0], y, kb[2]])) olur = false; }
    return { tip: 'blok', x: kb[0], y: kb[1], z: kb[2], en: [1, 1], yuk: kb[4] - kb[1] + 1, olur, on: donYon(yon, 0, -1), ince: true, yuz: null, hayalet: { t: B.t, v: B.v, kod: egimKodu(yon) } };
  }
  const T = ESYA_T[en], ust = ustYer(h), eskiYon = parcaYon;
  parcaYon = yonetYonu(ust[0], ust[2]);
  const { p, yon } = esyaKonum(h, en);
  parcaYon = eskiYon;
  const olur = nesneSigar(en, p[0], p[1], p[2], yon) && (T.yuk === 0 || T.duvar || nesneHucre({ k: en, x: p[0], y: p[1], z: p[2], yon }, j => j < 0 || !kendiYeri([j % NX, (j / SY) | 0, ((j / NX) | 0) % NZ])));
  return { tip: 'esya', k: en, x: p[0], y: p[1], z: p[2], yon, en: ayak(T.en, yon), yuk: T.duvar ? 1 : T.yuk, olur, on: donYon(yon, 0, -1), hayalet: true };
}
// T: önizleme görünüyorsa konacak şeyi çevirir (koymadan); görünmüyorsa (ya da Shift'le) baktığın merdiveni, çatı küpünü, kapıyı, eşyayı.
function yonetDon(e) {
  const k = kontrol;
  if (!koyluMu(k) || kilitli) return false;
  if (k.tasi && !(e && e.shiftKey)) { k.tasi.don = (k.tasi.don + 1) & 3; sesCal('tik', .5); return true; }      // 1.3
  if (!(e && e.shiftKey) && onizle && onizle.hayalet && !onizle.donmez) { if (onizle.tip === 'alan') alanDonus = (alanDonus + 1) & 3; else k.donus = ((k.donus || 0) + 1) & 3; sesCal('tik', .5); return true; }
  return yonetCevir();
}
/* ---------- Alan kopyala: iki köşeyle seçilen kutunun küpleri ve eşyaları bir kalıba alınır; kalıp başka yere (çevrilerek) yapıştırılır ---------- */
const ALAN_EN = 16;                         // kalıbın her yöndeki en büyük boyu
const ALAN_TUR = new Uint8Array(64);        // kopyalanan küpler: yapı malzemeleri, taş, toprak, kum (su, lav, bitki, yaprak, kar, ateş kopyalanmaz)
for (const t of [KUM, TAS, CAM, BAZALT, TOPRAK, ODUN, KUL, TAHTA, TUGLA, KESME, SIVA, KIREMIT, SAMAN, PENCERE, MERDIVEN, KAPI, YARIM]) ALAN_TUR[t] = 1;
const YONLU_TUR = new Uint8Array(64);       // verisinin ilk iki biti yön olan türler
for (const t of [MERDIVEN, KIREMIT, SAMAN, KAPI]) YONLU_TUR[t] = 1;
const KOD_DON = [3, 2, 0, 1];               // yön kodu bir çeyrek dönünce: −z → +x → +z → −x
let alanKose = null, alanSablon = null, alanDonus = 0, alanDonmus = null;      // ilk köşe { p, goz }; kalıp; kaç çeyrek çevrildi; çevrilmiş kalıp (önbellek)
// Kalıp: { W, H, D, hucre: [dx, dy, dz, tür, veri, …], esya: [[eşya, dx, dy, dz, yön], …] }
function alanKopyala(a, b) {
  const x0 = Math.min(a[0], b[0]), y0 = Math.min(a[1], b[1]), z0 = Math.min(a[2], b[2]), x1 = Math.max(a[0], b[0]), y1 = Math.max(a[1], b[1]), z1 = Math.max(a[2], b[2]);
  const W = x1 - x0 + 1, H = y1 - y0 + 1, D = z1 - z0 + 1;
  if (W > ALAN_EN || H > ALAN_EN || D > ALAN_EN) { bildir('Alan çok büyük: her yönde en çok ' + ALAN_EN + ' küp seçebilirsin (bu ' + W + '×' + H + '×' + D + ').'); return null; }
  const hucre = [], esya = [];
  for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
    const i = y * SY + z * SZ + x, t = g[i];
    if (!ic[i] || !ALAN_TUR[t]) continue;
    hucre.push(x - x0, y - y0, z - z0, t, t === KAPI ? d[i] & 15 : d[i]);      // kapı kapalı kopyalanır
  }
  for (const o of nesneler) {
    const T = ESYA_T[o.k], a2 = ayak(T.en, o.yon);
    if (T.gizli || T.yuzer || o.x < x0 || o.y < y0 || o.z < z0 || o.x + a2[0] - 1 > x1 || o.z + a2[1] - 1 > z1 || o.y > y1) continue;
    if (T.k === 'kapi') {      // köy evinin süs kapısı: kalıpta gerçek bir tahta kapı olur
      if (o.y + 1 > y1) continue;
      const kod = susKapiYonu(o);
      for (const dy of [0, 1]) hucre.push(o.x - x0, o.y + dy - y0, o.z - z0, KAPI, BLOK[KAPI_TAHTA_NO].v | kod);
      continue;
    }
    esya.push([o.k, o.x - x0, o.y - y0, o.z - z0, o.yon]);
  }
  if (!hucre.length && !esya.length) { bildir('Bu alanda kopyalanacak bir şey yok. Su, bitki, yaprak ve canlılar kopyalanmaz.'); return null; }
  return { W, H, D, hucre, esya };
}
// Kalıbı bir çeyrek çevirir (yukarıdan bakınca −z → +x yönünde): yer, yönlü küplerin yönü, eşyaların yeri ve yönü
function alanDon1(s) {
  const h = [];
  for (let q = 0; q < s.hucre.length; q += 5) {
    const t = s.hucre[q + 3];
    let v = s.hucre[q + 4];
    if (YONLU_TUR[t]) v = (v & ~3) | KOD_DON[v & 3];
    h.push(s.D - 1 - s.hucre[q + 2], s.hucre[q + 1], s.hucre[q], t, v);
  }
  const esya = s.esya.map(([k, x, y, z, yon]) => [k, s.D - z - ayak(ESYA_T[k].en, yon)[1], y, x, (yon + 1) & 3]);
  return { W: s.D, H: s.H, D: s.W, hucre: h, esya };
}
// Dışı görünen hücreler (önizlemede yalnızca onlar çizilir): hucre dizisindeki başlangıç yerleri
function alanYuzey(s) {
  const h = s.hucre, dolu = new Set(), L = [];
  for (let q = 0; q < h.length; q += 5) dolu.add(h[q] + h[q + 1] * 64 + h[q + 2] * 4096);
  for (let q = 0; q < h.length; q += 5) { const k = h[q] + h[q + 1] * 64 + h[q + 2] * 4096; if (!(dolu.has(k + 1) && dolu.has(k - 1) && dolu.has(k + 64) && dolu.has(k - 64) && dolu.has(k + 4096) && dolu.has(k - 4096))) L.push(q); }
  return L;
}
function alanCevrik() {
  if (!alanSablon) return null;
  if (!alanDonmus || alanDonmus.kaynak !== alanSablon || alanDonmus.donus !== alanDonus) {
    let s = alanSablon;
    for (let q = 0; q < alanDonus; q++) s = alanDon1(s);
    alanDonmus = { kaynak: alanSablon, donus: alanDonus, s, yuzey: alanYuzey(s) };
  }
  return alanDonmus;
}
// Kalıbın konacağı köşe: tabanı gösterilen yüzün önündeki boşlukta, yatayda ortası oraya gelir
function alanYeri(h, s) { const b = cizimYeri(h, false).bas; return [b[0] - ((s.W - 1) >> 1), b[1], b[2] - ((s.D - 1) >> 1)]; }
const alanUstunde = (s, p) => { for (let q = 0; q < s.hucre.length; q += 5) if (kendiYeri([p[0] + s.hucre[q], p[1] + s.hucre[q + 1], p[2] + s.hucre[q + 2]])) return true; return false; };
function alanHayalet(h) {
  if (alanKose && alanKose.goz !== elSecili) alanKose = null;
  if (alanKose) {
    const a = alanKose.p, W = Math.abs(a[0] - h.x) + 1, H = Math.abs(a[1] - h.y) + 1, D = Math.abs(a[2] - h.z) + 1;
    return { tip: 'blok', x: Math.min(a[0], h.x), y: Math.min(a[1], h.y), z: Math.min(a[2], h.z), en: [W, D], yuk: H, olur: W <= ALAN_EN && H <= ALAN_EN && D <= ALAN_EN, on: null, ince: false, yuz: null };
  }
  if (!alanSablon) return null;
  const c = alanCevrik(), p = alanYeri(h, c.s);
  return { tip: 'alan', x: p[0], y: p[1], z: p[2], en: [c.s.W, c.s.D], yuk: c.s.H, olur: !alanUstunde(c.s, p), on: null, ince: false, yuz: null, hayalet: { alan: c } };
}
function alanYapistir(h) {
  const s = alanCevrik().s, p = alanYeri(h, s);
  if (alanUstunde(s, p)) { bildir('Kalıp tam üstüne geliyor; biraz çekil ya da başka yere yapıştır.'); return false; }
  const iL = [], tL = [], dL = [], ogL = [], odL = [], eL = [];
  for (let q = 0; q < s.hucre.length; q += 5) {
    const x = p[0] + s.hucre[q], y = p[1] + s.hucre[q + 1], z = p[2] + s.hucre[q + 2];
    if (x < 1 || x > NX - 2 || y < 1 || y > NY - 2 || z < 1 || z > NZ - 2) continue;
    const i = y * SY + z * SZ + x;
    if (!ic[i] || !kupBos(g[i])) continue;      // dolu yere konmaz (duvar, zemin olduğu gibi kalır)
    iL.push(i); tL.push(s.hucre[q + 3]); dL.push(s.hucre[q + 4]); ogL.push(g[i]); odL.push(d[i]);
    g[i] = s.hucre[q + 3]; d[i] = s.hucre[q + 4];
  }
  for (const [k, x, y, z, yon] of s.esya) if (nesneKoy(k, p[0] + x, p[1] + y, p[2] + z, yon, 0)) eL.push([k, p[0] + x, p[1] + y, p[2] + z, yon]);
  if (!iL.length && !eL.length) { bildir('Buraya hiçbir şey sığmadı: yer dolu.'); return false; }
  gecmisEkle({ tip: 'alan', i: Int32Array.from(iL), t: Uint8Array.from(tL), dv: Uint8Array.from(dL), og: Uint8Array.from(ogL), od: Uint8Array.from(odL), esya: eL });
  kirli = true; uyandir(); sesCal('koy', .6);
  const atla = s.hucre.length / 5 - iL.length;
  etiket('Yapıştırıldı: ' + iL.length + ' küp' + (eL.length ? ', ' + eL.length + ' eşya' : '') + (atla ? ' (' + atla + ' küp dolu yere denk geldi)' : ''));
  for (let q = 0; q < 14; q++) tozEkle(T_SICRAMA, p[0] + rnd() * s.W, p[1] + .3 + rnd() * s.H, p[2] + rnd() * s.D, (rnd() - .5) * .05, .03 + rnd() * .04, (rnd() - .5) * .05, 18 + rnd() * 14, .1);
  return true;
}
// Alan aracıyla tıklama: kalıp varken koyma tuşu yapıştırır; öbür tuş (ya da kalıp yokken ikisi de) köşe seçer
function alanTikla(h, koyar, tekrar) {
  if (tekrar) return false;
  if (alanKose && alanKose.goz !== elSecili) alanKose = null;
  if (koyar && alanSablon && !alanKose) return alanYapistir(h);
  const p = [h.x, h.y, h.z];
  if (!alanKose) { alanKose = { p, goz: elSecili }; sesCal('tik', .5); etiket('İlk köşe tamam. Şimdi karşı köşeye tıkla.'); return true; }
  const s = alanKopyala(alanKose.p, p);
  alanKose = null;
  if (!s) return false;
  alanSablon = s; alanDonus = 0; alanDonmus = null;
  sesCal('tik', .6);
  bildir('Kopyalandı: ' + s.W + '×' + s.H + '×' + s.D + ' alandan ' + s.hucre.length / 5 + ' küp' + (s.esya.length ? ', ' + s.esya.length + ' eşya' : '') + '. ' + (elKoy ? 'Sol' : 'Sağ') + ' tıkla yapıştır, T ile çevir.');
  return true;
}
// Yarım küp üst yarıya mı: küpün altına dokunulursa üst, üstüne dokunulursa alt; yan yüzde dokunulan yerin yüksekliğine göre
const yarimUstMu = h => h.by === h.y - 1 ? true : h.by === h.y + 1 ? false : (h.yy || 0) > .5;
// Konacak yarım küp, aynı malzemeden bir yarım küpün boş yarısına mı geliyor? Öyleyse o küp (birleşip tam küp olur), değilse −1
function yarimBirlesim(h, v, ust) {
  const i = h.y * SY + h.z * SZ + h.x;
  if (g[i] === YARIM && (d[i] & 15) === v) { const iu = (d[i] & YARIM_UST) !== 0; if ((!iu && h.by === h.y + 1) || (iu && h.by === h.y - 1)) return i; }
  const b = cizimYeri(h, false).bas, j = b[1] * SY + b[2] * SZ + b[0];
  if (b[1] >= 1 && b[1] <= NY - 2 && g[j] === YARIM && (d[j] & 15) === v && ((d[j] & YARIM_UST) !== 0) !== ust) return j;
  return -1;
}
function yarimBirlestir(j) {
  const T = YARIM_TAM[d[j] & 15] || YARIM_TAM[0], od = d[j];
  g[j] = T[0]; d[j] = T[1];
  gecmisEkle({ tip: 'alan', i: Int32Array.of(j), t: Uint8Array.of(T[0]), dv: Uint8Array.of(T[1]), og: Uint8Array.of(YARIM), od: Uint8Array.of(od), esya: [] });
  kirli = true; uyandir(); sesCal('koy', .4);
  return true;
}
// Pencereyi aç ya da kapat (E): kanatlar açandan öteye açılır
function pencereCevir(i) {
  const k = kontrol, x = i % NX, z = ((i / NX) | 0) % NZ, ac = !(d[i] & PENCERE_ACIK), n = pencereYuz(i);
  const yan = ac ? (k.px - x - .5) * n[0] + (k.pz - z - .5) * n[1] > 0 : (d[i] & PENCERE_YAN) !== 0;
  d[i] = (d[i] & ~(PENCERE_ACIK | PENCERE_YAN)) | (ac ? PENCERE_ACIK : 0) | (yan ? PENCERE_YAN : 0);
  kirli = true; sesCal('kapi', .3, ac ? 1 : 0);
  if (k.is < 12) k.is = 12;
  return true;
}
/* ---------- Eve dön (H) ve harita (M) ---------- */
// Evin yeri: en son yattığın yatağın yanı; yoksa kapısını kapattığın evin içi (kapının iç yanı). [x, y, z] ya da null. ara: dolu ise yakında boş yer arar
function evYeri(ara) {
  if (benEv) {
    const [x, y, z] = benEv;
    if (!ara || (yonetBos(x, y, z, 2, false) && !yonetBos(x, y - .5, z, 2, false))) return benEv.slice();
    const j = benYeri(Math.floor(x), Math.floor(z), Math.round(y));
    if (j >= 0) return [j % NX + .5, (j / SY) | 0, ((j / NX) | 0) % NZ + .5];
  }
  for (const [i, kapali] of kapiDurumu) {
    if (!kapali || g[i] !== KAPI) continue;
    const on = KAPI_ON[d[i] & 3];
    for (const s of [1, -1]) { const j = i + on[0] * s + on[1] * s * SZ; if (ozelHucre.has(j) && durulur(j, 2)) return [j % NX + .5, (j / SY) | 0, ((j / NX) | 0) % NZ + .5]; }
  }
  return null;
}
const evePerde = () => { uykuPerde.classList.remove('gecis'); void uykuPerde.offsetWidth; uykuPerde.classList.add('gecis'); };
function yonetEveDon() {
  const k = kontrol;
  if (!koyluMu(k) || kilitli) return false;
  if (!k.c.ben) { bildir('Eve dönmek yalnızca kendi karakterinle olur (Oyna).'); return false; }
  if (k.tekne) { bildir('Önce sandaldan in: kıyıya yanaş, E.'); return false; }
  if (k.balon) { bildir('Önce balondan in: karaya in, E.'); return false; }      // 1.6
  if (k.at) atIn(true);      // 1.1: at olduğu yerde kalır
  const p = evYeri(true);
  if (!p) { bildir('Henüz bir evin yok. Bir yatağa yat (E): orası evin olur. Ya da evinin kapısını kapat.'); return false; }
  if (k.otur) yonetKalk();
  k.olta = null;
  k.px = k.ox = k.gx = p[0]; k.py = k.sy = k.oy = k.gy = p[1]; k.pz = k.oz = k.gz = p[2]; k.vy = 0; k.bas = 0; k.yerde = true; k.ilk = true;
  k.c.fx = p[0]; k.c.fy = p[1]; k.c.fz = p[2];
  yonetAra(1); evePerde(); sesCal('al', .45);
  { const kp = kopekBul(); if (kp && kp.pes && !kp.kontrollu) kopekIsinla(kp, p[0], p[1], p[2]); }      // peşindeki köpek de seninle gelir (1.3: serbest köpek yuvasında kalır)
  bildir(benEv ? 'Eve döndün.' : 'Evine döndün.');
  return true;
}
const haritaEl = document.getElementById('harita'), haritaArka = document.createElement('canvas');
haritaArka.width = NX; haritaArka.height = NZ;
let haritaAcik = true, haritaZ = 0;
function haritaYaz() { if (haritaEl) haritaEl.hidden = !(kontrol && haritaAcik && !gizli); haritaZ = 0; }
// Haritanın zemini: her sütunun en üstteki küpü (yükseklikle açılır; suyun derini koyulaşır). Saniyede bir yenilenir.
// Haritada çimen ve yaprak: çizimdeki mevsim renklerinin kaba bir benzeri
function mevsimRenk(t, v, r) {
  const w = mevsimW;
  if (t === TOPRAK && v === 1) return [0, 1, 2].map(k => r[k] * (w[0] * [.97, 1.06, .9][k] + w[1]) + w[2] * (r[k] * .4 + [168, 148, 69][k] * .6) + w[3] * (r[k] * .4 + [178, 186, 178][k] * .6));
  if (t === YAPRAK && ((v & 3) === 0 || (v & 3) === 3)) return [0, 1, 2].map(k => r[k] * (w[0] + w[1]) + w[2] * [214, 112, 36][k] + w[3] * [214, 206, 198][k]);
  return r;
}
function haritaZemin() {
  const c = haritaArka.getContext('2d'), im = c.createImageData(NX, NZ), p = im.data;
  for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) {
    const o = (z * NX + x) * 4, ty = tavan[z * NX + x];
    if (!ty) continue;
    let y = Math.min(NY - 2, ty - 1), t = HAVA;
    for (; y >= 1; y--) { t = g[y * SY + z * SZ + x]; if (t !== HAVA && t !== BUHAR && t !== DUVAR) break; }
    if (y < 1) { p[o] = 170; p[o + 1] = 200; p[o + 2] = 196; p[o + 3] = 120; continue; }
    const i = y * SY + z * SZ + x, r = mevsimRenk(t, d[i], turRenk(t, d[i]));
    let k = .7 + .3 * Math.min(1, (y - 4) / 22);
    if (t === SU) { let n = 0; for (let j = i - SY; n < 8 && g[j] === SU; j -= SY) n++; k *= 1 - n * .05; }
    p[o] = r[0] * k; p[o + 1] = r[1] * k; p[o + 2] = r[2] * k; p[o + 3] = 255;
  }
  c.putImageData(im, 0, 0);
}
// Dünyadan haritaya: bakış yönü (bakY) yukarı, sağın sağa gelir. P(x, z) → haritadaki [x, y]
function haritaDonusum(bakY) {
  const S = haritaEl ? haritaEl.width : 176, m = S / 2, o = (S / 2 - 7) / (RAD + 1.5), sn = Math.sin(bakY), cs = Math.cos(bakY);
  const A = -sn * o, B = -cs * o, C = cs * o, D = -sn * o, E = m - (A * CX + C * CZ), Fy = m - (B * CX + D * CZ);
  return { A, B, C, D, E, Fy, P: (x, z) => [A * x + C * z + E, B * x + D * z + Fy] };
}
// Haritayı çizer: bakış yönü yukarıda; senin okun, köylüler, hayvanlar ve evin
function haritaCiz() {
  const k = kontrol;
  if (!haritaEl || haritaEl.hidden || !k) return;
  const simdi = performance.now();
  if (simdi - haritaZ > 1000) { haritaZ = simdi; haritaZemin(); }
  const c = haritaEl.getContext('2d'), S = haritaEl.width, m = S / 2, { A, B, C, D, E, Fy, P } = haritaDonusum(k.bakY);
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, S, S);
  c.save();
  c.beginPath(); c.arc(m, m, m - 3, 0, Math.PI * 2); c.clip();
  c.fillStyle = 'rgba(16, 30, 34, .62)'; c.fillRect(0, 0, S, S);
  c.setTransform(A, B, C, D, E, Fy); c.imageSmoothingEnabled = false; c.drawImage(haritaArka, 0, 0);
  c.setTransform(1, 0, 0, 1, 0, 0);
  const nokta = (x, z, r, renk) => { const q = P(x, z); c.beginPath(); c.arc(q[0], q[1], r, 0, Math.PI * 2); c.fillStyle = renk; c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(20, 24, 26, .7)'; c.stroke(); };
  for (const q of yuruyenler) if (q !== k.c) nokta(q.fx, q.fz, q.tur === Y_KOYLU || q.tur === Y_KOPEK ? 2.6 : 2, q.tur === Y_KOYLU ? '#f2c14e' : q.tur === Y_KOPEK ? '#e09a5a' : '#fbfaf6');
  const ev = evYeri(false);
  if (ev) {
    const q = P(ev[0], ev[2]);
    c.beginPath(); c.moveTo(q[0], q[1] - 6.5); c.lineTo(q[0] + 5.5, q[1] - 1.5); c.lineTo(q[0] + 4, q[1] - 1.5); c.lineTo(q[0] + 4, q[1] + 4.5); c.lineTo(q[0] - 4, q[1] + 4.5); c.lineTo(q[0] - 4, q[1] - 1.5); c.lineTo(q[0] - 5.5, q[1] - 1.5); c.closePath();
    c.fillStyle = '#e8563f'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#fff'; c.stroke();
  }
  // Sen: baktığın yöne dönük ok
  const q = P(k.px, k.pz), a = (k.birinci ? k.bakY : k.c.fyon) - k.bakY;
  c.translate(q[0], q[1]); c.rotate(a);
  c.beginPath(); c.moveTo(0, -7); c.lineTo(5, 5); c.lineTo(0, 2.5); c.lineTo(-5, 5); c.closePath();
  c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#1d2a2a'; c.stroke();
  c.restore();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.beginPath(); c.arc(m, m, m - 2.5, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = 'rgba(255, 255, 255, .88)'; c.stroke();
}
function yonBana(x, z) {
  const k = kontrol;
  let dx = k.px - x - .5, dz = k.pz - z - .5;
  if (Math.abs(dx) < .55 && Math.abs(dz) < .55) { dx = -Math.cos(k.bakY); dz = -Math.sin(k.bakY); }
  return Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 1 : 3) : (dz > 0 ? 2 : 0);
}
// Kilitli kapı kondu: evin kapalı olup olmadığına hemen bakılır, sonuç söylenir.
function kapiKondu(yer) {
  kapilarBak(true);
  let i = yer[1] * SY + yer[2] * SZ + yer[0];
  if (!kapiAlt(i)) i -= SY;
  const kapali = kapiDurumu.get(i);
  bildir(!kontrol.c.ben ? 'Kilitli kapı kondu. Onu yalnızca kendi karakterin açar: çıkıp üstteki Oyna düğmesine bas.'
    : kapali ? 'Kapı yerinde. E ya da sağ tıkla açıp kapatırsın. Evin kapalı: köylüler giremez.'
    : 'Kapı yerinde. E ya da sağ tıkla açıp kapatırsın. Evin başka bir açıklığı var; duvarları kapatınca köylüler giremez.');
}
/* 1.4: Çit kapısı yap: çit eşyası kalkar, yerine aynı eksende bir çit kapısı (tek küp) konur. Kapı yanındaki çitin rengini alır.
   Geçmişe yazılır: geri alınınca çit geri gelir. */
function citKapiYap(o) {
  if (!nesneler.includes(o)) return false;
  const i = o.y * SY + o.z * SZ + o.x, dv = 8 | (o.yon & 1 ? 0 : 2), k = o.k, x = o.x, y = o.y, z = o.z, yon = o.yon, sahip = o.sahip;      // çit x boyuncaysa kapının yüzü ±z'ye bakar (kanadı x boyunca)
  nesneKaldir(o);
  if (!kupBos(g[i])) { nesneKoy(k, x, y, z, yon, sahip); return false; }
  g[i] = KAPI; d[i] = dv; kirli = true; uyandir();
  gecmisEkle({ tip: 'citkapi', k, x, y, z, yon, sahip, i, dv });
  sesCal('koy', .5); kapilarBak(true);
  return true;
}
// Kapıyı aç ya da kapat (E ya da sağ tık). Yalnızca oyuncunun kendi karakteri açar; kanat ondan öteye açılır.
function kapiCevir(i) {
  const k = kontrol;
  if (!k.c.ben) { bildir('Bu kapı kilitli: yalnızca kendi karakterin açar (üstteki Oyna, J).'); return false; }
  const alt = kapiAlt(i) ? i : i - SY, x = alt % NX, z = ((alt / NX) | 0) % NZ, y = (alt / SY) | 0, on = KAPI_ON[d[alt] & 3], ac = !kapiAcikMi(alt);
  if (!ac && kapidaMi(x, y, z, 2)) { bildir('Kapının arasındasın: kapatmak için bir adım çekil.'); return false; }
  kapiKur(alt, ac, ac ? (k.px - x - .5) * on[0] + (k.pz - z - .5) * on[1] >= 0 : (d[alt] & KAPI_YAN) !== 0);
  sesCal('kapi', .5, ac ? 1 : 0);
  if (k.is < 12) k.is = 12;
  return true;
}
// Yönetilen gövde, (x, y, z)'den başlayan n küp yüksekliğindeki sütuna değiyor mu?
function kapidaMi(x, y, z, n) {
  const k = kontrol, r = .26, y0 = k.py + .08, y1 = y0 + (yonetBoy(k) - 1) * .92;
  return Math.abs(k.px - x - .5) < .5 + r && Math.abs(k.pz - z - .5) < .5 + r && y0 < y + n && y1 >= y;
}
// Tohum (sağ tık): toprağın üstüne ekin eker. Sulanırsa çabuk büyür; olgunlaşınca sol tıkla biçilir.
function tohumEk(h, tur) {
  const k = kontrol;
  if (k.c.yas < YAS_ERGEN) { bildir('Çocuklar tarlada çalışmaz; biraz büyüsün.'); return false; }
  const yer = cizimYeri(h, false).bas, i = yer[1] * SY + yer[2] * SZ + yer[0];
  if (g[h.y * SY + h.z * SZ + h.x] === EKIN) { bildir('Burada zaten ekin var. Büyütmek için Su seçip sağ tıkla.'); return false; }
  if (!ekilir(i)) { bildir('Tohum toprağa ekilir: çimenli ya da çıplak toprağın üstüne dokun.'); return false; }
  ekinEk(i, tur, true); ekinSec = tur; k.is = 46; sesCal('tohum', .4);
  return true;
}
// Küp kaplamayan eşya (halı, paspas, asılı tablo): gösterilen yüzün önündeki boşlukta duruyorsa o (üstünde durduğu zemine ya da asıldığı duvara dokunulmuştur)
function yassiEsya(h) {
  const o = nesneBul(h.bx, h.by, h.bz);
  if (!o) return null;
  const T = ESYA_T[o.k], yerde = h.by === h.y + 1 && h.bx === h.x && h.bz === h.z;
  if (T.gizli || T.yuzer) return null;
  if (T.duvar) { const b = donYon(o.yon, 0, 1); return (h.x === o.x + b[0] && h.z === o.z + b[1] && h.y === o.y) || yerde ? o : null; }
  return T.yuk > 0 ? null : yerde ? o : null;
}
// Eşya koy (sağ tık): gösterilen yere, ön yüzü sana dönük. Geri alınabilir (Ctrl+Z).
function esyaKoy(h, en) {
  const T = ESYA_T[en], ust = ustYer(h), eskiYon = parcaYon;
  parcaYon = yonetYonu(ust[0], ust[2]);
  const { p, yon } = esyaKonum(h, en);
  if (T.yuk > 0 && !T.duvar && !nesneHucre({ k: en, x: p[0], y: p[1], z: p[2], yon }, j => j < 0 || !kendiYeri([j % NX, (j / SY) | 0, ((j / NX) | 0) % NZ]))) { parcaYon = eskiYon; bildir('Kendi durduğun yere koyamazsın; bir adım geri çekil.'); return false; }
  const o = esyaBirak(h, en, 0);
  parcaYon = eskiYon;
  if (!o) return false;
  gecmisEkle({ tip: 'esya', koy: true, k: o.k, x: o.x, y: o.y, z: o.z, yon: o.yon, sahip: 0 });
  return true;
}
// Eşyayı kaldır (sol tık). Geri alınabilir.
function esyaSok(o) {
  const ad = ESYA_T[o.k].ad;
  gecmisEkle({ tip: 'esya', koy: false, k: o.k, x: o.x, y: o.y, z: o.z, yon: o.yon, sahip: o.sahip });
  nesneKaldir(o); sesCal('kaz', .4); etiket(ad + ' kaldırıldı');
  return true;
}
/* ---------- 1.3: Eşya taşı (C ya da orta tık): bakılan eşya yerinden kalkar, elinde taşınır; tıkladığın yere konur ----------
   Eşyanın yönü korunur, T ile çevrilir. C yeniden basılınca, Ctrl+Z'de ya da Oyna'dan çıkınca aldığın yere geri konur.
   Konduktan sonra tek bir işlem olarak geri alınır (Ctrl+Z eşyayı eski yerine götürür). Fırındaki pişen, kovandaki bal onunla gider. */
function yonetTasiAl(o) {
  const k = kontrol, T = ESYA_T[o.k];
  k.tasi = { k: o.k, eski: [o.x, o.y, o.z, o.yon, o.sahip], ek: nesneEk(o), don: 0 };
  nesneKaldir(o); sesCal('al', .5);
  bildir(T.ad + ' elinde. Koymak istediğin yere tıkla; T çevirir, C yerine geri koyar.');
  yonetIstemYaz();
  return true;
}
// Taşınan eşyanın gösterilen yerde konacağı köşe ve yön (yönü aldığın gibi, T ile çevrilmiş)
function tasiKonum(h) {
  const t = kontrol.tasi, eskiYon = parcaYon;
  parcaYon = (t.eski[3] + t.don) & 3;
  const r = esyaKonum(h, t.k);
  parcaYon = eskiYon;
  return r;
}
const tasiUstunde = (k, p, yon) => { const T = ESYA_T[k]; return T.yuk > 0 && !T.duvar && !nesneHucre({ k, x: p[0], y: p[1], z: p[2], yon }, j => j < 0 || !kendiYeri([j % NX, (j / SY) | 0, ((j / NX) | 0) % NZ])); };
function yonetTasiBirak(h) {
  const k = kontrol, t = k.tasi, T = ESYA_T[t.k];
  if (h.uzak) { bildir('Oraya uzanamıyor. Biraz yaklaş.'); return false; }
  const { p, yon } = tasiKonum(h);
  if (tasiUstunde(t.k, p, yon)) { bildir('Kendi durduğun yere koyamazsın; bir adım geri çekil.'); return false; }
  const o = nesneKoy(t.k, p[0], p[1], p[2], yon, 0);
  if (!o) { bildir(nesneler.length >= EN_NESNE ? 'Fanusa en fazla ' + EN_NESNE + ' eşya sığar.' : T.yuzer ? 'Sandal suyun üstüne konur.' : T.duvar ? 'Buraya asılmıyor: boş bir duvar yüzüne dokun.' : 'Buraya sığmıyor.'); return false; }
  if (t.ek !== null) nesneEkYukle(o, t.ek);
  k.tasi = null;
  const [x, y, z, yn, s] = t.eski;
  if (o.x !== x || o.y !== y || o.z !== z || o.yon !== yn) gecmisEkle({ tip: 'tasi', k: t.k, a: [x, y, z, yn, s], b: [o.x, o.y, o.z, o.yon] });
  else o.sahip = s;      // aldığı yere geri bıraktı: hiçbir şey değişmedi
  sesCal('koy', .45); etiket(T.ad + ' taşındı');
  for (let q = 0; q < 6; q++) tozEkle(T_SICRAMA, o.x + .2 + rnd() * .6, o.y + .1 + rnd() * .4, o.z + .2 + rnd() * .6, (rnd() - .5) * .04, .02 + rnd() * .03, (rnd() - .5) * .04, 16 + rnd() * 12, .08);
  return true;
}
// Taşınan eşyayı aldığın yere geri koy. Yeri o arada dolduysa hemen yanına; hiçbir yere sığmazsa (çok seyrek) false döner.
function yonetTasiGeri() {
  const k = kontrol, t = k && k.tasi;
  if (!t) return false;
  k.tasi = null;
  const [x, y, z, yn, s] = t.eski;
  let o = nesneKoy(t.k, x, y, z, yn, s);
  for (let u = 1; !o && u <= 3; u++) for (let dz = -u; dz <= u && !o; dz++) for (let dx = -u; dx <= u && !o; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dz)) !== u) continue;
    for (const dy of [0, 1, -1]) { o = nesneKoy(t.k, x + dx, y + dy, z + dz, yn, 0); if (o) break; }
  }
  if (o && t.ek !== null) nesneEkYukle(o, t.ek);
  sesCal('birak', .4); yonetIstemYaz();
  return !!o;
}
const imlecYeri = () => { const k = kontrol, r = kanvas.getBoundingClientRect(); return k.imlec || { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }; };
// Kopyala (orta tuş ya da C): imlecin gösterdiği küpün ya da ekinin aynısı seçili göze gelir (çubukta zaten varsa o göz seçilir). Uzaklık aranmaz.
// 1.3: eşyaya bakılıyorsa onu kopyalamaz, yerinden kaldırıp eline alır (taşır). Shift ile basılırsa eşya da eskisi gibi kopyalanır.
// Elinde taşıdığın bir eşya varken C onu aldığın yere geri koyar.
function yonetKopyala(e, kopya) {
  const k = kontrol;
  if (!koyluMu(k) || kilitli) return false;
  if (k.tasi) { const ad = ESYA_T[k.tasi.k].ad; etiket(yonetTasiGeri() ? ad + ' yerine kondu' : ad + ' eski yerine sığmadı'); return true; }
  const h = yonetHedef(e || imlecYeri());
  if (!h) { bildir('Kopyalamak için bir küpe bak.'); return false; }
  const i = h.y * SY + h.z * SZ + h.x, t = g[i], dv = d[i], o = h.esya || (t === ESYA ? nesneBul(h.x, h.y, h.z) : yassiEsya(h));
  if (o && !ESYA_T[o.k].gizli && ESYA_T[o.k].k !== 'kapi' && !(kopya || (e && e.shiftKey))) {
    if (h.uzak) { bildir('Oraya uzanamıyor. Biraz yaklaş.'); return false; }
    if (k.otur) yonetKalk();
    return yonetTasiAl(o);
  }
  let id = '';
  if (o && !ESYA_T[o.k].gizli) id = gozDuzelt('m:' + ESYA_T[o.k].k);
  else if (t === EKIN) id = 't' + ((dv >> 2) & 3);
  else if (t === SU) id = 'su';
  else if (t === KUM) id = 'kum';
  else if (t === TOPRAK) id = 'toprak';
  else if (t === KAR) id = 'kar';
  else if (t === LAV) id = 'lav';
  else if ((t === ODUN || t === YAPRAK) && agacBul(i)) id = 'fidan';      // ağacın gövdesi ya da yaprağı: fidan
  else if (t === TOHUM || t === BITKI || t === FILIZ || t === CICEK) id = 'tohum';
  else {
    let n = BLOK.findIndex(B => B.t === t && B.v === (B.yonlu ? dv & 12 : (t >= TAHTA && t <= SIVA) || t === YARIM ? dv & 15 : 0));
    if (n < 0) n = BLOK.findIndex(B => B.t === t);
    if (n >= 0) id = 'b' + n;
  }
  if (!id) { bildir('Bu kopyalanamıyor.'); return false; }
  cantaKoy(id);
  return true;
}
// 1.3: G: köpeği peşine çağırır ya da olduğu yerde bırakır (orası yuvası olur, çevresinde dolanır)
function yonetKopek() {
  const k = kontrol;
  if (!koyluMu(k) || kilitli) return false;
  if (!k.c.ben) { bildir('Köpek yalnızca seni dinler: Oyna ile kendi karakterine geç.'); return false; }
  const c = kopekBul();
  if (!c || c.kontrollu) { bildir('Köpeğin şu an yanında değil.'); return false; }
  const ne = kopekSoyle();
  if (ne === 'gel') { sesCal('hav', .5); bildir('Köpek peşinden geliyor. G: burada kalsın.'); }
  else { sesCal('hav', .3); bildir('Köpek burada kalıyor; bu yerin çevresinde dolanır, gelince seni karşılar. G: yine peşinden gelsin.'); }
  yonetIstemYaz();
  return true;
}
// Çevir (T): bakılan merdiveni, çatı küpünü, kapıyı ya da eşyayı çeyrek tur döndürür.
function yonetCevir() {
  const k = kontrol;
  if (!koyluMu(k) || kilitli) return false;
  const h = yonetHedef(imlecYeri());
  if (!h) return false;
  if (h.uzak) { bildir('Oraya uzanamıyor. Biraz yaklaş.'); return false; }
  const i = h.y * SY + h.z * SZ + h.x, t = g[i];
  if (t === MERDIVEN || t === KIREMIT || t === SAMAN || t === KAPI) {
    const yon = [3, 2, 0, 1][d[i] & 3], es = t === KAPI ? kapiEsi(i) : -1;      // −z → +x → +z → −x
    d[i] = (d[i] & ~3) | yon;
    if (es >= 0) d[es] = (d[es] & ~3) | yon;
    kirli = true; sesCal('tik', .5);
    return true;
  }
  const o = h.esya || (t === ESYA ? nesneBul(h.x, h.y, h.z) : yassiEsya(h));
  if (o && !ESYA_T[o.k].gizli && !ESYA_T[o.k].duvar) {
    const eski = [o.k, o.x, o.y, o.z, o.yon, o.sahip];
    if (k.otur) yonetKalk();
    nesneKaldir(o);
    if (nesneKoy(eski[0], eski[1], eski[2], eski[3], (eski[4] + 1) & 3, eski[5])) { sesCal('tik', .5); return true; }
    nesneKoy(eski[0], eski[1], eski[2], eski[3], eski[4], eski[5]);
    bildir('Burada dönmüyor: yer dar.');
    return false;
  }
  bildir('Çevirmek için bir merdivene, çatı küpüne, kapıya ya da eşyaya bak.');
  return false;
}
// Doğadan bir şey koyar: su, kum, toprak, kar, lav, tohum ya da fidan. Gösterilen yüzün önündeki boş küpe konur; akan, dökülen şeyler geri alınmaz.
function dogaKoy(h, ad, tekrar) {
  const ses = (n, guc) => { if (!tekrar || (ctik % 21) === 0) sesCal(n, tekrar ? guc * .6 : guc); };
  const i0 = h.y * SY + h.z * SZ + h.x;
  if (ad === 'kar' && g[i0] === KAR) { if (d[i0] >= 3) return false; d[i0]++; kirli = true; uyandir(); ses('kum', .3); return true; }      // karın üstüne kar: örtü kalınlaşır
  if (ad === 'su' && g[i0] === EKIN) {
    // Ekini sular: su küpü konmaz; dokunulan ekin ve bitişiğindekiler bir sonraki aşamaya çabuk geçer
    const olgun = (d[i0] & 3) === 3, n = ekinSula(i0);
    ses('su', .4);
    if (!n && !tekrar) bildir(olgun ? 'Bu ekin olgunlaştı: sol tıkla biç.' : 'Zaten sulandı; biraz bekle, boy atsın.');
    kontrol.is = 30;
    return true;
  }
  const yer = cizimYeri(h, false).bas, x = yer[0], y = yer[1], z = yer[2];
  if (x < 1 || x > NX - 2 || y < 1 || y > NY - 2 || z < 1 || z > NZ - 2) return false;
  const i = y * SY + z * SZ + x, t = g[i];
  if (!ic[i]) return false;
  if (ad === 'fidan') {
    const ne = agacDik(x, y, z, 0);
    if (ne) { bildir({ zemin: 'Fidan kuma ya da toprağa dikilir.', yer: 'Burada fidana yer yok.', yakin: 'Başka bir ağaca çok yakın.', dolu: 'Fanusa en fazla ' + EN_AGAC + ' ağaç sığar.' }[ne]); return false; }
    sesCal('tohum', .5); kirli = true; uyandir();
    return true;
  }
  if (!(t === HAVA || t === BUHAR || OT[t] === 1 || (t === SU && ad !== 'su'))) return false;
  if ((ad === 'kum' || ad === 'toprak' || ad === 'lav') && kendiYeri(yer)) { if (!tekrar) bildir('Kendi durduğun yere koyamazsın; bir adım geri çekil.'); return false; }
  if (ad === 'su') { g[i] = SU; d[i] = rs() & 3; ses('su', .5); }
  else if (ad === 'kum') { g[i] = KUM; d[i] = 0; ses('kum', .4); }
  else if (ad === 'toprak') { g[i] = TOPRAK; d[i] = 0; ses('koy', .4); }
  else if (ad === 'kar') { g[i] = KAR; d[i] = 0; ses('kum', .3); }
  else if (ad === 'lav') { g[i] = LAV; d[i] = 0; ses('lav', .4); }
  else if (ad === 'tohum') { g[i] = TOHUM; d[i] = 0; ses('tohum', .5); }
  else return false;
  kirli = true; uyandir();
  return true;
}

/* Olta (F). Mantarın düşeceği yeri köylü kendisi bulur: önce bakılan yönde, yoksa çevresinde en yakın açık su (yağmurun bıraktığı ince su sayılmaz).
   Birkaç saniyede bir balık vurur; yürüyünce ya da yeniden F ile olta toplanır. */
const OLTA_CEKIS = 54;      // tutulan balığın oltanın ucuna çekilmesi (adım)
function oltaYeri(k, c) {
  const gy = k.py + 1.2;
  // a yönünde, u uzaklıkta mantarın düşebileceği açık su var mı? Varsa suyun yüksekliği, yoksa −1. Arada duvar olmamalı.
  const su = (a, u) => {
    const dx = Math.cos(a) * u, dz = Math.sin(a) * u, x = Math.floor(k.px + dx), z = Math.floor(k.pz + dz);
    if (x < 1 || x > NX - 2 || z < 1 || z > NZ - 2) return -1;
    let sy = -1;
    for (let y = Math.min(NY - 2, c.y + 1); y >= Math.max(1, c.y - 5); y--) { const j = y * SY + z * SZ + x, t = g[j]; if (t === SU) { if (!(d[j] & 4)) sy = y; break; } if (DOLU[t]) break; }
    if (sy < 0) return -1;
    for (let q = 1; q < 8; q++) { const f = q / 8; if (DOLU[g[Math.floor(gy + (sy + 1 - gy) * f) * SY + Math.floor(k.pz + dz * f) * SZ + Math.floor(k.px + dx * f)]]) return -1; }
    return sy;
  };
  const yer = (a, u, sy) => ({ a, x: k.px + Math.cos(a) * u, y: sy + .65, z: k.pz + Math.sin(a) * u });
  // Bakılan yönde (ya da az yanında) su varsa mantar oraya düşer
  for (const da of [0, .26, -.26, .52, -.52]) for (const u of [2, 2.5, 3, 1.5, 3.5, 4, 4.5]) { const sy = su(k.bakY + da, u); if (sy >= 0) return yer(k.bakY + da, u, sy); }
  // Yoksa çevredeki en yakın su: köylü oraya döner, mantar kıyının bir küp açığına düşer
  let iyi = null, iyiP = 1e9;
  for (let n = 3; n <= 12; n++) for (const yon of n === 12 ? [1] : [1, -1]) {
    const da = n * Math.PI / 12, a = k.bakY + da * yon;
    for (let u = .75; u <= 4.5; u += .25) { if (su(a, u) < 0) continue; const p = u + da * .05; if (p < iyiP) { iyiP = p; iyi = { a, u }; } break; }
  }
  if (!iyi) return null;
  for (const uz of [iyi.u + 1, iyi.u + .5, iyi.u]) { if (uz < 1.25) continue; const sy = su(iyi.a, uz); if (sy >= 0) return yer(iyi.a, uz, sy); }
  return null;
}
function yonetOlta() {
  const k = kontrol, c = k.c;
  if (k.olta) { k.olta = null; bildir('Oltayı topladın.'); return; }
  if (c.yas < YAS_ERGEN) { bildir('Çocuklar olta atamaz; biraz büyüsün.'); return; }
  if (k.otur) yonetKalk();
  const su = oltaYeri(k, c);
  if (!su) { bildir('Yakında su yok. Kıyıya, iskeleye ya da sandala git, sonra F.'); return; }
  c.fyon = c.yon = su.a;
  k.olta = { sure: (60 * (3 + rnd() * 5)) | 0, a: su.a, x: su.x, y: su.y, z: su.z, vurdu: 0, tuttu: false };
  olay(K_OLTA); sesCal('tik', .5);
  bildir('Olta suda. Bekle; balık vurunca ambara girer. Yürürsen olta toplanır.');
}
// Eşyaya otur ya da yat (E ile); yürüyünce kalkar.
/* Uyku: kendi karakterin gece bir yatağa yatınca zaman hızla sabaha akar, ekran kararır; sabah olunca yataktan kalkar. E ile istediğin an kalkarsın. */
const UYKU_HIZ = 64 / (GUN_SN * 60);      // her adımda 64 kat: gece yarısından sabaha üç dört saniye
const uykuPerde = document.getElementById('uykuPerde');
let uykuIpucu = false;
function uykuBasla() {
  const k = kontrol;
  if (!(gece > .5)) { if (!uykuIpucu) { uykuIpucu = true; bildir('Gece burada yatarsan sabaha uyanırsın.'); } return false; }
  if (!zamanAkar) { bildir('Zaman durdurulmuş: uyusan da sabah olmaz. Ayarlardan zamanı akıtabilirsin.'); return false; }
  k.uyku = true; uykuPerde.classList.add('acik');
  bildir('İyi geceler… Sabaha kadar uyuyorsun. E ile kalkarsın.', 'Uyku');
  return true;
}
function uykuAdim(k) {
  if (!k.otur || k.otur.tip !== 'yat' || !zamanAkar) { uykuBitir(false); return; }
  gun = (gun + UYKU_HIZ) % 1;
  if (mevsimAkar) mevsimGun = (mevsimGun + UYKU_HIZ) % (4 * MEVSIM_GUN);
  if (gun >= SAFAK + .02 && gun < .5) uykuBitir(true);
}
function uykuBitir(sabah) {
  if (kontrol) kontrol.uyku = false;
  uykuPerde.classList.remove('acik');
  if (sabah) { bildir('Günaydın! Sabah oldu.', 'Uyku'); yonetKalk(); sesCal('kesif', .3); }
}
function yonetOtur(tip, s) {
  const k = kontrol, c = k.c;
  k.otur = { tip, p: s.p, o: s.o, geri: [k.px, k.py, k.pz] };
  k.px = s.p[0]; k.py = k.sy = s.p[1]; k.pz = s.p[2]; k.vy = 0; k.bas = 0;
  c.fyon = c.yon = oturYon(s.o, tip); c.poz = s.p; c.pozO = s.o;
  if (tip === 'yat') olay(K_UYKU);
  sesCal('tik', .5);
  if (tip === 'yat' && c.ben) {
    // Yattığın yatak evin olur: H ile buraya dönersin (haritada ev işareti)
    const yeni = !benEv || Math.hypot(benEv[0] - k.otur.geri[0], benEv[2] - k.otur.geri[2]) > 1.5 || Math.abs(benEv[1] - k.otur.geri[1]) > .6;
    benEv = k.otur.geri.slice();
    if (yeni) etiket('Evin burası oldu: H ile buraya dönersin.');
    uykuBasla();
  }
}
function yonetKalk() {
  const k = kontrol;
  if (!k.otur) return;
  if (k.uyku) { k.uyku = false; uykuPerde.classList.remove('acik'); }
  k.px = k.otur.geri[0]; k.py = k.sy = k.otur.geri[1]; k.pz = k.otur.geri[2]; k.vy = 0;
  k.otur = null; k.c.poz = null; k.c.pozO = null; k.c.durum = D_GEZ;
}

/* ---------- Sandal: köylü biner (E), W ileri, S geri, A ve D dümen; kıyıya ya da iskeleye yanaşıp E ile iner ----------
   Binince sandal eşya olmaktan çıkar, köylüyle birlikte yönetilir ve her açıda çizilir; inince bulunduğu yere, en yakın dört yönden birine
   oturtularak yeniden eşya olur (çizimde oraya kayarak yanaşır).
   tekne: { k, sahip, x, z (gövdenin ortası), y (suyun üstündeki boş küp), yy (görünen yükseklik), a (burnun yönü), v (hız), yal, bur (yatma, burun), eski, binis } */
const TEKNE_HIZ = .085, TEKNE_ACI = [Math.PI / 2, Math.PI, -Math.PI / 2, 0];      // eşyanın yönünden (0–3) burnun baktığı açıya
const RUZGAR_A = .6;      // rüzgârın estiği yön: sürülen sandalın yelkeni buna göre bir yana açılır
const tekneSu = i => { const t = g[i]; return t === SU ? !(d[i] & 4) : t === YOSUN || (t === FILIZ && d[i] > 127); };
const tekneOrta = o => (o.yon & 1) ? [o.x + 1.5, o.z + .5] : [o.x + .5, o.z + 1.5];      // bağlı sandalın gövde ortası
// Bu küpün üstünden sandal geçemez mi: kara ya da suyun üstünde dolu bir küp. Altında su olmalı (deniz yüzeyindeki bir küplük çukur sayılır).
// Fanusun camı burada sayılmaz: cam küp küp değil, düzgün bir çember olarak ayrıca sınanır (sandal cam boyunca takılmadan kayar).
function tekneKapali(cx, cz, y) {
  if (cx < 1 || cx > NX - 2 || cz < 1 || cz > NZ - 2) return false;
  const i = (y - 1) * SY + cz * SZ + cx;
  return ic[i] === 1 && (DOLU[g[i + SY]] === 1 || !(tekneSu(i) || (BOSLUK[g[i]] === 1 && tekneSu(i - SY))));
}
// Camın bu yükseklikteki yarıçapı (kubbede daralır); gövde bunun biraz içinde kalır
const camYaricap = y => { const dy = y - 1 >= HC ? (y - 1 - HC + .5) / RD : 0; return RAD * Math.sqrt(Math.max(0, 1 - dy * dy)) - .1; };
// Bu küpte direğe yer yok mu (iskelenin, köprünün altı)?
function tekneAlcak(cx, cz, y) {
  if (cx < 1 || cx > NX - 2 || cz < 1 || cz > NZ - 2) return false;
  const i = (y + 1) * SY + cz * SZ + cx;
  return DOLU[g[i]] === 1 || DOLU[g[i + SY]] === 1;
}
/* Gövde, boyunca dizili dört çemberle (ve direk için küçük bir beşinciyle) sınanır: [gövde ortasından uzaklık, yarıçap].
   tekneItme: (x, z, a) duruşunda çemberlerin engellere en çok ne kadar girdiğini döndürür; it'e gövdeyi dışarı çıkaracak düzeltmeyi yazar
   [kayma x, kayma z, dönme]. Burna değen engel sandalı hem iter hem döndürür: kıyıya çapraz gelen sandal kıyı boyunca dönüp kayar. */
const TEKNE_CEMBER = [[-.95, .42], [-.3, .42], [.35, .42], [1, .4], [-.06, .1]];
function tekneItme(x, z, a, y, direk, it) {
  const c = Math.cos(a), s = Math.sin(a), N = direk ? 5 : 4, cam = camYaricap(y);
  let tx = 0, tz = 0, tork = 0, rx = 0, rz = 0, kol2 = 0, enCok = 0;
  for (let q = 0; q < N; q++) {
    const w = TEKNE_CEMBER[q][0], r = TEKNE_CEMBER[q][1], px = x + c * w, pz = z + s * w, cx0 = Math.floor(px), cz0 = Math.floor(pz);
    let ix = 0, iz = 0;
    if (q < 4) {
      // Cam: çember merkezden camın yarıçapından öteye taşamaz
      const ux = px - CX, uz = pz - CZ, u = Math.hypot(ux, uz), tasma = u + r - cam;
      if (tasma > 0) { ix -= ux / u * tasma; iz -= uz / u * tasma; if (tasma > enCok) enCok = tasma; }
    }
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const cx = cx0 + dx, cz = cz0 + dz;
      if (!(q === 4 ? tekneAlcak(cx, cz, y) : tekneKapali(cx, cz, y))) continue;
      const ex = px - sinirla(px, cx, cx + 1), ez = pz - sinirla(pz, cz, cz + 1), u = Math.hypot(ex, ez);
      if (u >= r) continue;
      if (u < 1e-6) {
        // Çemberin ortası küpün içinde: en yakın kenardan dışarı
        const sol = px - cx, sag = cx + 1 - px, on = pz - cz, arka = cz + 1 - pz, m = Math.min(sol, sag, on, arka), gir = r + m;
        if (m === sol) ix -= gir; else if (m === sag) ix += gir; else if (m === on) iz -= gir; else iz += gir;
        if (gir > enCok) enCok = gir;
      } else { const gir = r - u; ix += ex / u * gir; iz += ez / u * gir; if (gir > enCok) enCok = gir; }
    }
    tx += ix; tz += iz; tork += c * w * iz - s * w * ix; rx += c * w; rz += s * w; kol2 += w * w;
  }
  it[0] = tx / N; it[1] = tz / N; it[2] = (tork - (rx * it[1] - rz * it[0])) / kol2;
  return enCok;
}
const tekneIt = [0, 0, 0];
function tekneBin(o) {
  const k = kontrol, c = k.c, orta = tekneOrta(o);
  if (k.otur) yonetKalk();
  k.olta = null;
  const b = { k: o.k, sahip: o.sahip, x: orta[0], z: orta[1], y: o.y, yy: o.y, a: TEKNE_ACI[o.yon & 3], v: 0, yal: 0, bur: 0, yel: 0, dal: 0, faz: 0, uzak0: k.uzak, eski: [o.x, o.y, o.z, o.yon], binis: [c.x, c.y, c.z] };
  // Bağlıyken çizimde saatle sallanıyordu; binince benzetim adımıyla sallanır. Evre, geçişte sıçramasın diye buna göre seçilir.
  b.faz = sonZs * 1.3 + o.x * 1.7 - ctik / 60 * 1.3;
  b.dal = Math.sin(ctik / 60 * 1.3 + b.faz) * .05 - .02;
  b.ox = b.gx = b.x; b.oz = b.gz = b.z; b.oa = b.ga = b.a; b.oy = b.gy = b.yy + b.dal;
  nesneKaldir(o);
  k.tekne = b; k.bakY = b.a; k.vy = 0; k.bas = 0; k.is = 0; k.yerde = true;
  if (!k.birinci) k.uzak = Math.max(k.uzak, 7.5);      // sandal bütünüyle görünsün
  tekneOtur(k, c);
  k.ox = k.px; k.oy = k.sy; k.oz = k.pz;
  sesCal('al', .5); yonetYaz();
  bildir('Sandaldasın. W ileri, S geri, A ve D dümen. Kıyıya ya da iskeleye yanaşınca E ile inersin.');
}
// Köylü öndeki oturağa oturur (olta atmışsa ayağa kalkar); konumu sandalla birlikte gider
function tekneOtur(k, c) {
  const b = k.tekne;
  k.px = b.x + Math.cos(b.a) * .5; k.pz = b.z + Math.sin(b.a) * .5; k.py = k.sy = b.yy + b.dal + (k.olta ? 0 : .2);
  c.x = sinirla(Math.floor(k.px), 1, NX - 2); c.z = sinirla(Math.floor(k.pz), 1, NZ - 2); c.y = sinirla(b.y, 1, NY - 2);
  c.kosar = 0; c.durum = k.olta ? D_OLTA : D_OTUR; c.poz = k.olta ? null : [k.px, k.py, k.pz]; c.pozO = null;
  c.fyon = c.yon = k.olta ? k.olta.a : b.a;
}
function tekneAdim(k, c, t) {
  const b = k.tekne;
  b.ox = b.x; b.oz = b.z; b.oa = b.a; b.oy = b.yy + b.dal;
  // Sandal suyun üstünde kalır: su yükselirse yükselir, çekilirse iner (su hiç kalmazsa dibe oturur)
  const kol = sinirla(Math.floor(b.z), 1, NZ - 2) * SZ + sinirla(Math.floor(b.x), 1, NX - 2);
  if (b.y < NY - 4 && tekneSu(b.y * SY + kol)) b.y++;
  else if (b.y > 2 && BOSLUK[g[(b.y - 1) * SY + kol]] === 1) b.y--;
  b.yy += (b.y - b.yy) * .12;
  b.dal = Math.sin(ctik / 60 * 1.3 + b.faz) * .05 - .02;
  const ileri = k.olta ? 0 : (t.w || t.ArrowUp ? 1 : 0) - (t.s || t.ArrowDown ? 1 : 0), yan = k.olta ? 0 : (t.d || t.ArrowRight ? 1 : 0) - (t.a || t.ArrowLeft ? 1 : 0);
  const hedefHiz = ileri > 0 ? TEKNE_HIZ : ileri < 0 ? -TEKNE_HIZ * .4 : 0;
  b.v += (hedefHiz - b.v) * (k.olta ? .1 : ileri ? .03 : .022);
  if (!ileri && Math.abs(b.v) < .0006) b.v = 0;
  // Dümen: dururken ağır, giderken çabuk döner; geri giderken ters çalışır
  const don = yan * (.011 + .017 * Math.min(1, Math.abs(b.v) / (TEKNE_HIZ * .6))) * (b.v < -.004 ? -1 : 1);
  let dondu = 0;
  if (b.v || don) {
    const direk = !tekneAlcak(Math.floor(b.x - Math.cos(b.a) * .06), Math.floor(b.z - Math.sin(b.a) * .06), b.y);      // zaten alçak bir yerin altındaysa direk sınanmaz
    const ilk = tekneItme(b.x, b.z, b.a, b.y, direk, tekneIt), ca = Math.cos(b.a), sa = Math.sin(b.a);
    let x = b.x + Math.cos(b.a + don) * b.v, z = b.z + Math.sin(b.a + don) * b.v, a = b.a + don, gir = 0;
    // Engele giren çemberler dışarı itilir; itme gövdeyi hem kaydırır hem döndürür. Birkaç turda oturur.
    for (let tur = 0; tur < 8; tur++) {
      gir = tekneItme(x, z, a, b.y, direk, tekneIt);
      if (gir < .002) break;
      x += tekneIt[0]; z += tekneIt[1]; a += sinirla(tekneIt[2], -.05, .05);
    }
    if (gir >= .002) gir = tekneItme(x, z, a, b.y, direk, tekneIt);
    if (gir <= Math.max(.06, ilk + .001) && !tekneKapali(Math.floor(x), Math.floor(z), b.y) && Math.hypot(x - CX, z - CZ) < camYaricap(b.y)) {
      // Engel hızı keser: gidilmek istenen yolun ne kadarı gidilebildiyse o kadarı kalır
      const gitti = (x - b.x) * ca + (z - b.z) * sa, oran = b.v ? sinirla(gitti / b.v, 0, 1) : 1;
      if (oran < .5 && Math.abs(b.v) > .04) sesCal('kaz', .2);
      b.v *= .5 + .5 * oran;
      dondu = a - b.a; b.x = x; b.z = z; b.a = a;
    } else { if (Math.abs(b.v) > .04) sesCal('kaz', .2); b.v *= .3; }      // sıkıştı: yerinde kalır
    k.bakY += dondu;      // bakış sandalla birlikte döner
    // Dümen suyu ve su sesi
    const hiz = Math.abs(b.v);
    if (hiz > .025 && (ctik % 7) === 0) tozEkle(T_SICRAMA, b.x - Math.cos(b.a) * 1.4 + (rnd() - .5) * .5, b.y - .12, b.z - Math.sin(b.a) * 1.4 + (rnd() - .5) * .5, (rnd() - .5) * .02, .02 + rnd() * .02, (rnd() - .5) * .02, 16 + rnd() * 10, .08);
    if (hiz > .03 && (ctik % 34) === 0) sesCal('su', .22);
  }
  // Dönerken dönüşün içine yatar, hızlanınca burnu kalkar; dururken hafifçe yalpalar
  b.yal += (dondu * 6 * Math.min(1, Math.abs(b.v) / (TEKNE_HIZ * .5)) + Math.sin(ctik * .031 + b.faz) * .018 - b.yal) * .08;
  b.bur += (b.v / TEKNE_HIZ * .05 + Math.sin(ctik * .023 + b.faz * 2) * .012 - b.bur) * .08;
  // Yelken: rüzgâr hangi yandan geliyorsa öbür yana açılır; hızlandıkça daha çok dolar
  const dolu = Math.min(1, Math.abs(b.v) / TEKNE_HIZ);
  b.yel += (sinirla(Math.sin(b.a - RUZGAR_A) * 1.6, -1, 1) * (.1 + .5 * dolu) + Math.sin(ctik * .11) * .025 * dolu - b.yel) * .05;
  tekneOtur(k, c);
}
// Sandalın yanında köylünün ayakta durabileceği en yakın yer (kıyı, iskele). Uzaklık gövdenin orta çizgisine göre ölçülür.
function tekneInis(b, uzak) {
  let iyi = null, iyiU = uzak * uzak;
  const c = Math.cos(b.a), s = Math.sin(b.a), R = Math.ceil(uzak) + 2, x0 = Math.floor(b.x), z0 = Math.floor(b.z);
  for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) {
    const x = x0 + dx, z = z0 + dz;
    if (x < 1 || x > NX - 2 || z < 1 || z > NZ - 2) continue;
    const px = x + .5 - b.x, pz = z + .5 - b.z, w = sinirla(px * c + pz * s, -1.4, 1.4), ux = px - c * w, uz = pz - s * w, u = ux * ux + uz * uz;
    if (u >= iyiU) continue;
    for (let y = Math.min(NY - 4, b.y + 3); y >= Math.max(2, b.y - 1); y--) {
      const alt = g[(y - 1) * SY + z * SZ + x];
      if (!DOLU[alt] || alt === LAV || alt === ESYA || alt === DUVAR || !yonetBos(x + .5, y, z + .5, 2, false)) continue;
      iyi = [x + .5, y, z + .5]; iyiU = u;
      break;
    }
  }
  return iyi;
}
// Sandalı bulunduğu yere eşya olarak geri koyar: en yakın yöne, sığmazsa bir iki küp yana; hiçbiri olmazsa bindiği yere.
// kay: çizimde bırakıldığı duruştan yeni yerine kayarak yanaşır (bir anda sıçramaz).
function tekneBirak(b) {
  let a = b.a; a -= Math.round(a / 6.2832) * 6.2832;
  const yon0 = [1, 2, 3, 0, 1][Math.round(a / (Math.PI / 2)) + 2], kay = { x: b.x, z: b.z, a: b.a, dy: b.yy + b.dal, yal: b.yal, bur: b.bur, yel: b.yel, t: 1 };
  for (const yon of [yon0, (yon0 + 1) & 3, (yon0 + 3) & 3, (yon0 + 2) & 3]) {
    const yat = yon & 1;
    for (const [ox, oz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) for (const oy of [0, 1, -1]) {
      const x = Math.round(b.x - (yat ? 1.5 : .5)) + ox, z = Math.round(b.z - (yat ? .5 : 1.5)) + oz, y = b.y + oy;
      if (nesneSigar(b.k, x, y, z, yon)) { const o = nesneKoy(b.k, x, y, z, yon, b.sahip); if (o) { o.kay = kay; return o; } }
    }
  }
  let o = nesneKoy(b.k, b.eski[0], b.eski[1], b.eski[2], b.eski[3], b.sahip);
  if (!o) { o = { k: b.k, x: b.eski[0], y: b.eski[1], z: b.eski[2], yon: b.eski[3], sahip: b.sahip }; nesneler.push(o); kirli = true; }      // yeri dolmuş: yine de kaybolmasın
  return o;
}
function tekneIn(p) {
  const k = kontrol, c = k.c, b = k.tekne;
  tekneBirak(b);
  k.tekne = null; k.olta = null;
  k.px = p[0]; k.py = k.sy = p[1]; k.pz = p[2]; k.vy = 0; k.bas = 0; k.yerde = true;
  k.uzak = Math.min(k.uzak, b.uzak0);
  c.poz = null; c.durum = D_GEZ;
  sesCal('birak', .5); yonetYaz();
}
// Yönet aracıyla sandala dokunulursa en yakın köylü sandala biner.
function tekneyeBindir(o) {
  const orta = tekneOrta(o);
  let iyi = null, iyiU = 14 * 14;
  for (const c of yuruyenler) if (c.tur === Y_KOYLU) { const u = ((c.fx - orta[0]) ** 2 + (c.fz - orta[1]) ** 2) * (c.ben ? .25 : 1); if (u < iyiU) { iyiU = u; iyi = c; } }      // oyuncunun karakteri yakındaysa o biner
  if (!iyi) { bildir('Sandalı bir köylü sürer; yakında köylü yok. Köylü aracıyla birini bırak ya da bir köylüyü yönetip sandalın yanında E\'ye bas.'); return; }
  yonetBasla({ tip: 'yuruyen', c: iyi });
  tekneBin(o);
}
// Yönetilen canlıyı başka bir yere koyar (oyuncunun karakteri ateşten kurtarılırken).
function yonetIsinla(x, y, z) {
  const k = kontrol;
  if (k.tekne) { tekneBirak(k.tekne); k.tekne = null; }
  k.otur = null; k.olta = null;
  k.px = k.ox = k.gx = x; k.py = k.sy = k.oy = k.gy = y; k.pz = k.oz = k.gz = z; k.vy = 0; k.bas = 0; k.yerde = true; k.ilk = true;
}
/* ---------- Oyna: oyuncunun kendi karakteri ----------
   Köylülerden ayrı, yalnızca oyuncunun yönettiği bir karakter (c.ben). İlk "Oyna"da köyün yakınında belirir; sonra hep bıraktığın yerde bekler.
   Köyün nüfusuna ve evlerine karışmaz, yaşlanmaz, silinmez. Kilitli kapıyı yalnızca o açar, yalnızca o geçer. */
function benYarat() {
  let x0 = CX, z0 = CZ, bak = null;
  const r = evimBul() || yapilar.find(q => YAPI_T[q.k].yatak), kapi = r && yapiNokta(r, 'kapi');
  if (kapi) { const on = donYon(r.yon, 0, -1); x0 = kapi[0] + on[0] * 5; z0 = kapi[2] + on[1] * 5; bak = kapi; }      // senin evinin (1.3), yoksa köyün ilk evinin kapısının beş adım önünde, yüzü eve dönük
  const yer = benYeri(x0, z0, bak ? bak[1] : undefined);
  if (yer < 0) return null;
  const c = yuruyenYap(Y_KOYLU, yer % NX, (yer / SY) | 0, ((yer / NX) | 0) % NZ, 1);
  c.ben = true; c.cins = 0; c.gor = 0; c.yas = YAS_ERGEN + 3600; c.ev = 0; c.es = c.anne = c.baba = 0;
  c.yon = c.fyon = bak ? Math.atan2(bak[2] + .5 - c.fz, bak[0] + .5 - c.fx) : Math.atan2(CZ - c.fz, CX - c.fx);
  yuruyenler.push(c);
  return c;
}
function oyna() {
  if (kilitli || gizli) return;
  if (eldeki) elGeriKoy();
  let c = benBul(), yeni = false;
  if (kontrol) { if (kontrol.c === c) return; yonetBitir(); }
  if (!c) { c = benYarat(); yeni = true; }
  if (!c) { bildir('Karakterine yer bulunamadı: fanusta ayakta durulacak boş bir yer olmalı.'); return; }
  const kesifCikar = (!bulunan.has(K_YONET) || !bulunan.has(K_KOPEK)) && performance.now() >= kesifBasla;      // ilk yönetmede ve köpek ilk gelince "yeni keşif" bildirimi çıkar: karşılama ondan sonraya kalır
  yonetBasla({ tip: 'yuruyen', c });
  if (!kopekBul() && kopekYarat(c.fx, c.y, c.fz)) sesCal('hav', .5);      // 1.0: köpek karakterin yanında belirir (dünyada bir tane); keşif bildirimi onu tanıtır
  if (kopekBul()) olay(K_KOPEK);      // keşif (açılışın ilk anlarında yutulduysa sonraki Oyna'da ya da köpeği sevince)
  if (yeni) {
    const yaz = () => { if (kontrol && kontrol.c === c && !gizli) bildir('Bu senin karakterin: köylülerden ayrı, yalnızca sen yönetirsin. W A S D ile yürü, R çantayı açar. Evine Kilitli kapı koy: onu E ya da sağ tıkla yalnızca sen açarsın.', 'Hoş geldin'); };
    if (kesifCikar) setTimeout(yaz, 6000); else yaz();
  }
}
function yonetBasla(s) {
  if (kontrol) yonetBitir();
  if (eldeki) elGeriKoy();
  const c = s.c, k = { tip: s.tip, c, birinci: false, bakY: 0, bakE: -.32, uzak: s.tip === 'yuruyen' ? 5.5 : 4, px: 0, py: 0, pz: 0, vy: 0, yerde: true, tus: Object.create(null), kx: 0, ky: 0, kz: 0, ilk: true, yol: 0, zipla: 0, ox: 0, oy: 0, oz: 0, sy: 0, gx: 0, gy: 0, gz: 0, bas: 0, is: 0, otur: null, olta: null, tekne: null, hedef: null, imlec: null, tik: null, etiket: null, istemM: null };
  c.kontrollu = true;
  if (s.tip === 'yuruyen') {
    // Oyuncunun karakteri bırakıldığında oturuyor ya da yatıyorsa öyle sürdürür; köylüler ayağa kalkar
    const poz = c.ben && c.poz && c.pozO && nesneler.includes(c.pozO) ? { tip: c.durum === D_UYU ? 'yat' : 'otur', p: c.poz, o: c.pozO, geri: [c.x + .5, c.y, c.z + .5] } : null;
    k.px = c.fx; k.py = c.y; k.pz = c.fz; k.bakY = c.fyon; c.yol = null; c.hed = null; c.selam = 0;
    if (poz) { k.otur = poz; k.px = poz.p[0]; k.py = poz.p[1]; k.pz = poz.p[2]; }
    else { c.poz = null; c.pozO = null; c.durum = D_GEZ; }
  }
  else if (s.tip === 'yengec') { k.px = c.x + .5; k.py = c.y; k.pz = c.z + .5; k.bakY = c.fyon + Math.PI / 2; }
  else if (s.tip === 'balik') { k.px = c.x; k.py = c.y; k.pz = c.z; k.bakY = Math.atan2(c.uz, c.ux); k.bakE = -.1; }
  else { k.px = c.x; k.py = c.y; k.pz = c.z; k.bakY = c.yon; if (s.tip === 'kus') { c.kon = 0; c.hed = null; } else c.kon = 0; }
  k.ox = k.gx = k.px; k.oy = k.sy = k.gy = k.py; k.oz = k.gz = k.pz; c.kosar = 0;
  kontrol = k;
  elCiz(); haritaYaz();
  panelKapat(); balonKapat();
  basili = false; hedef = null; imlec.var = false; onizle = null; klavyeModu = false;
  kok.classList.add('yonet');
  yonetCubuk.hidden = false;
  yonetYaz(); yonetIstemYaz(); yonetCubukGoster(9000);
  olay(K_YONET); sesCal('al', .5);
  odakla();
}
function yonetYaz() {
  const k = kontrol;
  if (!k) return;
  yonetAd.textContent = k.c.ben === true ? (k.tekne ? 'Sandaldasın' : k.balon ? 'Balondasın' : 'Sen') : yonetAdi(k) + (k.tekne ? ' sandalda' : k.balon ? ' balonda' : '');
  yonetIpucu.textContent = k.tekne ? 'W ileri, S geri, A ve D dümen. E in, F olta. Tab bu çubuğu gizler' :
    k.balon ? 'Boşluk ateş (yüksel), Shift havasını boşalt (in), W A S D yön ver. Karadayken E in. Tab bu çubuğu gizler' :
    koyluMu(k) ? (elKoy ? 'Sol tık koyar, sağ tık kırar' : 'Sol tık kırar, sağ tık koyar') + '. C (orta tık) eşyayı taşır, küpü kopyalar. E kullan, F olta, R çanta, T çevir, M harita' + (k.c.ben ? ', G köpek, H eve dön' : '') + '. Tab gizler' :
    (k.tip === 'yuruyen' || k.tip === 'yengec' ? 'W A S D yürü, boşluk zıpla, sürükleyerek bak' : k.tip === 'balik' ? 'W A S D yüz, boşluk yukarı, Shift aşağı, sürükleyerek bak' : 'W A S D uç, boşluk yukarı, Shift aşağı, sürükleyerek bak') + '. Tab gizler';
  yonetBakis.textContent = k.birinci ? 'Arkasından bak (V)' : 'Gözünden bak (V)';
}
function yonetBitir() {
  const k = kontrol;
  if (!k) return;
  isPanoKapat();      // 1.2
  if (k.tasi) yonetTasiGeri();      // 1.3: elde taşınan eşya aldığın yere döner
  if (k.uyku) uykuBitir(false);
  if (k.at) atIn(true);      // 1.1: atın üstündeyken çıkılırsa iner
  const c = k.c;
  const poz = c.ben && k.otur && !k.tekne && nesneler.includes(k.otur.o) ? k.otur : null;      // oyuncunun karakteri oturduğu ya da yattığı yerde kalır
  if (k.otur) yonetKalk();
  if (k.balon) balonBitir(k, c);      // 1.6
  if (k.tekne) {
    // Sandaldayken çıkılırsa: köylü en yakın kıyıya (bulunamazsa bindiği yere) iner, sandal olduğu yerde kalır
    const b = k.tekne, p = tekneInis(b, 2.3) || tekneInis(b, 16) || [b.binis[0] + .5, b.binis[1], b.binis[2] + .5];
    tekneBirak(b);
    k.tekne = null; k.olta = null;
    k.px = p[0]; k.py = k.sy = p[1]; k.pz = p[2];
    c.fx = k.px; c.fy = k.py; c.fz = k.pz;
  }
  c.kontrollu = false; c.gizle = false; c.kosar = 0;
  if (k.tip === 'yuruyen') { c.x = sinirla(Math.floor(k.px), 1, NX - 2); c.z = sinirla(Math.floor(k.pz), 1, NZ - 2); c.y = sinirla(Math.round(k.py), 1, NY - 2); c.yon = c.fyon; c.yol = null; c.hed = null; c.poz = null; c.durum = D_DUR; c.sure = 80; c.bekle = 30; c.urk = 300; }
  else if (k.tip === 'yengec') { c.x = sinirla(Math.floor(k.px), 1, NX - 2); c.z = sinirla(Math.floor(k.pz), 1, NZ - 2); c.y = sinirla(Math.round(k.py), 1, NY - 2); c.fx = c.x; c.fy = c.y; c.fz = c.z; c.bekle = 40; }
  else if (k.tip === 'balik') { c.hx = c.hy = c.hz = c.vx = c.vy = c.vz = 0; c.bekle = 30; }
  else if (k.tip === 'kus') { c.kon = 0; c.hed = null; c.yuk = c.y; c.rad = sinirla(Math.hypot(c.x - CX, c.z - CZ), 5, 22); c.aci = Math.atan2(c.z - CZ, c.x - CX); c.vx = c.vy = c.vz = 0; }
  else { c.kon = 0; c.sure = 0; c.vx = c.vy = c.vz = 0; }
  if (poz) { c.poz = poz.p; c.pozO = poz.o; c.durum = poz.tip === 'yat' ? D_UYU : D_OTUR; c.sure = 99999; c.yon = c.fyon = oturYon(poz.o, poz.tip); }
  kontrol = null; kam.persp = false;
  kok.classList.remove('yonet'); elCiz(); haritaYaz();
  yonetCubuk.hidden = true; yonetIstem.hidden = true;
  clearTimeout(cubukZ); kok.classList.remove('cubuk-sakli');
  ceviri = false; kanvas.style.cursor = '';
  sesCal('birak', .5);
}
function yonetBak(dx, dy) { const k = kontrol; k.bakY += dx * .0065; k.bakE = sinirla(k.bakE - dy * .005, -1.35, 1.35); }
// Teker: arkadan bakarken yaklaşır, uzaklaşır; en yakında bir daha yaklaşınca gözünden bakmaya geçer, gözünden bakarken uzaklaşınca arkasına döner.
function yonetTeker(yon) {
  const k = kontrol;
  if (k.birinci) { if (yon < 0) { k.uzak = 2; yonetBakisDegis(); } return; }
  if (yon > 0 && k.uzak <= 1.65) { yonetBakisDegis(); return; }
  k.uzak = sinirla(k.uzak * (yon > 0 ? .88 : 1.14), 1.6, 13);
}
function yonetBakisDegis() { const k = kontrol; if (!k) return; k.birinci = !k.birinci; k.c.gizle = k.birinci; if (k.birinci && k.bakE < -.6) k.bakE = -.15; yonetYaz(); if (koyluMu(k)) elCiz(); sesCal('tik', .5); }
function yonetTusBirakHepsi() { if (kontrol) kontrol.tus = Object.create(null); }
// Tuş: basıldı ya da bırakıldı. Tuşu kullandıysa true döner.
function yonetTus(e, kk, basildi) {
  const k = kontrol, ad = e.key === ' ' ? 'bosluk' : e.key.length === 1 ? kk : e.key;
  if (basildi && !e.repeat) {
    if (kk === 'x' || e.key === 'Enter') { yonetBitir(); return true; }
    if (kk === 'v') { yonetBakisDegis(); return true; }
    if (kk === 'm') { haritaAcik = !haritaAcik; haritaYaz(); tercihSakla(); sesCal('tik', .4); return true; }
    if (koyluMu(k)) {
      if (kk === 'e') { yonetIs(); return true; }
      if (kk === 'f') { yonetOlta(); yonetIstemYaz(); return true; }
      if (kk === 'r') { cantaAc(!cantaAcik); return true; }
      if (kk === 'q') { elIsDegis(); return true; }
      if (kk === 'c') { yonetKopyala(null, e.shiftKey); return true; }
      if (kk === 't') { yonetDon(e); return true; }
      if (kk === 'h') { yonetEveDon(); return true; }
      if (kk === 'g') { yonetKopek(); return true; }      // 1.3
      if (e.key.length === 1 && e.key >= '0' && e.key <= '9') { elSec((+e.key + 9) % 10); return true; }
    }
  }
  if (e.target instanceof Element && e.target.closest('button, input') && (e.key === ' ' || e.key === 'Enter')) return false;
  if ('wasd'.includes(ad) || ad === 'bosluk' || ad === 'Shift' || ad.startsWith('Arrow')) { k.tus[ad] = basildi; if (basildi && ad === 'bosluk') k.zipla = 10; return true; }      // kısa bir dokunuş da kaçmasın
  return false;
}
/* E şimdi ne yapar? En yakındaki şey seçilir: yanındaki köylü (konuşur), koyun ya da tavuk (sever), sandal (biner), oturak ya da yatak (oturur, yatar),
   kapı (açar, kapatır; imleçle gösterilen kapı öne geçer);
   hiçbiri yoksa önündeki olgun ekin (biçer) ya da ekilebilir toprak (eker). Alttaki ipucu da bunu yazar. ad boşsa ipucunda görünmez. */
function yonetIsNe() {
  const k = kontrol, c = k.c;
  if (k.tekne) {
    if (k.olta) return { ne: 'olta', ad: '' };
    const p = tekneInis(k.tekne, 2.3);
    return p ? { ne: 'in', ad: 'Sandaldan in', p } : { ne: 'inilmez', ad: '' };
  }
  if (k.balon) { const b = k.balon, p = b.yerde ? balonInis(b) : null; return p ? { ne: 'balonin', ad: 'Balondan in', p } : { ne: 'baloninilmez', ad: '' }; }      // 1.6
  if (k.otur) return { ne: 'kalk', ad: 'Kalk' };
  if (k.at) return { ne: 'attanin', ad: 'Attan in' };
  if (k.olta) return { ne: 'olta', ad: '' };
  let iyi = null, iyiU = 1e9;
  for (const q of yuruyenler) if (q !== c && q.tur !== Y_KOPEK && q.tur !== Y_KEDI && Math.abs(q.fy - k.py) < 1.6) {      // köpek yanında oturur, kedi evde dolaşır: E'yi kapmasınlar, en sona kalırlar
    const u = (q.fx - k.px) ** 2 + (q.fz - k.pz) ** 2;
    if (u >= iyiU) continue;
    if (q.tur === Y_KOYLU) { if (u < 5.5 && q.durum !== D_UYU && !(q.selam > 30) && !(q.dans > 0)) { iyiU = u; iyi = { ne: 'konus', ad: 'Konuş', o: q }; } }
    else if (u < 3.2 && kirkilir(q, c)) { iyiU = u; iyi = { ne: 'kirk', ad: 'Koyunu kırk', o: q }; }      // 1.0: yünlü koyun kırkılır
    else if (q.tur === Y_AT && u < 4.4 && atBinilir(q, c)) { iyiU = u; iyi = { ne: 'atabin', ad: 'Ata bin', o: q }; }      // 1.1
    else if (q.tur === Y_INEK && u < 4.4 && sagilir(q, c)) { iyiU = u; iyi = { ne: 'sag', ad: 'İneği sağ', o: q }; }
    else if (u < (q.tur === Y_INEK || q.tur === Y_AT ? 4.4 : 3.2) && !(q.kalp > 40)) { iyiU = u; iyi = { ne: 'sev', ad: ['', 'Koyunu sev', 'Tavuğu sev', 'Köpeği sev', 'İneği sev', 'Atı sev', 'Kediyi sev', 'Tavşanı sev'][q.tur], o: q }; }
  }
  // 1.0: yerdeki yumurta (yakındaysa tavuğu sevmenin önüne geçer)
  if (c.tur === Y_KOYLU) for (const y of yumurtalar) {
    const p = yumurtaYeri(y), u = (p[0] - k.px) ** 2 + (p[2] - k.pz) ** 2;
    if (u < 2.9 && u * .6 < iyiU && Math.abs(p[1] - k.py) < 1.3) { iyiU = u * .6; iyi = { ne: 'yumurta', ad: 'Yumurtayı topla', o: y }; }
  }
  const buyuk = c.tur === Y_KOYLU && c.yas >= YAS_ERGEN;
  for (const o of nesneler) {
    const T = ESYA_T[o.k];
    // 1.2: fırın (kuzine de), gramofon, dolu kovan
    if (buyuk && (T.firin || T.k === 'gramofon' || T.k === 'kovan')) {
      const u0 = (o.x + .5 - k.px) ** 2 + (o.z + .5 - k.pz) ** 2, u = u0 * (T.k === 'gramofon' ? (o.calar ? .2 : .4) : .5);      // yanında köylü dursa da (dans eden, ekmek pişiren) fırın, gramofon, kovan öne geçer
      if (u0 < 4.84 && u < iyiU && Math.abs(o.y - k.py) < 1.6) {
        if (T.firin) { iyiU = u; iyi = { ne: 'firin', ad: o.pisen ? TARIF[o.pisen.t].ad + ' pişiyor' : 'Fırını aç', o }; }
        else if (T.k === 'gramofon') { iyiU = u; iyi = { ne: 'gramofon', ad: o.calar ? 'Plağı durdur' : 'Plak çal', o }; }
        else if (o.bal >= 1) { iyiU = u; iyi = { ne: 'bal', ad: 'Balı al', o }; }
      }
    }
    if (T.balon && buyuk && Math.abs(o.y - k.py) < 1.6) { const u = (o.x + .5 - k.px) ** 2 + (o.z + .5 - k.pz) ** 2; if (u < 4 && u < iyiU) { iyiU = u; iyi = { ne: 'balonbin', ad: 'Balona bin', o }; } continue; }      // 1.6
    if (!(T.yuzer || T.otur || T.yat) || Math.abs(o.x - k.px) > 7 || Math.abs(o.z - k.pz) > 7) continue;
    if (T.yuzer) {
      // Sandal: tabanına olan uzaklık (iskelenin kenarından da binilir)
      const a = ayak(T.en, o.yon), dx = Math.max(o.x - k.px, 0, k.px - o.x - a[0]), dz = Math.max(o.z - k.pz, 0, k.pz - o.z - a[1]), u = dx * dx + dz * dz;
      if (u < 4.84 && u < iyiU && Math.abs(o.y - k.py) < 3.6) { iyiU = u; iyi = { ne: 'bin', ad: 'Sandala bin', o }; }
      continue;
    }
    for (const [tip, yerler] of [['yat', T.yat ? (T.yat2 ? [T.yat, T.yat2] : [T.yat]) : null], ['otur', T.otur]]) {
      if (!yerler) continue;
      for (const yer of yerler) {
        const p = nesneNokta(o, yer), u = (p[0] - k.px) ** 2 + (p[2] - k.pz) ** 2;
        if (u < 4.84 && u < iyiU && Math.abs(p[1] - k.py) < 1.4 && !pozDolu(c, p)) { iyiU = u; iyi = { ne: tip, ad: tip === 'yat' ? 'Yat' : T.uzan ? 'Uzan' : 'Otur', s: { o, p } }; }
      }
    }
  }
  // 1.2: pastayı masaya koy (sandalyelerden önce gelsin), pazar tezgâhı
  if (buyuk) {
    if (pastaAmbar > 0 && !solen) { const m = pastaYeri(k); if (m && m.u * .3 < iyiU) { iyiU = m.u * .3; iyi = { ne: 'pastakoy', ad: 'Pastayı masaya koy', m }; } }      // yanındaki köylüyle konuşmanın da önüne geçer
    const t = tezgahYakin(k);
    if (t && t.u * .6 < iyiU) { iyiU = t.u * .6; iyi = { ne: 'pazar', ad: 'Pazara bak', r: t.r }; }      // satıcıyla konuşmanın önüne geçer
  }
  // Kapı (yalnızca kendi karakterinle): imleçle gösterilen; yoksa yanı başındaki en yakın kapı. Yüzünü döndüğün kapı öne geçer
  // (kapının önüne çıkarılmış köylüyle konuşmak yerine kapıyı açar); değilse öbürleriyle uzaklığa göre yarışır.
  if (c.ben) {
    const kh = k.hedef, kapiIs = j => ({ ne: 'kapi', ad: kapiAcikMi(j) ? 'Kapıyı kapat' : 'Kapıyı aç', i: j });
    if (kh && !kh.uzak) { const j = kh.y * SY + kh.z * SZ + kh.x; if (g[j] === KAPI && (kh.x + .5 - k.px) ** 2 + (kh.z + .5 - k.pz) ** 2 < 10.3) return kapiIs(j); }
    // Pencere: imleçle gösterilen, uzanılabilen pencere açılır, kapanır
    if (kh && !kh.uzak) { const j = kh.y * SY + kh.z * SZ + kh.x; if (g[j] === PENCERE) return { ne: 'pencere', ad: d[j] & PENCERE_ACIK ? 'Pencereyi kapat' : 'Pencereyi aç', i: j }; }
    // 1.4: imleçle gösterilen, uzanılabilen çit: E onu çit kapısına çevirir
    if (kh && !kh.uzak && g[kh.y * SY + kh.z * SZ + kh.x] === ESYA) { const o = nesneBul(kh.x, kh.y, kh.z); if (o && ESYA_T[o.k].cit !== undefined && !k.tasi) return { ne: 'citkapi', ad: 'Çit kapısı yap', o }; }
    const a = k.birinci ? k.bakY : c.fyon;
    let en = -1, enU = 2.9, onde = false;
    for (const j of kapiL) {
      const dx = j % NX + .5 - k.px, dz = ((j / NX) | 0) % NZ + .5 - k.pz, u = dx * dx + dz * dz, y = (j / SY) | 0;
      if (g[j] !== KAPI || u >= enU || k.py <= y - 1.5 || k.py >= y + 1.5) continue;
      en = j; enU = u; onde = dx * Math.cos(a) + dz * Math.sin(a) > .5 * Math.sqrt(u);
    }
    if (en >= 0 && (onde || enU <= iyiU)) return kapiIs(en);
  }
  if (iyi) return iyi;
  // Köpek ve kedi: yanındaysa sevilir (yalnızca başka yapılacak bir şey yokken)
  for (const q of yuruyenler) if ((q.tur === Y_KOPEK || q.tur === Y_KEDI) && q !== c && !(q.kalp > 40) && Math.abs(q.fy - k.py) < 1.6 && (q.fx - k.px) ** 2 + (q.fz - k.pz) ** 2 < 6.3) return { ne: 'sev', ad: q.tur === Y_KEDI ? 'Kediyi sev' : 'Köpeği sev', o: q };
  // Tarla: önündeki ya da durduğu küp
  const a = k.birinci ? k.bakY : c.fyon, fx = Math.round(Math.cos(a)), fz = Math.round(Math.sin(a));
  // 1.1: karla kaplı yerde önündeki küpe kardan adam
  if (c.tur === Y_KOYLU && !k.tekne) for (const y of [c.y, c.y + 1, c.y - 1]) { const j = kardanYeri(c.x + fx, y, c.z + fz); if (j >= 0) return { ne: 'kardan', ad: 'Kardan adam yap', i: j }; }
  let ham = false;
  for (const [x, z] of [[c.x + fx, c.z + fz], [c.x, c.z]]) for (const y of [c.y, c.y - 1, c.y + 1]) {
    if (x < 1 || x > NX - 2 || z < 1 || z > NZ - 2 || y < 2 || y > NY - 2) continue;
    const i = y * SY + z * SZ + x;
    if (g[i] === EKIN) { if ((d[i] & 3) !== 3) { ham = true; continue; } return c.yas < YAS_ERGEN ? { ne: 'cocuk', ad: '' } : { ne: 'bic', ad: 'Biç', i }; }
    if (ekilir(i)) {
      if (c.yas < YAS_ERGEN) return { ne: 'cocuk', ad: '' };
      // İpucu yalnızca tarlada (sürülmüş toprakta ya da bir ekinin yanında) yazar; çimende E yine eker ama her adımda yazıp durmaz
      return { ne: 'ek', ad: (d[i - SY] > 3 && (d[i - SY] < 8 || d[i - SY] > 11)) || YAN.some(q => g[i + q] === EKIN) ? EKIN_T[ekinSec].ad + ' ek' : '', i };
    }
  }
  return ham ? { ne: 'ham', ad: '' } : null;
}
// 1.1: İnek sağılır mı, ata binilir mi: hayvan yetişkin ve başkası yönetmiyor; insan yetişkin
const sagilir = (q, c) => q.tur === Y_INEK && (q.sut === undefined || q.sut >= 1) && q.yas >= YAS_YAVRU[Y_INEK] && !q.kontrollu && c.tur === Y_KOYLU && c.yas >= YAS_ERGEN;
const atBinilir = (q, c) => q.tur === Y_AT && q.yas >= YAS_YAVRU[Y_AT] && !q.kontrollu && c.tur === Y_KOYLU && c.yas >= YAS_ERGEN;
let atIpucu = false;
// At suya basar mı: ayağının altındaki ya da hizasındaki küp su
const atSuyaGirer = (x, y, z) => { const cx = Math.floor(x), cz = Math.floor(z), cy = Math.floor(y + .02); if (cx < 1 || cx > NX - 2 || cz < 1 || cz > NZ - 2 || cy < 2 || cy > NY - 2) return false; const j = cy * SY + cz * SZ + cx; return g[j] === SU || (g[j - SY] === SU && !(d[j - SY] & 4)); };
function atBin(q) {
  const k = kontrol, c = k.c;
  if (!yonetBos(q.fx, q.fy, q.fz, Y_BOY[c.tur] + 1, false)) { bildir('Burada ata binilmez: üstü dar. Atı açık bir yere götür.'); return false; }
  k.at = q; q.kontrollu = true; q.yol = null; q.hed = null; q.poz = null; q.urk = 0; q.durum = D_GEZ;
  k.px = q.fx; k.pz = q.fz; k.py = k.sy = q.fy; k.vy = 0; k.bas = 0; k.kayX = k.kayZ = 0;
  c.binek = q; c.fyon = c.yon = q.fyon; c.poz = null;
  olay(K_AT); sesCal('kisne', .45, q.renk);
  if (!atIpucu) { atIpucu = true; bildir('Ata bindin: W A S D ile sür, koşar; Boşluk zıplatır. E ile inersin.', 'At'); }
  return true;
}
// Attan iner: atın yanındaki boş bir yere (önce yanları, sonra arkası ve önü). Yer yoksa atta kalır (sessiz değilse söyler).
function atIn(sessiz) {
  const k = kontrol, c = k.c, q = k.at;
  if (!q) return false;
  const a = c.fyon, ca = Math.cos(a), sa = Math.sin(a);
  let yer = null;
  for (const [ix, iz] of [[-sa, ca], [sa, -ca], [-ca, -sa], [ca, sa]]) { const x = k.px + ix * 1.05, z = k.pz + iz * 1.05; if (yonetBos(x, k.py, z, Y_BOY[c.tur], false)) { yer = [x, z]; break; } }
  if (!yer && !sessiz) { bildir('İnecek yer yok: atı açık bir yere sür.'); return false; }
  q.kontrollu = false; q.x = sinirla(Math.floor(k.px), 1, NX - 2); q.z = sinirla(Math.floor(k.pz), 1, NZ - 2); q.y = sinirla(Math.floor(k.py + .5), 1, NY - 2);
  q.fx = k.px; q.fz = k.pz; q.fy = k.py; q.durum = D_DUR; q.sure = 90; q.bekle = 60; q.kosar = 0;
  k.at = null; c.binek = null; c.durum = D_DUR;
  if (yer) { k.px = yer[0]; k.pz = yer[1]; }
  yonetAra(1); sesCal('tik', .4);
  return true;
}
// Koyun kırkılır mı: yetişkin, yünü tam uzamış, başkası yönetmiyor; kırkan da yetişkin bir insan
const kirkilir = (q, c) => q.tur === Y_KOYUN && (q.yun === undefined || q.yun >= 1) && q.yas >= YAS_YAVRU[Y_KOYUN] && !q.kontrollu && c.tur === Y_KOYLU && c.yas >= YAS_ERGEN;
// 1.1: Oyuncunun kartopu atışı: imlecin gösterdiği yere (yoksa baktığı yöne) kavisle. Kış değilse yakında kar olmalı.
function kartopuAt(e) {
  const k = kontrol, c = k.c;
  let kar = mevsim === 3;
  for (let dy = -2; dy <= 1 && !kar; dy++) for (let dz = -3; dz <= 3 && !kar; dz++) for (let dx = -3; dx <= 3 && !kar; dx++) { const j = (c.y + dy) * SY + (c.z + dz) * SZ + c.x + dx; if (j > 0 && j < N && g[j] === KAR) kar = true; }
  if (!kar) { bildir('Kartopu için kar gerek: kışı bekle ya da yakına kar yağdır.'); return false; }
  const r = kanvas.getBoundingClientRect();
  let hx, hy, hz;
  if (r.width && kam.persp && e && e.clientX !== undefined) {
    const nx = (e.clientX - r.left) / r.width * 2 - 1, ny = 1 - (e.clientY - r.top) / r.height * 2, { r0, r1, r2 } = kam, a = nx / kam.px, b = ny / kam.py;
    let dx = r0[0] * a + r1[0] * b - r2[0], dy = r0[1] * a + r1[1] * b - r2[1], dz = r0[2] * a + r1[2] * b - r2[2];
    const u = Math.hypot(dx, dy, dz); dx /= u; dy /= u; dz /= u;
    const o = kam.goz, h0 = vur(o[0], o[1], o[2], dx, dy, dz), t = h0 && !h0.hava ? (h0.t !== undefined ? h0.t : hucreT(o[0], o[1], o[2], dx, dy, dz, h0.i)) : 26;
    hx = o[0] + dx * t; hy = o[1] + dy * t; hz = o[2] + dz * t;
  } else { const a = k.birinci ? k.bakY : c.fyon; hx = k.px + Math.cos(a) * 12; hy = k.py + 1; hz = k.pz + Math.sin(a) * 12; }
  const a = Math.atan2(hz - k.pz, hx - k.px);
  c.fyon = c.yon = a; c.selam = 26; k.sonAtis = ctik;
  kartopuHedefe(c, hx, hy, hz, .5);
  return true;
}
function yonetIs() {
  if (isAcik) { isPanoKapat(); return; }      // 1.2: açık fırın ya da pazar E ile kapanır
  const k = kontrol, c = k.c, e = yonetIsNe();
  if (!e) bildir('Burada kullanılacak bir şey yok. Bir köylünün, sandalın, sandalyenin ya da yatağın yanına git; ya da çimenli toprağa dönüp ek.');
  else if (e.ne === 'kalk') yonetKalk();
  else if (e.ne === 'olta') { k.olta = null; bildir('Oltayı topladın.'); }
  else if (e.ne === 'in') tekneIn(e.p);
  else if (e.ne === 'inilmez') bildir('Buradan inilmez. Kıyıya ya da iskeleye yanaş, sonra E.');
  else if (e.ne === 'bin') tekneBin(e.o);
  else if (e.ne === 'balonbin') balonBin(e.o);      // 1.6
  else if (e.ne === 'balonin') balonIn(e.p);
  else if (e.ne === 'baloninilmez') bildir(kontrol.balon.yerde ? 'Buradan inilmez: biraz açık bir yere in.' : 'Önce in: Boşluğu bırak, balon yavaş yavaş iner (Shift daha çabuk). Suya inilmez, karaya in.');
  else if (e.ne === 'citkapi') { if (citKapiYap(e.o)) { k.is = 16; bildir('Çit kapısı oldu. E ya da sağ tıkla açıp kapatırsın; köylüler ve hayvanlar geçmez. Geri almak: Ctrl+Z.'); } }      // 1.4
  else if (e.ne === 'yat' || e.ne === 'otur') yonetOtur(e.ne, e.s);
  else if (e.ne === 'konus') {
    // Yanındaki köylü: selamlaşır, konuşur; eşiyse kalpler çıkar
    const o = e.o;
    o.yol = null; o.hed = null; o.is = null;
    if (!o.poz) { o.durum = D_KONUS; o.sure = 220; o.yon = Math.atan2(k.pz - o.fz, k.px - o.fx); }
    o.selam = 100; c.selam = 100; c.fyon = c.yon = Math.atan2(o.fz - k.pz, o.fx - k.px);
    if (o.kimlik === c.es) c.kalp = o.kalp = 220;
    olay(K_SELAM); sesCal('selam', .5, o.renk);
  } else if (e.ne === 'sev') {
    const hay = e.o;
    hay.yol = null; hay.hed = null; hay.urk = 0; hay.bekle = Math.max(hay.bekle, 150); hay.kalp = 150;
    c.fyon = c.yon = Math.atan2(hay.fz - k.pz, hay.fx - k.px); k.is = 30;
    sesCal(hay.tur === Y_KEDI ? 'mir' : HAYVAN_SES[hay.tur], .45, hay.renk);
    if (hay.tur === Y_KOPEK) { hay.durum = D_OTUR; hay.sure = 120; olay(K_KOPEK); }
  } else if (e.ne === 'firin') isPanoAc('firin', e.o);      // 1.2
  else if (e.ne === 'pazar') { if (gece > .6) bildir('Pazar gece kapalı; sabah açılır.'); else isPanoAc('pazar', e.r); }
  else if (e.ne === 'pastakoy') {
    const o = pastaKoy(e.m);
    if (o) { k.is = 30; c.fyon = c.yon = Math.atan2(o.z + .5 - k.pz, o.x + .5 - k.px); bildir(yuruyenler.some(q => q.tur === Y_KOYLU && !q.ben) ? 'Pasta masada: köylüler şölene geliyor.' + (gece > .6 ? ' Gece herkes uyuyor; şölen sabah başlar.' : '') : 'Pasta masada. Şölene gelecek köylü yok: Köylü aracıyla köye insan getir.', 'Şölen'); }
    else bildir('Pasta buraya konmuyor: masanın üstü boş olmalı.');
  } else if (e.ne === 'gramofon') { gramofonCal(e.o, !e.o.calar); k.is = 20; bildir(e.o.calar ? 'Plak çalıyor: yakındaki köylüler dansa gelir. Ses açıksa müzik duyulur.' : 'Plak durdu.'); }
  else if (e.ne === 'bal') {
    const n = urunEkle('bal', 1);
    e.o.bal = 0; k.is = 30; kirli = true; olay(K_BAL); sesCal('al', .45);
    bildir(n ? 'Balı aldın: ambara 1 bal girdi. Kovan iki buçuk dakikada yeniden dolar.' : 'Ambar dolu: bal sığmadı.');
  } else if (e.ne === 'atabin') atBin(e.o);
  else if (e.ne === 'attanin') atIn(false);
  else if (e.ne === 'sag') {
    // 1.1: süt ambara girer; ineğin sütü üç dakikada yeniden dolar
    const q = e.o;
    q.sut = 0; q.yol = null; q.hed = null; q.poz = null; q.urk = 0; q.bekle = Math.max(q.bekle, 120); q.kalp = 50;
    sutAmbar = Math.min(EN_SUT, sutAmbar + 1);
    c.fyon = c.yon = Math.atan2(q.fz - k.pz, q.fx - k.px); k.is = 46;
    for (let t = 0; t < 6; t++) tozEkle(T_SICRAMA, q.fx + (rnd() - .5) * .3, q.fy + .55, q.fz + (rnd() - .5) * .3, (rnd() - .5) * .02, .02 + rnd() * .02, (rnd() - .5) * .02, 20 + rnd() * 10, .06);
    olay(K_SUT); sesCal('sag', .5); sesCal('mo', .25, q.renk);
    bildir('İneği sağdın: ambara 1 süt girdi. Sütü üç dakikada yeniden dolar.');
  } else if (e.ne === 'kirk') {
    // Kırkım: yün ambara girer (kara koyun iki yün verir), koyun bir süre durur; yünü dört dakikada uzar
    const q = e.o, n = q.renk % 6 === 5 ? 2 : 1 + (rnd() < .5 ? 1 : 0);
    q.yun = 0; q.yol = null; q.hed = null; q.poz = null; q.urk = 0; q.bekle = Math.max(q.bekle, 120); q.kalp = 60;
    yunAmbar = Math.min(EN_YUN, yunAmbar + n);
    c.fyon = c.yon = Math.atan2(q.fz - k.pz, q.fx - k.px); k.is = 46;
    for (let t = 0; t < 12; t++) tozEkle(T_KAR, q.fx + (rnd() - .5) * .7, q.fy + .45 + rnd() * .35, q.fz + (rnd() - .5) * .7, (rnd() - .5) * .02, .004 + rnd() * .01, (rnd() - .5) * .02, 90 + rnd() * 60, .07 + rnd() * .04);
    olay(K_KIRKIM); sesCal('kirk', .5); sesCal('mee', .35, q.renk);
    bildir('Koyunu kırktın: ambara ' + n + ' yün girdi. Yünü dört dakikada yeniden uzar; kışın köylüler yünden atkı örer.');
  } else if (e.ne === 'yumurta') {
    const n = yumurtalar.indexOf(e.o);
    if (n >= 0) yumurtalar.splice(n, 1);
    yumurtaAmbar = Math.min(EN_URUN, yumurtaAmbar + 1);      // 1.2: yumurta ambarda ayrı durur (fırında pasta olur, pazarda satılır)
    const p = yumurtaYeri(e.o);
    c.fyon = c.yon = Math.atan2(p[2] - k.pz, p[0] - k.px); k.is = 30;
    olay(K_YUMURTA); sesCal('al', .4);
    bildir('Yumurtayı topladın: ambara 1 yumurta girdi.');
  } else if (e.ne === 'kardan') {
    const x = e.i % NX, z = ((e.i / NX) | 0) % NZ;
    if (kardanAdamKoy(e.i, yonBana(x, z))) { k.is = 46; c.fyon = c.yon = Math.atan2(z + .5 - k.pz, x + .5 - k.px); }
    else bildir('Buraya sığmıyor.');
  } else if (e.ne === 'bic') { const verim = ekinBic(e.i, false); k.is = 46; sesCal('koy', .35); bildir('Biçildi: ambara ' + verim + ' erzak girdi.'); }
  else if (e.ne === 'ek') { ekinEk(e.i, ekinSec, true); k.is = 46; sesCal('tohum', .4); }
  else if (e.ne === 'kapi') kapiCevir(e.i);
  else if (e.ne === 'pencere') pencereCevir(e.i);
  else if (e.ne === 'ham') bildir('Henüz olgunlaşmadı.');
  else if (e.ne === 'cocuk') bildir('Çocuklar tarlada çalışmaz; biraz büyüsün.');
  if (kontrol) yonetIstemYaz();
}
yonetBakis.addEventListener('click', () => { yonetBakisDegis(); odakla(); });
document.getElementById('yonetCik').addEventListener('click', yonetBitir);

// Merdiven küpünün içinde, verilen yerdeki (0–1) basamağın yüksekliği: inişin yönündeki yarısı yarım, öbür yarısı tam küp.
const merdivenYuk = (dv, lx, lz) => { const yon = dv & 3; return (yon === 0 ? lz : yon === 1 ? 1 - lz : yon === 2 ? lx : 1 - lx) < .5 ? .5 : 1; };
// Bu noktada gövde durabilir mi? Dört köşede, ayaktan başa kadar bakılır. Merdivenin basamağından yukarısı boştur;
// kilitli kapı yalnızca oyuncunun kendi karakterine ve yalnızca açıkken boşluktur (gövde kapalı kapının içinde kalmışsa çıkabilsin).
function yonetBos(x, y, z, boy, suOlur) {
  const r = .26, benGecer = !!kontrol && kontrol.c.ben === true;
  for (let h = 0; h < boy; h++) {
    const yh = y + .08 + h * (boy >= 3 ? .96 : .92), yy = Math.floor(yh);      // atın üstündeki binici (üç küp): en üst küp de denetlenir
    if (yy < 1 || yy > NY - 2) return false;
    for (let q = 0; q < 4; q++) {
      const px = x + (q & 1 ? r : -r), pz = z + (q & 2 ? r : -r), cx = Math.floor(px), cz = Math.floor(pz);
      if (cx < 1 || cx > NX - 2 || cz < 1 || cz > NZ - 2) return false;
      const i = yy * SY + cz * SZ + cx, t = g[i];
      if (!ic[i]) return false;
      // Kapalı çit kapısının üstündeki yarım küp boyu da kapalıdır: üstünden atlanmaz, üstüne çıkılmaz
      if (yh - yy < .5 && g[i - SY] === KAPI && kapiCit(i - SY) && !(d[i - SY] & KAPI_ACIK) && !(benGecer && kapidaMi(cx, yy - 1, cz, 1))) return false;
      if (t === MERDIVEN) { if (yh - yy < merdivenYukI(i, px - cx, pz - cz)) return false; }
      else if (t === YARIM) { if ((d[i] & YARIM_UST) || yh - yy < .5) return false; }      // üst yarım küp gövdeye hep değer (gövde yarım küpten uzun): tam küp gibi
      else if (t === KAPI) { if (!benGecer || (!(d[i] & KAPI_ACIK) && !kapidaMi(cx, yy, cz, 1))) return false; }
      else if (DOLU[t] || (!suOlur && t === SU)) return false;
    }
  }
  return true;
}
// Çizim için ara konum: benzetim saniyede 60 adım atar, ekran başka hızda yenilenebilir. Son iki adımın arası doldurulur ki canlı ve kamera titremesin.
function yonetAra(a) {
  const k = kontrol, c = k.c;
  k.gx = k.ox + (k.px - k.ox) * a; k.gy = k.oy + (k.sy - k.oy) * a; k.gz = k.oz + (k.pz - k.oz) * a;
  if (k.balon) { const b = k.balon; b.gx = b.ox + (b.x - b.ox) * a; b.gy = b.oy + (b.y - b.oy) * a; b.gz = b.oz + (b.z - b.oz) * a; }      // 1.6
  if (k.tekne) { const b = k.tekne; b.gx = b.ox + (b.x - b.ox) * a; b.gz = b.oz + (b.z - b.oz) * a; b.ga = b.oa + (b.a - b.oa) * a; b.gy = b.oy + (b.yy + b.dal - b.oy) * a; }
  if (k.tip === 'yuruyen') { c.fx = k.gx; c.fy = k.gy; c.fz = k.gz; if (k.at) { const a = k.at; a.fx = k.gx; a.fy = k.gy; a.fz = k.gz; let f = c.fyon - a.fyon; f -= Math.round(f / 6.2832) * 6.2832; a.fyon += f * .5; a.yon = a.fyon; } }
  else if (k.tip === 'yengec') { c.fx = k.gx - .5; c.fy = k.gy; c.fz = k.gz - .5; }
  else { c.x = k.gx; c.y = k.gy; c.z = k.gz; }
}
// Olta sudayken: birkaç saniyede bir balık vurur; çoğu tutulur (ambara erzak girer, balık oltanın ucunda yukarı çekilir), kimi kaçar.
function oltaAdim(k, c) {
  const o = k.olta, i = Math.floor(o.y) * SY + Math.floor(o.z) * SZ + Math.floor(o.x);
  c.kosar = 0;
  if (g[i] !== SU || (d[i] & 4)) { k.olta = null; bildir('Su çekildi; oltayı topladın.'); return; }
  if (o.vurdu <= 0 && --o.sure <= 0) {
    o.sure = (60 * (3 + rnd() * 6)) | 0;
    if (rnd() < .78) {
      erzak = Math.min(EN_ERZAK, erzak + 2); o.vurdu = OLTA_CEKIS; o.tuttu = true;
      for (let q = 0; q < 8; q++) tozEkle(T_SICRAMA, o.x + (rnd() - .5) * .3, o.y + .2, o.z + (rnd() - .5) * .3, (rnd() - .5) * .04, .05 + rnd() * .05, (rnd() - .5) * .04, 20 + rnd() * 14, .1);
      sesCal('sicra', .4); bildir('Balık tuttun! Ambara 2 erzak girdi.');
      o.marti = martiCagir(o.x, o.z, { olta: o });      // 1.6: yakında martı varsa balığa dalar
    } else { o.vurdu = 26; o.tuttu = false; bildir('Balık oltadan kaçtı. Bekle, yine vurur.'); }
  }
  if (o.vurdu > 0 && !(o.vurdu <= 8 && o.marti && o.marti.av && o.marti.av.olta === o)) o.vurdu--;      // martı gelirken balık kamışın ucunda çırpınır
}
function yonetAdim() {
  const k = kontrol, c = k.c, t = k.tus;
  k.ox = k.px; k.oy = k.sy; k.oz = k.pz;
  if (!YONET_LISTE[k.tip]().includes(c)) { const ad = yonetAdi(k); yonetBitir(); bildir(ad + ' artık yok.'); return; }
  if (k.uyku) uykuAdim(k);
  magaraBak();      // 1.5: mağaraya girince keşif, fener ipucu
  if (koyluMu(k)) {
    if (k.imlec && !ceviri && (ctik & 1)) k.hedef = yonetHedef(k.imlec);      // imlecin gösterdiği küp (çerçevesi çizilir)
    if ((ctik % 12) === 0) yonetIstemYaz();
    // Tuş basılı tutuluyorsa (sürüklemeden): dökülen şey akmayı, su boşalmayı sürdürür
    const tk = k.tik;
    if (tk && tk.tus !== 1 && (ctik % 7) === 0 && performance.now() - tk.z > 360 && yonetTikla({ clientX: tk.x, clientY: tk.y }, tk.tus, true)) tk.tekrar = true;
    const yuru = t.w || t.s || t.a || t.d || t.ArrowUp || t.ArrowDown || t.bosluk;
    if (yuru) { if (k.otur) yonetKalk(); if (k.olta) { k.olta = null; bildir('Oltayı topladın.'); } }
    if (k.balon) { balonAdim(k, c, t); yonetAra(1); return; }      // 1.6: balonda
    if (k.tekne) {
      // Sandalda: tuşlar sandalı sürer, köylü oturduğu yerde sandalla birlikte gider
      if (k.olta) oltaAdim(k, c);
      if (k.is > 0) k.is--;
      tekneAdim(k, c, t);
      yonetAra(1);
      return;
    }
    if (k.otur) {
      // Otururken ya da yatarken yerinden oynamaz; eşya kaldırıldıysa kalkar
      if (!nesneler.includes(k.otur.o)) yonetKalk();
      else { k.px = k.otur.p[0]; k.py = k.sy = k.otur.p[1]; k.pz = k.otur.p[2]; c.durum = k.otur.tip === 'yat' ? D_UYU : D_OTUR; c.poz = k.otur.p; c.kosar = 0; yonetAra(1); return; }
    }
    if (k.olta) oltaAdim(k, c);
  }
  if (t.ArrowLeft) k.bakY -= .042;
  if (t.ArrowRight) k.bakY += .042;
  const ileri = (t.w || t.ArrowUp ? 1 : 0) - (t.s || t.ArrowDown ? 1 : 0), yan = (t.d ? 1 : 0) - (t.a ? 1 : 0);
  const cy = Math.cos(k.bakY), sy = Math.sin(k.bakY), cp = Math.cos(k.bakE), sp = Math.sin(k.bakE);
  const boy = yonetBoy(k);
  if (k.tip === 'yuruyen' || k.tip === 'yengec') {
    // Suda mı: gövdenin ortasına bakılır. Köylü göğsüne, koyun sırtına, tavuk karnına kadar suya girip yüzer; yengeç dipte yürür.
    const dal = k.tip === 'yengec' ? .6 : [1.05, .55, .3, .45, .8, 1, .25, .25][c.tur], kol = sinirla(Math.floor(k.pz), 1, NZ - 2) * SZ + sinirla(Math.floor(k.px), 1, NX - 2);
    const yc = sinirla(Math.floor(k.py + dal * .5), 1, NY - 2), suda = g[yc * SY + kol] === SU;
    const binik = k.at && yuruyenler.includes(k.at) ? k.at : null;
    if (k.at && !binik) { k.at = null; c.binek = null; }      // at kaldırıldı
    if (binik && suda) atIn(true);      // at yüzmez: suya düşünce iner
    const hiz = (k.tip === 'yengec' ? .05 : [.078, .062, .05, .088, .055, .1, .07, .095][c.tur]) * (suda ? .55 : 1) * (k.at ? 2.3 : 1), u = Math.hypot(ileri, yan) || 1;
    let mx = (cy * ileri - sy * yan) / u * hiz, mz = (sy * ileri + cy * yan) / u * hiz;
    // 1.1: Buzun üstünde hız birden değişmez: tuşa basınca yavaş yavaş hızlanır, bırakınca kayarak durur
    const buzda = !suda && (k.yerde || k.kayiyor) && g[sinirla(Math.floor(k.py - .05), 1, NY - 2) * SY + kol] === BUZ;
    if (buzda) {
      k.kayX = (k.kayX || 0) * .985 + mx * .021; k.kayZ = (k.kayZ || 0) * .985 + mz * .021;
      mx = k.kayX; mz = k.kayZ; k.kayiyor = Math.hypot(mx, mz) > .004;
      if (k.kayiyor && (ctik % 40) === 0) olay(K_BUZ);
    } else { k.kayX = mx; k.kayZ = mz; k.kayiyor = false; }
    let yurudu = false;
    for (const [dx, dz] of [[mx, 0], [0, mz]]) {
      if (!dx && !dz) continue;
      const nx = k.px + dx, nz = k.pz + dz;
      if (k.at && atSuyaGirer(nx, k.py, nz)) { if (buzda) { if (dx) k.kayX = 0; else k.kayZ = 0; } continue; }      // at suya girmez: kıyıda durur
      if (yonetBos(nx, k.py, nz, boy, !k.at)) { k.px = nx; k.pz = nz; yurudu = true; }      // atla suya girilmez
      else if (buzda) { if (dx) k.kayX = 0; else k.kayZ = 0; }      // kayarken duvara çarptı: o yönde durur
      else if (k.yerde || suda) {
        // Bir basamak çık: önce yarım (merdiven), olmazsa tam küp
        for (const cik of [.52, 1.02]) if (yonetBos(nx, k.py + cik, nz, boy, true) && yonetBos(k.px, k.py + cik, k.pz, boy, true)) { k.px = nx; k.pz = nz; k.py += cik; k.bas -= cik; yurudu = true; break; }
      }
    }
    // Yer çekimi, zıplama, suda yüzme
    if (suda && k.tip === 'yuruyen') {
      // Yüzme: su yüzeyinin biraz altında, sallanmadan durur (hedef derinliğe sönümlü yaklaşır). Boşluk sudan sıçratır, Shift daldırır.
      let ys = yc + 1; while (ys < NY - 1 && g[ys * SY + kol] === SU) ys++;
      const ist = t.bosluk ? .1 : t.Shift ? -.05 : sinirla((ys - dal - k.py) * .1, -.05, .05);
      k.vy += (ist - k.vy) * .3;
    } else if (suda) { k.vy = Math.max(-.04, k.vy - .004); if ((t.bosluk || k.zipla > 0) && k.yerde) { k.vy = .1; k.zipla = 0; } }
    else { k.vy = Math.max(-.9, k.vy - .0115); if ((t.bosluk || k.zipla > 0) && k.yerde) { k.vy = k.at ? .215 : .172; k.zipla = 0; sesCal('zipla', .4); } }
    if (k.zipla > 0) k.zipla--;
    let ny = k.py + k.vy;
    if (k.vy <= 0) {
      // Ayağın tam altındaki küpe bakılır (yonetBos .08 pay bırakır, burada o pay geri alınır): yerde dururken aşağı kayıp geri sıçramaz.
      if (yonetBos(k.px, ny - .08, k.pz, boy, true)) { k.py = ny; k.yerde = false; }
      else {
        // Yere bastı. Zemin tam küp ya da yarım basamak (merdiven) yüksekliğinde olabilir: düşüşün içinde kalan en alçak boş yüksekliğe oturur.
        let s = Math.floor(k.py * 2 + .002) / 2;
        while (s - .5 > ny && yonetBos(k.px, s - .5, k.pz, boy, true)) s -= .5;
        k.py = s;
        if (!yonetBos(k.px, k.py, k.pz, boy, true)) k.py += .5;
        k.vy = 0; k.yerde = true;
      }
    } else if (yonetBos(k.px, ny, k.pz, boy, true)) { k.py = ny; k.yerde = false; } else k.vy = 0;
    if (k.py < 1) { k.py = 1; k.vy = 0; k.yerde = true; }
    // Canlının kendi kaydı: benzetim ve çizim bunu görür
    const gitti = Math.hypot(k.px - k.ox, k.pz - k.oz);
    if (yurudu) { k.yol += hiz; if (k.yol > .62 && k.yerde) { k.yol = 0; sesCal('adim', .35); } }
    // Görünen yükseklik: basamak çıkarken bir anda sıçramaz, birkaç adımda yükselir (bas: kapanmakta olan fark). Zıplama ve düşme olduğu gibi izlenir.
    if (k.bas < 0) k.bas = Math.min(0, k.bas + Math.max(.09, -k.bas * .2));
    k.sy = k.py + k.bas;
    c.x = sinirla(Math.floor(k.px), 1, NX - 2); c.z = sinirla(Math.floor(k.pz), 1, NZ - 2); c.y = sinirla(Math.floor(k.py + .5), 1, NY - 2);
    if (k.tip === 'yuruyen') {
      // Canlandırma: hız tuşa basıp bırakınca yumuşakça değişir; adım sıklığı gerçekten gidilen yola uyar (duvara yürürken ayaklar boşa dönmez).
      c.kosar = (c.kosar || 0) + ((gitti > .004 && (ileri || yan || !k.kayiyor) ? 1 : 0) - (c.kosar || 0)) * .2;      // kayarken ayaklar durur
      c.durum = k.is > 0 ? D_CALIS : k.olta ? D_OLTA : D_GEZ; c.poz = null;
      if (k.is > 0) k.is--;
      c.faz += gitti * [2.7, 3.4, 7, 4.6, 2.6, 2.4, 5.5, 4.2][c.tur];
      if (k.at) {
        // 1.1: binici oturur; at onun altında yürür, koşar
        const a = k.at; c.durum = D_OTUR; c.kosar = 0; c.binek = a;
        a.x = c.x; a.y = c.y; a.z = c.z; a.kosar = Math.min(1, gitti * 9); a.faz += gitti * 2.4; a.durum = D_GEZ; a.poz = null;
      }
      const hy = k.olta ? k.olta.a : k.birinci || !yurudu ? (k.birinci ? k.bakY : c.fyon) : Math.atan2(mz, mx);
      let f = hy - c.fyon; f -= Math.round(f / 6.2832) * 6.2832; c.fyon += f * .25; c.yon = c.fyon;
    } else {
      c.faz += gitti * 7;
      let f = k.bakY - Math.PI / 2 - c.fyon; f -= Math.round(f / 6.2832) * 6.2832; c.fyon += f * .25;
    }
    yonetAra(1);
    return;
  }
  // Balık yüzer, kuş ve kelebek uçar: baktığı yöne doğru
  const dikey = (t.bosluk ? 1 : 0) - (t.Shift ? 1 : 0), hiz = k.tip === 'balik' ? .07 : k.tip === 'kus' ? .11 : .06;
  const mx = (cy * cp * ileri - sy * yan) * hiz, my = (sp * ileri + dikey * .8) * hiz, mz = (sy * cp * ileri + cy * yan) * hiz;
  const olur = (x, y, z) => {
    const cx = Math.floor(x), cyy = Math.floor(y), cz = Math.floor(z);
    if (cx < 1 || cx > NX - 2 || cyy < 1 || cyy > NY - 2 || cz < 1 || cz > NZ - 2) return false;
    const i = cyy * SY + cz * SZ + cx, tt = g[i];
    return ic[i] === 1 && (k.tip === 'balik' ? (tt === SU || tt === YOSUN) : !DOLU[tt] && tt !== SU);
  };
  if (olur(k.px + mx, k.py, k.pz)) k.px += mx;
  if (olur(k.px, k.py + my, k.pz)) k.py += my;
  if (olur(k.px, k.py, k.pz + mz)) k.pz += mz;
  // Balık suyun yüzeyinde kalır: üstü hava ise biraz aşağıda durur
  if (k.tip === 'balik' && !olur(k.px, k.py + .35, k.pz) && olur(k.px, k.py - .1, k.pz)) k.py -= .02;
  k.sy = k.py;
  const hareket = Math.hypot(mx, my, mz);
  if (k.tip === 'balik') { c.ux += (cy - c.ux) * .2; c.uz += (sy - c.uz) * .2; c.faz += .12 + hareket * 4; c.urk = 0; c.k = 0; if (hareket && rnd() < .03) tozEkle(T_KABARCIK, c.x, c.y + .2, c.z, 0, .012, 0, 90, .16); }
  else { let f = k.bakY - c.yon; f -= Math.round(f / 6.2832) * 6.2832; c.yon += f * .25; c.faz += k.tip === 'kus' ? .35 + hareket * 4 : .55; c.kon = 0; }
  yonetAra(1);
}
// Yönetirken kamera: perspektifli. Gözünden ya da arkasından, araya duvar girerse yaklaşır.
const KAMERA_YAN = [[.32, 0], [-.32, 0], [0, .26], [0, -.26], [.23, .19], [-.23, .19], [.23, -.19], [-.23, -.19]];      // kameranın çevresinde boş kalması gereken noktalar
function yonetKamera(w, h) {
  const k = kontrol, bakY = k.bakY + (k.tekne ? k.tekne.ga - k.tekne.a : 0);      // sandal dönerken bakış da onunla birlikte, kareler arasında yumuşakça döner
  const cy = Math.cos(bakY), sy = Math.sin(bakY), cp = Math.cos(k.bakE), sp = Math.sin(k.bakE);
  const f = [cy * cp, sp, sy * cp], r0 = [-sy, 0, cy], r1 = [-cy * sp, cp, -sy * sp], r2 = [-f[0], -f[1], -f[2]];
  let ex = k.gx, ey = k.gy + yonetGoz(k), ez = k.gz;
  if (k.birinci) { ex += cy * .07; ez += sy * .07; k.yakin = false; }
  else {
    let u = 0;
    const kapali = (x, y, z) => { const cx = Math.floor(x), cyy = Math.floor(y), cz = Math.floor(z); if (cx < 1 || cx > NX - 2 || cyy < 1 || cyy > NY - 2 || cz < 1 || cz > NZ - 2) return true; const i = cyy * SY + cz * SZ + cx; return !ic[i] || OPAK[g[i]] === 1 || (g[i] === KAPI && !(d[i] & KAPI_ACIK)); };      // kapalı kapının ardına geçmez
    // Kamera geri çekilirken yalnızca arkasına değil yanlarına da bakar: duvarın ya da yaprağın dibine düşüp ekranı kapatmasın (0.9)
    const bos = q => {
      const x = ex - f[0] * q, y = ey + .35 - f[1] * q, z = ez - f[2] * q;
      if (kapali(x - f[0] * .45, y - f[1] * .45, z - f[2] * .45)) return false;
      for (const [a, b] of KAMERA_YAN) if (kapali(x + r0[0] * a + r1[0] * b, y + r0[1] * a + r1[1] * b, z + r0[2] * a + r1[2] * b)) return false;
      return true;
    };
    while (u < k.uzak && bos(u + .2)) u += .2;
    ex -= f[0] * u; ey += .35 - f[1] * u; ez -= f[2] * u;
    k.yakin = u < (k.yakin ? 1.05 : .85);      // dar odada ya da duvar dibinde kamera kafanın içine düşer: karakter gizlenir, gözünden bakılır gibi olur
  }
  k.c.gizle = k.birinci || k.yakin;
  if (k.ilk) { k.kx = ex; k.ky = ey; k.kz = ez; k.ilk = false; }
  else { const s = 1 - Math.pow(k.birinci ? .4 : .78, Math.min(4, kareDt / 16.6)); k.kx += (ex - k.kx) * s; k.ky += (ey - k.ky) * s; k.kz += (ez - k.kz) * s; }      // kare hızından bağımsız yumuşatma
  // Göze yakın küpler seyrelir: seyrelme, kameranın karaktere uzaklığının ancak %45'ine (en çok 2.2 küp) uzanır; karakter hep görünür kalır
  const ku = Math.hypot(k.kx - k.gx, k.ky - k.gy - yonetGoz(k), k.kz - k.gz);
  kam.silik = k.birinci || k.yakin ? 0 : Math.min(2.2, ku * .45);
  kam.m.set([r0[0], r1[0], r2[0], r0[1], r1[1], r2[1], r0[2], r1[2], r2[2]]);
  kam.r0 = r0; kam.r1 = r1; kam.r2 = r2;
  kam.persp = true; kam.goz = [k.kx, k.ky, k.kz];
  const t = 1 / Math.tan(.56);              // dikey görüş açısı yaklaşık 64°
  kam.py = t; kam.px = t * h / w;
  kam.ppu = h * t / 14;                     // doku ayrıntısı ve su kırılması için yaklaşık ölçek
}
