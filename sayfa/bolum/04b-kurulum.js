/* ---------- Çizim: programlar, tamponlar, hedefler ---------- */
let pYuz, pYuzG, pKutu, pKutuG, pSu, pSuD, pAg, pToz, pKucult, pSon;
let vaoYuz, vaoCam, vaoSu, vaoDamla, vaoKutuS, vaoKutuD, vaoToz, vaoKubbe, vaoTopuz, vaoTaban, vaoDisk;
let bufYuz, bufCam, bufSu, bufDamla, bufKutuS, bufKutuD, bufToz;
let nKubbe = 0, nTopuz = 0, nTaban = 0, nDisk = 0;
let hacimT = null, golgeFB = null, golgeT = null, golgeBoy = 0;
let gokT = null, gokYuklu = -1;      // 1.5: gün ışığı hacmi (küp küp; mağarada karanlık)
let camR = [.57, .75, .71], tabanR = [.48, .34, .22];
const H = { w: 0, h: 0, ornek: -1, ms: null, coz: null, par: null, su: null, b: [], rb: [], tx: [] };
// Görüntü kalitesi: 2 yüksek (gölge, yumuşak kenar, ışıltı, odak bulanıklığı), 1 orta, 0 düşük
let kalite = 2, odakAcik = true, cokOrnekYok = false;

function derle(tur, kod) {
  const s = gl.createShader(tur);
  gl.shaderSource(s, kod); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('Gölgelendirici derlenemedi: ' + gl.getShaderInfoLog(s));
  return s;
}
function program(vs, fs) {
  const p = gl.createProgram();
  gl.attachShader(p, derle(gl.VERTEX_SHADER, vs)); gl.attachShader(p, derle(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Program bağlanamadı: ' + gl.getProgramInfoLog(p));
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let k = 0; k < n; k++) { const a = gl.getActiveUniform(p, k).name.replace(/\[0\]$/, ''); u[a] = gl.getUniformLocation(p, a); }
  return { p, u };
}
const golgeli = v => v.replace('#version 300 es\n', '#version 300 es\n#define GOLGE\n');

// Bir kesiti eksen çevresinde döndürerek yüzey üretir. pts: [yarıçap, yükseklik]; nrm verilmezse her dilim kendi düz normalini alır.
function donel(pts, dilim, nrm) {
  const v = [];
  for (let k = 0; k + 1 < pts.length; k++) {
    const r0 = pts[k][0], y0 = pts[k][1], r1 = pts[k + 1][0], y1 = pts[k + 1][1];
    let n0, n1;
    if (nrm) { n0 = nrm[k]; n1 = nrm[k + 1]; }
    else { const dr = r1 - r0, dy = y1 - y0, L = Math.hypot(dr, dy) || 1; n0 = n1 = [dy / L, -dr / L]; }
    for (let j = 0; j < dilim; j++) {
      const a0 = j / dilim * 6.283185307, a1 = (j + 1) / dilim * 6.283185307, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const P = (r, y, c, s, n) => [r * c, y, r * s, n[0] * c, n[1], n[0] * s];
      const p00 = P(r0, y0, c0, s0, n0), p01 = P(r0, y0, c1, s1, n0), p10 = P(r1, y1, c0, s0, n1), p11 = P(r1, y1, c1, s1, n1);
      v.push(...p00, ...p10, ...p11, ...p00, ...p11, ...p01);
    }
  }
  return new Float32Array(v);
}
function agVao(veri) {
  const vao = gl.createVertexArray(), buf = gl.createBuffer();
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, veri, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  return vao;
}
function yuzVao() {
  const vao = gl.createVertexArray(), buf = gl.createBuffer();
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.enableVertexAttribArray(0); gl.vertexAttribIPointer(0, 4, gl.UNSIGNED_BYTE, 8, 0); gl.vertexAttribDivisor(0, 1);
  gl.enableVertexAttribArray(1); gl.vertexAttribIPointer(1, 4, gl.UNSIGNED_BYTE, 8, 4); gl.vertexAttribDivisor(1, 1);
  return [vao, buf];
}
function kutuVao() {
  const vao = gl.createVertexArray(), buf = gl.createBuffer();
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  for (let k = 0; k < 4; k++) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 3, gl.FLOAT, false, 56, k * 12); gl.vertexAttribDivisor(k, 1); }
  gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.UNSIGNED_BYTE, true, 56, 48); gl.vertexAttribDivisor(4, 1);
  gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 4, gl.UNSIGNED_BYTE, true, 56, 52); gl.vertexAttribDivisor(5, 1);
  return [vao, buf];
}

