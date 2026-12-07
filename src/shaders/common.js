// GLSL building blocks shared by every material so sky, haze, lighting and the meadow palette
// agree everywhere by construction.
import { CLOUD_MIN_H, CLOUD_MAX_H, DENSITY, SHADE_SUN } from '../world/cloudfield.js';

export const NOISE = /* glsl */`
float hash11(float p){ p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
vec3 hash32(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yxz + 33.33); return fract((p3.xxy + p3.yzz) * p3.zyx); }
float hash13(vec3 p3){ p3 = fract(p3 * 0.1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
vec4 hash42(vec2 p){ vec4 p4 = fract(vec4(p.xyxy) * vec4(0.1031, 0.1030, 0.0973, 0.1099)); p4 += dot(p4, p4.wzxy + 33.33); return fract((p4.xxyz + p4.yzzw) * p4.zywx); }

float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), u.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), u.x), u.y);
}
float vnoise3(vec3 p){
  vec3 i = floor(p), f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash13(i), hash13(i + vec3(1,0,0)), u.x), mix(hash13(i + vec3(0,1,0)), hash13(i + vec3(1,1,0)), u.x), u.y),
    mix(mix(hash13(i + vec3(0,0,1)), hash13(i + vec3(1,0,1)), u.x), mix(hash13(i + vec3(0,1,1)), hash13(i + vec3(1,1,1)), u.x), u.y), u.z);
}
const mat2 ROT2 = mat2(0.8, -0.6, 0.6, 0.8);
float fbm2(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 2; i++){ s += a * vnoise(p); p = ROT2 * p * 2.03; a *= 0.5; } return s / 0.75; }
float fbm3(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 3; i++){ s += a * vnoise(p); p = ROT2 * p * 2.03; a *= 0.5; } return s / 0.875; }
float fbm4(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * vnoise(p); p = ROT2 * p * 2.03; a *= 0.5; } return s / 0.9375; }
float fbm5(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ s += a * vnoise(p); p = ROT2 * p * 2.03; a *= 0.5; } return s / 0.96875; }
float saturate(float x){ return clamp(x, 0.0, 1.0); }
vec3 saturate(vec3 x){ return clamp(x, 0.0, 1.0); }
float remap(float v, float a, float b){ return clamp((v - a) / (b - a), 0.0, 1.0); }
`;

/** Tileable noise texture lookups (cheaper than hash noise in hot fragment paths). */
export const NOISE_TEX = /* glsl */`
uniform sampler2D uNoiseTex;   // RGBA: four independent tileable noise fields, 256px
vec4 ntex(vec2 p){ return texture(uNoiseTex, p / 256.0); }
`;

