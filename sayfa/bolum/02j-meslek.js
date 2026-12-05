/* ---------- 1.6: Postacı ve gece bekçisi ----------
   Postacı: köylüler birbirine mektup yazar. Mektup yazanın evinin posta kutusunda (kutu yoksa kapısında) bekler, kutunun kırmızı bayrağı kalkar.
   Postacı gündüz kutuları dolaşıp mektupları çantasına alır, alıcının evinin kutusuna bırakır (kutudan zarfın ucu görünür). Mektubu alan
   kutusuna gidip okur; başının üstünde kalp belirir.
   Gece bekçisi: gündüz evinde uyur; akşam fenerini yakıp köyün kapılarını, kuyusunu, lambalarını dolaşır, ara sıra düdüğünü çalar.
   Kırk küp içinde yangın görürse düdüğünü öttürüp köyü uyandırır; uzaktaki köylüler de kovalarını kapıp koşar.
   Meslekler (köylünün kimliği) ve mektuplar kaydedilir. */
let mektuplar = [], meslekSayac = 0, mektupSayac = 60 * 25, alarmBitis = 0, devriyeL = null, devriyeT = -1e9, kutuT = -1e9, bekciDuduk = 0;
const kutuOnbellek = new Map();
const EN_MEKTUP = BUYUK ? 8 : 5, M_BEKLER = 0, M_CANTADA = 1, M_KUTUDA = 2, M_OKUNUYOR = 3, MEKTUP_OMUR = 60 * 60 * 25;
const yetiskinKoylu = c => c.tur === Y_KOYLU && !c.ben && c.yas >= YAS_ERGEN;
const meslekli = m => { for (const c of yuruyenler) if (c.meslek === m && c.tur === Y_KOYLU) return c; return null; };
const evVar = id => yapilar.some(r => r.id === id);