function glKur() {
  gl = kanvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false });
  if (!gl) return false;
  pYuz = program(V_YUZ, F_YUZ); pYuzG = program(golgeli(V_YUZ), F_BOS);
  pKutu = program(V_KUTU, F_KUTU); pKutuG = program(golgeli(V_KUTU), F_BOS);
  pSu = program(V_SU, F_SU); pSuD = program(V_SU, F_BOS);
  pAg = program(V_AG, F_AG); pToz = program(V_TOZ, F_TOZ);
  pKucult = program(V_EKRAN, F_KUCULT); pSon = program(V_EKRAN, F_SON);

  [vaoYuz, bufYuz] = yuzVao(); [vaoCam, bufCam] = yuzVao(); [vaoSu, bufSu] = yuzVao(); [vaoDamla, bufDamla] = yuzVao();
  [vaoKutuS, bufKutuS] = kutuVao(); [vaoKutuD, bufKutuD] = kutuVao();
  vaoToz = gl.createVertexArray(); bufToz = gl.createBuffer();
  gl.bindVertexArray(vaoToz); gl.bindBuffer(gl.ARRAY_BUFFER, bufToz);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.vertexAttribDivisor(0, 1);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, 24, 16); gl.vertexAttribDivisor(1, 1);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 24, 20); gl.vertexAttribDivisor(2, 1);

  // Cam kubbe: silindir, üstünde basık yarım küre; tepede cam topuz
  const kp = [[RG, Y0], [RG, Y0 + HC]], kn = [[1, 0], [1, 0]];
  for (let k = 1; k <= 26; k++) {
    const a = k / 26 * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), L = Math.hypot(c / RG, s / RDG);
    kp.push([RG * c, Y0 + HC + RDG * s]); kn.push([c / RG / L, s / RDG / L]);
  }
  let v = donel(kp, 72, kn); vaoKubbe = agVao(v); nKubbe = v.length / 6;
  const tp = [], tn = [], RT = 1.75, ty = Y0 + HC + RDG + RT * .72;
  for (let k = 0; k <= 12; k++) { const a = -Math.PI / 2 + k / 12 * Math.PI; tp.push([RT * Math.cos(a), ty + RT * Math.sin(a)]); tn.push([Math.cos(a), Math.sin(a)]); }
  v = donel(tp, 24, tn); vaoTopuz = agVao(v); nTopuz = v.length / 6;
  // Ahşap taban: iki basamaklı, kenarları pahlı
  v = donel([[0, YB], [RP - .5, YB], [RP, YB + .5], [RP, YM - .6], [RP - .6, YM], [RB + .55, YM], [RB + .55, Y0 - .5], [RB + .1, Y0], [0, Y0]], 72);
  vaoTaban = agVao(v); nTaban = v.length / 6;
  v = donel([[1, 0], [0, 0]], 56); vaoDisk = agVao(v); nDisk = v.length / 6;

  // Işık hacmi: lav, ateş ve ateş böceklerinin çevreye vurduğu ışık (kaba üç boyutlu doku)
  hacimT = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_3D, hacimT);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, HX, HY, HZ, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (const [k, d_] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_3D, k, d_);
  // 1.5: Gün ışığı hacmi: her küpe göğün ne kadar ulaştığı (dünyanın kendi dizilişiyle: x, z, y)
  gokT = gl.createTexture(); gokYuklu = -1;
  gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_3D, gokT);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, NX, NZ, NY, 0, gl.RED, gl.UNSIGNED_BYTE, null);
  for (const [k, d_] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_3D, k, d_);
  gl.activeTexture(gl.TEXTURE0);

  // Bağlam kaybolup geri geldiyse eski bağlamın nesneleri geçersizdir: silmeye çalışma, unut.
  H.tx = []; H.rb = []; H.b = []; H.ms = H.coz = H.par = H.su = null;
  H.w = H.h = 0; H.ornek = -1; golgeBoy = 0; golgeFB = null; golgeT = null; vaoBos = null;
  gl.bindVertexArray(null);
  gl.enable(gl.CULL_FACE);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  kirli = true; hacimKirli = true; yuklenen.yuz = yuklenen.cam = yuklenen.su = yuklenen.damla = yuklenen.kutu = -1;
  return true;
}

