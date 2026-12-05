/* ---------- Ortam: tarayıcı mı, masaüstü uygulaması mı ---------- */
const api = window.fanusApi || null;
const uygulama = !!api;
const masaustu = uygulama && api.baslangic.mod === 'masaustu';
const kok = document.documentElement;
const TEST = /^#test(?![a-z])/.test(location.hash) || (uygulama && !!api.baslangic.test);      // 1.6: #test-b96 de sınama
if (uygulama) kok.classList.add('uygulama');
if (masaustu) kok.classList.add('masaustu', 'dar');
const sinirla = (v, a, b) => Math.max(a, Math.min(b, v));
const yumusak = (a, b, x) => { const t = sinirla((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const kar = (a, b, t) => a + (b - a) * t;

