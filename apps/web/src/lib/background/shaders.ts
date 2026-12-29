import { backgroundConfig } from "./config";

/** Konversi hex (#rrggbb) ke literal vec3 GLSL. */
const hexToVec3 = (hex: string): string => {
  const r = Number.parseInt(hex.slice(1, 3), 16) / 255;
  const g = Number.parseInt(hex.slice(3, 5), 16) / 255;
  const b = Number.parseInt(hex.slice(5, 7), 16) / 255;
  return `vec3(${r.toFixed(4)}, ${g.toFixed(4)}, ${b.toFixed(4)})`;
};

const vec3FromArray = (values: readonly number[]): string =>
  `vec3(${values.map((v) => v.toFixed(3)).join(", ")})`;

/** Vertex shader: quad layar penuh (triangle strip, 4 vertex). */
export const vertexShaderSource = `
attribute vec2 aPosition;

void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

/**
 * Fragment shader background studio — seluruh nilai tunable disuntik dari
 * backgroundConfig sebagai konstanta GLSL agar loop bound tetap konstan
 * (syarat GLSL ES 1.0) dan config tetap di file terpisah.
 *
 * Isi efek: kabut FBM domain-warp yang dibatasi mask elips TENGAH layar
 * (memudar ke segala arah dari pusat), motes debu prosedural,
 * vignette gradasi pinggir-ke-tengah, dan film grain temporal.
 */
export const createFragmentShaderSource = (): string => {
  const c = backgroundConfig;
  return `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uMouse;

#define FOG_OCTAVES ${c.fog.octaves}
#define DUST_COUNT ${c.dust.count}

const vec3 FOG_DARK = ${hexToVec3(c.colors.fogDark)};
const vec3 FOG_LIGHT = ${hexToVec3(c.colors.fogLight)};
const vec3 DUST_COLOR = ${vec3FromArray(c.colors.dust)};
const float FOG_SCALE = ${c.fog.scale.toFixed(2)};
const float FOG_SPEED = ${c.fog.speed.toFixed(3)};
const float FOG_PARALLAX = ${c.fog.parallax.toFixed(3)};
const float FOG_MIX = ${c.fog.mix.toFixed(2)};
const float FOG_CENTER_Y = ${c.fog.centerY.toFixed(2)};
const float FOG_MASK_INNER = ${c.fog.maskInner.toFixed(2)};
const float FOG_MASK_OUTER = ${c.fog.maskOuter.toFixed(2)};
const float FOG_MASK_X = ${c.fog.maskXScale.toFixed(2)};
const float FOG_MASK_Y = ${c.fog.maskYScale.toFixed(2)};
const float DUST_BRIGHTNESS = ${c.dust.brightness.toFixed(2)};
const float DUST_MIN_SPEED = ${c.dust.minSpeed.toFixed(3)};
const float DUST_MAX_SPEED = ${c.dust.maxSpeed.toFixed(3)};
const float DUST_MIN_SIZE = ${c.dust.minSize.toFixed(2)};
const float DUST_MAX_SIZE = ${c.dust.maxSize.toFixed(2)};
const float GRAIN_STRENGTH = ${c.grain.strength.toFixed(3)};
const float VIGNETTE_STRENGTH = ${c.vignette.strength.toFixed(2)};
const float VIGNETTE_INNER = ${c.vignette.inner.toFixed(2)};
const float VIGNETTE_OUTER = ${c.vignette.outer.toFixed(2)};

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < FOG_OCTAVES; i++) {
    value += amplitude * noise(p);
    p = rot * p * 2.0 + 11.7;
    amplitude *= 0.5;
  }
  return value;
}

