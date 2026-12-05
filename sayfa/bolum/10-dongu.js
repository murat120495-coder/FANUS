/* ---------- Esc: anında kapat ---------- */
let gizli = false, pip = null;
function panik() {
  if (kontrol) yonetBitir();
  sesSus();
  if (uygulama) { kaydetEs(); api.cik(); return; }
  if (gizli) { geriGel(); return; }
  kaydetEs();
  gizli = true; basili = false; klavyeBasili = false;
  panelKapat(); balonKapat();
  kok.classList.add('gizli');
  donBtn.hidden = false;
  document.title = 'Boş sayfa';
  if (pip) { try { pip.close(); } catch (_) {} }
  try { window.close(); } catch (_) {}
}
function geriGel() {
  gizli = false; sesDon();
  kok.classList.remove('gizli');
  donBtn.hidden = true;
  document.title = 'Fanus';
}
document.getElementById('kapat').addEventListener('click', panik);
donBtn.addEventListener('click', geriGel);

/* ---------- Tarayıcıda köşe penceresi (her zaman üstte) ---------- */
let cerceve = true;
try { cerceve = window.self !== window.top; } catch (_) {}
// Tarayıcıda yedek: her kayıt sekmenin pencere adına da yazılır. Yerel depolama sayfa yenilenince bazen boş ya da bir önceki kaydı
// dönebiliyor; açılışta ikisinden yeni olanı kullanılır. (Uygulamada kayıt diske yazılır, buna gerek yoktur.)
const YEDEK_ON = 'fanus3b.yedek:';
function yedekYaz(j) { if (uygulama || cerceve) return; try { window.name = YEDEK_ON + JSON.stringify(dunyaAdi) + '\n' + j; } catch (_) {} }
function yedekOku() {
  if (uygulama || cerceve) return null;
  try {
    const n = window.name;
    if (typeof n !== 'string' || !n.startsWith(YEDEK_ON)) return null;
    const k = n.indexOf('\n'), ad = JSON.parse(n.slice(YEDEK_ON.length, k)), v = JSON.parse(n.slice(k + 1));
    return typeof ad === 'string' && ad && v && typeof v.g === 'string' ? { ad, v } : null;
  } catch (_) { return null; }
}
const dpip = window.documentPictureInPicture;
if (!dpip || cerceve || uygulama) document.getElementById('koseGrup').classList.add('kapali');
const darAyarla = () => { if (!pip) kok.classList.toggle('dar', masaustu || window.innerWidth <= 820 || window.innerHeight <= 640); boslukOlc(); };

async function koseyeAl() {
  if (pip) { pip.close(); return; }
  panelKapat();
  let p;
  try { p = await dpip.requestWindow({ width: 400, height: 520 }); } catch (_) { bildir('Tarayıcı küçük pencereyi açmadı.'); return; }
  pip = p;
  const pd = p.document;
  pd.documentElement.lang = 'tr';
  pd.documentElement.className = 'dar mini';
  const tema = kok.getAttribute('data-theme');
  if (tema) pd.documentElement.setAttribute('data-theme', tema);
  pd.title = 'Fanus';
  pd.head.appendChild(document.getElementById('stil').cloneNode(true));
  pd.body.appendChild(uyg);
  kok.classList.add('dar');
  yertutucu.hidden = false;
  pd.addEventListener('keydown', tusBas);
  pd.addEventListener('keyup', tusBirak);
  pd.addEventListener('pointerdown', e => { if (acikPanel && !(e.target instanceof p.Element && e.target.closest('.panel, .durum, .marka'))) panelKapat(); });
  p.addEventListener('resize', boslukOlc);
  p.addEventListener('pagehide', pipKapandi);
  pencere = p; boslukOlc(); baslat();
}
function pipKapandi() {
  if (!pip) return;
  pip = null;
  document.body.insertBefore(uyg, yertutucu);
  yertutucu.hidden = true;
  basili = ceviri = kaydir = klavyeBasili = false; hedef = null; parmak.clear();
  pencere = window; darAyarla(); baslat();
}
koseBtn.addEventListener('click', koseyeAl);
document.getElementById('geriAl').addEventListener('click', () => { if (pip) pip.close(); });

