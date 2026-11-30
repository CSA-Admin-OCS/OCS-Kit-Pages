// The intro's shaders. One Points system: every dot has five resting places (attributes A to E) and the vertex shader moves it
// between them as the progress uniform passes through the timeline's windows. Each dot starts and ends its moves a little earlier or
// later than the others (its own random number), curls a little off its straight path while it travels, and takes its size and
// brightness from the same mix. Dots are small, soft and additive; only a few percent are bright.
import { T, STAGGER } from './timeline.js';

const f = (n) => Number(n).toFixed(4);
const v2 = (a) => `vec2(${f(a[0])}, ${f(a[1])})`;

export const vertexSource = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aA;   // starfield: x, y (-1..1 of what the camera sees at that depth), depth (0 near .. 1 far)
layout(location = 1) in vec3 aB;   // galaxy: radius (0..1), angle round the disc, height off it
layout(location = 2) in vec3 aC;   // ring: angle round the cylinder, height up its axis (-0.5..0.5), kind (0 row, 1 connector, 2 floor)
layout(location = 3) in vec3 aD;   // giant letters: x along the strip, y (px, up)
layout(location = 4) in vec3 aE;   // headline: x, y (px from the stage's centre, up), z = 1 if this dot becomes part of it
layout(location = 5) in vec4 aR;   // four random numbers

uniform mat4 uProj;
uniform mat4 uView;
uniform float uP;          // the smoothed scroll progress
uniform float uTime;
uniform float uDpr;
uniform float uFlat;       // the camera distance at which one world px is one css px
uniform float uHeroCam;    // the camera distance the starfield was laid out for
uniform vec2 uHalf;        // half the stage, in px
uniform float uTan;        // tan(fov / 2)
uniform float uGalR;       // galaxy radius, px
uniform float uGal;        // how far the galaxy has turned
uniform float uTiltG;      // galaxy tilt about x
uniform float uRing;       // ring radius, px
uniform float uBand;       // height of the ring's cylinder, px
uniform float uSpin;       // how far the ring has turned
uniform float uTilt;       // ring tilt about x
uniform float uLift;       // how far the ring is raised, px
uniform float uSlide;      // how far the letter strip has slid, px
uniform float uSwirl;      // how far a dot curls off its path while it travels, px
uniform float uLetGain;    // keeps the letters' brightness even when several dots share a place
uniform float uHeadGain;   // the same for the headline

out float vAlpha;

const vec2 W1 = ${v2(T.galaxy)};
const vec2 W2 = ${v2(T.ring)};
const vec2 W3 = ${v2(T.letters)};
const vec2 W4 = ${v2(T.head)};
const vec2 DOTS_OUT = ${v2(T.dotsOut)};
const float S1 = ${f(STAGGER.galaxy)};
const float S2 = ${f(STAGGER.ring)};
const float S3 = ${f(STAGGER.letters)};
const float S4 = ${f(STAGGER.head)};
const float ZNEAR = 0.45;
const float ZFAR = -2.4;

float win(vec2 w, float s, float r) { return smoothstep(w.x + s * r, w.y - s * (1.0 - r), uP); }
float bump(float t) { return 4.0 * t * (1.0 - t); }
vec3 rotX(vec3 v, float a) { float c = cos(a); float s = sin(a); return vec3(v.x, v.y * c - v.z * s, v.y * s + v.z * c); }

