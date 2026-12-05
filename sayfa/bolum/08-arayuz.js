/* ---------- Arayüz: küp simgeler, araç rıhtımı, paneller ---------- */
// Simgeler küçük kutulardan izometrik çizilir: fanusun içindeki küplerle aynı dil. Kutu: [x0, y0, z0, x1, y1, z1, renk]; arkadan öne sıralanır.
function kupSimge(kutular) {
  const ton = (hex, k) => {
    const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k)));
    return 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')';
  };
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, s = '';
  const nokta = q => {
    const X = (q[0] - q[2]) * .866, Y = (q[0] + q[2]) * .5 - q[1];
    if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
    return X.toFixed(2) + ',' + Y.toFixed(2);
  };
  for (const [ax, ay, az, bx, by, bz, renk] of kutular) {
    const yuz = [[[ax, by, az], [bx, by, az], [bx, by, bz], [ax, by, bz]], [[bx, by, az], [bx, by, bz], [bx, ay, bz], [bx, ay, az]], [[ax, by, bz], [bx, by, bz], [bx, ay, bz], [ax, ay, bz]]];
    const k = [1.2, .78, 1];
    for (let n = 0; n < 3; n++) { const c = ton(renk, k[n]); s += '<polygon points="' + yuz[n].map(nokta).join(' ') + '" fill="' + c + '" stroke="' + c + '" stroke-width=".12" stroke-linejoin="round"/>'; }
  }
  const w = x1 - x0, h = y1 - y0, m = Math.max(w, h), px = (m - w) / 2 + .3, py = (m - h) / 2 + .3;
  return '<svg viewBox="' + (x0 - px).toFixed(2) + ' ' + (y0 - py).toFixed(2) + ' ' + (m + .6).toFixed(2) + ' ' + (m + .6).toFixed(2) + '" aria-hidden="true">' + s + '</svg>';
}
const S_KUM = '#ead49c', S_TOPRAK = '#84603f', S_CIM = '#6fae4a', S_SU = '#3fa9d8', S_TURUNCU = '#f08a32', S_KIRMIZI = '#d6492f', S_SIYAH = '#22262a', S_ODUN = '#7a573a';
const SIMGE = {
  // 1.5: yıldırım aracı (kara bulut, kırık sarı çizgi), fırtına (kara bulut, eğik yağmur), yıldırım camı (kumdaki cam)
  simsek: [[0, 3.6, 1, 4, 4.6, 3, '#5d6372'], [.8, 4.6, 1.3, 3.2, 5.2, 2.7, '#6d7383'], [2, 2.6, 1.8, 2.7, 3.6, 2.2, '#ffd84a'], [1.3, 1.6, 1.8, 2.5, 2.6, 2.2, '#ffe066'], [1.5, .2, 1.8, 2.1, 1.7, 2.2, '#ffd84a']],
  firtina: [[.3, 1.5, 1.9, .75, 2.4, 2.35, '#7fb2d6'], [1.6, .3, 1.9, 2.05, 1.2, 2.35, '#7fb2d6'], [2.9, 1.4, 1.9, 3.35, 2.3, 2.35, '#7fb2d6'], [0, 3.2, 1, 4, 4.4, 3, '#4f5565'], [.9, 4.4, 1.3, 3, 5.1, 2.7, '#5f6575']],
  fulgurit: [[0, 0, 0, 4, 1.2, 4, S_KUM], [1.4, 1.2, 1.4, 2.6, 2.6, 2.6, '#cfe6ea'], [1.7, 2.6, 1.7, 2.3, 3.4, 2.3, '#e4f2f4']],
  // 1.6: martı, deniz kaplumbağası, sincap, palamut
  sincap: [[.9, 0, 1.4, 1.3, .5, 1.7, '#8a4a22'], [.9, 0, 2.3, 1.3, .5, 2.6, '#8a4a22'], [.6, .4, 1.3, 2.4, 1.6, 2.7, '#b25c2c'], [2, .6, 1.5, 2.6, 1.4, 2.5, '#ecd6b4'], [2.1, 1.4, 1.4, 3.1, 2.3, 2.6, '#b25c2c'], [3.1, 1.6, 1.8, 3.5, 1.95, 2.2, '#b25c2c'],
    [2.3, 2.3, 1.5, 2.55, 2.9, 1.7, '#8a4a22'], [2.3, 2.3, 2.3, 2.55, 2.9, 2.5, '#8a4a22'], [2.85, 1.95, 1.38, 3, 2.1, 1.4, '#1c1a1e'], [-.3, .8, 1.5, .7, 2, 2.5, '#b25c2c'], [-.4, 2, 1.45, .6, 3.4, 2.55, '#c26a36'], [.4, 3.1, 1.5, 1.2, 3.8, 2.5, '#8a4a22']],
  palamut: [[0, 0, 0, 4, .9, 4, S_TOPRAK], [0, .9, 0, 4, 1.2, 4, S_CIM], [1.3, 1.2, 1.3, 2.7, 3, 2.7, '#966230'], [1.1, 3, 1.1, 2.9, 3.6, 2.9, '#684e30'], [1.85, 3.6, 1.85, 2.15, 4.1, 2.15, '#684e30']],
  // 1.6: mektup (zarf), gece bekçisi (fener)
  mektup: [[.4, 0, 1, 3.6, 2.4, 1.3, '#f6f2e6'], [.4, 1.3, 1.02, 2, 2.4, 1.32, '#e2dccb'], [2, 1.3, 1.02, 3.6, 2.4, 1.32, '#e2dccb'], [1.6, 1.15, .98, 2.4, 1.75, 1.02, '#d6492f']],
  bekci: [[1.7, 0, 1.7, 2.3, .3, 2.3, '#46464c'], [1.4, .3, 1.4, 2.6, .5, 2.6, '#46464c'], [1.5, .5, 1.5, 2.5, 2.3, 2.5, '#ffd86a'], [1.4, 2.3, 1.4, 2.6, 2.5, 2.6, '#46464c'], [1.85, 2.5, 1.85, 2.15, 3.3, 2.15, '#46464c'], [1.75, 1, 1.75, 2.25, 1.9, 2.25, '#fff2c2']],
  // 1.6: martı, deniz kaplumbağası (devam)
  marti: [[1.6, 0, 1.85, 1.75, .9, 2, '#e8a28e'], [2.1, 0, 1.85, 2.25, .9, 2, '#e8a28e'], [.6, .9, 1.4, 3, 2.1, 2.6, '#f6f6f2'], [.3, 1.5, 1.35, 2.6, 2.25, 2.65, '#aab2bc'], [0, 1.7, 1.6, .5, 2.15, 2.4, '#2e2e34'],
    [2.5, 2.1, 1.55, 3.4, 3, 2.45, '#f6f6f2'], [3.4, 2.35, 1.85, 4.1, 2.6, 2.15, '#f0c040'], [3.75, 2.22, 1.85, 3.9, 2.36, 2.15, '#d6492f'], [3.1, 2.6, 1.53, 3.25, 2.75, 1.56, '#1c1a1e']],
  kaplumbaga: [[0, 0, 0, 4.2, .4, 4.2, S_KUM], [2.4, .4, .1, 3.4, .7, 1, '#7a8a66'], [2.4, .4, 3.2, 3.4, .7, 4.1, '#7a8a66'], [.3, .4, .8, .9, .65, 1.4, '#7a8a66'], [.3, .4, 2.8, .9, .65, 3.4, '#7a8a66'],
    [.6, .55, .9, 3.2, 1.15, 3.3, '#6a5e38'], [.9, 1.15, 1.2, 2.9, 1.75, 3, '#8c7a48'], [1.3, 1.75, 1.6, 2.5, 2.05, 2.6, '#a8925a'], [3.2, .65, 1.7, 4, 1.25, 2.5, '#7a8a66'], [3.7, 1, 1.68, 3.85, 1.15, 1.7, '#1c1a1e']],
  // 1.5: ördek, tavşan, kurbağa; cevherler; plaj, mağara, kazma
  ordek: [[0, 0, .4, 4, .45, 3.6, '#6fb7dd'], [.5, .45, 1.1, 3, 1.6, 2.9, '#f4f2ea'], [.7, 1.6, 1.3, 2.4, 1.9, 2.7, '#e2ddd0'], [.15, 1.2, 1.6, .55, 1.9, 2.4, '#e2ddd0'], [2.4, 1.6, 1.6, 2.9, 2.6, 2.4, '#f4f2ea'], [2.3, 2.6, 1.5, 3.4, 3.5, 2.5, '#f4f2ea'], [3.4, 2.8, 1.7, 4.1, 3.1, 2.3, '#f0a030'], [3.15, 3.05, 1.44, 3.35, 3.25, 1.5, '#1c1a1e']],
  tavsan: [[.8, 0, 1.2, 2, .3, 1.6, '#86623f'], [.8, 0, 2.4, 2, .3, 2.8, '#86623f'], [.6, .3, 1.2, 2.3, 1.9, 2.8, '#9c7654'], [2, .3, 1.4, 2.9, 1.6, 2.6, '#9c7654'], [2.6, 1.4, 1.4, 3.6, 2.4, 2.6, '#9c7654'], [3.45, 1.55, 1.65, 3.75, 1.95, 2.35, '#efe4d2'], [3.7, 1.85, 1.9, 3.8, 2, 2.1, '#e4929c'], [3.3, 1.95, 1.36, 3.45, 2.15, 1.42, '#1c1a1e'],
    [2.7, 2.4, 1.45, 3, 4.3, 1.85, '#9c7654'], [2.7, 2.4, 2.15, 3, 4.3, 2.55, '#9c7654'], [2.98, 2.6, 1.55, 3.02, 4.1, 1.75, '#e4a2aa'], [.2, 1.1, 1.7, .6, 1.6, 2.3, '#f4ece0']],
  kurbaga: [[.6, 0, .5, 1.8, .7, 1.1, '#4e8a34'], [.6, 0, 2.9, 1.8, .7, 3.5, '#4e8a34'], [.8, .4, 1, 3, 1.5, 3, '#62a040'], [2.6, .6, 1.2, 3.6, 1.5, 2.8, '#62a040'], [2.4, .3, 1.3, 3.5, .6, 2.7, '#d2dc9e'], [3, 0, 1.1, 3.6, .4, 1.5, '#4e8a34'], [3, 0, 2.5, 3.6, .4, 2.9, '#4e8a34'],
    [2.7, 1.5, 1.1, 3.2, 2, 1.6, '#e8dc78'], [2.7, 1.5, 2.4, 3.2, 2, 2.9, '#e8dc78'], [3.15, 1.62, 1.2, 3.24, 1.9, 1.5, '#1c1a1e'], [3.15, 1.62, 2.5, 3.24, 1.9, 2.8, '#1c1a1e']],
  komur: [[1, 0, 1, 3, 1.6, 3, '#2e2c2e'], [1.4, 1.6, 1.3, 2.6, 2.4, 2.6, '#3a383a'], [1.2, .6, .98, 1.8, 1.1, 1, '#5a585c'], [2.2, 1.7, 1.28, 2.5, 2, 1.3, '#5a585c']],
  demir: [[.6, 0, 1.2, 3.4, .9, 2.8, '#a9adb4'], [.9, .9, 1.4, 3.1, 1.3, 2.6, '#cdd0d6'], [.6, 0, 1.18, 3.4, .9, 1.2, '#8d9198']],
  altin: [[.6, 0, 1.2, 3.4, .9, 2.8, '#e2ae2a'], [.9, .9, 1.4, 3.1, 1.3, 2.6, '#f6d65c'], [.6, 0, 1.18, 3.4, .9, 1.2, '#c8941c']],
  kristal: [[1.4, 0, 1.4, 2.6, 2.8, 2.6, '#8fd0ea'], [1.6, 2.8, 1.6, 2.4, 3.6, 2.4, '#c4e8f6'], [.6, 0, 2, 1.4, 1.8, 2.8, '#76bede'], [2.6, 0, 1.2, 3.3, 1.5, 1.9, '#76bede'], [1.5, .2, 1.38, 1.8, 2.4, 1.4, '#dff4fb']],
  plaj: [[0, 0, 0, 4, .6, 2.8, '#e8d29c'], [0, 0, 2.8, 4, .45, 4, '#6fb7dd'], [1.9, .6, 1.9, 2.1, 3.6, 2.1, '#8a6a4a'], [.5, 3.4, .5, 3.5, 3.85, 3.5, '#e65a4a'], [1.5, 3.42, .5, 2.5, 3.9, 3.5, '#f6f2ea'], [2.6, .6, .5, 3.6, .75, 1.3, '#4f8fd0']],
  magara: [[0, 0, .5, 4, 4, 3.5, '#8a8c93'], [0, 4, .5, 4, 4.4, 3.5, '#6fae4a'], [1, 0, .48, 3, 2.6, .5, '#25232b'], [1.3, 2.6, .48, 2.7, 3, .5, '#25232b'], [.3, 2.9, .47, .8, 3.4, .5, '#f0c040'], [3.2, 1, .47, 3.6, 1.4, .5, '#8fd0ea'], [3.3, 3, .47, 3.7, 3.3, .5, '#2e2c2e']],
  kazma: [[1.85, 0, 1.85, 2.15, 3.5, 2.15, '#8a6440'], [.3, 3.2, 1.75, 3.7, 3.6, 2.25, '#9a9ea6'], [.1, 2.8, 1.8, .5, 3.3, 2.2, '#9a9ea6'], [3.5, 2.8, 1.8, 3.9, 3.3, 2.2, '#9a9ea6'], [1.7, 3.1, 1.7, 2.3, 3.7, 2.3, '#6d7178']],
  // 1.4: çöken çatı (düşen kiremitler) ve köylülerin su kovası
  cokme: [[.2, 0, .3, 3.8, .55, 3.7, '#9a9da6'], [.5, .55, .8, 1.9, 1.05, 2, '#b9573a'], [2.1, .55, 1.6, 3.4, 1, 2.9, '#c8664a'], [1.3, 1.9, .9, 2.6, 2.35, 2, '#b9573a'], [2.2, 2.9, 1.9, 3.3, 3.3, 2.8, '#c8664a'], [.6, 3, 2.4, 1.5, 3.3, 3.2, '#d9c7b0']],
  kova: [[1.1, 0, 1.1, 2.9, 2.4, 2.9, '#8a6442'], [1, .45, 1, 3, .7, 3, '#5a5d63'], [1, 1.75, 1, 3, 2, 3, '#5a5d63'], [1.3, 2.4, 1.3, 2.7, 2.45, 2.7, '#4fb4de'], [1.05, 2.4, 1.9, 1.2, 3.5, 2.1, '#5a5d63'], [2.8, 2.4, 1.9, 2.95, 3.5, 2.1, '#5a5d63'], [1.05, 3.4, 1.9, 2.95, 3.55, 2.1, '#5a5d63']],
  kum: [[0, 0, 0, 4, 1, 4, S_KUM], [.8, 1, .8, 3.2, 1.9, 3.2, '#e2c98c'], [1.6, 1.9, 1.6, 2.4, 2.6, 2.4, S_KUM]],
  toprak: [[0, 0, 0, 4, 2.1, 4, S_TOPRAK], [0, 2.1, 0, 4, 2.8, 4, S_CIM]],
  tas: [[0, 0, 0, 2.6, 2.2, 2.8, '#9a9da6'], [2.6, 0, .6, 4, 1.3, 3.2, '#878b95'], [.6, 2.2, .6, 2.2, 3, 2.2, '#aeb1b9']],
  kurek: [[1, 0, 1.75, 3, 1.9, 2.25, '#b4bcc6'], [1.7, 1.9, 1.7, 2.3, 5.2, 2.3, '#8a6442'], [1.2, 5.2, 1.7, 2.8, 5.7, 2.3, '#8a6442']],
  su: [[0, 0, 0, 4, 1.7, 4, S_SU], [1.6, 2.7, 1.6, 2.4, 3.6, 2.4, '#7fd0f0']],
  lav: [[0, 0, 0, 4, 1.1, 4, '#c9401a'], [.7, 1.1, .7, 3.3, 1.9, 3.3, '#f0662a'], [1.5, 1.9, 1.5, 2.5, 2.6, 2.5, '#ffd24d']],
  ates: [[.9, 0, .9, 3.1, 1.3, 3.1, '#e2511c'], [1.3, 1.3, 1.3, 2.7, 2.7, 2.7, '#f58a2c'], [1.7, 2.7, 1.7, 2.3, 3.9, 2.3, '#ffd24d']],
  yagmur: [[.5, 1.6, 1.9, .95, 2.5, 2.35, '#4fb4de'], [1.8, .4, 1.9, 2.25, 1.3, 2.35, '#4fb4de'], [3.1, 1.5, 1.9, 3.55, 2.4, 2.35, '#4fb4de'], [0, 3.2, 1, 4, 4.3, 3, '#e4eaf0'], [.9, 4.3, 1.3, 3, 5, 2.7, '#f4f7fa']],
  tohum: [[0, 0, 0, 4, .9, 4, S_TOPRAK], [1.8, .9, 1.8, 2.2, 2.7, 2.2, '#4f9a47'], [.8, 2.3, 1.75, 1.8, 2.7, 2.25, '#7cc254'], [2.2, 2.6, 1.75, 3.2, 3, 2.25, '#7cc254']],
  fidan: [[1.6, 0, 1.6, 2.4, 2, 2.4, S_ODUN], [.3, 2, .3, 3.7, 4.4, 3.7, '#5aa64a'], [1.1, 4.4, 1.1, 2.9, 5.2, 2.9, '#6cb85a']],
  balik: [[0, .7, 1.7, .6, 2.7, 2.3, '#d9601f'], [.6, .9, 1.4, 3.3, 2.5, 2.6, S_TURUNCU], [1.4, 2.5, 1.8, 2.6, 3, 2.2, '#d9601f'], [2.5, 1.7, 2.6, 2.95, 2.15, 2.68, S_SIYAH]],
  yengec: [[.9, .5, 1, 3.1, 1.5, 3, S_KIRMIZI], [0, .9, 2.3, .9, 1.9, 3.3, '#ee8660'], [3.1, .9, 2.3, 4, 1.9, 3.3, '#ee8660'], [1.3, 1.5, 2.4, 1.7, 2.2, 2.8, S_SIYAH], [2.3, 1.5, 2.4, 2.7, 2.2, 2.8, S_SIYAH]],
  kelebek: [[0, 1.5, .9, .5, 1.8, 3.1, '#c9601c'], [.5, 1.5, .9, 1.8, 1.8, 3.1, S_TURUNCU], [1.8, 1.2, .6, 2.2, 1.7, 3.4, '#3a2f2a'], [2.2, 1.5, .9, 3.5, 1.8, 3.1, S_TURUNCU], [3.5, 1.5, .9, 4, 1.8, 3.1, '#c9601c']],
  cicek: [[1.8, 0, 1.8, 2.2, 2.2, 2.2, '#4f9a47'], [1.5, 2.2, .8, 2.5, 2.7, 3.2, '#f08ab0'], [.8, 2.2, 1.5, 3.2, 2.7, 2.5, '#f08ab0'], [1.6, 2.7, 1.6, 2.4, 3.1, 2.4, '#f6cf48']],
  yosun: [[0, 0, 0, 4, .7, 4, S_KUM], [1, .7, 1.6, 1.5, 3.2, 2.1, '#2f8f6c'], [2.5, .7, 2, 3, 2.6, 2.5, '#3aa57c']],
  cam: [[.4, 0, .4, 3.6, 3, 3.6, '#a9dccb'], [1, 3, 1, 2, 3.06, 2, '#e3faf2']],
  bazalt: [[0, 0, 0, 4, 1.8, 4, '#3d3c44'], [1, 1.8, 1, 3, 2.6, 3, '#4a4852']],
  buhar: [[.6, .6, 1.6, 1.8, 1.8, 2.8, '#dfe6ec'], [1.8, 1.6, 1.4, 3.2, 3, 2.8, '#eef2f6'], [1, 3, 1.6, 2.2, 4.1, 2.6, '#f8fafc']],
  kul: [[0, 0, 0, 4, .9, 4, '#a9a6a0'], [1, .9, 1, 3, 1.6, 3, '#bdbab4']],
  dere: [[0, 0, 0, 4, 1.3, 1.5, S_KUM], [0, 0, 1.5, 4, .6, 2.5, S_SU], [0, 0, 2.5, 4, 1.3, 4, S_KUM]],
  bocek: [[0, 0, 0, 4, .8, 4, '#2e4a3a'], [.6, .8, .6, .9, 1.9, .9, '#3f6a45'], [3, .8, 2.6, 3.3, 1.6, 2.9, '#3f6a45'], [1.7, 2.1, 1.7, 2.3, 2.7, 2.3, '#eaff70']],
  safak: [[0, 0, 0, 4, .8, 4, S_SU], [1.2, .8, 1.2, 2.8, 2.4, 2.8, '#ffb23e']],
  yangin: [[1.6, 0, 1.6, 2.4, 1.6, 2.4, '#3a2a22'], [.9, 1.6, .9, 3.1, 2.9, 3.1, '#e2511c'], [1.3, 2.9, 1.3, 2.7, 4, 2.7, '#f58a2c'], [1.7, 4, 1.7, 2.3, 4.9, 2.3, '#ffd24d']],
  yavru: [[.8, 1, 1.9, 1.2, 2.2, 2.3, '#2f78c8'], [1.2, 1.1, 1.6, 2.9, 2.2, 2.5, '#4a90e0'], [2.3, 1.6, 2.5, 2.6, 1.9, 2.56, S_SIYAH]],
};
Object.assign(SIMGE, {
  kar: [[.5, 1.6, 1.9, .95, 2.05, 2.35, '#ffffff'], [1.8, .5, 1.9, 2.25, .95, 2.35, '#ffffff'], [3.1, 1.4, 1.9, 3.55, 1.85, 2.35, '#ffffff'], [0, 3.2, 1, 4, 4.3, 3, '#d3dbe4'], [.9, 4.3, 1.3, 3, 5, 2.7, '#e6ecf2']],
  kus: [[.2, 1.5, 1.7, 1, 1.8, 2.3, '#f0d65a'], [1, 1.1, 1.4, 3, 2.2, 2.6, '#4682d2'], [1.4, 2.2, .7, 2.6, 2.4, 1.5, '#3a6cb4'], [2.6, 1.9, 1.6, 3.5, 2.9, 2.4, '#4682d2'], [3.5, 2.2, 1.85, 3.95, 2.5, 2.15, '#f0b432']],
  koyun: [[.9, 0, 1.3, 1.3, 1.2, 1.7, '#4e423c'], [2.5, 0, 1.3, 2.9, 1.2, 1.7, '#4e423c'], [.6, 1.2, 1, 3.2, 2.9, 3, '#f4f0e6'], [.9, 0, 2.5, 1.3, 1.2, 2.9, '#4e423c'], [2.5, 0, 2.5, 2.9, 1.2, 2.9, '#4e423c'], [3.2, 1.7, 1.5, 4, 2.8, 2.5, '#4e423c']],
  tavuk: [[.5, 2, 1.7, 1, 3, 2.3, '#e0dcd2'], [1.6, 0, 2, 1.8, 1, 2.2, '#f0b432'], [2.2, 0, 2, 2.4, 1, 2.2, '#f0b432'], [1, 1, 1.3, 2.8, 2.3, 2.7, '#f8f6f0'], [2.6, 2.3, 1.6, 3.3, 3.2, 2.4, '#f8f6f0'], [2.8, 3.2, 1.9, 3.2, 3.5, 2.1, '#d6322c'], [3.3, 2.6, 1.85, 3.7, 2.8, 2.15, '#f0b432']],
  koylu: [[1.5, 0, 1.7, 2.5, 1.6, 2.3, '#464c68'], [1.2, 1.6, 1.6, 2.8, 3.4, 2.4, '#c64c44'], [1.5, 3.4, 1.5, 2.5, 4.4, 2.5, '#eec29a'], [1.1, 4.4, 1.1, 2.9, 4.55, 2.9, '#debe6e'], [1.6, 4.55, 1.6, 2.4, 4.9, 2.4, '#debe6e']],
  yonet: [[1.5, 0, 0, 2.5, .6, 1.5, '#3a4046'], [0, 0, 1.5, 1.5, .6, 2.5, '#3a4046'], [1.5, 0, 1.5, 2.5, .6, 2.5, '#3a4046'], [2.5, 0, 1.5, 4, .6, 2.5, '#3a4046'], [1.5, 0, 2.5, 2.5, .6, 4, '#3a4046'], [1.7, .6, 1.7, 2.3, .78, 2.3, '#f0b24a']],
  kartopu: [[0, 0, 0, 4, 1.1, 4, '#dfe7ef'], [.6, 1.1, .6, 3.4, 2, 3.4, '#ffffff'], [1.5, 2, 1.5, 2.5, 2.7, 2.5, '#eef3f8']],
  kazma: [[1.7, 0, 1.7, 2.3, 4.1, 2.3, '#8a6442'], [0, 3.5, 1.6, .7, 4.2, 2.4, '#98a2ae'], [3.3, 3.5, 1.6, 4, 4.2, 2.4, '#98a2ae'], [.4, 4.1, 1.6, 3.6, 4.8, 2.4, '#b9c1cb']],
  blok: [[0, 0, 0, 4, 1.3, 4, '#a84d3d'], [0, 1.3, 0, 4, 1.45, 4, '#d9cfc0'], [0, 1.45, 0, 4, 2.75, 4, '#b4573f'], [0, 2.75, 0, 4, 2.9, 4, '#d9cfc0'], [0, 2.9, 0, 4, 4, 4, '#a84d3d']],
  el: [[1, 0, 1.4, 3, 2.2, 2.6, '#eec29a'], [1, 2.2, 1.4, 1.5, 3.6, 2.6, '#eec29a'], [1.75, 2.2, 1.4, 2.25, 3.9, 2.6, '#eec29a'], [2.5, 2.2, 1.4, 3, 3.6, 2.6, '#eec29a'], [3, .8, 1.4, 3.7, 1.5, 2.6, '#e2b288']],
  havai: [[1.85, 0, 1.85, 2.15, 2.2, 2.15, '#8a6442'], [1.5, 2.2, 1.5, 2.5, 3.8, 2.5, '#d6492f'], [1.75, 3.8, 1.75, 2.25, 4.4, 2.25, '#f6cf48'], [.4, 4.3, 1.9, .7, 4.6, 2.2, '#f6cf48'], [3.3, 4.6, 1.9, 3.6, 4.9, 2.2, '#7cc254'], [3, 3.2, 1.9, 3.3, 3.5, 2.2, '#4fb4de']],
  gokkusagi: [[0, 0, 1.8, .5, 2.2, 2.2, '#e2574c'], [0, 2.2, 1.8, 4, 2.7, 2.2, '#e2574c'], [3.5, 0, 1.8, 4, 2.2, 2.2, '#e2574c'], [.5, 0, 1.8, 1, 1.7, 2.2, '#f6cf48'], [.5, 1.7, 1.8, 3.5, 2.2, 2.2, '#f6cf48'], [3, 0, 1.8, 3.5, 1.7, 2.2, '#f6cf48'], [1, 0, 1.8, 1.5, 1.2, 2.2, '#4fb4de'], [1, 1.2, 1.8, 3, 1.7, 2.2, '#4fb4de'], [2.5, 0, 1.8, 3, 1.2, 2.2, '#4fb4de']],
});
// Yaşam: ekin türleri, ambar, köylü çeşitleri
Object.assign(SIMGE, {
  bugday: [[0, 0, 0, 4, .8, 4, '#6b4a30'], [.6, .8, .8, .9, 3.1, 1.1, '#d9b860'], [1.85, .8, .8, 2.15, 3.5, 1.1, '#d9b860'], [3.1, .8, .8, 3.4, 3, 1.1, '#d9b860'], [.45, 3.1, .65, 1.05, 4, 1.25, '#eccf72'], [1.7, 3.5, .65, 2.3, 4.4, 1.25, '#eccf72'], [2.95, 3, .65, 3.55, 3.9, 1.25, '#eccf72'],
    [.6, .8, 2.9, .9, 2.9, 3.2, '#cfa94f'], [1.85, .8, 2.9, 2.15, 3.3, 3.2, '#cfa94f'], [3.1, .8, 2.9, 3.4, 3.2, 3.2, '#cfa94f'], [.45, 2.9, 2.75, 1.05, 3.8, 3.35, '#e2c262'], [1.7, 3.3, 2.75, 2.3, 4.2, 3.35, '#e2c262'], [2.95, 3.2, 2.75, 3.55, 4.1, 3.35, '#e2c262']],
  havuc: [[1.7, 0, 1.7, 2.3, .9, 2.3, '#de7420'], [1.35, .9, 1.35, 2.65, 2.5, 2.65, '#ec8430'], [1.15, 2.5, 1.85, 1.5, 4, 2.15, '#4f9a47'], [1.85, 2.5, 1.85, 2.15, 4.5, 2.15, '#5aa64a'], [2.5, 2.5, 1.85, 2.85, 4, 2.15, '#4f9a47']],
  balkabagi: [[.5, 0, .5, 3.5, 2.3, 3.5, '#ec8628'], [1.3, 0, .35, 2.7, 2.42, 3.65, '#de7620'], [.35, 0, 1.3, 3.65, 2.42, 2.7, '#de7620'], [1.8, 2.42, 1.8, 2.2, 3, 2.2, '#607a3c']],
  aycicegi: [[1.85, 0, 1.85, 2.15, 2.6, 2.15, '#5aa64a'], [2.15, 1, 1.75, 3.1, 1.3, 2.25, '#4f9a47'], [.8, 2.6, 1.8, 3.2, 4.8, 2.2, '#f6cf48'], [1.45, 3.2, 2.2, 2.55, 4.2, 2.36, '#6c4828']],
  erzak: [[.5, 0, .5, 3.5, 1.7, 3.5, '#b98d5e'], [.3, 1.7, .3, 3.7, 2.05, 3.7, '#946b45'], [.9, 2.05, .9, 2, 2.9, 2, '#ec8628'], [2.1, 2.05, 1.2, 3, 2.7, 2.1, '#e2c262'], [1.2, 2.05, 2.2, 2.1, 2.6, 3.1, '#ec8430'], [2.3, 2.05, 2.3, 3.1, 2.8, 3.1, '#d6492f']],
  erkek: [[1.5, 0, 1.7, 2.5, 1.6, 2.3, '#464c68'], [1.2, 1.6, 1.6, 2.8, 3.4, 2.4, '#4a78c4'], [1.5, 3.4, 1.5, 2.5, 4.4, 2.5, '#eec29a'], [1.1, 4.4, 1.1, 2.9, 4.55, 2.9, '#debe6e'], [1.6, 4.55, 1.6, 2.4, 4.9, 2.4, '#debe6e']],
  kadin: [[1.4, 3.4, 1.35, 2.6, 4.5, 1.6, '#e0b23c'], [1.05, 0, 1.45, 2.95, 1.7, 2.55, '#c64c44'], [1.25, 1.7, 1.6, 2.75, 3.4, 2.4, '#c64c44'], [1.5, 3.4, 1.5, 2.5, 4.4, 2.5, '#eec29a'], [1.4, 4.4, 1.4, 2.6, 4.65, 2.6, '#e0b23c']],
  oglan: [[1.6, 0, 1.8, 2.4, 1, 2.2, '#464c68'], [1.4, 1, 1.7, 2.6, 2.2, 2.3, '#5aa64a'], [1.45, 2.2, 1.45, 2.55, 3.3, 2.55, '#eec29a'], [1.35, 3.3, 1.35, 2.65, 3.55, 2.65, '#c64c44'], [1.6, 3.3, 2.65, 2.4, 3.42, 3, '#b0443c']],
  kiz: [[1.05, 2.5, 1.8, 1.45, 3.2, 2.2, '#6a4a32'], [1.3, 0, 1.55, 2.7, 1.1, 2.45, '#d86a8a'], [1.45, 1.1, 1.7, 2.55, 2.2, 2.3, '#d86a8a'], [1.45, 2.2, 1.45, 2.55, 3.3, 2.55, '#eec29a'], [1.35, 3.3, 1.35, 2.65, 3.5, 2.65, '#6a4a32'], [2.55, 2.5, 1.8, 2.95, 3.2, 2.2, '#6a4a32']],
});
SIMGE.ekin = SIMGE.bugday;
// 1.1: inek, at, kedi, süt güğümü, ahır
Object.assign(SIMGE, {
  inek: [[.6, 1.2, .9, 3.2, 2.6, 3.1, '#ecebe6'], [1.1, 2.6, .9, 2.1, 2.62, 2.2, '#2a2628'], [.6, 1.6, .89, 1.4, 2.3, .9, '#2a2628'], [3.2, 1.9, 1.3, 4.1, 3, 2.7, '#ecebe6'], [3.8, 1.9, 1.5, 4.25, 2.4, 2.5, '#e8bab2'], [3.3, 3, 1.4, 3.5, 3.4, 1.6, '#e8e0c8'], [3.3, 3, 2.4, 3.5, 3.4, 2.6, '#e8e0c8'],
    [.8, 0, 1, 1.2, 1.2, 1.4, '#ecebe6'], [2.6, 0, 1, 3, 1.2, 1.4, '#ecebe6'], [.8, 0, 2.6, 1.2, 1.2, 3, '#ecebe6'], [2.6, 0, 2.6, 3, 1.2, 3, '#ecebe6'], [1.6, .9, 1.6, 2.2, 1.2, 2.4, '#e8bab2']],
  at: [[.7, 1.6, 1.5, 3.1, 2.7, 2.5, '#7c4e2e'], [2.8, 2.4, 1.6, 3.6, 3.8, 2.4, '#7c4e2e'], [3.1, 3.5, 1.65, 4.3, 4.1, 2.35, '#7c4e2e'], [2.7, 2.7, 1.9, 3, 4.1, 2.1, '#241e1c'], [.2, 1.4, 1.9, .7, 2.6, 2.1, '#241e1c'],
    [.9, 0, 1.6, 1.25, 1.7, 1.95, '#7c4e2e'], [2.5, 0, 1.6, 2.85, 1.7, 1.95, '#7c4e2e'], [.9, 0, 2.05, 1.25, 1.7, 2.4, '#6a4228'], [2.5, 0, 2.05, 2.85, 1.7, 2.4, '#6a4228']],
  kedi: [[.9, .9, 1.5, 2.6, 1.9, 2.5, '#e28c3c'], [2.4, 1.6, 1.45, 3.4, 2.6, 2.55, '#e28c3c'], [2.5, 2.6, 1.5, 2.8, 3, 1.8, '#e28c3c'], [3, 2.6, 2.2, 3.3, 3, 2.5, '#e28c3c'], [3.3, 1.9, 1.6, 3.42, 2.1, 2.4, '#f6e2c4'],
    [1, 0, 1.6, 1.3, .9, 1.9, '#e28c3c'], [2.2, 0, 1.6, 2.5, .9, 1.9, '#e28c3c'], [1, 0, 2.1, 1.3, .9, 2.4, '#e28c3c'], [2.2, 0, 2.1, 2.5, .9, 2.4, '#e28c3c'], [.3, 1.7, 1.85, .9, 1.95, 2.15, '#b4602a'], [.2, 1.9, 1.85, .45, 3, 2.15, '#b4602a']],
  sut: [[1.1, 0, 1.1, 2.9, 2.6, 2.9, '#c8ccd2'], [1.4, 2.6, 1.4, 2.6, 3.2, 2.6, '#b4b8c0'], [1.2, 3.2, 1.2, 2.8, 3.4, 2.8, '#9aa0a8'], [1.5, 3.3, 1.5, 2.5, 3.32, 2.5, '#fbfbf8'], [1.1, 1.2, .95, 2.9, 1.5, 1.1, '#9aa0a8']],
  ahir: [[.3, 0, .6, 3.7, 2.2, 3.4, '#a8433a'], [1.4, 0, .55, 2.6, 1.5, .6, '#3a2a20'], [1.3, 1.5, .52, 2.7, 1.62, .6, '#f1ede4'], [.1, 2.2, .4, 3.9, 2.7, 3.6, '#7a5236'], [.1, 2.7, 1, 3.9, 3.2, 3, '#7a5236'], [.1, 3.2, 1.6, 3.9, 3.6, 2.4, '#7a5236'], [.3, 0, .55, .5, 2.2, .6, '#f1ede4'], [3.5, 0, .55, 3.7, 2.2, .6, '#f1ede4']],
});
// 1.2: ekmek, sütlaç, pasta, bal, akçe, şölen
Object.assign(SIMGE, {
  ekmek: [[.6, 0, 1.2, 3.4, 1.3, 2.8, '#c98a46'], [.9, 1.3, 1.4, 3.1, 1.7, 2.6, '#d89a52'], [1.2, 1.7, 1.6, 2.8, 1.85, 2.4, '#e2aa60'], [1.1, 1.72, 1.5, 1.3, 1.9, 2.5, '#f3d9a4'], [1.9, 1.72, 1.5, 2.1, 1.9, 2.5, '#f3d9a4'], [2.6, 1.6, 1.5, 2.8, 1.8, 2.5, '#f3d9a4']],
  sutlac: [[.9, 0, .9, 3.1, 1.4, 3.1, '#f1ede4'], [.8, 1.4, .8, 3.2, 1.6, 3.2, '#e2dccd'], [1, 1.6, 1, 3, 1.7, 3, '#f6e6c4'], [1.3, 1.7, 1.3, 1.9, 1.75, 1.9, '#c8823c'], [2.2, 1.7, 2, 2.7, 1.75, 2.6, '#c8823c'], [1.5, 1.7, 2.4, 1.8, 1.75, 2.7, '#b8722e']],
  pasta: [[.6, 0, .6, 3.4, .2, 3.4, '#f1ede4'], [.9, .2, .9, 3.1, 1.6, 3.1, '#ecc88e'], [.85, .85, .85, 3.15, 1, 3.15, '#fbf4ec'], [.85, 1.6, .85, 3.15, 1.8, 3.15, '#fdf8f2'],
    [1.2, 1.8, 1.2, 1.6, 2.2, 1.6, '#d8433b'], [2.4, 1.8, 1.3, 2.8, 2.2, 1.7, '#d8433b'], [1.8, 1.8, 2.4, 2.2, 2.2, 2.8, '#d8433b'], [1.9, 1.8, 1.9, 2.1, 2.8, 2.1, '#7fa4de'], [1.92, 2.8, 1.92, 2.08, 3.1, 2.08, '#ffb23e']],
  bal: [[1, 0, 1, 3, 2.4, 3, '#e8a62a'], [.9, 2.4, .9, 3.1, 2.8, 3.1, '#c94f4f'], [1, .8, .98, 3, 1.6, 1, '#f6e6c4'], [1.3, .3, .97, 1.6, 2.2, .99, '#f6c860']],
  akce: [[1, 0, 1, 3, .4, 3, '#d9a441'], [1.1, .4, 1.1, 2.9, .8, 2.9, '#e6b84e'], [.9, .8, 1, 2.9, 1.2, 3, '#d9a441'], [1.5, 1.2, 1.5, 2.4, 1.25, 2.4, '#f2d27a']],
  solen: [[.6, 0, .6, 3.4, .2, 3.4, '#f1ede4'], [.9, .2, .9, 3.1, 1.6, 3.1, '#ecc88e'], [.85, 1.6, .85, 3.15, 1.8, 3.15, '#fdf8f2'], [1.9, 1.8, 1.9, 2.1, 2.8, 2.1, '#7fa4de'], [1.92, 2.8, 1.92, 2.08, 3.1, 2.08, '#ffb23e'],
    [.3, 3.1, 1, .6, 3.4, 1.3, '#4f9a47'], [3.1, 2.9, 2, 3.4, 3.2, 2.3, '#3d6ea8'], [1, 3.5, 2.8, 1.3, 3.8, 3.1, '#b07adf'], [2.8, 3.6, .6, 3.1, 3.9, .9, '#d8433b']],
});
// 1.1: buz, kardan adam, kartopu
Object.assign(SIMGE, {
  buz: [[.3, 0, .3, 3.7, 1, 3.7, '#4fa6d6'], [.2, 1, .2, 3.8, 1.5, 3.8, '#cbe8f5'], [1, 1.5, 1.2, 1.4, 1.55, 3, '#f4fbff'], [2.2, 1.5, .6, 2.5, 1.55, 2.2, '#f4fbff']],
  kardanadam: [[.8, 0, .8, 3.2, 2, 3.2, '#f6f9fc'], [1.2, 2, 1.2, 2.8, 3.3, 2.8, '#f6f9fc'], [1.5, 3.3, 1.5, 2.5, 4.2, 2.5, '#f6f9fc'], [1.6, 3.8, 2.4, 2.4, 3.95, 3.3, '#ec7a2a'], [1.3, 3.1, 1.3, 2.7, 3.35, 2.7, '#c8463c'], [1.4, 4.2, 1.4, 2.6, 4.3, 2.6, '#2a2a30'], [1.6, 4.3, 1.6, 2.4, 5, 2.4, '#2a2a30']],
  kartopu: [[1.1, .6, 1.1, 2.9, 2.6, 2.9, '#f6f9fc'], [.8, 1, 1.4, 3.2, 2.2, 2.6, '#eef3f8'], [1.4, .9, .8, 2.6, 2.3, 3.2, '#eef3f8'], [2.4, 2.9, 1.8, 2.7, 3.2, 2.1, '#dce6f0'], [.7, 3.2, 2.3, .95, 3.45, 2.55, '#dce6f0']],
});
// 1.0: köpek, yumurta, yün yumağı, mevsim (sararmış yaprak)
Object.assign(SIMGE, {
  kopek: [[1.1, 0, 1.65, 1.4, 1.2, 1.95, '#966236'], [2.6, 0, 1.65, 2.9, 1.2, 1.95, '#966236'], [.9, 1.1, 1.5, 3.1, 2.1, 2.5, '#966236'], [2.4, 1.3, 1.55, 3.2, 2.5, 2.45, '#e8d0ac'], [2.9, 2, 1.5, 3.9, 2.9, 2.5, '#966236'], [3.6, 2.1, 1.75, 4.2, 2.5, 2.25, '#e8d0ac'], [2.9, 2.2, 1.3, 3.2, 2.9, 1.5, '#4a3020'], [.3, 1.9, 1.85, .9, 2.2, 2.15, '#966236']],
  yumurta: [[1.2, 0, 1.4, 2.8, .25, 2.6, '#b98d5e'], [1.4, .25, 1.55, 2.6, 1.9, 2.45, '#f6efe0'], [1.65, 1.9, 1.75, 2.35, 2.3, 2.25, '#f6efe0']],
  yun: [[.8, 0, .8, 3.2, 2.2, 3.2, '#f4f0e6'], [1.2, 2.2, 1.2, 2.8, 2.5, 2.8, '#ffffff'], [.6, .6, 1.8, .8, 1.6, 2.2, '#e8e2d4'], [3.2, .9, 1.4, 3.6, 1.1, 1.6, '#e8e2d4']],
  mevsim: [[1.8, 0, 1.85, 2.2, 1.6, 2.15, '#7a573a'], [.6, 1.6, 1.2, 3.4, 2.6, 2.8, '#e0862c'], [1.1, 2.6, 1.5, 2.9, 3.4, 2.5, '#d6492f'], [2.6, 1.9, 2.2, 3.7, 2.5, 3, '#f0c04a']],
});
// Alan kopyala: tuğla bir küp ve yanında açık renkli kopyası
SIMGE.alan = [[0, 0, 0, 2.2, 2.2, 2.2, '#b4573f'], [0, 2.2, 0, 2.2, 2.4, 2.2, '#d9cfc0'], [2.6, 0, 2.6, 4.8, 2.2, 4.8, '#eadcb8'], [2.6, 2.2, 2.6, 4.8, 2.4, 4.8, '#f8f1de']];
const EKIN_SIMGE = ['bugday', 'havuc', 'balkabagi', 'aycicegi'], KOYLU_SIMGE = ['erkek', 'kadin', 'oglan', 'kiz'];
const BLOK_SIMGE = [
  [[0, 0, 0, 4, 1.3, 4, '#ad8054'], [0, 1.3, 0, 4, 2.65, 4, '#9c7048'], [0, 2.65, 0, 4, 4, 4, '#ad8054']],
  SIMGE.blok,
  [[0, 0, 0, 4, 1.95, 4, '#9e9e99'], [0, 1.95, 0, 4, 2.05, 4, '#7f7f7c'], [0, 2.05, 0, 4, 4, 4, '#a8a8a3']],
  [[0, 0, 0, 4, 4, 4, '#ede6d6']],
  [[0, 0, 0, 4, 1.4, 4, '#c25c3d'], [0, 1.4, 0, 4, 2.7, 2.9, '#b4502f'], [0, 2.7, 0, 4, 4, 1.8, '#c25c3d']],
  [[0, 0, 0, 4, 1.4, 4, '#d9b860'], [.5, 1.4, .5, 3.5, 2.7, 3.5, '#cfa94f'], [1.1, 2.7, 1.1, 2.9, 3.8, 2.9, '#d9b860']],
  [[0, 0, 0, 4, 4, 3.5, '#bfe0f0'], [0, 0, 3.5, 4, .5, 4, '#6b4a30'], [0, .5, 3.5, .5, 3.5, 4, '#6b4a30'], [3.5, .5, 3.5, 4, 3.5, 4, '#6b4a30'], [1.8, .5, 3.5, 2.2, 3.5, 4, '#6b4a30'], [0, 3.5, 3.5, 4, 4, 4, '#6b4a30']],
  [[0, 0, 0, 4, 4, 4, '#7a573a'], [.8, 4, .8, 3.2, 4.04, 3.2, '#b98d5e'], [1.5, 4.04, 1.5, 2.5, 4.08, 2.5, '#8a6442']],
];
// Eşya simgesi kendi kutularından çıkar: ön yüzü bakana dönük, arkadan öne sıralı
// Blok çeşidinin simgesi: aynı malzemenin simgesi, çeşidin iki tonuyla
function blokSimge(n) {
  const B = BLOK[n];
  if (B.sim) return B.sim;
  if (!B.s) return BLOK_SIMGE[n];
  return BLOK_SIMGE[BLOK.findIndex(q => q.t === B.t)].map((q, k) => [q[0], q[1], q[2], q[3], q[4], q[5], B.s[k & 1]]);
}
function esyaSimge(T) {
  const D = T.en[1];
  return T.kutu.map(q => [q[0], q[1], D - q[5], q[3], q[4], D - q[2], q[6]]).sort((a, b) => (a[0] + a[3] + a[2] + a[5]) / 2 + (a[1] + a[4]) * .7 - (b[0] + b[3] + b[2] + b[5]) / 2 - (b[1] + b[4]) * .7);
}
const simgeOn = {};
function simge(ad) {
  if (simgeOn[ad]) return simgeOn[ad];
  const k = ad.slice(2);
  const kutular = ad[1] !== ':' ? SIMGE[ad] : ad[0] === 'e' ? esyaSimge(ESYA_T[ESYA_NO[k]]) : ad[0] === 'y' ? YAPI_T[YAPI_NO[k]].s : blokSimge(+k);
  return (simgeOn[ad] = kupSimge(kutular));
}
const ARAC_SIMGE = { yapi: 'y:ev', esya: 'e:sandalye' };
const aracSimge = a => simge(ARAC_SIMGE[a.k] || a.k);

