// Örgü kurmanın (ornekle) süresini Node'da ölçer.
import { readFileSync } from 'node:fs';
const kod = ['00-ortam', '01-dunya', '02-canli', '02b-koy', '02c-yasam', '02d-mutfak', '02e-firtina', '02f-hayvan', '02g-plaj', '02h-kiyi', '02i-sincap', '02j-meslek', '03-ada', '03b-yapi', '03c-magara', '04c-orgu'].map(a => readFileSync(new URL(`../src/v2/${a}.js`, import.meta.url), 'utf8')).join('\n');
const on = `const window = {}, location = { hash: '#b${process.env.BOY || 64}' }, document = { documentElement: { classList: { add() {} } } };
const T_KABARCIK = 0, T_BUHAR = 1, T_YAGMUR = 2, T_DUMAN = 5, T_SICRAMA = 6, T_PARILTI = 9, T_KAR = 10, T_FISEK = 12, T_KIRINTI = 13, FISEK_R = [[255, 96, 84]]; function havaiFisek() {} const bildiriler = []; function bildir(m) { bildiriler.push(m); } function tozEkle() {} let gl = null; const parlamalar = []; let sonZs = 0;
function sesCal() {}\n`;
const son = `
yeniDunya(7);
for (let k = 0; k < 30; k++) ornekle();
let t = performance.now(); for (let k = 0; k < 100; k++) ornekle(); const hepsi = (performance.now() - t) / 100;
console.log('ornekle', hepsi.toFixed(2), 'ms; yüz', nYuz, 'su', nSuY, 'kutu', nKutuS);
catiGizli = true; t = performance.now(); for (let k = 0; k < 100; k++) ornekle(); console.log('ornekle (çatılar gizli)', ((performance.now() - t) / 100).toFixed(2), 'ms; yüz', nYuz); catiGizli = false;
t = performance.now(); for (let k = 0; k < 6000; k++) canlilar(); console.log('canlilar', ((performance.now() - t) / 6000).toFixed(4), 'ms; yürüyen', yuruyenler.length);
t = performance.now(); for (let k = 0; k < 100; k++) adim(1); console.log('adim', ((performance.now() - t) / 100).toFixed(2), 'ms');
`;
new Function(on + kod + son)();