export const ATMOSPHERE = /* glsl */`
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform vec3 uSunColor;
uniform vec3 uSkyZenith;
uniform vec3 uSkyMid;
uniform vec3 uSkyHorizon;
uniform vec3 uSunHalo;
uniform vec3 uAmbSky;
uniform vec3 uAmbGround;
uniform vec4 uFog;
uniform vec4 uWeather; // x=snowCover, y=night, z=snowFall, w=cityGlow
uniform vec4 uEnvFX;   // x=sunset, y=aurora, z=fireflies, w=biolum
uniform vec3 uCamPos;
uniform vec4 uCloudFlow;

vec2 cloudSourceXZ(vec2 worldXZ){
  return mat2(uCloudFlow.x, uCloudFlow.y, -uCloudFlow.y, uCloudFlow.x) * worldXZ + uCloudFlow.zw;
}

// Clear-sky radiance for a view direction (no sun/moon disc, no clouds).
vec3 skyBase(vec3 d){
  float y = max(d.y, 0.0);
  // Sunset pulls the warm sun glow gracefully lower toward the horizon; night tracks the full moon
  vec3 sunsetDir = normalize(vec3(uSunDir.x, 0.145, uSunDir.z));
  vec3 celDir = normalize(mix(mix(uSunDir, sunsetDir, uEnvFX.x), uMoonDir, uWeather.y));
  float mu = dot(d, celDir);
  float hz = pow(1.0 - y, 5.0);
  vec3 c = mix(uSkyMid, uSkyZenith, pow(y, 0.62));
  c = mix(c, uSkyHorizon, hz);
  // Rosy-peach dusk band across the mid-low horizon during sunset
  if (uEnvFX.x > 0.01) {
    float duskBand = exp(-pow((y - 0.11) * 7.5, 2.0)) * (0.45 + 0.55 * saturate(mu * 0.5 + 0.5));
    c += vec3(0.42, 0.16, 0.22) * duskBand * uEnvFX.x;
  }
  // forward-scattering glow around the sun (by day/sunset) or full moon (at night)
  float m = max(mu, 0.0);
  c += uSunHalo * (pow(m, 7.0) * 0.20 + pow(m, 40.0) * 0.28 + pow(m, 600.0) * 1.4) * (0.55 + 0.9 * hz);
  // slightly darker, bluer sky opposite the sun/moon
  c *= 1.0 - 0.14 * pow(max(-mu, 0.0), 2.0) * (1.0 - hz);
  return c;
}

// Aerial perspective: height fog with blue-biased extinction, converging on the sky at the horizon.
vec3 applyAtmosphere(vec3 col, vec3 P){
  vec3 v = P - uCamPos;
  float d = length(v);
  vec3 dir = v / max(d, 1e-4);
  float b = uFog.y;
  float c0 = uFog.x * exp(-max(uCamPos.y, 0.0) * b);
  float t = dir.y * b;
  float integ = abs(t) > 1e-5 ? (1.0 - exp(-d * t)) / t : d;
  float od = c0 * integ;
  vec3 ext = exp(-od * vec3(0.52, 0.86, 1.32));
  vec3 fd = normalize(vec3(dir.x, max(dir.y, 0.0) * 0.5 + 0.035, dir.z));
  vec3 ins = skyBase(fd);
  return col * ext + ins * (1.0 - ext);
}

// Soft cloud shadows drifting over the land and sea (defined in CLOUD_SHADOW).
float cloudShadow(vec2 xz, float time);
`;

/**
 * Cloud shadows, read off the weather map (world/cloudfield.js). Every material that shades the
 * ground or the sea includes this after NOISE; the uniforms come in through SKY_UNIFORMS.
 */
export const CLOUD_SHADOW = /* glsl */`
uniform sampler2DArray uCloudMap;   // the weather: layer 0 drifts downwind, layer 1 is anchored to the land
uniform vec4 uCloudXform;           // wind dir / map size (xy), -drift along the wind / map size (z), 0.5 (w)
uniform vec4 uCloudShade;           // x: how dark the shade gets; yz: centre, w: radius of the anchored cells

// The local clouds thin out over a ring round the island and leave the horizon to the baked deck.
// It is measured from where you are, not baked into the map, so it stays put while the map drifts.
float cloudRing(vec2 xz){
  return 1.0 - smoothstep(6200.0, 6800.0, length(xz));
}

// Map coordinates of a world position. The map's axes follow the wind (u downwind, v across it) and
// the weather slides along u, so a cloud stays on its wind line. drifted = 1 reads the moving
// weather where it has got to, 0 the anchored layer where it stands. (Not to be confused with
// sky.js's cloudUV, which maps a view direction on to the baked deck.)
vec2 weatherUV(vec2 xz, float drifted){
  float u = dot(xz, uCloudXform.xy);
  float v = dot(xz, vec2(uCloudXform.y, -uCloudXform.x));
  return vec2(u + uCloudXform.z * drifted, v) + uCloudXform.w;
}

// Weather at a world position: coverage, base / 4, top / 4, shade. (The cloud volume reads it too.)
// lod picks the map's sharpness: 0 is the 32 m texels, each level halves them.
vec4 cloudWeather(vec2 xz, float lod){
  float ring = cloudRing(xz);
  vec4 w = textureLod(uCloudMap, vec3(weatherUV(xz, 1.0), 0.0), lod);
  w.r *= ring;
  vec2 d = xz - uCloudShade.yz;
  if (dot(d, d) < uCloudShade.w * uCloudShade.w){
    vec4 a = textureLod(uCloudMap, vec3(weatherUV(xz, 0.0), 1.0), lod);
    w = a.r > w.r ? a : w;
  }
  return w;
}

float cloudShadow(vec2 xz, float time){
  vec2 uv = weatherUV(xz, 1.0);
  // the map already holds, for every patch of ground, how much cloud stands between it and the sun
  // the cloud that throws this shade stands up-sun of the ground it falls on, about 380 m up
  float s = texture(uCloudMap, vec3(uv, 0.0)).a * cloudRing(xz + uSunDir.xz / max(uSunDir.y, 0.18) * 380.0);
  vec2 d = xz - uCloudShade.yz;
  if (dot(d, d) < uCloudShade.w * uCloudShade.w) s = max(s, texture(uCloudMap, vec3(weatherUV(xz, 0.0), 1.0)).a);
  // a texel is 32 m across: rough up the edge so it is not the map's own
  s += (fbm2(uv * 173.0) - 0.5) * 0.22;
  return ${SHADE_SUN.toFixed(2)} - uCloudShade.x * smoothstep(0.10, 0.62, s);
}
`;

