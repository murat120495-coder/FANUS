/* ---------- 1.2: Fırının ve pazarın paneli; pazardan eşya almak (benzetimi 02d-mutfak.js'te) ---------- */
const PAZAR_YAZI = { gramofon: 'E ile plak çalar, köylüler dans eder', kagitfener: 'Gece kırmızı yanar', bayrak: 'İki direk arasında renkli bayraklar', atheykeli: 'Taş kaide üstünde bronz bir at', kovan: 'Yanında çiçek varsa arılar bal yapar' };
function pazarAl(k) {
  const T = ESYA_T[ESYA_NO[k]];
  if (!T || !T.pazar || pazarAlinan.has(k)) return false;
  if (akce < T.pazar) { bildir(T.ad + ' ' + T.pazar + ' akçe; ' + (T.pazar - akce) + ' akçe daha gerek. Ambardakileri sat.'); return false; }
  akce -= T.pazar; pazarAlinan.add(k); kirli = true;
  olay(K_PAZAR); sesCal('akce', .6);
  if (koyluMu(kontrol)) cantaKoy('m:' + k);
  aracCesitTazele();
  bildir(T.ad + ' artık çantanda (Eşyalar, Pazardan)' + (koyluMu(kontrol) ? ' ve elindeki gözde: sağ tıkla koy.' : '.') + (k === 'kovan' ? ' Arılar çiçek ister: kovanı çiçeklerin yanına koy.' : ''), 'Pazar');
  return true;
}