const ustEl = document.getElementById('ust'), altEl = document.getElementById('alt'), kumandaEl = document.getElementById('kumanda'), balon = document.getElementById('balon');
const sayacEl = document.getElementById('sayac'), saatEl = document.getElementById('saat'), zamanSimge = document.getElementById('zamanSimge'), kesifSay = document.getElementById('kesifSay');

/* Araç rıhtımı */
{
  // Araçlar gruplarına göre dizilir (sona eklenen araç da kendi grubunda görünür); düğmenin sırası aracın numarasıdır
  for (let gr = 0; gr < GRUP.length; gr++) {
  const ad = document.createElement('div'); ad.className = 'grup-ad'; ad.textContent = GRUP[gr]; ad.id = 'grup' + gr;
  const grupEl = document.createElement('div'); grupEl.className = 'grup'; grupEl.setAttribute('role', 'group'); grupEl.setAttribute('aria-labelledby', ad.id);
  pano.append(ad, grupEl);
  ARAC.forEach((a, n) => {
    if (a.grup !== gr) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'arac'; b.dataset.arac = n;
    b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', a.ad + ' (' + a.tus + '): ' + a.ipucu);
    b.innerHTML = aracSimge(a) + '<kbd aria-hidden="true">' + a.tus + '</kbd>';
    b.addEventListener('click', () => aracSec(n));
    b.addEventListener('pointerenter', () => balonAc(b, n));
    b.addEventListener('pointerleave', balonKapat);
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) balonAc(b, n); });
    b.addEventListener('blur', balonKapat);
    grupEl.appendChild(b);
    aracEl[n] = b;
  });
  }
}
function balonAc(el, n) {
  const a = ARAC[n];
  balon.textContent = '';
  const b = document.createElement('b'), k = document.createElement('kbd'), s = document.createElement('span');
  b.textContent = a.ad; k.textContent = a.tus; b.appendChild(k); s.textContent = a.ipucu;
  balon.append(b, s);
  balon.hidden = false;
  const r = el.getBoundingClientRect(), bw = balon.offsetWidth, bh = balon.offsetHeight, W = pencere.innerWidth, Hh = pencere.innerHeight;
  if (kok.classList.contains('dar')) { balon.style.left = sinirla(r.left + r.width / 2 - bw / 2, 6, W - bw - 6) + 'px'; balon.style.top = Math.max(6, r.top - bh - 8) + 'px'; }
  else { balon.style.left = (pano.getBoundingClientRect().right + 10) + 'px'; balon.style.top = sinirla(r.top + r.height / 2 - bh / 2, 6, Hh - bh - 6) + 'px'; }
}
function balonKapat() { balon.hidden = true; }

