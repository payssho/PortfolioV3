// Le panda roux mascotte, rendu en 3D dans un petit cadre calé sur un élément HTML (#panda-slot).
// Il reste visible partout (ville et intérieurs) et joue ses 5 animations : Idle, Salut, Parle, Pointe, Marche.
import * as THREE from 'three';
import { loadGLB } from './engine.js';

export class Panda {
  constructor(slot) {
    this.slot = slot;
    this.scene = new THREE.Scene();
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xe8d2bc, 1.3), new THREE.AmbientLight(0xffffff, 0.5));
    const d = new THREE.DirectionalLight(0xfff0dd, 2.2);
    d.position.set(2, 4, 5);
    this.scene.add(d);
    this.camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
    this.camera.position.set(0, 0.85, 3.6);
    this.camera.lookAt(0, 0.62, 0);
    this.actions = {};
    this.current = null;
    this.ready = false;
    this.facing = 0;
  }

  async load() {
    const gltf = await loadGLB('mascotte_panda.web.glb');
    this.model = gltf.scene;
    this.scene.add(this.model);
    this.mixer = new THREE.AnimationMixer(this.model);
    for (const clip of gltf.animations) this.actions[clip.name] = this.mixer.clipAction(clip);
    this.mixer.addEventListener('finished', () => this.play('Idle'));
    this.ready = true;
    this.play('Salut', { once: true });
  }

  /** Joue une animation ; `once` = une fois puis retour à Idle. */
  play(name, { once = false } = {}) {
    const a = this.actions[name];
    if (!a || (this.current === a && !once)) return;
    a.reset();
    a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
    a.clampWhenFinished = once;
    if (this.current) a.crossFadeFrom(this.current, 0.25, false);
    a.play();
    this.current = a;
  }

  /** Oriente légèrement le panda (vers un bâtiment, vers le chat...). */
  lookTowards(angle) { this.facing = angle; }

  render(renderer, dt) {
    if (!this.ready) return;
    const r = this.slot.getBoundingClientRect();
    if (r.width < 2 || getComputedStyle(this.slot).visibility === 'hidden') return;
    this.mixer.update(dt);
    this.model.rotation.y += (this.facing - this.model.rotation.y) * Math.min(1, dt * 5);
    this.camera.aspect = r.width / r.height;
    this.camera.updateProjectionMatrix();
    const H = renderer.domElement.clientHeight;
    const y = H - r.bottom;
    renderer.setViewport(r.left, y, r.width, r.height);
    renderer.setScissor(r.left, y, r.width, r.height);
    renderer.setScissorTest(true);
    renderer.clearDepth();
    renderer.render(this.scene, this.camera);
    renderer.setScissorTest(false);
  }
}