float hash(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vnoise(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
vec3 flow(vec3 p) { return vec3(vnoise(p), vnoise(p + vec3(31.4, 17.7, 5.2)), vnoise(p + vec3(7.1, 53.3, 19.9))) * 2.0 - 1.0; }

void main() {
  float rnd = aR.x;
  float t1 = win(W1, S1, rnd);
  float t2 = win(W2, S2, rnd);
  float t3 = win(W3, S3, rnd);
  float t4 = win(W4, S4, rnd);

  // A: the starfield, spread over everything the hero's camera sees
  float zA = mix(ZNEAR, ZFAR, aA.z) * uFlat;
  vec2 view = vec2(uHalf.x / uHalf.y, 1.0) * ((uHeroCam - zA) * uTan);
  vec3 pA = vec3(aA.xy * view * 1.03, zA);

  // B: a galaxy: a disc of spiral arms that turns faster near its middle
  float rB = aB.x * uGalR;
  float angB = aB.y + uGal * (0.45 + 2.4 / (1.0 + 8.0 * aB.x));
  vec3 pB = rotX(vec3(cos(angB) * rB, aB.z * uGalR, sin(angB) * rB), uTiltG);

  // C: a tilted ring: stacked rows on a wide cylinder, sparse connector lines, and an outline on the floor under it
  float isFloor = step(1.5, aC.z);
  float isLine = step(0.5, aC.z) - isFloor;
  float radC = uRing * (1.0 + 0.34 * isFloor);
  float angC = aC.x + uSpin;
  float yC = mix(aC.y * uBand, -0.5 * uBand - 0.14 * uRing, isFloor);
  vec3 pC = rotX(vec3(cos(angC) * radC, yC, sin(angC) * radC), uTilt) + vec3(0.0, uLift, 0.0);

  // D: giant letters on a strip that slides past. A dot whose letter is off screen waits as dust, and condenses as its letter arrives
  float xD = aD.x - uSlide;
  float form = 1.0 - smoothstep(0.95 * uHalf.x, 1.55 * uHalf.x, abs(xD));
  float formS = clamp((form - 0.25 * rnd) / 0.75, 0.0, 1.0);
  vec3 pD = mix(pA, vec3(xD, aD.y, 0.0), formS);

  // E: the headline: the dots that are letters at the end of the slide become it; the others stay dust
  float keep = step(0.5, aE.z);
  vec3 pE = mix(pA, vec3(aE.xy, 0.0), keep);

  vec3 p = mix(pA, pB, t1);
  p = mix(p, pC, t2);
  p = mix(p, pD, t3);
  p = mix(p, pE, t4);

  // a little curl off the straight path while a dot is travelling
  float moving = bump(t1) + bump(t2) + bump(t3) + bump(t4);
  p += flow(p * 0.0028 + vec3(0.0, 0.0, uP * 1.7)) * (uSwirl * moving);

  // brightness
  float depthC = clamp(pC.z / (uRing * 1.5) * 0.5 + 0.5, 0.0, 1.0);
  float aStar = 0.20 + 0.55 * aR.y;
  float aGal = (0.16 + 0.50 * aR.y) * (1.0 + 1.8 * exp(-aB.x * 8.0));
  float aRing = mix(0.14 + 0.78 * depthC * depthC, 0.55, isLine);
  aRing = mix(aRing, 0.30, isFloor);
  float fx = xD / (1.24 * uHalf.x);
  float focus = 0.74 + 0.26 * exp(-fx * fx);
  float aLet = mix(0.20, (0.92 + 0.08 * aR.y) * focus * uLetGain, formS);
  float aHead = mix(0.14, 0.95 * uHeadGain * (1.0 - smoothstep(DOTS_OUT.x, DOTS_OUT.y, uP)), keep);
  float a = mix(mix(mix(mix(aStar, aGal, t1), aRing, t2), aLet, t3), aHead, t4);

  // size: dust and ring dots are tiny; the letters' dots are larger so the letters read as dotted shapes; the headline's are finer
  float sz = 1.0 + 1.0 * aR.w;
  float szRing = sz * 1.15;
  float szLet = mix(sz, 2.3 + 0.8 * aR.w, formS);
  float szHead = mix(sz, 1.9 + 0.6 * aR.w, keep);
  float size = mix(mix(mix(mix(sz, sz, t1), szRing, t2), szLet, t3), szHead, t4);
  float bright = step(0.96, aR.z);                       // a few percent are brighter and larger
  size *= 1.0 + 0.9 * bright * (1.0 - 0.6 * max(t3 * formS, t4 * keep));
  a = min(1.0, a * (1.0 + 0.9 * bright));

  vec4 vp = uView * vec4(p, 1.0);
  float q = uFlat / max(1.0, -vp.z);                     // how much nearer than the flat plane this dot is
  gl_Position = uProj * vp;
  gl_PointSize = clamp(size * clamp(q, 0.55, 1.8), 1.0, 3.4) * uDpr;
  vAlpha = clamp(a * mix(0.55, 1.25, clamp(q - 0.55, 0.0, 1.0)) * (0.9 + 0.1 * sin(uTime * 1.6 + aR.w * 60.0)), 0.0, 1.0);
}
`;

export const fragmentSource = `#version 300 es
precision mediump float;
in float vAlpha;
out vec4 outColor;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  float a = 1.0 - smoothstep(0.30, 1.0, dot(d, d) * 4.0);   // a soft round dot, no halo
  outColor = vec4(vec3(0.93, 0.95, 1.0) * (a * vAlpha), 1.0);
}
`;

// the background: a full-screen gradient that fades from the hero's indigo to the page's near-black
export const gradVertexSource = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`;

export const gradFragmentSource = `#version 300 es
precision highp float;
in vec2 vUv;
uniform vec3 uTop;
uniform vec3 uBot;
uniform vec2 uRes;
out vec4 outColor;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 dir = vec2(0.259, -0.966);                        // the hero's 165deg gradient
  float t = clamp(0.5 + dot((vUv - 0.5) * uRes, dir) / (abs(dir.x) * uRes.x + abs(dir.y) * uRes.y), 0.0, 1.0);
  vec3 c = mix(uTop, uBot, t) + (hash(gl_FragCoord.xy) - 0.5) / 255.0;   // a touch of noise stops banding in the dark
  outColor = vec4(c, 1.0);
}
`;
