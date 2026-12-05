// Uzun koşu (çizimsiz): 30 dakikalık oyun süresi boyunca rastgele müdahalelerle benzetimi çalıştırır; hata, taşma ya da su kaybı var mı?
import { readFileSync } from 'node:fs';
const kod = ['00-ortam', '01-dunya', '02-canli', '02b-koy', '02c-yasam', '02d-mutfak', '02e-firtina', '02f-hayvan', '02g-plaj', '02h-kiyi', '02i-sincap', '02j-meslek', '03-ada', '03b-yapi', '03c-magara'].map(a => readFileSync(new URL(`../src/v2/${a}.js`, import.meta.url), 'utf8')).join('\n');
const on = `const window = {}, location = { hash: '#b${process.env.BOY || 64}' }, document = { documentElement: { classList: { add() {} } } };
const T_KABARCIK = 0, T_BUHAR = 1, T_YAGMUR = 2, T_DUMAN = 5, T_SICRAMA = 6, T_PARILTI = 9, T_KAR = 10, T_FISEK = 12, T_KIRINTI = 13, FISEK_R = [[255, 96, 84]]; function havaiFisek() {} const bildiriler = []; function bildir(m) { bildiriler.push(m); } function tozEkle() {}
function sesCal() {}\nlet kontrol = null; function yonetIsinla() {}\n`;
const son = `
yeniDunya(7);
// 0.8: oyuncunun karakteri de fanusta (yönetilmeden bekler); arada kilitli kapı, merdiven, sulanmış ekin konur
{ const yer = benYeri(CX, CZ); if (yer >= 0) { const c = yuruyenYap(Y_KOYLU, yer % NX, (yer / SY) | 0, ((yer / NX) | 0) % NZ, 1); c.ben = true; c.yas = YAS_ERGEN + 3600; yuruyenler.push(c); } }
const ben0 = yuruyenler.filter(c => c.ben).length, benYas = (benBul() || {}).yas;
const suSay = () => { let n = 0; for (let i = 0; i < N; i++) if (g[i] === SU || g[i] === BUHAR) n++; let b = 0; for (const c of bulutlar) b += c.nem; return n + nem + b + sizan; };      // 0.6: toprağın emdiği su (sizan) da sayılır
const say = t => { let n = 0; for (let i = 0; i < N; i++) if (g[i] === t) n++; return n; };
let enUzun = 0, toplam = 0, adimSay = 0;
const su0 = suSay();
console.log('başlangıç suyu', su0.toFixed(0));
// Önce müdahalesiz 10 dakika: su korunuyor mu?
for (let k = 0; k < 60 * 60 * 10; k++) { canlilar(); if (k & 1) { const t = performance.now(); if (sakin < 30) adim(1); else if ((k & 7) === 1) adim(4); const s = performance.now() - t; if (s > enUzun) enUzun = s; toplam += s; adimSay++; } }
console.log('10 dk müdahalesiz: su', suSay().toFixed(0), '(fark', (suSay() - su0).toFixed(0) + ')', '| bulut', bulutlar.length, 'nem', nem.toFixed(0), '| balık', baliklar.length, 'kelebek', kelebekler.length, 'ağaç', agaclar.length, 'çiçek', sayCicek, 'bitki', sayBitki, '| saat', (gun * 24).toFixed(1), '| olaylar', olaylar.toString(2));
// Sonra 20 dakika rastgele müdahale
const r = mulberry32(99);
for (let k = 0; k < 60 * 60 * 20; k++) {
  if (k % 240 === 0) {
    const x = 8 + (r() * 48 | 0), z = 8 + (r() * 48 | 0), ne = (r() * 7) | 0, ty = ustKati(x, z);
    // 0.3: arada yapı kur, eşya koy, köylü ve hayvan bırak, kar yağdır, bir yapıyı kaldır
    const ek = (r() * 9) | 0;
    if (ek === 0) yapiKoy((r() * YAPI_T.length) | 0, x, ty + 1, z, (r() * 4) | 0);
    else if (ek === 1) for (let n = 0; n < 4; n++) nesneKoy((r() * (ESYA_T.length - 2)) | 0, x + n * 2, ustKati(Math.min(NX - 2, x + n * 2), z) + 1, z, (r() * 4) | 0);
    else if (ek === 2 && yuruyenler.length < 24) yuruyenBirak((r() * 3) | 0, x, z, ty + 1);
    else if (ek === 3) yagmurBulutu(x, z, 60, true);
    else if (ek === 4 && yapilar.length > 3) yapiKaldir(yapilar[(r() * yapilar.length) | 0]);
    else if (ek === 5 && nesneler.length > 30) nesneKaldir(nesneler[(r() * nesneler.length) | 0]);
    else if (ek === 6 && ty + 3 < tavan[z * NX + x]) { for (const y of [ty + 1, ty + 2]) { const i = y * SY + z * SZ + x; if (ic[i] && (g[i] === HAVA || OT[g[i]])) { g[i] = KAPI; d[i] = ((r() * 4) | 0) | (r() < .5 ? 16 : 0) | (r() < .5 ? 32 : 0); } } }
    else if (ek === 7) for (let n = 0; n < 4; n++) { const i = (ty + 1 + n) * SY + z * SZ + Math.min(NX - 2, x + n); if (ic[i] && g[i] === HAVA) { g[i] = MERDIVEN; d[i] = ((r() * 4) | 0) | (((r() * 4) | 0) << 2); } }
    else if (ek === 8) { const i = (ty + 1) * SY + z * SZ + x; if (ekilir(i)) { ekinEk(i, (r() * 4) | 0, r() < .5); ekinSula(i); } }
    if (tavan[z * NX + x] > ty + 8) {
      const y = Math.min(ty + 7, tavan[z * NX + x] - 1);
      for (let n = 0; n < 40; n++) { const i = (y - (n % 3)) * SY + (z + ((n / 3) | 0) % 3) * SZ + x + (n % 4); if (ic[i] && g[i] === HAVA) g[i] = ne === 0 ? KUM : ne === 1 ? TOPRAK : ne === 2 ? SU : ne === 3 ? LAV : ne === 4 ? TOHUM : ne === 5 ? TAS : SU; }
      if (ne === 6) { const i = (ty + 1) * SY + z * SZ + x; if (g[i] === HAVA) { g[i] = ATES; d[i] = 20; } agacDik(x, ty + 1, z, 0); }
      if (r() < .3) yagmurBulutu(x, z, 80);
      uyandir();
    }
  }
  canlilar();
  if (k & 1) { const t = performance.now(); if (sakin < 30) adim(1); else if ((k & 7) === 1) adim(4); const s = performance.now() - t; if (s > enUzun) enUzun = s; toplam += s; adimSay++; }
}
const c = []; for (let t = 0; t <= SON_TUR; t++) c.push(say(t));
console.log('30 dk sonunda türler', c.join(' '));
console.log('balık', baliklar.length, 'yengeç', yengecler.length, 'kelebek', kelebekler.length, 'ağaç', agaclar.length, 'bulut', bulutlar.length, 'böcek', bocekler.length, '| çiçek', sayCicek, 'bitki', sayBitki, 'ateş', sayAtes, 'lav', sayLav);
console.log('adım: ortalama', (toplam / adimSay).toFixed(3), 'ms, en uzun', enUzun.toFixed(1), 'ms, adım sayısı', adimSay, '| sakin', sakin);
let bozuk = 0; for (let i = 0; i < N; i++) if ((!ic[i] && g[i] !== DUVAR) || g[i] > SON_TUR) bozuk++;
let esyaHucre = 0, beklenen = 0;
for (let i = 0; i < N; i++) if (g[i] === ESYA) esyaHucre++;
for (const o of nesneler) if (ESYA_T[o.k].yuk > 0) nesneHucre(o, i => { if (i >= 0 && ic[i] && g[i] === ESYA) beklenen++; });
console.log('yapı', yapilar.length, 'eşya', nesneler.length, 'yürüyen', yuruyenler.length, 'kuş', kuslar.length, '| ESYA küpü', esyaHucre, 'eşyalara ait', beklenen, '| gömülü yürüyen', yuruyenler.filter(c => DOLU[g[c.y * SY + c.z * SZ + c.x]] && !c.poz).length, '| NaN yürüyen', yuruyenler.filter(c => !Number.isFinite(c.x + c.y + c.z + c.fx + c.fy + c.fz)).length, 'NaN kuş', kuslar.filter(c => !Number.isFinite(c.x + c.y + c.z)).length);
console.log('oyuncunun karakteri', yuruyenler.filter(c => c.ben).length + '/' + ben0, 'yaşı değişti mi', (benBul() || {}).yas !== benYas, '| kapı', say(KAPI), 'merdiven', say(MERDIVEN), '| kapalı ev küpü', ozelHucre.size, '| gevşek toprak', (() => { let n = 0; for (let i = 0; i < N; i++) if (g[i] === TOPRAK && d[i] >= 8 && d[i] < 12) n++; return n; })());
console.log('bozuk hücre', bozuk, '| NaN canlı', [...baliklar, ...kelebekler].filter(o => !Number.isFinite(o.x + o.y + o.z)).length);
`;
new Function(on + kod + son)();
