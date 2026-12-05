/* ---------- Çizim (WebGL 2): gölgelendiriciler ---------- */
const kanvas = document.getElementById('dunya');
let gl = null;
// Fanusun ölçüleri (küp biriminde): cam, ahşap taban, zemindeki gölge
const RG = RAD + 1, RDG = RD + 1, Y0 = 1, RB = RG + 2.2, RP = RG + 4.8, YM = -.9, YB = -3.3;
const TOPY = Y0 + HC + RDG + 4.2, BOTY = YB, YC = (TOPY + BOTY) / 2, RGOLGE = RP + 4.6;
const ZR = 64;                                          // derinlik aralığı: bakış ekseninde ±ZR küp
const YAKIN_D = .12, UZAK_D = 150;                      // perspektifli bakışın yakın ve uzak düzlemi
const GMRK = [CX, Y0 + (HC + RD) / 2, CZ], GYR = 42 * OLCEK;    // gölge haritasının sardığı küre

const V_ORTAK = `#version 300 es
precision highp float; precision highp int;
uniform mat3 uM; uniform vec3 uMerkez; uniform vec3 uOlcek; uniform vec2 uKay; uniform float uZaman; uniform vec3 uPersp;
// Fanusa dışarıdan bakarken eşölçekli, bir canlıyı yönetirken perspektifli izdüşüm (uPersp.x = 1; yakın düzlem ${YAKIN_D}, uzak ${UZAK_D})
vec4 izdusum(vec3 p) {
  vec3 v = uM * (p - uMerkez);
  if (uPersp.x > .5) return vec4(v.x * uPersp.y, v.y * uPersp.z, v.z * ${((UZAK_D + YAKIN_D) / (YAKIN_D - UZAK_D)).toFixed(6)} + ${(2 * UZAK_D * YAKIN_D / (YAKIN_D - UZAK_D)).toFixed(6)}, -v.z);
  return vec4(v.xy * uOlcek.xy + uKay, -v.z * uOlcek.z, 1.);
}
const vec3 NORM[6] = vec3[6](vec3(1,0,0), vec3(-1,0,0), vec3(0,1,0), vec3(0,-1,0), vec3(0,0,1), vec3(0,0,-1));
const vec3 UEK[6] = vec3[6](vec3(0,1,0), vec3(0,0,1), vec3(0,0,1), vec3(1,0,0), vec3(1,0,0), vec3(0,1,0));
const vec3 VEK[6] = vec3[6](vec3(0,0,1), vec3(0,1,0), vec3(1,0,0), vec3(0,0,1), vec3(0,1,0), vec3(1,0,0));
const vec3 ORJ[6] = vec3[6](vec3(1,0,0), vec3(0,0,0), vec3(0,1,0), vec3(0,0,0), vec3(0,0,1), vec3(0,0,0));
const vec2 KOSE[12] = vec2[12](vec2(0,0), vec2(1,0), vec2(1,1), vec2(0,0), vec2(1,1), vec2(0,1), vec2(0,0), vec2(1,0), vec2(0,1), vec2(1,0), vec2(1,1), vec2(0,1));
`;