/* İş paneli: fırının ve pazarın düğmeleri (malzeme çubuğunun üstünde açılır) */
const isPanoEl = document.getElementById('isPano'), isPanoB = document.getElementById('isPanoB'), isPanoAlt = document.getElementById('isPanoAlt'), isPanoIc = document.getElementById('isPanoIc');
let isAcik = null;      // { tur: 'firin' | 'pazar', h: fırın (nesne) ya da tezgâh (yapı) }
function isPanoAc(tur, h) {
  cantaAc(false);
  isAcik = { tur, h };
  isPanoEl.hidden = false; isPanoEl.classList.toggle('is-pazar', tur === 'pazar'); kok.classList.add('is-acik');
  isPanoCiz(); sesCal('tik', .5);
  if (tur === 'pazar') for (const c of yuruyenler) if (c.pazarci === h.id && !c.kontrollu) { c.selam = 60; c.yon = Math.atan2(kontrol.pz - c.fz, kontrol.px - c.fx); }
}
function isPanoKapat() {
  if (!isAcik) return;
  isAcik = null; isPanoEl.hidden = true; kok.classList.remove('is-acik');
  odakla();
}
function isPanoBak() {
  const k = kontrol, h = isAcik.h;
  if (!koyluMu(k) || (isAcik.tur === 'firin' ? !nesneler.includes(h) : !yapilar.includes(h))) { isPanoKapat(); return; }
  const p = isAcik.tur === 'firin' ? [h.x, h.y, h.z] : yapiNokta(h, 'musteri') || [h.x, h.y, h.z];
  if ((p[0] + .5 - k.px) ** 2 + (p[2] + .5 - k.pz) ** 2 > 32) { isPanoKapat(); return; }
  if (isAcik.tur === 'firin' && h.pisen) {
    const t = TARIF[h.pisen.t], s = isPanoIc.querySelector('.is-pisen small'), i = isPanoIc.querySelector('.is-ilerle i');
    if (s) s.textContent = Math.ceil(h.pisen.kalan / 60) + ' saniye kaldı';
    if (i) i.style.width = ((1 - h.pisen.kalan / t.sure) * 100).toFixed(1) + '%';
    else isPanoCiz();
  }
}
const ambarYazi = ks => ks.map(u => '<span title="' + URUN[u].ad + '">' + simge(u) + URUN[u].al() + '</span>').join('');
function isPanoCiz() {
  if (!isAcik) return;
  const h = isAcik.h, ic = [];
  if (isAcik.tur === 'firin') {
    isPanoB.textContent = ESYA_T[h.k].ad;
    isPanoAlt.innerHTML = ambarYazi(['erzak', 'yumurta', 'sut']);
    if (h.pisen) {
      const t = TARIF[h.pisen.t];
      ic.push('<div class="is-satir is-pisen">' + simge(t.k) + '<div><b>' + t.ad + ' pişiyor</b><small>' + Math.ceil(h.pisen.kalan / 60) + ' saniye kaldı</small></div><div class="is-ilerle"><i style="width:' + ((1 - h.pisen.kalan / t.sure) * 100).toFixed(1) + '%"></i></div></div>');
    }
    TARIF.forEach((t, n) => {
      const olur = tarifOlur(t) && !h.pisen, eksik = t.gerek.filter(([u, m]) => URUN[u].al() < m).map(([u, m]) => (m - URUN[u].al()) + ' ' + kucuk(URUN[u].ad));
      ic.push('<div class="is-satir">' + simge(t.k) + '<div><b>' + t.ad + '</b><small>' + t.gerek.map(([u, m]) => m + ' ' + kucuk(URUN[u].ad)).join(', ') + ' → ' + t.cikar + ' ' + kucuk(t.ad) +
        (eksik.length ? ' · eksik: ' + eksik.join(', ') : '') + '</small></div><button class="dugme' + (olur ? ' ana' : '') + '" type="button" data-pisir="' + n + '"' + (olur ? '' : ' disabled') + '>Pişir</button></div>');
    });
    ic.push('<p class="not">Pişen ambara girer. Köy ekmeği erzaktan önce yer; pastayı bir masaya koyarsan şölen olur.</p>');
  } else {
    isPanoB.textContent = 'Pazar';
    isPanoAlt.innerHTML = '<span title="Akçe">' + simge('akce') + akce + ' akçe</span>';
    ic.push('<div class="is-sutunlar"><div class="is-sutun"><div class="is-baslik">Sat</div>');      // geniş pencerede Sat ve Al yan yana
    const var_ = SATILIR.filter(k => URUN[k].al() > 0);
    for (const k of var_) {
      const U = URUN[k], n = U.al();
      ic.push('<div class="is-satir">' + simge(k) + '<div><b>' + U.ad + '</b><small>Ambarda ' + n + ' · tanesi ' + U.fiyat + ' akçe</small></div><span class="is-dugmeler"><button class="dugme" type="button" data-sat="' + k + '">Sat</button>' +
        (n > 1 ? '<button class="dugme" type="button" data-hepsi="' + k + '">Hepsini sat (' + n * U.fiyat + ')</button>' : '') + '</span></div>');
    }
    if (!var_.length) ic.push('<p class="not">Ambarda satılacak bir şey yok. Yün, yumurta, süt, bal ve fırında pişenler satılır.</p>');
    ic.push('</div><div class="is-sutun"><div class="is-baslik">Al</div>');
    for (const T of ESYA_T) {
      if (!T.pazar) continue;
      const alindi = pazarAlinan.has(T.k), yeter = akce >= T.pazar;
      ic.push('<div class="is-satir">' + simge('e:' + T.k) + '<div><b>' + T.ad + '</b><small>' + (alindi ? 'Çantanda: Eşyalar, Pazardan' : T.pazar + ' akçe · ' + PAZAR_YAZI[T.k]) + '</small></div>' +
        (alindi ? '<span class="is-var">Alındı</span>' : '<button class="dugme' + (yeter ? ' ana' : '') + '" type="button" data-al="' + T.k + '"' + (yeter ? '' : ' disabled') + '>Al</button>') + '</div>');
    }
  }
  if (isAcik.tur === 'pazar') ic.push('</div></div>');
  isPanoIc.innerHTML = ic.join('');
}
isPanoIc.addEventListener('click', e => {
  const b = e.target instanceof Element ? e.target.closest('button') : null;
  if (!b || b.disabled || !isAcik) return;
  if (b.dataset.pisir !== undefined) { if (pisirBasla(isAcik.h, +b.dataset.pisir, true)) { const k = kontrol; if (k) k.is = 30; } }
  else if (b.dataset.sat) pazarSat(b.dataset.sat, false);
  else if (b.dataset.hepsi) pazarSat(b.dataset.hepsi, true);
  else if (b.dataset.al) pazarAl(b.dataset.al);
  isPanoCiz();
  odakla();
});
document.getElementById('isKapat').addEventListener('click', () => isPanoKapat());
mutfakArayuz = { pisti: o => { if (isAcik && isAcik.h === o) isPanoCiz(); }, bak: () => { if (isAcik) isPanoBak(); } };