/* Çekmece: Blok, Yapı ve Eşya araçlarının çeşitleri */
const cekmeceEl = document.getElementById('cekmece'), cekmeceIc = document.getElementById('cekmeceIc'), parcaEl = document.getElementById('parca');
const elGeriBtn = document.getElementById('elGeri'), elSilBtn = document.getElementById('elSil'), parcaDonBtn = document.getElementById('parcaDon'), catiBtn = document.getElementById('catiBtn');
const blokAlanBtn = document.getElementById('blokAlan'), blokSokBtn = document.getElementById('blokSok'), blokSecBtn = document.getElementById('blokSec');
blokSokBtn.classList.add('tehlikeli');
let cekmeceTur = '';
function cesitler(tur) {
  if (tur === 'blok') return BLOK.map((b, n) => ({ n, ad: b.ad, s: 'b:' + n }));
  if (tur === 'yapi') return YAPI_T.map((y, n) => ({ n, ad: y.ad, s: 'y:' + y.k, eski: y.eski })).filter(c => !c.eski);      // 1.4: eski Büyük ev görünmez
  if (tur === 'ekin') return EKIN_T.map((e, n) => ({ n, ad: e.ad, s: EKIN_SIMGE[n] }));
  if (tur === 'koylu') return KOYLU_CESIT.map((ad, n) => ({ n, ad, s: KOYLU_SIMGE[n] }));
  // Eşyalar başlıklar altında: her başlığın ilk eşyası başlığı da taşır
  const liste = [], konan = new Set();
  for (const [baslik, adlar] of ESYA_GRUP.concat([['Öbür', '']])) {
    const ks = baslik === 'Öbür' ? ESYA_T.filter(e => !e.gizli && !e.yapiya && !e.pazar && !konan.has(e.k)).map(e => e.k) : adlar.split(' ').filter(k => k in ESYA_NO && !pazarKilitli(k));
    ks.forEach((k, sira) => { const n = ESYA_NO[k]; konan.add(k); liste.push({ n, ad: ESYA_T[n].ad, s: 'e:' + k, baslik: sira === 0 ? baslik : '' }); });
  }
  return liste;
}
const cesitSecili = tur => tur === 'blok' ? blokSec : tur === 'yapi' ? yapiSec : tur === 'ekin' ? ekinSec : tur === 'koylu' ? koyluSec : esyaSec;
// Seçili aracın çekmecesi: blok, yapı, eşya, ekin ya da köylü çeşitleri; öbür araçlarda yok
const cekmeceTuru = a => a.tur === 'blok' || a.tur === 'yapi' || a.tur === 'esya' || a.tur === 'ekin' ? a.tur : a.k === 'koylu' ? 'koylu' : '';
function cekmeceCiz() {
  const tur = cekmeceTuru(ARAC[arac]), var_ = tur !== '';
  cekmeceEl.hidden = !var_;
  if (!var_) { cekmeceTur = ''; return; }
  if (cekmeceTur !== tur) {
    cekmeceTur = tur;
    document.getElementById('cekmeceB').textContent = { blok: 'Malzeme', yapi: 'Yapılar', esya: 'Eşyalar', ekin: 'Ne ekilsin', koylu: 'Kim gelsin' }[tur];
    cekmeceIc.textContent = '';
    for (const c of cesitler(tur)) {
      if (c.baslik) { const h = document.createElement('div'); h.className = 'cesit-grup'; h.textContent = c.baslik; cekmeceIc.appendChild(h); }
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'cesit'; b.dataset.n = c.n; b.title = c.ad; b.setAttribute('aria-label', c.ad);
      b.innerHTML = simge(c.s);
      b.addEventListener('click', () => { if (tur === 'blok') blokSec = c.n; else if (tur === 'yapi') yapiSec = c.n; else if (tur === 'ekin') ekinSec = c.n; else if (tur === 'koylu') koyluSec = c.n; else esyaSec = c.n; sesCal('tik', .5); cekmeceCiz(); aracYaz(); });
      cekmeceIc.appendChild(b);
    }
  }
  const sec = cesitSecili(tur);
  for (const b of cekmeceIc.children) if (b.dataset.n !== undefined) b.setAttribute('aria-pressed', +b.dataset.n === sec ? 'true' : 'false');
}
// 1.2: pazardan bir şey alınınca (ya da başka bir dünya açılınca) eşya çekmecesi yeniden dizilir; alınmamış eşya seçili kalmaz
function aracCesitTazele() {
  if (pazarKilitli(ESYA_T[esyaSec].k)) esyaSec = 0;
  cekmeceTur = ''; cekmeceCiz();
}
// Alt şerit: seçili aracın adı (ve çeşidi), ipucu; çevirme ve El düğmeleri
function aracYaz() {
  const a = ARAC[arac], tur = a.tur;
  let ad = a.ad, ipucu = a.ipucu;
  if (tur === 'blok') {
    ad = (sokModu ? 'Sök' : 'Blok') + ': ' + BLOK[blokSec].ad;
    ipucu = damlalik ? 'Malzemesini almak istediğin küpe dokun.'
      : sokModu ? 'Sök modu: tıkla ya da sürükle, küpler kalkar. Çıkmak için X.'
      : BLOK[blokSec].t === KAPI ? 'İki küp yüksekliğinde konur. Kendi karakterinle (Oyna, J) E ya da sağ tıkla açıp kapatırsın; köylüler açıkken de geçemez. Ön yüzü oka bakar; R ile çevir.'
      : BLOK[blokSec].t === MERDIVEN ? 'Merdiven okun gösterdiği yöne doğru iner; R ile çevir. Sürükle: düz sıra. Sağ tık söker.'
      : BLOK[blokSec].yonlu ? 'Sıralar okun gösterdiği yöne doğru iner; R ile çevir. Sürükle: düz sıra. Sağ tık söker.'
      : alanModu ? 'Sürükle: dikdörtgen doldur (döşeme, duvar yüzü). Sağ tık söker, Ctrl+Z geri alır.'
      : 'Tıkla: bir küp. Sürükle: düz sıra, duvar. Sağ tık söker, Ctrl+Z geri alır.';
  }
  else if (tur === 'yapi') ad += ': ' + YAPI_T[yapiSec].ad;
  else if (tur === 'esya') { ad += ': ' + ESYA_T[esyaSec].ad; if (ESYA_T[esyaSec].duvar) ipucu = 'Duvara asılır: bir duvarın yan yüzüne dokun. Sağ tık kaldırır.'; else if (ESYA_T[esyaSec].ust) ipucu = 'Eşya koy. R çevirir. Üstüne mum, vazo, saksı gibi küçük şeyler konabilir.'; else if (ESYA_T[esyaSec].cit !== undefined) ipucu = 'Yan yana konan çitler köşede birleşir. Çit kapısı: Blok aracında; oynarken bir çite E de onu kapı yapar.'; }
  else if (tur === 'ekin') ad += ': ' + EKIN_T[ekinSec].ad;
  else if (a.k === 'koylu') ad += ': ' + KOYLU_CESIT[koyluSec];
  else if (tur === 'el' && eldeki) { ad = 'Elinde: ' + (eldeki.tip === 'esya' ? ESYA_T[eldeki.k].ad : eldeki.tip === 'yapi' ? YAPI_T[eldeki.k].ad : eldeki.c.ben ? 'Karakterin' : ['Köylü', 'Koyun', 'Tavuk'][eldeki.c.tur]); ipucu = 'Bırakmak istediğin yere dokun.'; }
  seciliEl.textContent = ad; ipucuEl.textContent = ipucu; ipucuEl.title = ipucu;
  const tutuyor = tur === 'el' && !!eldeki, doner = tur === 'yapi' || tur === 'esya' || (tur === 'blok' && !!BLOK[blokSec].yonlu) || (tutuyor && eldeki.tip !== 'canli'), blokta = tur === 'blok';
  parcaEl.hidden = !(doner || tutuyor || blokta);
  parcaDonBtn.hidden = !doner; elGeriBtn.hidden = !tutuyor; elSilBtn.hidden = !tutuyor;
  blokAlanBtn.hidden = blokSokBtn.hidden = blokSecBtn.hidden = !blokta;
  blokAlanBtn.setAttribute('aria-pressed', alanModu ? 'true' : 'false'); blokSokBtn.setAttribute('aria-pressed', sokModu ? 'true' : 'false'); blokSecBtn.setAttribute('aria-pressed', damlalik ? 'true' : 'false');
  boslukOlc();
}
const elYaz = aracYaz;
parcaDonBtn.addEventListener('click', parcaDon);
blokAlanBtn.addEventListener('click', () => alanAyarla(!alanModu));
blokSokBtn.addEventListener('click', () => sokAyarla(!sokModu));
blokSecBtn.addEventListener('click', () => { damlalik = !damlalik; sesCal('tik', .5); aracYaz(); });
elGeriBtn.addEventListener('click', () => { elGeriKoy(); });
elSilBtn.addEventListener('click', elSil);
function catiAyarla(v, sessiz) {
  catiGizli = !!v; kirli = true;
  catiBtn.setAttribute('aria-pressed', catiGizli ? 'true' : 'false');
  document.getElementById('catiGizli').checked = catiGizli;
  if (!sessiz) { sesCal('tik', .5); bildir(catiGizli ? 'Çatılar gizlendi: evlerin içini görebilir, döşeyebilirsin.' : 'Çatılar yerinde.'); }
}
catiBtn.addEventListener('click', () => catiAyarla(!catiGizli));
document.getElementById('oynaBtn').addEventListener('click', () => { oyna(); });
document.getElementById('catiGizli').addEventListener('change', e => catiAyarla(e.target.checked));

