module.exports = {
  accueil: ['repos', async (p) => p.hover('.carte-univers[data-univers="dev"]'), 2500, 'survol-dev', async (p) => p.hover('.carte-univers[data-univers="ia"]'), 2500, 'survol-ia', async (p) => p.hover('.carte-univers[data-univers="creatif"]'), 2500, 'survol-creatif'],
  dev: [async (p) => p.evaluate(() => window.__proto.entrer('dev')), 9000, 'hall', async (p) => p.click('#vues button[data-vue="openspace"]'), 3000, 'openspace', async (p) => p.click('#vues button[data-vue="formation"]'), 3000, 'formation', async (p) => p.click('#vues button[data-vue="plan"]'), 3000, 'plan'],
  creatif: [async (p) => p.evaluate(() => window.__proto.entrer('creatif')), 9000, 'facade', async (p) => p.click('#vues button[data-vue="boutique"]'), 3000, 'boutique', async (p) => p.click('#vues button[data-vue="atelier"]'), 3000, 'atelier', async (p) => p.click('#vues button[data-vue="plan"]'), 3000, 'plan'],
  ia: [async (p) => p.evaluate(() => window.__proto.entrer('ia')), 9000, 'projets', async (p) => p.click('#vues button[data-vue="parcours"]'), 3000, 'parcours', async (p) => p.click('#vues button[data-vue="plan"]'), 3000, 'plan', async (p) => p.evaluate(() => window.__proto.ouvrirProjet('ia-2')), 800, 'fiche'],
  panneaux: [async (p) => p.click('#panda-slot'), async (p) => { await p.fill('#chat-input', 'tes projets data ?'); await p.press('#chat-input', 'Enter'); }, 1500, 'chat', async (p) => p.click('#contact-btn'), 800, 'contact'],
};
const viserObjet = (nom) => async (p) => {
  const pt = await p.evaluate((nom) => {
    const e = window.__proto.engine; let o; e.world.scene.traverse((x) => { if (x.name === nom) o = x; });
    const v = o.getWorldPosition(new e.camera.position.constructor()).project(e.camera);
    return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight };
  }, nom);
  await p.mouse.move(pt.x, pt.y); await p.waitForTimeout(400); return pt;
};
module.exports.clic = [async (p) => p.evaluate(() => window.__proto.entrer('dev')), 8000, async (p) => p.click('#vues button[data-vue="openspace"]'), 2500,
  viserObjet('PC_Demo'), 'survol-pc', async (p) => { await p.mouse.down(); await p.mouse.up(); }, 800, 'fiche-pc',
  async (p) => p.keyboard.press('Escape'), async (p) => p.keyboard.press('Escape'), 3000, 'retour-ville',
  async (p) => p.evaluate(() => window.__proto.entrer('ia')), 8000, async (p) => p.click('#vues button[data-vue="pupitre"]'), 2500,
  viserObjet('Interrupteur_Filtre_1'), async (p) => { await p.mouse.down(); await p.mouse.up(); }, 600,
  viserObjet('Bouton_Suivant'), 'survol-suivant', async (p) => { await p.mouse.down(); await p.mouse.up(); }, 1500, 'filtre-ia'];
module.exports.mobile = ['accueil', async (p) => p.click('#hero-toggle'), 500, 'tagline', async (p) => p.click('.carte-univers[data-univers="creatif"]'), 9000, 'boutique', async (p) => p.evaluate(() => window.__proto.ouvrirProjet('creatif-1')), 800, 'fiche', async (p) => p.evaluate(() => { document.querySelector('[data-fermer]').click(); }), async (p) => p.click('#panda-slot'), 800, 'chat'];
module.exports.tuto = [500, 'etape1', async (p) => p.click('#tuto-suivant'), 2000, 'etape2', async (p) => { await p.click('#tuto-suivant'); await p.waitForTimeout(300); await p.click('#tuto-suivant'); await p.waitForTimeout(300); await p.click('#tuto-suivant'); }, 2000, 'etape5', async (p) => p.click('#tuto-suivant'), 800, 'fin'];
