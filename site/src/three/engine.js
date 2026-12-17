// Moteur 3D : un seul renderer, plusieurs "mondes" (ville, dev, créatif, IA) qu'on affiche tour à tour.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const BASE = import.meta.env.BASE_URL + 'models/';

// Dégradé toon à 3 paliers, partagé par tous les matériaux (look cartoon des rendus Blender)
const gradient = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]), 3, 1);
gradient.minFilter = gradient.magFilter = THREE.NearestFilter;
gradient.needsUpdate = true;

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
const cache = new Map();

/** Charge un GLB (une seule fois) et convertit ses matériaux en MeshToonMaterial. */
export function loadGLB(file, onProgress) {
  if (!cache.has(file)) {
    cache.set(file, new Promise((resolve, reject) => {
      const v = __EMPREINTES_MODELES__[file];
      loader.load(BASE + file + (v ? '?v=' + v : ''), (gltf) => { toonify(gltf.scene); resolve(gltf); }, onProgress, reject);
    }));
  }
  return cache.get(file);
}

export function toonify(root) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    o.material = new THREE.MeshToonMaterial({
      color: m.color, map: m.map || null,
      emissive: m.emissive, emissiveMap: m.emissiveMap || null, emissiveIntensity: m.emissiveIntensity || 1,
      side: m.side, transparent: m.transparent, opacity: m.opacity, depthWrite: !m.transparent,
      gradientMap: gradient,
    });
    o.material.name = m.name;
    o.material.userData.baseEmissive = o.material.emissive.clone();
    o.material.userData.baseColor = o.material.color.clone();
  });
}

export class Engine {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.autoClear = false;
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 2500);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.enabled = false;
    this.timer = new THREE.Timer();
    this.world = null;           // monde affiché
    this.overlays = [];          // rendus par-dessus (panda)
    this.updaters = new Set();   // fonctions appelées à chaque image
    this.flight = null;          // vol de caméra en cours
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.resize();
    addEventListener('resize', () => this.resize());
    this.renderer.setAnimationLoop(() => this.frame());
  }

  resize() {
    const w = innerWidth, h = innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.world?.onResize?.(w, h);
  }

  setWorld(world) {
    this.world?.onLeave?.();
    this.world = world;
    world.onEnter?.();
    this.resize();
  }

  /** Vol de caméra vers une position + un point visé (interpolation douce). */
  flyTo(pos, target, duration = 1.6) {
    const from = { pos: this.camera.position.clone(), target: this.controls.target.clone() };
    if (this.reducedMotion) duration = 0.001;
    // un vol interrompu par un autre se termine quand même (sinon celui qui l'attendait resterait bloqué)
    this.flight?.resolve();
    return new Promise((resolve) => {
      this.flight = { from, to: { pos: pos.clone(), target: target.clone() }, t: 0, duration, resolve };
    });
  }

  jumpTo(pos, target) {
    this.flight?.resolve();
    this.flight = null;
    this.camera.position.copy(pos);
    this.controls.target.copy(target);
    this.camera.lookAt(target);
  }

  frame() {
    this.timer.update();
    const dt = Math.min(this.timer.getDelta(), 0.1);
    const t = this.timer.getElapsed();
    if (this.flight) {
      const f = this.flight;
      f.t = Math.min(1, f.t + dt / f.duration);
      const k = f.t < 0.5 ? 4 * f.t ** 3 : 1 - (-2 * f.t + 2) ** 3 / 2; // easeInOutCubic
      this.camera.position.lerpVectors(f.from.pos, f.to.pos, k);
      this.controls.target.lerpVectors(f.from.target, f.to.target, k);
      this.camera.lookAt(this.controls.target);
      if (f.t >= 1) { this.flight = null; f.resolve(); }
    } else if (this.controls.enabled) {
      this.controls.update();
    }
    for (const u of this.updaters) u(dt, t);
    this.world?.update?.(dt, t);

    const r = this.renderer;
    r.setScissorTest(false);
    r.setViewport(0, 0, r.domElement.width / r.getPixelRatio(), r.domElement.height / r.getPixelRatio());
    r.clear();
    if (this.world) r.render(this.world.scene, this.camera);
    for (const o of this.overlays) o.render(r, dt, t);
  }
}
