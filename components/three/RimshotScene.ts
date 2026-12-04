import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { profile, type StickSpec } from "@/lib/stick";
import { IMPACT_P, inkOnWood, padPose, poseBlend, smooth, stage } from "@/lib/timeline";
import { playRimshot } from "@/lib/rimshot-sound";

/* ------------------------------------------------------------------ */
/* units: 1 scene unit = 10 inches, so the 16″ 5A is 1.6 units long    */
/* ------------------------------------------------------------------ */
const K = 0.1;
const SPEC: StickSpec = { diameter: 0.58, length: 16, tip: "oval", taper: "medium" };
const L = SPEC.length * K;
const RADIAL = 72;
/** where the Rimshot word sits along the stick: 0 at the butt, 1 at the tip */
const MARK_U = 0.38;
const MARK_X = MARK_U * L - L / 2;
const BLANK_HALF = 0.37 * K; // a 0.74″ square blank

const DRUM_R = 0.7; // 14″ snare
const DRUM_H = 0.55; // 5.5″ deep
const HEAD_Y = DRUM_H / 2;
const HOOP_TUBE = 0.016;

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

interface Pose {
  cam: THREE.Vector3;
  target: THREE.Vector3;
  /** 1 = subject sits beside the text column, 0 = centred */
  shift: number;
  /** rough radius of what must stay in frame, scene units */
  r: number;
  /** phones: where the subject's centre sits (0 top, 1 bottom) and how much of the width it may take */
  stackY?: number;
  stackFit?: number;
}

const POSES: Pose[] = [
  { cam: V(0.05, 0.14, 2.45), target: V(0, 0, 0), shift: 1, r: 0.78 },
  { cam: V(0.2, 0.3, 2.0), target: V(0, 0, 0), shift: 1, r: 0.85 },
  { cam: V(0.95, 0.42, 1.25), target: V(-0.12, -0.05, 0), shift: 1, r: 0.74 },
  { cam: V(0.4, 0.98, 0.86), target: V(-0.14, 0.03, 0.02), shift: 1, r: 0.6 },
  { cam: V(0.0, 0.16, 2.0), target: V(0, -0.04, 0), shift: 1, r: 0.86 },
  { cam: V(2.0, 1.45, 2.4), target: V(-0.25, 0.08, 0), shift: 0.85, r: 1.28 },
  { cam: V(0.0, 4.9, 0.0001), target: V(0, HEAD_Y, 0), shift: 0.8, r: 1.02, stackY: 0.26, stackFit: 0.72 },
];

/* ------------------------------------------------------------------ */
/* textures drawn on canvases                                          */
/* ------------------------------------------------------------------ */

function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function drawWood(ctx: CanvasRenderingContext2D, w: number, h: number, img?: HTMLImageElement) {
  if (img) {
    // the photographed hickory, toned paler than the raw scan
    ctx.filter = "saturate(0.7) brightness(1.12) contrast(0.92)";
    ctx.drawImage(img, 0, 0, w, h);
    ctx.filter = "none";
    return;
  }
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#e2c08e");
  g.addColorStop(0.5, "#ecd2a6");
  g.addColorStop(1, "#ddb983");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const r = rand(7);
  // long hickory grain running the length of the stick
  for (let i = 0; i < 170; i++) {
    const y0 = r() * h;
    const amp = 2 + r() * 10;
    const freq = 0.002 + r() * 0.006;
    const phase = r() * 10;
    ctx.strokeStyle = `rgba(${110 + r() * 40},${70 + r() * 25},${30 + r() * 20},${0.05 + r() * 0.14})`;
    ctx.lineWidth = 0.6 + r() * 2.4;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 16) {
      const y = y0 + Math.sin(x * freq + phase) * amp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // a few darker streaks
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = `rgba(120,78,38,${0.04 + r() * 0.05})`;
    ctx.fillRect(r() * w, r() * h, 120 + r() * 600, 2 + r() * 6);
  }
}

function drawEngraving(ctx: CanvasRenderingContext2D, w: number, h: number, family: string) {
  // the canvas is squashed along the stick (2048 px for 16″, 512 px for the 1.82″
  // circumference), so draw text narrower to keep its real proportions
  const sx = (w / SPEC.length) / (h / (Math.PI * SPEC.diameter));
  const cy = h * 0.25; // the face that points at the camera at rest
  ctx.save();
  ctx.fillStyle = "rgba(48,28,12,0.9)";
  ctx.shadowColor = "rgba(70,34,8,0.55)";
  ctx.shadowBlur = 5;

  const word = (text: string, u: number, size: number, weight = 600) => {
    ctx.save();
    ctx.translate(u * w, cy);
    ctx.scale(sx, 1);
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.textBaseline = "middle";
    ctx.fillText(text, 0, 0);
    const width = ctx.measureText(text).width * sx;
    ctx.restore();
    return width / w;
  };

  word("HIGH GRADE HICKORY · 5A", 0.19, 30, 500);
  let u = 0.31;
  u += word("RIMSH", u, 96);
  // the crosshair that stands in for the O
  const ox = (u + 0.012) * w;
  ctx.save();
  ctx.translate(ox, cy);
  ctx.scale(sx, 1);
  ctx.strokeStyle = "rgba(48,28,12,0.9)";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-48, 0);
  ctx.lineTo(-14, 0);
  ctx.moveTo(14, 0);
  ctx.lineTo(48, 0);
  ctx.moveTo(0, -48);
  ctx.lineTo(0, -14);
  ctx.moveTo(0, 14);
  ctx.lineTo(0, 48);
  ctx.stroke();
  ctx.restore();
  u += 0.024;
  u += word("T", u, 96);
  word("5A", u + 0.03, 96, 700);
  ctx.restore();
}

