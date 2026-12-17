// Intérieurs des 3 univers : chargement des GLB, points de vue, objets cliquables.
import * as THREE from 'three';
import { loadGLB } from './engine.js';
import { collectAnims } from './anims.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/**
 * Chaque univers : fichiers GLB, points de vue (caméra + cible), et objets interactifs.
 * `interactifs` associe un nom d'objet Blender (préfixe) ou un rôle (userData.role) à une action :
 *  { type: 'projet', id } | { type: 'info', id } | { type: 'vue', id } | { type: 'cv' } ...
 */
export const UNIVERS = {
  dev: {
    files: ['dev_hall.web.glb', 'dev_openspace.web.glb', 'dev_formation.web.glb', 'dev_pause.web.glb', 'dev_etage_vue.web.glb'],
    sky: 0xa9d6f2,
    vues: [
      { id: 'hall', pos: V(0.6, 1.75, 39.5), target: V(9, 1.4, 31) },
      { id: 'openspace', pos: V(7, 1.75, -0.6), target: V(7, 1.2, -9) },
      { id: 'formation', pos: V(19.1, 1.75, -0.6), target: V(19.1, 1.3, -7.5) },
      { id: 'pause', pos: V(27.2, 1.75, -0.4), target: V(27.2, 1.1, -4.6), cachee: true },
      { id: 'plan', pos: V(13, 17, 15), target: V(14, 0, -6), plan: true },
    ],
    interactifs: [
      { match: 'PC_Demo', action: { type: 'projet', id: 'dev-1' } },
      { match: 'Ecran_Long_Projets', action: { type: 'liste', univers: 'dev' } },
      { match: 'Tableau_Blanc_Description', action: { type: 'info', id: 'dev-description' } },
      { match: 'PostIt_', action: { type: 'info', id: 'dev-competences' } },
      { match: 'Panneau_PostIts', action: { type: 'info', id: 'dev-competences' } },
      { match: 'Projecteur_Competences', action: { type: 'liste', univers: 'dev' } },
      { match: 'Ecran_Projection', action: { type: 'liste', univers: 'dev' } },
      { match: 'Tableau_Etudes', action: { type: 'info', id: 'etudes' } },
      { match: 'Cadre_Diplome_', action: { type: 'info', id: 'etudes' } },
      { match: 'Feuille_CV', action: { type: 'cv' } },
      { match: 'Aimant_CV', action: { type: 'cv' } },
      { match: 'Porte_Secrete_Pause', action: { type: 'vue', id: 'pause' } },
      { match: 'Corbeille_Papier', action: { type: 'info', id: 'jeu-papier' } },
      { match: 'Ascenseur', action: { type: 'vue', id: 'openspace' } },
      { match: 'Panneau_Etages', action: { type: 'vue', id: 'openspace' } },
      { match: 'Frise_Parcours', action: { type: 'info', id: 'parcours' } },
      { match: 'Etape_Parcours_', action: { type: 'info', id: 'parcours' } },
      { match: 'Enseigne_Nom', action: { type: 'info', id: 'about' } },
    ],
  },
  creatif: {
    files: ['creatif_shop_ext.web.glb', 'creatif_shop_rdc.web.glb', 'creatif_shop_soussol.web.glb'],
    sky: 0xa9d6f2,
    vues: [
      { id: 'facade', pos: V(8, 2.2, 15), target: V(8, 4, 0) },
      { id: 'boutique', pos: V(8, 1.75, -0.7), target: V(8, 1.3, -9) },
      { id: 'dj', pos: V(12.8, 1.9, -7.2), target: V(12.8, 1, -12.5) },
      { id: 'mezzanine', pos: V(10.2, 5, -8.2), target: V(15, 4.2, -12) },
      { id: 'atelier', pos: V(3.6, -1.9, -6.9), target: V(5.2, -2.8, -13) },
      { id: 'plan', pos: V(8, 18, 13), target: V(8, 0, -7), plan: true },
    ],
    interactifs: [
      { role: 'entree_boutique', action: { type: 'vue', id: 'boutique' } },
      { role: 'profil_creatif', action: { type: 'info', id: 'profil-creatif' } },
      { role: 'collection', action: { type: 'projet', id: 'creatif-1' } },
      { role: 'piece_phare', action: { type: 'projet', id: 'creatif-2' } },
      { role: 'dj_playlist', action: { type: 'info', id: 'playlist' } },
      { role: 'caisse_paiement', action: { type: 'contact' } },
      { role: 'article_panier', action: { type: 'projet', id: 'creatif-3' } },
      { role: 'coming_soon', action: { type: 'info', id: 'coming-soon' } },
      { role: 'etape_atelier', action: { type: 'info', id: 'atelier' } },
      { role: 'machine_coudre', action: { type: 'info', id: 'atelier' } },
      { role: 'plans_patrons', action: { type: 'info', id: 'atelier' } },
    ],
  },
  ia: {
    files: ['datacenter_controle.web.glb'],
    sky: 0xe4f1fb,
    vues: [
      { id: 'projets', pos: V(7, 1.9, -1.2), target: V(7, 2.2, -10.6) },
      { id: 'pupitre', pos: V(7, 1.6, -4.4), target: V(7, 1.0, -6.5) },
      { id: 'parcours', pos: V(-8.4, 1.75, -0.9), target: V(-4.5, 1.6, -7.5) },
      { id: 'plan', pos: V(-9, 15, 9), target: V(3, 0, -9), plan: true },
    ],
    interactifs: [
      { role: 'ecran_projet', action: { type: 'ecran_projet' } },
      { role: 'ouvrir_projet', action: { type: 'ouvrir_cible' } },
      { role: 'projet_suivant', action: { type: 'defiler', sens: 1 } },
      { role: 'projet_precedent', action: { type: 'defiler', sens: -1 } },
      { role: 'filtre_toggle', action: { type: 'filtre' } },
      { role: 'filtre_competence', action: { type: 'filtre' } },
      { role: 'parcours_data', action: { type: 'info', id: 'parcours-data' } },
      { role: 'competences_data', action: { type: 'info', id: 'competences-data' } },
      { role: 'competences_ia', action: { type: 'info', id: 'competences-ia' } },
      { role: 'ecran_statut', action: { type: 'info', id: 'statut' } },
    ],
  },
};

