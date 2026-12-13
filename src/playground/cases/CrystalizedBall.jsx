import { useEffect, useRef, useState } from 'react';

export const CRYSTALIZED_BALL_PRESETS = {
  plasma: { color: '#F25BD0', accent: '#714CFF', highlight: '#FFE0FA' },
  aurora: { color: '#54FFC3', accent: '#3184FF', highlight: '#DAFFF1' },
  nebula: { color: '#B398FF', accent: '#F14D9B', highlight: '#E9EBFF' },
  ember: { color: '#FF632D', accent: '#A51B5A', highlight: '#FFE2B6' },
  frost: { color: '#88E9FF', accent: '#4062F2', highlight: '#F0FCFF' },
  solar: { color: '#FFD057', accent: '#FF632A', highlight: '#FFF5D0' },
  eclipse: { color: '#ED526D', accent: '#5946BE', highlight: '#FFC6D3' },
  abyss: { color: '#4673FF', accent: '#303495', highlight: '#C1CFFF' },
};

const motions = ['rise', 'orbit', 'swirl', 'float'];
const shapes = ['square', 'circle', 'diamond'];
const maxParticles = 40_000;

/**
 * @typedef {object} CrystalizedBallProps
 * @property {keyof typeof CRYSTALIZED_BALL_PRESETS} [preset='plasma'] Palette for the crystal, arcs and sparks.
 * @property {string} [color] Main color override in #RGB or #RRGGBB format. The preset supplies the default.
 * @property {number} [size=0.7] Diameter relative to the shorter side of the canvas (0.1–1).
 * @property {number} [crackle=0.85] Fine distortion of the plasma strands (0–1).
 * @property {number} [fill=0.5] Density of the glowing interior (0–1).
 * @property {boolean} [interactive=true] Enable pointer parallax and local displacement.
 * @property {number} [hoverStrength=0.7] Strength of the pointer response (0–1).
 * @property {number} [strands=6] Number of plasma strands (integer, 1–8).
 * @property {number} [flares=0.65] Intensity of moving flames at the rim (0–1).
 * @property {number} [glow=0.9] Intensity of the optical bloom and rim light (0–1).
 * @property {number} [sparks=0.6] Intensity of the bright, flickering sparks (0–1).
 * @property {number} [particleCount=15000] Number of GPU points (integer, 0–40,000).
 * @property {'rise' | 'orbit' | 'swirl' | 'float'} [motion='rise'] Particle trajectory.
 * @property {'square' | 'circle' | 'diamond'} [particleShape='square'] Point sprite profile.
 * @property {number} [depth=0.6] Perspective and soft focus of far particles (0–1).
 * @property {number} [sway=0.5] Lateral particle oscillation (0–1).
 * @property {number} [twinkle=0.5] Brightness modulation of the particles (0–1).
 * @property {number} [haze=0.7] Soft, colored atmosphere around the crystal (0–1).
 * @property {number} [dustSpeed=1] Particle time multiplier (0–4).
 * @property {number} [speed=1] Global animation time multiplier (0–4).
 * @property {boolean | number} [intro=true] Enable the 1.2-second intro. Change a positive replay number to retrigger it.
 * @property {boolean} [paused=false] Freeze the animation at its current frame.
 * @property {string} [className] CSS class on the canvas container.
 * @property {import('react').CSSProperties} [style] Inline style on the canvas container.
 * @property {() => void} [onUnavailable] Called when the renderer cannot start (no context, shader link failure) or the context is lost, so the host can show its own still image.
 */

