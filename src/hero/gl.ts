/**
 * WebGL view of the Prism Stack. Loaded on demand; the CSS-3D stack in the page is
 * shown first and stays as the fallback. The UI layer (ui.ts) owns all content and
 * state; this file only draws, animates and reports picks.
 */
import {
  ACESFilmicToneMapping, AdditiveBlending, AmbientLight, BackSide, BoxGeometry, BufferAttribute, BufferGeometry,
  CanvasTexture, CircleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, Group, type Material, Mesh,
  MeshBasicMaterial, MeshPhysicalMaterial, NormalBlending, PerspectiveCamera, PlaneGeometry, PMREMGenerator,
  PointLight, Points, PointsMaterial, Raycaster, Scene, SphereGeometry, Spherical, Sprite, SpriteMaterial,
  SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { gsap } from 'gsap';
import { LAYERS, type LayerId } from '../data';
import type { HeroView } from './ui';

type State = 'idle' | 'hover' | 'active' | 'dim';
type Mode = 'overview' | 'panel' | 'flow';

const SPACING = 1.05;
const W = 4.4, D = 3.0, H = 0.34;

function glowTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.25, 'rgba(255,255,255,.55)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** A dark studio with coloured softboxes: gives the glass its reflections and coloured highlights. */
function studio(): Scene {
  const s = new Scene();
  s.add(new Mesh(new BoxGeometry(40, 40, 40), new MeshBasicMaterial({ color: 0x07050f, side: BackSide })));
  const card = (hex: number, k: number, w: number, h: number, x: number, y: number, z: number) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(hex).multiplyScalar(k), side: DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  card(0xffffff, 5, 16, 6, 0, 14, 0);      // big softbox overhead
  card(0xff5fc8, 3.4, 3, 16, -12, 2, 4);   // pink strip, left
  card(0x38bdf8, 3.4, 3, 16, 12, 1, -4);   // sky strip, right
  card(0xa78bfa, 2.2, 14, 5, 0, 3, -14);   // violet back wall
  card(0xfbbf24, 1.6, 10, 2, 4, -6, 10);   // warm bounce from below
  card(0xffffff, 2.2, 6, 3, 6, 6, 12);     // key card, front right
  return s;
}

/** Fades a mirrored material out with distance below the floor, so the reflection dissolves. */
function fadeBelow(m: Material, floor: { value: number }, strength: number) {
  m.onBeforeCompile = sh => {
    sh.uniforms.uFloor = floor;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vWY;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWY = (modelMatrix * vec4(transformed, 1.0)).y;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vWY;\nuniform float uFloor;')
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>\ngl_FragColor.a *= smoothstep(uFloor - 2.8, uFloor - 0.05, vWY) * ${strength.toFixed(2)};`);
  };
  m.customProgramCacheKey = () => 'fade-below';
}

export interface GLOptions {
  stage: HTMLElement;
  labelsEl: HTMLElement;
  labels: Map<LayerId, HTMLElement>;
  reduced: boolean;
  onPick(id: LayerId): void;
  onHover(id: LayerId | null): void;
  /** Hero text; labels keep clear of it while the overview is showing. */
  avoid?: () => HTMLElement | null;
  /** Called when the device cannot render the scene smoothly. */
  onSlow?(): void;
  /** Called after the shaders are compiled and the first frame is drawn. */
  onReady?(): void;
}

export function mountGL(o: GLOptions): HeroView & { destroy(): void } {
  const { stage, labelsEl, labels, reduced } = o;
  const mobile = () => window.innerWidth <= 760;
  const coarse = window.matchMedia('(pointer: coarse)').matches;

  /* ---------- renderer ---------- */
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile() ? 1.5 : 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  stage.appendChild(renderer.domElement);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const env = studio();
  scene.environment = pmrem.fromScene(env, 0.02).texture;
  scene.environmentIntensity = 1.1;
  pmrem.dispose();
  env.traverse(o => { if (o instanceof Mesh) { o.geometry.dispose(); (o.material as Material).dispose(); } });

  const camera = new PerspectiveCamera(mobile() ? 50 : 38, 1, 0.1, 200);

  /* ---------- lights ---------- */
  scene.add(new AmbientLight(0xffffff, 0.3));
  const key = new DirectionalLight(0xffffff, 2.4); key.position.set(5, 9, 6); scene.add(key);
  const rimA = new PointLight(0xff4fd8, 36, 30); rimA.position.set(-6, 2, -4); scene.add(rimA);
  const rimB = new PointLight(0x38bdf8, 36, 30); rimB.position.set(6, -2, -3); scene.add(rimB);
  const sweep = new PointLight(0xffffff, 22, 14); scene.add(sweep); // orbits the stack: moving highlights

  /* ---------- the stack ---------- */
  const root = new Group();
  scene.add(root);
  const glow = glowTexture();
  const n = LAYERS.length;
  const top = ((n - 1) / 2) * SPACING;

  const spineMat = new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 });
  const spine = new Mesh(new CylinderGeometry(0.035, 0.035, n * SPACING + 0.6, 12), spineMat);
  root.add(spine);

  // Reflection: the slabs and chips mirrored under a glass floor, fading with depth.
  const floorU = { value: 0 };
  const mirror = new Group();
  mirror.scale.y = -1;
  scene.add(mirror);
  const floorGlow = new Mesh(new CircleGeometry(7, 48), new MeshBasicMaterial({ map: glow, color: 0xa78bfa, transparent: true, opacity: 0.38, blending: AdditiveBlending, depthWrite: false }));
  floorGlow.rotation.x = -Math.PI / 2;
  scene.add(floorGlow);

  interface LayerObj {
    id: LayerId; g: Group; m: Group; chips: Mesh[]; baseY: number;
    setState(s: State): void;
  }
  const chipGeo = new RoundedBoxGeometry(0.5, 0.16, 0.5, 2, 0.06);
  const slabGeo = new RoundedBoxGeometry(W, H, D, 4, 0.14);
  const layerObjs: LayerObj[] = LAYERS.map((layer, i) => {
    const color = new Color(layer.color);
    const g = new Group();
    const baseY = top - i * SPACING;
    g.position.y = baseY;
    root.add(g);
    const m = new Group();
    m.position.y = baseY;
    mirror.add(m);

    const mat = new MeshPhysicalMaterial({
      color, roughness: 0.1, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05,
      iridescence: 0.55, iridescenceIOR: 1.35, iridescenceThicknessRange: [200, 600],
      transparent: true, opacity: 0.88, emissive: color, emissiveIntensity: 0.2,
      sheen: 0.5, sheenColor: new Color(0xffffff), envMapIntensity: 1.25,
    });
    g.add(new Mesh(slabGeo, mat));
    // glowing rim: a slightly larger back-face shell
    const rimMat = new MeshBasicMaterial({ color, side: BackSide, transparent: true, opacity: 0.3, blending: AdditiveBlending, depthWrite: false });
    const rim = new Mesh(slabGeo, rimMat);
    rim.scale.set(1.03, 1.35, 1.045);
    g.add(rim);
    const mMat = mat.clone();
    fadeBelow(mMat, floorU, 0.34);
    m.add(new Mesh(slabGeo, mMat));

    const halo = new Sprite(new SpriteMaterial({ map: glow, color, blending: AdditiveBlending, transparent: true, opacity: 0.35, depthWrite: false }));
    halo.scale.set(W * 1.7, D * 1.1, 1);
    halo.position.y = -0.1;
    g.add(halo);

    const chipMat = new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.16, clearcoat: 1, iridescence: 0.3, emissive: color, emissiveIntensity: 0.38, transparent: true });
    const mChip = chipMat.clone();
    fadeBelow(mChip, floorU, 0.3);
    const chips: Mesh[] = [];
    const per = layer.skills.length, cols = per > 8 ? Math.ceil(per / 2) : Math.min(per, 4); // two rows at most
    layer.skills.forEach((_, k) => {
      const row = Math.floor(k / cols), col = k % cols;
      const rowCount = Math.min(cols, per - row * cols);
      const chip = new Mesh(chipGeo, chipMat);
      chip.position.set((col - (rowCount - 1) / 2) * 0.85, H / 2 + 0.08, (row - 0.5) * 0.95 + (per <= cols ? 0.47 : 0));
      g.add(chip);
      chips.push(chip);
      const mc = new Mesh(chipGeo, mChip);
      mc.position.copy(chip.position);
      m.add(mc);
    });

    return {
      id: layer.id, g, m, chips, baseY,
      setState(s) {
        const d = reduced ? 0 : 0.5;
        const ei = { idle: 0.2, hover: 0.5, active: 0.55, dim: 0.05 }[s], op = s === 'dim' ? 0.16 : 0.88;
        gsap.to([mat, mMat], { emissiveIntensity: ei, opacity: op, duration: d });
        gsap.to([chipMat, mChip], { opacity: s === 'dim' ? 0.15 : 1, duration: d });
        gsap.to(rimMat, { opacity: s === 'dim' ? 0.04 : s === 'idle' ? 0.3 : 0.6, duration: d });
        gsap.to(halo.material, { opacity: s === 'dim' ? 0.05 : s === 'idle' ? 0.35 : 0.7, duration: d });
        gsap.to(g.scale, { x: s === 'active' ? 1.05 : 1, z: s === 'active' ? 1.05 : 1, duration: reduced ? 0 : 0.6, ease: 'power2.out' });
      },
    };
  });
  const byId = new Map(layerObjs.map(l => [l.id, l]));

  // motes drifting along the spine
  const M = 60, span = n * SPACING;
  const mPos = new Float32Array(M * 3), mSpd = new Float32Array(M);
  for (let i = 0; i < M; i++) {
    const a = Math.random() * Math.PI * 2, r = 0.15 + Math.random() * 1.6;
    mPos.set([Math.cos(a) * r, (Math.random() - 0.5) * span, Math.sin(a) * r], i * 3);
    mSpd[i] = (Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.5);
  }
  const mGeo = new BufferGeometry(); mGeo.setAttribute('position', new BufferAttribute(mPos, 3));
  const moteMat = new PointsMaterial({ size: 0.09, map: glow, color: 0xffffff, transparent: true, opacity: 0.7, blending: AdditiveBlending, depthWrite: false });
  const motes = new Points(mGeo, moteMat);
  root.add(motes);

  /* ---------- request packet ---------- */
  const packet = new Mesh(new SphereGeometry(0.14, 24, 16), new MeshBasicMaterial({ color: 0xffffff }));
  const pHalo = new Sprite(new SpriteMaterial({ map: glow, color: 0xffffff, blending: AdditiveBlending, depthWrite: false, transparent: true }));
  pHalo.scale.setScalar(1.3);
  packet.add(pHalo);
  packet.visible = false;
  scene.add(packet);
  const TRAIL = 40;
  const tPos = new Float32Array(TRAIL * 3);
  const tGeo = new BufferGeometry(); tGeo.setAttribute('position', new BufferAttribute(tPos, 3));
  const trailMat = new PointsMaterial({ color: 0xffffff, size: 0.12, map: glow, transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0.8 });
  const trail = new Points(tGeo, trailMat);
  trail.visible = false; trail.frustumCulled = false;
  scene.add(trail);

  /* ---------- theme ---------- */
  function applyTheme() {
    const light = document.documentElement.dataset.theme === 'light';
    const c = new Color(light ? 0x6d28d9 : 0xffffff);
    spineMat.color.copy(c);
    moteMat.color.copy(c); moteMat.blending = light ? NormalBlending : AdditiveBlending; moteMat.needsUpdate = true;
    floorGlow.material.color.set(light ? 0x8b5cf6 : 0xa78bfa);
    floorGlow.material.blending = light ? NormalBlending : AdditiveBlending; floorGlow.material.opacity = light ? 0.16 : 0.38; floorGlow.material.needsUpdate = true;
    (packet.material as MeshBasicMaterial).color.copy(c);
    pHalo.material.color.copy(c);
    trailMat.color.copy(c); trailMat.blending = light ? NormalBlending : AdditiveBlending; trailMat.needsUpdate = true;
    renderer.toneMappingExposure = light ? 1.0 : 1.15;
    requestRender();
  }
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- camera + controls ---------- */
  const overviewPos = () => mobile() ? new Vector3(10.6, 6.1, 12) : new Vector3(7.3, 3.9, 7.9);
  camera.position.copy(overviewPos());
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.enablePan = false;
  controls.enableZoom = false;              // the wheel scrolls the page
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = 1.75;
  controls.autoRotate = !reduced;
  controls.autoRotateSpeed = 0.45;
  controls.addEventListener('start', () => { controls.autoRotate = false; });

  // Touch: vertical swipes scroll the page, horizontal swipes rotate the stack.
  if (coarse) {
    controls.enableRotate = false;
    renderer.domElement.style.touchAction = 'pan-y';
    let lastX: number | null = null;
    const sph = new Spherical();
    renderer.domElement.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') lastX = e.clientX; });
    renderer.domElement.addEventListener('pointermove', e => {
      if (lastX === null || e.pointerType !== 'touch') return;
      const dx = e.clientX - lastX; lastX = e.clientX;
      controls.autoRotate = false;
      const off = camera.position.clone().sub(controls.target);
      sph.setFromVector3(off); sph.theta -= dx * 0.008;
      camera.position.copy(controls.target).add(new Vector3().setFromSpherical(sph));
      start();
    });
    const end = () => { lastX = null; };
    renderer.domElement.addEventListener('pointerup', end);
    renderer.domElement.addEventListener('pointercancel', end);
  }

  /* ---------- view offset: model beside the copy / panel / walkthrough card ---------- */
  const offset = { x: 0, y: 0 };
  let mode: Mode = 'overview';
  function offsetFor(m: Mode) {
    const w = stage.clientWidth, h = stage.clientHeight, wide = !mobile();
    if (m === 'panel') return wide ? { x: Math.min(420, w * 0.36) / 2, y: 0 } : { x: 0, y: h * 0.26 };
    if (m === 'flow') return wide ? { x: 0, y: h * 0.06 } : { x: 0, y: h * 0.14 };
    return wide ? { x: -w * 0.16, y: -h * 0.01 } : { x: 0, y: -h * 0.21 };
  }
  function applyOffset() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!offset.x && !offset.y) camera.clearViewOffset();
    else camera.setViewOffset(w, h, offset.x, offset.y, w, h);
  }
  function setMode(m: Mode, instant = false) {
    mode = m;
    gsap.to(offset, { ...offsetFor(m), duration: reduced || instant ? 0 : 1, ease: 'power3.inOut', onUpdate: applyOffset });
  }
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = mobile() ? 50 : 38;
    camera.updateProjectionMatrix();
    setMode(mode, true);
    sizeCache = new WeakMap();
  }
  new ResizeObserver(resize).observe(stage);

  function flyTo(pos: Vector3, target: Vector3, duration = 1.4) {
    gsap.killTweensOf([camera.position, controls.target]);
    const d = reduced ? 0 : duration;
    gsap.to(camera.position, { x: pos.x, y: pos.y, z: pos.z, duration: d, ease: 'power3.inOut' });
    gsap.to(controls.target, { x: target.x, y: target.y, z: target.z, duration: d, ease: 'power3.inOut', onUpdate: () => controls.update() });
    start();
  }
  function focusPose(id: LayerId) {
    const c = byId.get(id)!.g.getWorldPosition(new Vector3());
    const dir = camera.position.clone().sub(c).setY(0).normalize();
    const m = mobile();
    return { pos: c.clone().add(dir.multiplyScalar(m ? 8.4 : 7)).add(new Vector3(0, m ? 5.4 : 4.4, 0)), target: c.clone().add(new Vector3(0, 0.1, 0)) };
  }

  /* ---------- labels (the same buttons as the CSS fallback) ---------- */
  const skillEls: HTMLElement[] = [];
  function showSkillLabels(id: LayerId | null) {
    skillEls.splice(0).forEach(e => e.remove());
    if (!id || mobile()) return; // phones: the sheet lists the skills
    const layer = LAYERS.find(l => l.id === id)!;
    layer.skills.forEach((s, i) => {
      const e = document.createElement('span');
      e.className = 'slbl';
      e.style.setProperty('--c', layer.color);
      e.style.setProperty('--d', `${i * 40}ms`);
      e.textContent = s.name;
      e.setAttribute('aria-hidden', 'true');
      labelsEl.appendChild(e);
      skillEls.push(e);
    });
  }

  const v = new Vector3(), tmp = new Vector3();
  type Box = { el: HTMLElement; x: number; y: number; w: number; h: number; ox: number; oy: number; hidden: boolean };
  // [width, height, layout x, layout y]. Labels keep their CSS layout position and are moved
  // only with transforms, so switching from the CSS stack to WebGL causes no layout shift.
  let sizeCache = new WeakMap<HTMLElement, [number, number, number, number]>();
  document.fonts?.ready.then(() => { sizeCache = new WeakMap(); });
  function project(el: HTMLElement, p: Vector3, Wd: number, Ht: number): Box {
    v.copy(p).project(camera);
    let s = sizeCache.get(el);
    if (!s || !s[0]) { s = [el.offsetWidth, el.offsetHeight, el.offsetLeft, el.offsetTop]; sizeCache.set(el, s); }
    return { el, x: ((v.x + 1) / 2) * Wd, y: ((1 - v.y) / 2) * Ht, w: s[0], h: s[1], ox: s[2], oy: s[3], hidden: v.z > 1 };
  }
  function settle(boxes: Box[], Wd: number, Ht: number, gap: number, minY: number, minX = 0) {
    for (const b of boxes) {
      b.x = Math.max(minX + b.w / 2 + 8, Math.min(Wd - b.w / 2 - 8, b.x));
      b.y = Math.max(minY + b.h / 2, Math.min(Ht - b.h / 2 - 8, b.y));
    }
    for (let pass = 0; pass < 6; pass++) {
      let moved = false;
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i], b = boxes[j];
        if (a.hidden || b.hidden) continue;
        const ox = (a.w + b.w) / 2 + gap - Math.abs(a.x - b.x);
        const oy = (a.h + b.h) / 2 + gap - Math.abs(a.y - b.y);
        if (ox > 0 && oy > 0) { const p = (oy / 2) * (a.y <= b.y ? 1 : -1); a.y -= p; b.y += p; moved = true; }
      }
      if (!moved) break;
    }
  }
  let focused: LayerId | null = null;
  function placeLabels() {
    const Wd = stage.clientWidth, Ht = stage.clientHeight;
    const boxes = layerObjs.map(l => project(labels.get(l.id)!, l.g.localToWorld(tmp.set(-W / 2 - 0.1, 0.05, D / 2 - 0.2)), Wd, Ht));
    // in the overview on wide screens, never let a label sit over the hero text
    let minX = 0;
    const av = mode === 'overview' && !mobile() ? o.avoid?.() : null;
    if (av) {
      const r = av.getBoundingClientRect(), s = stage.getBoundingClientRect();
      minX = r.right - s.left + 8;
    }
    settle(boxes, Wd, Ht, 6, 84, minX);
    let sboxes: Box[] = [];
    if (focused && skillEls.length) {
      const chips = byId.get(focused)!.chips;
      sboxes = skillEls.map((e, i) => project(e, chips[i].localToWorld(tmp.set(0, 0.25, 0)), Wd, Ht));
      sboxes.forEach(b => { b.y -= b.h / 2; });
      settle(sboxes, Wd, Ht, 4, 72);
      sboxes.forEach(b => { b.y += b.h / 2; });
    }
    for (const b of [...boxes, ...sboxes]) {
      b.el.style.opacity = b.hidden ? '0' : '';
      const dy = b.el.classList.contains('slbl') ? b.h : b.h / 2;
      b.el.style.transform = `translate3d(${Math.round(b.x - b.w / 2 - b.ox)}px, ${Math.round(b.y - dy - b.oy)}px, 0)`;
    }
  }

  /* ---------- picking ---------- */
  const ray = new Raycaster(), ndc = new Vector2();
  const pickMap = new Map<string, LayerId>();
  layerObjs.forEach(l => l.g.traverse(ob => pickMap.set(ob.uuid, l.id)));
  const targets = layerObjs.map(l => l.g);
  function pick(e: PointerEvent): LayerId | null {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(targets, true)[0];
    return hit ? pickMap.get(hit.object.uuid) ?? null : null;
  }
  let downAt: [number, number] | null = null;
  renderer.domElement.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!downAt) return;
    const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]);
    downAt = null;
    if (moved > 6) return;
    const id = pick(e);
    if (id) o.onPick(id);
  });
  if (!coarse) {
    let hov: LayerId | null = null;
    renderer.domElement.addEventListener('pointermove', e => {
      if (e.buttons) return;
      const id = pick(e);
      if (id !== hov) { hov = id; renderer.domElement.style.cursor = id ? 'pointer' : ''; o.onHover(id); }
    });
  }

  /* ---------- loop, paused when off screen ---------- */
  let raf = 0, last = performance.now(), visible = true, ready = false;
  const t0 = performance.now();
  // Frame-time guard: on a weak GPU, first drop resolution, then hand back to the CSS stack.
  const samples: number[] = [];
  let guardStage = 0;
  function guard(ms: number) {
    if (guardStage > 1 || document.hidden) return;
    samples.push(ms);
    if (samples.length < 45) return;
    const median = samples.sort((a, b) => a - b)[22];
    samples.length = 0;
    if (median < 40) { guardStage = 2; return; }          // healthy: stop checking
    if (guardStage === 0) { guardStage = 1; renderer.setPixelRatio(1); resize(); return; }
    guardStage = 2; o.onSlow?.();
  }
  function frame(now: number) {
    const ms = now - last;
    const dt = Math.min(ms / 1000, 0.05);
    last = now;
    if (ms > 0 && ms < 1000) guard(ms);
    const t = (now - t0) / 1000;
    controls.update();
    if (!reduced) root.position.y = Math.sin(t * 0.8) * 0.06;
    applyScroll(dt);
    sweep.position.set(Math.cos(t * 0.35) * 5.5, 2.5 + Math.sin(t * 0.5), Math.sin(t * 0.35) * 5.5);
    for (let i = 0; i < M; i++) {
      mPos[i * 3 + 1] += mSpd[i] * dt * (reduced ? 0 : 1);
      if (mPos[i * 3 + 1] > span / 2) mPos[i * 3 + 1] = -span / 2; else if (mPos[i * 3 + 1] < -span / 2) mPos[i * 3 + 1] = span / 2;
    }
    mGeo.attributes.position.needsUpdate = true;
    if (packet.visible) {
      tPos.copyWithin(3, 0, (TRAIL - 1) * 3);
      tPos[0] = packet.position.x; tPos[1] = packet.position.y; tPos[2] = packet.position.z;
      tGeo.attributes.position.needsUpdate = true;
      pHalo.material.opacity = 0.75 + Math.sin(now / 180) * 0.25;
    }
    if (ready) { renderer.render(scene, camera); placeLabels(); }
    raf = requestAnimationFrame(frame);
  }
  /* ---------- scroll scene: layers separate, the view swings round and pulls back ---------- */
  let sTarget = 0, sCur = -1;
  function applyScroll(dt: number) {
    if (mode === 'overview' || sCur < 0) {
      sCur = reduced || sCur < 0 ? sTarget : sCur + (sTarget - sCur) * Math.min(1, dt * 7);
    }
    const f = 1 + sCur * 1.15;
    for (const l of layerObjs) { l.g.position.y = l.baseY * f; l.m.position.y = l.baseY * f; }
    spine.scale.y = f; motes.scale.y = f;
    root.rotation.y = sCur * 0.95;
    const floorY = -top * f - H / 2 - 0.6;
    floorU.value = floorY;
    floorGlow.position.y = floorY;
    mirror.position.y = 2 * floorY - root.position.y;
    mirror.rotation.y = root.rotation.y;
    const zoom = 1 / (1 + sCur * 0.95);
    if (Math.abs(camera.zoom - zoom) > 1e-4) { camera.zoom = zoom; camera.updateProjectionMatrix(); }
  }

  function start() { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  function requestRender() { if (!raf && ready) { renderer.render(scene, camera); placeLabels(); } }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }).observe(stage);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

  resize();
  controls.update();
  applyScroll(0);
  applyTheme();
  // Compile every shader before the first frame, in parallel where the browser supports it,
  // so the page never stalls on it. The CSS stack stays on screen until then.
  let destroyed = false;
  renderer.compileAsync(scene, camera).catch(() => {}).then(() => {
    if (destroyed) return;
    ready = true;
    renderer.render(scene, camera); placeLabels();
    o.onReady?.();
    start();
  });

  /* ---------- view API used by ui.ts ---------- */
  let flowLayer: LayerId | null = null, hovered: LayerId | null = null;
  function paint() {
    const active = flowLayer ?? focused;
    for (const l of layerObjs) {
      let s: State = 'idle';
      if (active) s = l.id === active ? 'active' : 'dim';
      else if (hovered === l.id) s = 'hover';
      l.setState(s);
    }
    requestRender();
  }

  return {
    focus(id) {
      focused = id;
      controls.autoRotate = false;
      if (id) { const p = focusPose(id); flyTo(p.pos, p.target); setMode('panel'); }
      else { flyTo(overviewPos(), new Vector3()); setMode('overview'); }
      showSkillLabels(id);
      paint();
    },
    flow(id) {
      if (id === null) {
        flowLayer = null;
        gsap.killTweensOf(packet.position);
        packet.visible = trail.visible = false;
        flyTo(overviewPos(), new Vector3()); setMode('overview');
        paint();
        return;
      }
      const firstStep = flowLayer === null;
      flowLayer = id;
      controls.autoRotate = false;
      if (firstStep) { flyTo(overviewPos(), new Vector3(), 1.2); setMode('flow'); }
      const to = byId.get(id)!.g.localToWorld(new Vector3(0, H / 2 + 0.05, 0));
      gsap.killTweensOf(packet.position);
      if (reduced || !packet.visible) {
        packet.position.copy(to);
        packet.visible = trail.visible = true;
        for (let k = 0; k < TRAIL; k++) tPos.set([to.x, to.y, to.z], k * 3);
      } else {
        const from = packet.position.clone();
        const mid = from.clone().lerp(to, 0.5);
        mid.add(camera.position.clone().sub(mid).setY(0).normalize().multiplyScalar(0.6));
        const p = { t: 0 };
        gsap.to(p, {
          t: 1, duration: 1.1, ease: 'power2.inOut',
          onUpdate: () => {
            const t = p.t, a = 1 - t;
            packet.position.set(a * a * from.x + 2 * a * t * mid.x + t * t * to.x, a * a * from.y + 2 * a * t * mid.y + t * t * to.y, a * a * from.z + 2 * a * t * mid.z + t * t * to.z);
          },
        });
      }
      paint();
      start();
    },
    hover(id) { hovered = id; paint(); },
    scroll(e) { sTarget = e; start(); },
    destroy() {
      destroyed = true;
      stop();
      visible = false;
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      showSkillLabels(null);
      labels.forEach(el => { el.style.transform = ''; el.style.opacity = ''; });
    },
  };
}