/* Sayaçlar ve saat */
let sonSayac = '', sonSaat = '', sonGece = -1;
function sayacYaz() {
  const yur = [0, 0, 0, 0, 0, 0, 0, 0];
  let cocuk = 0;
  for (const c of yuruyenler) { if (c.ben) continue; yur[c.tur]++; if (c.tur === Y_KOYLU && c.yas < YAS_ERGEN) cocuk++; }      // oyuncunun karakteri sayılmaz
  const p = [['koylu', yur[0], cocuk ? 'köylü (' + cocuk + ' çocuk)' : 'köylü'], ['erzak', erzak, 'erzak: ambardaki ürün'], ['yun', yunAmbar, 'yün: ambardaki yün (kışın köylülere atkı olur)'], ['sut', sutAmbar, 'süt: ambardaki süt'], ['yumurta', yumurtaAmbar, 'yumurta: ambardaki yumurta'], ['ekmek', ekmekAmbar, 'ekmek: ambardaki ekmek (köy erzaktan önce yer)'], ['sutlac', sutlacAmbar, 'sütlaç'], ['pasta', pastaAmbar, 'pasta (masaya koyarsan şölen olur)'], ['bal', balAmbar, 'bal'], ['akce', akce, 'akçe'], ['komur', komurAmbar, 'kömür'], ['demir', demirAmbar, 'demir'], ['altin', altinAmbar, 'altın'], ['kristal', kristalAmbar, 'kristal'], ['koyun', yur[1], 'koyun'], ['tavuk', yur[2], 'tavuk'], ['inek', yur[4], 'inek'], ['at', yur[5], 'at'], ['tavsan', yur[7], 'tavşan'], ['ordek', ordekler.length, 'ördek', 1], ['balik', baliklar.length, 'balık'], ['yengec', yengecler.length, 'yengeç', 1], ['kus', kuslar.length, 'kuş', 1], ['kelebek', kelebekler.length, 'kelebek', 1], ['fidan', agaclar.length, 'ağaç', 1], ['cicek', sayCicek, 'çiçek', 1]].filter(x => x[1] > 0);
  const anahtar = p.map(x => x[0] + x[1]).join() + cocuk;
  if (anahtar === sonSayac) return;
  sonSayac = anahtar;
  sayacEl.innerHTML = p.length ? p.map(x => '<span' + (x[3] ? ' class="ikincil"' : '') + ' title="' + x[1] + ' ' + x[2] + '">' + simge(x[0]) + x[1] + '</span>').join('') : '<span class="bos">Henüz canlı yok</span>';
  sayacEl.setAttribute('aria-label', p.length ? p.map(x => x[1] + ' ' + x[2]).join(', ') : 'Henüz canlı yok');
}
const saatYazi = v => { const d_ = Math.round(v * 24 * 60) % 1440; return String((d_ / 60) | 0).padStart(2, '0') + '.' + String(d_ % 60).padStart(2, '0'); };
const saatAdi = s => s < 5.5 ? 'Gece' : s < 7.5 ? 'Şafak' : s < 11.5 ? 'Sabah' : s < 14.5 ? 'Öğle' : s < 18.7 ? 'Öğleden sonra' : s < 20.5 ? 'Gün batımı' : 'Gece';
let sonMevsimYazi = '';
function saatYaz() {
  const y = saatYazi(Math.floor(gun * 144) / 144);       // on dakikalık adımlarla
  if (y !== sonSaat) { sonSaat = y; saatEl.textContent = y; }
  if (MEVSIM_AD[mevsim] !== sonMevsimYazi) { sonMevsimYazi = MEVSIM_AD[mevsim]; mevsimCipEl.textContent = sonMevsimYazi; }
  const g_ = gece > .5 ? 1 : 0;
  if (g_ !== sonGece) {
    sonGece = g_;
    zamanSimge.innerHTML = g_ ? '<path d="M14.6 11.2A6.2 6.2 0 0 1 6.8 3.4a6.2 6.2 0 1 0 7.8 7.8z"/>' : '<circle cx="9" cy="9" r="3.3"/><path d="M9 1.6v1.8M9 14.6v1.8M1.6 9h1.8M14.6 9h1.8M3.8 3.8l1.3 1.3M12.9 12.9l1.3 1.3M3.8 14.2l1.3-1.3M12.9 5.1l1.3-1.3"/>';
  }
  if (acikPanel === 'zaman') zamanPanelYaz();
}