/** the same mark, drawn in normal proportions for the plate and the pad */
function drawLogo(ctx: CanvasRenderingContext2D, w: number, h: number, family: string) {
  const ink = "rgba(48,28,12,0.95)";
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;
  ctx.lineCap = "butt";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.font = `500 ${Math.round(h * 0.15)}px ${family}`;
  ctx.fillText("HIGH GRADE HICKORY  ·  5A", w * 0.04, h * 0.2);

  const size = Math.round(h * 0.4);
  ctx.font = `600 ${size}px ${family}`;
  const left = w * 0.04;
  const y = h * 0.64;
  const word = "RIMSH";
  ctx.fillText(word, left, y);
  const gap = size * 0.16;
  const r = size * 0.34;
  const ox = left + ctx.measureText(word).width + gap + r;
  ctx.lineWidth = Math.max(2, size * 0.07);
  ctx.beginPath();
  ctx.arc(ox, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(ox, y, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
  const arm = r * 1.45;
  const hole = r * 0.46;
  ctx.beginPath();
  ctx.moveTo(ox - arm, y);
  ctx.lineTo(ox - hole, y);
  ctx.moveTo(ox + hole, y);
  ctx.lineTo(ox + arm, y);
  ctx.moveTo(ox, y - arm);
  ctx.lineTo(ox, y - hole);
  ctx.moveTo(ox, y + arm);
  ctx.lineTo(ox, y + hole);
  ctx.stroke();
  const tX = ox + r + gap;
  ctx.fillText("T", tX, y);
  const tW = ctx.measureText("T").width;
  ctx.font = `700 ${size}px ${family}`;
  ctx.fillText("5A", tX + tW + gap * 1.4, y);
}

function markTexture(family: string) {
  const tex = canvasTexture((ctx, w, h) => drawLogo(ctx, w, h, family), 768, 256);
  tex.anisotropy = 8;
  return tex;
}

/** the logo alone, large enough to read on the face of the silicone pad */
function drawPadFace(ctx: CanvasRenderingContext2D, w: number, h: number, family: string) {
  ctx.clearRect(0, 0, w, h);
  const ink = "rgba(36,22,10,0.96)";
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;
  ctx.lineCap = "butt";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  const size = Math.round(h * 0.58);
  ctx.font = `600 ${size}px ${family}`;
  const word = "RIMSH";
  const y = h * 0.52;
  const gap = size * 0.14;
  const r = size * 0.36;
  const wordW = ctx.measureText(word).width;
  const tW = ctx.measureText("T").width;
  let x = (w - (wordW + gap + r * 2 + gap + tW)) / 2;
  ctx.fillText(word, x, y);
  x += wordW + gap + r;
  ctx.lineWidth = Math.max(3, size * 0.09);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
  const arm = r * 1.35;
  const hole = r * 0.48;
  ctx.beginPath();
  ctx.moveTo(x - arm, y);
  ctx.lineTo(x - hole, y);
  ctx.moveTo(x + hole, y);
  ctx.lineTo(x + arm, y);
  ctx.moveTo(x, y - arm);
  ctx.lineTo(x, y - hole);
  ctx.moveTo(x, y + arm);
  ctx.lineTo(x, y + hole);
  ctx.stroke();
  ctx.fillText("T", x + r + gap, y);
}

function canvasTexture(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** a soft round dot, so particles read as chips and sparks, not squares */
function dotTexture() {
  return canvasTexture(
    (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.55, "rgba(255,255,255,0.85)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2);
      ctx.fill();
    },
    32,
    32,
  );
}

function glowTexture(inner: string) {
  return canvasTexture(
    (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      g.addColorStop(0, inner);
      g.addColorStop(0.25, inner.replace(/[\d.]+\)$/, "0.45)"));
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    },
    128,
    128,
  );
}

/* ------------------------------------------------------------------ */
/* the stick: one mesh that morphs from a square blank to the 5A       */
/* ------------------------------------------------------------------ */

class Stick {
  readonly pose = new THREE.Group();
  readonly spin = new THREE.Group();
  readonly mesh: THREE.Mesh;
  readonly material: THREE.MeshPhysicalMaterial;
  private turnedPos: Float32Array;
  private blankPos: Float32Array;
  private turnedNrm: Float32Array;
  private blankNrm: Float32Array;
  private lastTurned = -1;
  readonly uniforms = { uMarked: { value: null as THREE.Texture | null }, uInk: { value: 0 } };

  constructor(wood: THREE.Texture, marked: THREE.Texture) {
    const prof = profile(SPEC);
    const rows = prof.length;
    const count = rows * (RADIAL + 1);
    this.turnedPos = new Float32Array(count * 3);
    this.blankPos = new Float32Array(count * 3);
    this.turnedNrm = new Float32Array(count * 3);
    this.blankNrm = new Float32Array(count * 3);
    const uv = new Float32Array(count * 2);

    for (let i = 0; i < rows; i++) {
      const [xi, ri] = prof[i];
      const x = xi * K - L / 2;
      const r = ri * K;
      const end = i === 0 || i === rows - 1;
      // slope of the profile for the turned normal
      const a = prof[Math.max(0, i - 1)];
      const b = prof[Math.min(rows - 1, i + 1)];
      const slope = (b[1] - a[1]) / Math.max(1e-4, b[0] - a[0]);
      for (let j = 0; j <= RADIAL; j++) {
        const v = i * (RADIAL + 1) + j;
        const th = (j / RADIAL) * Math.PI * 2;
        const c = Math.cos(th);
        const s = Math.sin(th);
        this.turnedPos.set([x, r * c, r * s], v * 3);
        const m = Math.max(Math.abs(c), Math.abs(s));
        const hw = end ? 0 : BLANK_HALF;
        this.blankPos.set([x, (hw * c) / m, (hw * s) / m], v * 3);

        const tn = V(end ? (i === 0 ? -1 : 1) : -slope, end ? 0 : c, end ? 0 : s).normalize();
        this.turnedNrm.set([tn.x, tn.y, tn.z], v * 3);
        const bn =
          i <= 1 ? V(-1, 0, 0) : i >= rows - 2 ? V(1, 0, 0) : Math.abs(c) > Math.abs(s) ? V(0, Math.sign(c), 0) : V(0, 0, Math.sign(s));
        this.blankNrm.set([bn.x, bn.y, bn.z], v * 3);

        uv.set([xi / SPEC.length, 1 - j / RADIAL], v * 2);
      }
    }

    const idx: number[] = [];
    for (let i = 0; i < rows - 1; i++) {
      for (let j = 0; j < RADIAL; j++) {
        const a = i * (RADIAL + 1) + j;
        const b = a + RADIAL + 1;
        idx.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(this.turnedPos.slice(), 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(this.turnedNrm.slice(), 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeBoundingSphere();

    this.material = new THREE.MeshPhysicalMaterial({
      map: wood,
      roughness: 0.72,
      clearcoat: 0,
      clearcoatRoughness: 0.1,
      sheen: 0.2,
      sheenColor: new THREE.Color("#ffd9a8"),
    });
    this.uniforms.uMarked.value = marked;
    this.material.onBeforeCompile = (shader) => {
      shader.uniforms.uMarked = this.uniforms.uMarked;
      shader.uniforms.uInk = this.uniforms.uInk;
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform sampler2D uMarked;\nuniform float uInk;")
        .replace(
          "#include <map_fragment>",
          `#ifdef USE_MAP
            vec4 sampledDiffuseColor = texture2D( map, vMapUv );
            vec4 marked = texture2D( uMarked, vMapUv );
            sampledDiffuseColor = mix( sampledDiffuseColor, marked, uInk );
            diffuseColor *= sampledDiffuseColor;
          #endif`,
        );
    };

    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.castShadow = true;
    this.spin.add(this.mesh);
    this.pose.add(this.spin);
  }

  /** x (scene units, stick-local) where the lathe is cutting */
  cutFront(turned: number) {
    return THREE.MathUtils.lerp(L / 2 + 0.2, -L / 2 - 0.2, turned);
  }

  setTurned(turned: number) {
    if (Math.abs(turned - this.lastTurned) < 1e-4) return;
    this.lastTurned = turned;
    const pos = this.mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
    const nrm = this.mesh.geometry.getAttribute("normal") as THREE.BufferAttribute;
    const P = pos.array as Float32Array;
    const N = nrm.array as Float32Array;
    const front = this.cutFront(turned);
    for (let v = 0; v < P.length; v += 3) {
      const x = this.turnedPos[v];
      const k = THREE.MathUtils.smoothstep(x, front - 0.06, front + 0.06);
      for (let a = 0; a < 3; a++) P[v + a] = this.blankPos[v + a] + (this.turnedPos[v + a] - this.blankPos[v + a]) * k;
      let nx = this.blankNrm[v] + (this.turnedNrm[v] - this.blankNrm[v]) * k;
      let ny = this.blankNrm[v + 1] + (this.turnedNrm[v + 1] - this.blankNrm[v + 1]) * k;
      let nz = this.blankNrm[v + 2] + (this.turnedNrm[v + 2] - this.blankNrm[v + 2]) * k;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len;
      ny /= len;
      nz /= len;
      N[v] = nx;
      N[v + 1] = ny;
      N[v + 2] = nz;
    }
    pos.needsUpdate = true;
    nrm.needsUpdate = true;
  }

  setFinish(ink: number, lacquer: number) {
    this.uniforms.uInk.value = ink;
    this.material.clearcoat = lacquer;
    this.material.roughness = 0.72 - 0.28 * lacquer;
    this.material.color.setRGB(1, 1 - 0.06 * lacquer, 1 - 0.14 * lacquer);
  }
}

/* ------------------------------------------------------------------ */
/* particles: sawdust from the lathe, chips of light off the rimshot   */
/* ------------------------------------------------------------------ */

class Particles {
  readonly points: THREE.Points;
  private n: number;
  private pos: Float32Array;
  private vel: Float32Array;
  private col: Float32Array;
  private life: Float32Array;
  private next = 0;

  private gravity: number;

  constructor(n: number, opts: { size?: number; gravity?: number; opacity?: number; soft?: boolean } = {}) {
    this.gravity = opts.gravity ?? -2.6;
    this.n = n;
    this.pos = new Float32Array(n * 3).fill(-100);
    this.vel = new Float32Array(n * 3);
    this.col = new Float32Array(n * 3);
    this.life = new Float32Array(n);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(this.col, 3));
    const mat = new THREE.PointsMaterial({
      size: opts.size ?? 0.012,
      opacity: opts.opacity ?? 1,
      map: opts.soft ? glowTexture("rgba(255,255,255,1)") : dotTexture(),
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    });
    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
  }

  emit(at: THREE.Vector3, vel: THREE.Vector3, spread: number, color: THREE.Color, life: number) {
    const i = this.next;
    this.next = (this.next + 1) % this.n;
    this.pos.set([at.x, at.y, at.z], i * 3);
    this.vel.set(
      [vel.x + (Math.random() - 0.5) * spread, vel.y + (Math.random() - 0.5) * spread, vel.z + (Math.random() - 0.5) * spread],
      i * 3,
    );
    this.col.set([color.r, color.g, color.b], i * 3);
    this.life[i] = life * (0.6 + Math.random() * 0.4);
  }

  update(dt: number) {
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) continue;
      this.life[i] -= dt;
      const o = i * 3;
      this.vel[o + 1] += this.gravity * dt;
      this.pos[o] += this.vel[o] * dt;
      this.pos[o + 1] += this.vel[o + 1] * dt;
      this.pos[o + 2] += this.vel[o + 2] * dt;
      if (this.gravity < 0 && this.pos[o + 1] < -0.3) this.vel[o + 1] *= -0.2;
      if (this.life[i] <= 0) this.pos[o + 1] = -100;
    }
    (this.points.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
    (this.points.geometry.getAttribute("color") as THREE.BufferAttribute).needsUpdate = true;
  }
}

/* ------------------------------------------------------------------ */
/* the scene                                                           */
/* ------------------------------------------------------------------ */

export interface SceneOptions {
  reducedMotion: boolean;
  /** photographed hickory grain for the sticks */
  wood?: HTMLImageElement;
  /** studio set behind the scene */
  backdrop?: HTMLImageElement;
  onReady?: () => void;
  /** fired on every rimshot, scrolled or clicked */
  onImpact?: () => void;
}

export class RimshotScene {
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer;
  private bloom: UnrealBloomPass;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(36, 1, 0.01, 40);
  private clock = new THREE.Clock();
  private raf = 0;
  private running = true;
  private disposed = false;
  private ready = false;

  private a: Stick;
  private b: Stick;
  private drum = new THREE.Group();
  private hoopTop!: THREE.Mesh;
  private logo = new THREE.Group();
  private logoParts: Array<{ mesh: THREE.Mesh; max: number }> = [];
  private spikes: THREE.Mesh[] = [];
  private shock: THREE.Mesh;
  private flash = new THREE.PointLight("#fff4e0", 0, 2.5, 2);
  /** pad printer: plate, ink cup, and a silicone pad on a travelling head */
  private printer = new THREE.Group();
  private printCarriage = new THREE.Group();
  private printPad = new THREE.Group();
  private printArm!: THREE.Mesh;
  private printShuttle!: THREE.Mesh;
  private inkCup = new THREE.Group();
  private padMark!: THREE.MeshBasicMaterial;
  private readonly plateAt = new THREE.Vector3(MARK_X + 0.42, 0, 0.2);
  private readonly stampAt = new THREE.Vector3(MARK_X, 0, 0);
  private readonly bridgeZ = -0.36;
  private dust = new Particles(1400);
  private backdrop: THREE.Texture | null = null;
  private kick = 0;
  /** the lathe: bed, headstock, motor, tailstock and a cutter that travels the stick */
  private rig = new THREE.Group();
  private chuck = new THREE.Group();
  private carriage = new THREE.Group();
  private latheVis = 0;
  private baseFov = 36;
  private sweep!: THREE.Mesh<THREE.CircleGeometry, THREE.ShaderMaterial>;

  private p = 0;
  private target = 0;
  private prevP = 0;
  private pointer = new THREE.Vector2();
  private pointerSmooth = new THREE.Vector2();
  private latheSpin = 0;
  private shake = 0;
  private shockT = 1;
  private strikeT = -1;
  private strikeSound = false;
  private opts: SceneOptions;
  private tmpV = new THREE.Vector3();
  private tmpQ = new THREE.Quaternion();

  constructor(private canvas: HTMLCanvasElement, opts: SceneOptions) {
    this.opts = opts;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    // phones: fewer pixels and a smaller shadow map keep it smooth
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.3;
    pmrem.dispose();
    if (opts.backdrop) {
      this.backdrop = new THREE.Texture(opts.backdrop);
      this.backdrop.colorSpace = THREE.SRGBColorSpace;
      this.backdrop.needsUpdate = true;
      this.scene.background = this.backdrop;
    } else {
      this.scene.background = new THREE.Color("#0b0b0b");
    }
    this.scene.fog = new THREE.Fog("#0b0b0b", 3.2, 8);

    this.addLights();
    this.addFloor();

    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-barlow-condensed").trim() || "sans-serif";
    const wood = canvasTexture((c, w, h) => drawWood(c, w, h, opts.wood), 2048, 512);
    const marked = canvasTexture(
      (ctx, w, h) => {
        drawWood(ctx, w, h, opts.wood);
        drawEngraving(ctx, w, h, family);
      },
      2048,
      512,
    );
    this.a = new Stick(wood, marked);
    this.b = new Stick(wood, marked);
    this.scene.add(this.a.pose, this.b.pose);
    this.buildLathe();

    this.buildDrum();
    this.buildLogo();

    // shockwave ring on the head
    this.shock = new THREE.Mesh(
      new THREE.RingGeometry(0.94, 1, 96),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 3.1, 2.7), transparent: true, opacity: 0, toneMapped: false, depthWrite: false }),
    );
    this.shock.rotation.x = -Math.PI / 2;
    this.shock.position.y = HEAD_Y + 0.004;
    this.drum.add(this.shock);
    this.drum.add(this.flash);
    this.flash.position.set(0.05, HEAD_Y + 0.15, 0.05);

    this.buildPrinter(family);
    this.scene.add(this.dust.points);

    // bloom catches the hit flash
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.6, 0.45, 2.6);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    this.resize();
    this.loop();
    if (process.env.NODE_ENV !== "production") (window as unknown as { __rimshot: RimshotScene }).__rimshot = this;
  }

  /** dev only: render now and return the frame as a data URL */
  snapshot() {
    this.composer.render();
    return this.renderer.domElement.toDataURL("image/jpeg", 0.8);
  }

  /* ---------------- building ---------------- */

  private addLights() {
    const key = new THREE.SpotLight("#fff0da", 9, 14, 0.55, 0.75, 1.4);
    key.position.set(1.6, 3.4, 2.4);
    key.castShadow = true;
    key.shadow.mapSize.set(window.innerWidth < 700 ? 512 : 1024, window.innerWidth < 700 ? 512 : 1024);
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.01;
    this.scene.add(key, key.target);

    const rim = new THREE.DirectionalLight("#cfdcff", 1.3);
    rim.position.set(-3, 1.8, -2.5);
    this.scene.add(rim);

    const warm = new THREE.PointLight("#dcbd8f", 1.6, 5, 2);
    warm.position.set(-1.6, 0.5, 1.6);
    this.scene.add(warm);

    this.scene.add(new THREE.HemisphereLight("#ffffff", "#0b0b0b", 0.2));
  }

  private addFloor() {
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(9, 64),
      this.opts.backdrop
        ? new THREE.ShadowMaterial({ opacity: 0.42 })
        : new THREE.MeshStandardMaterial({ color: "#0b0b0b", roughness: 0.78, metalness: 0.1 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -DRUM_H / 2 - 0.03;
    floor.receiveShadow = true;
    this.scene.add(floor);
  }

  private buildDrum() {
    const chrome = new THREE.MeshStandardMaterial({ color: "#d6d6d6", metalness: 1, roughness: 0.26, envMapIntensity: 0.55 });
    const shellMat = new THREE.MeshPhysicalMaterial({
      color: "#0e0e0e",
      metalness: 0.35,
      roughness: 0.32,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      side: THREE.DoubleSide,
    });

    const shell = new THREE.Mesh(new THREE.CylinderGeometry(DRUM_R, DRUM_R, DRUM_H, 128, 1, true), shellMat);
    shell.castShadow = true;
    shell.receiveShadow = true;
    this.drum.add(shell);

    const headTex = canvasTexture(
      (ctx, w, h) => {
        ctx.fillStyle = "#ebe9e3";
        ctx.fillRect(0, 0, w, h);
        const r = rand(11);
        for (let i = 0; i < 9000; i++) {
          ctx.fillStyle = `rgba(0,0,0,${r() * 0.05})`;
          ctx.fillRect(r() * w, r() * h, 1.5, 1.5);
        }
        const g = ctx.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w / 2);
        g.addColorStop(0, "rgba(0,0,0,0)");
        g.addColorStop(1, "rgba(0,0,0,0.16)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      },
      1024,
      1024,
    );
    const head = new THREE.Mesh(
      new THREE.CircleGeometry(DRUM_R, 128),
      new THREE.MeshStandardMaterial({ map: headTex, roughness: 0.82 }),
    );
    head.rotation.x = -Math.PI / 2;
    head.position.y = HEAD_Y;
    head.receiveShadow = true;
    this.drum.add(head);

    // the Rimshot wordmark printed on the head, near the far edge from the rimshot camera
    new THREE.TextureLoader().load("/brand/logo-wordmark.png", (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      const print = new THREE.Mesh(
        new THREE.PlaneGeometry(0.34, 0.115),
        new THREE.MeshBasicMaterial({ map: tex, color: "#1c1c1c", transparent: true, opacity: 0.78, depthWrite: false }),
      );
      print.rotation.x = -Math.PI / 2;
      print.renderOrder = 1;
      const yaw = Math.atan2(2.0, 2.4);
      const holder = new THREE.Group();
      holder.rotation.y = yaw;
      holder.position.set(-Math.sin(yaw) * 0.4, HEAD_Y + 0.0006, -Math.cos(yaw) * 0.4);
      holder.add(print);
      this.drum.add(holder);
    });

    // top and bottom hoops
    for (const y of [HEAD_Y + 0.012, -HEAD_Y - 0.012]) {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(DRUM_R + 0.012, DRUM_R + 0.012, 0.045, 128, 1, true), chrome);
      band.position.y = y;
      this.drum.add(band);
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(DRUM_R + 0.012, HOOP_TUBE, 16, 160), chrome);
      hoop.rotation.x = Math.PI / 2;
      hoop.position.y = y + (y > 0 ? 0.022 : -0.022);
      hoop.castShadow = true;
      this.drum.add(hoop);
      if (y > 0) this.hoopTop = hoop;
    }

    // lugs and tension rods
    const lugGeo = new THREE.CapsuleGeometry(0.017, 0.2, 6, 12);
    const rodGeo = new THREE.CylinderGeometry(0.0045, 0.0045, 0.17, 8);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.1;
      const lug = new THREE.Mesh(lugGeo, chrome);
      lug.position.set(Math.cos(a) * (DRUM_R + 0.02), 0, Math.sin(a) * (DRUM_R + 0.02));
      lug.castShadow = true;
      this.drum.add(lug);
      for (const s of [1, -1]) {
        const rod = new THREE.Mesh(rodGeo, chrome);
        rod.position.set(Math.cos(a) * (DRUM_R + 0.03), s * (HEAD_Y - 0.06), Math.sin(a) * (DRUM_R + 0.03));
        this.drum.add(rod);
      }
    }

    // the Rimshot badge on the shell
    new THREE.TextureLoader().load("/brand/logo-crosshair.png", (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      const badge = new THREE.Mesh(
        new THREE.PlaneGeometry(0.11, 0.108),
        new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.4, metalness: 0.2 }),
      );
      const a = Math.atan2(2.0, 2.4); // faces the rimshot camera
      badge.position.set(Math.sin(a) * (DRUM_R + 0.002), 0.02, Math.cos(a) * (DRUM_R + 0.002));
      badge.rotation.y = a;
      this.drum.add(badge);
    });

    this.scene.add(this.drum);
  }

  /** closed-cup pad printer: the head rides a bridge and stamps the logo */
  private buildPrinter(family: string) {
    const alu = new THREE.MeshStandardMaterial({ color: "#c5c8cc", metalness: 0.72, roughness: 0.36, envMapIntensity: 0.75 });
    const dark = new THREE.MeshStandardMaterial({ color: "#1c1e22", metalness: 0.55, roughness: 0.46 });
    const steel = new THREE.MeshStandardMaterial({ color: "#d7dbe0", metalness: 0.86, roughness: 0.28, envMapIntensity: 0.85 });
    const silicone = new THREE.MeshPhysicalMaterial({
      color: "#7d8894",
      roughness: 0.78,
      metalness: 0,
      clearcoat: 0.08,
      clearcoatRoughness: 0.55,
    });
    const ink = new THREE.MeshStandardMaterial({ color: "#24180f", roughness: 0.62, metalness: 0.02 });
    const add = (parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    };

    const bridgeX = (this.plateAt.x + this.stampAt.x) / 2;
    // table, and two rests under the stick
    add(this.printer, new THREE.BoxGeometry(1.25, 0.02, 0.78), dark, bridgeX, -0.09, -0.04);
    add(this.printer, new THREE.BoxGeometry(0.07, 0.028, 0.06), dark, MARK_X - 0.42, -0.04, 0);
    add(this.printer, new THREE.BoxGeometry(0.07, 0.028, 0.06), dark, MARK_X + 0.42, -0.04, 0);

    // etched plate, beside the logo and toward the camera
    const plate = new THREE.Group();
    plate.position.copy(this.plateAt);
    plate.position.y = -0.02;
    this.printer.add(plate);
    add(plate, new THREE.BoxGeometry(0.52, 0.014, 0.18), steel, 0, 0, 0);
    const etchingMat = new THREE.MeshBasicMaterial({ map: markTexture(family), transparent: true, depthWrite: false, opacity: 0.92 });
    const etching = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.13), etchingMat);
    etching.rotation.x = -Math.PI / 2;
    etching.position.y = 0.008;
    etching.renderOrder = 2;
    plate.add(etching);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 10, 28), alu);
    ring.rotation.x = Math.PI / 2;
    const pool = new THREE.Mesh(new THREE.CircleGeometry(0.04, 24), ink);
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = -0.001;
    this.inkCup.add(ring, pool);
    this.inkCup.position.set(-0.16, 0.02, 0);
    plate.add(this.inkCup);

    // bridge behind the work, two posts
    add(this.printer, new THREE.BoxGeometry(0.05, 0.44, 0.05), dark, this.stampAt.x - 0.16, 0.12, this.bridgeZ);
    add(this.printer, new THREE.BoxGeometry(0.05, 0.44, 0.05), dark, this.plateAt.x + 0.2, 0.12, this.bridgeZ);
    add(this.printer, new THREE.BoxGeometry(this.plateAt.x - this.stampAt.x + 0.48, 0.045, 0.05), alu, bridgeX + 0.02, 0.34, this.bridgeZ);

    this.printer.add(this.printCarriage);
    this.printShuttle = add(this.printCarriage, new THREE.BoxGeometry(0.12, 0.055, 0.07), dark, 0, 0.34, 0);
    this.printArm = add(this.printCarriage, new THREE.BoxGeometry(0.04, 0.035, 1), alu, 0, 0.31, 0);
    add(this.printCarriage, new THREE.CylinderGeometry(0.012, 0.012, 0.3, 12), dark, 0, 0.17, -0.05);

    const blob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 32, 24), silicone);
    blob.scale.set(2.05, 0.78, 1.28);
    blob.position.y = 0.039;
    blob.castShadow = true;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.026, 0.045, 16), dark);
    neck.position.y = 0.086;
    this.printPad.add(blob, neck);

    const padTex = canvasTexture((ctx, w, h) => drawPadFace(ctx, w, h, family), 640, 200);
    this.padMark = new THREE.MeshBasicMaterial({ map: padTex, transparent: true, depthWrite: false, opacity: 0 });
    // the camera looks down on the pad, so the carried logo sits on its top face
    const carried = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.048), this.padMark);
    carried.rotation.x = -Math.PI / 2;
    carried.position.y = 0.08;
    carried.renderOrder = 3;
    const under = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.048), this.padMark);
    under.rotation.x = Math.PI / 2;
    under.position.y = 0.002;
    under.renderOrder = 3;
    this.printPad.add(carried, under);
    this.printPad.position.set(0, 0.18, 0);
    this.printCarriage.add(this.printPad);

    this.a.pose.add(this.printer);
    this.printer.visible = false;
  }

  private buildLathe() {
    const steel = new THREE.MeshStandardMaterial({ color: "#2a2c2f", metalness: 0.75, roughness: 0.4 });
    const bright = new THREE.MeshStandardMaterial({ color: "#c8cbcf", metalness: 1, roughness: 0.24, envMapIntensity: 0.7 });
    const motorMat = new THREE.MeshStandardMaterial({ color: "#3a5068", metalness: 0.45, roughness: 0.42 });
    const add = (parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    const len = L + 0.55;
    // bed with two bright ways
    add(this.rig, new THREE.BoxGeometry(len, 0.045, 0.2), steel, 0, -0.17, 0);
    add(this.rig, new THREE.BoxGeometry(len, 0.012, 0.022), bright, 0, -0.142, 0.07);
    add(this.rig, new THREE.BoxGeometry(len, 0.012, 0.022), bright, 0, -0.142, -0.07);
    // headstock at the butt, with the blue motor seen in the shop videos
    add(this.rig, new THREE.BoxGeometry(0.16, 0.24, 0.2), steel, -L / 2 - 0.13, -0.03, 0);
    add(this.rig, new THREE.CylinderGeometry(0.075, 0.075, 0.22, 32), motorMat, -L / 2 - 0.17, 0.0, -0.21).rotation.z = Math.PI / 2;
    add(this.rig, new THREE.CylinderGeometry(0.06, 0.06, 0.012, 32), bright, -L / 2 - 0.05, 0.0, -0.21).rotation.z = Math.PI / 2;
    // tailstock at the tip, its live centre holding the end
    add(this.rig, new THREE.BoxGeometry(0.12, 0.19, 0.17), steel, L / 2 + 0.15, -0.06, 0);
    add(this.rig, new THREE.CylinderGeometry(0.03, 0.03, 0.06, 24), bright, L / 2 + 0.08, 0, 0).rotation.z = Math.PI / 2;
    add(this.rig, new THREE.ConeGeometry(0.02, 0.05, 24), bright, L / 2 + 0.03, 0, 0).rotation.z = Math.PI / 2;
    // the carriage and cutter, under the stick
    add(this.carriage, new THREE.BoxGeometry(0.11, 0.05, 0.17), steel, 0, -0.125, 0);
    add(this.carriage, new THREE.BoxGeometry(0.035, 0.07, 0.05), bright, 0, -0.07, 0.04);
    add(this.carriage, new THREE.BoxGeometry(0.014, 0.014, 0.07), bright, 0, -0.045, 0.012);
    this.rig.add(this.carriage);
    // the chuck turns with the stick, so it sits in the spin group
    add(this.chuck, new THREE.CylinderGeometry(0.058, 0.058, 0.06, 32), bright, 0, 0, 0).rotation.z = Math.PI / 2;
    for (let i = 0; i < 3; i++) {
      const ang = (i * Math.PI * 2) / 3;
      const jaw = add(this.chuck, new THREE.BoxGeometry(0.07, 0.02, 0.022), steel, 0.04, Math.cos(ang) * 0.042, Math.sin(ang) * 0.042);
      jaw.rotation.x = ang;
    }
    this.chuck.position.x = -L / 2 - 0.035;
    this.a.spin.add(this.chuck);
    this.a.pose.add(this.rig);
    this.rig.visible = false;
    this.chuck.visible = false;
  }

  private buildLogo() {
    const flat = (geo: THREE.BufferGeometry, color: THREE.ColorRepresentation, z: number, max = 1) => {
      const mesh = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false }),
      );
      mesh.position.z = z;
      mesh.renderOrder = 2;
      this.logo.add(mesh);
      this.logoParts.push({ mesh, max });
      return mesh;
    };
    // proportions follow the Rimshot crosshair mark
    flat(new THREE.CircleGeometry(DRUM_R - 0.002, 128), "#0b0b0b", 0.001);
    flat(new THREE.RingGeometry(0.56, 0.675, 128), "#8b8b8b", 0.002);
    flat(new THREE.RingGeometry(0.47, 0.54, 128), "#8b8b8b", 0.002);
    flat(new THREE.RingGeometry(0.33, 0.372, 128), "#f3f1ec", 0.003);
    flat(new THREE.CircleGeometry(0.12, 64), "#8b8b8b", 0.003);
    flat(new THREE.CircleGeometry(0.022, 32), "#f3f1ec", 0.004);

    const shape = new THREE.Shape();
    shape.moveTo(0.05, 0);
    shape.quadraticCurveTo(0.42, 0.07, 1.0, 0);
    shape.quadraticCurveTo(0.42, -0.07, 0.05, 0);
    const spikeGeo = new THREE.ShapeGeometry(shape, 24);
    for (let i = 0; i < 4; i++) {
      const spike = new THREE.Mesh(
        spikeGeo,
        new THREE.MeshBasicMaterial({ color: "#f3f1ec", transparent: true, opacity: 0, depthWrite: false }),
      );
      spike.rotation.z = (i * Math.PI) / 2 + Math.PI / 2;
      spike.position.z = 0.005;
      spike.renderOrder = 3;
      this.logo.add(spike);
      this.spikes.push(spike);
    }
    // a slow band of light that sweeps across the finished mark
    this.sweep = new THREE.Mesh(
      new THREE.CircleGeometry(DRUM_R - 0.01, 96),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uX: { value: -2 }, uO: { value: 0 } },
        vertexShader: "varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader:
          "uniform float uX; uniform float uO; varying vec2 vP; void main(){ float d = abs(vP.x + vP.y * 0.45 - uX); float a = smoothstep(0.22, 0.0, d) * uO; gl_FragColor = vec4(vec3(1.0, 0.95, 0.86), a * 0.32); }",
      }),
    );
    this.sweep.position.z = 0.006;
    this.sweep.renderOrder = 4;
    this.logo.add(this.sweep);

    this.logo.rotation.x = -Math.PI / 2;
    this.logo.position.y = HEAD_Y + 0.001;
    this.drum.add(this.logo);
  }

  /* ---------------- public API ---------------- */

  setTarget(p: number) {
    this.target = p;
  }

  /** go straight to a point on the timeline, no easing (stills, reduced motion) */
  jumpTo(p: number) {
    this.target = p;
    this.p = p;
    this.prevP = p;
  }

  setPointer(x: number, y: number) {
    this.pointer.set(x, y);
  }

  setRunning(on: boolean) {
    if (on === this.running) return;
    this.running = on;
    if (on) {
      this.clock.getDelta();
      this.loop();
    }
  }

  /** a played rimshot; returns false when the drum isn't on screen yet */
  strike(sound: boolean) {
    if (this.p < 4.6 || this.p > 5.45 || this.strikeT >= 0) return false;
    this.strikeT = 0;
    this.strikeSound = sound;
    return true;
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloom.setSize(Math.round(w / 2), Math.round(h / 2));
    this.camera.aspect = w / h;
    this.baseFov = w / h < 0.8 ? 52 : w / h < 1.2 ? 44 : 36;
    this.camera.fov = this.baseFov;
    this.camera.updateProjectionMatrix();
    // the studio photo covers the frame like object-fit: cover, light pool kept right of centre
    if (this.backdrop && this.opts.backdrop) {
      const img = this.opts.backdrop.width / this.opts.backdrop.height;
      const view = w / h;
      if (view > img) {
        this.backdrop.repeat.set(1, img / view);
        this.backdrop.offset.set(0, (1 - img / view) / 2);
      } else {
        this.backdrop.repeat.set(view / img, 1);
        this.backdrop.offset.set(Math.min(1 - view / img, (1 - view / img) * 0.72), 0);
      }
    }
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose());
    });
    this.composer.dispose();
    this.renderer.dispose();
  }

  /* ---------------- per frame ---------------- */

  private loop = () => {
    if (this.disposed || !this.running) return;
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, this.clock.getDelta());
    this.update(dt);
    this.composer.render();
    if (!this.ready) {
      this.ready = true;
      this.opts.onReady?.();
    }
  };

  private update(dt: number) {
    const time = this.clock.elapsedTime;
    const calm = this.opts.reducedMotion;
    this.prevP = this.p;
    this.p += (this.target - this.p) * (1 - Math.exp(-dt * (calm ? 20 : 5.5)));
    const p = this.p;
    const s = stage(p);
    // the lathe slides up into frame for the lathe chapter and away after it
    this.latheVis = smooth(ramp01(p, 1.15, 1.6)) * (1 - smooth(ramp01(p, 2.4, 2.8)));
    this.rig.visible = this.chuck.visible = this.latheVis > 0.01;
    this.rig.position.y = -0.5 * (1 - this.latheVis);
    this.chuck.scale.setScalar(Math.max(0.001, this.latheVis));
    this.carriage.position.x = THREE.MathUtils.clamp(this.a.cutFront(s.turned), -L / 2 + 0.06, L / 2 - 0.06);
    // the set dims for the overhead logo shot
    this.scene.backgroundIntensity = 1 - 0.82 * ramp01(p, 5.25, 5.8);

    // scroll crossed the impact point: hit visuals, no sound
    if (this.prevP < IMPACT_P && p >= IMPACT_P) this.impact(false);

    /* sticks: shape and finish */
    this.a.setTurned(s.turned);
    this.b.setTurned(s.turned);
    const ink = inkOnWood(p, s.printed);
    this.a.setFinish(ink, s.lacquer);
    this.b.setFinish(ink, s.lacquer);

    const latheActive = p > 1.35 && p < 2.45 && s.turned > 0.01 && s.turned < 0.99;
    if (latheActive) this.latheSpin += dt * 16;
    else this.latheSpin += (Math.round(this.latheSpin / (Math.PI * 2)) * Math.PI * 2 - this.latheSpin) * Math.min(1, dt * 4);
    const facing = -Math.PI / 2 * ramp01(p, 2.3, 2.6) * (1 - ramp01(p, 3.45, 3.75));
    // a gentle turn in the opening and while the lacquer catches the light
    const idle = calm
      ? 0
      : Math.sin(time * 0.6) * 0.18 * (1 - ramp01(p, 1.6, 2.2)) +
        Math.sin(time * 0.5) * 0.4 * ramp01(p, 3.5, 3.8) * (1 - ramp01(p, 4.3, 4.6));
    const spin = facing + s.turned * Math.PI * 12 + this.latheSpin + idle;
    this.a.spin.rotation.x = spin;
    this.b.spin.rotation.x = spin + 0.6;

    /* sticks: where they are */
    const { k, t } = poseBlend(p);
    const lift = this.strikeLift(dt, s.lift);
    this.placeStickA(k, t, lift, s.sticksAway, time, calm);
    this.placeStickB(k, t, s.pair, s.sticksAway, time, calm);
    this.a.pose.updateMatrixWorld(true);
    this.b.pose.updateMatrixWorld(true);

    /* drum rises in for the rimshot */
    this.drum.position.y = -2.2 * (1 - s.drum);
    this.drum.visible = s.drum > 0.001;

    /* logo assembles on the head */
    for (const part of this.logoParts) (part.mesh.material as THREE.MeshBasicMaterial).opacity = s.logo * part.max;
    this.spikes.forEach((spike, i) => {
      const v = s.spikes[i];
      const dir = spike.rotation.z;
      const off = (1 - v) * 2.4;
      spike.position.x = Math.cos(dir) * off;
      spike.position.y = Math.sin(dir) * off;
      (spike.material as THREE.MeshBasicMaterial).opacity = Math.min(1, v * 1.6);
    });
    this.logo.rotation.z = calm ? 0 : Math.sin(time * 0.25) * 0.04 * s.logo;
    const sweepU = this.sweep.material.uniforms;
    sweepU.uO.value = calm ? 0 : Math.max(0, s.logo - 0.85) / 0.15;
    sweepU.uX.value = ((time * 0.55) % 3.2) - 1.6;

    /* pad printer */
    this.updatePrinter(s.printed);

    /* sawdust off the cutting edge */
    if (latheActive) {
      // chips peel off where the cutter meets the wood and fly out toward the viewer
      const n = calm ? 1 : 3;
      const x = THREE.MathUtils.clamp(this.a.cutFront(s.turned), -L / 2 + 0.06, L / 2 - 0.06);
      for (let i = 0; i < n; i++) {
        const at = this.a.pose.localToWorld(this.tmpV.set(x + (Math.random() - 0.5) * 0.02, -BLANK_HALF * 0.9, 0.01));
        const vel = V((Math.random() - 0.5) * 0.25, -0.15 - Math.random() * 0.35, 0.35 + Math.random() * 0.55);
        const tone = Math.random();
        const col = new THREE.Color(tone > 0.75 ? "#c49b62" : "#f0dcb6").multiplyScalar(0.85 + Math.random() * 0.25);
        this.dust.emit(at, vel, 0.18, col, 1.1);
      }
    }
    this.dust.update(dt);

    /* hit effects */
    this.shockT += dt / 0.6;
    const st = Math.min(1, this.shockT);
    this.shock.scale.setScalar(0.06 + st * 0.66);
    (this.shock.material as THREE.MeshBasicMaterial).opacity = (1 - st) * 0.9;
    this.flash.intensity = Math.max(0, 1 - this.shockT * 3) * 14;
    this.hoopTop.scale.setScalar(1 + Math.max(0, 1 - this.shockT * 2) * Math.sin(this.shockT * 60) * 0.004);
    this.shake *= Math.exp(-dt * 9);

    /* camera */
    this.placeCamera(k, t, time, calm);

    // a short zoom punch on the hit
    this.kick *= Math.exp(-dt * 7);
    const fov = this.baseFov * (1 - 0.07 * this.kick);
    if (Math.abs(this.camera.fov - fov) > 0.001) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
  }

  private strikeLift(dt: number, scrollLift: number) {
    if (this.strikeT < 0) return scrollLift;
    this.strikeT += dt;
    const t = this.strikeT;
    const rest = scrollLift;
    const up = 0.95;
    if (t < 0.16) return rest + (up - rest) * easeOut(t / 0.16);
    if (t < 0.24) {
      const v = up * (1 - Math.pow((t - 0.16) / 0.08, 2));
      if (t + dt >= 0.24) this.impact(this.strikeSound);
      return Math.max(0, v);
    }
    if (t < 0.6) return rest * easeOut((t - 0.24) / 0.36);
    this.strikeT = -1;
    return rest;
  }

  private impact(sound: boolean) {
    this.shockT = 0;
    this.kick = this.opts.reducedMotion ? 0 : 1;
    this.opts.onImpact?.();
    this.shake = this.opts.reducedMotion ? 0 : 1;
    if (sound) playRimshot();
    // chips of light off the rim
    const at = this.drum.localToWorld(V(-0.69, HEAD_Y + 0.04, 0.12));
    for (let i = 0; i < 26; i++) {
      this.dust.emit(at, V(-0.2, 0.7, 0.1), 1.2, new THREE.Color(3, 2.6, 2), 0.45);
    }
  }

  private placeStickA(k: number, t: number, lift: number, away: number, time: number, calm: boolean) {
    const poses = [
      this.pose(V(0.02, 0.05, 0), 0, 0.45, 0.42),
      this.pose(V(0.05, 0.0, 0), 0, 0.25, 0.1),
      this.pose(V(0.05, 0.0, 0), 0, 0.12, 0),
      this.pose(V(0.0, 0.0, 0), 0, 0.0, 0),
      this.pose(V(0.0, 0.07, 0.02), 0, 0.2, 0.14),
      this.strikePose(lift),
      this.strikePose(lift),
    ];
    this.blendPose(this.a.pose, poses[k], poses[k + 1], t);
    if (k >= 5 || (k === 4 && t > 0)) {
      // away for the logo shot
      this.a.pose.position.addScaledVector(V(-3.4, 0.5, 2.4), away);
    }
    if (!calm && k < 4) this.a.pose.position.y += Math.sin(time * 0.9) * 0.012 * (1 - this.latheVis);
  }

  private placeStickB(k: number, t: number, pair: number, away: number, time: number, calm: boolean) {
    const hidden = { pos: V(1.4, 0.9, -1.4), q: new THREE.Quaternion() };
    const poses = [
      this.pose(V(0.0, 0.02, -0.12), 0, -0.45, -0.42),
      hidden,
      hidden,
      hidden,
      this.pose(V(0.02, -0.08, -0.1), 0, 0.22, 0.1),
      this.restPose(time, calm),
      this.restPose(time, calm),
    ];
    this.blendPose(this.b.pose, poses[k], poses[k + 1], t);
    this.b.pose.visible = pair > 0.01 || k >= 4;
    if (k >= 5) this.b.pose.position.addScaledVector(V(-3.2, 0.5, -2.6), away);
  }

  /** a stick pose from position and Euler angles */
  private pose(pos: THREE.Vector3, x: number, y: number, z: number) {
    return { pos, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, "YZX")) };
  }

  /** the playing hand: the stick pivots at the grip, 0.3 units from the butt */
  private strikePose(lift: number) {
    const hand = V(-1.2, 0.36, 0.1);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.14, -0.053 + lift, "YZX"));
    const dir = V(1, 0, 0).applyQuaternion(q);
    return { pos: hand.addScaledVector(dir, L / 2 - 0.3), q };
  }

  private restPose(time: number, calm: boolean) {
    const bob = calm ? 0 : Math.sin(time * 1.4) * 0.03;
    const hand = V(-1.12, 0.52 + bob * 0.3, 0.5);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -0.28, 0.42 + bob, "YZX"));
    const dir = V(1, 0, 0).applyQuaternion(q);
    return { pos: hand.addScaledVector(dir, L / 2 - 0.3), q };
  }

  private blendPose(
    obj: THREE.Object3D,
    a: { pos: THREE.Vector3; q: THREE.Quaternion },
    b: { pos: THREE.Vector3; q: THREE.Quaternion },
    t: number,
  ) {
    obj.position.lerpVectors(a.pos, b.pos, t);
    obj.quaternion.slerpQuaternions(a.q, b.q, t);
  }

  private updatePrinter(printed: number) {
    // the machine slides into frame for the print chapter and away after it
    const vis = smooth(ramp01(this.p, 2.2, 2.6)) * (1 - smooth(ramp01(this.p, 3.4, 3.8)));
    this.printer.visible = vis > 0.01;
    this.printer.position.y = -0.7 * (1 - vis);
    if (!this.printer.visible) return;

    const pose = padPose(printed);
    const x = THREE.MathUtils.lerp(this.plateAt.x, this.stampAt.x, pose.travel);
    const z = THREE.MathUtils.lerp(this.plateAt.z, this.stampAt.z, pose.travel);
    this.printCarriage.position.set(x, 0, z);

    // the shuttle stays on the bridge while the head reaches forward to the work
    const reach = this.bridgeZ - z;
    this.printShuttle.position.z = reach;
    this.printArm.position.z = reach / 2;
    this.printArm.scale.z = Math.max(0.08, Math.abs(reach));

    const press = Math.max(pose.platePress, pose.stickPress);
    const downY = pose.stickPress >= pose.platePress ? 0.022 : -0.012;
    this.printPad.position.y = THREE.MathUtils.lerp(0.15, downY, press);
    const squash = pose.stickPress * 0.92 + pose.platePress * 0.6;
    this.printPad.scale.set(1 + 0.42 * squash, Math.max(0.36, 1 - 0.6 * squash), 1 + 0.32 * squash);
    this.padMark.opacity = pose.inkOnPad;
    this.inkCup.position.x = THREE.MathUtils.lerp(-0.16, 0.32, pose.cup);
  }

  private placeCamera(k: number, t: number, time: number, calm: boolean) {
    const a = POSES[k];
    const b = POSES[k + 1];
    const cam = this.tmpV.lerpVectors(a.cam, b.cam, t).clone();
    const target = new THREE.Vector3().lerpVectors(a.target, b.target, t);
    const shift = THREE.MathUtils.lerp(a.shift, b.shift, t);
    const radius = THREE.MathUtils.lerp(a.r, b.r, t);

    // wide layouts keep the text in a left column; narrow ones stack it under the scene
    const aspect = this.camera.aspect;
    const side = (this.canvas.clientWidth || window.innerWidth) >= 1024;
    const tanV = Math.tan(THREE.MathUtils.degToRad(this.baseFov / 2));
    const tanH = tanV * aspect;
    // step back until the subject fits its share of the frame, whatever the screen shape
    const stackY = THREE.MathUtils.lerp(a.stackY ?? 0.3, b.stackY ?? 0.3, t);
    const stackFit = THREE.MathUtils.lerp(a.stackFit ?? 0.9, b.stackFit ?? 0.9, t);
    const need = side ? radius / (0.6 * tanH) : (radius * 1.12) / (stackFit * tanH);
    const away = cam.clone().sub(target);
    if (away.length() < need) cam.copy(target).add(away.setLength(need));

    // looking straight down, "up" becomes the far side of the drum so the view never rolls
    const down = Math.abs(target.clone().sub(cam).normalize().y);
    const upVec = V(0, 1, 0).lerp(V(0, 0, -1), THREE.MathUtils.smoothstep(down, 0.75, 0.97)).normalize();
    this.camera.up.copy(upVec);

    // frame the subject beside (wide) or above (tall) the text column
    const look = new THREE.Matrix4().lookAt(cam, target, upVec);
    const right = V(1, 0, 0).applyMatrix4(look);
    const up = V(0, 1, 0).applyMatrix4(look);
    const dist = cam.distanceTo(target);
    // fog starts just past the subject, however far back the camera had to step
    const fog = this.scene.fog as THREE.Fog;
    fog.near = dist + 1.2;
    fog.far = dist + 6;
    // subject centred at 68% across (beside the text) or 30% down (above it)
    const pan = side
      ? right.clone().multiplyScalar(-0.36 * dist * tanH * shift)
      : up.clone().multiplyScalar(-(0.5 - stackY) * 2 * dist * tanV);
    cam.add(pan);
    target.add(pan);

    // pointer parallax and hit shake
    this.pointerSmooth.lerp(this.pointer, 0.06);
    if (!calm) {
      cam.addScaledVector(right.normalize(), this.pointerSmooth.x * 0.05);
      cam.y += this.pointerSmooth.y * 0.035;
    }
    if (this.shake > 0.001) {
      cam.x += Math.sin(time * 70) * 0.012 * this.shake;
      cam.y += Math.cos(time * 63) * 0.01 * this.shake;
    }
    this.camera.position.copy(cam);
    this.camera.lookAt(target);
    this.tmpQ.copy(this.camera.quaternion);
  }
}

function ramp01(p: number, a: number, b: number) {
  return Math.min(1, Math.max(0, (p - a) / (b - a)));
}

function easeOut(t: number) {
  return 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
}
