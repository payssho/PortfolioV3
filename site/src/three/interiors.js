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
      { id: 'openspace', pos: V(4.4, 1.9, -0.6), target: V(8.5, 1.0, -7.5) },
      { id: 'formation', pos: V(16.4, 1.75, -0.4), target: V(20, 1.3, -8) },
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
    files: ['creatif_shop_rdc.web.glb', 'creatif_shop_soussol.web.glb'],
    // le plafond blanc du rez-de-chaussée masquait la mezzanine : on l'enlève
    cacher: ['Plafond_RDC', 'Spots_Plafond'],
    sky: 0xa9d6f2,
    // Depuis la rue, les vitrines sont transparentes : le rez-de-chaussée est posé dans la boutique de la ville
    // (même repère que Boutique_Creatif dans accueil_batiments : position, échelle 1,2).
    dansLaVille: { pos: V(23.18, 0, -15.36), echelle: 1.2 },
    fondInterieur: 0x3b2d25, // plafond retiré : on voit ce fond au-dessus des murs, pas le ciel
    vues: [
      // La façade se regarde depuis la vraie rue de la ville (monde City), pas dans un décor vide
      { id: 'facade', ville: true, pos: V(32.8, 4.5, 6), target: V(32.8, 5.5, -16) },
      { id: 'boutique', pos: V(6.8, 2.3, -0.5), target: V(4.8, 0.7, -10), fov: 74 }, // grand-angle (façon « 0,5× »),
      { id: 'dj', pos: V(12.8, 1.9, -7.2), target: V(12.8, 1, -12.5) },
      { id: 'mezzanine', pos: V(5.6, 5.5, -8.4), target: V(12.5, 3.7, -12.4) },
      { id: 'atelier', pos: V(3.6, -1.9, -6.9), target: V(5.2, -2.8, -13) },
      { id: 'plan', pos: V(8, 18, 13), target: V(8, 0, -7), plan: true },
    ],
    // Panneaux flottants qui montrent où mènent les escaliers (cliquables)
    panneaux: [
      { vers: 'atelier', pos: V(1.2, 2.9, -10.2), vues: ['boutique', 'dj'] },
      { vers: 'mezzanine', pos: V(5.0, 2.7, -12.6), vues: ['boutique', 'dj'] },
      { vers: 'boutique', pos: V(2.3, -1.4, -11.8), vues: ['atelier'] },
      { vers: 'boutique', pos: V(7.8, 5.0, -12.6), vues: ['mezzanine'] },
    ],
    interactifs: [
      { match: 'Escalier_Mezzanine', action: { type: 'escalier', vers: 'mezzanine', retour: 'boutique' } },
      { match: 'Escalier_SousSol', action: { type: 'escalier', vers: 'atelier', retour: 'boutique' } },
      { role: 'collection', action: { type: 'projet', id: 'creatif-1' } },
      { role: 'dj_playlist', action: { type: 'playlist' } },
      { role: 'article_panier', action: { type: 'projet', id: 'creatif-3' } },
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
      { id: 'parcours', pos: V(-2.0, 1.9, -2.2), target: V(-6.0, 1.7, -8.9) },
      { id: 'plan', pos: V(-9, 15, 9), target: V(3, 0, -9), plan: true },
    ],
    interactifs: [
      { role: 'ecran_projet', action: { type: 'ecran_projet' } },
      { role: 'ouvrir_projet', action: { type: 'ouvrir_cible' } },
      { role: 'projet_suivant', action: { type: 'defiler', sens: 1 } },
      { role: 'projet_precedent', action: { type: 'defiler', sens: -1 } },
      { role: 'filtre_competence', action: { type: 'filtre' } },
      { role: 'parcours_data', action: { type: 'info', id: 'parcours-data' } },
      { role: 'competences_data', action: { type: 'info', id: 'competences-data' } },
      { role: 'competences_ia', action: { type: 'info', id: 'competences-ia' } },
      { role: 'ecran_statut', action: { type: 'info', id: 'statut' } },
    ],
  },
};