function dokuYap(w, h, ic_, bicim, tur, filtre) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, ic_, w, h, 0, bicim, tur, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtre); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtre);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  H.tx.push(t);
  return t;
}
// Çizim hedefleri: çok örnekli sahne (renk + ışıma + derinlik), çözülmüş kopyaları, suyun arka derinliği, ışıltı basamakları
function hedefKur(w, h) {
  const istenen = kalite >= 2 ? 4 : kalite === 1 ? 2 : 0;
  if (w === H.w && h === H.h && H.ornek === istenen) return;
  for (const t of H.tx) gl.deleteTexture(t);
  for (const r of H.rb) gl.deleteRenderbuffer(r);
  for (const f of [H.ms, H.coz, H.par, H.su, ...H.b.map(b => b.f)]) if (f) gl.deleteFramebuffer(f);
  H.tx = []; H.rb = []; H.b = []; H.w = w; H.h = h; H.ornek = istenen;
  const ornek = cokOrnekYok ? 0 : Math.min(istenen, gl.getParameter(gl.MAX_SAMPLES) | 0);
  const rb = bicim => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ornek, bicim, w, h); H.rb.push(r); return r; };
  H.ms = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, H.ms);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rb(gl.RGBA8));
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.RENDERBUFFER, rb(gl.RGBA8));
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb(gl.DEPTH_COMPONENT24));
  gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
  if (ornek > 0 && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { cokOrnekYok = true; H.ornek = -1; hedefKur(w, h); H.ornek = istenen; return; }      // bu ekran kartı çok örnekli hedefi kuramadı: yumuşak kenarsız sürdür
  H.coz = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, H.coz);
  H.cozR = dokuYap(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, H.cozR, 0);
  H.cozD = dokuYap(w, h, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.NEAREST);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, H.cozD, 0);
  H.par = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, H.par);
  H.parR = dokuYap(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, H.parR, 0);
  H.su = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, H.su);
  H.suD = dokuYap(w, h, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.NEAREST);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, H.suD, 0);
  gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
  let bw = w, bh = h;
  for (let k = 0; k < 3; k++) {
    bw = Math.max(2, bw >> 1); bh = Math.max(2, bh >> 1);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    const t = dokuYap(bw, bh, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    H.b.push({ f, t, w: bw, h: bh });
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}
function golgeKur() {
  const boy = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096, (kalite >= 2 ? 2048 : 1024) * (BUYUK ? 1.5 : 1));      // 1.6: büyük fanusta gölge haritası da büyük (küp başına aynı incelik)
  if (golgeFB && golgeBoy === boy) return;
  if (golgeT) gl.deleteTexture(golgeT);
  if (golgeFB) gl.deleteFramebuffer(golgeFB);
  golgeBoy = boy;
  golgeT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, golgeT);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, boy, boy, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  golgeFB = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, golgeFB);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, golgeT, 0);
  gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}
function sahneCoz(derin, parlak) {
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, H.ms);
  gl.readBuffer(gl.COLOR_ATTACHMENT0);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, H.coz);
  gl.blitFramebuffer(0, 0, H.w, H.h, 0, 0, H.w, H.h, gl.COLOR_BUFFER_BIT | (derin ? gl.DEPTH_BUFFER_BIT : 0), gl.NEAREST);
  if (parlak) {
    gl.readBuffer(gl.COLOR_ATTACHMENT1);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, H.par);
    gl.blitFramebuffer(0, 0, H.w, H.h, 0, 0, H.w, H.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.readBuffer(gl.COLOR_ATTACHMENT0);
  }
}

