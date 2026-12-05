/* ---------- Kayıt: her dünya ayrı saklanır; uygulamada diske, tarayıcıda yerel depolamaya ---------- */
const ON = 'fanus3b.dunya.', AYAR_ANAHTAR = 'fanus3b.ayar';
const adSira = (a, b) => a.localeCompare(b, 'tr', { numeric: true });
const depo = uygulama ? {
  liste: () => { try { return api.dunyaListe() || []; } catch (_) { return []; } },
  oku: ad => api.dunyaOku(ad),
  yaz: (ad, v) => api.dunyaYaz(ad, v),
  yazEs: (ad, v) => api.dunyaYazEs(ad, v),
  sil: ad => api.dunyaSil(ad),
} : {
  liste: () => {
    const o = [];
    try { for (let k = 0; k < localStorage.length; k++) { const a = localStorage.key(k); if (a && a.startsWith(ON)) o.push(a.slice(ON.length)); } } catch (_) {}
    return o;
  },
  oku: ad => { try { return localStorage.getItem(ON + ad); } catch (_) { return null; } },
  yaz: (ad, v) => { try { localStorage.setItem(ON + ad, v); } catch (_) {} },
  yazEs: (ad, v) => { try { localStorage.setItem(ON + ad, v); } catch (_) {} },
  sil: ad => { try { localStorage.removeItem(ON + ad); } catch (_) {} },
};

function b64(u8, n) {
  let s = '';
  for (let i = 0; i < n; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, Math.min(n, i + 8192)));
  return btoa(s);
}
// Art arda gelen aynı değerler (değer, adet) çiftleriyle saklanır.
const sikTmp = new Uint8Array(2 * N);
function sikistir(al) {
  let o = 0;
  for (let i = 0; i < N;) {
    const t = al(i);
    let n = 1;
    while (n < 255 && i + n < N && al(i + n) === t) n++;
    sikTmp[o++] = t; sikTmp[o++] = n; i += n;
  }
  return b64(sikTmp, o);
}
function rleAc(metin, boyut) {
  const ham = atob(metin), out = new Uint8Array(boyut);
  let i = 0;
  for (let k = 0; k + 1 < ham.length; k += 2) {
    const t = ham.charCodeAt(k), n = ham.charCodeAt(k + 1);
    if (!n || i + n > boyut) return null;
    out.fill(t, i, i + n); i += n;
  }
  return i === boyut ? out : null;
}
// Kalıcı ek veri: çim, bitki, ağaç türü, ateşin ömrü. Suyun akış yönü gibi geçici şeyler saklanmaz.
// 1.2: eşyanın kayıttaki yedinci alanı: fırında pişen [tarif, kalan kare], masadaki pastanın dilimi, kovandaki bal (yüzde); yoksa null
const nesneEk = o => o.pisen ? [o.pisen.t, o.pisen.kalan | 0] : ESYA_T[o.k].k === 'pasta' ? o.dilim | 0 : ESYA_T[o.k].k === 'kovan' ? Math.round((o.bal || 0) * 100) : null;
function nesneEkYukle(o, e) {
  const T = ESYA_T[o.k];
  if (T.firin && Array.isArray(e) && e[0] >= 0 && e[0] < TARIF.length) o.pisen = { t: e[0] | 0, kalan: sinirla(e[1] | 0, 1, TARIF[e[0] | 0].sure), oyuncu: false };
  else if (T.k === 'pasta' && sayiMi(e)) o.dilim = sinirla(e | 0, 0, 4);
  else if (T.k === 'kovan' && sayiMi(e)) o.bal = sinirla(e | 0, 0, 100) / 100;
}
const dSakla = i => { const t = g[i]; return t === TOPRAK || t === BITKI || t === FILIZ || t === CICEK || t === ODUN || t === YAPRAK || t === KOR || t === ATES || t === BUHAR || t === EKIN || t === KAR || (t >= TAHTA && t <= PENCERE) || t === MERDIVEN || t === KAPI || t === YARIM || t === BUZ ? d[i] : t === SU ? d[i] & 4 : 0; };      // suda yalnızca "ince" biti, karda kalınlık
// Yürüyenin kaydı: tür, yer, renk, ev; 0.5'ten beri kimlik, cins ve görünüş, yaş, eş, anne, baba, bebeğe kalan süre
const yurKayit = (c, x, y, z) => [c.tur, x, y, z, c.renk, c.ev, c.kimlik, c.cins | (c.gor << 1), c.yas, c.es, c.anne, c.baba, Math.max(0, c.dogum | 0),
  c.tur === Y_KOYUN ? Math.round((c.yun === undefined ? 1 : c.yun) * 100) : c.tur === Y_INEK ? Math.round((c.sut === undefined ? 1 : c.sut) * 100) : c.atki | 0];      // 1.0: koyunun yünü, köylünün atkısı; 1.1: ineğin sütü
