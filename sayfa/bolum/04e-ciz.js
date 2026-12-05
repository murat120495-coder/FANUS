/* ---------- Çizim: bir kare ---------- */
let pencere = window, sonCizimZ = 0, odakZ = 0, vaoBos = null, kareSay = 0, elFenerOnce = false;

function kamUni(u, zs) {
  gl.uniformMatrix3fv(u.uM, false, kam.m);
  if (kam.persp) { gl.uniform3f(u.uMerkez, kam.goz[0], kam.goz[1], kam.goz[2]); gl.uniform3f(u.uPersp, 1, kam.px, kam.py); }
  else { gl.uniform3f(u.uMerkez, CX, YC, CZ); gl.uniform3f(u.uPersp, 0, 0, 0); }
  gl.uniform3f(u.uOlcek, kam.sx, kam.sy, 1 / ZR);
  gl.uniform2f(u.uKay, kam.kx, kam.ky);
  gl.uniform1f(u.uZaman, zs);
  gl.uniform1f(u.uSilik, kam.persp ? kam.silik : 0);
}
function golgeUni(u, zs) {
  gl.uniform3f(u.uPersp, 0, 0, 0);
  gl.uniformMatrix3fv(u.uM, false, IS.gM);
  gl.uniform3f(u.uMerkez, GMRK[0], GMRK[1], GMRK[2]);
  gl.uniform3f(u.uOlcek, 1 / GYR, 1 / GYR, 1 / GYR);
  gl.uniform2f(u.uKay, 0, 0);
  gl.uniform1f(u.uZaman, zs);
}
function isikUni(u) {
  gl.uniform3fv(u.uGunes, IS.yon); gl.uniform3fv(u.uGunesR, IS.gunes); gl.uniform3fv(u.uGokR, IS.gok); gl.uniform3fv(u.uYerR, IS.yer);
  gl.uniform3f(u.uBakis, kam.r2[0], kam.r2[1], kam.r2[2]);
  gl.uniformMatrix3fv(u.uGM, false, IS.gM);
  gl.uniform3f(u.uGMerkez, GMRK[0], GMRK[1], GMRK[2]);
  gl.uniform1f(u.uGOlcek, 1 / GYR);
  gl.uniform1f(u.uGolgeVar, kalite >= 1 ? 1 : 0);
  gl.uniform1f(u.uHacimGuc, IS.hacim);
  gl.uniform1i(u.uGolge, 0); gl.uniform1i(u.uHacim, 1); gl.uniform1i(u.uGok, 6); gl.uniform1f(u.uHacimKaranlik, Math.max(IS.hacim, .9));
  if (u.uPus) gl.uniform4f(u.uPus, IS.gokAlt[0], IS.gokAlt[1], IS.gokAlt[2], kam.persp ? .5 : .24);
}
function ag(vao, n, mod, r, gg, b, a, x, y, z, bx, by, bz) {
  const u = pAg.u;
  gl.uniform1i(u.uMod, mod);
  gl.uniform4f(u.uRenk, r, gg, b, a);
  gl.uniform3f(u.uKonum, x, y, z);
  gl.uniform3f(u.uBoyut, bx, by, bz);
  gl.bindVertexArray(vao);
  gl.drawArrays(gl.TRIANGLES, 0, n);
}