/* Paneller */
const PANEL = { dunyalar: document.getElementById('dunyaBtn'), zaman: document.getElementById('zamanBtn'), kesifler: document.getElementById('kesifBtn'), ayar: document.getElementById('ayarBtn') };
let acikPanel = null;
function panelKapat() {
  if (!acikPanel) return;
  document.getElementById(acikPanel).hidden = true;
  PANEL[acikPanel].setAttribute('aria-expanded', 'false');
  if (acikPanel === 'dunyalar') silSifirla();
  if (acikPanel === 'kesifler') yeniKesif.clear();
  acikPanel = null;
}
function panelAc(ad) {
  if (acikPanel === ad) { panelKapat(); return; }
  panelKapat();
  acikPanel = ad;
  document.getElementById(ad).hidden = false;
  PANEL[ad].setAttribute('aria-expanded', 'true');
  if (ad === 'dunyalar') { resimIste = true; dunyaListele(); }
  else if (ad === 'zaman') zamanPanelYaz();
  else if (ad === 'kesifler') kesifCiz();
  else ayarYaz();
}
for (const ad of Object.keys(PANEL)) PANEL[ad].addEventListener('click', e => {
  panelAc(ad);
  // Klavyeyle açıldıysa odak panele geçsin
  if (e.detail === 0 && acikPanel === ad) document.getElementById(ad).querySelector('.panel-kapat').focus();
});
for (const b of document.querySelectorAll('.panel-kapat')) b.addEventListener('click', () => { const t = acikPanel && PANEL[acikPanel]; panelKapat(); if (t) t.focus(); });
document.addEventListener('pointerdown', e => { if (acikPanel && !(e.target instanceof Element && e.target.closest('.panel, .durum, .marka'))) panelKapat(); });