// The local clouds as the water sees them in its mirror: where the mirrored ray crosses the slab of
// air they live in, what the weather map says stands there and how much of the ray that cloud
// takes up. Weather and height only: no shape noise and no light march, because water is a hot path.
const CLOUD_FADE1 = 6500.0;         // metres: matches world/cloudvolume.js, past this the baked deck does the work
export const CLOUD_REFLECT = /* glsl */`
uniform float uCloudVolOn;          // 1 while the local clouds are being drawn at all
float cloudHg(float mu, float g){ float g2 = g * g; return (1.0 - g2) / (12.566 * pow(1.0 + g2 - 2.0 * g * mu, 1.5)); }
// origin is the point on the water, d the normalised, upward mirror ray. Premultiplied.
vec4 sampleLocalClouds(vec3 origin, vec3 d){
  if (uCloudVolOn < 0.5 || d.y <= 0.01 || origin.y >= ${CLOUD_MAX_H.toFixed(1)}) return vec4(0.0);
  float t0 = max((${CLOUD_MIN_H.toFixed(1)} - origin.y) / d.y, 0.0);
  float t1 = min((${CLOUD_MAX_H.toFixed(1)} - origin.y) / d.y, ${CLOUD_FADE1.toFixed(1)});
  if (t1 <= t0) return vec4(0.0);
  // three looks along the stretch of the ray that lies in that slab
  float span = t1 - t0, od = 0.0, shade = 0.0, far = t0, hfw = 0.0;
  for (int i = 0; i < 3; i++){
    float t = t0 + (0.15 + 0.35 * float(i)) * span;
    vec4 w = cloudWeather((origin + d * t).xz, log2(max(span / 90.0, 1.0)));
    if (w.r < 0.004) continue;
    vec3 p = origin + d * t;
    // (the real cloud reaches 50..112 % of the map's height depending on the noise: the mean of that)
    float base = w.g * 1020.0, thick = max(w.b * 1020.0 - base, 1.0) * ${((DENSITY.tower0 + DENSITY.tower1) / 2).toFixed(2)};
    float hf = (p.y - base) / thick;
    if (hf <= 0.0 || hf >= 1.0) continue;
    // the same vertical profile as the volume pass: a flat base that fills in over a few metres, a rounded top
    float profile = smoothstep(0.0, ${DENSITY.base.toFixed(1)}, p.y - base) * (1.0 - smoothstep(${DENSITY.crown.toFixed(2)}, 1.0, hf));
    // how far the ray has in cloud either side of this point, at this steepness
    float chord = min(2.0 * min(hf, 1.0 - hf) * thick / d.y, span * 0.5);
    float o = 0.9 * w.r * profile * chord;
    if (o > od){ od = o; shade = w.a; far = t; hfw = hf; }
  }
  if (od <= 0.0) return vec4(0.0);
  float a = (1.0 - exp(-od * 0.010)) * (1.0 - smoothstep(${(4500).toFixed(1)}, ${CLOUD_FADE1.toFixed(1)}, far));
  // seen from below: the base, as the volume pass lights it (the weather's baked shade stands in for the light march)
  float mu = clamp(dot(d, uSunDir), -1.0, 1.0);
  float phase = 0.74 + 2.3 * min(cloudHg(mu, 0.80), 1.4) + 0.5 * cloudHg(mu, -0.3);
  // (the volume pass keeps a floor under the sun's share for the light that scatters through: 0.62 * exp(-od / 4.5))
  float beer = max(exp(-shade * 3.0), 0.62 * exp(-shade * 0.66));
  vec3 S = (uSunColor * beer * phase * 0.40 + (uAmbSky * 0.95 + uAmbGround * 0.30) * (0.75 + 0.25 * hfw) * 0.55) * 0.8;
  return vec4(S * a, a);
}
`;

