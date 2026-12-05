/* ---------- Ses: hepsi tarayıcıda üretilir, dosya yoktur. Açılışta kapalıdır; üst şeritteki hoparlörle açılır. ---------- */
let sesAcik = false, sesDuzey = .6, muzikAcik = false;
let ses = null;                                 // ses grafiği: { c, ana, efekt, muzik, gurultu, deniz, ruzgar, yagmur, ates }
const sesSon = Object.create(null);             // aynı sesin art arda çok sık çalmasını önler
const SES_ARA = { gok: 250, tiss: 160, kum: 110, su: 70, lav: 220, tohum: 120, ates: 240, koy: 45, kaz: 70, selam: 500, mee: 900, git: 500, cik: 160, sicra: 200, adim: 120, patla: 60, havai: 80, tik: 40, kapi: 150, hav: 700, kirk: 300, firlat: 90, firin: 400, ding: 300, akce: 90, yemek: 300, mo: 1400, kisne: 1600, miyav: 900, mir: 400, sag: 120, vak: 700, civ: 260, vrak: 380, pit: 500, kemir: 260, dalga: 900, kazma: 90, cevher: 200, marti: 700, sincap: 600, mektup: 300, duduk: 1200, alev: 330 };
let muzikAdim = 0, muzikSon = -1;

