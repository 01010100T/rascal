/**
 * Konfigurasi background studio (WebGL fragment shader).
 * Semua nilai tunable untuk atmosfer dikumpulkan di sini agar mudah disetel
 * tanpa menyentuh logika renderer atau source shader.
 */
export const backgroundConfig = {
  colors: {
    /** Dasar kabut — hitam arang (juga warna dasar body). */
    fogDark: "#0a0a0a",
    /** Puncak kabut — abu-abu sangat gelap. */
    fogLight: "#1f1f22",
    /** Warna debu melayang (putih pudar). */
    dust: [0.9, 0.9, 0.88],
  },
  fog: {
    /** Skala noise — makin besar makin halus/lembut pola kabut. */
    scale: 2.2,
    /** Kecepatan evolusi kabut (sangat lambat sesuai spec). */
    speed: 0.05,
    /** Jumlah oktaf FBM (4–5 cukup untuk kabut lembut). */
    octaves: 5,
    /** Kekuatan parallax mouse pada kabut (0..1 uv). */
    parallax: 0.03,
    /** Kekuatan kabut keseluruhan (0..1). */
    mix: 0.9,
    /** Pusat vertikal kabut di ruang aspect-corrected (0 = tengah layar). */
    centerY: 0.0,
    /** Mask elips kabut: radius dalam (penuh) & luar (hilang). */
    maskInner: 3.0,
    maskOuter: 5.0,
    /** Skala mask: x besar = lebih sempit horizontal; y besar = lebih pendek. */
    maskXScale: 0.9,
    maskYScale: 1.5,
  },
  dust: {
    /** Jumlah motes debu — dinaikkan atas permintaan (drift acak & lebih ramai). */
    count: 250,
    /** Kecerahan keseluruhan debu. */
    brightness: 0.4,
    /** Magnitude kecepatan drift min/maks (uv/detik) — arah acak per partikel. */
    minSpeed: 0.01,
    maxSpeed: 0.035,
    /** Ukuran radius min/maks dalam pixel. */
    minSize: 0.6,
    maxSize: 2.4,
  },
  grain: {
    /** Kekuatan film grain temporal (±setengah nilai ini). */
    strength: 0.035,
  },
  vignette: {
    /** Kekuatan gradasi gelap dari pinggir menuju tengah (0..1). */
    strength: 0.7,
    /** Radius dalam (masih terang) & luar (gelap penuh) — mengatur lebar gradasi. */
    inner: 0.25,
    outer: 1.05,
  },
  render: {
    /** Batas lebar layar yang dianggap mobile (skala render diturunkan). */
    mobileBreakpoint: 768,
    /** Skala render di mobile (kabut lembut tetap halus walau di-upscale). */
    mobileScale: 1,
    /** Batas skala render desktop (mengikuti devicePixelRatio hingga nilai ini). */
    maxScaleDesktop: 1.5,
  },
} as const;

export type BackgroundConfig = typeof backgroundConfig;