// Catégories fictives des 6 écrans projets du data center (contenu rempli à la fin)
export const CATEGORIES = ['ia', 'data', 'web', 'erp', 'cloud'];
const CATEGORIES_ECRANS = { 1: ['ia'], 2: ['data'], 3: ['ia', 'web'], 4: ['data', 'cloud'], 5: ['erp', 'web'], 6: ['ia', 'data'] };
const CIBLE_X = 7;      // x du viseur, au milieu de la vitre
const PAS_ECRAN = 3.2;  // écart entre deux écrans sur le rail
const HOVER = new THREE.Color(0x3a2a10);
// Lueur douce qui « respire » sur les objets cliquables, pour montrer qu'on peut cliquer dessus.
const LUEUR = new THREE.Color(0x261b0b);
const tmpC = new THREE.Color();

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
    this.onChange = null; // prévenu quand l'état de la galerie change (HUD)
  }

  async load(onProgress) {
    let done = 0;
    const gltfs = await Promise.all(this.cfg.files.map((f) => loadGLB(f).then((g) => { onProgress?.(++done / this.cfg.files.length); return g; })));
    for (const g of gltfs) this.scene.add(g.scene);
    this.rdc = gltfs[0].scene;
    for (const nom of this.cfg.cacher || []) { const o = this.scene.getObjectByName(nom); if (o) o.visible = false; }
    this.scene.traverse((o) => {
      if (o.userData?.fade === 'vue_plan' && !(this.cfg.cacher || []).includes(o.name)) this.fades.push(o);
      const rule = this.cfg.interactifs.find((r) => (r.role && o.userData?.role === r.role) || (r.match && o.name.startsWith(r.match)));
      if (rule && !o.parent?.userData?.action) {
        o.userData.action = rule.action;
        this.clickables.push(o);
      }
    });
    // Chaque objet cliquable reçoit ses propres matériaux (le survol ne doit pas toucher les objets voisins
    // qui partagent le même matériau), et on mémorise sa lueur d'origine sur le mesh lui-même.
    for (const c of this.clickables) {
      c.traverse((m) => {
        if (!m.isMesh) return;
        m.material = m.material.clone();
        m.userData.emissive0 = m.material.emissive.clone();
        m.userData.intensite0 = m.material.emissiveIntensity;
      });
    }
    this.animate = collectAnims(this.scene);
    if (this.key === 'ia') this.setupGalerie();
    this.creerPanneaux();
  }

  // ---- Data center : rail des écrans projets, piloté au pupitre ----
  setupGalerie() {
    this.ecrans = [];
    this.filtresEcrans = [];
    this.interrupteurs = [];
    this.scene.traverse((o) => {
      const r = o.userData?.role;
      if (r === 'ecran_projet') this.ecrans.push(o);
      if (r === 'filtre_competence') this.filtresEcrans.push(o);
      if (r === 'filtre_toggle') this.interrupteurs.push(o);
    });
    this.ecrans.sort((a, b) => a.userData.projet - b.userData.projet);
    // Les écrans ne défilent plus tout seuls : le visiteur les fait passer avec le pupitre.
    this.galerie = { filtre: null, cible: this.ecrans[3] || this.ecrans[0] };
    this.creerEcranCible();
    this.majGalerie();
  }

  /** Écrans qui correspondent au filtre choisi, dans l'ordre du rail. */
  ecransVisibles() {
    const f = this.galerie.filtre;
    return this.ecrans.filter((e) => !f || (CATEGORIES_ECRANS[e.userData.projet] || []).includes(f));
  }

  ecranCible() { return this.galerie?.cible || null; }

  /** Position de l'écran dans la liste filtrée (1-based) et nombre d'écrans visibles. */
  rangCible() {
    const v = this.ecransVisibles();
    return { n: v.indexOf(this.galerie.cible) + 1, total: v.length };
  }

  defiler(sens) {
    const v = this.ecransVisibles();
    if (!v.length) return;
    const i = Math.max(0, v.indexOf(this.galerie.cible));
    this.galerie.cible = v[(i + sens + v.length) % v.length];
    this.majGalerie();
  }

  /** Un seul filtre à la fois ; re-choisir le filtre actif remet tous les projets. */
  choisirFiltre(cat) {
    return this.setFiltre(cat && this.galerie.filtre !== cat ? cat : null);
  }

  setFiltre(cat) {
    this.galerie.filtre = cat || null;
    const v = this.ecransVisibles();
    if (!v.includes(this.galerie.cible)) this.galerie.cible = v[0] || null;
    this.majGalerie();
    return this.galerie.filtre;
  }

  majGalerie() {
    const g = this.galerie;
    const v = this.ecransVisibles();
    const ic = Math.max(0, v.indexOf(g.cible));
    const k = v.length;
    for (const e of this.ecrans) {
      const j = v.indexOf(e);
      e.visible = j >= 0;
      if (j < 0) continue;
      // place relative à la cible, repliée pour garder la cible au centre de la vitre
      let slot = j - ic;
      const bas = -Math.floor(k / 2);
      slot = ((slot - bas) % k + k) % k + bas;
      e.userData.xVise = CIBLE_X + slot * PAS_ECRAN;
      this.eclairer(e, e === g.cible ? 1 : 0.45);
    }
    // écrans de filtre : celui choisi brille, les autres s'éteignent un peu
    for (const s of this.filtresEcrans) this.eclairer(s, !g.filtre || s.userData.categorie === g.filtre ? 1 : 0.3);
    for (const s of this.interrupteurs) s.rotation.x = s.userData.categorie === g.filtre ? -0.5 : 0;
    this.dessinerEcranCible();
    this.onChange?.();
  }

  eclairer(obj, k) {
    obj.traverse((m) => { if (m.isMesh && m.userData.intensite0 !== undefined) m.material.emissiveIntensity = m.userData.intensite0 * k; });
  }

  /** L'écran « Cible » du pupitre devient un vrai écran : projet visé, rang et filtre. */
  creerEcranCible() {
    let ecran = null;
    this.scene.traverse((o) => { if (!ecran && o.name.startsWith('Ecran_Cible') && o.isMesh && o.material.emissiveMap) ecran = o; });
    if (!ecran) return;
    const c = document.createElement('canvas');
    c.width = 512; c.height = 340;
    const tex = new THREE.CanvasTexture(c);
    tex.flipY = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    // l'écran utilise la case en bas à droite de l'atlas (u 0,5→1, v 0,67→1) : on étire la toile sur cette case
    tex.repeat.set(2, 3);
    tex.offset.set(-1, -2);
    ecran.material = ecran.material.clone();
    ecran.material.map = tex;
    ecran.material.emissiveMap = tex;
    ecran.material.color.set(0x000000);
    ecran.material.emissive.set(0xffffff);
    ecran.material.emissiveIntensity = 1;
    this.toileCible = { c, tex };
  }

  dessinerEcranCible() {
    if (!this.toileCible) return;
    const { c, tex } = this.toileCible;
    const x = c.getContext('2d');
    const { n, total } = this.rangCible();
    const p = this.galerie.cible?.userData.projet;
    x.fillStyle = '#0f1a2b'; x.fillRect(0, 0, c.width, c.height);
    x.strokeStyle = '#26364d'; x.lineWidth = 4; x.strokeRect(10, 10, c.width - 20, c.height - 20);
    x.fillStyle = '#8fa3b8'; x.font = '600 22px "JetBrains Mono", ui-monospace, monospace';
    x.fillText(this.galerie.filtre ? 'CIBLE · ' + this.galerie.filtre.toUpperCase() : 'CIBLE · TOUS', 32, 52);
    x.fillStyle = '#eef4fb'; x.font = '700 46px "Space Grotesk", system-ui, sans-serif';
    x.fillText(p ? 'PROJET ' + String(p).padStart(2, '0') : '—', 32, 118);
    x.fillStyle = '#48d8e8'; x.font = '700 64px "JetBrains Mono", ui-monospace, monospace';
    x.fillText(total ? `${String(n).padStart(2, '0')} / ${String(total).padStart(2, '0')}` : '00 / 00', 32, 205);
    const w = (c.width - 64 - (total - 1) * 8) / Math.max(1, total);
    for (let i = 0; i < total; i++) {
      x.fillStyle = i < n ? '#48d8e8' : '#1d2a3d';
      x.fillRect(32 + i * (w + 8), 240, w, 60);
    }
    tex.needsUpdate = true;
  }

  updateGalerie(dt) {
    for (const e of this.ecrans) {
      if (!e.visible || e.userData.xVise === undefined) continue;
      const dx = e.userData.xVise - e.position.x;
      // un écran qui fait le tour du rail saute directement à sa place
      e.position.x += Math.abs(dx) > PAS_ECRAN * 1.6 ? dx : dx * Math.min(1, dt * 7);
    }
  }

  // ---- Panneaux de direction (sprites) ----
  creerPanneaux() {
    this.panneaux = (this.cfg.panneaux || []).map((p) => {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 160;
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, sizeAttenuation: false }));
      sp.renderOrder = 10;
      sp.position.copy(p.pos);
      sp.scale.set(0.19, 0.06, 1); // taille fixe à l'écran, quelle que soit la distance
      sp.userData = { action: { type: 'vue', id: p.vers }, panneau: p, toile: c, tex, base: sp.scale.clone() };
      this.scene.add(sp);
      this.clickables.push(sp);
      return sp;
    });
    this.majPanneaux();
  }

  /** Redessine les panneaux (langue) et n'affiche que ceux utiles depuis la vue courante. */
  majPanneaux() {
    for (const sp of this.panneaux || []) {
      const { panneau: p, toile: c, tex } = sp.userData;
      sp.visible = !!this.vue && p.vues.includes(this.vue.id);
      const niveau = (v) => ({ atelier: -1, mezzanine: 1 }[v] || 0);
      const fleche = niveau(p.vers) > niveau(this.vue?.id) ? '↑' : '↓';
      const x = c.getContext('2d');
      x.clearRect(0, 0, c.width, c.height);
      x.fillStyle = '#1E2A33';
      x.beginPath(); x.roundRect(8, 14, c.width - 16, c.height - 22, 60); x.fill();
      x.fillStyle = '#FFF8EC';
      x.beginPath(); x.roundRect(6, 6, c.width - 16, c.height - 22, 60); x.fill();
      x.lineWidth = 8; x.strokeStyle = '#1E2A33'; x.stroke();
      x.fillStyle = '#1E2A33';
      x.font = '700 64px "Fredoka Variable", system-ui, sans-serif';
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(`${fleche} ${this.libelle ? this.libelle(p.vers) : p.vers}`, c.width / 2 - 4, c.height / 2 - 6);
      tex.needsUpdate = true;
    }
  }

  // ---- Points de vue ----
  vueById(id) { return this.cfg.vues.find((v) => v.id === id); }

  goTo(id, instant = false) {
    const v = this.vueById(id);
    if (!v) return;
    this.vue = v;
    // Vue « ville » (façade) : on affiche la ville elle-même, caméra dans la rue devant le bâtiment
    const monde = v.ville && this.villeMonde ? this.villeMonde : this;
    if (this.engine.world !== monde) { this.engine.setWorld(monde); instant = true; }
    if (v.ville) this.engine.camera.clearViewOffset();
    this.placerDansLaVille(!!v.ville);
    if (!v.ville) {
      const cam = this.engine.camera, mobile = innerWidth < 760;
      cam.fov = v.fov ? v.fov + (mobile ? 12 : 0) : (mobile ? 70 : 60);
      cam.updateProjectionMatrix();
    }
    // sur téléphone (écran étroit), on recule dans la rue pour voir toute la façade
    const pos = v.ville && innerWidth < 760 ? v.target.clone().add(v.pos.clone().sub(v.target).multiplyScalar(1.35)) : v.pos;
    for (const o of this.fades) o.visible = !v.plan;
    if (this.cfg.fondInterieur) this.scene.background.set(v.plan ? this.cfg.sky : this.cfg.fondInterieur);
    const c = this.engine.controls;
    c.enabled = true;
    c.enablePan = !!v.plan;
    c.enableZoom = !!v.plan;
    // Hors plan, on tourne la tête sur place (la caméra ne bouge pas, donc ne peut pas sortir du bâtiment)
    c.rotateSpeed = v.plan ? 1 : -0.35;
    const cible = v.plan ? v.target : pos.clone().add(v.target.clone().sub(pos).setLength(0.05));
    c.minDistance = v.plan ? 14 : 0.05;
    c.maxDistance = v.plan ? 45 : 0.05;
    // On limite la rotation autour de l'axe de vue de départ : on peut regarder autour,
    // sans finir le nez dans le sol, le plafond ou un mur.
    const dir = pos.clone().sub(v.target);
    const az = Math.atan2(dir.x, dir.z);
    const polar = Math.acos(THREE.MathUtils.clamp(dir.y / dir.length(), -1, 1));
    if (v.plan) { c.minPolarAngle = 0.15; c.maxPolarAngle = Math.PI * 0.28; }
    else { c.minPolarAngle = polar - 0.3; c.maxPolarAngle = polar + 0.3; }
    c.minAzimuthAngle = az - (v.plan ? 1.2 : 0.75);
    c.maxAzimuthAngle = az + (v.plan ? 1.2 : 0.75);
    this.majPanneaux();
    this.onChange?.();
    if (instant) this.engine.jumpTo(pos, cible);
    else return this.engine.flyTo(pos, cible, 1.3);
  }

  onEnter() {
    const cam = this.engine.camera, mobile = innerWidth < 760, f = this.vue?.fov;
    // intérieur : petite profondeur de champ = bonne précision du tampon de profondeur (pas de scintillement)
    cam.near = 0.05; cam.far = 300;
    cam.fov = f ? f + (mobile ? 12 : 0) : (mobile ? 70 : 60);
    cam.updateProjectionMatrix();
  }

  onLeave() {
    this.engine.controls.enabled = false;
    this.engine.camera.fov = 50;
    this.engine.camera.updateProjectionMatrix();
    this.setHover(null);
  }

  pick(raycaster) {
    const hit = raycaster.intersectObjects(this.clickables.filter((o) => o.visible), true)[0];
    if (!hit) return null;
    let o = hit.object;
    while (o && !o.userData.action) o = o.parent;
    return o;
  }

  /** Façade vue de la rue : on prête le rez-de-chaussée à la ville, derrière les vitrines transparentes. */
  placerDansLaVille(oui) {
    const d = this.cfg.dansLaVille;
    if (!d || !this.rdc || !this.villeMonde) return;
    if (oui && this.rdc.parent !== this.villeMonde.scene) {
      // légèrement réduit (0,4 %) pour que ses murs ne se confondent pas avec ceux de l'extérieur
      const k = 0.996, c = new THREE.Vector3(8, 0, -7);
      this.rdc.scale.setScalar(d.echelle * k);
      this.rdc.position.copy(d.pos).addScaledVector(c, d.echelle * (1 - k));
      this.villeMonde.scene.add(this.rdc);
    } else if (!oui && this.rdc.parent !== this.scene) {
      this.rdc.position.set(0, 0, 0);
      this.rdc.scale.setScalar(1);
      this.scene.add(this.rdc);
    }
    this.vitresInterieures(oui);
  }

  /** Vitres de la façade intérieure : transparentes vues de la rue, lumière du jour vues de l'intérieur
   *  (l'intérieur n'a pas de rue derrière ses vitrines, on évite de voir le vide). */
  vitresInterieures(dehors) {
    if (!this.vitres) {
      this.vitres = [];
      this.rdc.traverse((o) => {
        if (o.isMesh && o.material.name === 'M_Verre' && /Facade_Interieure/.test(o.name + (o.parent?.name || ''))) {
          o.material = o.material.clone();
          this.vitres.push(o.material);
        }
      });
    }
    for (const m of this.vitres) {
      m.opacity = dehors ? 0.22 : 0.92;
      m.color.set(dehors ? m.userData.baseColor : 0xfff0d2);
      m.emissive.set(dehors ? 0x000000 : 0xffe3b0);
      m.emissiveIntensity = dehors ? 1 : 0.55;
    }
  }

  /** Lueur discrète et décalée d'un objet à l'autre sur tout ce qui est cliquable (sauf l'objet survolé). */
  respirer(t) {
    if (!this.lueurs) {
      this.lueurs = [];
      this.clickables.forEach((c, i) => {
        if (c.isSprite) return;
        const meshes = [];
        c.traverse((m) => { if (m.isMesh && m.userData.emissive0) meshes.push(m); });
        if (meshes.length) this.lueurs.push({ c, meshes, phase: i * 1.7 });
      });
    }
    const fixe = this.engine.reducedMotion;
    for (const l of this.lueurs) {
      if (l.c === this.hovered || !l.c.visible) continue;
      const k = fixe ? 0.6 : 0.5 - 0.5 * Math.cos(t * 2.0 + l.phase);
      tmpC.copy(LUEUR).multiplyScalar(k);
      for (const m of l.meshes) m.material.emissive.copy(m.userData.emissive0).add(tmpC);
    }
  }

  setHover(o) {
    if (this.hovered === o) return;
    const paint = (obj, on) => obj?.traverse((m) => {
      if (!m.isMesh || !m.userData.emissive0) return;
      m.material.emissive.copy(m.userData.emissive0);
      if (on) m.material.emissive.add(HOVER);
    });
    paint(this.hovered, false);
    if (this.hovered?.isSprite) this.hovered.scale.copy(this.hovered.userData.base);
    this.hovered = o;
    paint(o, true);
    if (o?.isSprite) o.scale.copy(o.userData.base).multiplyScalar(1.12);
  }

  update(dt, t) {
    this.animate?.(dt, t);
    this.respirer(t);
    if (this.galerie) this.updateGalerie(dt);
  }
}
