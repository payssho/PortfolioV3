// Ville d'accueil (Toulouse low poly) : 3 bâtiments = 3 univers, ambiance qui change au survol.
import * as THREE from 'three';
import { loadGLB } from './engine.js';
import { collectAnims } from './anims.js';

// Ambiances : ciel, brouillard, lumières. Neutre = journée ; IA = matin clair et froid ;
// Dev = nuit (code) ; Créatif = fin d'après-midi chaude.
const AMBIANCES = {
  neutre:  { sky: 0xa9d6f2, fog: 0xcfe6f5, hemi: [0xffffff, 0xe8d2bc, 1.2], amb: 0.6, sun: [0xfff0dd, 2.2], glow: 0 },
  ia:      { sky: 0xd7ecfb, fog: 0xe9f4fc, hemi: [0xf2f8ff, 0xc9d9e6, 1.35], amb: 0.7, sun: [0xf4f9ff, 2.4], glow: 1 },
  dev:     { sky: 0x1b2a44, fog: 0x22314d, hemi: [0x8ea6d8, 0x2b2f3d, 0.55], amb: 0.25, sun: [0x9fb6ff, 0.6], glow: 1 },
  creatif: { sky: 0xf6b98a, fog: 0xf7cfa8, hemi: [0xffe0c2, 0xc98a6a, 1.1], amb: 0.5, sun: [0xffb070, 2.3], glow: 1 },
};

// Bâtiments (positions relevées dans accueil_batiments.web.glb, repère Three.js)
export const BUILDINGS = {
  ia:      { prefix: 'DataCenter_',     center: new THREE.Vector3(-33, 12, -26), door: new THREE.Vector3(-33, 3, -13.5), glow: 0x48b6ff },
  dev:     { prefix: 'ImmeubleDev_',    center: new THREE.Vector3(0, 14, -26),   door: new THREE.Vector3(1.5, 3, -17.5), glow: 0xffc94d },
  creatif: { prefix: 'Boutique_Creatif', center: new THREE.Vector3(32.8, 6, -21), door: new THREE.Vector3(32.8, 3, -14), glow: 0xff8a3d },
};

// Caméra pile dans l'axe des façades (même x pour la position et la cible) : les bâtiments sont vus de face.
const AXE_X = 3;
const HOME_DESKTOP = { pos: new THREE.Vector3(AXE_X, 46, 72), target: new THREE.Vector3(AXE_X, 2, -34) };
const HOME_MOBILE = { pos: new THREE.Vector3(AXE_X, 64, 78), target: new THREE.Vector3(AXE_X, 0, -30) };

export class City {
  constructor(engine) {
    this.engine = engine;
    this.scene = new THREE.Scene();
    this.current = { ...AMBIANCES.neutre };
    this.focus = null; // univers survolé
    this.buildingMeshes = { ia: [], dev: [], creatif: [] };
    this.hemi = new THREE.HemisphereLight();
    this.amb = new THREE.AmbientLight();
    this.sun = new THREE.DirectionalLight();
    this.sun.position.set(-60, 120, 60);
    this.scene.add(this.hemi, this.amb, this.sun);
    this.scene.background = new THREE.Color();
    this.scene.fog = new THREE.Fog(0xcfe6f5, 250, 900);
    this.colors = { sky: new THREE.Color(), fog: new THREE.Color(), hemiS: new THREE.Color(), hemiG: new THREE.Color(), sun: new THREE.Color() };
    this.glowAmount = 0;
    this.applyAmbiance(AMBIANCES.neutre, 1);
  }

  async load(onProgress) {
    const files = ['accueil_batiments.web.glb', 'accueil_decor.web.glb', 'accueil_anime.web.glb', 'accueil_passants.web.glb'];
    let done = 0;
    const gltfs = await Promise.all(files.map((f) => loadGLB(f).then((g) => { onProgress?.(++done / files.length); return g; })));
    for (const g of gltfs) this.scene.add(g.scene);
    this.animate = collectAnims(this.scene);

    // Regroupe les meshes de chaque bâtiment (pour le survol, le clic et la lueur)
    gltfs[0].scene.traverse((o) => {
      if (!o.isMesh) return;
      let n = o;
      while (n && n.parent && n.parent !== gltfs[0].scene) n = n.parent;
      for (const [key, b] of Object.entries(BUILDINGS)) {
        if (n.name.startsWith(b.prefix)) {
          o.material = o.material.clone();
          o.material.userData.baseEmissive = o.material.emissive.clone();
          o.userData.univers = key;
          this.buildingMeshes[key].push(o);
        }
      }
    });
  }