/* Dünyalar */
const dunyaListeEl = document.getElementById('dunyaListe'), dunyaAdEl = document.getElementById('dunyaAd'), dunyaAdGir = document.getElementById('dunyaAdGir'), silBtn = document.getElementById('dunyaSil');
let dunyaAdi = 'Dünya 1', fps = 60, silOnay = 0, sonResim = '', resimIste = false;
const temizAd = ad => String(ad == null ? '' : ad).replace(/[^\p{L}\p{N} _-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 28);
function neZaman(z) {
  if (!Number.isFinite(z)) return '';
  const f = Date.now() - z, gun_ = 864e5;
  if (f < 9e4) return 'Az önce';
  if (f < 36e5) return Math.round(f / 6e4) + ' dakika önce';
  if (f < gun_) return Math.round(f / 36e5) + ' saat önce';
  if (f < 30 * gun_) return Math.round(f / gun_) + ' gün önce';
  return new Date(z).toLocaleDateString('tr');
}
function dunyaListele() {
  const adlar = depo.liste();
  if (!adlar.includes(dunyaAdi)) adlar.push(dunyaAdi);
  adlar.sort(adSira);
  dunyaListeEl.textContent = '';
  for (const a of adlar) {
    const acik = a === dunyaAdi;
    let resim = acik ? sonResim : '', alt = acik ? 'Açık' : '';
    if (!acik) { try { const v = JSON.parse(depo.oku(a)); if (v && typeof v.r === 'string' && v.r.startsWith('data:image/')) resim = v.r; alt = neZaman(v && v.z) || 'Kayıtlı'; } catch (_) { alt = 'Açılamıyor'; } }
    const li = document.createElement('li'), b = document.createElement('button'), yz = document.createElement('span'), adi = document.createElement('span'), ay = document.createElement('span');
    b.type = 'button'; b.className = 'dunya-satir'; if (acik) b.setAttribute('aria-current', 'true');
    let gorsel;
    if (resim) { gorsel = document.createElement('img'); gorsel.alt = ''; gorsel.src = resim; if (acik) gorsel.id = 'acikResim'; }
    else { gorsel = document.createElement('span'); gorsel.className = 'resimsiz'; if (acik) gorsel.id = 'acikResim'; }
    adi.className = 'adi'; adi.textContent = a; ay.className = 'alt-yazi'; ay.textContent = alt;
    yz.append(adi, ay); b.append(gorsel, yz);
    if (!acik) b.addEventListener('click', () => { kaydetEs(); dunyaYukle(a); panelKapat(); bildir(a + ' açıldı.'); });
    li.appendChild(b); dunyaListeEl.appendChild(li);
  }
  dunyaAdGir.value = dunyaAdi; dunyaAdEl.textContent = dunyaAdi;
}
function ayarSakla(ad) {
  ad = typeof ad === 'string' && ad ? ad : dunyaAdi;      // 1.6: boy değişirken açılacak dünyanın adı (sayfadaki dünyanın adı değişmez)
  if (uygulama) api.ayar({ dunya: ad, fps });
  else try { localStorage.setItem(AYAR_ANAHTAR, JSON.stringify({ dunya: ad, fps })); } catch (_) {}
}
// 1.6: yeni dünyanın boyu (sınamada açık dünyanınki; sınama başka boy isteyebilir)
const yeniBoy = () => TEST ? (window.__yeniBoy || NX) : YENI_BOY;
// Başka boydaki bir dünyaya geçmeden önce: açık dünyayı bırakıp kaydet
function boyOncesi() { if (kontrol) yonetBitir(); if (eldeki) elGeriKoy(); kaydet(); }
// Adı verilen dünyayı aç; kaydı yoksa ya da bozuksa yeni bir ada kur.
function dunyaYukle(ad) {
  let v = null;
  try { v = JSON.parse(depo.oku(ad)); } catch (_) {}
  if (v && !boyUyar(v)) { boyOncesi(); ayarSakla(ad); boyaGec(kayitBoyu(v), false, { ac: ad }); return; }      // 1.6: başka boyda: sayfa o boyla açılır
  if (kontrol) yonetBitir();
  eldeki = null;
  dunyaAdi = ad;
  if (!yukle(v)) yeniDunya((rnd() * 2 ** 31) | 0);
  else if (evYenilendi) bildir('Bu dünyadaki Büyük evin 1.4’teki hâline getirildi: bir küp yüksek, çatısında iki pencere. Senin değiştirdiklerin yerinde.');      // 1.4
  else if (magaraEklendi) bildir('Bu dünyada adanın altında bir mağara açıldı: ağzı bir yamaçta. Oynarken çantadan Fener’i ve Kazma’yı al.');      // 1.5
  else if (kapiCevrilen) bildir(kapiCevrilen === 1 ? 'Bu dünyadaki süs kapın gerçek kapıya çevrildi: kendi karakterinle E ya da sağ tıkla açılır, sol tıkla kırılır.' : 'Bu dünyadaki ' + kapiCevrilen + ' süs kapısı gerçek kapıya çevrildi: kendi karakterinle E ya da sağ tıkla açılır, sol tıkla kırılır.', 'Kapı');
  sonResim = v && typeof v.r === 'string' ? v.r : '';
  dunyaAcildi();
  ayarSakla(); kaydet();
}
function dunyaAcildi() {
  gecmisSil();
  aracSec(arac); boyAyarla(ARAC[arac].tur === 'blok' ? boyBlok : boy);
  document.getElementById('kendiDon').checked = kendiDon; document.getElementById('zamanAkar').checked = zamanAkar;
  dunyaAdEl.textContent = dunyaAdi; sonSayac = ''; sonSaat = ''; resimIste = true; kesifBasla = performance.now() + 9000;
  try { localStorage.setItem(BOY_ANAHTAR, String(NX)); } catch (_) {}      // 1.6: sayfa bir dahaki açılışta bu boyla kurulur
  if (acikPanel === 'dunyalar') dunyaListele();
}
// Yeni adada kamera köye, evin kapısına doğru döner.
function koyeBak() {
  const r = evimBul() || yapilar.find(q => YAPI_T[q.k].yatak);      // 1.3: önce senin evin
  if (!r) return;
  const on = donYon(r.yon, 0, -1);
  aci = Math.atan2(-on[0], on[1]) + .5; hedefAci = null;
}
function dunyaYeni(bos) {
  if (kontrol) yonetBitir();
  if (eldeki) elGeriKoy();
  kaydet();
  const var_ = depo.liste();
  let n = 1;
  while (var_.includes('Dünya ' + n) || 'Dünya ' + n === dunyaAdi) n++;
  const nb = yeniBoy();
  if (nb !== NX) {      // 1.6: yeni dünya başka boyda: sayfa o boyla açılınca kurulur (ne kurulacağı adreste)
    ayarSakla('Dünya ' + n); boyaGec(nb, false, { yeni: 'Dünya ' + n, bos: bos ? 1 : 0, tohum: (rnd() * 2 ** 31) | 0 }); return;
  }
  dunyaAdi = 'Dünya ' + n;
  if (bos) { bosalt(); gun = .375; olaylar = 0; olaylar2 = 0; olaylar3 = 0; } else yeniDunya((rnd() * 2 ** 31) | 0);
  gorusSifirla(); koyeBak(); sonResim = '';
  dunyaAcildi();
  ayarSakla(); kaydet();
  panelKapat();
  bildir(dunyaAdi + (bos ? ' açıldı: boş bir fanus.' : ' açıldı: yeni bir ada.'));
}
function silSifirla() { silOnay = 0; silBtn.textContent = 'Bu dünyayı sil'; }
document.getElementById('dunyaAda').addEventListener('click', () => dunyaYeni(false));
document.getElementById('dunyaBos').addEventListener('click', () => dunyaYeni(true));
silBtn.addEventListener('click', () => {
  // İki adımlı: ilk tıklama sorar, dört saniye içinde ikincisi siler.
  if (performance.now() > silOnay) { silOnay = performance.now() + 4000; silBtn.textContent = "Silinsin mi? Bir daha bas"; setTimeout(() => { if (silOnay && performance.now() >= silOnay) silSifirla(); }, 4050); return; }
  silSifirla();
  const silinen = dunyaAdi;
  depo.sil(silinen);
  const kalan = depo.liste().filter(a => a !== silinen).sort(adSira);
  dunyaYukle(kalan.length ? kalan[0] : 'Dünya 1');
  bildir(silinen + ' silindi.');
});
function adDegistir() {
  const yeni = temizAd(dunyaAdGir.value);
  if (!yeni) { bildir('Ad harf ya da rakam içermeli.'); dunyaAdGir.value = dunyaAdi; return; }
  if (yeni === dunyaAdi) return;
  if (depo.liste().some(a => a.toLocaleLowerCase('tr') === yeni.toLocaleLowerCase('tr'))) { bildir('Bu adda bir dünya zaten var.'); return; }
  const eski = dunyaAdi;
  dunyaAdi = yeni; kaydetEs(); depo.sil(eski); ayarSakla(); dunyaListele();
  bildir('Adı “' + yeni + '” oldu.');
}
document.getElementById('dunyaAdKaydet').addEventListener('click', adDegistir);
dunyaAdGir.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); adDegistir(); } e.stopPropagation(); if (e.key === 'Escape') panik(); });

/* Günün saati */
const saatKaydir = document.getElementById('saatKaydir'), zamanAkarEl = document.getElementById('zamanAkar');
function zamanPanelYaz() {
  document.getElementById('saatBuyuk').textContent = saatYazi(gun);
  document.getElementById('saatAd').textContent = saatAdi(gun * 24);
  if (document.activeElement !== saatKaydir) saatKaydir.value = String(Math.round(gun * 96) / 4);
  // Mevsim (1.0): adı, sıradakine ne kadar kaldığı, seçili düğme
  document.getElementById('mevsimBuyuk').textContent = MEVSIM_AD[mevsim];
  document.getElementById('mevsimKalan').textContent = mevsimKalanYazi();
  for (const b of mevsimDugme) b.setAttribute('aria-pressed', String(+b.dataset.mevsim === mevsim));
  mevsimAkarEl.checked = mevsimAkar; zamanAkarEl.checked = zamanAkar;
}
const mevsimDugme = [...document.querySelectorAll('[data-mevsim]')], mevsimAkarEl = document.getElementById('mevsimAkar'), mevsimCipEl = document.getElementById('mevsimCip');
function mevsimKalanYazi() {
  if (!mevsimAkar) return 'Mevsim dönmüyor';
  if (!zamanAkar) return 'Zaman durdu';
  const saat = Math.max(1, Math.ceil((MEVSIM_GUN - (mevsimGun % MEVSIM_GUN)) * 24)), s = ['Yaza', 'Sonbahara', 'Kışa', 'İlkbahara'][mevsim];
  return s + ' ' + (saat >= 24 ? ((saat / 24) | 0) + ' gün' + (saat % 24 ? ' ' + (saat % 24) + ' saat' : '') : saat + ' saat');
}
for (const b of mevsimDugme) b.addEventListener('click', () => { mevsimSec(+b.dataset.mevsim); sonSaat = ''; saatYaz(); zamanPanelYaz(); });
mevsimAkarEl.addEventListener('change', () => { mevsimAkar = mevsimAkarEl.checked; zamanPanelYaz(); });
const saatAyarla = s => { gun = ((s / 24) % 1 + 1) % 1; gece = yumusak(.1, -.1, gunesYuksekligi(gun)); sonSaat = ''; saatYaz(); zamanPanelYaz(); };
saatKaydir.addEventListener('input', () => saatAyarla(+saatKaydir.value));
for (const b of document.querySelectorAll('[data-saat]')) b.addEventListener('click', () => { saatAyarla(+b.dataset.saat); saatKaydir.value = b.dataset.saat; });
zamanAkarEl.addEventListener('change', () => { zamanAkar = zamanAkarEl.checked; });