/** World-space lookups into the baked terrain maps. */
export const TERRAIN_LOOKUP = /* glsl */`
uniform sampler2D uHeightTex;
uniform sampler2D uSplatTex;
uniform sampler2D uLightTex;
uniform vec4 uWorld;   // size, 1/size, texel(uv), lodBias
vec2 worldUV(vec2 xz){ return xz * uWorld.y + 0.5; }
// light map blue channel -> metres offshore (+) / inland (-); stored as d / (|d| + 16)
float shoreDist(float b){ float t = b * 2.0 - 1.0; return 16.0 * t / max(1.0 - abs(t), 0.004); }
float terrainH(vec2 xz){ return textureLod(uHeightTex, worldUV(xz), 0.0).r; }
float terrainHLod(vec2 xz, float lod){ return textureLod(uHeightTex, worldUV(xz), lod).r; }
vec3 terrainN(vec2 xz, float lod){
  vec2 uv = worldUV(xz);
  float e = uWorld.z * exp2(lod);
  float hl = textureLod(uHeightTex, uv - vec2(e, 0.0), lod).r;
  float hr = textureLod(uHeightTex, uv + vec2(e, 0.0), lod).r;
  float hd = textureLod(uHeightTex, uv - vec2(0.0, e), lod).r;
  float hu = textureLod(uHeightTex, uv + vec2(0.0, e), lod).r;
  return normalize(vec3(hl - hr, 2.0 * e * uWorld.x, hd - hu));
}
`;