const F_ORTAK = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow; precision highp sampler3D;
uniform vec3 uGunes, uGunesR, uGokR, uYerR, uBakis, uMerkez, uPersp; uniform vec4 uPus;
uniform mat3 uGM; uniform vec3 uGMerkez; uniform float uGOlcek, uGolgeVar, uHacimGuc, uZaman;
uniform sampler2DShadow uGolge; uniform sampler3D uHacim, uGok; uniform float uHacimKaranlik;
layout(location=0) out vec4 oRenk; layout(location=1) out vec4 oParlak;
const vec3 HACIM_OLCEK = vec3(${(1 / NX).toFixed(6)}, ${(1 / NY).toFixed(6)}, ${(1 / NZ).toFixed(6)});
const vec2 EKSEN = vec2(${CX.toFixed(1)}, ${CZ.toFixed(1)});
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float gurultu(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
vec3 dogrusal(vec3 c) { return pow(c, vec3(2.2)); }
// 1.0: mevsim renkleri (sRGB uzayında). uMevsim: ilkbahar, yaz, sonbahar, kış ağırlıkları (toplamı 1)
uniform vec4 uMevsim;
const vec3 KIRAGI = vec3(.9, .93, .97);
// Çimen: baharda taze, yazın olduğu gibi, sonbaharda sarı-zeytin, kışın soluk
vec3 mevsimCim(vec3 a) {
  vec3 ilk = a * vec3(.97, 1.06, .9) + vec3(0., .02, 0.);
  vec3 son = mix(a, vec3(.66, .58, .27) * (.75 + .5 * a.g), .6);
  vec3 kis = mix(a, vec3(.7, .73, .7), .6);
  return ilk * uMevsim.x + a * uMevsim.y + son * uMevsim.z + kis * uMevsim.w;
}
// Yaprak: tür 0 meşe, 1 çam, 2 palmiye, 3 kiraz, 4 çalı. Çam ve palmiye her mevsim yeşil; kiraz baharda çiçekte, yazın yeşil yapraklı.
// Sonbaharda turuncu, kızıl, sarı (h: öbeğe göre), kışın kuru kahve.
vec3 mevsimYaprak(vec3 a, int tur, float ton, float h) {
  if (tur == 1 || tur == 2) return a;
  vec3 yaz = tur == 3 ? mix(vec3(.3, .52, .2), vec3(.44, .64, .26), ton) : a;
  vec3 ilk = tur == 3 ? a : a * vec3(1., 1.08, .86) + vec3(.03, .03, 0.);
  vec3 son = (h < .34 ? vec3(.88, .45, .12) : h < .67 ? vec3(.76, .24, .12) : vec3(.9, .7, .2)) * (.82 + .3 * ton);
  vec3 kis = mix(vec3(.45, .33, .23), vec3(.55, .44, .33), ton);
  return ilk * uMevsim.x + yaz * uMevsim.y + son * uMevsim.z + kis * uMevsim.w;
}
vec3 bakis(vec3 wp) { return uPersp.x > .5 ? normalize(uMerkez - wp) : uBakis; }
// Yönetirken göze çok yakın yüzeyler (yanından geçilen yaprak, duvar dibi) ince bir elek deseniyle seyrelir, ardı görünür.
// uSilik: seyrelmenin bittiği uzaklık (küp); bunun %40'ından yakını hiç çizilmez. 0: kapalı (fanusa dışarıdan bakarken, gözden bakarken).
uniform float uSilik;
const int ELEK[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
void silik(vec3 wp) {
  if (uSilik <= 0.) return;
  float d = length(wp - uMerkez);
  if (d >= uSilik) return;
  ivec2 q = ivec2(gl_FragCoord.xy) & 3;
  if (smoothstep(uSilik * .4, uSilik, d) * 16. < float(ELEK[q.x + q.y * 4]) + .5) discard;
}
// Derinlik değerinden bakış yönündeki uzaklık (küp)
float uzaklik(float d) { return uPersp.x > .5 ? ${(2 * YAKIN_D * UZAK_D).toFixed(3)} / (${(UZAK_D + YAKIN_D).toFixed(3)} - (2. * d - 1.) * ${(UZAK_D - YAKIN_D).toFixed(3)}) : d * ${(2 * ZR).toFixed(1)}; }
vec3 tonla(vec3 c) { c *= .95; c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
float golge(vec3 wp, vec3 n) {
  if (uGolgeVar < .5) return 1.;
  vec3 s = (uGM * (wp + n * .11 - uGMerkez)) * uGOlcek;
  vec3 c = vec3(s.xy, -s.z) * .5 + .5;
  if (c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1.) return 1.;
  float t = 1.25 / float(textureSize(uGolge, 0).x), z = c.z - .0009;
  return (texture(uGolge, vec3(c.xy + vec2(-t, -t * .4), z)) + texture(uGolge, vec3(c.xy + vec2(t * .4, -t), z)) + texture(uGolge, vec3(c.xy + vec2(t, t * .4), z)) + texture(uGolge, vec3(c.xy + vec2(-t * .4, t), z))) * .25;
}
// Derinlik pusu: uzaktaki şeyler göğün rengine doğru hafifçe solar; fanusun içi derin görünür. c: ekrana gidecek renk
vec3 puslu(vec3 c, vec3 wp) {
  float d = uPersp.x > .5 ? length(wp - uMerkez) * .7 - 9. : -dot(wp - vec3(EKSEN.x, ${YC.toFixed(1)}, EKSEN.y), uBakis);
  return mix(c, uPus.rgb, smoothstep(-8., 36., d) * uPus.a);
}
// 1.5: Gün ışığının yüzün önündeki küpe ulaşma ölçüsü (0 karanlık mağara … 1 açık). Doku küp küp okunur (yumuşatılmaz).
float gokGor(vec3 wp, vec3 n) { vec3 p = wp + n * .5; return pow(texture(uGok, vec3(p.x * HACIM_OLCEK.x, p.z * HACIM_OLCEK.z, p.y * HACIM_OLCEK.y)).r, 1.4); }
// Lambaların, ateşin ışığı: karanlıkta (mağarada) gündüz de gece kadar güçlü
vec3 hacimIsik(vec3 wp, vec3 n, float s) { return texture(uHacim, (wp + n * .7) * HACIM_OLCEK).rgb * mix(uHacimKaranlik, uHacimGuc, s); }
// alb doğrusal renk; ao 0–1; g gölge; arka: yaprak gibi ince şeylerde arkadan gelen ışık
vec3 isikla(vec3 alb, vec3 n, vec3 wp, float ao, float g, float arka) {
  float nl = max(dot(n, uGunes), 0.), s = gokGor(wp, n);
  vec3 ortam = mix(uYerR, uGokR, n.y * .5 + .5) * mix(.4, 1., ao) * mix(.025, 1., s);
  vec3 gunes = uGunesR * g * s * (nl * mix(.7, 1., ao) + arka * max(dot(-n, uGunes), 0.) * .3);
  return alb * (ortam + gunes + hacimIsik(wp, n, s));
}
`;

// Küp yüzleri: her örnek bir yüz (konum, yön, köşe karartması, malzeme)
const V_YUZ = `${V_ORTAK}
layout(location=0) in uvec4 aA; layout(location=1) in uvec4 aB;
#ifndef GOLGE
out vec3 vDunya; out vec3 vYerel; out float vAo; flat out vec3 vN; flat out ivec4 vB; flat out int vBay;
#endif
void main() {
  int f = int(aA.w & 7u), bay = int(aA.w >> 3u), yb = int(aB.y >> 6u);
  vec2 k = KOSE[gl_VertexID + ((bay & 1) != 0 ? 6 : 0)];
  vec3 yerel = ORJ[f] + UEK[f] * k.x + VEK[f] * k.y;
  vec3 p = vec3(aA.xyz) + yerel;
  if (yb != 0) p.y = float(aA.y) + yerel.y * .5 + (yb == 2 ? .5 : 0.);      // yarım küp (1 alt, 2 üst yarı): yüz yarı boyda; kenar çizgisi için yerel tam kalır
#ifndef GOLGE
  int kose = int(k.x) + int(k.y) * 2;
  vAo = float((aB.x >> uint(kose * 2)) & 3u) / 3.;
  vDunya = p; vYerel = yerel; vN = NORM[f]; vB = ivec4(int(aB.x), int(aB.y & 63u), int(aB.z), int(aB.w)); vBay = bay;
#endif
  gl_Position = izdusum(p);
}`;

const F_BOS = `#version 300 es
precision mediump float;
void main() {}`;

const F_YUZ = `${F_ORTAK}
in vec3 vDunya; in vec3 vYerel; in float vAo; flat in vec3 vN; flat in ivec4 vB; flat in int vBay;
uniform vec4 uFirca, uFircaR; uniform float uKenar, uSaydam, uGeceK;
// Dizili tuğla ya da taş: x bu parçanın rastgele tonu, y derz (0–1). en: bir küpe sığan parça sayısı
vec2 orgu(vec3 p, vec3 n, float en) {
  vec2 q = abs(n.y) > .5 ? p.xz : vec2(abs(n.x) > .5 ? p.z : p.x, p.y);
  float sira = floor(q.y * 2. + .001);
  q.x = q.x * en + mod(sira, 2.) * .5;
  vec2 f = vec2(fract(q.x), fract(q.y * 2.));
  return vec2(h21(vec2(sira, floor(q.x))), 1. - smoothstep(0., .09, min(min(f.x, 1. - f.x) / en, min(f.y, 1. - f.y) * .5)));
}
const vec3 CICEKSI[3] = vec3[3](vec3(.96, .66, .77), vec3(.91, .55, .69), vec3(.98, .79, .85));
// Yüzün üstündeki iki boyutlu konum: yatay yüzlerde xz, düşey yüzlerde (yatay eksen, y)
vec2 yuzUV(vec3 p, vec3 n) { return abs(n.y) > .5 ? p.xz : vec2(abs(n.x) > .5 ? p.z : p.x, p.y); }
// Çatı örtüsü (kiremit, saman) için: x mahya boyunca, y eğimden aşağı doğru artan konum. Basamağın üstü ile alnı tek bir yüzey gibi sıralanır.
// yon: eğimin indiği taraf (0: −z, 1: +z, 2: −x, 3: +x). z: bu yüz çatı yüzeyinin parçası mı (1) yoksa yan yüz mü (0)
vec3 catiUV(vec3 p, vec3 n, int yon) {
  bool xEgim = yon >= 2;
  float isaret = (yon == 0 || yon == 2) ? -1. : 1.;
  float e = (xEgim ? p.x : p.z) * isaret, nE = (xEgim ? n.x : n.z) * isaret;
  if (n.y > .5 || nE > .5) return vec3(xEgim ? p.z : p.x, e - p.y, 1.);
  return vec3(abs(nE) > .5 ? (xEgim ? p.z : p.x) : e, -p.y, 0.);
}
void main() {
  silik(vDunya);
  int m = vB.y, ek = vB.w;
  float cs = float(vB.z) / 255.;
  bool sinir = (vBay & 2) != 0, sualti = (vBay & 4) != 0, ozel = (vBay & 8) != 0;
  vec3 n = vN;
  if (sinir && abs(vN.y) < .5) { vec2 r = vDunya.xz - EKSEN; n = normalize(vec3(r.x, 0., r.y)); }
  vec3 e3 = min(vYerel, 1. - vYerel);
  float kenar = abs(vN.x) > .5 ? min(e3.y, e3.z) : abs(vN.y) > .5 ? min(e3.x, e3.z) : min(e3.x, e3.y);
  float boyunca = abs(vN.x) > .5 ? vDunya.z : vDunya.x;
  vec3 kare = floor(vDunya * 4. + vN * .5);                 // yüz başına 4×4 küçük kare: ince doku
  float doku = h21(kare.xz + kare.y * 7.31) - .5;
  vec3 alb, isima = vec3(0.);
  float arka = 0., parlak = 0., sertlik = 60.;
  if (m == 0) {                    // kum
    alb = mix(vec3(.925, .84, .63), vec3(.87, .77, .545), cs) + doku * .035 * uKenar;
    if (ozel) { alb *= vec3(.7, .71, .74); parlak = .35; }
  } else if (m == 1) {             // toprak (yanında çim saçağı olabilir)
    alb = mix(vec3(.52, .375, .26), vec3(.455, .32, .21), cs) + doku * .04 * uKenar;
    if (ozel && abs(vN.y) < .5) {
      float sac = .74 - .16 * h21(vec2(floor(boyunca * 5.), floor(vDunya.y)));
      if (vYerel.y > sac) alb = mevsimCim(mix(vec3(.4, .62, .25), vec3(.34, .56, .22), cs));
    }
  } else if (m == 2) {             // çim
    alb = mevsimCim(cs > .82 ? vec3(.53, .68, .3) : mix(vec3(.43, .665, .28), vec3(.365, .6, .235), cs * 1.2));
    alb += doku * .05 * uKenar;
  } else if (m == 3) {             // taş
    alb = mix(vec3(.6, .615, .64), vec3(.49, .505, .54), cs) + sin(vDunya.y * 2.6 + cs * 5.) * .018 + doku * .045 * uKenar;
    alb *= .93 + .12 * gurultu(vDunya.xz * 1.3 + vDunya.y * .9);
  } else if (m == 4) {             // bazalt
    alb = mix(vec3(.25, .24, .265), vec3(.185, .18, .2), cs) + doku * .03 * uKenar;
    parlak = .12;
  } else if (m == 5) {             // lav
    float a = gurultu(vDunya.xz * .7 + vec2(uZaman * .16, vDunya.y * .6)), b = gurultu(vDunya.xz * 1.9 - vec2(uZaman * .11, uZaman * .07) + vDunya.y);
    float sicak = smoothstep(.25, .85, a * .6 + b * .5 + .1 * sin(uZaman * 1.7 + cs * 6.3));
    alb = vec3(0.);
    isima = mix(vec3(.5, .05, .01), vec3(2.6, 1.25, .28), sicak * sicak) + vec3(.25, .04, 0.);
  } else if (m == 6) {             // odun
    int tur = (ek >> 4) & 3;
    alb = tur == 0 ? vec3(.47, .35, .235) : tur == 1 ? vec3(.38, .275, .2) : tur == 2 ? vec3(.58, .47, .345) : vec3(.37, .255, .225);
    if (((ek >> 4) & 4) != 0) alb = vec3(.13, .115, .11);
    if (abs(vN.y) > .5) { float r = length(vYerel.xz - .5); alb = mix(alb * 1.45, alb * 1.1, step(.5, fract(r * 4.5 + .2))); }
    else {
      // Kabuk: boyuna yarıklar, arada koyu çatlaklar
      float yarik = gurultu(vec2(boyunca * 11., vDunya.y * 1.3 + float(tur) * 7.));
      alb *= .8 + .3 * yarik + .1 * (h21(vec2(floor(boyunca * 5.), float(tur))) - .5);
      alb *= 1. - (1. - smoothstep(.0, .16, abs(yarik - .5))) * .16 * uKenar;
    }
  } else if (m == 7) {             // yaprak
    int tur = (ek >> 4) & 3, ton = (ek >> 6) & 3;
    float t = float(ton) / 3.;
    if (tur == 0) alb = mix(vec3(.25, .49, .21), vec3(.4, .63, .27), t);
    else if (tur == 1) alb = mix(vec3(.13, .33, .23), vec3(.2, .44, .28), t);
    else if (tur == 2) alb = mix(vec3(.34, .56, .22), vec3(.48, .66, .27), t);
    else alb = CICEKSI[ton % 3];
    alb = mevsimYaprak(alb, tur, t, h21(floor(vDunya.xz - vN.xz * .5) + floor(vDunya.y - vN.y * .5) * 3.7));
    alb *= .9 + .2 * h21(floor(vDunya.xz * 3. + vN.xz) + floor(vDunya.y * 3. + vN.y) * 5.7);
    if (vN.y > .5) alb = mix(alb, KIRAGI, .6 * uMevsim.w);      // kışın üstü kırağı
    arka = 1.;
  } else if (m == 8) {             // kül
    alb = mix(vec3(.66, .645, .62), vec3(.56, .55, .535), cs) + doku * .05;
  } else if (m == 9) {             // kor
    alb = vec3(.09, .05, .04);
    float c = smoothstep(.42, .7, gurultu(vDunya.xz * 2.7 + vDunya.y * 2.1 + cs * 9.));
    isima = vec3(2.2, .55, .08) * c * (.65 + .35 * sin(uZaman * 4. + cs * 40.));
  } else if (m == 10) {            // cam
    alb = vec3(.72, .9, .84); parlak = .9; sertlik = 90.;
  } else if (m == 22) {            // buz (1.1): buğulu açık mavi, üstünde ince çatlaklar ve kırağı
    vec2 q = yuzUV(vDunya, vN) * 3.1;
    float catlak = 1. - smoothstep(.0, .06, abs(gurultu(q) - .5)) , kiragi = gurultu(vDunya.xz * 7.3 + cs * 9.);
    alb = mix(vec3(.74, .88, .96), vec3(.93, .97, 1.), vN.y > .5 ? .35 + .3 * kiragi : .1) + catlak * .12;
    parlak = .75; sertlik = 70.;
  } else if (m == 12) {            // tahta: 0 açık, 1 koyu kiriş, 2 kırmızı, 3 beyaz, 4 mavi, 5 yeşil boyalı
    int tur = (ek >> 4) & 15;
    vec3 a0 = tur == 1 ? vec3(.43, .3, .2) : tur == 2 ? vec3(.64, .27, .23) : tur == 3 ? vec3(.88, .86, .8) : tur == 4 ? vec3(.36, .525, .68) : tur == 5 ? vec3(.425, .585, .405) : vec3(.73, .55, .37);
    vec2 q = yuzUV(vDunya, vN);
    if (tur == 1 && abs(vN.y) < .5) {
      // Kiriş ve direk: lif yukarıdan aşağı
      alb = a0 * (.86 + .22 * gurultu(vec2(q.x * 26., q.y * 1.7))) * (.95 + .1 * gurultu(q * 3.));
    } else {
      // Duvarda yatay bindirme tahtalar, döşemede uzun tahtalar: her küpte üç sıra, uçları şaşırtmalı
      float sira = floor(q.y * 3. + .001), fy = fract(q.y * 3.), px = q.x * .42 + h21(vec2(sira, 3.7)) * 3., fx = fract(px);
      float ton = h21(vec2(sira * 1.3 + 2., floor(px)));
      alb = a0 * (.89 + .16 * ton);
      alb *= .95 + .09 * gurultu(vec2(q.x * 3.6, q.y * 56.)) * uKenar;
      float uc = 1. - smoothstep(0., .012, min(fx, 1. - fx) / .42);
      if (abs(vN.y) < .5) alb *= mix(1.03, .8, smoothstep(.72, 1., fy) * uKenar);          // üstteki tahtanın gölgesi
      else alb *= 1. - (1. - smoothstep(0., .07, min(fy, 1. - fy))) * .3 * uKenar;       // tahta araları
      alb *= 1. - uc * .28 * uKenar;
    }
  } else if (m == 13) {            // tuğla: 0 kırmızı, 1 sarı, 2 gri, 3 koyu. Şaşırtmalı örgü, her küpte dört sıra
    vec2 q = yuzUV(vDunya, vN);
    float sira = floor(q.y * 4. + .001), fy = fract(q.y * 4.), bx = q.x * 2. + mod(sira, 2.) * .5, fx = fract(bx), ton = h21(vec2(floor(bx), sira));
    int tt = (ek >> 4) & 15;
    vec3 b = tt == 1 ? mix(vec3(.84, .7, .48), vec3(.74, .6, .42), ton) : tt == 2 ? mix(vec3(.62, .62, .63), vec3(.52, .525, .54), ton) : tt == 3 ? mix(vec3(.47, .255, .21), vec3(.375, .2, .17), ton) : mix(vec3(.71, .345, .27), vec3(.59, .275, .225), ton);
    if (ton > .88) b *= .78; else if (ton < .08) b *= 1.13;
    float derz = max(1. - smoothstep(.03, .09, min(fx, 1. - fx)), 1. - smoothstep(.06, .17, min(fy, 1. - fy)));
    alb = mix(b * (.92 + .12 * fy) * (.97 + .06 * doku), vec3(.8, .77, .71), derz * uKenar);
  } else if (m == 14) {            // kesme taş: 0 gri, 1 kumtaşı, 2 mermer, 3 kara taş. İri bloklar, her küpte iki sıra
    vec2 q = yuzUV(vDunya, vN);
    float sira = floor(q.y * 2. + .001), fy = fract(q.y * 2.), bx = q.x + mod(sira, 2.) * .5 + h21(vec2(sira, 1.3)) * .2, fx = fract(bx), ton = h21(vec2(floor(bx), sira * 1.9));
    int tt = (ek >> 4) & 15;
    vec3 b = tt == 1 ? mix(vec3(.86, .76, .58), vec3(.77, .67, .51), ton) : tt == 2 ? mix(vec3(.94, .935, .915), vec3(.87, .875, .875), ton) : tt == 3 ? mix(vec3(.32, .33, .365), vec3(.245, .255, .285), ton) : mix(vec3(.71, .71, .69), vec3(.57, .58, .59), ton);
    b *= .94 + .1 * gurultu(q * 8.) * uKenar;
    if (tt == 2) { float dm = abs(gurultu(q * 2.3 + floor(bx) * 5.7 + sira * 3.1) - .5); b *= 1. - (1. - smoothstep(0., .03, dm)) * .12 * uKenar; parlak = .22; sertlik = 40.; }      // mermer: ince gri damarlar, hafif parlak
    float derz = max(1. - smoothstep(.012, .045, min(fx, 1. - fx)), 1. - smoothstep(.025, .09, min(fy, 1. - fy)));
    alb = b * (1. - derz * (tt == 2 ? .2 : .4) * uKenar) * (.94 + .1 * fy * uKenar);
  } else if (m == 15) {            // sıva: 0 beyaz, 1 krem, 2 gül, 3 mavi, 4 yeşil, 5 gri
    int tur = (ek >> 4) & 15;
    alb = tur == 1 ? vec3(.95, .86, .63) : tur == 2 ? vec3(.92, .73, .64) : tur == 3 ? vec3(.74, .83, .89) : tur == 4 ? vec3(.67, .825, .63) : tur == 5 ? vec3(.725, .725, .705) : vec3(.95, .92, .86);
    alb *= .94 + .08 * gurultu(vDunya.xz * 1.7 + vDunya.y * 1.3) + .025 * doku * uKenar;
  } else if (m == 16) {            // kiremit: alt ucu yuvarlak, sıra sıra, şaşırtmalı. Renk: 0 kiremit, 1 arduvaz, 2 kahve, 3 yosun
    int renk = (ek >> 6) & 3;
    vec3 k0 = renk == 1 ? vec3(.41, .47, .55) : renk == 2 ? vec3(.52, .37, .28) : renk == 3 ? vec3(.44, .54, .39) : vec3(.82, .4, .27);
    vec3 uv = catiUV(vDunya, vN, (ek >> 4) & 3);
    float sira = floor(uv.y * 2. + .001), fv = fract(uv.y * 2.), tu = uv.x * 3. + mod(sira, 2.) * .5, fu = fract(tu) - .5, ton = h21(vec2(floor(tu), sira));
    vec3 kc = k0 * (.85 + .24 * ton);
    if (uv.z > .5) {
      float altSinir = 1. - .34 * (1. - sqrt(max(0., 1. - fu * fu * 4.)));
      float ustu = smoothstep(altSinir, altSinir - .1, fv);
      kc *= mix(.74, 1.1, smoothstep(0., .85, fv));                      // üst kısmı üstteki sıranın gölgesinde, ucu aydınlık
      kc = mix(k0 * .42, kc, mix(1., ustu, uKenar));
      kc *= 1. - (1. - smoothstep(0., .07, .5 - abs(fu))) * .2 * uKenar;
    } else kc *= mix(.8, 1.02, fv) * (1. - (1. - smoothstep(0., .1, fv)) * .25 * uKenar);
    alb = kc;
  } else if (m == 17) {            // saman: kat kat, uçları saçaklı, ince telli
    vec3 uv = catiUV(vDunya, vN, (ek >> 4) & 3);
    float sira = floor(uv.y * 1.5 + .001), fv = fract(uv.y * 1.5);
    float tel = gurultu(vec2(uv.x * 38., uv.y * 2.3)), iri = gurultu(vec2(uv.x * 6., sira * 3.1 + 2.));
    alb = mix(vec3(.91, .79, .45), vec3(.74, .6, .3), tel * .55 + iri * .45);
    float sacak = 1. - smoothstep(.0, .16, 1. - fv - .12 * gurultu(vec2(uv.x * 17., sira * 5.)));
    alb *= mix(.72, 1.06, smoothstep(0., .55, fv)) * (1. - sacak * .3 * uKenar);
  } else if (m == 18) {            // kar
    alb = vec3(.95, .97, 1.) - doku * .02; parlak = .15; sertlik = 30.;
  } else if (m == 19) {            // pencere: çerçeveli cam; gece içeriden ışık vurur
    // Cam göğü yansıtır: yukarı doğru açılır, çapraz bir parıltı geçer
    vec2 cq = yuzUV(vDunya, vN);
    float cizgi = fract((cq.x + cq.y * .9) * .5);
    alb = mix(vec3(.5, .69, .84), vec3(.74, .88, .95), vYerel.y) + smoothstep(.42, .5, cizgi) * (1. - smoothstep(.5, .62, cizgi)) * .12;
    parlak = .8; sertlik = 90.;
    isima = vec3(1.55, 1.05, .48) * uGeceK * (.42 + .2 * h21(floor(vDunya.xz + vN.xz * .5) + floor(vDunya.y) * 3.7));
  } else if (m == 20) {            // patika: çiğnenmiş açık toprak, içinde ufak taşlar
    alb = mix(vec3(.74, .62, .44), vec3(.66, .54, .38), cs) + doku * .04 * uKenar;
    alb *= .93 + .12 * gurultu(vDunya.xz * 2.3);
    vec2 tq = vDunya.xz * 3.2, ti = floor(tq), tf = fract(tq) - .5 - (vec2(h21(ti), h21(ti + 7.3)) - .5) * .5;
    float tas = step(.74, h21(ti + 3.1)) * (1. - smoothstep(.1, .17, length(tf * vec2(1., 1.3))));
    alb = mix(alb, vec3(.72, .71, .68) * (.85 + .3 * h21(ti + 1.7)), tas * uKenar);
  } else if (m == 21) {            // sürülmüş toprak: koyu ve nemli; karıklar boydan boya uzanır
    float kar = abs(fract(vDunya.z * 3.) - .5) * 2.;            // 0 karığın dibi, 1 sırtı
    alb = mix(vec3(.27, .18, .12), vec3(.44, .31, .21), smoothstep(.1, .9, kar)) * (.9 + .2 * cs) + doku * .035 * uKenar;
  } else if (m == 23) {            // 1.5: cevher: taşın içinde damarlar (0 kömür, 1 demir, 2 altın, 3 kristal); altın ve kristal parlar, kristal hafifçe ışır
    int ct = (ek >> 4) & 3;
    alb = mix(vec3(.56, .575, .6), vec3(.47, .485, .52), cs) + doku * .045 * uKenar;
    vec2 q = yuzUV(vDunya, vN) * 4.;
    vec2 hc = floor(q), f = fract(q) - .5;
    float h1 = h21(hc + vec2(float(ct) * 13.1 + cs * 7., cs * 37.)), h2 = h21(hc * 1.7 + 3.3);
    float leke = step(ct == 3 ? .62 : .5, h1) * (1. - smoothstep(ct == 3 ? .12 : .2, ct == 3 ? .26 : .34, max(abs(f.x), abs(f.y)) + (h2 - .5) * .14));
    vec3 renk = ct == 0 ? vec3(.1, .095, .1) : ct == 1 ? vec3(.76, .5, .37) : ct == 2 ? vec3(1., .79, .2) : vec3(.56, .88, .98);
    alb = mix(alb, renk * (.82 + .32 * h2), leke);
    if (ct >= 2) { parlak = .6 * leke; sertlik = 80.; }
    if (ct == 3) isima = dogrusal(renk) * leke * .22;
  } else {                         // yanık çim
    alb = mix(vec3(.16, .13, .1), vec3(.11, .1, .09), cs);
  }
  // Arazi küplerinin kenarı hafif koyudur (ince küp görünümü); örülmüş duvar ve çatıda doku kesintisiz sürer.
  if (m < 12 || (m > 17 && m < 20) || m == 23) alb *= 1. - (1. - smoothstep(0., .1, kenar)) * .2 * uKenar;
  float g = golge(vDunya, n);
  vec3 c = isikla(dogrusal(max(alb, 0.)), n, vDunya, vAo, g, arka);
  if (sualti) {
    // Su altındaki zeminde oynaşan ışık
    vec2 q = vDunya.xz + vDunya.y * .37;
    float k1 = sin(q.x * 1.25 + sin(q.y * .9 + uZaman * .9) * 1.5 + uZaman * .5), k2 = sin(q.y * 1.4 + sin(q.x * 1.05 - uZaman * .7) * 1.5 - uZaman * .4);
    float kost = pow(max(0., 1. - abs(k1 + k2) * 1.5), 3.);
    c += dogrusal(max(alb, 0.)) * uGunesR * kost * .4 * g * exp(-float(ek & 15) * .15) * max(vN.y, .25);      // 1.3: biraz daha belirgin
  }
  if (parlak > 0.) { vec3 h = normalize(uGunes + bakis(vDunya)); c += uGunesR * pow(max(dot(n, h), 0.), sertlik) * parlak * g; }
  c += isima;
  vec3 r = puslu(tonla(c), vDunya);
  if (uFircaR.a > 0.) {
    // Fırça halkası zeminin üstüne çizilir, küplerin biçimine oturur
    float u = length(vDunya.xz - uFirca.xz), dik = 1. - smoothstep(uFirca.w + 1.5, uFirca.w + 3.5, abs(vDunya.y - uFirca.y));
    float hal = (1. - smoothstep(.05, .17, abs(u - uFirca.w))) * dik;
    r = mix(r, uFircaR.rgb, hal * uFircaR.a);
    r += (1. - step(uFirca.w, u)) * dik * .05 * uFircaR.a;
  }
  float a = uSaydam;
  if (m == 22) a = mix(uSaydam, 1., .5);      // buz camdan buğulu
  if (m == 19) {
    // Pencerenin ahşap çerçevesi ve ortadaki çıtaları saydam değildir
    vec3 fl = abs(vYerel - .5);
    float cita = abs(vN.y) > .5 ? min(fl.x, fl.z) : min(abs(vN.x) > .5 ? fl.z : fl.x, fl.y);
    float cerceve = max(1. - smoothstep(.08, .12, kenar), 1. - smoothstep(.03, .05, cita));
    r = mix(r, tonla(isikla(dogrusal(vec3(.42, .3, .2)), n, vDunya, vAo, g, 0.)), cerceve);
    a = mix(a, 1., cerceve); isima *= 1. - cerceve;
  }
  oRenk = vec4(r, 1.) * a;
  oParlak = vec4(isima * .55, 1.) * a;
}`;

// Kutular: canlılar, otlar, çiçekler, bulutlar. Her örnek yönlü bir kutu.
const V_KUTU = `${V_ORTAK}
layout(location=0) in vec3 aMerkez; layout(location=1) in vec3 aX; layout(location=2) in vec3 aY; layout(location=3) in vec3 aZ;
layout(location=4) in vec4 aRenk; layout(location=5) in vec4 aEk;
#ifndef GOLGE
out vec3 vDunya; out vec4 vRenk; out vec3 vEk; out vec3 vKose;
flat out vec3 vYerelN; flat out vec3 vBoy; flat out mat3 vEksen; flat out float vTohum;
#endif
void main() {
#ifdef GOLGE
  if (aRenk.a < .99) { gl_Position = vec4(0., 0., 2., 1.); return; }      // yarı saydam önizleme gölge düşürmez
#endif
  int f = gl_VertexID / 6;
  vec2 k = KOSE[gl_VertexID - f * 6];
  vec3 q = (ORJ[f] + UEK[f] * k.x + VEK[f] * k.y) * 2. - 1.;
  vec3 p = aMerkez + aX * q.x + aY * q.y + aZ * q.z;
  // Rüzgâr: aEk.x kutunun altındaki, aEk.y üstündeki salınım ağırlığı
  float w = mix(aEk.x, aEk.y, q.y * .5 + .5) * 2.;
  if (w > 0.) {
    float t = uZaman, fz = aMerkez.x * .37 + aMerkez.z * .53;
    p.x += (sin(t * 1.6 + fz) * .11 + sin(t * 2.9 + fz * 2.3) * .04) * w;
    p.z += (cos(t * 1.3 + fz * 1.4) * .09) * w;
  }
#ifndef GOLGE
  // Parçalı gölgelendirici kenarları yuvarlatır: yüzün yerel normali, köşeye göre konum, kutunun yarı ölçüleri ve birim eksenleri gerekir.
  vBoy = max(vec3(length(aX), length(aY), length(aZ)), vec3(1e-5));
  vEksen = mat3(aX / vBoy.x, aY / vBoy.y, aZ / vBoy.z);
  vYerelN = NORM[f]; vKose = q;
  vDunya = p; vRenk = aRenk;
  vEk = vec3(aEk.z, aEk.w, q.y * .5 + .5);
  vTohum = fract(sin(dot(aMerkez, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
#endif
  gl_Position = izdusum(p);
}`;

// Kutu malzemeleri (aEk.w): 0 mat, 1 ot (dibi koyu, sallanır), 2 bulut, 3 ahşap, 4 kumaş ve yün, 5 parlak (metal, sır, cam), 6 yaprak, 7 ten, 8 saman, 9 taş
const F_KUTU = `${F_ORTAK}
in vec3 vDunya; in vec4 vRenk; in vec3 vEk; in vec3 vKose;
flat in vec3 vYerelN; flat in vec3 vBoy; flat in mat3 vEksen; flat in float vTohum;
uniform float uPah;
void main() {
  silik(vDunya);
  if (vRenk.a < .99) { ivec2 e = ivec2(gl_FragCoord.xy) & 3; if (float(ELEK[e.x + e.y * 4]) + .5 > vRenk.a * 16.) discard; }      // yarı saydam önizleme
  float isi = vEk.x, tur = floor(vEk.y * 255. + .5);
  // 1.0: mevsim. 11: ağaç ve çalı yaprağı öbeği (ışıma yerinde türü yazılı), 12: kır otu. Sonra yaprak ve ot gibi işlenir.
  vec3 r0 = vRenk.rgb;
  if (tur == 11.) { r0 = mevsimYaprak(r0, int(isi * 255. + .5), .5, vTohum); if ((vEksen * vYerelN).y > .5) r0 = mix(r0, KIRAGI, .6 * uMevsim.w); isi = 0.; tur = 6.; }
  else if (tur == 12.) { r0 = mevsimCim(r0); tur = 1.; }
  else if (tur == 14.) { r0 = mevsimCim(r0); tur = 0.; }      // 14: bitki sapı ve yaprağı
  else if (tur == 13.) { r0 = mix(r0, vec3(.62, .52, .38), .3 * uMevsim.z + .72 * uMevsim.w); tur = 0.; }      // 13: çiçek: güzün solar, kışın kurur
  vec3 alb = dogrusal(r0);
  // Kenarlar: yüzün kenarına yaklaştıkça normal komşu yüze doğru eğilir; keskin kutu yerine pahlı, oyuncak gibi bir blok görünür.
  vec3 a = abs(vYerelN), uzak = (1. - abs(vKose)) * vBoy + a * 9.;
  float enKucuk = min(vBoy.x, min(vBoy.y, vBoy.z)), pah = clamp(enKucuk * .5, .004, .055) * uPah;
  vec3 yakinlik = 1. - smoothstep(vec3(0.), vec3(pah), uzak);
  if (tur == 10.) yakinlik = vec3(0.);      // kar örtüsü: yan yana tabakalar tek parça görünsün diye kenarı pahsız
  vec3 n = normalize(vEksen * (vYerelN + sign(vKose) * (1. - a) * yakinlik * .8));
  vec3 duzN = normalize(vEksen * vYerelN);
  float kenar = max(yakinlik.x, max(yakinlik.y, yakinlik.z));
  // Yerel doku koordinatı: kutunun en uzun ekseni boyunca u, ona dik v (küp biriminde)
  vec3 yer = vKose * vBoy;
  float uzun = vBoy.x >= vBoy.y && vBoy.x >= vBoy.z ? yer.x : vBoy.y >= vBoy.z ? yer.y : yer.z;
  vec3 dik3 = yer - (vBoy.x >= vBoy.y && vBoy.x >= vBoy.z ? vec3(yer.x, 0., 0.) : vBoy.y >= vBoy.z ? vec3(0., yer.y, 0.) : vec3(0., 0., yer.z));
  float dik = dik3.x + dik3.y * 1.7 + dik3.z * 2.3 + vTohum * 9.;
  float parlak = 0., sertlik = 40., arka = 0., sarma = 0.;
  if (tur == 3.) {
    // Ahşap: lif boyunca uzun damarlar, tahtadan tahtaya ton farkı
    float damar = gurultu(vec2(dik * 34., uzun * 2.6 + vTohum * 40.)), iri = gurultu(vec2(dik * 7., uzun * .7 + vTohum * 13.));
    alb *= .9 + .13 * damar + .1 * (iri - .5) + (vTohum - .5) * .1;
    parlak = .06; sertlik = 18.;
  } else if (tur == 4.) {
    alb *= .94 + .1 * gurultu(vDunya.xz * 41. + vDunya.y * 37.);
    sarma = .35;
  } else if (tur == 5.) { parlak = .55; sertlik = 70.; }
  else if (tur == 6.) { alb *= .88 + .22 * gurultu(vDunya.xz * 9. + vDunya.y * 7. + vTohum * 20.); arka = .7; sarma = .25; }
  else if (tur == 7.) { sarma = .3; }
  else if (tur == 8.) { alb *= .86 + .22 * gurultu(vec2(dik * 46., uzun * 3.)); }
  else if (tur == 9.) { alb *= .88 + .16 * gurultu(vDunya.xz * 6. + vDunya.y * 5.) + .06 * gurultu(vDunya.xz * 31. + vDunya.y * 29.); parlak = .04; }
  else if (tur == 10.) { alb *= .975 + .04 * gurultu(vDunya.xz * 2.1); parlak = .14; sertlik = 26.; sarma = .5; }      // kar: yumuşak, hafif parlak
  float g = golge(vDunya, duzN), ao = 1.;
  vec3 c;
  if (tur == 2.) {
    // Bulut: gölgesiz, içinden ışık geçer gibi yumuşak
    vec3 isik = mix(uYerR, uGokR, n.y * .35 + .65) * 1.05 + uGunesR * (.3 + .5 * max(dot(n, uGunes), 0.));
    c = alb * isik;
  } else if (tur == 1.) {
    c = isikla(alb, duzN, vDunya, mix(.45, 1., vEk.z), g, .8);
  } else {
    // Temas gölgesi: yan yüzlerin dibi ve alt yüzler biraz koyu; eşya yere, parça gövdeye oturmuş görünür.
    float dikey = vEksen[1].y, yan = 1. - abs(duzN.y);
    ao = mix(1., mix(.8, 1., smoothstep(-1., -.1, vKose.y * sign(dikey))), yan * abs(dikey));
    ao *= mix(1., .72, clamp(-duzN.y, 0., 1.));
    vec3 V = bakis(vDunya);
    float nl = max(dot(n, uGunes), 0.), nlS = mix(nl, nl * .5 + .5, sarma), s = gokGor(vDunya, duzN);      // 1.5: mağarada karanlık
    g *= s;
    vec3 ortam = mix(uYerR, uGokR, n.y * .5 + .5) * mix(.45, 1., ao) * mix(.025, 1., s);
    vec3 gunes = uGunesR * g * (nlS * mix(.7, 1., ao) + arka * max(dot(-n, uGunes), 0.) * .3);
    c = alb * (ortam + gunes + hacimIsik(vDunya, n, s));
    // Kenar ışığı: bakışa yan duran yüzler göğün rengini alır
    float nv = max(dot(n, V), 0.), rim = pow(1. - nv, 3.) * (.35 + .65 * clamp(n.y * .5 + .5, 0., 1.));
    c += alb * uGokR * rim * (.5 + sarma) * s;
    if (parlak > 0.) { vec3 h = normalize(uGunes + V); c += uGunesR * pow(max(dot(n, h), 0.), sertlik) * parlak * g + uGokR * pow(1. - nv, 4.) * parlak * .35 * s; }
    // Pahın üst kenarı ışığı yakalar
    c += alb * uGunesR * g * kenar * max(dot(n, uGunes) - dot(duzN, uGunes), 0.) * .35;
  }
  vec3 isima = alb * isi * 3.;
  c += isima;
  oRenk = vec4(tur == 2. ? tonla(c) : puslu(tonla(c), vDunya), 1.);
  oParlak = vec4(isima * .6, 1.);
}`;

// Su: gövde suyu sahnenin üstüne hacim olarak bindirilir (kalınlığa göre renk, kırılma, yansıma)
const V_SU = `${V_ORTAK}
layout(location=0) in uvec4 aA; layout(location=1) in uvec4 aB;
uniform float uDamla, uArka;
out vec3 vDunya; out vec3 vYerel; flat out vec3 vN; flat out int vBay;
float dalga(vec2 p, float t) { return sin(p.x * .9 + t * 1.3) * .035 + sin(p.y * 1.1 - t * 1.1 + p.x * .35) * .03 + sin((p.x + p.y) * .45 + t * .7) * .035; }
void main() {
  int f = int(aA.w & 7u), bay = int(aA.w >> 3u);
  vec2 k = KOSE[gl_VertexID];
  vec3 yerel = ORJ[f] + UEK[f] * k.x + VEK[f] * k.y;
  // Damla biçimi (bay): 0 düşen damla ya da tek başına akıntı, 1 yerdeki ince su tabakası, 2 yağmur damlası
  vec3 p = vec3(aA.xyz) + (uDamla < .5 ? yerel : bay == 1 ? vec3(yerel.x, yerel.y * .075 + .004, yerel.z) : bay == 2 ? (yerel - .5) * vec3(.13, .62, .13) + .5 : (yerel - .5) * vec3(.5, .78, .5) + .5);
  if (uDamla < .5 && yerel.y > .5) {
    // Yüzey biraz alçaktır ve dalgalanır. Su tabakasının açıkta kalan kenarı bir küp aşağı eğilir: basamak yerine yumuşak bir kabarıklık.
    if (f == 2 && (bay & 2) != 0) p.y += -.17 + dalga(p.xz, uZaman) - float((aB.x >> uint(int(k.x) + int(k.y) * 2)) & 1u);
    else if ((bay & 10) != 0) p.y += -.17 + dalga(p.xz, uZaman);
  }
  vDunya = p; vYerel = yerel; vN = NORM[f]; vBay = bay;
  // Arka derinlik geçişinde fanusun duvarındaki yüzler ve üst yüzler sayılmaz: çıkış derinliğini orada arka cam ya da zemin verir.
  gl_Position = uArka > .5 && ((bay & 4) != 0 || f == 2) ? vec4(2., 2., 2., 1.) : izdusum(p);
}`;

const F_SU = `${F_ORTAK}
in vec3 vDunya; in vec3 vYerel; flat in vec3 vN; flat in int vBay;
uniform sampler2D uSahne, uSahneD, uSuArka; uniform vec2 uCoz, uPikselK; uniform float uDamla;
void main() {
  vec2 uv = gl_FragCoord.xy * uCoz;
  bool ust = vN.y > .5;
  vec3 n = vN;
  float t = uZaman;
  vec2 p = vDunya.xz;
  if (ust) {
    vec2 e = vec2(cos(p.x * .9 + t * 1.3) * .0315 + cos((p.x + p.y) * .45 + t * .7) * .0158 + cos(p.y * 1.1 - t * 1.1 + p.x * .35) * .0105,
                  cos(p.y * 1.1 - t * 1.1 + p.x * .35) * .033 + cos((p.x + p.y) * .45 + t * .7) * .0158);
    e += (vec2(gurultu(p * 1.7 + vec2(t * .5, t * .2)), gurultu(p * 1.7 + vec2(-t * .3, t * .45) + 17.)) - .5) * .16;
    e += (vec2(gurultu(p * 4.6 + vec2(t * 1.1, -t * .8) + 5.), gurultu(p * 4.6 + vec2(-t * .9, t * .7) + 41.)) - .5) * .075;      // 1.3: ince kırışıklar
    n = normalize(vec3(-e.x * 2.4, 1., -e.y * 2.4));
  }
  float sG = gokGor(vDunya, vec3(0., 1., 0.)), g = golge(vDunya, vec3(0., 1., 0.)) * sG;      // 1.5: mağaradaki su karanlık
  vec3 isikK = (uGokR * .75 + uGunesR * (.3 + .7 * g) * max(uGunes.y, .2)) * mix(.06, 1., sG) + hacimIsik(vDunya, vec3(0., 1., 0.), sG) * .6;
  vec3 V = bakis(vDunya), h = normalize(uGunes + V);
  float nv = clamp(dot(n, V), 0., 1.), F = .025 + .975 * pow(1. - nv, 5.);
  vec3 yansi = tonla(mix(uYerR, uGokR * 1.7, clamp(reflect(-V, n).y * .5 + .5, 0., 1.)) * mix(.06, 1., sG));
  float pariltiK = pow(max(dot(n, h), 0.), 220.) * g;
  if (uDamla > .5) {
    // Düşen damla ve ince akıntı: saydam mavi. Yerdeki ince tabaka daha da saydamdır: ıslak bir parlaklık.
    vec3 c = tonla(dogrusal(vec3(.42, .72, .9)) * isikK * 1.25) + uGunesR * pariltiK * .5;
    float a = vBay == 1 ? .3 + F * .5 : .5 + F * .3;
    if (vBay == 1) c = mix(c, yansi, F * .6) + uGunesR * pariltiK * .5;
    oRenk = vec4(c * a, a); oParlak = vec4(0., 0., 0., a);
    return;
  }
  // Kalınlık: bu yüzden girip suyun arka yüzüne ya da zemine çıkana kadar
  float zs = texture(uSahneD, uv).r, za = texture(uSuArka, uv).r;
  float bitis = za > gl_FragCoord.z + 2e-5 ? min(za, zs) : zs;
  float kalin = max(0., uzaklik(bitis) - uzaklik(gl_FragCoord.z));
  vec2 uv2 = uv;
  if (ust) {
    uv2 = uv + n.xz * uPikselK * .7 * clamp(kalin * .4, 0., 1.);
    float z2 = texture(uSahneD, uv2).r;
    if (z2 < gl_FragCoord.z || abs(uzaklik(z2) - uzaklik(zs)) > 2.5) uv2 = uv;      // kırılma suyun dışına ya da çok farklı bir derinliğe taşmasın
  }
  vec4 arka = texture(uSahne, uv2);
  vec3 gec = exp(-(kalin + (ust ? .3 : 0.)) * vec3(.4, .1, .068));
  float T = dot(gec, vec3(.34, .46, .2)), derinK = smoothstep(.9, 5.5, kalin);
  vec3 derin = tonla(mix(dogrusal(vec3(.1, .62, .64)), dogrusal(vec3(.025, .23, .47)), derinK) * isikK * .62);      // 1.3: sığda turkuaz, derinde lacivert
  vec3 c = arka.rgb * gec + derin * (1. - gec);
  float a = 1. - T * (1. - arka.a);
  if (ust) {
    // Kıyı köpüğü: suyun inceldiği yerde
    float kop = (1. - smoothstep(.05, .85, kalin)) * smoothstep(.3, .62, gurultu(p * 1.5 + vec2(t * .22, -t * .16)) + .28 * sin(t * .9 + p.x + p.y));
    float bant = smoothstep(.72, .97, sin(kalin * 6.5 - t * 1.7 + gurultu(p * .7) * 4.)) * (1. - smoothstep(.25, 1.5, kalin)) * smoothstep(.02, .15, kalin);
    kop = max(kop, bant * smoothstep(.3, .62, gurultu(p * 2.3 - vec2(t * .3, t * .2))) * .95);      // 1.3: kıyıya yürüyen köpük çizgileri
    vec3 kopR = tonla(vec3(.9, .93, .95) * isikK);
    c = mix(c, kopR, kop * .7); a = max(a, kop * .7);
    float yk = F * .7;
    c = mix(c, yansi, yk); a = mix(a, 1., yk);
  } else {
    float yk = F * .25;
    c = mix(c, yansi, yk); a = mix(a, 1., yk);
  }
  vec3 par = uGunesR * pariltiK * (ust ? 1.5 : .4);
  if (ust) {
    // Dalgaların ışığı: tepeler aydınlık, çukurlar koyu; üstünde tek tük pırıltı
    c *= 1. + (dot(n, uGunes) - uGunes.y) * .9 * g;
    float pul = smoothstep(1.2, 1.36, gurultu(p * 3.3 + vec2(t * .9, -t * .6)) * gurultu(p * 5.1 - vec2(t * .5, t * 1.1)) * 2.);
    par += uGunesR * pul * .2 * g;
    // 1.3: güneşin suda geniş, yumuşak yansıması; eğimli dalga yüzlerinde ışık sızan turkuaz
    c += uGunesR * pow(max(dot(n, h), 0.), 42.) * .07 * g;      // (parıltıya katılmaz: ışık taşması yapmasın)
    float tepe = smoothstep(.06, .2, length(n.xz));
    c = mix(c, tonla(dogrusal(vec3(.36, .84, .8)) * isikK), tepe * .14 * (1. - F) * (1. - derinK * .6));
  }
  c += par;
  oRenk = vec4(c, clamp(a, 0., 1.));
  oParlak = vec4(par * .5, clamp(a, 0., 1.));
}`;

// Döner yüzeyler: ahşap taban, cam, zemindeki gölge, iç gök, halka
const V_AG = `${V_ORTAK}
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN;
uniform vec3 uKonum, uBoyut;
out vec3 vDunya; out vec3 vN; out vec3 vYerel;
void main() { vec3 p = aP * uBoyut + uKonum; vDunya = p; vN = aN; vYerel = aP; gl_Position = izdusum(p); }`;

const F_AG = `${F_ORTAK}
in vec3 vDunya; in vec3 vN; in vec3 vYerel;
uniform int uMod; uniform vec4 uRenk; uniform vec3 uGokUst, uGokAlt, uBoyut; uniform mat3 uM; uniform float uGeceK, uGokkusagi;
void main() {
  vec3 n = normalize(vN);
  if (uMod == 0) {
    // Ahşap taban: halkalı üst yüz, yanlarda damar
    float ac = atan(vYerel.z, vYerel.x), rr = length(vYerel.xz);
    float damar = n.y > .7 ? sin(rr * 1.9 + gurultu(vec2(ac * 2.5, rr * .35)) * 4.) : sin(vYerel.y * 9. + gurultu(vec2(ac * 14., vYerel.y * 1.5)) * 5.);
    vec3 alb = dogrusal(uRenk.rgb) * (.9 + .1 * damar) * (.94 + .12 * gurultu(vec2(ac * 40., rr + vYerel.y * 3.)));
    float nl = max(dot(n, uGunes), 0.);
    vec3 c = alb * (mix(uYerR, uGokR, n.y * .5 + .5) + uGunesR * nl);
    vec3 h = normalize(uGunes + bakis(vDunya));
    c += uGunesR * pow(max(dot(n, h), 0.), 40.) * .12;
    c *= mix(.72, 1., smoothstep(${(YB).toFixed(2)}, ${(YM + .4).toFixed(2)}, vDunya.y) * .5 + .5);
    oRenk = vec4(tonla(c), 1.); oParlak = vec4(0., 0., 0., 1.);
  } else if (uMod == 1) {
    // Cam: kenarda belirgin, ortada neredeyse görünmez; stüdyo ışığı gibi iki yumuşak yansıma
    vec3 nv = uM * n;
    float ky = clamp(1. - abs(nv.z), 0., 1.), kenar = pow(ky, 3.4) * .5 + pow(ky, 10.) * 1.1;
    float y1 = smoothstep(.13, .03, abs(nv.x + .56)) * smoothstep(-.28, .1, nv.y) * smoothstep(.86, .5, nv.y);
    float y2 = smoothstep(.05, .012, abs(nv.x - .7)) * smoothstep(-.1, .2, nv.y) * smoothstep(.7, .4, nv.y);
    vec3 h = normalize(uGunes + bakis(vDunya));
    float par = pow(max(dot(n, h), 0.), 9000.) * .28;
    float isik = clamp(dot(uGokR, vec3(.33)) * .9 + dot(uGunesR, vec3(.2)), .12, 1.2);
    float a = (.02 + kenar * .42) * uRenk.a + (y1 * .2 + y2 * .13) * isik * uRenk.a;
    vec3 c = mix(uRenk.rgb * .9, vec3(1.), .35 + kenar * .3) * isik * (.02 + kenar * .42) * uRenk.a + vec3(1.) * (y1 * .2 + y2 * .13) * isik * uRenk.a + uGunesR * par * .8 * uRenk.a;
    float dip = 1. - smoothstep(${(Y0).toFixed(2)}, ${(Y0 + 1.3).toFixed(2)}, vDunya.y);
    c += uRenk.rgb * dip * .16 * isik * uRenk.a; a += dip * .2 * uRenk.a;
    oRenk = vec4(c, clamp(a + par * .8 * uRenk.a, 0., 1.)); oParlak = vec4(uGunesR * par * .5 * uRenk.a, 0.);
  } else if (uMod == 2) {
    // Zemine düşen gölge
    float r = length(vYerel.xz);
    float a = uRenk.a * ((1. - smoothstep(.5, 1., r)) * .75 + (1. - smoothstep(.72, .9, r)) * .55);
    oRenk = vec4(0., 0., 0., a); oParlak = vec4(0.);
  } else if (uMod == 3) {
    // Dökülecek yüksekliği gösteren ince halka
    float u = length(vYerel.xz) * uBoyut.x, a = (1. - smoothstep(.03, .11, abs(u - (uBoyut.x - .12)))) * uRenk.a;
    oRenk = vec4(uRenk.rgb * a, a); oParlak = vec4(0., 0., 0., a);
  } else {
    // Fanusun içindeki gök: arka camın iç yüzü
    float yuk = clamp((vDunya.y - ${(Y0).toFixed(1)}) / ${(HC + RDG).toFixed(1)}, 0., 1.);
    vec3 c = mix(uGokAlt, uGokUst, pow(yuk, .8));
    vec3 dir = normalize(vDunya - vec3(EKSEN.x, ${(Y0 + HC * .6).toFixed(1)}, EKSEN.y));
    vec2 yk = vec2(atan(dir.z, dir.x) * 26., dir.y * 40.), yz = floor(yk);
    float yildiz = step(.972, h21(yz)) * (1. - smoothstep(.06, .2, length(fract(yk) - .5 - (vec2(h21(yz + 1.), h21(yz + 2.)) - .5) * .5)));
    yildiz *= uGeceK * smoothstep(.1, .45, yuk) * (.55 + .45 * sin(uZaman * (1. + h21(yz + 3.) * 2.) + h21(yz) * 40.));
    c += yildiz;
    // Güneşin ya da ayın tekeri
    float gd = dot(dir, uGunes), teker = smoothstep(.9972, .9988, gd);
    vec3 tekerR = mix(vec3(1., .95, .78), vec3(.86, .92, 1.), uGeceK);
    c = mix(c, tekerR, teker) + tekerR * pow(max(gd, 0.), 60.) * .22;
    // Gökkuşağı: güneşin karşısında, yağmurdan sonra
    float ga = uRenk.a;
    if (uGokkusagi > .01) {
      vec3 karsi = normalize(vec3(-uGunes.x, -min(uGunes.y, .3), -uGunes.z));
      float bant = (acos(clamp(dot(dir, karsi), -1., 1.)) - .7) / .1;
      float gk = uGokkusagi * smoothstep(0., .2, bant) * smoothstep(1., .8, bant) * smoothstep(.02, .3, yuk);
      c = mix(c, .5 + .5 * cos(6.2832 * (.82 - bant * .8 + vec3(0., .33, .67))), gk * .75);
      ga = max(ga, gk * .6);
    }
    ga = max(ga, teker * .9);
    oRenk = vec4(c * ga, ga); oParlak = vec4(vec3(yildiz * .5) + tekerR * teker * .5, ga);
  }
}`;

// Parçacıklar: ekrana dönük yumuşak benekler
const V_TOZ = `${V_ORTAK}
layout(location=0) in vec4 aP; layout(location=1) in vec4 aRenk; layout(location=2) in vec4 aEk;
out vec2 vK; out vec4 vRenk; out vec2 vEk;
void main() {
  vec2 k = KOSE[gl_VertexID] * 2. - 1.;
  vec4 c = izdusum(aP.xyz);
  float uz = 1. + aEk.x * 12.;
  c.xy += k * vec2(1., uz) * aP.w * (uPersp.x > .5 ? uPersp.yz : uOlcek.xy);
  vK = k; vRenk = aRenk; vEk = aEk.yz;
  gl_Position = c;
}`;
const F_TOZ = `#version 300 es
precision highp float;
in vec2 vK; in vec4 vRenk; in vec2 vEk;
layout(location=0) out vec4 oRenk; layout(location=1) out vec4 oParlak;
void main() {
  float r = length(vK);
  if (r > 1.) discard;
  float a = vRenk.a * (vEk.y > .5 ? 1. - smoothstep(.55, 1., r) : pow(1. - r, 1.6));
  vec3 c = vRenk.rgb * a;
  float katki = vEk.x;                      // 1: ışık saçar (üstüne eklenir), 0: örter
  oRenk = vec4(c * (1. + katki * .6), a * (1. - katki));
  oParlak = vec4(c * katki * 1.3, a * (1. - katki));
}`;

// Tam ekran geçişler: ışıltı (bloom) ve son bileşim (odak bulanıklığı)
const V_EKRAN = `#version 300 es
out vec2 vUv;
void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); vUv = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
const F_KUCULT = `#version 300 es
precision highp float;
in vec2 vUv; uniform sampler2D uT; uniform vec2 uCoz; uniform float uGuc; out vec4 o;
void main() {
  o = (texture(uT, vUv + vec2(-1., -1.) * uCoz) + texture(uT, vUv + vec2(1., -1.) * uCoz) + texture(uT, vUv + vec2(-1., 1.) * uCoz) + texture(uT, vUv + vec2(1., 1.) * uCoz)) * .25 * uGuc;
}`;
const F_SON = `#version 300 es
precision highp float;
in vec2 vUv; uniform sampler2D uT, uD, uI; uniform vec2 uCoz; uniform float uOdak, uAlan, uNet, uIsilti; out vec4 o;
const vec2 DISK[16] = vec2[16](vec2(.2, .1), vec2(-.25, .25), vec2(.1, -.42), vec2(-.5, -.15), vec2(.5, .3), vec2(-.1, .62), vec2(.42, -.5), vec2(-.62, .42),
  vec2(.75, -.1), vec2(-.4, -.7), vec2(.3, .8), vec2(-.88, .05), vec2(.72, .62), vec2(.05, -.95), vec2(-.65, .75), vec2(.95, -.4));
float coc(float z) { if (z > .99995) return 0.; float vz = (1. - 2. * z) * ${ZR.toFixed(1)}; return clamp((abs(vz - uOdak) - uNet) / 34., 0., 1.); }
void main() {
  vec4 c = texture(uT, vUv);
  if (uAlan > 0.) {
    float r0 = coc(texture(uD, vUv).r) * uAlan;
    if (r0 > .6) {
      vec4 top = c; float ag = 1.;
      for (int i = 0; i < 16; i++) {
        vec2 k = vUv + DISK[i] * r0 * uCoz;
        float w = clamp(coc(texture(uD, k).r) * uAlan / max(r0 * length(DISK[i]), .6), 0., 1.);
        top += texture(uT, k) * w; ag += w;
      }
      c = top / ag;
    }
  }
  if (uIsilti > 0.) { vec3 b = texture(uI, vUv).rgb * uIsilti; c.rgb += b; c.a = max(c.a, clamp(dot(b, vec3(.45)), 0., 1.)); }
  // Renk dengesi: biraz daha doygun ve kontrastlı; aydınlıklar ılık, gölgeler serin
  if (c.a > .003) {
    vec3 u = c.rgb / c.a;                                   // saydam masaüstü modunda ışıltı 1'i aşabilir: kırpılmaz
    float l = dot(u, vec3(.2126, .7152, .0722));
    u = mix(vec3(l), u, 1.1);
    vec3 k = clamp(u, 0., 1.);
    u += (k * k * (3. - 2. * k) - k) * .16;
    u += vec3(.014, .004, -.014) * (clamp(l, 0., 1.) - .45);
    c.rgb = max(u, 0.) * c.a;
  }
  o = c;
}`;

