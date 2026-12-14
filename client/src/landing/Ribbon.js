import * as THREE from "three";
import { QUESTIONS, TOTAL_SECONDS, TRACK_GAP } from "./data";

// The answer track: five ribbons, one per question, each as long as that
// question's time limit. It is drawn in screen pixels, so any DOM rectangle
// can host it: the hero, the interview window, then the report chart where
// every ribbon flattens into the score that answer earned.

const SEGMENTS = QUESTIONS.length;
const STEPS = 200;

const vertexShader = /* glsl */ `
  attribute float aSeg;
  attribute float aU;
  attribute float aV;

  uniform vec2 uOrigin;
  uniform vec2 uSize;
  uniform float uStart[${SEGMENTS}];
  uniform float uEnd[${SEGMENTS}];
  uniform float uAmp[${SEGMENTS}];
  uniform float uAct[${SEGMENTS}];
  uniform float uPend[${SEGMENTS}];
  uniform float uScore[${SEGMENTS}];
  uniform float uFlat;
  uniform float uTime;
  uniform float uWidth;
  uniform float uLine;

  varying vec3 vPos;
  varying float vAct;
  varying float vAlpha;

  float voice(float x, float t, float seed) {
    return sin(x * 0.043 + t * 1.9 + seed) * 0.55
         + sin(x * 0.097 - t * 2.7 + seed * 1.9) * 0.3
         + sin(x * 0.211 + t * 4.3 + seed * 3.1) * 0.15;
  }

  void main() {
    int i = int(aSeg + 0.5);
    float amp0 = uAmp[i];
    float fx = mix(uStart[i], uEnd[i], aU);
    float x = uOrigin.x + fx * uSize.x;
    float seed = aSeg * 2.31;

    // A burst of speech: quiet at both ends, syllables along the way
    float env = pow(sin(3.14159265 * aU), 0.9);
    float syll = 0.5 + 0.5 * sin(aU * 21.0 + seed - uTime * 0.9);
    syll = mix(0.35, 1.0, smoothstep(0.1, 0.9, syll));
    float amp = amp0 * env * syll;

    float y = voice(x, uTime, seed) * amp * uSize.y * 0.5;
    float yFlat = (uScore[i] - 0.5) * uSize.y;
    y = mix(y, yFlat, uFlat);

    float live = clamp(amp0 * 2.5, 0.0, 1.0) * (1.0 - uFlat);
    float twist = sin(x * 0.018 + uTime * 0.6 + seed) * 1.25 * live;
    float hw = mix(uLine, uWidth * env, clamp(amp0, 0.0, 1.0));
    hw = mix(hw, uLine, uFlat);

    vec3 p = vec3(x, uOrigin.y + y, 0.0);
    p += vec3(0.0, cos(twist), sin(twist)) * aV * hw;
    p.z += voice(x * 0.6, uTime * 0.7, seed + 1.0) * amp * 30.0 * (1.0 - uFlat);

    vPos = p;
    vAct = uAct[i];
    vAlpha = mix(1.0, 0.3, uPend[i]);
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uBase;
  uniform vec3 uAccent;
  uniform vec3 uInkBase;
  uniform vec3 uInkAccent;
  uniform float uInk;

  varying vec3 vPos;
  varying float vAct;
  varying float vAlpha;

  void main() {
    vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos)));
    if (n.z < 0.0) n = -n;
    vec3 L = normalize(vec3(-0.35, 0.55, 0.75));
    float diff = max(dot(n, L), 0.0);
    vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
    float spec = pow(max(dot(n, H), 0.0), 48.0);

    vec3 base = mix(uBase, uAccent, vAct);
    vec3 lit = base * (0.34 + 0.76 * diff) + spec * 0.22;
    vec3 ink = mix(uInkBase, uInkAccent, vAct);
    gl_FragColor = vec4(mix(lit, ink, uInk), vAlpha);
  }
`;

const rgb = (r, g, b) => new THREE.Vector3(r / 255, g / 255, b / 255);

// Fractions of the track width where each question starts and ends.
// Mirrors a flex row with flex-grow = seconds and a fixed gap.
export function segmentLayout(width, gap = TRACK_GAP) {
  const free = Math.max(0, width - gap * (SEGMENTS - 1));
  const start = [];
  const end = [];
  let x = 0;
  QUESTIONS.forEach((q) => {
    const w = (free * q.seconds) / TOTAL_SECONDS;
    start.push(width ? x / width : 0);
    end.push(width ? (x + w) / width : 0);
    x += w + gap;
  });
  return { start, end };
}