/** The meadow palette: shared by the terrain, the grass blades and the far-field flower tint. */
export const MEADOW = /* glsl */`
// Slow colour drift across the island: emerald hollows, sun-bleached crests.
vec3 meadowTint(vec2 xz, float wet){
  float a = vnoise(xz * 0.0031 + 11.0);
  float b = vnoise(xz * 0.0125 - 5.0);
  float c = vnoise(xz * 0.047 + 2.0);
  vec3 lush = vec3(0.085, 0.235, 0.050);
  vec3 fresh = vec3(0.190, 0.315, 0.068);
  vec3 dry = vec3(0.390, 0.365, 0.130);
  vec3 col = mix(lush, fresh, smoothstep(0.22, 0.78, a * 0.6 + b * 0.4));
  col = mix(col, dry, smoothstep(0.38, 0.80, b * 0.5 + c * 0.5) * (1.0 - wet) * 0.85);
  col = mix(col, lush * 0.92, wet * 0.65);
  return col;
}

// Flower species palette. s = species field (0..1), r = per-flower random.
// Drifts along s: pink cosmos | white daisy | lavender | gold | poppy (a rare accent).
const float SP1 = 0.42, SP2 = 0.60, SP3 = 0.78, SP4 = 0.90;
vec3 flowerPetal(float s, float r){
  vec3 pinkA = vec3(0.90, 0.16, 0.46), pinkB = vec3(0.97, 0.42, 0.66), pinkC = vec3(0.97, 0.76, 0.87);
  vec3 white = vec3(0.97, 0.96, 0.90);
  vec3 lavA = vec3(0.42, 0.26, 0.82), lavB = vec3(0.66, 0.50, 0.93);
  vec3 red = vec3(0.90, 0.07, 0.035), orange = vec3(0.98, 0.36, 0.05);
  vec3 gold = vec3(0.99, 0.72, 0.05), lemon = vec3(0.98, 0.90, 0.30);
  vec3 blue = vec3(0.16, 0.36, 0.92);
  vec3 c;
  if (s < SP1){
    c = r < 0.42 ? pinkA : (r < 0.76 ? pinkB : (r < 0.90 ? pinkC : white));
  } else if (s < SP2){
    c = r < 0.62 ? white : (r < 0.80 ? lemon : (r < 0.92 ? pinkC : gold));
  } else if (s < SP3){
    c = r < 0.48 ? lavA : (r < 0.80 ? lavB : (r < 0.90 ? blue : white));
  } else if (s < SP4){
    c = r < 0.6 ? gold : (r < 0.85 ? lemon : (r < 0.94 ? white : orange));
  } else {
    c = r < 0.66 ? red : (r < 0.84 ? orange : (r < 0.93 ? pinkA : white));
  }
  return c;
}
// species silhouette: x = petal count, y = eye size, z = head size, w = stem height
vec4 flowerShape(float s){
  if (s < SP1) return vec4(8.0, 0.24, 1.12, 1.06);
  if (s < SP2) return vec4(14.0, 0.36, 0.84, 0.80);
  if (s < SP3) return vec4(6.0, 0.20, 0.80, 0.92);
  if (s < SP4) return vec4(5.0, 0.26, 0.74, 0.72);
  return vec4(5.0, 0.30, 1.10, 0.90);
}
// Average colour of a drift, for the far-field tint.
vec3 flowerMean(float s){
  vec3 pink = vec3(0.94, 0.36, 0.60);
  vec3 daisy = vec3(0.96, 0.92, 0.72);
  vec3 lav = vec3(0.52, 0.38, 0.86);
  vec3 gold = vec3(0.98, 0.76, 0.14);
  vec3 poppy = vec3(0.90, 0.20, 0.10);
  vec3 c = mix(pink, daisy, smoothstep(SP1 - 0.03, SP1 + 0.03, s));
  c = mix(c, lav, smoothstep(SP2 - 0.03, SP2 + 0.03, s));
  c = mix(c, gold, smoothstep(SP3 - 0.03, SP3 + 0.03, s));
  c = mix(c, poppy, smoothstep(SP4 - 0.03, SP4 + 0.03, s));
  return c;
}
`;

/** Wind: gust fronts that sweep the meadow, shared by blades, flowers and the far-field ground. */
export const WIND = /* glsl */`
uniform vec4 uWind;     // dir.xz, strength, time
float windGust(vec2 xz, float t){
  vec2 d = uWind.xy;
  vec2 a = vec2(dot(xz, d), dot(xz, vec2(-d.y, d.x)));          // along / across the wind
  // long fronts drifting downwind, with faster ripples riding on them
  float g1 = textureLod(uNoiseTex, vec2(a.x - t * 12.0, a.y * 0.42) / 256.0 * 0.62, 0.0).r;
  float g2 = textureLod(uNoiseTex, vec2(a.x - t * 19.0, a.y * 0.55) / 256.0 * 2.3 + 0.31, 0.0).g;
  float g = g1 * 0.72 + g2 * 0.28;
  return smoothstep(0.28, 0.80, g);
}
// the rider's wake: xy = push (m, world xz), z = pressure 0..1, w = foam
uniform sampler2D uWakeTex;
uniform vec4 uWake;
vec4 wakeAt(vec2 xz){
  vec2 uv = (xz - uWake.xy) * uWake.z + 0.5;
  vec2 e = min(uv, 1.0 - uv);
  float inside = smoothstep(0.0, 0.04, min(e.x, e.y));
  return textureLod(uWakeTex, uv, 0.0) * inside;
}
`;

