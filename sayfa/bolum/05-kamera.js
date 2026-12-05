/* ---------- Kamera: çevirme, eğme, yakınlaştırma, kaydırma ---------- */
let aci = .62, egim = .5, yakin = 1, kayX = 0, kayY = 0, hedefAci = null, kendiDon = false;
let kareDt = 16.6;      // son iki kare arası (ms): yönetme kamerasının yumuşatması buna göre ölçeklenir
const kam = { m: new Float32Array(9), sx: 1, sy: 1, kx: 0, ky: 0, mx: 0, my: 0, ppu: 6, r0: [1, 0, 0], r1: [0, 1, 0], r2: [0, 0, 1], persp: false, goz: [0, 0, 0], px: 1, py: 1, silik: 0 };
const bosluk = { ust: 0, alt: 0, sol: 0, sag: 0 };      // arayüzün örttüğü kenarlar (CSS pikseli): fanus kalan alana ortalanır

function kamera(w, h, dpr) {
  if (kontrol) { yonetKamera(w, h); return; }
  kam.persp = false;
  const ca = Math.cos(aci), sa = Math.sin(aci), cb = Math.cos(egim), sb = Math.sin(egim);
  const r0 = [ca, 0, sa], r1 = [sb * sa, cb, -sb * ca], r2 = [-cb * sa, sb, cb * ca];
  kam.m.set([r0[0], r1[0], r2[0], r0[1], r1[1], r2[1], r0[2], r1[2], r2[2]]);
  const bs = bosluk.sol * dpr, bu = bosluk.ust * dpr, kw = Math.max(40, w - bs - bosluk.sag * dpr), kh = Math.max(40, h - bu - bosluk.alt * dpr);
  const ustU = (TOPY - YC) * cb + 1.9 * sb, altU = (YC - BOTY) * cb + (RP + 1.6) * sb;
  const ppu = Math.min(kw / (2 * RP + 3.2), kh / (ustU + altU + 1.2)) * yakin;
  kam.ppu = ppu; kam.sx = 2 * ppu / w; kam.sy = 2 * ppu / h;
  // mx, my: boş alanın ortası (yakınlaştırmadan bağımsız); fanus dikeyde buna göre ortalanır
  kam.mx = (bs + kw / 2) / w * 2 - 1; kam.my = 1 - (bu + kh / 2) / h * 2;
  kam.kx = kam.mx + kayX; kam.ky = kam.my + (altU - ustU) / 2 * kam.sy + kayY;
  kam.r0 = r0; kam.r1 = r1; kam.r2 = r2;
}
function gorusSifirla() { yakin = 1; kayX = kayY = 0; egim = .5; hedefAci = null; }
// En çok yakınlaşma: 12 kat (bir küp ekranda avuç içi kadar olur). Kaydırma, fanus ekrandan büsbütün çıkmayacak kadardır; yakınlaştıkça artar.
const YAKIN_EN = 12 * OLCEK;      // 1.6: büyük fanusta küpler küçük görünür; en yakın görüş yine aynı
function kaySinirla() { const s = .3 + Math.max(0, yakin - 1); kayX = sinirla(kayX, -s, s); kayY = sinirla(kayY, -s, s); }

