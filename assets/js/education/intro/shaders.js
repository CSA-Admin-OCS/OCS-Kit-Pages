// The intro's shaders. One Points system: every dot has two resting places (attributes A and B) and the vertex shader moves it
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
layout(location = 2) in vec4 aR;   // four random numbers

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
uniform float uSwirl;      // how far a dot curls off its path while it travels, px

out float vAlpha;

const vec2 W1 = ${v2(T.galaxy)};
const float S1 = ${f(STAGGER.galaxy)};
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
  float t1 = win(W1, S1, aR.x);

  // A: the starfield, spread over everything the hero's camera sees
  float zA = mix(ZNEAR, ZFAR, aA.z) * uFlat;
  vec2 view = vec2(uHalf.x / uHalf.y, 1.0) * ((uHeroCam - zA) * uTan);
  vec3 pA = vec3(aA.xy * view * 1.03, zA);

  // B: a galaxy: a disc of spiral arms that turns faster near its middle
  float rB = aB.x * uGalR;
  float angB = aB.y + uGal * (0.45 + 2.4 / (1.0 + 8.0 * aB.x));
  vec3 pB = rotX(vec3(cos(angB) * rB, aB.z * uGalR, sin(angB) * rB), uTiltG);

  vec3 p = mix(pA, pB, t1);

  // a little curl off the straight path while a dot is travelling
  p += flow(p * 0.0028 + vec3(0.0, 0.0, uP * 1.7)) * (uSwirl * bump(t1));

  // brightness and size: every dot is tiny; the galaxy's core is brighter, and a few percent of the dots are brighter and larger
  float aStar = 0.20 + 0.55 * aR.y;
  float aGal = (0.16 + 0.50 * aR.y) * (1.0 + 1.8 * exp(-aB.x * 8.0));
  float a = mix(aStar, aGal, t1);
  float size = 1.0 + 1.0 * aR.w;
  float bright = step(0.96, aR.z);
  size *= 1.0 + 0.9 * bright;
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