/** Where the wake has torn petals off the flowers: a map of the whole island (fx/strip.js). */
export const STRIP = /* glsl */`
uniform sampler2D uStripTex;
// share of the petals gone: 0 = untouched .. 1 = bare
float strippedAt(vec2 uv){ return textureLod(uStripTex, uv, 0.0).r; }
float strippedFiltered(vec2 uv){ return texture(uStripTex, uv).r; }
`;

/** The rider's shadow on the world: a small sun-space depth map, wider and fainter with distance. */
export const SHADOW = /* glsl */`
uniform sampler2D uShadowTex;
uniform mat4 uShadowMat;
uniform float uShadowOn;   // 0 off, 1 standard depth, 2 reversed depth
float riderShadow(vec3 P){
  if (uShadowOn < 0.5) return 1.0;
  vec3 s = (uShadowMat * vec4(P, 1.0)).xyz;
  if (s.x < 0.0 || s.x > 1.0 || s.y < 0.0 || s.y > 1.0 || s.z > 1.0 || s.z < 0.0) return 1.0;
  float drop = max(s.z - 0.492, 0.0) * 59.0;                 // metres below the rider along the light
  float rad = clamp(1.4 + drop * 2.6, 1.4, 30.0) / 1024.0;
  float rot = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
  float acc = 0.0;
  for (int i = 0; i < 10; i++){
    float fi = float(i);
    float r = sqrt((fi + 0.5) / 10.0);
    float a = fi * 2.3999632 + rot;
    float d = texture(uShadowTex, s.xy + vec2(cos(a), sin(a)) * r * rad).r;
    if (uShadowOn > 1.5) d = 1.0 - d;
    acc += step(s.z - 0.006, d);
  }
  float lit = acc / 10.0;
  float edge = smoothstep(0.0, 0.10, min(min(s.x, 1.0 - s.x), min(s.y, 1.0 - s.y)));
  float fadeOut = 1.0 - smoothstep(22.0, 52.0, drop);
  return mix(1.0, lit, edge * fadeOut);
}
`;

/**
 * The towns' shadows: one sun-space depth map per town, drawn once at load (world/town.js).
 * x, y of uTownShP: 0 off / 1 standard depth / 2 reversed; z, w: metres of depth each map spans.
 */
