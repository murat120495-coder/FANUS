// Benzetimi çizim olmadan Node'da dener: hata var mı, bir adım ne kadar sürüyor, dünya nasıl bir şey?
import { readFileSync } from 'node:fs';
const kod = ['00-ortam', '01-dunya', '02-canli', '02b-koy', '02c-yasam', '02d-mutfak', '02e-firtina', '02f-hayvan', '02g-plaj', '02h-kiyi', '02i-sincap', '02j-meslek', '03-ada', '03b-yapi', '03c-magara'].map(a => readFileSync(new URL(`../src/v2/${a}.js`, import.meta.url), 'utf8')).join('\n');
const on = `const window = {}, location = { hash: '#b${process.env.BOY || 64}' }, document = { documentElement: { classList: { add() {} } } };
const T_KABARCIK = 0, T_BUHAR = 1, T_YAGMUR = 2, T_DUMAN = 5, T_SICRAMA = 6, T_PARILTI = 9, T_KAR = 10, T_FISEK = 12, T_KIRINTI = 13, FISEK_R = [[255, 96, 84]]; function havaiFisek() {} const bildiriler = []; function bildir(m) { bildiriler.push(m); } let tozSay = 0; function tozEkle() { tozSay++; }
function sesCal() {}\n`;
const son = `
const say = () => { const c = new Array(32).fill(0); for (let i = 0; i < N; i++) c[g[i]]++; return c; };
const ad = ['hava','duvar','kum','su','tas','lav','buhar','tohum','bitki','filiz','cicek','yosun','ates','cam','bazalt','toprak','odun','yaprak','kul','kor'];
const yaz = (b) => { const c = say(); console.log(b, ad.map((a, k) => c[k] ? a + ':' + c[k] : '').filter(Boolean).join(' '), '| balık', baliklar.length, 'yengeç', yengecler.length, 'kelebek', kelebekler.length, 'ağaç', agaclar.length, 'bulut', bulutlar.length, 'nem', nem.toFixed(0)); };
let t0 = performance.now();
yeniDunya(${process.argv[2] || 7});
console.log('yeniDunya', (performance.now() - t0).toFixed(0), 'ms');
yaz('başlangıç');
console.log('ağaçlar', agaclar.map(a => AGAC_ADI[a.tur] + '@' + a.x + ',' + a.y + ',' + a.z + ' boy ' + a.boy).join(' | '));
const olc = (n, f) => { const t = performance.now(); for (let k = 0; k < n; k++) f(); return ((performance.now() - t) / n).toFixed(3); };
console.log('adim (ilk 300, etkin):', olc(300, () => adim(1)), 'ms; sakin =', sakin, 'yDin =', yDin);
console.log('adim (sonraki 300):', olc(300, () => adim(1)), 'ms; sakin =', sakin, 'yDin =', yDin);
console.log('canlilar:', olc(3000, () => canlilar()), 'ms');
yaz('600 adım sonra');
// su dök, lav dök, ağaç yak
for (let k = 0; k < 200; k++) { const i = 30 * SY + 32 * SZ + 32 + (k % 5); if (g[i] === HAVA) g[i] = SU; uyandir(); adim(1); }
for (let k = 0; k < 100; k++) { const i = 30 * SY + 20 * SZ + 30 + (k % 3); if (g[i] === HAVA) g[i] = LAV; uyandir(); adim(1); }
const a0 = agaclar[0]; g[(a0.y + 1) * SY + a0.z * SZ + a0.x] = KOR; d[(a0.y + 1) * SY + a0.z * SZ + a0.x] = 100;
gun = .9;
for (let k = 0; k < 3000; k++) { adim(1); canlilar(); canlilar(); }
yaz('su+lav+yangın, 3000 adım');
console.log('olaylar', olaylar.toString(2), 'böcek', bocekler.length, 'gece', gece.toFixed(2), 'saat', (gun * 24).toFixed(1), 'toz', tozSay);
// yağmur
yagmurBulutu(32, 32, 150);
for (let k = 0; k < 1500; k++) { adim(1); canlilar(); canlilar(); }
yaz('yağmur sonrası');
console.log('adim (son):', olc(200, () => adim(1)), 'ms; sakin', sakin, 'deg', deg);
// fidan
console.log('fidan:', JSON.stringify(agacDik(32, ustKati(32, 32) + 1, 32, 0)), 'ağaç', agaclar.length);
for (let k = 0; k < 60 * 150; k++) { canlilar(); if (k % 2 === 0) adim(1); }
yaz('fidan büyüdü mü');
console.log(agaclar.map(a => AGAC_ADI[a.tur] + ' aşama ' + a.asama).join(', '));
`;
new Function(on + kod + son)();