/* Keşifler: fanusta bir şey ilk kez olduğunda deftere yazılır */
const KESIF = [
  { k: K_CIM, s: 'toprak', ad: 'Çimen', yazi: 'Açıkta kalan toprak kendiliğinden yeşerir.', ipucu: 'Toprak dök ve bekle.' },
  { k: K_CICEK, s: 'cicek', ad: 'Çiçek', yazi: 'Tohum toprakta filizlenir, boy atar, çiçek açar.', ipucu: 'Toprağa tohum serp.' },
  { k: K_YOSUN, s: 'yosun', ad: 'Yosun', yazi: 'Su altına düşen tohum yosun olur; balıklar ucunu yer.', ipucu: 'Tohumu suya serp.' },
  { k: K_AGAC, s: 'fidan', ad: 'Ağaç', yazi: 'Fidan birkaç dakikada ağaca dönüşür.', ipucu: 'Fidan dik, büyümesini bekle.' },
  { k: K_DERE, s: 'dere', ad: 'Dere yatağı', yazi: 'Akan su kumu sürükler, zamanla yatağını oyar.', ipucu: 'Yamaçtan aşağı su akıt.' },
  { k: K_CAM, s: 'cam', ad: 'Cam', yazi: 'Lav, değdiği kumu cama çevirir.', ipucu: 'Lavı kumla buluştur.' },
  { k: K_BAZALT, s: 'bazalt', ad: 'Bazalt', yazi: 'Soğuyan lav siyah taşa döner.', ipucu: 'Lavın soğumasını bekle.' },
  { k: K_BUHAR, s: 'buhar', ad: 'Buhar', yazi: 'Lav suya değince taşlaşır, su buhar olup yükselir.', ipucu: 'Lavı suya dök.' },
  { k: K_YAGMUR, s: 'yagmur', ad: 'Yağmur', yazi: 'Buharlaşan su bulutta toplanır, yağmur olup geri düşer.', ipucu: 'Bulut dolunca ne olur?' },
  { k: K_YANGIN, s: 'yangin', ad: 'Yangın', yazi: 'Ateş otu, yaprağı ve odunu sarar. Su ve yağmur söndürür.', ipucu: 'Bir ağacı tutuştur.' },
  { k: K_KUL, s: 'kul', ad: 'Kül', yazi: 'Yanan odun küle, kül de zamanla verimli toprağa döner.', ipucu: 'Yangından geriye ne kalır?' },
  { k: K_URKEK, s: 'yavru', ad: 'Ürkek balıklar', yazi: 'İmleç yaklaşınca balıklar kaçışır.', ipucu: 'İmleci balıklara yaklaştır.' },
  { k: K_YAVRU, s: 'balik', ad: 'Yavru balık', yazi: 'Yosunla karnı doyan balık yavrular.', ipucu: 'Balıkların yosunu eksik olmasın.' },
  { k: K_KISKAC, s: 'yengec', ad: 'Kıskaç', yazi: 'Yengeç, yaklaşana kıskaçlarını kaldırır.', ipucu: 'Bir yengece yaklaş.' },
  { k: K_KELEBEK, s: 'kelebek', ad: 'Kelebek', yazi: 'Çiçekler çoğalınca kelebekler kendiliğinden gelir.', ipucu: 'Bir çiçek bahçesi kur.' },
  { k: K_BOCEK, s: 'bocek', ad: 'Ateş böceği', yazi: 'Gece olunca otların arasında ışıldarlar.', ipucu: 'Geceyi bekle.' },
  { k: K_SAFAK, s: 'safak', ad: 'Şafak', yazi: 'Fanusta bir gece geçti, güneş yeniden doğdu.', ipucu: 'Bir geceyi atlat.' },
  { k: K_EV, s: 'y:ev', ad: 'Yuva', yazi: 'Ev kuruldu. Köylüler gece buraya döner, pencereler ışıldar.', ipucu: 'Yapı aracıyla bir ev ya da kulübe kur.' },
  { k: K_ESYA, s: 'e:koltuk', ad: 'Döşeme', yazi: 'İlk eşya yerinde. Köylüler sandalyeye, banka, koltuğa oturur.', ipucu: 'Eşya aracıyla bir şey koy.' },
  { k: K_SELAM, s: 'koylu', ad: 'Selam', yazi: 'Köylüler imleci görünce el sallar.', ipucu: 'İmleci bir köylüye yaklaştır.' },
  { k: K_UYKU, s: 'e:yatak', ad: 'İyi geceler', yazi: 'Gece olunca köylü evine gidip yatağına yatar.', ipucu: 'Evi olan bir köylüyle geceyi bekle.' },
  { k: K_OLTA, s: 'y:iskele', ad: 'Balıkçı', yazi: 'Köylüler kıyıda ya da iskelenin ucunda olta atar.', ipucu: 'Kıyıya bir iskele kur ve bekle.' },
  { k: K_OTLA, s: 'koyun', ad: 'Otlak', yazi: 'Koyun çimeni yer; yediği yer bir süre çıplak toprak kalır.', ipucu: 'Çimene bir koyun bırak.' },
  { k: K_YONET, s: 'yonet', ad: 'Onun gözünden', yazi: 'Bir canlıyı yönettin: fanus içeriden bambaşka görünür.', ipucu: 'Yönet aracıyla bir canlıya dokun.' },
  { k: K_FENER, s: 'y:fener', ad: 'Deniz feneri', yazi: 'Fener gece yanar, ışığı adanın üstünde döner.', ipucu: 'Bir deniz feneri kur ve geceyi bekle.' },
  { k: K_KAR, s: 'kar', ad: 'Kar', yazi: 'Kar yeri, ağaçları ve çatıları ince bir örtü gibi kaplar; gün ışığında yavaş yavaş erir.', ipucu: 'Kar aracını basılı tut.' },
  { k: K_GOKKUSAGI, s: 'gokkusagi', ad: 'Gökkuşağı', yazi: 'Gündüz yağmur dinince gökte bir kuşak belirir.', ipucu: 'Gündüz yağmurun dinmesini bekle.' },
  { k: K_HAVAI, s: 'havai', ad: 'Şenlik', yazi: 'Havai fişek gökte açıldı.', ipucu: 'Havai fişek aracını dene; gece daha güzel.' },
  { k: K_EKIN, s: 'ekin', ad: 'Tarla', yazi: 'Toprak sürüldü, ekin ekildi. Gündüz boy atar; yağmur yağınca ya da sulayınca çabuk büyür.', ipucu: 'Ekin aracıyla toprağa dokun ya da köylülerin ekmesini bekle.' },
  { k: K_HASAT, s: 'erzak', ad: 'Hasat', yazi: 'Olgun ekin biçildi, ürün ambara girdi. Bebekler için erzak gerekir.', ipucu: 'Ekinin olgunlaşmasını bekle, sonra ona dokun.' },
  { k: K_BEBEK, s: 'oglan', ad: 'Bebek', yazi: 'Aynı evi paylaşan bir erkekle bir kadının çocuğu oldu.', ipucu: 'Bir eve bir erkekle bir kadın yerleştir; ambarda erzak olsun.' },
  { k: K_BUYUDU, s: 'erkek', ad: 'Büyüdü', yazi: 'Çocuk büyüdü: artık o da çalışıyor, kendine bir yuva arıyor.', ipucu: 'Bir çocuğun büyümesini bekle; sekiz dakika kadar sürer.' },
  { k: K_KOPEK, s: 'kopek', ad: 'Can dostu', yazi: 'Bir köpek seni buldu. Peşinden gelir, yanında oturur, sen yatınca o da uzanır.', ipucu: 'Oyna düğmesine bas.' },
  { k: K_YUMURTA, s: 'yumurta', ad: 'Yumurta', yazi: 'Tavuklar yumurtlar. Toplarsan ambara yumurta girer (fırında pasta olur, pazarda satılır); toplamazsan civciv çıkar.', ipucu: 'Tavukların yanında yumurta ara, E ile topla.' },
  { k: K_KIRKIM, s: 'yun', ad: 'Kırkım', yazi: 'Yünlü koyunu kırktın; yünü birkaç dakikada yeniden uzar.', ipucu: 'Yünlü bir koyunun yanına git, E.' },
  { k: K_MEVSIM, s: 'mevsim', ad: 'Mevsimler', yazi: 'Mevsim döndü. Sonbaharda yapraklar sararır, kışın kar yağar ve ekin durur, baharda her yer yeşerir.', ipucu: 'İki gün bekle ya da Saat ve mevsim panelinden mevsim seç.' },
  { k: K_BUZ, s: 'buz', ad: 'Buz', yazi: 'Kışın göl ve deniz kıyısı donar. Buzun üstünde kayarsın; baharda çözülür.', ipucu: 'Kışın kıyıya git.' },
  { k: K_KARDANADAM, s: 'kardanadam', ad: 'Kardan adam', yazi: 'Karla kaplı yerde kardan adam yapılır. Mevsim dönünce erir.', ipucu: 'Kışın karlı bir yerde E.' },
  { k: K_KARTOPU, s: 'kartopu', ad: 'Kartopu', yazi: 'Kartopu değdiği yerde dağılır; köylüler el sallar, çocuklar karşılık verir.', ipucu: 'Çantadan Kartopu’nu seç, sağ tıkla at.' },
  { k: K_SUT, s: 'sut', ad: 'Süt', yazi: 'İnek sağıldı, süt ambara girdi. Sütü üç dakikada yeniden dolar.', ipucu: 'İnek aracıyla bir inek bırak, oynarken yanına gidip E.' },
  { k: K_AT, s: 'at', ad: 'Binicilik', yazi: 'Ata bindin: atla hızlı koşar, yüksek zıplarsın. E ile inersin.', ipucu: 'At aracıyla bir at bırak, oynarken yanına gidip E.' },
  { k: K_KEDI, s: 'kedi', ad: 'Ev kedisi', yazi: 'Evine bir kedi yerleşti. Evinin çevresinde dolaşır, geceleri içeride uyur.', ipucu: 'Bir yatağa yat ya da evinin kapısını kapat: orası evin olur.' },
  { k: K_AHIR, s: 'ahir', ad: 'Ahır', yazi: 'Gece hayvanlar ahıra girip orada uyur, sabah çıkar.', ipucu: 'Yapı aracıyla bir ahır kur, geceyi bekle.' },
  { k: K_EKMEK, s: 'ekmek', ad: 'Ekmek', yazi: 'Fırında ekmek pişti. Köy ekmeği erzaktan önce yer; bir ekmek iki öğün doyurur.', ipucu: 'Bir taş fırın (ya da kuzine) koy, oynarken yanında E.' },
  { k: K_SUTLAC, s: 'sutlac', ad: 'Sütlaç', yazi: 'Fırın sütlacı pişti: erzaktan ve sütten. Pazarda iyi para eder.', ipucu: 'Ambarda erzak ve iki süt varken fırında pişir.' },
  { k: K_PASTA, s: 'pasta', ad: 'Pasta', yazi: 'Pasta pişti: erzaktan, yumurtadan ve sütten. Bir masaya koyarsan şölen olur.', ipucu: 'Ambarda erzak, iki yumurta ve süt varken fırında pişir.' },
  { k: K_SOLEN, s: 'solen', ad: 'Şölen', yazi: 'Köy masanın başında toplandı, pastayı dilim dilim yedi. Herkes tok ve mutlu.', ipucu: 'Pastayı bir masaya koy (E).' },
  { k: K_PAZAR, s: 'akce', ad: 'Pazar', yazi: 'Pazarda alışveriş ettin: ambardakini akçeye satar, akçeyle yalnızca pazarda bulunan eşyaları alırsın.', ipucu: 'Yapı aracıyla bir pazar tezgâhı kur, gündüz önünde E.' },
  { k: K_GRAMOFON, s: 'e:gramofon', ad: 'Gramofon', yazi: 'Plak çaldı, köylüler dansa geldi.', ipucu: 'Pazardan bir gramofon al, koy, yanında E.' },
  { k: K_BAL, s: 'bal', ad: 'Bal', yazi: 'Kovandan bal aldın. Arılar çiçeklerden bal yapar; kışın ve gece dinlenir.', ipucu: 'Pazardan bir arı kovanı al, çiçeklerin yanına koy.' },
  // 1.4
  { k: K_COKME, s: 'cokme', ad: 'Çöken çatı', yazi: 'Duvarlar yanınca çatı havada kalmadı: yere çöktü, kiremitlerin bir kısmı kırıldı.', ipucu: 'Ahşap duvarlı bir evi yak (Ateş aracı).' },
  { k: K_SONDUR, s: 'kova', ad: 'Söndürme', yazi: 'Köylüler kovayla su taşıyıp yangını söndürdü. Yanan tahta kömürleşip yerinde kaldı.', ipucu: 'Köyün yakınında bir yangın çıkar; köylüler suya koşar.' },
  // 1.5
  { k: K_FIRTINA, s: 'firtina', ad: 'Fırtına', yazi: 'Kara bulutlar toplandı: sağanak, gök gürültüsü, şimşek. Lambalar, ateş daha bir parlar.', ipucu: 'Yağmur aracını uzun basılı tut ya da Yıldırım aracıyla (Ş) bir yere dokun.' },
  { k: K_YILDIRIM, s: 'simsek', ad: 'Yıldırım', yazi: 'Yıldırım en yükseğe düştü: ağaç, ot ya da tahta tutuştu. Köylüler kovalarıyla koşar.', ipucu: 'Fırtınada bekle ya da Yıldırım aracıyla bir ağaca dokun.' },
  { k: K_PARATONER, s: 'e:paratoner', ad: 'Paratoner', yazi: 'Yıldırım paratonere düştü: kıvılcımlar toprağa aktı, ev zarar görmedi.', ipucu: 'Eşyalar’dan (Bahçe) bir paratoner koy, yakınına yıldırım düşür.' },
  { k: K_FULGURIT, s: 'fulgurit', ad: 'Yıldırım camı', yazi: 'Kuma düşen yıldırım kumu eritip cama çevirdi.', ipucu: 'Kumsala yıldırım düşür.' },
  { k: K_PLAJ, s: 'plaj', ad: 'Plaj günü', yazi: 'Yazın köylüler kumsala indi: şezlonga uzandı, denize girip yüzdü, havlusunda güneşlendi.', ipucu: 'Yazın açık bir gündüz bekle (kumsalı, denizi olan bir adada).' },
  { k: K_KUMKALE, s: 'e:kumkale', ad: 'Kumdan kale', yazi: 'Bir çocuk kıyıda kumdan kale yaptı. Dalga ya da yağmur onu yıkar; çocuklar yine yapar.', ipucu: 'Yazın çocuklar kumsalda oynar (Eşyalar’da da var).' },
  { k: K_MAGARA, s: 'magara', ad: 'Mağara', yazi: 'Adanın altındaki mağaraya girdin. İçerisi karanlık: elindeki fener ya da koyduğun fenerler aydınlatır.', ipucu: 'Oyna’da yamaçtaki mağara ağzından içeri gir.' },
  { k: K_MADEN, s: 'kazma', ad: 'Maden', yazi: 'Kazmayla cevher çıkardın. Kömür, demir, altın, kristal ambara girer, pazarda akçeye satılır.', ipucu: 'Oynarken çantadan Kazma’yı seç, mağaradaki cevhere üç kez vur.' },
  { k: K_ORDEK, s: 'ordek', ad: 'Ördek ailesi', yazi: 'Ana ördek önde, yavruları arkasında sıra olup yüzdü.', ipucu: 'Ördek aracıyla (Ö) bir göle dokun; gölü olan adaya baharda kendiliğinden de gelir.' },
  { k: K_TAVSAN, s: 'tavsan', ad: 'Havuç hırsızı', yazi: 'Bir tavşan tarladaki havucun yeşilini kemirdi. Köpeği, köylüyü görünce kaçar.', ipucu: 'Havuç ek; tavşan kendiliğinden gelir (ya da Tavşan aracı: S).' },
  { k: K_KURBAGA, s: 'kurbaga', ad: 'Kurbağa', yazi: 'Yağmurda kurbağalar kıyıya çıktı, boğazlarını şişirip vırakladı.', ipucu: 'Bir gölün ya da denizin kıyısına yağmur yağdır.' },
  // 1.6
  { k: K_MARTI, s: 'marti', ad: 'Martı', yazi: 'Bir martı, oltadan çıkan balığı kapıp kaçtı.', ipucu: 'Kumsalı olan bir adada, martıların yakınında balık tut.' },
  { k: K_SINCAP, s: 'sincap', ad: 'Sincap', yazi: 'Bir sincap ağaçtan ağaca atladı. Güzün meşelerin altındaki palamutları toplayıp toprağa gömer.', ipucu: 'Ağaçlı bir adada ağaçların tepesine bak; güzün yere de.' },
  { k: K_PALAMUT, s: 'palamut', ad: 'Unutulan palamut', yazi: 'Sincabın gömüp unuttuğu palamut baharda filizlendi: yerinde bir meşe fidanı var.', ipucu: 'Güzün sincaplar palamut gömer; baharı bekle.' },
  { k: K_MEKTUP, s: 'mektup', ad: 'Mektup', yazi: 'Postacı bir mektubu kutusuna bıraktı; mektubu alan okuyunca sevindi. Kırmızı bayrak kalkıksa kutuda gönderilecek mektup var.', ipucu: 'İki evli bir köyde gündüz postacıyı izle (mavi kasketli).' },
  { k: K_BEKCI, s: 'bekci', ad: 'Gece bekçisi', yazi: 'Bekçi gece yangını gördü, düdüğünü öttürüp köyü uyandırdı. Köylüler kovalarıyla koştu.', ipucu: 'Gece köyün yakınında küçük bir ateş yak (Ateş aracı).' },
  { k: K_BALON, s: 'e:balon', ad: 'Balonla uçuş', yazi: 'Sıcak hava balonuyla adanın üstünde süzüldün. Rüzgâr balonu sürükler; köylüler aşağıdan el sallar.', ipucu: 'Oynarken tepedeki balonun yanına git, E; sonra Boşluk.' },
  { k: K_KAPLUMBAGA, s: 'kaplumbaga', ad: 'Kaplumbağa yavruları', yazi: 'Yaz gecesi bir deniz kaplumbağası kumsala yumurta bıraktı. Gün ağarırken yavrular kumdan çıkıp denize koştu.', ipucu: 'Yazın kumsallı bir adada bir gece geçir, sabahı bekle.' },
];
const bulunan = new Set(), yeniKesif = new Set();
function kesifSayYaz() { kesifSay.textContent = bulunan.size + '/' + KESIF.length; }
let kesifBasla = 0;      // dünya açıldıktan sonraki ilk saniyelerde olanlar keşif sayılmaz
function kesifBak() {
  if (!olaylar && !olaylar2 && !olaylar3) return;
  const o = olaylar, o2 = olaylar2, o3 = olaylar3;
  olaylar = 0; olaylar2 = 0; olaylar3 = 0;
  if (performance.now() < kesifBasla) return;
  let degisti = false;
  for (const e of KESIF) if ((e.k < 32 ? (o >> e.k) & 1 : e.k < 64 ? (o2 >> (e.k - 32)) & 1 : (o3 >> (e.k - 64)) & 1) && !bulunan.has(e.k)) { bulunan.add(e.k); yeniKesif.add(e.k); degisti = true; bildir(e.yazi, 'Yeni keşif: ' + e.ad); }
  if (degisti) { sesCal('kesif', .6); kesifSayYaz(); tercihSakla(); if (acikPanel === 'kesifler') kesifCiz(); }
}
function kesifCiz() {
  const liste = document.getElementById('kesifListe');
  liste.textContent = '';
  for (const e of KESIF) {
    const var_ = bulunan.has(e.k), li = document.createElement('li'), yz = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span');
    li.className = 'kesif' + (var_ ? '' : ' bulunmadi') + (yeniKesif.has(e.k) ? ' yeni' : '');
    li.innerHTML = simge(e.s);
    b.textContent = var_ ? e.ad : 'Henüz bulunmadı'; s.textContent = var_ ? e.yazi : e.ipucu;
    yz.append(b, s); li.appendChild(yz); liste.appendChild(li);
  }
  document.getElementById('kesifCubuk').style.width = (bulunan.size / KESIF.length * 100) + '%';
  document.getElementById('kesifOzet').textContent = bulunan.size === KESIF.length ? 'Hepsini buldun.' : bulunan.size ? KESIF.length + ' keşiften ' + bulunan.size + ' tanesi bulundu. Eğik yazılar ipucu.' : 'Fanusta bir şey ilk kez olduğunda buraya yazılır. Eğik yazılar ipucu.';
}