export function segmentAt(x, width) {
  const { start, end } = segmentLayout(width);
  const f = x / width;
  for (let i = 0; i < SEGMENTS; i++) {
    if (f >= start[i] - 0.01 && f <= end[i] + 0.01) return i;
  }
  return -1;
}

export class Ribbon {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "low-power",
    });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.renderer.setClearColor(0x000000, 0);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, 1, 1, 10000);

    const count = SEGMENTS * (STEPS + 1) * 2;
    const seg = new Float32Array(count);
    const u = new Float32Array(count);
    const v = new Float32Array(count);
    const pos = new Float32Array(count * 3);
    const index = [];
    let k = 0;
    for (let s = 0; s < SEGMENTS; s++) {
      const base = k;
      for (let j = 0; j <= STEPS; j++) {
        for (const side of [-1, 1]) {
          seg[k] = s;
          u[k] = j / STEPS;
          v[k] = side;
          k++;
        }
        if (j < STEPS) {
          const a = base + j * 2;
          index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSeg", new THREE.BufferAttribute(seg, 1));
    geo.setAttribute("aU", new THREE.BufferAttribute(u, 1));
    geo.setAttribute("aV", new THREE.BufferAttribute(v, 1));
    geo.setIndex(index);

    const zeros = () => new Array(SEGMENTS).fill(0);
    this.uniforms = {
      uOrigin: { value: new THREE.Vector2() },
      uSize: { value: new THREE.Vector2(1, 1) },
      uStart: { value: zeros() },
      uEnd: { value: zeros() },
      uAmp: { value: zeros() },
      uAct: { value: zeros() },
      uPend: { value: zeros() },
      uScore: { value: zeros() },
      uFlat: { value: 0 },
      uTime: { value: 0 },
      uWidth: { value: 20 },
      uLine: { value: 1.25 },
      uInk: { value: 0 },
      uBase: { value: rgb(232, 225, 211) },
      uAccent: { value: rgb(124, 199, 159) },
      uInkBase: { value: rgb(28, 26, 23) },
      uInkAccent: { value: rgb(27, 110, 69) },
    };

    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: this.uniforms,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
    });

    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);

    this.width = 0;
    this.height = 0;
    this.visible = true;
  }

  resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (w === this.width && h === this.height) return;
    this.width = w;
    this.height = h;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    // One world unit equals one CSS pixel on the z = 0 plane
    const dist = h / 2 / Math.tan(THREE.MathUtils.degToRad(15));
    this.camera.aspect = w / h;
    this.camera.near = dist * 0.2;
    this.camera.far = dist * 3;
    this.camera.position.set(0, 0, dist);
    this.camera.updateProjectionMatrix();
  }

  // rect is in viewport pixels: { x, y, w, h }
  render({ rect, time, amp, act, pend, score, flat, ink, width }) {
    this.resize();
    const { width: W, height: H } = this;
    const onScreen =
      rect && rect.w > 0 && rect.y < H + 40 && rect.y + rect.h > -40;
    if (!onScreen) {
      if (this.visible) {
        this.renderer.clear();
        this.visible = false;
      }
      return;
    }
    this.visible = true;

    const U = this.uniforms;
    U.uOrigin.value.set(rect.x - W / 2, H / 2 - (rect.y + rect.h / 2));
    U.uSize.value.set(rect.w, rect.h);
    const { start, end } = segmentLayout(rect.w);
    for (let i = 0; i < SEGMENTS; i++) {
      U.uStart.value[i] = start[i];
      U.uEnd.value[i] = end[i];
      U.uAmp.value[i] = amp[i];
      U.uAct.value[i] = act[i];
      U.uPend.value[i] = pend[i];
      U.uScore.value[i] = score[i];
    }
    U.uFlat.value = flat;
    U.uTime.value = time;
    U.uInk.value = ink;
    U.uWidth.value = width;
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.renderer.dispose();
  }
}

// The same voice shape in JS, for the static SVG fallback
export function voiceAt(x, t, seed) {
  return (
    Math.sin(x * 0.043 + t * 1.9 + seed) * 0.55 +
    Math.sin(x * 0.097 - t * 2.7 + seed * 1.9) * 0.3 +
    Math.sin(x * 0.211 + t * 4.3 + seed * 3.1) * 0.15
  );
}