function limit(value, fallback, min = 0, max = 1) {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

function rgb(hex) {
  const digits = hex.length === 4 ? hex.slice(1).replace(/./g, (digit) => digit + digit) : hex.slice(1);
  return [0, 2, 4].map((offset) => parseInt(digits.slice(offset, offset + 2), 16) / 255);
}

/** @param {CrystalizedBallProps} props */
function settings(props) {
  const palette = Object.hasOwn(CRYSTALIZED_BALL_PRESETS, props.preset)
    ? CRYSTALIZED_BALL_PRESETS[props.preset]
    : CRYSTALIZED_BALL_PRESETS.plasma;
  const color = /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(props.color) ? props.color : palette.color;
  return {
    color,
    accent: palette.accent,
    primaryRgb: rgb(color),
    accentRgb: rgb(palette.accent),
    highlightRgb: rgb(palette.highlight),
    size: limit(props.size, 0.7, 0.1),
    crackle: limit(props.crackle, 0.85),
    fill: limit(props.fill, 0.5),
    interactive: props.interactive ?? true,
    hoverStrength: limit(props.hoverStrength, 0.7),
    strands: Math.round(limit(props.strands, 6, 1, 8)),
    flares: limit(props.flares, 0.65),
    glow: limit(props.glow, 0.9),
    sparks: limit(props.sparks, 0.6),
    particleCount: Math.round(limit(props.particleCount, 15_000, 0, maxParticles)),
    motion: Math.max(0, motions.indexOf(props.motion)),
    particleShape: Math.max(0, shapes.indexOf(props.particleShape)),
    depth: limit(props.depth, 0.6),
    sway: limit(props.sway, 0.5),
    twinkle: limit(props.twinkle, 0.5),
    haze: limit(props.haze, 0.7),
    dustSpeed: limit(props.dustSpeed, 1, 0, 4),
    speed: limit(props.speed, 1, 0, 4),
    intro: props.intro ?? true,
    paused: props.paused ?? false,
  };
}

const quadVertex = `
ATTRIBUTE vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const geometry = `
uniform vec3 uView;
uniform vec2 uForm;
uniform vec3 uPointer;

vec2 parallax() {
  return uPointer.xy * (uPointer.z * 0.062);
}
`;

const plasmaFragment = `
${geometry}
uniform vec3 uMain;
uniform vec3 uAccent;
uniform vec3 uHighlight;
uniform float uTime;
uniform vec4 uPlasma;
uniform vec2 uAtmosphere;
uniform vec3 uPlanes[8];
uniform int uStrands;

float hash(vec2 p) {
  vec3 h = fract(vec3(p.xyx) * 0.1031);
  h += dot(h, h.yzx + 19.19);
  return fract((h.x + h.y) * h.z);
}

float noise(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(cell), hash(cell + vec2(1.0, 0.0)), f.x),
             mix(hash(cell + vec2(0.0, 1.0)), hash(cell + 1.0), f.x), f.y);
}

