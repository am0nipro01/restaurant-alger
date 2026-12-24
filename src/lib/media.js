// Photographies gastronomiques & architecturales 100 % vérifiées visuellement sur Pexels (libres de droit)
const pexels = (id, width = 1400) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`

export const MEDIA = {
  // Hero accueil — salle orientale tamisée aux chandelles, ambiance ambrée chaleureuse
  heroDining: pexels(1581384, 1920),
  heroBanquet: pexels(941861, 1800),

  // 3 Arches signature (Terroirs & Identité)
  archCasbah: pexels(3581916, 1200),   // Citadelle / Kasbah maghrébine dorée au crépuscule
  archTerroir: pexels(2802527, 1200),  // Épices du Maghreb, safran, cannelle sur ardoise sombre
  archRiad: pexels(3889843, 1200),     // Patio de riad aux arches mauresques et zellige

  // Catégories de la carte (bandeau horizontal)
  catEntrees: pexels(23025185, 1000),  // Mézzés & hmiss en bols de pierre avec pain chaud
  catSignatures: pexels(2641886, 1000),// Grillades & dressage gastronomique sur ardoise
  catCouscous: pexels(2291596, 1000),  // Tajine traditionnel fumant en terre cuite
  catDesserts: pexels(2373520, 1000),  // Pâtisserie fine aux noix torréfiées et grenade
  catThes: pexels(1618904, 1000),      // Service du thé à la menthe en théière d'argent sous arche

  // Constellation d'orbes circulaires (bannière sombre expérience)
  orbs: [
    { src: pexels(2291596, 600), alt: 'Tajine traditionnel en terre cuite' },
    { src: pexels(2403392, 600), alt: 'Finition de sauce par le chef' },
    { src: pexels(1340116, 600), alt: 'Cuillères en bois garnies de ras el hanout et safran' },
    { src: pexels(1618904, 600), alt: 'Thé à la menthe servi sous une arche' },
    { src: pexels(2373520, 600), alt: 'Pâtisserie orientale aux noix et grenade' },
    { src: pexels(941861, 600), alt: 'Salle gastronomique éclairée aux bougies' },
    { src: pexels(2474661, 600), alt: 'Plat mijoté servi en bol de cuivre et pain chaud' },
    { src: pexels(2233729, 600), alt: 'Grillades traditionnelles sur braises ardentes' },
  ],

  // 3 cartes éditoriales (Au cœur de la maison)
  storyKitchen: pexels(1267320, 1100), // Mains du chef dressant une assiette gastronomique fumée
  storySpices: pexels(2802527, 1100),  // Palette d'épices maghrébines sur pierre sombre
  storyAmbiance: pexels(3887985, 1100),// Salle de restaurant intimiste aux luminaires dorés

  // Page Menu — hero & interlude culinaire
  menuHero: pexels(958545, 1800),      // Festin traditionnel en plats de terre cuite & pains
  menuInterlude: pexels(2403392, 1600),// Chef versant un jus réduit en lumière dorée

  // Page Notre Histoire & Équipe
  histoireHero: pexels(3581916, 1800),     // Citadelle maghrébine au soleil couchant
  histoireInterior: pexels(3889843, 1200), // Patio et arches mauresques
  histoireChefHands: pexels(3298637, 1200),// Chef assaisonnant un bouillon fumant
  chef1: pexels(3771120, 900),             // Yasmine Amara — Chef de Cuisine
  chef2: pexels(2102934, 900),             // Malik Benali — Maître d'Hôtel
  chef3: pexels(4253302, 900),             // Samy Khelil — Chef Pâtissier

  // Page Réservation & Confirmation
  resaHero: pexels(941861, 1800),      // Salle aux chandelles
  resaTriptych1: pexels(1581384, 1000),// Ambiance chaleureuse de la salle
  resaTriptych2: pexels(4252139, 1000),// Dressage de bols de mézzés sur bois chaud
  resaTriptych3: pexels(2474661, 1000),// Mijoté servi en cuivre et pain maison
  confirmationRoom: pexels(1581384, 1600),

  // Page Contact
  contactHero: pexels(2404046, 1800),     // Architecture côtière méditerranéenne au crépuscule
  contactArchi: pexels(3889843, 1200),    // Patio aux arches mauresques et zellige
  contactCourtyard: pexels(1703312, 1600),// Horizons dorés d'Algérie

  // Grand Footer Parallaxe — festin traditionnel algérien en plats de terre cuite & pains chauds
  footerParallax: pexels(958545, 2200),
}

// Associe une photo Pexels cohérente à chaque catégorie PocketBase selon son nom
export function getCategoryImage(nom = '', index = 0) {
  const n = nom.toLowerCase()
  if (n.includes('entr')) return MEDIA.catEntrees
  if (n.includes('couscous') || n.includes('tajine')) return MEDIA.catCouscous
  if (n.includes('dessert') || n.includes('déssert') || n.includes('douceur')) return MEDIA.catDesserts
  if (n.includes('boisson') || n.includes('thé') || n.includes('élixir')) return MEDIA.catThes
  if (n.includes('plat') || n.includes('signature')) return MEDIA.catSignatures
  const fallbacks = [
    MEDIA.catEntrees,
    MEDIA.catSignatures,
    MEDIA.catCouscous,
    MEDIA.catDesserts,
    MEDIA.catThes,
  ]
  return fallbacks[index % fallbacks.length]
}