/* Gün ışığı: saate göre güneşin ya da ayın yönü, rengi, göğün rengi */
const IS = { yon: [0, 1, 0], gunes: [1, 1, 1], gok: [.3, .4, .5], yer: [.1, .1, .1], gokUst: [0, 0, 0], gokAlt: [0, 0, 0], gokA: .3, gM: new Float32Array(9), hacim: 1, geceK: 0, gunduz: 1 };
function isikHesapla() {
  const s = gun * 24, yuk = gunesYuksekligi(gun);
  const gunduz = yumusak(-.04, .14, yuk), ton = yumusak(.04, .5, yuk);
  let az, el, guc;
  if (yuk > 0) { az = kar(-2.1, 1.3, (s - 5.5) / 15); el = Math.max(.3, yuk * 1.02); guc = yumusak(0, .07, yuk) * (.55 + .45 * yumusak(.05, .3, yuk)) * 1.32; }
  else { az = kar(-1.6, 1.8, ((s + 3.5) % 24) / 9) + 2.4; el = Math.max(.42, -yuk * .95); guc = yumusak(0, .12, -yuk) * .4; }
  const ce = Math.cos(el);
  IS.yon = [ce * Math.sin(az), Math.sin(el), ce * Math.cos(az)];
  const gr = yuk > 0 ? [kar(1, 1, ton), kar(.52, .955, ton), kar(.24, .87, ton)] : [.52, .66, 1];
  IS.gunes = gr.map(v => v * guc);
  const q = 1 - ton, k3 = (a, b, c) => [0, 1, 2].map(i => a[i] * (1 - gunduz) + (b[i] * (1 - q) + c[i] * q) * gunduz);   // gece, gündüz, gün batımı
  IS.gok = k3([.06, .09, .19], [.33, .41, .54], [.36, .28, .34]);
  IS.yer = k3([.028, .038, .07], [.15, .135, .105], [.15, .095, .07]);
  IS.gokUst = k3([.03, .05, .13], [.45, .7, .96], [.4, .46, .78]);
  IS.gokAlt = k3([.07, .1, .21], [.8, .91, .98], [1, .72, .5]);
  IS.gokA = kar(.76, kar(masaustu ? .34 : .2, .46, q), gunduz);
  IS.hacim = kar(2.4, .7, gunduz); IS.geceK = 1 - gunduz; IS.gunduz = gunduz;
  // 1.5: Fırtına: gök kararır, güneş solar (lambalar ve ateş daha çok parlar); şimşek çakınca her şey bir an mavimsi beyaz aydınlanır
  if (firtinaK > .003 || simsekP > .01) {
    const f = firtinaK * .85, s = simsekP, gri = (a, b) => a.map((v, n) => v * (1 - f) + b[n] * f * (.35 + .65 * gunduz)), ek = [.78, .84, 1];
    IS.gunes = IS.gunes.map(v => v * (1 - .82 * f));
    IS.gok = gri(IS.gok, [.13, .15, .19]); IS.yer = gri(IS.yer, [.055, .06, .07]);
    IS.gokUst = gri(IS.gokUst, [.17, .19, .23]); IS.gokAlt = gri(IS.gokAlt, [.3, .32, .37]);
    if (s > .01) {
      IS.gok = IS.gok.map((v, n) => v + ek[n] * s * .62); IS.yer = IS.yer.map((v, n) => v + ek[n] * s * .32);
      IS.gokUst = IS.gokUst.map((v, n) => v + ek[n] * s * .45); IS.gokAlt = IS.gokAlt.map((v, n) => v + ek[n] * s * .55);
    }
    IS.hacim *= 1 + f * 1.4;
  }
  // Gölge haritasının bakışı: ışığa doğru z, yanlar ona dik
  const L = IS.yon, rx = [L[2], 0, -L[0]], rl = Math.hypot(rx[0], rx[2]) || 1;
  rx[0] /= rl; rx[2] /= rl;
  const ry = [L[1] * rx[2] - L[2] * rx[1], L[2] * rx[0] - L[0] * rx[2], L[0] * rx[1] - L[1] * rx[0]];
  IS.gM.set([rx[0], ry[0], L[0], rx[1], ry[1], L[1], rx[2], ry[2], L[2]]);
}