  homeView() {
    return innerWidth < 760 ? HOME_MOBILE : HOME_DESKTOP;
  }

  onEnter() {
    this.engine.controls.enabled = false;
  }

  /** Décale l'image pour que les bâtiments ne soient pas cachés par le panneau d'accueil. */
  onResize(w, h) {
    const cam = this.engine.camera;
    if (w >= 760) cam.setViewOffset(w, h, 0, h * 0.13, w, h); // bandeau en bas, panda à droite
    else cam.setViewOffset(w, h, 0, h * 0.14, w, h);
    cam.fov = w < 760 ? 62 : 50;
    cam.near = 0.5; cam.far = 2500; // ville vue de loin : plan proche reculé, moins de scintillement
    cam.updateProjectionMatrix();
  }

  onLeave() {
    this.engine.camera.clearViewOffset();
  }

  /** Survol d'un univers : ambiance + léger travelling vers le bâtiment. */
  setFocus(key) {
    this.focus = key;
    const home = this.homeView();
    if (!key) return this.engine.flyTo(home.pos, home.target, 1.2);
    const b = BUILDINGS[key];
    // Travelling latéral + léger rapprochement, sans tourner : les façades restent bien de face
    const dx = (b.center.x - AXE_X) * 0.18;
    const avance = home.target.clone().sub(home.pos).multiplyScalar(0.06);
    const pos = home.pos.clone().add(avance).setX(home.pos.x + dx);
    const target = home.target.clone().add(avance).setX(home.target.x + dx);
    return this.engine.flyTo(pos, target, 1.2);
  }

  /** Vol jusqu'à la porte du bâtiment (avant le fondu vers l'intérieur). */
  flyToDoor(key) {
    const b = BUILDINGS[key];
    return this.engine.flyTo(b.door.clone().add(new THREE.Vector3(0, 4, 16)), b.door, 1.4);
  }

  applyAmbiance(a, k) {
    const c = this.colors;
    this.scene.background.lerp(c.sky.set(a.sky), k);
    this.scene.fog.color.lerp(c.fog.set(a.fog), k);
    this.hemi.color.lerp(c.hemiS.set(a.hemi[0]), k);
    this.hemi.groundColor.lerp(c.hemiG.set(a.hemi[1]), k);
    this.hemi.intensity += (a.hemi[2] - this.hemi.intensity) * k;
    this.amb.intensity += (a.amb - this.amb.intensity) * k;
    this.sun.color.lerp(c.sun.set(a.sun[0]), k);
    this.sun.intensity += (a.sun[1] - this.sun.intensity) * k;
  }

  update(dt, t) {
    const target = AMBIANCES[this.focus || 'neutre'];
    const k = 1 - Math.exp(-dt * 3);
    this.applyAmbiance(target, k);
    this.animate?.(dt, t);
    // Lueur pulsée sur le bâtiment survolé
    for (const [key, meshes] of Object.entries(this.buildingMeshes)) {
      const on = key === this.focus;
      const col = new THREE.Color(BUILDINGS[key].glow);
      const amt = on ? 0.1 + 0.05 * Math.sin(t * 3) : 0;
      for (const m of meshes) {
        const mat = m.material;
        mat.userData.glow = (mat.userData.glow ?? 0) + (amt - (mat.userData.glow ?? 0)) * k;
        mat.emissive.copy(mat.userData.baseEmissive).lerp(col, mat.userData.glow);
      }
    }
  }

  /** Renvoie l'univers du bâtiment sous le pointeur (ou null). */
  pick(raycaster) {
    const all = Object.values(this.buildingMeshes).flat();
    const hit = raycaster.intersectObjects(all, false)[0];
    return hit?.object.userData.univers ?? null;
  }
}