function durum() {
  let bulutNem = 0;
  for (const c of bulutlar) if (!c.sus) bulutNem += c.nem;
  // El aracının o an tuttuğu eşya ya da canlı, alındığı yerdeymiş gibi yazılır (kayıt arada alınırsa kaybolmasın).
  // Sürülmekte olan sandal ve içindeki köylü de bindikleri yerdeymiş gibi yazılır.
  const tekne = kontrol && kontrol.tekne ? kontrol.tekne : null, balon = kontrol && kontrol.balon ? kontrol.balon : null;      // 1.6: uçan balon bindiği yerde yazılır
  const ns = nesneler.map(o => { const a = [ESYA_T[o.k].k, o.x, o.y, o.z, o.yon, o.sahip], e = nesneEk(o); if (e !== null) a.push(e); return a; }), yr = yuruyenler.map(c => tekne && c === kontrol.c ? yurKayit(c, tekne.binis[0], tekne.binis[1], tekne.binis[2]) : balon && c === kontrol.c ? yurKayit(c, balon.binis[0], balon.binis[1], balon.binis[2]) : c.yuz ? yurKayit(c, c.yuz.x0, c.yuz.y0, c.yuz.z0) : yurKayit(c, c.x, c.y, c.z));      // 1.5: yüzen, girdiği kıyıda yazılır
  if (tekne) ns.push([ESYA_T[tekne.k].k, tekne.eski[0], tekne.eski[1], tekne.eski[2], tekne.eski[3], tekne.sahip]);
  if (balon) ns.push([ESYA_T[balon.k].k, balon.eski[0], balon.eski[1], balon.eski[2], balon.eski[3], balon.sahip]);
  if (eldeki && eldeki.tip === 'esya') ns.push([ESYA_T[eldeki.k].k, ...eldeki.eski]);
  if (kontrol && kontrol.tasi) { const t = kontrol.tasi, a = [ESYA_T[t.k].k, ...t.eski]; if (t.ek !== null) a.push(t.ek); ns.push(a); }      // 1.3: Oyna'da elde taşınan eşya aldığı yerdeymiş gibi
  if (eldeki && eldeki.tip === 'canli') yr.push(yurKayit(eldeki.c, eldeki.eski[0], eldeki.eski[1], eldeki.eski[2]));
  return {
    v: 6, nx: NX, ny: NY, nz: NZ, g: sikistir(i => g[i]), d: sikistir(dSakla), a: arac, f: boy, kd: kendiDon ? 1 : 0, za: zamanAkar ? 1 : 0, ez: erzak,
    gn: +gun.toFixed(4), nm: Math.round(nem + bulutNem), sz: Math.round(sizan),
    ac: +aci.toFixed(3), eg: +egim.toFixed(3), yk: +yakin.toFixed(3), px: +kayX.toFixed(3), py: +kayY.toFixed(3),
    b: baliklar.map(b => [+b.x.toFixed(2), +b.y.toFixed(2), +b.z.toFixed(2), b.r, b.tok, +b.boy.toFixed(2)]),
    y: yengecler.map(c => [c.x, c.y, c.z, c.yon]),
    k: kelebekler.map(k => [+k.x.toFixed(2), +k.y.toFixed(2), +k.z.toFixed(2), k.r]),
    ag: agaclar.map(a => [a.x, a.y, a.z, a.tur, a.tohum, a.asama, a.yas]),
    ns, yr, yp: yapilar.map(r => [YAPI_T[r.k].k, r.x, r.y, r.z, r.yon, r.id, r.v]),
    ks: kuslar.map(k => [+k.x.toFixed(1), +k.y.toFixed(1), +k.z.toFixed(1), k.r]),
    z: Date.now(), r: sonResim,
    ben: (yuruyenler.find(c => c.ben) || (eldeki && eldeki.tip === 'canli' && eldeki.c.ben ? eldeki.c : { kimlik: 0 })).kimlik,
    ym: yumurtaAmbar, ek: ekmekAmbar, sl: sutlacAmbar, ps: pastaAmbar, bl: balAmbar, ak: akce, pz: [...pazarAlinan],      // 1.2: ambar, akçe, pazardan alınanlar
    mv: +mevsimGun.toFixed(4), ma: mevsimAkar ? 1 : 0, yn: yunAmbar, st: sutAmbar, yu: yumurtalar.map(y => [y.i, Math.round(y.ox * 100), Math.round(y.oz * 100), y.yas | 0]),      // 1.0: mevsim, yün, yumurtalar
    kp: (c => c ? [c.pes ? 1 : 0, ...(c.yuva || [c.x, c.y, c.z])] : null)(yuruyenler.find(c => c.tur === Y_KOPEK)),      // 1.3: köpek peşinde mi, yuvası
    bev: benEv ? benEv.map(v => +v.toFixed(2)) : null,      // oyuncunun evi (0.9)      // oyuncunun karakteri (0.8); eski sürümler bu alanı görmez, onu sıradan bir köylü sayar
    s14: 1, du: dusenler.map(e => e.i), ml: [...moloz.keys()],      // 1.4: bu sürümle yazıldı (ağıllara bir daha kapı konmaz); düşmekte olan küpler; enkaz
    s15: 1, od: ordekKayit(), km: komurAmbar, dm: demirAmbar, au: altinAmbar, kr: kristalAmbar,      // 1.5: bu sürümle yazıldı (mağara bir daha açılmaz); ördekler; cevher
    s16: 1, yv: yuvaKayit(), gm: gomuKayit(), ms: meslekKayit(), mk: mektupKayit(),      // 1.6: kaplumbağa yuvaları, sincabın gömdüğü palamutlar, postacı ve bekçi, mektuplar
  };
}
// Elde bir yapı tutulurken (küpleri o an dünyada değil) kayıt atlanır; yapı bırakılınca ya da geri konunca yazılır.
// 1.6: Kaydın boyu (64 ya da 96); eski biçimler (0.x) ve bozuk kayıt: null (hangi boyda açılırsa açılsın uyar)
const kayitBoyu = v => v && typeof v.g === 'string' && v.v >= 3 && (v.nx === 64 || v.nx === 96) ? v.nx : null;
const boyUyar = v => { const b = kayitBoyu(v); return b === null || b === NX; };
// 1.6: Başka boyda bir dünyaya geçerken sayfa o boyla yeniden açılır (bütün diziler boya göre kurulur). Ne açılacağı adresin #'inde taşınır:
// #b96&ac=<ad> (açılacak dünya) ya da #b96&yeni=<ad>&bos=0&tohum=… (Yeni ada, Boş fanus); açılışta okunup adresten silinir. Yerel depoya
// güvenilmez: sayfa yenilenince bazen boş ya da eski döner. Bu yüzden açılacak dünyanın kaydı pencere adındaki yedeğe de yazılır.
// Geçiş başlayınca kayıt yazılmaz: açık dünyanın verisi, açılacak dünyanın adıyla yazılmasın (sayfa kapanırken de).
let boyGeciyor = false;
function boyaGec(nx, yedegiKoru, istek) {
  if (boyGeciyor) return;
  boyGeciyor = true;
  try { localStorage.setItem(BOY_ANAHTAR, String(nx)); } catch (_) {}
  if (!yedegiKoru) {
    let j = null;
    if (istek && istek.ac && !uygulama && !cerceve) try { j = depo.oku(istek.ac); if (!kayitBoyu(JSON.parse(j))) j = null; } catch (_) { j = null; }
    try { window.name = j ? YEDEK_ON + JSON.stringify(istek.ac) + '\n' + j : ''; } catch (_) {}
  }
  let h = (TEST ? '#test-b' : '#b') + nx;
  if (istek) try { h += '&' + new URLSearchParams(istek).toString(); } catch (_) {}
  try { if (location.hash !== h) location.hash = h; } catch (_) {}
  if (TEST) window.__boyaGecti = nx;
  setTimeout(() => { if (uygulama && api.yeniden) api.yeniden(); else location.reload(); }, 30);
}
// Açılışta adresteki geçiş isteği: { ac, sessiz } ya da { yeni, bos, tohum }; yoksa null. Okununca adresten silinir (sayfa yenilenince yinelenmesin).
function boyIstegi() {
  const h = location.hash || '', k = h.indexOf('&');
  if (k < 0) return null;
  try { history.replaceState(history.state, '', h.slice(0, k)); } catch (_) { try { location.hash = h.slice(0, k); } catch (_) {} }
  let p;
  try { p = new URLSearchParams(h.slice(k + 1)); } catch (_) { return null; }
  const ad = a => temizAd(a) || null;
  if (p.has('yeni')) { const a = ad(p.get('yeni')); return a ? { yeni: a, bos: p.get('bos') === '1', tohum: (+p.get('tohum') || 0) | 0 } : null; }
  if (p.has('ac')) { const a = ad(p.get('ac')); return a ? { ac: a, sessiz: p.get('sessiz') === '1' } : null; }
  return null;
}
function kaydet() { if (boyGeciyor || (eldeki && eldeki.tip === 'yapi')) return; try { const j = JSON.stringify(durum()); yedekYaz(j); depo.yaz(dunyaAdi, j); } catch (_) {} }
function kaydetEs() { if (boyGeciyor) return false; if (eldeki) elGeriKoy(); try { const j = JSON.stringify(durum()); yedekYaz(j); return depo.yazEs(dunyaAdi, j); } catch (_) { return false; } }

