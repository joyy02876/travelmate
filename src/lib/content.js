export const LEVELS = ['deckhand', 'navigator', 'captain']
export const EMBLEMS = ['wave', 'anchor', 'sun', 'shell']
export const JOURNEY_TYPES = ['train', 'plane', 'bus', 'car', 'boat', 'other']

export const EVENT_TIMES = [1500, 5000, 9500, 14500, 19500, 25000]

export const EVENTS = [
  {
    id: 1,
    icon: 'signal',
    fr: { title: 'Connexion instable', msg: 'Votre connexion devient instable.' },
    en: { title: 'Unstable connection', msg: 'Your connection is becoming unstable.' }
  },
  {
    id: 2,
    icon: 'waves',
    fr: { title: 'Remous sous la Manche', msg: 'Remous sous la Manche !' },
    en: { title: 'Swell under the Channel', msg: 'Swell under the Channel!' }
  },
  {
    id: 3,
    icon: 'tunnel',
    fr: { title: 'Entrée du tunnel', msg: 'Vous entrez dans le tunnel.' },
    en: { title: 'Entering the tunnel', msg: 'You are entering the tunnel.' }
  },
  {
    id: 4,
    icon: 'flag',
    fr: { title: 'Contrôle britannique', msg: 'British Control : interface en anglais.' },
    en: { title: 'British control', msg: 'British Control: interface switched to English.' }
  },
  {
    id: 5,
    icon: 'home',
    fr: { title: 'Retour en France', msg: 'Retour en France : interface en français.' },
    en: { title: 'Back to France', msg: 'Back to France: interface switched to French.' }
  },
  {
    id: 6,
    icon: 'family',
    fr: { title: 'Pause en famille', msg: 'C’est l’heure de la pause ! Rendons ce voyage mémorable.' },
    en: { title: 'Family break', msg: 'Time for a break! Let’s make this journey memorable.' }
  }
]

export const RIDDLES = [
  {
    q: {
      fr: 'Plus j’ai de gardiens, moins je suis gardé. Qui suis-je ?',
      en: 'The more guardians I have, the less I am guarded. What am I?'
    },
    h: { fr: 'On le partage… et il disparaît.', en: 'Share me and I vanish.' },
    a: ['secret', 'un secret', 'a secret', 'le secret']
  },
  {
    q: {
      fr: 'Je voyage sans jambes et je pleure sans yeux. Qui suis-je ?',
      en: 'I travel without legs and cry without eyes. What am I?'
    },
    h: { fr: 'Il flotte au-dessus de la mer.', en: 'It floats above the sea.' },
    a: ['nuage', 'un nuage', 'cloud', 'a cloud', 'le nuage']
  },
  {
    q: {
      fr: 'Je passe sous la mer sans me mouiller. Qui suis-je ?',
      en: 'I go under the sea without getting wet. What am I?'
    },
    h: { fr: 'Il relie la France et l’Angleterre.', en: 'It links France and England.' },
    a: ['tunnel', 'un tunnel', 'le tunnel', 'a tunnel', 'the tunnel']
  },
  {
    q: {
      fr: 'Plus on m’enlève, plus je grandis. Qui suis-je ?',
      en: 'The more you take away, the bigger I get. What am I?'
    },
    h: { fr: 'On le creuse.', en: 'You dig me.' },
    a: ['trou', 'un trou', 'hole', 'a hole', 'le trou']
  }
]

export const CHALLENGES = [
  { fr: 'Trouvez quelque chose de bleu.', en: 'Find something blue.' },
  { fr: 'Inventez une histoire sur le voyage.', en: 'Invent a story about the journey.' },
  { fr: 'Nommez cinq choses que vous voyez.', en: 'Name five things you can see.' },
  { fr: 'Dessinez votre destination de rêve.', en: 'Draw your dream destination.' },
  { fr: 'Créez un souvenir de voyage drôle.', en: 'Create a funny travel memory.' },
  { fr: 'Chantez une chanson sur l’océan.', en: 'Sing a song about the ocean.' }
]

export const PRED_CATEGORIES = ['weather', 'food', 'place', 'exper']