/* ---------- Döngü ---------- */
let jeton = 0, sonrakiYazi = 0, sonrakiKayit = 0, sonrakiResim = 0, arkaZ = 0, otoKalite = true, yavasKare = 0, olculenKare = 0;
let uyku = false;      // uygulamada: pencere gizli ya da simge durumunda
// Benzetimi dt milisaniye ilerletir: saniyede 60 sabit adım, kare başına en çok 6. Ekran başka hızda yenileniyorsa
// yönetilen canlı son iki adımın arasına yerleştirilir, böylece kamerayla birlikte akıcı kayar.
let birikim = 0, kareNo = 0;
function ilerlet(dt) {
  birikim += dt; kareDt = dt;
  let n = 0;
  while (birikim >= 16.6 && n < 6) {
    birikim -= 16.6; n++; kareNo++;
    canlilar();
    if (kontrol) yonetAdim();
    if (kareNo & 1) {
      // Fizik saniyede 30 adım; dünya durulunca seyrelir.
      if (!kilitli && !kontrol) { if (basili && hedef) firca(hedef, false); else if (klavyeBasili) firca(hedef = klavyeHedef(), false); }
      if (sakin < 30) adim(1); else if ((kareNo & 7) === 1) adim(4);
    }
  }
  if (birikim > 100) birikim = 0;
  if (kontrol) yonetAra(Math.min(1, birikim / 16.6));
}
function baslat() {
  const benim = ++jeton, p = pencere;
  let son = 0, sonCizim = 0;
  const kare = () => {
    if (benim !== jeton) return;
    p.requestAnimationFrame(kare);
    if (gizli || uyku || !gl || gl.isContextLost()) { son = 0; return; }
    const z = performance.now();
    // Hız sınırı: aradaki kareleri atla. Fanusla ilgilenilmiyorsa saniyede 30 kare yeter.
    const hiz = z - sonEtki > 6000 && !basili && !kontrol ? Math.min(fps, 30) : fps;
    if (hiz < 60 && z - sonCizim < 1000 / hiz - 4) return;
    const araKare = z - sonCizim;
    sonCizim = z;
    const dt = son ? Math.min(100, z - son) : 16;
    son = z;
    ilerlet(dt);
    if (hedefAci !== null) {
      aci += (hedefAci - aci) * Math.min(1, dt * .012);
      if (Math.abs(hedefAci - aci) < .002) { aci = hedefAci; hedefAci = null; }
    } else if (kendiDon && !basili && !ceviri && !kaydir && !imlecIcte && !klavyeModu && !kontrol) aci += dt * .00012;
    if (klavyeModu && !klavyeBasili && hedef) hedef = klavyeHedef();
    ciz(z);
    if (kontrol) haritaCiz();
    if (resimIste || z >= sonrakiResim) {
      sonResim = kucukResim() || sonResim; resimIste = false; sonrakiResim = z + 40000;
      const el = pencere.document.getElementById('acikResim');
      if (el && sonResim) { if (el.tagName === 'IMG') el.src = sonResim; else { const im = pencere.document.createElement('img'); im.alt = ''; im.id = 'acikResim'; im.src = sonResim; el.replaceWith(im); } }
    }
    // Kareler sürekli gecikiyorsa kaliteyi bir basamak indir (yalnızca kullanıcı elle seçmediyse).
    if (otoKalite && hiz === 60 && kalite > 0 && !TEST) {
      olculenKare++; if (araKare > 30) yavasKare++;
      if (olculenKare >= 150) {
        if (yavasKare > 105) { kalite--; tercihSakla(); if (acikPanel === 'ayar') ayarYaz(); bildir('Akıcı kalsın diye görüntü kalitesi düşürüldü. Ayarlar’dan değiştirebilirsin.'); }
        olculenKare = yavasKare = 0;
      }
    }
    if (z >= sonrakiYazi) { sonrakiYazi = z + 500; sayacYaz(); saatYaz(); kesifBak(); sesGuncelle(); }
    if (z >= sonrakiKayit) { if (sonrakiKayit) kaydet(); sonrakiKayit = z + 8000; }
  };
  p.requestAnimationFrame(kare);
}

// Pencere görünmezken (simge durumunda ya da gizliyken) çizim durur; dünya çok az işlemciyle yavaşça yaşamayı sürdürür.
function arkaPlan() {
  clearInterval(arkaZ); arkaZ = 0;
  if ((document.hidden || uyku) && !pip && !gizli) arkaZ = setInterval(() => { for (let k = 0; k < 4; k++) { canlilar(); canlilar(); adim(7); } nToz = 0; }, 1000);
}