// Catégories fictives des 6 écrans projets du data center (contenu rempli à la fin)
const CATEGORIES_ECRANS = { 1: ['ia'], 2: ['data'], 3: ['ia', 'web'], 4: ['data', 'cloud'], 5: ['erp', 'web'], 6: ['ia', 'data'] };

export class Interior {
  constructor(engine, key) {
    this.engine = engine;
    this.key = key;
    this.cfg = UNIVERS[key];
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(this.cfg.sky);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xe8d2bc, 1.2), new THREE.AmbientLight(0xffffff, 0.6));
    const d = new THREE.DirectionalLight(0xfff0dd, 2.0);
    d.position.set(-30, 60, 40);
    this.scene.add(d);
    this.clickables = [];
    this.fades = [];
    this.vue = null;
    this.hovered = null;
  }

  async load(onProgress) {
    let done = 0;
    const gltfs = await Promise.all(this.cfg.files.map((f) => loadGLB(f).then((g) => { onProgress?.(++done / this.cfg.files.length); return g; })));
    for (const g of gltfs) this.scene.add(g.scene);
    this.animate = collectAnims(this.scene);
    this.scene.traverse((o) => {
      if (o.userData?.fade === 'vue_plan') this.fades.push(o);
      const rule = this.cfg.interactifs.find((r) => (r.role && o.userData?.role === r.role) || (r.match && o.name.startsWith(r.match)));
      if (rule && !o.parent?.userData?.action) {
        o.userData.action = rule.action;
        this.clickables.push(o);
      }
    });
    if (this.key === 'ia') this.setupGalerie();
    if (this.key === 'creatif') {
      this.ext = gltfs[0].scene;
      // Trottoir devant la boutique (le GLB extérieur n'a pas de sol)
      const sol = new THREE.Mesh(new THREE.PlaneGeometry(90, 40), new THREE.MeshToonMaterial({ color: 0xc9a27e }));
      sol.rotation.x = -Math.PI / 2;
      sol.position.set(8, -0.02, 21);
      this.ext.add(sol);
    }
  }

  // ---- Data center : galerie de tir des écrans projets ----
  setupGalerie() {
    this.ecrans = [];
    this.scene.traverse((o) => { if (o.userData?.role === 'ecran_projet') this.ecrans.push(o); });
    this.ecrans.sort((a, b) => a.userData.projet - b.userData.projet);
    this.galerie = { offset: 0, vitesse: 0.35, pause: 0, filtres: new Set() };
    this.ecranBase = this.ecrans.map((e) => e.position.x);
    this.interrupteurs = [];
    this.scene.traverse((o) => { if (o.userData?.role === 'filtre_toggle') this.interrupteurs.push(o); });
  }

  /** Écran actuellement dans le viseur (x = 7). */
  ecranCible() {
    let best = null, bd = Infinity;
    for (const e of this.ecrans) {
      if (!e.visible || e.userData.masque) continue;
      const d = Math.abs(e.position.x - 7);
      if (d < bd) { bd = d; best = e; }
    }
    return bd < 1.6 ? best : null;
  }

  defiler(sens) {
    this.galerie.offset -= sens * 3.2;
    this.galerie.pause = 2.5;
  }

  toggleFiltre(cat) {
    const f = this.galerie.filtres;
    f.has(cat) ? f.delete(cat) : f.add(cat);
    for (const e of this.ecrans) {
      const cats = CATEGORIES_ECRANS[e.userData.projet] || [];
      e.userData.masque = f.size > 0 && !cats.some((c) => f.has(c));
      e.traverse((m) => { if (m.isMesh) { m.material.transparent = true; m.material.opacity = e.userData.masque ? 0.15 : 1; } });
    }
    for (const s of this.interrupteurs) {
      if (s.userData.categorie === cat) s.rotation.x = f.has(cat) ? -0.5 : 0;
    }
    return [...f];
  }

  updateGalerie(dt) {
    const g = this.galerie;
    if (g.pause > 0) g.pause -= dt; else g.offset += g.vitesse * dt;
    const span = 3.2 * this.ecrans.length; // la boucle fait 19,2 m
    this.ecrans.forEach((e, i) => {
      let x = this.ecranBase[i] + g.offset;
      x = ((x + 4.2) % span + span) % span - 4.2; // boucle de -4.2 à 15
      e.position.x += (x - e.position.x) * (Math.abs(x - e.position.x) > 5 ? 1 : Math.min(1, dt * 6));
    });
  }

  // ---- Points de vue ----
  vueById(id) { return this.cfg.vues.find((v) => v.id === id); }

  goTo(id, instant = false) {
    const v = this.vueById(id);
    if (!v) return;
    this.vue = v;
    for (const o of this.fades) o.visible = !v.plan;
    if (this.ext) this.ext.visible = !v.plan;
    const c = this.engine.controls;
    c.enabled = true;
    c.enablePan = !!v.plan;
    c.minDistance = v.plan ? 6 : 0.5;
    c.maxDistance = v.plan ? 45 : v.pos.distanceTo(v.target) * 1.4;
    c.maxPolarAngle = v.plan ? Math.PI * 0.45 : Math.PI * 0.62;
    c.minPolarAngle = v.plan ? 0.15 : Math.PI * 0.25;
    // On limite la rotation horizontale autour de l'axe de vue de départ
    const dir = v.pos.clone().sub(v.target);
    const az = Math.atan2(dir.x, dir.z);
    c.minAzimuthAngle = az - (v.plan ? 1.2 : 0.9);
    c.maxAzimuthAngle = az + (v.plan ? 1.2 : 0.9);
    if (instant) this.engine.jumpTo(v.pos, v.target);
    else return this.engine.flyTo(v.pos, v.target, 1.3);
  }

  onEnter() {
    this.engine.camera.fov = innerWidth < 760 ? 70 : 60;
    this.engine.camera.updateProjectionMatrix();
  }

  onLeave() {
    this.engine.controls.enabled = false;
    this.engine.camera.fov = 50;
    this.engine.camera.updateProjectionMatrix();
    this.setHover(null);
  }

  pick(raycaster) {
    const hit = raycaster.intersectObjects(this.clickables, true)[0];
    if (!hit) return null;
    let o = hit.object;
    while (o && !o.userData.action) o = o.parent;
    return o;
  }

  setHover(o) {
    if (this.hovered === o) return;
    const paint = (obj, on) => obj?.traverse((m) => {
      if (!m.isMesh) return;
      if (on && !m.userData.ownMat) { m.material = m.material.clone(); m.userData.ownMat = true; }
      m.material.emissive?.copy(m.material.userData.baseEmissive || new THREE.Color(0));
      if (on) m.material.emissive.add(new THREE.Color(0x3a2a10));
    });
    paint(this.hovered, false);
    this.hovered = o;
    paint(o, true);
  }

  update(dt, t) {
    this.animate?.(dt, t);
    if (this.galerie) this.updateGalerie(dt);
  }
}
