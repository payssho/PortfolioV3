// Chat du panda, version prototype : réponses par mots-clés (pas encore de modèle IA).
// Plus tard : embeddings dans le navigateur + petit modèle gratuit, limite par visiteur.
const R = {
  fr: {
    ia: ["Mes projets IA et data sont dans le data center, à gauche de la place. Tu veux y entrer ?", 'Entrer au data center'],
    dev: ["Côté développement, tout se passe dans l'immeuble au centre : open space, salle de formation… et une salle cachée.", "Entrer dans l'immeuble"],
    creatif: ['Le côté créatif, c’est la boutique streetwear à droite : collections, atelier et platines.', 'Entrer dans la boutique'],
    cv: ['Le CV de Marius arrive bientôt. En attendant, tu peux le contacter directement.', 'Me contacter'],
    contact: ['Le bouton « Me contacter » est toujours en bas à droite. Je te l’ouvre ?', 'Ouvrir le contact'],
    stack: ['Python, PyTorch et pandas côté IA ; Vue/Nuxt, TypeScript et Node côté dev ; et du fait main côté créatif (placeholder). Quel univers t’intéresse ?'],
    salut: ['Salut ! Dis-moi ce que tu cherches : un profil IA, dev, ou créatif ?'],
    defaut: ['Je suis un petit modèle local pour l’instant, je ne comprends pas tout. Choisis un univers et je t’y emmène !'],
    univers: { ia: 'IA & Data', dev: 'Développeur', creatif: 'Créatif' },
  },
  en: {
    ia: ['My AI and data projects are in the data center, on the left of the square. Want to go in?', 'Enter the data center'],
    dev: ['Development lives in the central building: open space, training room… and a hidden room.', 'Enter the building'],
    creatif: ['The creative side is the streetwear shop on the right: collections, workshop and decks.', 'Enter the shop'],
    cv: ["Marius's resume is coming soon. Meanwhile you can contact him directly.", 'Contact me'],
    contact: ['The "Contact me" button is always at the bottom right. Shall I open it?', 'Open contact'],
    stack: ['Python, PyTorch and pandas for AI; Vue/Nuxt, TypeScript and Node for dev; handmade work for creative (placeholder). Which universe interests you?'],
    salut: ['Hi! Tell me what you are looking for: an AI, dev or creative profile?'],
    defaut: ["I'm a small local model for now, I don't understand everything. Pick a universe and I'll take you there!"],
    univers: { ia: 'AI & Data', dev: 'Developer', creatif: 'Creative' },
  },
};

const INTENTS = [
  ['cv', /\b(cv|resume|résumé|curriculum)\b/i],
  ['contact', /(contact|mail|linkedin|joindre|appeler|reach|call)/i],
  ['stack', /(techno|stack|compétence|competence|skill|langage|language|outil|tool)/i],
  ['ia', /(\bia\b|\bai\b|data|machine|learning|modèle|model|python|deep|llm|chatbot|science)/i],
  ['dev', /(\bdev|front|back|web|vue|nuxt|javascript|\bjs\b|typescript|full ?stack|code|appli|app\b)/i],
  ['creatif', /(créa|crea|streetwear|vêtement|vetement|mode|fashion|musique|music|clothes|playlist|design)/i],
  ['salut', /^(salut|bonjour|hello|hi|hey|coucou|yo)\b/i],
];

export function repondre(question, lang) {
  const r = R[lang];
  const intent = INTENTS.find(([, re]) => re.test(question))?.[0] ?? 'defaut';
  const [texte, bouton] = r[intent];
  const actions = [];
  if (['ia', 'dev', 'creatif'].includes(intent)) actions.push({ type: 'univers', key: intent, label: bouton });
  else if (intent === 'cv' || intent === 'contact') actions.push({ type: 'contact', label: bouton });
  else if (intent === 'stack' || intent === 'defaut' || intent === 'salut') {
    for (const k of ['ia', 'dev', 'creatif']) actions.push({ type: 'univers', key: k, label: r.univers[k] });
  }
  return { texte, actions };
}