// Grafiği verilen ses bağlamında kurar (sınamada çevrimdışı bağlamla da kurulur).
function sesGrafik(c) {
  const S = { c };
  const sik = c.createDynamicsCompressor();
  sik.threshold.value = -14; sik.knee.value = 12; sik.ratio.value = 6; sik.attack.value = .004; sik.release.value = .2;
  S.ana = c.createGain(); S.ana.gain.value = sesDuzey;
  S.ana.connect(sik); sik.connect(c.destination);
  S.efekt = c.createGain(); S.efekt.gain.value = .9; S.efekt.connect(S.ana);
  // İki saniyelik beyaz gürültü: dalga, rüzgâr, yağmur ve hışırtıların ham maddesi
  const n = c.sampleRate * 2, buf = c.createBuffer(1, n, c.sampleRate), v = buf.getChannelData(0);
  let tohum = 22222;
  for (let i = 0; i < n; i++) { tohum = (Math.imul(tohum, 1103515245) + 12345) | 0; v[i] = ((tohum >>> 8) & 0xffff) / 32768 - 1; }
  S.gurultu = buf;
  const katman = (tip, frekans, q) => {
    const k = c.createBufferSource(), f = c.createBiquadFilter(), g_ = c.createGain();
    k.buffer = buf; k.loop = true; f.type = tip; f.frequency.value = frekans; f.Q.value = q; g_.gain.value = 0;
    k.connect(f); f.connect(g_); g_.connect(S.ana); k.start(0, Math.random() * 1.5);
    return { g: g_, f };
  };
  S.deniz = katman('lowpass', 520, .4); S.ruzgar = katman('bandpass', 380, .5); S.yagmur = katman('highpass', 2400, .3); S.ates = katman('bandpass', 950, .7);
  // Dalgalar ağır ağır kabarır: denizin süzgeci ve rüzgârın perdesi yavaşça salınır
  const lfo = (hiz, derinlik, hedef) => { const o = c.createOscillator(), g_ = c.createGain(); o.frequency.value = hiz; g_.gain.value = derinlik; o.connect(g_); g_.connect(hedef); o.start(); };
  lfo(.11, 260, S.deniz.f.frequency); lfo(.07, 150, S.ruzgar.f.frequency);
  // Müzik: yumuşak tınılar, hafif bir yankıyla
  S.muzik = c.createGain(); S.muzik.gain.value = .5;
  const gecikme = c.createDelay(1), geri = c.createGain(), yanki = c.createGain();
  gecikme.delayTime.value = .42; geri.gain.value = .32; yanki.gain.value = .5;
  S.muzik.connect(S.ana); S.muzik.connect(gecikme); gecikme.connect(geri); geri.connect(gecikme); gecikme.connect(yanki); yanki.connect(S.ana);
  return S;
}
function sesKur() {
  if (ses) return ses;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try { ses = sesGrafik(new AC({ latencyHint: 'interactive' })); } catch (_) { ses = null; }
  return ses;
}
// Tek bir ton: perdesi f0'dan f1'e kayar, hızla başlar, sönerek biter.
function ton(S, hedefDugum, tur, f0, f1, t0, sure, guc, atak) {
  const c = S.c, o = c.createOscillator(), g_ = c.createGain();
  o.type = tur; o.frequency.setValueAtTime(f0, t0);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + sure);
  g_.gain.setValueAtTime(.0001, t0); g_.gain.linearRampToValueAtTime(guc, t0 + (atak || .005)); g_.gain.exponentialRampToValueAtTime(.0001, t0 + sure);
  o.connect(g_); g_.connect(hedefDugum); o.start(t0); o.stop(t0 + sure + .03);
}
// Süzülmüş gürültü: hışırtı, şapırtı, patlama
function hisirti(S, hedefDugum, t0, sure, guc, tip, f0, f1, q) {
  const c = S.c, k = c.createBufferSource(), f = c.createBiquadFilter(), g_ = c.createGain();
  k.buffer = S.gurultu; k.loop = true; f.type = tip; f.Q.value = q || .7; f.frequency.setValueAtTime(f0, t0);
  if (f1) f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + sure);
  g_.gain.setValueAtTime(.0001, t0); g_.gain.linearRampToValueAtTime(guc, t0 + .008); g_.gain.exponentialRampToValueAtTime(.0001, t0 + sure);
  k.connect(f); f.connect(g_); g_.connect(hedefDugum); k.start(t0, Math.random() * 1.5); k.stop(t0 + sure + .03);
}
function sesVur(S, ad, v, p, t) {
  const h = S.efekt;
  switch (ad) {
    case 'koy': ton(S, h, 'sine', 190, 88, t, .09, v * .55); hisirti(S, h, t, .035, v * .22, 'bandpass', 1900, 0, 1.2); break;
    case 'kaz': hisirti(S, h, t, .13, v * .45, 'lowpass', 950, 180); ton(S, h, 'sine', 115, 58, t, .1, v * .3); break;
    case 'kum': hisirti(S, h, t, .17, v * .3, 'bandpass', 3400, 2300, .8); break;
    case 'su': ton(S, h, 'sine', 480 + Math.random() * 520, 950 + Math.random() * 650, t, .07, v * .16); break;
    case 'lav': hisirti(S, h, t, .28, v * .5, 'lowpass', 420, 140); break;
    case 'ates': hisirti(S, h, t, .32, v * .3, 'bandpass', 850, 2700, .6); break;
    case 'tohum': ton(S, h, 'triangle', 880, 1320, t, .05, v * .12); break;
    case 'sicra': hisirti(S, h, t, .24, v * .42, 'bandpass', 1500, 480, .9); ton(S, h, 'sine', 330, 140, t, .12, v * .2); break;
    case 'selam': { const f = 205 + ((p | 0) % 6) * 27; ton(S, h, 'triangle', f, f * 1.26, t, .13, v * .34, .02); ton(S, h, 'triangle', f * 1.32, f * 1.1, t + .15, .17, v * .3, .02); break; }
    case 'mee': {
      // Meleme: titrek, genizden
      const c = S.c, o = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), f = c.createBiquadFilter(), g_ = c.createGain(), f0 = 400 + Math.random() * 70;
      o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * .88, t + .5);
      l.frequency.value = 9; lg.gain.value = 26; l.connect(lg); lg.connect(o.frequency);
      f.type = 'bandpass'; f.frequency.value = 1150; f.Q.value = 2.2;
      g_.gain.setValueAtTime(.0001, t); g_.gain.linearRampToValueAtTime(v * .3, t + .06); g_.gain.setValueAtTime(v * .3, t + .34); g_.gain.exponentialRampToValueAtTime(.0001, t + .55);
      o.connect(f); f.connect(g_); g_.connect(h); o.start(t); l.start(t); o.stop(t + .6); l.stop(t + .6);
      break;
    }
    case 'git': for (let k = 0; k < 3; k++) ton(S, h, 'square', 600 + Math.random() * 110, 400, t + k * .095, .05, v * .1); break;
    case 'hav':
      // Havlama: iki kısa, tok ses; gürültüyle karışık
      for (let k = 0; k < 2; k++) { const f = 330 + ((p | 0) & 3) * 30 + Math.random() * 30, t0 = t + k * .19; ton(S, h, 'sawtooth', f, f * .62, t0, .1, v * .16, .006); hisirti(S, h, t0, .08, v * .22, 'bandpass', 900, 520, 1.4); }
      break;
    case 'mo': {
      // İnek: uzun, alçak, ucu aşağı inen bir böğürme
      const f = 120 + ((p | 0) & 3) * 9;
      ton(S, h, 'sawtooth', f, f * .82, t, .75, v * .14, .08); ton(S, h, 'sine', f * 2, f * 1.6, t + .05, .6, v * .05, .1);
      break;
    }
    case 'kisne':
      // At: titreyerek inen bir kişneme, sonunda kısa bir burun sesi
      for (let k = 0; k < 6; k++) ton(S, h, 'sawtooth', 820 - k * 70 + (k & 1) * 60, 760 - k * 70, t + k * .07, .08, v * .07, .01);
      hisirti(S, h, t + .48, .12, v * .2, 'bandpass', 500, 300, 1.2);
      break;
    case 'miyav': ton(S, h, 'triangle', 620 + ((p | 0) & 3) * 30, 880, t, .16, v * .12, .02); ton(S, h, 'triangle', 880, 560, t + .16, .22, v * .1, .01); break;
    // 1.5: Ördek: genizden, kısa iki vak; yavru: ince bir cik
    case 'vak': {
      const c = S.c;
      for (let k = 0; k < 2; k++) {
        const t0 = t + k * .17, o = c.createOscillator(), f = c.createBiquadFilter(), g_ = c.createGain(), f0 = 330 + Math.random() * 40;
        o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f0 * .78, t0 + .13);
        f.type = 'bandpass'; f.frequency.value = 1250; f.Q.value = 3;
        g_.gain.setValueAtTime(.0001, t0); g_.gain.linearRampToValueAtTime(v * .32, t0 + .012); g_.gain.exponentialRampToValueAtTime(.0001, t0 + .14);
        o.connect(f); f.connect(g_); g_.connect(h); o.start(t0); o.stop(t0 + .16);
      }
      break;
    }
    case 'civ': for (let k = 0; k < 2; k++) ton(S, h, 'sine', 3100 + Math.random() * 300, 2500, t + k * .12, .07, v * .12, .008); break;
    // 1.5: Kurbağa: titreşen, alçak bir vırak (p: sesinin perdesi)
    case 'vrak': { const f = 150 + ((p | 0) % 3) * 22; for (let k = 0; k < 6; k++) ton(S, h, 'square', f * (1 - k * .02), f * .9, t + k * .032, .028, v * .1, .003); hisirti(S, h, t, .2, v * .12, 'bandpass', 700, 420, 2); break; }
    // 1.5: Tavşan: yere iki kez tıpırdar; kemirirken kıtır kıtır
    case 'pit': for (let k = 0; k < 2; k++) hisirti(S, h, t + k * .09, .05, v * .4, 'lowpass', 420, 160, 1); break;
    // 1.6: Balonun brülörü: alçak, gürleyen bir hışırtı
    case 'alev': hisirti(S, h, t, .4, v * .4, 'bandpass', 380, 900, .6); hisirti(S, h, t + .05, .35, v * .2, 'lowpass', 1600, 600, .7); ton(S, h, 'sawtooth', 62, 58, t, .38, v * .05, .04); break;
    // 1.6: Mektup: kâğıt hışırtısı, ardından küçük bir zil
    case 'mektup': hisirti(S, h, t, .09, v * .3, 'highpass', 3800, 0, 1.1); hisirti(S, h, t + .1, .12, v * .22, 'bandpass', 2600, 4200, 1.2); ton(S, h, 'sine', 1760, 1760, t + .2, .35, v * .08, .003); break;
    // 1.6: Bekçi düdüğü: tiz, titreşen bir öttürme (iki kez); p: uzunluk çarpanı
    case 'duduk': {
      const c = S.c;
      for (let k = 0; k < 2; k++) {
        const t0 = t + k * .62, o = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), g_ = c.createGain(), uz = k ? .42 : .5;
        o.type = 'sine'; o.frequency.setValueAtTime(2350, t0); l.frequency.value = 26; lg.gain.value = 140; l.connect(lg); lg.connect(o.frequency);
        g_.gain.setValueAtTime(.0001, t0); g_.gain.linearRampToValueAtTime(v * .14, t0 + .03); g_.gain.setValueAtTime(v * .14, t0 + uz - .08); g_.gain.exponentialRampToValueAtTime(.0001, t0 + uz);
        o.connect(g_); g_.connect(h); o.start(t0); l.start(t0); o.stop(t0 + uz + .02); l.stop(t0 + uz + .02);
        hisirti(S, h, t0, uz, v * .05, 'bandpass', 2400, 0, 3);
      }
      break;
    }
    // 1.6: Sincap: hızlı, ince bir çıtırtı (cık cık cık), sonunda kısa bir tıslama
    case 'sincap': { const n = 6 + ((Math.random() * 4) | 0); for (let k = 0; k < n; k++) ton(S, h, 'square', 2500 + Math.random() * 500, 2100, t + k * .05, .022, v * .05, .002); hisirti(S, h, t + n * .05, .09, v * .12, 'highpass', 4200, 0, 1.2); break; }
    case 'kemir': for (let k = 0; k < 3; k++) hisirti(S, h, t + k * .07, .025, v * .22, 'highpass', 3600, 0, 1.4); break;
    // 1.5: Dalga: kabaran bir hışırtı, kumda kırılan köpük
    case 'dalga': hisirti(S, h, t, .9, v * .5, 'lowpass', 500, 1400, .7); hisirti(S, h, t + .35, .7, v * .35, 'highpass', 2600, 900, .6); break;
    // 1.5: Kazma taşa vurur: tok bir tık, kısa bir çınlama; cevher çıkınca parlak bir çın
    case 'kazma': hisirti(S, h, t, .07, v * .5, 'bandpass', 1800, 900, 1.6); ton(S, h, 'triangle', 1350 + Math.random() * 200, 1100, t, .09, v * .1, .002); break;
    case 'cevher': ton(S, h, 'sine', 1046, 1046, t, .35, v * .16, .003); ton(S, h, 'sine', 1568, 1568, t + .08, .45, v * .13, .003); break;
    // 1.6: Martı: genizden, önce yükselip sonra inen uzun bir "kiyaa", ardından iki üç kısa, kahkahaya benzer çağrı
    case 'marti': {
      const c = S.c, adet = 2 + ((Math.random() * 3) | 0);
      for (let k = 0; k < adet; k++) {
        const uzun = k === 0, t0 = t + (uzun ? 0 : .46 + (k - 1) * .17), sure = uzun ? .38 : .13, f0 = (uzun ? 1250 : 1120) + Math.random() * 150;
        const o = c.createOscillator(), f = c.createBiquadFilter(), g_ = c.createGain();
        o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * .8, t0); o.frequency.linearRampToValueAtTime(f0, t0 + sure * .25); o.frequency.exponentialRampToValueAtTime(f0 * .62, t0 + sure);
        f.type = 'bandpass'; f.frequency.value = 2000; f.Q.value = 2.4;
        g_.gain.setValueAtTime(.0001, t0); g_.gain.linearRampToValueAtTime(v * .2, t0 + .02); g_.gain.exponentialRampToValueAtTime(.0001, t0 + sure);
        o.connect(f); f.connect(g_); g_.connect(h); o.start(t0); o.stop(t0 + sure + .02);
      }
      break;
    }
    case 'mir': for (let k = 0; k < 10; k++) ton(S, h, 'sawtooth', 52 + (k & 1) * 6, 50, t + k * .09, .07, v * .1, .01); break;      // mırlama
    case 'sag': for (let k = 0; k < 2; k++) hisirti(S, h, t + k * .14, .08, v * .25, 'highpass', 2600, 0, 1.3); break;      // süt sağma
    case 'firlat': hisirti(S, h, t, .14, v * .2, 'bandpass', 700, 2400, 1.1); break;      // 1.1: kartopu fırlatma: kısa bir vınlama
    case 'kirk': for (let k = 0; k < 3; k++) { hisirti(S, h, t + k * .11, .04, v * .3, 'highpass', 4200, 0, 1.5); ton(S, h, 'sine', 1800, 1500, t + k * .11, .025, v * .08, .002); } break;
    case 'cik': { const f = 2300 + ((p | 0) & 3) * 330, adet = 2 + ((Math.random() * 2) | 0); for (let k = 0; k < adet; k++) ton(S, h, 'sine', f, f * 1.45, t + k * .1, .075, v * .2, .01); break; }
    case 'cekirge': for (let k = 0; k < 3; k++) ton(S, h, 'sine', 4300 + (p | 0) * 90, 4300 + (p | 0) * 90, t + k * .045, .03, v * .1, .004); break;
    case 'al': ton(S, h, 'sine', 420, 650, t, .09, v * .3); break;
    // 1.2: fırının harlaması, pişince zil, akçe şıkırtısı, yemek, gramofonun tınısı
    case 'firin': hisirti(S, h, t, .55, v * .32, 'bandpass', 520, 1500, .7); ton(S, h, 'sine', 92, 58, t, .22, v * .22); break;
    case 'ding': ton(S, h, 'sine', 1568, 1568, t, .9, v * .22, .002); ton(S, h, 'sine', 2093, 2093, t + .17, 1.1, v * .17, .002); ton(S, h, 'triangle', 3136, 3136, t, .25, v * .03, .002); break;
    case 'akce': for (let k = 0; k < 3; k++) { ton(S, h, 'triangle', 2350 + k * 410, 2280 + k * 410, t + k * .07, .13, v * .13, .002); hisirti(S, h, t + k * .07, .03, v * .1, 'highpass', 5200, 0, 1.2); } break;
    case 'yemek': for (let k = 0; k < 3; k++) hisirti(S, h, t + k * .14, .07, v * .28, 'lowpass', 950, 320, 1.1); break;
    case 'plak': { const m = S.muzik; ton(S, m, 'triangle', p, p, t, .32, v * .2, .004); ton(S, m, 'square', p * 2, p * 2, t, .09, v * .022, .003); break; }
    case 'birak': ton(S, h, 'sine', 520, 300, t, .1, v * .3); break;
    case 'kur':
      for (let k = 0; k < 3; k++) { ton(S, h, 'sine', 205 - k * 22, 88, t + k * .1, .09, v * .5); hisirti(S, h, t + k * .1, .035, v * .2, 'bandpass', 1800, 0, 1.2); }
      ton(S, h, 'triangle', 660, 660, t + .34, .32, v * .2, .01); ton(S, h, 'triangle', 990, 990, t + .43, .42, v * .16, .01);
      break;
    case 'kesif': ton(S, h, 'triangle', 784, 784, t, .5, v * .26, .01); ton(S, h, 'triangle', 1175, 1175, t + .13, .75, v * .22, .01); break;
    case 'tik': ton(S, h, 'sine', 900, 700, t, .035, v * .16, .002); break;
    case 'kapi':
      // Ahşap kapı: açılırken menteşe gıcırdar, kapanırken tok bir vuruş; ikisinde de mandal tıklar
      if (p) { hisirti(S, h, t, .2, v * .7, 'bandpass', 620, 980, 3); ton(S, h, 'triangle', 330, 420, t + .02, .16, v * .14, .03); }
      else { ton(S, h, 'sine', 150, 68, t + .03, .12, v * .38, .005); hisirti(S, h, t + .03, .08, v * .24, 'lowpass', 900, 220); }
      ton(S, h, 'sine', 1500, 1150, t + (p ? 0 : .03), .025, v * .2, .002); break;
    case 'havai': ton(S, h, 'sine', 520, 1900, t, .5, v * .15, .06); hisirti(S, h, t, .5, v * .1, 'bandpass', 2400, 5200, 2); break;
    case 'patla':
      hisirti(S, h, t, .75, v * .7, 'lowpass', 1700, 110); ton(S, h, 'sine', 92, 40, t, .42, v * .6);
      for (let k = 0; k < 9; k++) hisirti(S, h, t + .18 + Math.random() * .7, .03, v * .14, 'highpass', 3600, 0, 1);
      break;
    case 'adim': hisirti(S, h, t, .06, v * .6, 'lowpass', 520 + Math.random() * 320, 190); break;
    case 'zipla': ton(S, h, 'sine', 250, 430, t, .12, v * .2); break;
    case 'catirti': hisirti(S, h, t, .018 + Math.random() * .03, v * .3, 'highpass', 1800 + Math.random() * 2500, 0, 1); break;
    case 'tiss': hisirti(S, h, t, .5, v * .28, 'highpass', 6000, 2600, .6); break;      // 1.4: sönen alevin cızırtısı
    case 'gok': {
      // 1.5: Gök gürültüsü: yakınsa önce sert bir çatırtı, ardından uzun, alçak bir gürleme; uzaktaysa gecikir, yumuşar. p: gecikme (ms)
      const g0 = t + (p || 0) / 1000, yakin = (p || 0) < 260, k = 1 - Math.min(.5, (p || 0) / 2200);
      if (yakin) { hisirti(S, h, g0, .22, v * .85, 'highpass', 2600, 700, .7); hisirti(S, h, g0 + .015, .55, v * .75, 'lowpass', 2600, 260); }
      hisirti(S, h, g0 + .07, 3, v * .8 * k, 'lowpass', 300, 55, .8);
      hisirti(S, h, g0 + .55, 2.4, v * .55 * k, 'lowpass', 200, 45, .9);
      ton(S, h, 'sine', 56, 32, g0 + .1, 2.2, v * .42 * k, .25);
      break;
    }
    case 'nota': {
      // Müzik: iki katmanlı yumuşak bir tını; p frekanstır
      const m = S.muzik;
      ton(S, m, 'sine', p, p, t, 1.9, v * .22, .012); ton(S, m, 'triangle', p * 2, p * 2, t, .7, v * .05, .008);
      break;
    }
  }
}
// Benzetim ve araçlar buradan ses ister. Ses kapalıysa, pencere gizliyse ya da aynı ses az önce çaldıysa hiçbir şey olmaz.
function sesCal(ad, guc, p) {
  if (!sesAcik || !ses || gizli || uyku) return;
  if (ses.c.state !== 'running') return;
  const simdi = performance.now();
  if (simdi - (sesSon[ad] || 0) < (SES_ARA[ad] || 60)) return;
  sesSon[ad] = simdi;
  try { sesVur(ses, ad, guc === undefined ? .5 : guc, p || 0, ses.c.currentTime + .012); } catch (_) {}
}
// 1.2: Gramofonun ve şölenin ezgisi: sekizliklerle kısa, neşeli bir ezgi (dört ölçü, başa döner), her ölçüde bas. Dinleyen uzaklaştıkça kısılır.
const EZGI = [7, 8, 9, 8, 7, 5, 7, -1, 5, 4, 5, 7, 4, 2, 4, -1, 7, 8, 9, 10, 9, 8, 7, 5, 4, 5, 7, 5, 4, 2, 0, -1];
const EZGI_P = [196, 220, 246.94, 261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25];
let ezgiAdim = 0, ezgiZaman = 0;
function ezgiCal(S, t) {
  const kay = ezgiKaynak();
  if (!kay) { ezgiAdim = 0; ezgiZaman = 0; return; }
  const dinle = kontrol ? [kontrol.px, kontrol.py + 1, kontrol.pz] : kam.goz, u = Math.hypot(kay.x - dinle[0], kay.y - dinle[1], kay.z - dinle[2]), v = sinirla(1.15 - u / 34, .12, 1) * .9;
  if (ezgiZaman < t) ezgiZaman = t + .05;
  while (ezgiZaman < t + .62) {
    const n = EZGI[ezgiAdim % EZGI.length];
    try { if (n >= 0) sesVur(S, 'plak', v, EZGI_P[n], ezgiZaman); if (ezgiAdim % 4 === 0) sesVur(S, 'plak', v * .55, EZGI_P[(ezgiAdim >> 2) & 1 ? 4 : 0] / 2, ezgiZaman); } catch (_) {}
    ezgiAdim++; ezgiZaman += kay.hiz;
  }
}
// Ortam sesleri: fanusta ne varsa ona göre açılır, kısılır. Yarım saniyede bir çağrılır.
const PENTATONIK = [196, 220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25];
function sesGuncelle() {
  if (!sesAcik || !ses || ses.c.state !== 'running') return;
  const S = ses, t = S.c.currentTime, ayar = (dugum, deger) => dugum.g.gain.setTargetAtTime(deger, t, .6);
  let yagan = 0;
  for (const c of bulutlar) if (c.yag > 0 && !c.kar) yagan++;
  const atesGuc = Math.min(1, (sayAtes + alevL.length * 5 + sayLav * .15) / 36);
  ayar(S.deniz, Math.min(1, saySu / 9000) * .11);
  ayar(S.ruzgar, .018 + Math.min(.03, agaclar.length * .003) + (kontrol && (kontrol.tip === 'kus' || kontrol.tip === 'kelebek') ? .04 : 0) + firtinaK * .07);      // 1.5: fırtınada rüzgâr uğuldar
  ayar(S.yagmur, Math.min(.26, yagan * .11 + firtinaK * .09));
  ayar(S.ates, atesGuc * .1);
  if (atesGuc > 0) for (let k = 0; k < 4; k++) if (Math.random() < atesGuc * .7 + .15) try { sesVur(S, 'catirti', .5 + Math.random() * .5, 0, t + Math.random() * .5); } catch (_) {}
  // Gece cırcır böcekleri, gündüz uzaktan kuş sesleri
  if (gece > .6 && sayBitki > 12) { for (let k = 0; k < 2; k++) if (Math.random() < .55) try { sesVur(S, 'cekirge', .5 + Math.random() * .3, (Math.random() * 4) | 0, t + Math.random() * .5); } catch (_) {} }
  else if (gece < .15 && (agaclar.length > 1 || kuslar.length) && Math.random() < .12) try { sesVur(S, 'cik', .16 + Math.random() * .1, (Math.random() * 4) | 0, t + Math.random() * .4); } catch (_) {}
  ezgiCal(S, t);      // 1.2: gramofon ya da şölen
  // Müzik: beş sesli dizide ağır, seyrek bir ezgi; gece daha pes ve daha seyrek
  if (muzikAcik) {
    muzikAdim++;
    const geceMi = gece > .5;
    if (muzikAdim % (geceMi ? 3 : 2) === 0 && Math.random() < .72) {
      let n = muzikSon < 0 ? 4 : muzikSon + [-2, -1, -1, 1, 1, 2, 3, -3][(Math.random() * 8) | 0];
      n = sinirla(n, geceMi ? 0 : 2, geceMi ? 6 : 9);
      muzikSon = n;
      try { sesVur(S, 'nota', .8, PENTATONIK[n], t + .05); if (Math.random() < .25) sesVur(S, 'nota', .5, PENTATONIK[Math.max(0, n - 4)] / 2, t + .05); } catch (_) {}
    }
  }
}
function sesAyarla(acik) {
  sesAcik = !!acik;
  if (sesAcik) {
    const S = sesKur();
    if (!S) { sesAcik = false; bildir('Bu bilgisayarda ses çalınamıyor.'); }
    else { S.ana.gain.value = sesDuzey; try { S.c.resume(); } catch (_) {} }
  } else if (ses) { try { ses.c.suspend(); } catch (_) {} }
  sesYaz();
}
function sesDuzeyAyarla(v) { sesDuzey = sinirla(+v || 0, 0, 1); if (ses) ses.ana.gain.value = sesDuzey; }
// Esc ya da pencere gizlenince: anında sus
function sesSus() { if (ses) try { ses.c.suspend(); } catch (_) {} }
function sesDon() { if (ses && sesAcik) try { ses.c.resume(); } catch (_) {} }
// Ses önceki oturumda açık bırakıldıysa tarayıcı ilk dokunuştan önce çalmaya izin vermez: ilk tıklamada ya da tuşta başlat.
function sesIlkDokunus() {
  if (sesAcik && !gizli) { const S = sesKur(); if (S && S.c.state !== 'running') try { S.c.resume(); } catch (_) {} }
}
document.addEventListener('pointerdown', sesIlkDokunus, true);
document.addEventListener('keydown', sesIlkDokunus, true);
// Sınama: bir sesi çevrimdışı üretip en yüksek ve ortalama düzeyini ölçer.
async function sesOlc(ad, p) {
  const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new OC(1, 44100 * 2, 44100), S = sesGrafik(c);
  if (ad === 'ortam') { S.deniz.g.gain.value = .11; S.ruzgar.g.gain.value = .04; S.yagmur.g.gain.value = .11; S.ates.g.gain.value = .1; }
  else sesVur(S, ad, .7, p || 0, .05);
  const v = (await c.startRendering()).getChannelData(0);
  let tepe = 0, kare = 0, sonlu = true;
  for (let i = 0; i < v.length; i++) { const a = Math.abs(v[i]); if (!(a <= 4)) sonlu = false; if (a > tepe) tepe = a; kare += v[i] * v[i]; }
  return { tepe: +tepe.toFixed(4), rms: +Math.sqrt(kare / v.length).toFixed(5), sonlu };
}