window.addEventListener('resize', darAyarla);
window.addEventListener('pagehide', () => { if (!gizli) kaydetEs(); });
window.addEventListener('beforeunload', () => { if (uygulama && !gizli) kaydetEs(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && !gizli && !pip) { kaydet(); sesSus(); } else if (!document.hidden && !gizli) sesDon(); arkaPlan(); });
kanvas.addEventListener('webglcontextlost', e => e.preventDefault());
kanvas.addEventListener('webglcontextrestored', () => { try { glKur(); temaOku(); } catch (_) {} });
try { window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', temaOku); } catch (_) {}
new MutationObserver(temaOku).observe(kok, { attributes: true, attributeFilter: ['data-theme'] });

/* ---------- Masaüstü modu (uygulama): dışarıdaki tıklamayı arkaya geçirme, boyutlandırma, kendini gizleyen denetimler ---------- */
if (masaustu) {
  let yoksay = null, tuslar = 0, uykuZ = 0, ustunde = false;
  const fareAyarla = v => { if (yoksay !== v) { yoksay = v; api.fare(v); } };
  const dokunulur = (x, y) => {
    const el = document.elementFromPoint(x, y);
    if (!el || el === kok || el === document.body || el === uyg) return false;
    return el === kanvas ? !!kontrol || siluet(x, y) : true;
  };
  const uyan = () => {
    kok.classList.remove('sessiz');
    clearTimeout(uykuZ);
    uykuZ = setTimeout(function uyu() {
      if (ustunde || tuslar || acikPanel) { uykuZ = setTimeout(uyu, 1500); return; }
      kok.classList.add('sessiz'); balonKapat();
    }, 2800);
  };
  window.addEventListener('mousemove', e => {
    if (kilitli) return;
    const ust = dokunulur(e.clientX, e.clientY);
    if (!tuslar) fareAyarla(!ust);
    if (ust) uyan();
  });
  window.addEventListener('pointerdown', () => { tuslar++; }, true);
  const tusBitti = () => { tuslar = Math.max(0, tuslar - 1); };
  window.addEventListener('pointerup', tusBitti, true);
  window.addEventListener('pointercancel', tusBitti, true);
  document.addEventListener('mouseleave', () => { if (!tuslar && !kilitli) fareAyarla(true); });
  for (const el of [kumandaEl, ustEl]) {
    el.addEventListener('pointerenter', () => { ustunde = true; });
    el.addEventListener('pointerleave', () => { ustunde = false; });
  }
  tutamak.hidden = false;
  tutamak.addEventListener('pointerdown', e => { try { tutamak.setPointerCapture(e.pointerId); } catch (_) {} api.boyut('basla'); });
  tutamak.addEventListener('pointermove', e => { if (tutamak.hasPointerCapture(e.pointerId)) api.boyut('sur'); });
  const boyutBitti = e => { if (tutamak.hasPointerCapture(e.pointerId)) { tutamak.releasePointerCapture(e.pointerId); api.boyut('bitir'); } };
  tutamak.addEventListener('pointerup', boyutBitti);
  tutamak.addEventListener('pointercancel', boyutBitti);
  uyan();
}

/* ---------- Başlangıç ---------- */
function basla(veri) {
  if (uygulama) {
    const b = api.baslangic;
    if (typeof b.dunya === 'string' && b.dunya) dunyaAdi = b.dunya;
    if ([15, 30, 60].includes(b.fps)) fps = b.fps;
    ustteEl.checked = !!b.ustte;
  } else {
    try {
      const a = JSON.parse(localStorage.getItem(AYAR_ANAHTAR));
      if (a && typeof a.dunya === 'string' && a.dunya) dunyaAdi = a.dunya;
      if (a && [15, 30, 60].includes(a.fps)) fps = a.fps;
    } catch (_) {}
  }
  tercihOku();
  // 1.6: Başka boydaki bir dünyadan gelindiyse ne açılacağı adreste yazar: Yeni ada, Boş fanus ya da Dünyalar'dan seçilen dünya
  const istek = boyIstegi(), yeni = istek && istek.yeni ? istek : null;
  if (istek) dunyaAdi = istek.yeni || istek.ac;
  // 1.6: açılacak kayıt başka boydaysa sayfa o boyla yeniden açılır
  if (!istek && veri && veri.g && !boyUyar(veri)) { boyaGec(kayitBoyu(veri), true); return; }
  let kayit = null, tamam = !istek && !!(veri && veri.g) && yukle(veri), yedekten = false;
  if (yeni) { if (yeni.bos) { bosalt(); gun = .375; olaylar = 0; olaylar2 = 0; olaylar3 = 0; } else yeniDunya(yeni.tohum); gorusSifirla(); koyeBak(); sonResim = ''; tamam = true; }
  let yedek = tamam ? null : yedekOku();
  if (yedek && istek && yedek.ad !== dunyaAdi) yedek = null;      // 1.6: geçişte yalnızca açılacak dünyanın yedeği
  if (yedek) {
    // Bu sekmenin kapanmadan önceki son durumu: depodaki kayıt yoksa ya da daha eskiyse bunu aç.
    let eski = null;
    try { eski = JSON.parse(depo.oku(yedek.ad)); } catch (_) {}
    if ((!eski || !(eski.z >= yedek.v.z)) && !boyUyar(yedek.v)) { boyaGec(kayitBoyu(yedek.v), true, { ac: yedek.ad, sessiz: 1 }); return; }
    if (!eski || !(eski.z >= yedek.v.z)) { const once = dunyaAdi; dunyaAdi = yedek.ad; tamam = yedekten = yukle(yedek.v); if (tamam) { kayit = yedek.v; if (typeof kayit.r === 'string') sonResim = kayit.r; } else dunyaAdi = once; }
  }
  if (TEST) window.__acilis = { dunya: dunyaAdi, yedekten, tamam, istek };
  if (!tamam) {
    let ham = null;
    try { ham = depo.oku(dunyaAdi); kayit = JSON.parse(ham); } catch (e) { if (TEST) console.error('kayıt okunamadı: ' + e); }
    if (kayit && !boyUyar(kayit)) { boyaGec(kayitBoyu(kayit), false, { ac: dunyaAdi, sessiz: 1 }); return; }
    tamam = yukle(kayit);
    if (TEST) window.__acilis = { dunya: dunyaAdi, yedekten, ham: ham === null ? null : typeof ham === 'string' ? ham.length : typeof ham, tamam, istek };
    if (tamam && kayit && typeof kayit.r === 'string') sonResim = kayit.r;
  }
  // 1.6: geçişte açılacak dünya okunamadıysa (bozuk ya da yerel depo eski döndü) üstüne yazılmasın: yeni ada başka bir adla kurulur
  if (!tamam && istek) { const var_ = depo.liste(); let n = 1; while (var_.includes('Dünya ' + n) || 'Dünya ' + n === dunyaAdi) n++; dunyaAdi = 'Dünya ' + n; }
  if (!tamam && !uygulama && !istek) {
    // Çok eski sürümün tek dünyalı kaydı varsa onu içeri al.
    try { tamam = yukle(JSON.parse(localStorage.getItem('fanus3b.v1'))); } catch (_) {}
  }
  if (!tamam) { yeniDunya(ILK_TOHUM); koyeBak(); }
  dunyaAcildi(); kesifSayYaz(); ayarYaz(); darAyarla();
  if (yedekten) { kaydet(); ayarSakla(); }
  if (yeni) { kaydet(); ayarSakla(); bildir(dunyaAdi + (yeni.bos ? ' açıldı: boş bir fanus.' : ' açıldı: yeni bir ada.')); }
  else if (istek) { ayarSakla(); if (!istek.sessiz && dunyaAdi === istek.ac) bildir(dunyaAdi + ' açıldı.'); }
  if (uygulama && api.baslangic.kilit) { kilitli = true; kok.classList.add('kilitli'); }
  let cizer = false;
  try { cizer = glKur(); } catch (e) { gl = null; if (TEST) console.error(String(e && e.message || e)); }
  sayacYaz(); saatYaz();
  if (!cizer) { kanvas.hidden = true; document.getElementById('yok').hidden = false; return; }
  temaOku(); boslukOlc();
  sonEtki = performance.now();
  ciz(performance.now()); baslat(); arkaPlan();
  const yeniSurum = karsilandi && gorulenSurum !== SURUM;
  if ((aktarildi || koyEklendi || yenilendi || !karsilandi || yeniSurum || kapiCevrilen) && !TEST) setTimeout(() => {
    if (gizli || kilitli) return;
    if (aktarildi) bildir('Eski dünyan yeni sürüme aktarıldı; üstüne ağaç, çiçek ve küçük bir köy eklendi. Sıfırdan bir ada için dünya adına tıkla.', 'Fanus ' + SURUM);
    else if (koyEklendi) bildir('Adana köylüler ve hayvanlar yerleşti. Soldaki Yapı araçlarıyla köyü büyüt; ses üstteki hoparlörde.', 'Fanus ' + SURUM);
    else if (yenilendi) bildir('Yapılar yeni hâlleriyle yeniden kuruldu; senin değiştirdiklerin yerinde. Köylüler artık tarla ekiyor, aynı evi paylaşan çiftlerin çocuğu oluyor.', 'Fanus ' + SURUM);
    else if (kapiCevrilen) bildir((kapiCevrilen === 1 ? 'Süs kapın gerçek kapıya çevrildi' : kapiCevrilen + ' süs kapısı gerçek kapıya çevrildi') + ': kendi karakterinle (Oyna, J) E ya da sağ tıkla açılır, sol tıkla kırılır; köylüler giremez. Gece yatağa yatarsan sabaha uyanırsın.', 'Fanus ' + SURUM);
    else if (yeniSurum) {
      const gs = gorulenSurum || '';
      bildir((/^(0\.[89]|1\.)/.test(gs) ? '' : 'Üstteki Oyna düğmesi (J) seni kendi karakterine geçirir. ') + (/^1\./.test(gs) ? '' : 'Mevsimler dönüyor (saatin yanında yazar); Oyna’da bir köpek seni bulur. ') +
        (/^1\.[1-9]/.test(gs) ? '' : 'Kışın göl donar, kardan adam yapar, kartopu atarsın; İnek (İ), At (V), ev kedisi ve Ahır geldi. ') +
        (/^1\.[2-9]/.test(gs) ? '' : 'Mutfak ve pazar: Eşyalar’daki Taş fırında (yanında E) ekmek, sütlaç, pasta pişer; pastayı bir masaya koyarsan köy şölene gelir. Pazar tezgâhında ambardakini akçeye satar, gramofon, arı kovanı gibi pazara özgü eşyalar alırsın. ') +
        (/^1\.[3-9]/.test(gs) ? '' : 'Yeni ada açınca seni dört odalı Büyük evin bekler; köy ahırı, ağılı, pazarı, değirmeniyle gelir. Köpek evinin önünde dolaşır, G ile peşine takılır. Oynarken C eşyayı taşır (Shift+C kopyalar). ') +
        (/^1\.([4-9]|\d\d)/.test(gs) ? '' : 'Büyük ev bir küp yükseldi, çatısına pencereler geldi' + (evYenilendi ? ' (seninki de yenilendi; değiştirdiklerin yerinde)' : '') + '. Çitler köşede birleşir; beyaz ve koyu çit var, oynarken bir çite E onu çit kapısı yapar. Yangında duvarları yanan çatı çöker; köylüler kovayla su taşıyıp yangını söndürür. ') +      // 1.4
        (/^1\.(4\.[1-9]|[5-9]|\d\d)/.test(gs) ? '' : 'Şezlonga artık uzanılır. ') +      // 1.4.1
        (/^1\.([5-9]|\d\d)/.test(gs) ? '' : 'Fırtına çıkar: kara bulut, sağanak, gök gürültüsü; yıldırım en yükseğe düşer, çatıya koyduğun paratoner evi korur (Yıldırım: Ş). Yazın köylüler kumsala iner, denize girer; çocuklar kumdan kale yapar. ' +
        'Adanın altında bir mağara var' + (magaraEklendi ? ' (bu dünyada da açıldı)' : '') + ': oynarken çantadaki Fener’le içeri gir, Kazma’yla cevher çıkar. Gölde ördekler yüzer, tavşanlar havuç kemirir, yağmurda kurbağalar çıkar. ') +      // 1.5
        (/^1\.([6-9]|\d\d)/.test(gs) ? '' : 'Yeni açtığın adalar daha geniş' + (BUYUK ? '' : ' (bu dünyan eski boyunda kalır)') + '. Kumsala martılar konar, yaz gecesi deniz kaplumbağası yumurtlar; ağaçlarda sincaplar dolaşır, güzün palamut gömer. Köyde bir postacı mektup dağıtır, gece bekçisi fenerle devriye gezer. ' + (BUYUK ? 'Tepedeki sıcak hava balonuna' : 'Eşyalar’daki sıcak hava balonunu bir tepeye koy;') + ' Oyna’da E ile binip Boşlukla yükselirsin. ') +      // 1.6
        'Yeni açtığın büyük adalarda köy, ortasında kuyu olan bir meydanın çevresine toplanır; evlerin ve senin evinin çevresi daha düz. Yengeçler küçüldü; balon duvar, basamak dibinden de yükselir.', 'Fanus ' + SURUM);      // 1.6.1
    }
    else bildir('Sol tuşu basılı tut: seçili araç dökülür. Sağ tuşla sürükleyip çevir, tekerle yakınlaş.', 'Hoş geldin');
    karsilandi = true; gorulenSurum = SURUM; aktarildi = koyEklendi = yenilendi = false; tercihSakla();
  }, 1600);
}
if (TEST) window.__fanus = {
  g, d, ic, NX, NY, NZ, adim, canlilar, yeniDunya, bosalt, durum, yukle, kaydet, kaydetEs, firca, hedefYap, ustKati, depo, siluet, agacDik, yagmurBulutu, aracSec, panelAc, panelKapat, tutustur,
  A, ARAC, BLOK, YAPI_T, ESYA_T, YAPI_NO, ESYA_NO, yapiPlan, yapiVaryant, egimKodu, yapiKoy, yapiKaldir, yapiBul, yapiNokta, nesneKoy, nesneKaldir, nesneBul, yuruyenBirak, zeminKati, koyKur, havaiFisek, yonetBasla, yonetBitir, yonetAdim, catiAyarla, sesAyarla, sesOlc, elAl, elGeriKoy, elSil, parcaDon, canliYakin,
  koy: () => ({ yapilar, nesneler, yuruyenler, kuslar }), kontrol: () => kontrol, eldeki: () => eldeki, onizle: () => onizle,
  EKIN_T, YAS_ERGEN, YAS_YASLI, YAS_YAVRU, ekilir, ekinEk, ekinBic, tarlaIsi, tarlaYap, yasamAdim, yavruBak, yeniGelenBak, bebekKoy, evAta, koyluBul, akraba, gorunusAta, yonetIs, koyAdim,
  yasam: o => { if (o) { if ('erzak' in o) erzak = o.erzak; if ('ekin' in o) ekinSec = o.ekin; if ('koylu' in o) koyluSec = o.koylu; cekmeceCiz(); aracYaz(); } return { erzak, ekin: nEkin, olgun: nOlgun, bosTarla: nBosTarla, ekinSec, koyluSec, kisi: yuruyenler.filter(c => c.tur === 0).map(c => ({ kimlik: c.kimlik, cins: c.cins, gor: c.gor, yas: c.yas, es: c.es, anne: c.anne, baba: c.baba, ev: c.ev, dogum: c.dogum, durum: c.durum, x: c.x, y: c.y, z: c.z })) }; },
  sec: o => { if ('blok' in o) blokSec = o.blok; if ('yapi' in o) yapiSec = o.yapi; if ('esya' in o) esyaSec = o.esya; if ('yon' in o) parcaYon = o.yon & 3; if ('boyBlok' in o) boyBlok = o.boyBlok; if ('shift' in o) shiftBasili = o.shift; if ('sok' in o) sokModu = o.sok; if ('alan' in o) alanModu = o.alan; cekmeceCiz(); aracYaz(); },
  blokDurum: () => ({ sok: sokModu, alan: alanModu, damlalik, kat: boyBlok, blok: blokSec, cizim: cizim ? cizim.i.length : -1, gecmis: gecmis.length, ileri: gecmisIleriL.length, aracsiz: aracGizli }),
  gecmisGeri, gecmisIleri, aracGizliAyarla,
  yonetHedef, yonetTikla, yonetOlta, yonetOtur, yonetKalk, elSec, elIsDegis, yakinlas, esyaAra, uyandir, nesneSigar, esyaKonum, havaAdim, ESYA_GRUP,
  oyna, benBul, benYarat, benYeri, kapilarBak, kapiAlt, kapiEsi, bitkiTopla, bitkiTutunur, ekinSula, yonetKopyala, yonetCevir, yonBana, merdivenYuk, yonetBos, tohumEk, esyaKoy, esyaSok, yassiEsya, kapilarCiz, odaTara, MERDIVEN, KAPI, MERDIVEN_R, KAPI_ON,
  KAPI_ACIK, KAPI_YAN, kapiCevir, kapiKur, kapiAcikMi, kapidaMi, kanatVur, kanatYeri, hucreT, KAPI_TAHTA_NO, susKapilariCevir, susKapiVur, gozDuzelt, kapiCevrilen: () => kapiCevrilen,
  uykuBasla, uykuAdim, uykuBitir, UYKU_HIZ, saat: () => ({ gun, gece }), nesneNokta, agacBul, fidanSok, gecmisSil,
  yonetDon, yonetHayalet, yonetYonu, hucreCikis, yonetGoz, kamSilik: () => kam.silik, hayaletBlok,
  YARIM, YARIM_UST, YARIM_TAM, PENCERE_ACIK, PENCERE_YAN, merdivenBicim, merdivenYukI, pencereYuz, pencereCevir, yarimUstMu, yarimBirlesim, kapiCit,
  alanKopyala, alanDon1, alanCevrik, alanYapistir, alanTikla, alanHayalet, turRenk, susKapiYonu, ARACLAR, ALAN_EN,
  alan: () => ({ kose: alanKose, sablon: alanSablon, donus: alanDonus }), alanAyarla: o => { if ('kose' in o) alanKose = o.kose; if ('sablon' in o) { alanSablon = o.sablon; alanDonmus = null; } if ('donus' in o) alanDonus = o.donus; },
  evYeri, yonetEveDon, haritaCiz, haritaZemin, haritaDonusum, harita: () => ({ acik: haritaAcik, gorunur: !!haritaEl && !haritaEl.hidden }), benEv: v => { if (v !== undefined) benEv = v; return benEv; },
  kesifler: () => [...bulunan], Y_KOPEK, kopekBul, BUZ, suDonar, Y_INEK, Y_AT, Y_KEDI, kediBul, kediYarat, kediKarar, ahiraGit, HAYVAN_SES, atBin, atIn, sagilir, atBinilir, sut: v => { if (v !== undefined) sutAmbar = v; return sutAmbar; }, kardanYeri, kardanAdamKoy, kardanAdamlarEri, kartopuFirlat, kartopuHedefe, kartopuAdim, kartopuAt, kartopuDegdi, kartopu: () => kartoplari, cocukKarar, koyluKarar, hayvanKarar,
  URUN, TARIF, pisirBasla, pisti, firinIsi, firinMi, pastaYeri, pastaKoy, solen: () => solen, solenAdim, solenBitir, solenKarar, tezgahYakin, pazarSat, pazarAl, pazarciIsi, pazarAlinan: () => pazarAlinan, pazarKilitli,
  gramofonCal, gramofon: () => gramofonCalan, dansKarar, kovanAdim, cicekSay, mutfakAdim, isPanoAc, isPanoKapat, isAcik: () => isAcik, urunEkle, ezgiKaynak, aracCesitTazele, tokluk: () => tokluk,
  // 1.3: eşya taşıma, köpek
  yonetTasiAl, yonetTasiBirak, yonetTasiGeri, tasiKonum, yonetKopek, kopekSoyle, kopekSerbest, kopekGezYeri, kopekKarar, KOPEK_ARA, KOPEK_KARSILA, KOPEK_ALAN,
  evimBul, evimKur, evimBahce, evimKutusu, koyZengin, yapiYerles, yapiKutu, yapiOrta, yonBak, koyeBak, yerAra, araziDuzle, araziYumusat, yapiSigar, OT, tavan, elBirak, ozelHucre: () => ozelHucre, yolBul, DOLU, SU,
  // 1.4: çit, çit kapısı, büyük evin dönüşümü, çökme, yangın söndürme
  CIT_RENK, citBag, citHaritasi, citHucre: () => citHucre, citKapiRenk, citKapiYap, citCiz, agilKapilari, yapiYenile, bahcedenCikar, pencereSus,
  YAPISAL, DAYANAK, cokmeBak, cokmeAdim, bagBak, dusenEkle, cokme: () => ({ dusen: dusenler.map(e => [e.i, e.bekle, e.yol]), kuyruk: cokmeKuyruk.length, say: cokmeSay }),
  yakinAtes, suYeri, atesYeri, suYolu, atesYolu, yolAra, yanginBasla, yanginIsi, yanginBirak, kovaDoldur, kovaSerp, yangin: () => ({ n: nYangin, l: Array.from(yanginA.subarray(0, nYangin)) }), YANGIN_UZAK, yurAdimi,
  oturYon,      // 1.4.1: şezlongda yaslanma
  // 1.5: fırtına
  magaraKur, gokZorla: v => { gokI.fill(v); gokSurum++; }, gokSurum: () => [gokSurum, gokYuklu], magaraTani: () => magaraTani, magaraAgiz: () => magaraAgiz, koyMeydan: () => koyMeydan, meydanKorun: () => meydanKorun, YENGEC_M, magaraEklendi: () => magaraEklendi, ortulu, yurKomsu, rastgeleYer, dogalUst, gokHesapla, gokGuncelle, gokDegeri, karanlikMi, gokI, cevherKaz, CEVHER, DOGAL, KOMUR, DEMIR_C, ALTIN_C, KRISTAL, K_MAGARA, K_MADEN, magaraBak,
  plajGunu, plajIsi, yuzmeIsi, gunesIsi, kumKaleIsi, kiyiYakin, yuzmeGiris, havluYonu, kaleYonu, yuzBasla, yuzAdim, yuzBitir, kaleYik, kaleDeniz, plajAdim, sezlongAra, D_KALE, D_YUZ, D_GUNES, K_PLAJ, K_KUMKALE, EN_KUMKALE, mevsimW: () => mevsimW,
  ordekler: () => ordekler, kurbagalar: () => kurbagalar, ordekAile, ordekAdim, ordekUc, ordekHedef, ordekKayit, ordekYukle, suYuzu, suAra, goletYeri, kiyiYeri, kurbagaYap, kurbagaHopla, havucBul, tavsanKarar, tavsanKemir, tavsanKac, tavsanUrk, tavsanGel, hayvanlarAdim,
  Y_TAVSAN, EN_TAVSAN, EN_ORDEK, ORDEK_BUYU, EN_KURBAGA, K_ORDEK, K_TAVSAN, K_KURBAGA, KR_YESIL, KR_TURUNCU,
  ordekBakSifirla: () => { ordekBak = 60 * 45 - 1; }, tavsanBakSifirla: () => { tavsanBak = 60 * 40 - 1; },
  // 1.6: büyük ada, kıyı (kaplumbağa, martı)
  BOY, BUYUK, OLCEK, ALAN, alanla, kayitBoyu, boyUyar, boyaGec, boyIstegi, BOY_ANAHTAR, boyGeciyor: () => boyGeciyor,
  kaplumbagalar: () => kaplumbagalar, yuvalar: () => yuvalar, yavrular: () => yavrular, martilar: () => martilar, kumsalL: () => kumsalL, kiyiD: () => kiyiD,
  kumsalMi, kumsalTara, denizYani, kumYeri, kiyiYol, kaplumbagaIzle, kaplumbagaGel, kaplumbagaAdim, yuvaAdim, yavruAdim, martiYap, martiGel, martiKonak, martiCagir, martiAdim, kiyiAdim, koyluBalik, oltaBalikYeri, oltaAdim, yuvaKayit, yuvaYukle,
  EN_YUVA, EN_MARTI, YUVA_ACIL, K_MARTI, K_KAPLUMBAGA, K_SINCAP, K_PALAMUT, K_MEKTUP, K_BEKCI, K_BALON, SAFAK, GUN_SN,
  kiyiSayacSifirla: () => { kaplumSayac = 1; martiSayac = 1; },
  sincaplar: () => sincaplar, palamutlar: () => palamutlar, gomuler: () => gomuler, sincapYap, sincapGel, sincapAdim, sincaplarAdim, sincapZemin, sincapTehlike, sincapTirman, sincapYerKarar, komsuAgac, yakinAgac, agacTepe, govdeYani, gomuYeri, palamutAdim, gomuAdim, gomuKayit, gomuYukle, yetiskinAgac,
  balonBin, balonAdim, balonDeger, balonZemin, balonInis, balonBirak, balonIn, balonBitir, balonKoy, BALON_RUZGAR, suUstunde,
  mektuplar: () => mektuplar, meslekli, meslekAta, evKutusu, postaYeri, mektupYaz, postaciKarar, postaVardi, mektupOkuKarar, mektupVardi, bekciKarar, yatagaGit, devriyeNoktalari, devriyeVardi, alarmVer, mesleklerAdim, meslekKayit, mektupKayit, meslekYukle, postaKutulari,
  alarm: () => alarmBitis, EN_MEKTUP, M_BEKLER, M_CANTADA, M_KUTUDA, M_OKUNUYOR, mektupSayacSifirla: () => { mektupSayac = 1; meslekSayac = 599; }, meslekSayacAyarla: v => { meslekSayac = v; },
  EN_SINCAP, EN_PALAMUT, EN_GOMU, T_MESE, AGAC_ASAMA, sincapSayacSifirla: () => { sincapSayac = 1; palamutSayac = 239; gomuSayac = 299; },
  firtinaYap, firtinaAdim, yildirimHedef, yildirimDus, yildirimEtki, yildirimAt, paratonerBul, simsekYol, yanarMi, PARATONER_R, FIRTINA_NEM, bulutYap,
  firtina: () => ({ k: firtinaK, p: simsekP, simsek: simsekler.length, bulut: bulutlar.map(c => ({ x: c.x, z: c.z, y: c.y, r: c.r, nem: c.nem, b: c.b, yag: c.yag, firtina: !!c.firtina, kar: c.kar, sus: c.sus })) }),
  bulutlarHam: () => bulutlar, K_FIRTINA, K_YILDIRIM, K_PARATONER, K_FULGURIT, A_SIMSEK,
  K_COKME, K_SONDUR, yerBul, eskiYanginCokme, eskiCokme: () => eskiCokme, moloz: () => moloz, evYenilendi: () => evYenilendi, gecmis: () => gecmis, olayBit: () => [olaylar, olaylar2, olaylar3], koyluCiz, islak: () => islak, kopekYuva: () => { const c = kopekBul(); return c && c.yuva; },
  ambar: o => { if (o) for (const k in o) { if (URUN[k]) URUN[k].ver(o[k]); else if (k === 'akce') akce = o[k]; } const r = { akce }; for (const k in URUN) r[k] = URUN[k].al(); return r; },
  // 1.0: mevsim ve ürünler
  mevsim: o => { if (o) { if ('gun' in o) mevsimGun = o.gun; if ('akar' in o) mevsimAkar = o.akar; if ('sec' in o) mevsimSec(o.sec); else mevsimBak(); } return { mevsim, gun: mevsimGun, akar: mevsimAkar, w: [...mevsimW], ekin: mevsimEkin, agac: mevsimAgac, erime: mevsimErime }; },
  urun: o => { if (o) { if ('yun' in o) yunAmbar = o.yun; if ('yumurta' in o) yumurtalar = o.yumurta; } return { yun: yunAmbar, yumurta: yumurtalar.map(y => ({ ...y })) }; },
  yumurtla, yumurtaAdim, yumurtaYeri, kirkilir, mevsimSec, mevsimHesap, MEVSIM_AD, YUMURTA_CIK, ATKI_R, kopekYarat, kopekIsinla, kopekBak, kopekCiz, KESIF,
  yariSaydam: () => { let n = 0; for (let q = 0; q < kd; q++) if (kutuDU[q * KUTU_B + 51] < 255) n++; return n; },
  kapi: () => ({ durum: [...kapiDurumu], ozel: [...ozelHucre], cizim: kapiL.slice(), aci: [...kapiAci].map(([i, q]) => [i, +q.a.toFixed(3), q.s]) }), yerlesim: v => { yerlesiyor = !!v; },
  yonetIsNe, yonetIstemYaz, yonetCubukGoster, yonetCubukDegis, cantaAc, cantaKoy, gozlerAyarla, dogaKoy, oltaYeri, tekneBin, tekneIn, tekneInis, tekneBirak, tekneItme, tekneKapali, tekneyeBindir, tekneKutular, esyaKutular, tercihSakla, tercihOku, DOGA, GOZ_ILK, TEKNE_ACI,
  kutular: f => { const a = []; const eski = kd; f(); for (let n = eski; n < kd; n++) a.push(Array.from(kutuDF.subarray(n * KUTU_B / 4, n * KUTU_B / 4 + 12))); kd = eski; return a; },
  su: o => { if (o) { if ('sizan' in o) sizan = o.sizan; if ('nem' in o) nem = o.nem; if ('buhar' in o) buharlasma = o.buhar; } return { sizan, nem, saySu, buhar: buharlasma }; },
  el: () => ({ koy: elKoy, blok: blokSec, gorunur: !elCubuk.hidden, goz: elCubuk.querySelectorAll('.el-goz').length, gozler: elGozler.slice(), secili: elSecili, canta: cantaAcik, sakli: kok.classList.contains('cubuk-sakli'), istem: yonetIstem.hidden ? '' : yonetIstem.textContent }),
  kamDurum: () => ({ aci, egim, yakin, kayX, kayY, mx: kam.mx, my: kam.my, sx: kam.sx, sy: kam.sy, kx: kam.kx, ky: kam.ky }),
  // Yönetirken (perspektifli kamera) dünyadaki bir noktanın ekrandaki yeri
  ekranP: (x, y, z) => { const p = [x - kam.goz[0], y - kam.goz[1], z - kam.goz[2]], k = kanvas.getBoundingClientRect(), dot = v => p[0] * v[0] + p[1] * v[1] + p[2] * v[2], zc = -dot(kam.r2); return zc <= .05 ? null : [k.left + (dot(kam.r0) / zc * kam.px + 1) / 2 * k.width, k.top + (1 - dot(kam.r1) / zc * kam.py) / 2 * k.height]; },
  hedefKoy: h => { hedef = h; },
  ekran: (x, y, z) => { const p = [x - CX, y - YC, z - CZ], k = kanvas.getBoundingClientRect(), nx = (p[0] * kam.r0[0] + p[1] * kam.r0[1] + p[2] * kam.r0[2]) * kam.sx + kam.kx, ny = (p[0] * kam.r1[0] + p[1] * kam.r1[1] + p[2] * kam.r1[2]) * kam.sy + kam.ky; return [k.left + (nx + 1) / 2 * k.width, k.top + (1 - ny) / 2 * k.height]; },
  ses: () => ({ acik: sesAcik, duzey: sesDuzey, muzik: muzikAcik, durum: ses ? ses.c.state : 'yok' }),
  ciz: () => { kirli = true; ciz(performance.now()); return gl.getError(); },
  // Çizmeden bir kare: benzetimi ilerletir, kamerayı kurar. Titreme ölçümü için.
  kare: dt => { ilerlet(dt); kamera(kanvas.width, kanvas.height, Math.min(2, window.devicePixelRatio || 1)); return { goz: kam.goz.slice(), r0: kam.r0, r1: kam.r1, r2: kam.r2, px: kam.px, py: kam.py, persp: kam.persp }; },
  kam: (a, e, y, px, py) => { if (a !== undefined) aci = a; if (e !== undefined) egim = e; if (y !== undefined) yakin = y; if (px !== undefined) kayX = px; if (py !== undefined) kayY = py; hedefAci = null; },
  ayarla: o => { if ('gun' in o) { gun = o.gun; gece = yumusak(.1, -.1, gunesYuksekligi(gun)); } if ('zamanAkar' in o) zamanAkar = o.zamanAkar; if ('kalite' in o) kalite = o.kalite; if ('havaAcik' in o) havaAcik = o.havaAcik; if ('olay' in o) olaylar |= o.olay; if ('olay2' in o) olaylar2 |= o.olay2; if ('olay3' in o) olaylar3 |= o.olay3; if ('nem' in o) nem = o.nem; },
  say: () => ({ uyku, balik: baliklar.length, yengec: yengecler.length, kelebek: kelebekler.length, agac: agaclar.length, yapi: yapilar.length, esya: nesneler.length, koylu: yuruyenler.filter(c => c.tur === 0).length, kopek: yuruyenler.filter(c => c.tur === 3).length, koyun: yuruyenler.filter(c => c.tur === 1).length, tavuk: yuruyenler.filter(c => c.tur === 2).length, kus: kuslar.length, cati: catiGizli, persp: kam.persp, gokkusagi: +gokkusagi.toFixed(2), fisek: fisekSay, nilufer: nilL.length / 4, patika: (() => { let n = 0; for (let i = 0; i < N; i++) if (g[i] === TOPRAK && d[i] === 3) n++; return n; })(), bulut: bulutlar.length, bocek: bocekler.length, cicek: sayCicek, su: saySu, bitki: sayBitki, tik, sakin, yuz: nYuz, suYuz: nSuY, damla: nDamla, kutu: nKutuS, canli: nKutuD, toz: nToz, dunya: dunyaAdi, fps, kalite, kilitli, yakin: +yakin.toFixed(3), saat: +(gun * 24).toFixed(2), kesif: bulunan.size, arac, boy, bosluk: { ...bosluk }, ppu: +kam.ppu.toFixed(2), nem: Math.round(nem) }),
  canli: () => ({ baliklar, yengecler, kelebekler, agaclar, bulutlar }), hedef: () => hedef,
};
try { window.claude?.hot?.snapshot?.(() => durum()); } catch (_) {}
if (window.claude?.hot?.ready) window.claude.hot.ready(basla); else basla(window.claude?.hot?.data ?? {});