export const SURF_SPOTS = [
  {
    id: 'hossegor',
    name: 'Hossegor',
    place: { fr: 'Landes', en: 'Landes' },
    country: 'France',
    cc: 'FR',
    level: 'advanced',
    palette: ['#06242e', '#1d8a92', '#8fe3d5'],
    wave: { fr: 'Beach break puissant, tubes courts', en: 'Powerful beach break, short barrels' },
    season: { fr: 'Septembre – novembre', en: 'September – November' },
    swell: { fr: 'Atlantique ouest · 1,5 – 3 m', en: 'West Atlantic · 1.5 – 3 m' },
    travel: { fr: 'TGV Paris → Bayonne, puis 25 min de voiture.', en: 'TGV Paris → Bayonne, then a 25 min drive.' },
    desc: {
      fr: 'La Mecque française du surf. Des bancs de sable qui se réorganisent à chaque houle, des tubes rapides et une lumière d’automne qui rend l’Atlantique argenté.',
      en: 'France’s surfing mecca. Sandbanks that reorganise with every swell, quick barrels and an autumn light that turns the Atlantic silver.'
    }
  },
  {
    id: 'biarritz',
    name: 'Biarritz',
    place: { fr: 'Pays basque', en: 'Basque Country' },
    country: 'France',
    cc: 'FR',
    level: 'beginner',
    palette: ['#102a3d', '#2e7f98', '#e7c98a'],
    wave: { fr: 'Beach & point breaks doux', en: 'Gentle beach & point breaks' },
    season: { fr: 'Juin – septembre', en: 'June – September' },
    swell: { fr: '0,8 – 1,8 m', en: '0.8 – 1.8 m' },
    travel: { fr: 'Aéroport de Biarritz à 10 min du centre.', en: 'Biarritz airport, 10 min from the centre.' },
    desc: {
      fr: 'L’élégance balnéaire et l’eau accessible. On apprend au milieu des baigneuses Belle Époque, avant un café face au phare.',
      en: 'Seaside elegance and accessible water. Learn among Belle Époque bathers, then take a coffee facing the lighthouse.'
    }
  },
  {
    id: 'ericeira',
    name: 'Ericeira',
    place: { fr: 'Côte de Lisbonne', en: 'Lisbon coast' },
    country: 'Portugal',
    cc: 'PT',
    level: 'intermediate',
    palette: ['#0b2338', '#1f6f86', '#a7d8cf'],
    wave: { fr: 'Reefs et points réguliers', en: 'Consistent reefs and points' },
    season: { fr: 'Septembre – novembre', en: 'September – November' },
    swell: { fr: '2 – 3 m', en: '2 – 3 m' },
    travel: { fr: '45 min de Lisbonne par la côte.', en: '45 min from Lisbon along the coast.' },
    desc: {
      fr: 'Réserve mondiale de surf, villages blancs et falaises. Une dizaine de spots se relaient selon la marée et le vent.',
      en: 'A world surfing reserve: white villages and cliffs. A dozen spots take turns with the tide and wind.'
    }
  },
  {
    id: 'nazare',
    name: 'Nazaré',
    place: { fr: 'Estremadura', en: 'Estremadura' },
    country: 'Portugal',
    cc: 'PT',
    level: 'expert',
    palette: ['#122232', '#38546b', '#c9d7d4'],
    wave: { fr: 'Grosse vague de fond', en: 'Big-wave groundswell' },
    season: { fr: 'Octobre – mars', en: 'October – March' },
    swell: { fr: '4 – 15 m', en: '4 – 15 m' },
    travel: { fr: '1 h 30 de Lisbonne, voiture conseillée.', en: '1.5 h from Lisbon, car recommended.' },
    desc: {
      fr: 'Le canyon sous-marin transforme l’Atlantique en montagnes. On vient regarder depuis le fort, avec respect.',
      en: 'The underwater canyon turns the Atlantic into mountains. You come to watch from the fort, with respect.'
    }
  },
  {
    id: 'mundaka',
    name: 'Mundaka',
    place: { fr: 'Biscaye', en: 'Biscay' },
    country: 'Espagne',
    cc: 'ES',
    level: 'advanced',
    palette: ['#082a2e', '#1f7f74', '#d8c48f'],
    wave: { fr: 'Gauche de rivière mythique', en: 'Legendary river-mouth left' },
    season: { fr: 'Septembre – novembre', en: 'September – November' },
    swell: { fr: '1,5 – 3 m', en: '1.5 – 3 m' },
    travel: { fr: '40 min de Bilbao, train jusqu’à Bermeo.', en: '40 min from Bilbao, train to Bermeo.' },
    desc: {
      fr: 'Une gauche interminable qui déroule dans l’estuaire. Le spot est capricieux, la récompense est un tube parfait.',
      en: 'An endless left peeling through the estuary. The spot is moody; the reward is a perfect barrel.'
    }
  },
  {
    id: 'sennen',
    name: 'Sennen Cove',
    place: { fr: 'Cornouailles', en: 'Cornwall' },
    country: 'Royaume-Uni',
    cc: 'UK',
    level: 'beginner',
    palette: ['#14303a', '#3f7f84', '#d9d4b8'],
    wave: { fr: 'Beach break accessible', en: 'Accessible beach break' },
    season: { fr: 'Mai – octobre', en: 'May – October' },
    swell: { fr: '1 – 2 m', en: '1 – 2 m' },
    travel: { fr: 'Ferry Roscoff → Plymouth, puis 2 h de route.', en: 'Roscoff → Plymouth ferry, then a 2 h drive.' },
    desc: {
      fr: 'Land’s End, les embruns et une école de surf au bout du monde. Idéal pour une première traversée de la Manche.',
      en: 'Land’s End, sea spray and a surf school at the edge of the world. Ideal for a first Channel crossing.'
    }
  },
  {
    id: 'taghazout',
    name: 'Taghazout',
    place: { fr: 'Côte atlantique', en: 'Atlantic coast' },
    country: 'Maroc',
    cc: 'MA',
    level: 'intermediate',
    palette: ['#2a2417', '#a8743a', '#f0c98b'],
    wave: { fr: 'Points droits et longs', en: 'Long, clean point breaks' },
    season: { fr: 'Octobre – mars', en: 'October – March' },
    swell: { fr: '1 – 2,5 m', en: '1 – 2.5 m' },
    travel: { fr: '40 min d’Agadir, transfert organisé.', en: '40 min from Agadir, arranged transfer.' },
    desc: {
      fr: 'Anchor Point, la lumière du désert et le thé à la menthe après l’eau. Le luxe simple d’un village de pêcheurs.',
      en: 'Anchor Point, desert light and mint tea after the water. The simple luxury of a fishing village.'
    }
  },
  {
    id: 'uluwatu',
    name: 'Uluwatu',
    place: { fr: 'Bukit, Bali', en: 'Bukit, Bali' },
    country: 'Indonésie',
    cc: 'ID',
    level: 'advanced',
    palette: ['#0d2430', '#2a7e7e', '#e7d7a6'],
    wave: { fr: 'Gauches de récif', en: 'Reef lefts' },
    season: { fr: 'Mai – septembre', en: 'May – September' },
    swell: { fr: '1,5 – 3 m', en: '1.5 – 3 m' },
    travel: { fr: '45 min de l’aéroport de Denpasar.', en: '45 min from Denpasar airport.' },
    desc: {
      fr: 'Sous le temple, la houle du Pacifique se lève en longs murs turquoise. Un décor de carte postale, un récif qui ne pardonne pas.',
      en: 'Below the temple, Pacific swell rises into long turquoise walls. A postcard setting, a reef that does not forgive.'
    }
  },
  {
    id: 'jbay',
    name: 'Jeffreys Bay',
    place: { fr: 'Cap-Oriental', en: 'Eastern Cape' },
    country: 'Afrique du Sud',
    cc: 'ZA',
    level: 'expert',
    palette: ['#12262a', '#3b6f6a', '#d9c690'],
    wave: { fr: 'Point break parfait', en: 'Perfect point break' },
    season: { fr: 'Juin – août', en: 'June – August' },
    swell: { fr: '2 – 4 m', en: '2 – 4 m' },
    travel: { fr: '1 h de Port Elizabeth, voiture indispensable.', en: '1 h from Port Elizabeth, car essential.' },
    desc: {
      fr: 'Supertubes : la vague la plus longue et la plus rapide d’Afrique. Un pèlerinage pour tout surfeur qui aime la vitesse.',
      en: 'Supertubes: Africa’s longest, fastest wave. A pilgrimage for any surfer who loves speed.'
    }
  },
  {
    id: 'bundoran',
    name: 'Bundoran',
    place: { fr: 'Donegal', en: 'Donegal' },
    country: 'Irlande',
    cc: 'IE',
    level: 'intermediate',
    palette: ['#15252c', '#45696b', '#cbd2bb'],
    wave: { fr: 'Reef et beach break', en: 'Reef and beach break' },
    season: { fr: 'Septembre – novembre', en: 'September – November' },
    swell: { fr: '1,5 – 3 m', en: '1.5 – 3 m' },
    travel: { fr: '3 h de Dublin, route côtière sauvage.', en: '3 h from Dublin, wild coastal road.' },
    desc: {
      fr: 'L’Atlantique nord, la tourbe mouillée et des vagues puissantes. Le surf en combinaison épaisse, récompensé par des couchers de soleil interminables.',
      en: 'The North Atlantic, wet peat and powerful waves. Thick-wetsuit surfing, rewarded by endless sunsets.'
    }
  }
]

export const MEMORY_SYMBOLS = ['🌊', '🐙', '🐋', '🪸', '🐚', '🦀', '🐠', '🐢']
export const MEMORY_SIZES = { easy: 4, medium: 6, hard: 8 }
export const DECK_EMOJIS = ['🐟', '🦀', '🐚', '🐙', '🦑']

export function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

export function defaultJourney(lang = 'fr') {
  return {
    id: Date.now(),
    name: lang === 'en' ? 'Paris → London' : 'Paris → Londres',
    from: 'Paris',
    to: lang === 'en' ? 'London' : 'Londres',
    type: 'train',
    date: todayISO(),
    dur: 35,
    trav: 1,
    notes: lang === 'en' ? 'Inaugural crossing' : 'Traversée inaugurale'
  }
}

export function normalizeAnswer(value) {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