void main() {
  vec2 q = (2.0 * gl_FragCoord.xy - uView.xy) / min(uView.x, uView.y);
  vec2 p = (q - parallax()) / uForm.x;
  float r2 = dot(p, p);
  if (r2 > 6.25) {
    OUT_COLOR = vec4(0.0);
    return;
  }

  float r = sqrt(r2);
  float t = uTime;
  float crackle = uPlasma.x;
  float fill = uPlasma.y;
  float glow = uPlasma.w;
  float haze = uAtmosphere.x;
  float sparks = uAtmosphere.y;
  float shell = 1.0 - smoothstep(0.993, 1.007, r);
  float rimDistance = abs(r - 1.0);
  vec3 light = mix(uAccent, uMain, 0.42) * haze * 0.19
    * (1.0 - smoothstep(0.70, 2.40, r)) * (1.0 - smoothstep(0.7, 1.75, r));
  light += uMain * glow * 0.29 * exp(-rimDistance * 12.0);

  if (r < 1.36) {
    float angle = atan(p.y, abs(p.x) + 0.0001);
    if (p.x < 0.0) angle = 3.141593 - angle;
    float licking = 0.52 + 0.48 * sin(8.0 * angle - t * 0.65 + 1.6 * sin(5.0 * angle + t * 0.48));
    float release = max(0.0, r - 0.985);
    float flare = (1.0 - smoothstep(0.0, 0.035 + 0.27 * licking * licking, release))
      * smoothstep(0.53, 1.0, licking) * smoothstep(0.914, 1.019, r);
    float tongues = 0.55 + 0.45 * sin(35.0 * angle - release * 21.0 + t * 0.9);
    light += mix(uAccent, uMain, licking) * uPlasma.z * flare * tongues * 0.65;
  }

  if (r < 1.007) {
    float z = sqrt(max(0.0, 1.0 - r2));
    vec2 tilt = uPointer.xy * uPointer.z * 0.22;
    vec3 front = vec3(p + z * tilt, z - dot(p, tilt));
    vec3 back = vec3(p - z * tilt, -z - dot(p, tilt));
    float fold = noise(p * 4.3 + vec2(z * 1.4, t * 0.15));
    float grain = noise(p * 27.0 + vec2(t * 0.82, -t * 0.49));
    float crystal = noise(p * 10.3 + vec2(fold * 2.9, z - t * 0.21));

    // The two intersections with the shell put the far filaments behind the core.
    vec3 arcs = vec3(0.0);
    vec2 bend = vec2(fold - 0.5, 0.5 - crystal) * 0.13
      + vec2(grain - 0.5, 0.5 - grain) * crackle * 0.059;
    for (int i = 0; i < 8; i++) {
      if (i >= uStrands) break;
      vec3 plane = uPlanes[i];
      float phase = dot(p, plane.yx * vec2(1.0, -1.0)) * 13.0 + float(i) * 2.4 + t * 0.7;
      vec2 d = vec2(dot(front, plane), dot(back, plane)) + bend
        + 0.061 * sin(phase + vec2(z, -z) * 4.0)
        + crackle * 0.019 * sin(phase * 4.0 + vec2(crystal, fold) * 5.0);
      float energy = 0.54 + 0.46 * sin(phase * 0.68 - t * 1.5);
      vec2 spine = 1.0 - smoothstep(0.0015, 0.014 + 0.006 * energy, abs(d));
      vec2 bloom = 1.0 - smoothstep(0.0, 0.093, abs(d));
      float thread = 1.0 - smoothstep(0.001, 0.010, abs(d.x - 0.028 - grain * 0.012));
      vec3 filament = mix(uMain, uAccent, mod(float(i), 3.0) * 0.38);
      arcs += filament * (spine.y * 0.25 + bloom.y * 0.09) * (1.0 - fill * 0.4);
      arcs += filament * (bloom.x * 0.28 * glow + thread * 0.21 + spine.x * 0.76);
      arcs += uHighlight * spine.x * spine.x * (0.16 + energy * 0.76);
    }

    vec2 corePoint = p - vec2(-0.17, 0.12) - tilt * 0.36;
    float coreDistance = dot(corePoint, corePoint * vec2(1.16, 1.48));
    float core = exp(-coreDistance * 7.6);
    float folds = smoothstep(0.4, 0.85, fold * 0.67 + crystal * 0.45);
    vec3 volume = mix(uAccent, uMain, smoothstep(0.22, 0.79, fold))
      * z * (0.045 + fill * (0.23 + folds * 0.7));
    volume += uMain * core * (0.11 + fill * 0.8);
    volume += uHighlight * core * core * (0.22 + fill * 0.7) * (0.42 + crystal * 0.78);
    volume += vec3(1.0, 0.96, 1.0) * exp(-coreDistance * 70.0) * fill * 2.3;

    float edge = smoothstep(0.79, 1.0, r);
    float reflection = smoothstep(0.05, 0.96, dot(p, vec2(-0.63, 0.78)));
    vec3 glass = mix(uAccent, uHighlight, reflection * 0.76)
      * edge * (0.13 + glow * 0.68) * (0.42 + reflection * 0.74);
    glass += uHighlight * (1.0 - smoothstep(0.0, 0.023, abs(r - 0.966)))
      * (reflection * reflection + pow(max(0.0, dot(p, vec2(0.46, -0.88))), 7.0) * 0.46) * 0.72;
    float charge = 1.0 - smoothstep(0.0, 0.12, abs(r - 0.88));
    vec2 cell = p * 41.0;
    float seed = hash(floor(cell));
    float flash = smoothstep(0.82, 0.99, sin(seed * 40.0 + t * (2.0 + seed * 6.0)));
    float pin = 1.0 - smoothstep(0.05, 0.22, length(fract(cell) - vec2(0.5, 0.5)));
    vec3 sparksLight = uHighlight * pin * flash * step(0.64, seed) * sparks * (z * 0.65 + charge * 1.4);
    light += shell * (volume + arcs + glass + sparksLight);
  }

  float ignition = exp(-r2 * 3.5) * (1.0 - uForm.y);
  light += uHighlight * ignition * 1.5;
  light = light / (vec3(1.0) + light * 0.70);
  OUT_COLOR = vec4(light, max(max(light.r, light.g), light.b));
}
`;

const dustVertex = `
${geometry}
ATTRIBUTE vec4 aSeed;
uniform float uTime;
uniform int uMotion;
uniform vec4 uDust;
uniform float uMaxPointSize;
VARYING vec3 vDust;