const TOWN_SHADOW_UNIFORMS = /* glsl */`
uniform sampler2D uTownSh0;
uniform sampler2D uTownSh1;
uniform mat4 uTownShM0;
uniform mat4 uTownShM1;
uniform vec4 uTownShP;
`;
export const TOWN_SHADOW = /* glsl */`
${TOWN_SHADOW_UNIFORMS}
float townSh1(sampler2D tex, mat4 M, float on, float range, vec3 P, vec3 N){
  if (on < 0.5) return 1.0;
  vec3 s = (M * vec4(P + N * 0.07, 1.0)).xyz;
  if (s.x <= 0.0 || s.x >= 1.0 || s.y <= 0.0 || s.y >= 1.0 || s.z >= 1.0 || s.z <= 0.0) return 1.0;
  float bias = 0.10 / range;
  vec2 texel = 1.0 / vec2(textureSize(tex, 0));
  float rot = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
  float acc = 0.0;
  for (int i = 0; i < 6; i++){
    float fi = float(i);
    float r = sqrt((fi + 0.5) / 6.0) * 1.7;
    float a = fi * 2.3999632 + rot;
    float d = texture(tex, s.xy + vec2(cos(a), sin(a)) * r * texel).r;
    if (on > 1.5) d = 1.0 - d;
    acc += step(s.z - bias, d);
  }
  float edge = smoothstep(0.0, 0.02, min(min(s.x, 1.0 - s.x), min(s.y, 1.0 - s.y)));
  return mix(1.0, acc / 6.0, edge);
}
// 1 in the sun, 0 in a building's shadow. N = the surface normal (keeps a wall out of its own shadow).
float townShadow(vec3 P, vec3 N){
  return townSh1(uTownSh0, uTownShM0, uTownShP.x, uTownShP.z, P, N) * townSh1(uTownSh1, uTownShM1, uTownShP.y, uTownShP.w, P, N);
}
`;
/** The same for vertex shaders (grass blades): one tap, no dithering. */
export const TOWN_SHADOW_V = /* glsl */`
${TOWN_SHADOW_UNIFORMS}
float townShV1(sampler2D tex, mat4 M, float on, float range, vec3 P){
  if (on < 0.5) return 1.0;
  vec3 s = (M * vec4(P, 1.0)).xyz;
  if (s.x <= 0.0 || s.x >= 1.0 || s.y <= 0.0 || s.y >= 1.0 || s.z >= 1.0 || s.z <= 0.0) return 1.0;
  float d = textureLod(tex, s.xy, 0.0).r;
  if (on > 1.5) d = 1.0 - d;
  return step(s.z - 0.25 / range, d);
}
float townShadowV(vec3 P){
  return townShV1(uTownSh0, uTownShM0, uTownShP.x, uTownShP.z, P) * townShV1(uTownSh1, uTownShM1, uTownShP.y, uTownShP.w, P);
}
`;

/**
 * The towns' ground: r cobbles, g flagstones, b bare earth, a nothing grows here.
 * One mask per town (tools/town/fit_terrain.py); uTownRect = x0, z0, 1/width, 1/depth (0 = none).
 */
const TOWN_MASK_UNIFORMS = /* glsl */`
uniform sampler2D uTownMask0;
uniform sampler2D uTownMask1;
uniform vec4 uTownRect0;
uniform vec4 uTownRect1;
`;
export const TOWN_MASK = /* glsl */`
${TOWN_MASK_UNIFORMS}
vec4 townMask(vec2 xz){
  vec2 a = (xz - uTownRect0.xy) * uTownRect0.zw;
  if (uTownRect0.z > 0.0 && a.x > 0.0 && a.x < 1.0 && a.y > 0.0 && a.y < 1.0) return texture(uTownMask0, a);
  vec2 b = (xz - uTownRect1.xy) * uTownRect1.zw;
  if (uTownRect1.z > 0.0 && b.x > 0.0 && b.x < 1.0 && b.y > 0.0 && b.y < 1.0) return texture(uTownMask1, b);
  return vec4(0.0);
}
`;
export const TOWN_MASK_V = /* glsl */`
${TOWN_MASK_UNIFORMS}
vec4 townMaskV(vec2 xz){
  vec2 a = (xz - uTownRect0.xy) * uTownRect0.zw;
  if (uTownRect0.z > 0.0 && a.x > 0.0 && a.x < 1.0 && a.y > 0.0 && a.y < 1.0) return textureLod(uTownMask0, a, 0.0);
  vec2 b = (xz - uTownRect1.xy) * uTownRect1.zw;
  if (uTownRect1.z > 0.0 && b.x > 0.0 && b.x < 1.0 && b.y > 0.0 && b.y < 1.0) return textureLod(uTownMask1, b, 0.0);
  return vec4(0.0);
}
`;

export const TONEMAP = /* glsl */`
// ACES fitted (Stephen Hill), tuned for a bright saturated look
vec3 RRTAndODTFit(vec3 v){ vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
vec3 acesFilm(vec3 c){
  const mat3 inM = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
  const mat3 outM = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
  c = inM * c; c = RRTAndODTFit(c); c = outM * c; return clamp(c, 0.0, 1.0);
}
vec3 toSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
`;