// Domain-warped FBM — pola kabut berlapis yang organik.
float fogField(vec2 p, vec2 m, float t) {
  vec2 q = vec2(
    fbm(p * FOG_SCALE + vec2(0.0, t) + m),
    fbm(p * FOG_SCALE + vec2(5.2, 1.3) - vec2(t * 0.7, 0.0) + m)
  );
  vec2 r = vec2(
    fbm(p * FOG_SCALE + 2.0 * q + vec2(1.7, 9.2) + 0.15 * t + m * 1.5),
    fbm(p * FOG_SCALE + 2.0 * q + vec2(8.3, 2.8) + 0.126 * t + m * 1.5)
  );
  return clamp(fbm(p * FOG_SCALE + 2.5 * r + vec2(0.0, 0.05 * t)), 0.0, 1.0);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution.xy;
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution.xy) / uResolution.y;
  vec2 m = (uMouse - 0.5) * FOG_PARALLAX;
  float t = uTime * FOG_SPEED;

  // Kabut tengah layar: FBM domain-warp dibatasi mask elips yang berpusat di
  // tengah dan memudar lembut ke segala arah.
  float fog = fogField(p, m, t);
  vec2 fp = (p - vec2(0.0, FOG_CENTER_Y)) * vec2(FOG_MASK_X, FOG_MASK_Y);
  float mask = 1.0 - smoothstep(FOG_MASK_INNER, FOG_MASK_OUTER, length(fp));
  float fogAmount = smoothstep(0.15, 0.85, fog) * mask * FOG_MIX;
  vec3 color = mix(FOG_DARK, FOG_LIGHT, fogAmount);

  // Motes debu: partikel prosedural kecil putih pudar yang melayang dengan
  // arah & kecepatan ACAK per partikel (wrap di tepi layar via fract).
  float aspect = uResolution.x / uResolution.y;
  float dust = 0.0;
  for (int i = 0; i < DUST_COUNT; i++) {
    float fi = float(i);
    float rx = hash(vec2(fi * 7.13, 1.7));
    float ry = hash(vec2(fi * 3.71, 9.2));
    // Arah drift acak per partikel, komponen -1..1 di kedua sumbu.
    vec2 dir = vec2(
      hash(vec2(fi * 2.17, 3.3)),
      hash(vec2(fi * 4.61, 8.8))
    ) * 2.0 - 1.0;
    float speed = mix(DUST_MIN_SPEED, DUST_MAX_SPEED, hash(vec2(fi * 5.31, 4.4)));
    // Koreksi aspect agar kecepatan piksel horizontal & vertikal seimbang.
    vec2 vel = vec2(dir.x / aspect, dir.y) * speed;
    float sizePx = mix(DUST_MIN_SIZE, DUST_MAX_SIZE, hash(vec2(fi * 9.17, 2.2)));
    float bright = mix(0.25, 0.6, hash(vec2(fi * 1.93, 6.6)));
    // Wobble sinusoidal kecil agar gerak terasa organik, bukan lintasan lurus.
    float px = fract(rx + uTime * vel.x + sin(uTime * 0.3 + fi * 2.4) * 0.01 + m.x * 0.5);
    float py = fract(ry + uTime * vel.y + cos(uTime * 0.23 + fi * 1.7) * 0.01);
    vec2 d = (uv - vec2(px, py)) * vec2(aspect, 1.0);
    float radius = sizePx / uResolution.y;
    dust += (1.0 - smoothstep(0.0, radius, length(d))) * bright;
  }
  color += DUST_COLOR * dust * DUST_BRIGHTNESS;

  // Vignette: gradasi gelap dari pinggir layar menuju tengah — pinggir gelap,
  // transisi lembut ke pusat yang terang.
  vec2 vc = uv - 0.5;
  vc.x *= aspect;
  float vig = 1.0 - smoothstep(VIGNETTE_INNER, VIGNETTE_OUTER, length(vc));
  color *= mix(1.0, vig, VIGNETTE_STRENGTH);

  // Film grain temporal yang sangat tipis.
  float grain = hash(uv * uResolution + vec2(fract(uTime * 7.0) * 137.0, fract(uTime * 3.0) * 71.0));
  color += (grain - 0.5) * GRAIN_STRENGTH;

  gl_FragColor = vec4(color, 1.0);
}
`;
};