void main() {
  float t = uTime;
  float seed = aSeed.w;
  float angle = aSeed.x * 6.283185;
  float radius = mix(pow(aSeed.y, 0.333333), 1.12, step(0.86, seed));
  float y = aSeed.z * 2.0 - 1.0;
  float fade = 1.0;
  if (uMotion == 0) {
    float phase = fract(aSeed.z + t * (0.058 + seed * 0.074));
    y = phase * 2.0 - 1.0;
    angle += t * 0.28;
    fade = smoothstep(0.0, 0.12, phase) * (1.0 - smoothstep(0.88, 1.0, phase));
  } else if (uMotion == 1) {
    angle += t * (0.38 + aSeed.y * 0.64);
  } else if (uMotion == 2) {
    float phase = fract(aSeed.z + t * (0.037 + seed * 0.047));
    y = phase * 2.0 - 1.0;
    angle += t * (1.11 + seed * 0.32) + y * 3.2;
    radius *= mix(1.12, 0.73, phase);
    fade = smoothstep(0.0, 0.1, phase) * (1.0 - smoothstep(0.9, 1.0, phase));
  } else {
    angle += 0.18 * sin(t * 0.52 + seed * 12.0);
    y *= 0.88;
    y += 0.1 * sin(t * 0.69 + aSeed.x * 6.28);
  }

  float ring = sqrt(max(0.0, 1.0 - y * y));
  vec3 point = vec3(cos(angle) * ring, y, sin(angle) * ring) * radius;
  if (uMotion == 1) {
    point.yz = mat2(0.91, -0.41, 0.41, 0.91) * point.yz;
  }
  point.x += uDust.y * 0.085 * sin(t * 1.35 + y * 5.0 + seed * 11.0);
  float perspective = 1.0 + point.z * uDust.x * 0.24;
  vec2 pos = (point.xy * perspective + point.z * uPointer.xy * uPointer.z * 0.092) * uForm.x;
  vec2 clipScale = min(uView.x, uView.y) / uView.xy;
  vec2 offset = uPointer.xy / clipScale - pos;
  pos += offset * (uPointer.z * 0.27) * max(0.0, 1.0 - dot(offset, offset) * 8.0);
  gl_Position = vec4((pos + parallax()) * clipScale, 0.0, 1.0);

  float near = clamp(0.5 + point.z * 0.48, 0.0, 1.0);
  float blur = (1.0 - near) * uDust.x;
  float glint = smoothstep(0.983, 1.0, seed) * uDust.w;
  float sprite = (0.9 + aSeed.x * aSeed.x * 1.23) * perspective + blur * 1.2 + glint * 2.05;
  gl_PointSize = min(uMaxPointSize, max(1.0, sprite * uView.z));
  float pulse = 0.5 + 0.5 * sin(t * (2.4 + seed * 5.4) + aSeed.x * 56.0);
  float alpha = (0.027 + seed * seed * 0.17 + glint * 0.75) * (1.0 - blur * 0.74)
    * mix(1.0, pulse * pulse, uDust.z) * fade * smoothstep(0.08, 0.86, uForm.y);
  vDust = vec3(alpha, near, blur);
}
`;

const dustFragment = `
uniform vec3 uMain;
uniform vec3 uAccent;
uniform vec3 uHighlight;
uniform int uShape;
VARYING vec3 vDust;

void main() {
  vec2 xy = abs(gl_PointCoord * 2.0 - 1.0);
  float distanceToCenter = max(xy.x, xy.y);
  if (uShape == 1) distanceToCenter = length(xy);
  if (uShape == 2) distanceToCenter = xy.x + xy.y;
  float opacity = (1.0 - smoothstep(0.79 - vDust.z * 0.70, 1.0, distanceToCenter)) * vDust.x;
  vec3 tint = mix(uAccent, uMain, vDust.y);
  tint = mix(tint, uHighlight, 0.12 + vDust.y * 0.40);
  OUT_COLOR = vec4(tint * opacity, opacity);
}
`;

function compile(gl, type, body, webgl2, highp) {
  const fragment = type === gl.FRAGMENT_SHADER;
  const definitions = webgl2
    ? `#version 300 es\n#define ATTRIBUTE in\n#define VARYING ${fragment ? 'in' : 'out'}\n#define OUT_COLOR outColor\n`
    : '#define ATTRIBUTE attribute\n#define VARYING varying\n#define OUT_COLOR gl_FragColor\n';
  const precision = `precision ${highp ? 'highp' : 'mediump'} float;\n`;
  const output = webgl2 && fragment ? 'out vec4 outColor;\n' : '';
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, definitions + precision + output + body);
  gl.compileShader(shader);
  return shader;
}