const sayiMi = Number.isFinite;
const icteMi = (x, y, z) => sayiMi(x) && sayiMi(y) && sayiMi(z) && x >= 1 && x < NX - 1 && y >= 1 && y < NY - 1 && z >= 1 && z < NZ - 1;
function gorusYukle(v) {
  if (sayiMi(v.f)) boy = sinirla(v.f | 0, 1, 6);
  if (sayiMi(v.ac)) aci = v.ac;
  egim = sayiMi(v.eg) ? sinirla(v.eg, .2, 1.25) : .5;
  yakin = sayiMi(v.yk) ? sinirla(v.yk, .6, YAKIN_EN) : 1;
  kayX = sayiMi(v.px) ? v.px : 0;
  kayY = sayiMi(v.py) ? v.py : 0;
  kaySinirla();
  kendiDon = !!v.kd; hedefAci = null;
}
function yukle(v) {
  try {
    if (!v || typeof v.g !== 'string') return false;
    if (v.v === 1 || v.v === 2) return eskiYukle(v);
    if ((v.v !== 3 && v.v !== 4 && v.v !== 5 && v.v !== 6) || v.nx !== NX || v.ny !== NY || v.nz !== NZ) return false;
    const ng = rleAc(v.g, N), nd = typeof v.d === "string" ? rleAc(v.d, N) : null;
    if (!ng) return false;
    bosalt();
    for (let j = 0; j < N; j++) {
      const t = ng[j];
      g[j] = !ic[j] ? DUVAR : (t === DUVAR || t === ESYA || t > (v.v === 3 ? KOR : v.v < 6 ? KAR : SON_TUR)) ? HAVA : t;      // eşyaların kapladığı küpler aşağıda listeden yeniden yazılır
      d[j] = nd ? nd[j] : 0;
      if (g[j] === SU) d[j] = ((j * 7) & 3) | (d[j] & 4); else if (g[j] === KAR) d[j] &= 3;
    }
    if (!nd) cimlendir();
    const dizi = a => Array.isArray(a) ? a.filter(Array.isArray) : [];
    baliklar = dizi(v.b).filter(b => icteMi(b[0], b[1], b[2])).slice(0, EN_BALIK).map(b => { const o = balikYap(b[0] | 0, b[1] | 0, b[2] | 0, b[3] | 0, sayiMi(b[5]) ? sinirla(b[5], .3, 1) : 1); o.tok = b[4] | 0; return o; });
    yengecler = dizi(v.y).filter(c => icteMi(c[0], c[1], c[2])).slice(0, EN_YENGEC).map(c => { const o = yengecYap(c[0] | 0, c[1] | 0, c[2] | 0); o.yon = c[3] & 3; return o; });
    kelebekler = dizi(v.k).filter(k => icteMi(k[0], k[1], k[2])).slice(0, EN_KELEBEK).map(k => kelebekYap(+k[0], +k[1], +k[2], k[3] | 0));
    agaclar = dizi(v.ag).filter(a => icteMi(a[0], a[1], a[2]) && a[3] >= 0 && a[3] <= 3 && (t => t === ODUN || t === KOR)(g[(a[1] | 0) * SY + (a[2] | 0) * SZ + (a[0] | 0)])).slice(0, EN_AGAC).map(a => {
      const o = agacYap(a[0] | 0, a[1] | 0, a[2] | 0, a[3] | 0, a[4] | 0, sinirla(a[5] | 0, 0, AGAC_ASAMA));
      o.yas = sayiMi(a[6]) ? Math.max(0, a[6] | 0) : 0;
      return o;
    });
    // Yapılar, eşyalar, köylüler, hayvanlar, kuşlar (0.3 ve sonrası)
    yapilar = dizi(v.yp).filter(a => typeof a[0] === 'string' && a[0] in YAPI_NO && icteMi(a[1], a[2], a[3])).slice(0, EN_YAPI).map(a => ({ k: YAPI_NO[a[0]], x: a[1] | 0, y: a[2] | 0, z: a[3] | 0, yon: a[4] & 3, id: Math.max(1, a[5] | 0), v: sayiMi(a[6]) ? a[6] & 4095 : undefined }));
    yapiNo = yapilar.reduce((m, r) => Math.max(m, r.id), 0) + 1;
    for (const a of dizi(v.ns).slice(0, EN_NESNE)) {
      if (typeof a[0] !== 'string' || !(a[0] in ESYA_NO) || !icteMi(a[1], a[2], a[3])) continue;
      const o = { k: ESYA_NO[a[0]], x: a[1] | 0, y: a[2] | 0, z: a[3] | 0, yon: a[4] & 3, sahip: yapilar.some(r => r.id === (a[5] | 0)) ? a[5] | 0 : 0 };
      if (a.length > 6) nesneEkYukle(o, a[6]);      // 1.2: fırında pişen, masadaki pastanın dilimi, kovandaki bal
      if (ESYA_T[o.k].k === 'pasta' && !(o.dilim > 0)) continue;
      nesneler.push(o); nesneYaz(o, ESYA);
    }
    yuruyenler = dizi(v.yr).filter(a => a[0] >= 0 && a[0] <= 7 && icteMi(a[1], a[2], a[3])).slice(0, EN_KOYLU + EN_KOYUN + EN_TAVUK + EN_INEK + EN_AT + EN_TAVSAN + 3).map(a => {      // 3: köpek (1.0); 4–6: inek, at, kedi (1.1); 7: tavşan (1.5)
      const c = yuruyenYap(a[0] | 0, a[1] | 0, a[2] | 0, a[3] | 0, ((a[4] | 0) % 48 + 48) % 48);
      c.ev = a[5] | 0;
      if (v.v >= 6 && a.length >= 13) {
        // 0.5 kaydı: kimlik, cins, yaş ve aile bağları olduğu gibi gelir (eski kayıtlarda bunlar köylünün görünüşünden çıkarılır)
        c.kimlik = Math.max(1, a[6] | 0); c.cins = a[7] & 1; c.gor = (a[7] >> 1) & 1; c.yas = Math.max(0, a[8] | 0);
        c.es = Math.max(0, a[9] | 0); c.anne = Math.max(0, a[10] | 0); c.baba = Math.max(0, a[11] | 0); c.dogum = Math.max(0, a[12] | 0);
      }
      if (a.length >= 14 && sayiMi(a[13])) {
        // 1.0: koyunun yünü (yüzde), köylünün atkısı (renk, 0: yok)
        if (c.tur === Y_KOYUN) c.yun = sinirla(a[13] | 0, 0, 100) / 100; else if (c.tur === Y_INEK) c.sut = sinirla(a[13] | 0, 0, 100) / 100; else if (c.tur === Y_KOYLU) c.atki = sinirla(a[13] | 0, 0, ATKI_R.length);
      }
      return c;
    });
    {
      // Kimlikler tek olsun; olmayan birine verilmiş eş bağı silinsin
      const gorulen = new Set();
      for (const c of yuruyenler) { if (gorulen.has(c.kimlik)) c.kimlik = 0; else gorulen.add(c.kimlik); }
      yuruyenNo = yuruyenler.reduce((m, c) => Math.max(m, c.kimlik), 0) + 1;
      for (const c of yuruyenler) if (!c.kimlik) c.kimlik = yuruyenNo++;
      for (const c of yuruyenler) if (c.es && !yuruyenler.some(o => o.kimlik === c.es && o.es === c.kimlik)) c.es = 0;
      // Oyuncunun karakteri (0.8): köylülerden ayrı tutulur, yetişkin kalır, eşi ve evi olmaz
      const ben = v.v >= 6 && sayiMi(v.ben) && v.ben > 0 ? yuruyenler.find(c => c.kimlik === (v.ben | 0) && c.tur === Y_KOYLU) : null;
      benEv = Array.isArray(v.bev) && v.bev.length === 3 && v.bev.every(sayiMi) ? [sinirla(v.bev[0], 1, NX - 1), sinirla(v.bev[1], 1, NY - 2), sinirla(v.bev[2], 1, NZ - 1)] : null;
      { const c = yuruyenler.find(q => q.tur === Y_KOPEK); if (c && Array.isArray(v.kp) && v.kp.length === 4 && v.kp.every(sayiMi)) { c.pes = v.kp[0] === 1; c.yuva = [sinirla(v.kp[1] | 0, 1, NX - 2), sinirla(v.kp[2] | 0, 1, NY - 2), sinirla(v.kp[3] | 0, 1, NZ - 2)]; } }      // 1.3 (eski kayıtta köpek serbest, yuvası durduğu yer)
      if (ben) {
        ben.ben = true; ben.ev = 0; ben.cins = 0; ben.gor = 0; ben.yas = YAS_ERGEN + 3600; ben.anne = ben.baba = 0;
        if (ben.es) { const es = yuruyenler.find(o => o.kimlik === ben.es); if (es) es.es = 0; ben.es = 0; }
      }
    }
    erzak = v.v >= 6 && sayiMi(v.ez) ? sinirla(v.ez | 0, 0, EN_ERZAK) : 0;
    // 1.0: yün, yumurtalar, mevsim
    yunAmbar = sayiMi(v.yn) ? sinirla(v.yn | 0, 0, EN_YUN) : 0; sutAmbar = sayiMi(v.st) ? sinirla(v.st | 0, 0, EN_SUT) : 0;
    // 1.2: ambar, akçe, pazardan alınanlar; masada pasta varsa şölen sürer
    const sayi = (x, en) => sayiMi(x) ? sinirla(x | 0, 0, en) : 0;
    yumurtaAmbar = sayi(v.ym, EN_URUN); ekmekAmbar = sayi(v.ek, EN_URUN); sutlacAmbar = sayi(v.sl, EN_URUN); pastaAmbar = sayi(v.ps, EN_URUN); balAmbar = sayi(v.bl, EN_URUN); akce = sayi(v.ak, EN_AKCE);
    komurAmbar = sayi(v.km, EN_URUN); demirAmbar = sayi(v.dm, EN_URUN); altinAmbar = sayi(v.au, EN_URUN); kristalAmbar = sayi(v.kr, EN_URUN);      // 1.5
    ordekYukle(dizi(v.od));
    yuvaYukle(dizi(v.yv)); gomuYukle(dizi(v.gm)); meslekYukle(v.ms, v.mk);      // 1.6
    pazarAlinan = new Set((Array.isArray(v.pz) ? v.pz : []).filter(k => typeof k === 'string' && Object.hasOwn(ESYA_NO, k) && ESYA_T[ESYA_NO[k]].pazar));
    const pasta = nesneler.find(o => ESYA_T[o.k].k === 'pasta');
    solen = pasta ? { o: pasta, t: 0, son: 0 } : null; gramofonCalan = null; tokluk = ekmekYarim = 0;
    for (const o of nesneler.filter(o => ESYA_T[o.k].k === 'pasta' && o !== pasta)) nesneKaldir(o);      // şölen bir tane olur
    yumurtalar = dizi(v.yu).filter(a => sayiMi(a[0]) && a[0] >= 0 && a[0] < N && ic[a[0] | 0] && g[a[0] | 0] === HAVA).slice(0, EN_YUMURTA)
      .map(a => ({ i: a[0] | 0, ox: sinirla(+a[1] || 0, -25, 25) / 100, oz: sinirla(+a[2] || 0, -25, 25) / 100, yas: Math.max(0, a[3] | 0) }));
    kuslar = dizi(v.ks).filter(a => icteMi(a[0], a[1], a[2])).slice(0, EN_KUS).map(a => kusYap(+a[0], +a[1], +a[2], a[3] | 0));
    arac = v.v >= 4 && sayiMi(v.a) ? sinirla((v.a | 0) + (v.v < 6 && (v.a | 0) >= A.ekin ? 1 : 0), 0, ARAC.length - 1) : 0;      // 0.5'te araya Ekin aracı girdi
    if (v.v === 4) {
      // 0.3 dünyası: yapılar bugünkü tasarımlarıyla yeniden kurulur (süsleri, çatı yönleri, renkleri yerine gelir)
      for (const r of yapilar.slice()) yapiYenile(r);
      yenilendi = yapilar.length > 0;
    }
    if (v.v === 3) {
      // 0.2 dünyası: uygun bir yer varsa küçük bir köy ekle
      koyEklendi = koyKur(mulberry32(4243), true);
      for (let n = 0; n < 2 && agaclar.length; n++) { const a = agaclar[(rnd() * agaclar.length) | 0]; kuslar.push(kusYap(a.x + .5, Math.min(NY - 8, a.y + a.boy + 5), a.z + .5, n)); }
      cimlendir();
    }
    // 1.4: 1.3'teki Büyük ev bugünkü hâline (bir küp yüksek) dönüştürülür; senin değiştirdiklerin yerinde kalır. 1.4'ten önceki ağıllara çit kapısı konur.
    evYenilendi = 0;
    for (const r of yapilar.slice()) if (r.k === YAPI_NO.evim) { yapiYenile(r, YAPI_NO.evim2); evYenilendi++; }
    dusenler = []; dusenSet.clear(); cokmeKuyruk = []; moloz.clear();
    for (const i of (Array.isArray(v.ml) ? v.ml : []).slice(0, 3000)) if (sayiMi(i) && i > 0 && i < N && YAPISAL[g[i | 0]]) moloz.set(i | 0, g[i | 0]);
    for (const i of (Array.isArray(v.du) ? v.du : []).slice(0, 4000)) if (sayiMi(i) && i > 0 && i < N && YAPISAL[g[i | 0]]) dusenEkle(i | 0, 0);      // kayıt alındığında düşmekte olan küpler
    if (!v.s14) { agilKapilari(); eskiCokme = eskiYanginCokme(); } else eskiCokme = 0;      // eski yangının havada bıraktığı çatı açılışta çöker
    magaraEklendi = v.s15 ? null : magaraKur(mulberry32(((sayiMi(v.z) ? v.z : 7) % 2147483647) | 1), true);      // 1.5: eski dünyada adanın altına bir mağara (evlerden, ağaçlardan uzak, uygun yer varsa)
    gorusYukle(v);
    zamanAkar = v.za !== 0; gun = sayiMi(v.gn) ? sinirla(v.gn, 0, .9999) : .375; nem = sayiMi(v.nm) ? sinirla(v.nm, 0, 2000) : 0; sizan = sayiMi(v.sz) ? sinirla(v.sz, 0, 2000) : 0;
    gece = yumusak(.1, -.1, gunesYuksekligi(gun));
    mevsimGun = sayiMi(v.mv) ? sinirla(+v.mv, 0, 4 * MEVSIM_GUN - 1e-4) : gun; mevsimAkar = v.ma !== 0; mevsim = mevsimHesap();      // eski kayıt: ilkbaharın ilk günü
    olaylar = 0; olaylar2 = 0; olaylar3 = 0; kirli = true; uyandir();
    kapiCevrilen = susKapilariCevir();      // 0.8.2: oyuncunun koyduğu süs kapıları gerçek kapı olur
    isPanoKapat(); aracCesitTazele();      // 1.2
    return true;
  } catch (e) { if (TEST) console.error('yukle: ' + (e && e.stack || e)); return false; }
}
// Önceki sürümün (46×35×46 küplük) dünyalarını yeni, daha ince küplü dünyaya aktarır: arazi ve su ölçeklenir, üstüne ağaç ve çiçek eklenir.
let aktarildi = false, koyEklendi = false, yenilendi = false, evYenilendi = 0, eskiCokme = 0, magaraEklendi = null;
function eskiYukle(v) {
  const ox_ = 46, oy_ = 35, oz_ = 46;
  if (v.nx !== ox_ || v.ny !== oy_ || v.nz !== oz_) return false;
  const eski = rleAc(v.g, ox_ * oy_ * oz_);
  if (!eski) return false;
  bosalt();
  const s = 22 / RAD, kalan = new Uint8Array(64);
  for (const t of [KUM, SU, TAS, LAV, CAM, BAZALT, TOPRAK]) kalan[t] = 1;
  for (let y = 1; y < NY - 1; y++) for (let z = 1; z < NZ - 1; z++) for (let x = 1; x < NX - 1; x++) {
    const i = y * SY + z * SZ + x;
    if (!ic[i]) continue;
    const ex = Math.floor((x + .5 - CX) * s + 23), ez = Math.floor((z + .5 - CZ) * s + 23), ey = Math.floor((y - .5) * s) + 1;
    if (ex < 0 || ex >= ox_ || ez < 0 || ez >= oz_ || ey < 1 || ey >= oy_) continue;
    const t = eski[(ey * oz_ + ez) * ox_ + ex];
    if (kalan[t]) { g[i] = t; d[i] = t === SU ? (i * 7) & 3 : 0; }
  }
  yerlesiyor = true;
  for (let k = 0; k < 30; k++) adim(1);
  yerlesiyor = false;
  cimlendir();
  koyKur(mulberry32(77), true);
  cimlendir();
  yesert(mulberry32(4242), 0, false);
  aktarildi = true;
  const cevir3 = (x, y, z) => [Math.round((x - 23) / s + CX), Math.round((y - 1) / s + 1), Math.round((z - 23) / s + CZ)];
  const dizi = a => Array.isArray(a) ? a.filter(Array.isArray) : [];
  for (const b of dizi(v.b).slice(0, EN_BALIK)) { const p = cevir3(+b[0], +b[1], +b[2]); if (icteMi(p[0], p[1], p[2])) baliklar.push(balikYap(p[0], p[1], p[2], b[3] | 0)); }
  for (const c of dizi(v.y).slice(0, EN_YENGEC)) { const p = cevir3(+c[0], +c[1], +c[2]); if (icteMi(p[0], p[1], p[2])) yengecler.push(yengecYap(p[0], p[1], p[2])); }
  arac = 0; gorusYukle(v); boy = 3;
  zamanAkar = true; gun = .375; nem = 0; gece = 0; mevsimGun = gun; mevsimAkar = true; mevsim = mevsimHesap();
  olaylar = 0; olaylar2 = 0; olaylar3 = 0; kirli = true; uyandir();
  return true;
}