/* Ayarlar ve tercihler */
const TERCIH_ANAHTAR = 'fanus3b.tercih', SURUM = '1.6.1';
const kaliteSec = document.getElementById('kaliteSec'), hizSec = document.getElementById('hizSec'), odakEl = document.getElementById('odakAcik'), havaEl = document.getElementById('havaAcik'), donEl = document.getElementById('kendiDon'), ustteEl = document.getElementById('ustte');
const modBtn = document.getElementById('modBtn'), kilitBtn = document.getElementById('kilitBtn'), koseBtn = document.getElementById('kose');
let karsilandi = false, gorulenSurum = '';
function tercihSakla() { try { localStorage.setItem(TERCIH_ANAHTAR, JSON.stringify({ kalite, elle: otoKalite ? 0 : 1, odak: odakAcik ? 1 : 0, hava: havaAcik ? 1 : 0, gordu: karsilandi ? 1 : 0, kesif: [...bulunan], ses: sesAcik ? 1 : 0, duzey: sesDuzey, muzik: muzikAcik ? 1 : 0, surum: gorulenSurum, aracsiz: aracGizli ? 1 : 0, goz: elGozler, harita: haritaAcik ? 1 : 0 })); } catch (_) {} }
function tercihOku() {
  try {
    const t = JSON.parse(localStorage.getItem(TERCIH_ANAHTAR));
    if (!t) return;
    if ([0, 1, 2].includes(t.kalite)) kalite = t.kalite;
    otoKalite = !t.elle;
    if ('odak' in t) odakAcik = !!t.odak;
    if ('hava' in t) havaAcik = !!t.hava;
    karsilandi = !!t.gordu;
    sesAcik = !!t.ses; muzikAcik = !!t.muzik;
    if (Number.isFinite(t.duzey)) sesDuzey = sinirla(t.duzey, 0, 1);
    if (typeof t.surum === 'string') gorulenSurum = t.surum;
    if (t.aracsiz) aracGizliAyarla(true, true);
    if (Array.isArray(t.goz)) gozlerAyarla(t.goz);      // köylünün malzeme çubuğundaki on göz
    if ('harita' in t) haritaAcik = !!t.harita;
    if (Array.isArray(t.kesif)) for (const k of t.kesif) if (KESIF.some(e => e.k === k)) bulunan.add(k);
  } catch (_) {}
}
function ayarYaz() {
  for (const b of kaliteSec.children) b.setAttribute('aria-pressed', +b.dataset.v === kalite ? 'true' : 'false');
  for (const b of hizSec.children) b.setAttribute('aria-pressed', +b.dataset.v === fps ? 'true' : 'false');
  odakEl.checked = odakAcik; odakEl.disabled = kalite < 2; havaEl.checked = havaAcik; donEl.checked = kendiDon;
  document.getElementById('catiGizli').checked = catiGizli; sesYaz();
  document.getElementById('surum').textContent = 'Fanus ' + (uygulama && api.baslangic.surum ? api.baslangic.surum : SURUM);
  document.getElementById('kaliteNot').textContent = kalite === 2 ? 'Yüksek: gölge, yumuşak kenar, ışıltı ve odak bulanıklığı.' : kalite === 1 ? 'Orta: gölge ve ışıltı var, odak bulanıklığı yok.' : 'Düşük: gölgesiz ve en hafif çizim. Eski ya da yavaş bilgisayarlar için.';
}
kaliteSec.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; kalite = +b.dataset.v; otoKalite = false; ayarYaz(); tercihSakla(); });
hizSec.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; fps = +b.dataset.v; ayarYaz(); ayarSakla(); });
odakEl.addEventListener('change', () => { odakAcik = odakEl.checked; tercihSakla(); });
havaEl.addEventListener('change', () => { havaAcik = havaEl.checked; tercihSakla(); });
donEl.addEventListener('change', () => { kendiDon = donEl.checked; });

/* Ses düğmesi ve ayarları */
const sesBtn = document.getElementById('sesBtn'), sesSimge = document.getElementById('sesSimge'), sesAcikEl = document.getElementById('sesAcik'), sesDuzeyEl = document.getElementById('sesDuzey'), muzikEl = document.getElementById('muzikAcik');
function sesYaz() {
  sesBtn.setAttribute('aria-pressed', sesAcik ? 'true' : 'false');
  sesBtn.title = sesAcik ? 'Sesi kapat' : 'Sesi aç'; sesBtn.setAttribute('aria-label', sesBtn.title);
  sesSimge.innerHTML = '<path d="M2.5 7v4h2.8L9 14.2V3.8L5.3 7z"/>' + (sesAcik ? '<path d="M11.6 6.6a3.4 3.4 0 0 1 0 4.8M13.6 4.6a6.2 6.2 0 0 1 0 8.8"/>' : '<path d="m12 7 3.6 4M15.6 7 12 11"/>');
  sesAcikEl.checked = sesAcik; sesDuzeyEl.value = String(sesDuzey); muzikEl.checked = muzikAcik;
}
sesBtn.addEventListener('click', () => { sesAyarla(!sesAcik); tercihSakla(); if (sesAcik) { sesCal('kesif', .5); bildir('Ses açık. Düzeyi ve müziği Ayarlar’dan seçebilirsin.'); } });
sesAcikEl.addEventListener('change', () => { sesAyarla(sesAcikEl.checked); tercihSakla(); });
sesDuzeyEl.addEventListener('input', () => { sesDuzeyAyarla(sesDuzeyEl.value); tercihSakla(); });
muzikEl.addEventListener('change', () => { muzikAcik = muzikEl.checked; if (muzikAcik && !sesAcik) sesAyarla(true); tercihSakla(); });

function kilitAyarla(v) {
  if (v && kontrol) yonetBitir();
  kilitli = !!v;
  kok.classList.toggle('kilitli', kilitli);
  basili = ceviri = kaydir = klavyeBasili = false; hedef = null; imlec.var = false;
  panelKapat(); balonKapat();
  bildir(kilitli ? 'Kilitlendi. Açmak için Ctrl+Alt+K ya da görev çubuğundaki Fanus simgesi.' : 'Kilit açıldı.');
}
if (uygulama) {
  ustteEl.addEventListener('change', () => api.ayar({ ustte: ustteEl.checked }));
  modBtn.textContent = masaustu ? 'Normal pencereye geç' : 'Masaüstü moduna geç';
  modBtn.addEventListener('click', () => { kaydetEs(); api.ayar({ mod: masaustu ? 'pencere' : 'masaustu' }); });
  kilitBtn.addEventListener('click', () => api.ayar({ kilit: true }));
  api.dinle(dm => {
    if (!dm) return;
    if ('kilit' in dm && !!dm.kilit !== kilitli) kilitAyarla(dm.kilit);
    if ('ustte' in dm) ustteEl.checked = !!dm.ustte;
    if (dm.aracDegis && !kontrol && !kilitli && !gizli) aracGizliAyarla(!aracGizli);      // Ctrl+Alt+A: pencere odakta olmasa da çalışır
    if ('gorunur' in dm && uyku === !!dm.gorunur) { uyku = !dm.gorunur; if (uyku) { kaydet(); sesSus(); } else sesDon(); arkaPlan(); }
  });
}

/* Arayüzün kapladığı kenarlar: fanus kalan alana ortalanır */
function boslukOlc() {
  const dar = kok.classList.contains('dar'), W = uyg.clientWidth, Hh = uyg.clientHeight;
  if (!W || !Hh) return;
  const km = kumandaEl.getBoundingClientRect(), p = pano.getBoundingClientRect(), yok = aracGizli || !p.width;      // araç şeridi gizli (Tab) ya da o an görünmüyor
  if (dar) {
    bosluk.sol = bosluk.sag = 0;
    bosluk.ust = masaustu ? 2 : ustEl.getBoundingClientRect().bottom - 4;
    bosluk.alt = yok ? (masaustu ? 4 : 40) : Math.max(0, Hh - km.top) + 2;
  } else {
    bosluk.ust = ustEl.getBoundingClientRect().bottom - 6;
    bosluk.alt = yok ? 44 : Math.max(0, Hh - altEl.getBoundingClientRect().top) + 4;
    bosluk.sol = yok ? 14 : p.right + 6; bosluk.sag = yok ? 14 : W >= 1100 ? p.right + 6 : 14;
  }
}
/* Araç şeridini gizle, göster (Tab). Gizliyken araç tuşları çalışmayı sürdürür; seçilen aracın adı kısa bir bildirimle gösterilir. */
function aracGizliAyarla(v, sessiz) {
  aracGizli = !!v;
  kok.classList.toggle('aracsiz', aracGizli);
  aracAcBtn.hidden = !aracGizli;
  balonKapat(); boslukOlc(); kirli = true;
  if (!sessiz) { sesCal('tik', .5); tercihSakla(); bildir(aracGizli ? 'Araçlar gizlendi. Geri getirmek için Tab.' : 'Araçlar yerinde.'); }
}
aracAcBtn.addEventListener('click', () => { aracGizliAyarla(false); try { kanvas.focus({ preventScroll: true }); } catch (_) {} });
document.getElementById('aracGizle').addEventListener('click', () => { aracGizliAyarla(true); try { kanvas.focus({ preventScroll: true }); } catch (_) {} });
try { const ro = new ResizeObserver(boslukOlc); ro.observe(uyg); ro.observe(pano); ro.observe(altEl); ro.observe(ustEl); } catch (_) {}