function createPass(gl, webgl2, vertex, fragment, attribute, data, size) {
  const highp = Boolean(gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)?.precision);
  const vs = compile(gl, gl.VERTEX_SHADER, vertex, webgl2, highp);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragment, webgl2, highp);
  const program = gl.createProgram();
  if (program && vs && fs) {
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
  }
  if (vs) gl.deleteShader(vs);
  if (fs) gl.deleteShader(fs);
  if (!program || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (program) {
      console.warn('CrystalizedBall shader:', gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
    }
    return null;
  }

  const buffer = gl.createBuffer();
  if (!buffer) {
    gl.deleteProgram(program);
    return null;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const location = gl.getAttribLocation(program, attribute);
  const uniforms = {};
  for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
    const { name } = gl.getActiveUniform(program, i);
    uniforms[name.replace(/\[0\]$/, '')] = gl.getUniformLocation(program, name);
  }
  return {
    uniforms,
    bind() {
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

function makeSeeds() {
  const seeds = new Float32Array(maxParticles * 4);
  let state = 0x4e67c6a7;
  for (let i = 0; i < seeds.length; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    seeds[i] = (state >>> 8) / 0x1000000;
  }
  return seeds;
}

function createRenderer(canvas, container, setFallback) {
  const contextOptions = { antialias: false, depth: false, stencil: false };
  const modern = canvas.getContext('webgl2', contextOptions);
  const gl = modern ?? canvas.getContext('webgl', contextOptions);
  if (!gl) {
    setFallback(true);
    return null;
  }

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const planes = new Float32Array(8 * 3);
  let plasma;
  let dust;
  let maxPointSize;
  let options;
  let frame = 0;
  let lastTime;
  let time = 0;
  let dustTime = 0;
  let introTime = 0;
  let width = 0;
  let height = 0;
  let targetX = 0;
  let targetY = 0;
  let hovered = false;
  let pointerX = 0;
  let pointerY = 0;
  let hover = 0;

  function schedule() {
    if (!frame && plasma && options && width && height) frame = requestAnimationFrame(draw);
  }

  function resize() {
    ({ width, height } = container.getBoundingClientRect());
    schedule();
  }

  function init() {
    const webgl2 = Boolean(modern);
    plasma = createPass(gl, webgl2, quadVertex, plasmaFragment, 'aPosition', new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2);
    dust = plasma && createPass(gl, webgl2, dustVertex, dustFragment, 'aSeed', makeSeeds(), 4);
    if (!dust) {
      plasma?.dispose();
      plasma = null;
    } else {
      maxPointSize = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1];
      gl.clearColor(0, 0, 0, 0);
      gl.blendFunc(gl.ONE, gl.ONE);
    }
    setFallback(!dust);
    schedule();
  }

  function draw(now) {
    frame = 0;
    if (!width || !height || gl.isContextLost()) return;
    const elapsed = lastTime === undefined ? 0 : (now - lastTime) / 1000;
    const delta = Math.min(elapsed, 0.1);
    lastTime = now;
    const reduced = motionQuery.matches;
    const { paused, speed, dustSpeed, intro, interactive, hoverStrength } = options;
    if (!paused) {
      const step = delta * speed * (reduced ? 0.15 : 1);
      time += step;
      dustTime += step * dustSpeed;
      introTime = Math.min(1.2, introTime + elapsed);
      const easing = 1 - Math.exp(-delta * 10);
      pointerX += ((hovered ? targetX : 0) - pointerX) * easing;
      pointerY += ((hovered ? targetY : 0) - pointerY) * easing;
      hover += ((hovered ? 1 : 0) - hover) * easing;
    }
    const reveal = intro && !reduced ? 1 - (1 - introTime / 1.2) ** 3 : 1;
    const radius = options.size * (0.047 + reveal * 0.953);
    const attraction = interactive ? hover * hoverStrength * (reduced ? 0.25 : 1) : 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.max(1, Math.round(width * dpr));
    const pixelHeight = Math.max(1, Math.round(height * dpr));
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    gl.viewport(0, 0, pixelWidth, pixelHeight);
    gl.clear(gl.COLOR_BUFFER_BIT);

    function bind(pass, clock) {
      pass.bind();
      const u = pass.uniforms;
      gl.uniform3f(u.uView, pixelWidth, pixelHeight, dpr);
      gl.uniform2f(u.uForm, radius, reveal);
      gl.uniform3f(u.uPointer, pointerX, pointerY, attraction);
      gl.uniform3fv(u.uMain, options.primaryRgb);
      gl.uniform3fv(u.uAccent, options.accentRgb);
      gl.uniform3fv(u.uHighlight, options.highlightRgb);
      gl.uniform1f(u.uTime, clock);
      return u;
    }

    for (let i = 0; i < options.strands; i++) {
      const angle = i * 2.399963 + time * (i % 2 ? -0.16 : 0.19);
      const inclination = 0.19 + (i % 4) * 0.17 + Math.sin(time * 0.41 + i) * 0.13;
      const xy = Math.sqrt(1 - inclination * inclination);
      planes[i * 3] = Math.cos(angle) * xy;
      planes[i * 3 + 1] = Math.sin(angle) * xy;
      planes[i * 3 + 2] = inclination * (i % 2 ? -1 : 1);
    }
    gl.disable(gl.BLEND);
    const u = bind(plasma, time);
    gl.uniform4f(u.uPlasma, options.crackle, options.fill, options.flares, options.glow);
    gl.uniform2f(u.uAtmosphere, options.haze, options.sparks);
    gl.uniform3fv(u.uPlanes, planes);
    gl.uniform1i(u.uStrands, options.strands);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    if (options.particleCount) {
      gl.enable(gl.BLEND);
      const v = bind(dust, dustTime);
      gl.uniform4f(v.uDust, options.depth, options.sway, options.twinkle, options.sparks);
      gl.uniform1i(v.uMotion, options.motion);
      gl.uniform1i(v.uShape, options.particleShape);
      gl.uniform1f(v.uMaxPointSize, maxPointSize);
      gl.drawArrays(gl.POINTS, 0, options.particleCount);
    }

    if (!paused) schedule();
    else lastTime = undefined;
  }

  function move(event) {
    const rect = container.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetX = (event.clientX - rect.left) / rect.width * 2 - 1;
    targetY = 1 - (event.clientY - rect.top) / rect.height * 2;
    hovered = true;
  }

  function leave() {
    hovered = false;
  }

  function lose(event) {
    event.preventDefault();
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = undefined;
    plasma = null;
    dust = null;
    setFallback(true);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(container);
  window.addEventListener('resize', resize);
  motionQuery.addEventListener('change', schedule);
  container.addEventListener('pointermove', move);
  container.addEventListener('pointerleave', leave);
  container.addEventListener('pointercancel', leave);
  canvas.addEventListener('webglcontextlost', lose);
  canvas.addEventListener('webglcontextrestored', init);
  resize();
  init();

  return {
    update(next) {
      if (next.intro !== options?.intro) {
        introTime = next.intro ? 0 : 1.2;
        lastTime = undefined;
      }
      options = next;
      schedule();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      motionQuery.removeEventListener('change', schedule);
      container.removeEventListener('pointermove', move);
      container.removeEventListener('pointerleave', leave);
      container.removeEventListener('pointercancel', leave);
      canvas.removeEventListener('webglcontextlost', lose);
      canvas.removeEventListener('webglcontextrestored', init);
      gl.useProgram(null);
      plasma?.dispose();
      dust?.dispose();
    },
  };
}

/** @param {CrystalizedBallProps} props */
export default function CrystalizedBall(props) {
  const container = useRef(null);
  const canvas = useRef(null);
  const renderer = useRef(null);
  const [fallback, setFallback] = useState(false);
  const onUnavailable = useRef(props.onUnavailable);
  onUnavailable.current = props.onUnavailable;
  const options = settings(props);

  useEffect(() => {
    renderer.current = createRenderer(canvas.current, container.current, setFallback);
    return () => renderer.current?.dispose();
  }, []);

  useEffect(() => {
    renderer.current?.update(options);
  }, [options]);

  useEffect(() => {
    if (fallback) onUnavailable.current?.();
  }, [fallback]);

  return (
    <div ref={container} className={props.className} style={{ position: 'relative', width: '100%', height: '100%', ...props.style }}>
      <canvas
        ref={canvas}
        role="img"
        aria-label="动态等离子晶球"
        aria-hidden={fallback || undefined}
        style={{ position: 'absolute', inset: 0, display: 'block', width: '100%', height: '100%', visibility: fallback ? 'hidden' : 'visible' }}
      />
    </div>
  );
}