function ciz(zaman) {
  const cw = kanvas.clientWidth, ch = kanvas.clientHeight;
  if (cw < 2 || ch < 2) return;
  let dpr = Math.min(2, pencere.devicePixelRatio || 1);
  if (kalite === 0) dpr = Math.min(1, dpr);
  const enPx = kalite >= 2 ? 2.6e6 : 1.7e6;
  if (cw * ch * dpr * dpr > enPx) dpr = Math.sqrt(enPx / (cw * ch));
  const w = Math.max(2, Math.round(cw * dpr)), h = Math.max(2, Math.round(ch * dpr));
  if (kanvas.width !== w || kanvas.height !== h) { kanvas.width = w; kanvas.height = h; }
  hedefKur(w, h); golgeKur();
  if (!vaoBos) vaoBos = gl.createVertexArray();
  const zs = (zaman / 1000) % 3600, dt = sonCizimZ ? Math.min(100, zaman - sonCizimZ) : 16, k = dt / 16.667;
  sonCizimZ = zaman; kareSay++; sonZs = zs;

  if (kirli) { ornekle(); kirli = false; }
  if (gokYuklu !== gokSurum && gokT) {
    // 1.5: gün ışığı hacmi değişti: dokuya yükle
    gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_3D, gokT);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, 0, NX, NZ, NY, gl.RED, gl.UNSIGNED_BYTE, gokI);
    gl.activeTexture(gl.TEXTURE0); gokYuklu = gokSurum;
  }
  const fb = fircaYeri();
  tozYay(k); tozGuncelle(k);
  canliOrnekle(zs); tozOrnekle(zs);
  isikHesapla();
  if (simsekler.length) hacimKirli = true;      // 1.5: yıldırımın ışığı
  { const f = !!kontrol && elGozler[elSecili] === 'fener'; if (f || elFenerOnce) hacimKirli = true; elFenerOnce = f; }      // 1.5: elde fener (bırakınca ışığı da kalkar)
  { const b = meslekli('bekci'); if ((b && b.devriye && gece > .3) || (kontrol && kontrol.balon && (kontrol.balon.alev > 0 || ctik % 30 === 0))) hacimKirli = true; }      // 1.6: bekçinin feneri, balonun ateşi
  if (hacimKirli) hacimYukle();
  kamera(w, h, dpr);
  gl.bindBuffer(gl.ARRAY_BUFFER, bufKutuD); gl.bufferData(gl.ARRAY_BUFFER, kutuDU.subarray(0, Math.max(KUTU_B, nKutuD * KUTU_B)), gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, bufToz); gl.bufferData(gl.ARRAY_BUFFER, tozU.subarray(0, Math.max(TOZ_B, nTozCiz * TOZ_B)), gl.DYNAMIC_DRAW);

  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE);
  gl.clearColor(0, 0, 0, 0); gl.clearDepth(1);

  // 1) Gölge haritası: güneşin gözünden derinlik. Arka yüzler yazılır; aydınlık yüzeylerde leke kalmaz.
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null);
  if (kalite >= 1 && (kalite >= 2 || (kareSay & 1) === 0 || kareSay < 3)) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, golgeFB); gl.viewport(0, 0, golgeBoy, golgeBoy);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.cullFace(gl.FRONT);
    gl.useProgram(pYuzG.p); golgeUni(pYuzG.u, zs);
    gl.bindVertexArray(vaoYuz); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, nYuz);
    gl.useProgram(pKutuG.p); golgeUni(pKutuG.u, zs);
    gl.bindVertexArray(vaoKutuS); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, nKutuS);
    gl.bindVertexArray(vaoKutuD); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, nKutuD);
    gl.cullFace(gl.BACK);
  }

  // 2) Sahne: zemindeki gölge, fanusun içindeki gök, ahşap taban, küpler, kutular
  gl.bindFramebuffer(gl.FRAMEBUFFER, H.ms); gl.viewport(0, 0, w, h);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, golgeT);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_3D, hacimT);
  gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_3D, gokT);
  gl.useProgram(pAg.p); kamUni(pAg.u, zs); isikUni(pAg.u);
  gl.uniform3fv(pAg.u.uGokUst, IS.gokUst); gl.uniform3fv(pAg.u.uGokAlt, IS.gokAlt); gl.uniform1f(pAg.u.uGeceK, IS.geceK); gl.uniform1f(pAg.u.uGokkusagi, gokkusagi * IS.gunduz);
  gl.enable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
  ag(vaoDisk, nDisk, 2, 0, 0, 0, masaustu ? .3 : .24, CX, YB - .02, CZ, RGOLGE, 1, RGOLGE);
  gl.enable(gl.DEPTH_TEST);
  gl.cullFace(gl.FRONT);
  ag(vaoKubbe, nKubbe, 4, 0, 0, 0, kam.persp ? 1 : IS.gokA, CX, 0, CZ, 1, 1, 1);
  gl.cullFace(gl.BACK); gl.disable(gl.BLEND);
  ag(vaoTaban, nTaban, 0, tabanR[0], tabanR[1], tabanR[2], 1, CX, 0, CZ, 1, 1, 1);

  gl.useProgram(pYuz.p); kamUni(pYuz.u, zs); isikUni(pYuz.u);
  gl.uniform1f(pYuz.u.uKenar, yumusak(6.5, 14, kam.ppu)); gl.uniform1f(pYuz.u.uSaydam, 1); gl.uniform1f(pYuz.u.uGeceK, IS.geceK); gl.uniform4fv(pYuz.u.uMevsim, mevsimW);
  gl.uniform4f(pYuz.u.uFirca, fb.x, fb.y, fb.z, fb.r); gl.uniform4f(pYuz.u.uFircaR, 1, 1, 1, fb.var ? .85 : 0);
  gl.bindVertexArray(vaoYuz); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, nYuz);
  gl.useProgram(pKutu.p); kamUni(pKutu.u, zs); isikUni(pKutu.u);
  gl.uniform1f(pKutu.u.uPah, sinirla(16 / kam.ppu, 1, 2.2)); gl.uniform4fv(pKutu.u.uMevsim, mevsimW);      // uzaktan bakınca pah biraz genişler ki yumuşaklık kaybolmasın
  gl.bindVertexArray(vaoKutuS); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, nKutuS);
  gl.bindVertexArray(vaoKutuD); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, nKutuD);

  // 3) Su: önce sahnenin kopyası ve suyun arka yüz derinliği, sonra suyun kendisi
  if (nSuY) {
    sahneCoz(true, false);
    gl.bindFramebuffer(gl.FRAMEBUFFER, H.su);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.cullFace(gl.FRONT);
    gl.useProgram(pSuD.p); kamUni(pSuD.u, zs); gl.uniform1f(pSuD.u.uDamla, 0); gl.uniform1f(pSuD.u.uArka, 1);
    gl.bindVertexArray(vaoSu); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, nSuY);
    gl.cullFace(gl.BACK);
    gl.bindFramebuffer(gl.FRAMEBUFFER, H.ms);
  }
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, H.cozR);
  gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, H.cozD);
  gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, H.suD);
  gl.useProgram(pSu.p); kamUni(pSu.u, zs); isikUni(pSu.u);
  gl.uniform1i(pSu.u.uSahne, 2); gl.uniform1i(pSu.u.uSahneD, 3); gl.uniform1i(pSu.u.uSuArka, 4);
  gl.uniform1f(pSu.u.uArka, 0); gl.uniform2f(pSu.u.uCoz, 1 / w, 1 / h); gl.uniform2f(pSu.u.uPikselK, kam.ppu / w, kam.ppu / h);
  if (nSuY) {
    gl.uniform1f(pSu.u.uDamla, 0);
    gl.bindVertexArray(vaoSu); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, nSuY);
  }

  // 4) Saydamlar: cam küpler, damlalar, parçacıklar, fanusun camı
  gl.enable(gl.BLEND); gl.depthMask(false);
  if (nDamla) { gl.uniform1f(pSu.u.uDamla, 1); gl.bindVertexArray(vaoDamla); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, nDamla); }
  if (nCam) {
    gl.useProgram(pYuz.p); gl.uniform1f(pYuz.u.uSaydam, .42);
    gl.bindVertexArray(vaoCam); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, nCam);
  }
  if (nTozCiz) {
    gl.useProgram(pToz.p); kamUni(pToz.u, zs);
    gl.bindVertexArray(vaoToz); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, nTozCiz);
  }
  gl.useProgram(pAg.p);
  if (fb.var && fb.dokum) ag(vaoDisk, nDisk, 3, 1, 1, 1, .5, fb.x, fb.dy, fb.z, fb.r, 1, fb.r);
  gl.cullFace(gl.FRONT);
  ag(vaoKubbe, nKubbe, 1, camR[0], camR[1], camR[2], .5, CX, 0, CZ, 1, 1, 1);
  gl.cullFace(gl.BACK);
  ag(vaoKubbe, nKubbe, 1, camR[0], camR[1], camR[2], 1, CX, 0, CZ, 1, 1, 1);
  ag(vaoTopuz, nTopuz, 1, camR[0], camR[1], camR[2], 1.6, CX, 0, CZ, 1, 1, 1);
  gl.depthMask(true); gl.disable(gl.BLEND);
  sahneCoz(true, kalite >= 1);

  // 5) Işıltı: ışıyan şeylerin çevresine yayılan parlaklık
  gl.disable(gl.DEPTH_TEST);
  gl.bindVertexArray(vaoBos);
  gl.activeTexture(gl.TEXTURE5);
  if (kalite >= 1) {
    gl.useProgram(pKucult.p); gl.uniform1i(pKucult.u.uT, 5); gl.uniform1f(pKucult.u.uGuc, 1);
    let kaynak = H.parR, kw = w, kh = h;
    for (const b of H.b) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h);
      gl.bindTexture(gl.TEXTURE_2D, kaynak); gl.uniform2f(pKucult.u.uCoz, 1 / kw, 1 / kh);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      kaynak = b.t; kw = b.w; kh = b.h;
    }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    for (let n = H.b.length - 2; n >= 0; n--) {
      const b = H.b[n], s = H.b[n + 1];
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h);
      gl.bindTexture(gl.TEXTURE_2D, s.t); gl.uniform2f(pKucult.u.uCoz, .5 / s.w, .5 / s.h);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.disable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindTexture(gl.TEXTURE_2D, H.b[0].t);
  } else gl.bindTexture(gl.TEXTURE_2D, H.parR);

  // 6) Son bileşim: odak bulanıklığı ve ışıltı, doğrudan ekrana
  const odakHedef = hedef && imlecIcte && !kilitli ? (hedef.x + .5 - CX) * kam.r2[0] + (hedef.y + .5 - YC) * kam.r2[1] + (hedef.z + .5 - CZ) * kam.r2[2] : 0;
  odakZ += (odakHedef - odakZ) * Math.min(1, k * .07);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h);
  gl.useProgram(pSon.p);
  gl.uniform1i(pSon.u.uT, 2); gl.uniform1i(pSon.u.uD, 3); gl.uniform1i(pSon.u.uI, 5);
  gl.uniform2f(pSon.u.uCoz, 1 / w, 1 / h);
  gl.uniform1f(pSon.u.uOdak, odakZ); gl.uniform1f(pSon.u.uNet, 7 / Math.sqrt(yakin));
  gl.uniform1f(pSon.u.uAlan, kalite >= 2 && odakAcik && !kam.persp ? h * .0047 * (.8 + .2 * yakin) : 0);
  gl.uniform1f(pSon.u.uIsilti, kalite >= 1 ? 1.1 : 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindVertexArray(null);
}