// Meslek ataması: köyde üç yetişkin varsa bir gece bekçisi; en az iki ev de varsa bir postacı. Mesleği olan oyuncu, çocuk olamaz.
function meslekAta() {
  for (const c of yuruyenler) if (c.meslek && !yetiskinKoylu(c)) c.meslek = null;
  const yet = yuruyenler.filter(yetiskinKoylu), evler = yapilar.filter(r => YAPI_T[r.k].yatak).length;
  if (yet.length < 3) return;
  const bos = () => yet.filter(c => !c.meslek && !c.kontrollu);
  if (!meslekli('bekci')) { const l = bos(); if (l.length) l[(rnd() * l.length) | 0].meslek = 'bekci'; }
  if (!meslekli('posta') && evler >= 2) { const l = bos(), e = l.filter(c => c.ev); const k = e.length ? e : l; if (k.length) k[(rnd() * k.length) | 0].meslek = 'posta'; }
}
// Evin posta kutusu: kapısına yedi küpten yakın posta kutusu (yoksa null). Birkaç saniyede bir yeniden bakılır.
function evKutusu(evId) {
  if (ctik - kutuT > 300) { kutuOnbellek.clear(); kutuT = ctik; }
  if (kutuOnbellek.has(evId)) return kutuOnbellek.get(evId);
  const r = yapilar.find(y => y.id === evId), p = r && yapiNokta(r, 'kapi');
  let iyi = null, iyiU = 7 * 7;
  if (p) for (const o of nesneler) { if (ESYA_T[o.k].k !== 'postakutusu' || Math.abs(o.y - p[1]) > 3) continue; const u = (o.x - p[0]) ** 2 + (o.z - p[2]) ** 2; if (u < iyiU) { iyiU = u; iyi = o; } }
  kutuOnbellek.set(evId, iyi);
  return iyi;
}
// Bir eve mektup bırakırken, alırken durulacak yer: posta kutusunun önü (yoksa kapının önü). Küp, yoksa −1
function postaYeri(evId) {
  const o = evKutusu(evId);
  if (o) {
    const on = donYon(o.yon, 0, -1);
    for (const [dx, dz] of [[on[0], on[1]], [-on[0], -on[1]], [on[1], -on[0]], [-on[1], on[0]]]) { const i = yerBul(o.x + dx, o.z + dz, o.y, 2); if (i > 0 && Math.abs(((i / SY) | 0) - o.y) <= 1) return i; }
  }
  const r = yapilar.find(y => y.id === evId), p = r && yapiNokta(r, 'kapi');
  return p ? yerBul(p[0], p[2], p[1], 2) : -1;
}
const yakinMi = (c, i) => i >= 0 && Math.abs(i % NX - c.x) + Math.abs(((i / NX) | 0) % NZ - c.z) <= 1 && Math.abs(((i / SY) | 0) - c.y) <= 1;
// Bir köylü başka evde yaşayan birine mektup yazar: mektup kendi evinin kutusunda bekler
function mektupYaz() {
  if (!meslekli('posta') || mektuplar.length >= EN_MEKTUP) return null;
  const l = yuruyenler.filter(c => yetiskinKoylu(c) && c.ev && evVar(c.ev));
  if (l.length < 2) return null;
  const a = l[(rnd() * l.length) | 0], alici = l.filter(b => b !== a && b.ev !== a.ev);
  if (!alici.length) return null;
  const b = alici[(rnd() * alici.length) | 0], m = { kimden: a.kimlik, kime: b.kimlik, evden: a.ev, eve: b.ev, durum: M_BEKLER, t: ctik };
  mektuplar.push(m);
  return m;
}
// Postacı: gündüz çantasındakileri dağıtır, bekleyenleri toplar (en yakın duraktan başlayarak). İş yoksa false.
function postaciKarar(c) {
  if (gece > .45 || yagiyordu || c.itfaiye) return false;
  const duraklar = new Set();
  for (const m of mektuplar) { if (m.durum === M_CANTADA) duraklar.add(m.eve); else if (m.durum === M_BEKLER) duraklar.add(m.evden); }
  if (!duraklar.size || rnd() > .85) return false;
  let iyi = -1, iyiU = 1e9, iyiEv = 0;
  for (const ev of duraklar) { const i = postaYeri(ev); if (i < 0) continue; const u = (i % NX - c.x) ** 2 + (((i / NX) | 0) % NZ - c.z) ** 2; if (u < iyiU) { iyiU = u; iyi = i; iyiEv = ev; } }
  if (iyi < 0) return false;
  if (yakinMi(c, iyi)) { postaVardi(c, iyiEv); return true; }
  return yurGit(c, iyi, false, { tip: 'posta', ev: iyiEv }, 14000);
}
function postaVardi(c, ev) {
  let is = 0;
  for (const m of mektuplar) {
    if (m.durum === M_BEKLER && m.evden === ev) { m.durum = M_CANTADA; is++; }
    else if (m.durum === M_CANTADA && m.eve === ev) { m.durum = M_KUTUDA; m.t = ctik; is++; }
  }
  const o = evKutusu(ev);
  if (o) c.yon = Math.atan2(o.z + .5 - c.fz, o.x + .5 - c.fx);
  c.durum = D_DUR; c.sure = 60; c.postaEl = 50;
  if (is) sesCal('mektup', .35);
}
// Mektubu gelen köylü gündüz kutusuna gidip okur
function mektupOkuKarar(c) {
  if ((gece > .5 && c.meslek !== 'bekci') || c.yas < YAS_ERGEN || c.mektupOku > 0) return false;      // bekçi mektubunu akşam, fenerinin ışığında okur
  const m = mektuplar.find(q => q.durum === M_KUTUDA && q.kime === c.kimlik);
  if (!m || rnd() > .5) return false;
  const i = postaYeri(m.eve);
  if (i < 0 || yakinMi(c, i)) { mektupVardi(c, m); return true; }
  return yurGit(c, i, false, { tip: 'mektup', m }, 14000);
}
function mektupVardi(c, m) {
  if (!mektuplar.includes(m) || m.durum !== M_KUTUDA) return;
  m.durum = M_OKUNUYOR; c.okunan = m; c.mektupOku = 240;
  const o = evKutusu(m.eve);
  if (o) c.yon = Math.atan2(o.z + .5 - c.fz, o.x + .5 - c.fx);
  c.durum = D_DUR; c.sure = 240; c.yol = null; c.hed = null;
  sesCal('mektup', .3);
}
// Gece bekçisi. Gündüz (sabahtan akşama) evinde uyur; akşam devriyeye çıkar. Devriyede değilse false (sıradan köylü gibi).
function bekciKarar(c) {
  if (c.itfaiye) return false;
  const gunduz = gece < .4 && gun > SAFAK + .04 && gun < .74;
  if (gunduz) { c.devriye = false; yatagaGit(c); return true; }
  if (!c.devriye && gece < .45) return false;
  if (!c.devriye && mektupOkuKarar(c)) return true;      // devriyeden önce mektubu varsa okur
  c.devriye = true;
  const l = devriyeNoktalari();
  if (!l.length) { c.durum = D_DUR; c.sure = 200; return true; }
  for (let n = 0; n < 3; n++) {
    c.devriyeN = ((c.devriyeN | 0) + 1) % l.length;
    const i = l[c.devriyeN];
    if (yakinMi(c, i)) continue;
    if (yurGit(c, i, false, { tip: 'devriye' }, 14000)) { c.devriyeHata = 0; return true; }
  }
  // Hiçbir noktaya yol yoksa (iki küplük bir basamağın altında kaldıysa) tırmanarak dener
  if (++c.devriyeHata > 1) { c.devriyeHata = 0; devriyeL = null; if (tirmanarakGit(c, l[c.devriyeN], { tip: 'devriye' })) return true; }
  c.durum = D_DUR; c.sure = 120;
  return true;
}
// Yol bulamayan köylü iki küplük basamakları tırmanarak dener (kumsalda, yamaçta sıkıştıysa)
function tirmanarakGit(c, hedefI, hed) {
  yolTirman = true;
  try { return yurGit(c, hedefI, false, hed, 14000); } finally { yolTirman = false; }
}
// Yatağına (yoksa evinin içine, o da yoksa olduğu yere) gidip uyur
function yatagaGit(c) {
  if (!c.ev && c.yas >= YAS_ERGEN) evAta(c);
  if (c.ev) {
    const yt = c.yas >= YAS_ERGEN ? esyaAra(c, 'yat', 60, c.ev) : null;
    if (yt && yurGit(c, yt.o.y * SY + Math.floor(yt.p[2]) * SZ + Math.floor(yt.p[0]), true, { tip: 'yat', o: yt.o, p: yt.p }, 14000)) return;
    const r = yapilar.find(y => y.id === c.ev), ic_ = r && yapiNokta(r, 'ic');
    if (ic_ && (yurGit(c, ic_[1] * SY + ic_[2] * SZ + ic_[0], false, { tip: 'uyu' }, 14000) || tirmanarakGit(c, ic_[1] * SY + ic_[2] * SZ + ic_[0], { tip: 'uyu' }))) return;
  }
  c.durum = D_UYU; c.sure = 1200;
}
// Devriye noktaları: yapıların kapıları, kuyu, sokak lambaları, kamp ateşi; köyün ortasının çevresinde sırayla (bir tur)
function devriyeNoktalari() {
  if (devriyeL && ctik - devriyeT < 60 * 60) return devriyeL;
  devriyeT = ctik;
  const l = [];
  const ekle = (x, y, z) => { for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = yerBul(x + dx, z + dz, y, 2); if (i > 0 && !l.includes(i)) { l.push(i); return; } } };
  for (const r of yapilar) { const p = yapiNokta(r, 'kapi') || yapiNokta(r, 'su') || yapiNokta(r, 'musteri'); if (p) ekle(p[0], p[1], p[2]); }
  for (const o of nesneler) { const k = ESYA_T[o.k].k; if (k === 'sokaklambasi' || k === 'kampatesi' || k === 'kuyu') ekle(o.x + 1, o.y, o.z); }
  if (l.length) {
    let mx = 0, mz = 0;
    for (const i of l) { mx += i % NX; mz += ((i / NX) | 0) % NZ; }
    mx /= l.length; mz /= l.length;
    l.sort((a, b) => Math.atan2(((a / NX) | 0) % NZ - mz, a % NX - mx) - Math.atan2(((b / NX) | 0) % NZ - mz, b % NX - mx));
  }
  devriyeL = l;
  return l;
}
function devriyeVardi(c) {
  c.durum = D_DUR; c.sure = 90 + (rnd() * 150 | 0);
  if (rnd() < .3) { c.duduk = 50; sesCal('duduk', .22); }
}
// Bekçi yangını gördü: düdüğünü öttürür; ateşin ya da bekçinin kırk küp yakınındaki yetişkinler uyanıp yangına koşar
function alarmVer(b, f) {
  alarmBitis = ctik + 60 * 90;
  const fx = f % NX, fz = ((f / NX) | 0) % NZ;
  for (const c of yuruyenler) {
    if (c.tur !== Y_KOYLU || c.yas < YAS_ERGEN || c.ben || c.kontrollu) continue;
    if ((c.x - fx) ** 2 + (c.z - fz) ** 2 > 44 * 44 && (c.x - b.x) ** 2 + (c.z - b.z) ** 2 > 44 * 44) continue;
    c.alarm = alarmBitis;
    if (c.durum === D_UYU) { c.sure = 0; c.bekle = 0; }
  }
  b.duduk = 200; b.yon = Math.atan2(fz - b.z, fx - b.x);
  sesCal('duduk', .7);
  bildir('Bekçi yangını gördü, düdüğünü öttürüp köyü uyandırıyor. Köylüler kovalarıyla koşuyor.', 'Yangın var!');
  olay(K_BEKCI);
}
function mesleklerAdim() {
  if (++meslekSayac >= 600) { meslekSayac = 0; meslekAta(); }
  // Mektuplar: gündüz arada bir yazılır; sahibi, evi kalmayan ya da çok bekleyen mektup kalkar
  if (--mektupSayac <= 0) {
    mektupSayac = 60 * (25 + rnd() * 35);
    if (gece < .35 && rnd() < .6) mektupYaz();
    for (let n = mektuplar.length - 1; n >= 0; n--) {
      const m = mektuplar[n];
      if (!koyluBul(m.kime) || !evVar(m.eve) || (m.durum === M_BEKLER && (!koyluBul(m.kimden) || !evVar(m.evden))) || ctik - m.t > MEKTUP_OMUR) {
        if (m.durum === M_OKUNUYOR) continue;
        mektuplar.splice(n, 1);
      }
    }
  }
  for (const c of yuruyenler) {
    if (c.tur !== Y_KOYLU) continue;
    if (c.postaEl > 0) c.postaEl--;
    if (c.duduk > 0) c.duduk--;
    if (c.mektupOku > 0 && --c.mektupOku === 0) {
      // Okudu: kalp; mektup biter
      const m = c.okunan, n = mektuplar.indexOf(m);
      if (n >= 0) mektuplar.splice(n, 1);
      c.okunan = null; c.kalp = Math.max(c.kalp, 160); c.selam = 40;
      sesCal('ding', .18); olay(K_MEKTUP);
    }
  }
  // Bekçi devriyedeyken yangına bakar; ara sıra düdük çalar
  const b = meslekli('bekci');
  if (b && b.devriye) {
    if (gece < .3 && !b.itfaiye && b.durum !== D_UYU && gun > SAFAK + .04) b.devriye = false;      // sabah oldu: eve
    if (nYangin && (ctik & 31) === 7 && ctik > alarmBitis && b.durum !== D_UYU) { const f = yakinAtes(b.x, b.y, b.z, 40); if (f >= 0) alarmVer(b, f); }
    if (--bekciDuduk <= 0) { bekciDuduk = 60 * (40 + rnd() * 40); if (b.durum !== D_UYU && gece > .5) { b.duduk = 50; sesCal('duduk', .18); } }
  }
}
// Kayıt: meslek sahiplerinin kimlikleri, mektuplar
const meslekKayit = () => [(meslekli('posta') || { kimlik: 0 }).kimlik, (meslekli('bekci') || { kimlik: 0 }).kimlik];
const mektupKayit = () => mektuplar.map(m => [m.kimden, m.kime, m.evden, m.eve, m.durum === M_OKUNUYOR ? M_KUTUDA : m.durum]);
function meslekYukle(ms, mk) {
  for (const c of yuruyenler) c.meslek = null;
  if (Array.isArray(ms)) {
    const p = koyluBul(ms[0] | 0), b = koyluBul(ms[1] | 0);
    if (p && yetiskinKoylu(p)) p.meslek = 'posta';
    if (b && b !== p && yetiskinKoylu(b)) b.meslek = 'bekci';
  }
  mektuplar = (Array.isArray(mk) ? mk : []).filter(a => Array.isArray(a) && a.length >= 5 && a.every(Number.isFinite)).slice(0, EN_MEKTUP)
    .map(a => ({ kimden: a[0] | 0, kime: a[1] | 0, evden: a[2] | 0, eve: a[3] | 0, durum: sinirla(a[4] | 0, 0, 2), t: ctik }))
    .filter(m => koyluBul(m.kime) && evVar(m.eve));
  devriyeL = null; kutuOnbellek.clear(); alarmBitis = 0;
}
// Yeni köyde her evin kapısının yanına bir posta kutusu (yolu, kapının önünü kapatmadan)
function postaKutulari() {
  for (const q of yapilar) {
    if (!YAPI_T[q.k].yatak || evKutusu(q.id)) continue;
    const kapi = yapiNokta(q, 'kapi');
    if (!kapi) continue;
    const on = donYon(q.yon, 0, -1), yan = donYon(q.yon, 1, 0);
    for (const [ileri, s] of [[1, 2], [1, -2], [2, 2], [2, -2], [1, 3], [1, -3]]) {
      const x = kapi[0] + on[0] * ileri + yan[0] * s, z = kapi[2] + on[1] * ileri + yan[1] * s, ty = zeminKati(x, z), i = ty * SY + z * SZ + x;
      if (!ty || Math.abs(ty + 1 - kapi[1]) > 1 || (g[i] !== TOPRAK && g[i] !== KUM && g[i] !== TAS) || d[i] === 3) continue;      // d 3: patika
      if (nesneKoy(ESYA_NO.postakutusu, x, ty + 1, z, q.yon)) { kutuOnbellek.delete(q.id); break; }      // ağzı sokağa bakar
    }
  }
}