function temaOku() {
  const oku = (ad, yedek) => { const v = getComputedStyle(kok).getPropertyValue(ad).split(',').map(s => parseFloat(s) / 255); return v.length === 3 && v.every(Number.isFinite) ? v : yedek; };
  camR = oku('--cam', camR); tabanR = oku('--taban', tabanR);
}

// Dünyalar listesi için küçük resim: o anki kareden
function kucukResim() {
  if (kam.persp) return '';
  try {
    const c = document.createElement('canvas'), boy = 132;
    c.width = c.height = boy;
    const x = c.getContext('2d'), kw = kanvas.width, kh = kanvas.height;
    // Fanusun ekrandaki yeri: merkez ve yarıçap
    const mx = (kam.kx * .5 + .5) * kw, my = (1 - (kam.ky * .5 + .5)) * kh, yr = (RP + 3) * kam.ppu, ust = my - ((TOPY - YC) * Math.cos(egim) + 2) * kam.ppu;
    const kenar = Math.max(yr * 2, (my + (YC - BOTY) * Math.cos(egim) * kam.ppu + (RP + 2) * Math.sin(egim) * kam.ppu) - ust);
    x.drawImage(kanvas, mx - kenar / 2, ust, kenar, kenar, 0, 0, boy, boy);
    return c.toDataURL('image/webp', .8);
  } catch (_) { return ''; }
}

