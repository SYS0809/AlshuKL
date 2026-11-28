import type {
  DestinationId,
  ExperienceOption,
  GalleryImage,
  ItineraryDay,
  ScheduleSlot,
  StayOption,
  TransitItem,
} from '../types/trip';
import { IMAGES } from './tripData';

const PETRONAS_GALLERY: GalleryImage[] = [
  {
    src: IMAGES.petronasSkybridge,
    alt: 'Inside the Level 41 double-decker Skybridge of PETRONAS Twin Towers overlooking KLCC Park',
    caption: 'Level 41 Skybridge · Morning skyline view',
    objectPosition: 'object-center',
  },
  {
    src: IMAGES.klHero,
    alt: 'PETRONAS Twin Towers illuminated at blue hour above KLCC Park reflecting pool',
    caption: 'KLCC Lake Symphony reflecting pool at twilight',
    objectPosition: 'object-center',
  },
  {
    src: IMAGES.klSuite,
    alt: 'High-rise skyline panorama of PETRONAS Twin Towers and KL Tower',
    caption: '86th-floor Observation Deck tower vista',
    objectPosition: 'object-left',
  },
  {
    src: IMAGES.klThemePark,
    alt: 'Daytime view of the Kuala Lumpur Twin Towers skyline rising above lush greenery',
    caption: 'Clear morning visibility across KL Golden Triangle',
    objectPosition: 'object-top',
  },
  {
    src: IMAGES.klHeritageMarket,
    alt: 'Downtown Kuala Lumpur cultural district within short LRT ride from KLCC',
    caption: 'Connected to Central Market & Chinatown via Kelana Jaya LRT',
    objectPosition: 'object-center',
  },
];

const KL_HERITAGE_GALLERY: GalleryImage[] = [
  {
    src: IMAGES.klHeritageMarket,
    alt: 'Central Market Art Deco blue facade and red lanterns along Petaling Street',
    caption: 'Central Market Pasar Seni & Petaling Street lanterns',
    objectPosition: 'object-center',
  },
  {
    src: IMAGES.klHero,
    alt: 'Evening glow across downtown Kuala Lumpur skyline near Saloma Link',
    caption: 'Saloma Link & KLCC evening walk nearby',
    objectPosition: 'object-center',
  },
  {
    src: IMAGES.petronasSkybridge,
    alt: 'Kuala Lumpur skyline seen from KLCC observation corridor',
    caption: 'Downtown Merdeka 118 & KLCC district corridor',
    objectPosition: 'object-right',
  },
  {
    src: IMAGES.klSuite,
    alt: 'Bukit Bintang and city lights visible from central Kuala Lumpur rooms',
    caption: '10-minute ride back to Bukit Bintang cafes',
    objectPosition: 'object-center',
  },
  {
    src: IMAGES.klThemePark,
    alt: 'Sunny Malaysian capital skyline and recreational green belt',
    caption: 'Daytime tropical atmosphere in central KL',
    objectPosition: 'object-top',
  },
];

const KL_THEME_PARK_GALLERY: GalleryImage[] = [
  {
    src: IMAGES.klThemePark,
    alt: 'Sunway Lagoon wave pool, water slides, and tropical palm lagoon',
    caption: '6-zone water slides, wave pool & thrill lagoon',
    objectPosition: 'object-center',
  },
  {
    src: IMAGES.klSuite,
    alt: 'Bukit Bintang evening entertainment and high-rise lights',
    caption: 'Evening lights around Berjaya Times Square & Bukit Bintang',
    objectPosition: 'object-center',
  },
  {
    src: IMAGES.klHero,
    alt: 'Kuala Lumpur night skyline after theme park thrills',
    caption: 'KL skyline rooftop cocktail & dinner finale',
    objectPosition: 'object-center',
  },
  {
    src: IMAGES.petronasSkybridge,
    alt: 'Glass architectural concourse overlooking green parkland in Kuala Lumpur',
    caption: 'Morning city drive from KLCC to Sunway',
    objectPosition: 'object-center',
  },
  {
    src: IMAGES.klHeritageMarket,
    alt: 'Lively Kuala Lumpur street dining and local snacks',
    caption: 'Jalan Alor & city street-food supper nearby',
    objectPosition: 'object-right',
  },
];

const GENTING_HIGHLAND_GALLERY: GalleryImage[] = [
  {
    src: IMAGES.gentingClouds,
    alt: 'Awana SkyWay gondola gliding over misty rainforest peaks in Genting Highlands',
    caption: 'Awana SkyWay glass-floor gondola over 18°C cloud forest',
    objectPosition: 'object-center',
  },
  {
    src: IMAGES.gentingSkyworlds,
    alt: 'Genting SkyWorlds outdoor mountain rollercoasters with Chin Swee pagoda in mist',
    caption: 'SkyWorlds mountain coasters & Chin Swee cliffside pagoda',
    objectPosition: 'object-center',
  },
  {
    src: IMAGES.klHero,
    alt: 'Distant Kuala Lumpur valley lights seen from the highland ridge',
    caption: '1-hour scenic climb from Kuala Lumpur city center',
    objectPosition: 'object-top',
  },
  {
    src: IMAGES.klSuite,
    alt: 'Cozy highland-facing suite window overlooking misty mountain lights',
    caption: 'Crisp mountain-view evening rest after rides',
    objectPosition: 'object-center',
  },
  {
    src: IMAGES.langkawiSkybridge,
    alt: 'Panoramic elevated walkway above dense emerald Malaysian rainforest',
    caption: '6,000 ft ridge mist and canopy walkways',
    objectPosition: 'object-left',
  },
];

const LANGKAWI_SKYCAB_GALLERY: GalleryImage[] = [
  {
    src: IMAGES.langkawiSkybridge,
    alt: 'Curved Langkawi SkyBridge suspended high above tropical rainforest and Andaman Sea',
    caption: 'Curved Langkawi SkyBridge above Mount Mat Cincang',
    objectPosition: 'object-center',
  },
  {
    src: IMAGES.gentingClouds,
    alt: 'Steep mountain cable car gondola ascending misty green jungle slopes',
    caption: 'Steep SkyCab cable-car climb from Oriental Village',
    objectPosition: 'object-center',
  },
  {
    src: IMAGES.pantaiSunset,
    alt: 'Golden sunset shoreline along Pantai Tengah after descending Mount Mat Cincang',
    caption: 'Late-afternoon return to Pantai Tengah sands',
    objectPosition: 'object-center',
  },
  {
    src: IMAGES.langkawiBeachResort,
    alt: 'Poolside tropical loungers overlooking calm turquoise Langkawi waters',
    caption: 'Quiet resort pool unwind after mountain viewpoints',
    objectPosition: 'object-left',
  },
  {
    src: IMAGES.langkawiKayak,
    alt: 'Towering ancient limestone karst peaks in Langkawi UNESCO Geopark',
    caption: 'Langkawi UNESCO Global Geopark vistas',
    objectPosition: 'object-center',
  },
];

const LANGKAWI_NATURE_GALLERY: GalleryImage[] = [
  {
    src: IMAGES.langkawiKayak,
    alt: 'Couple paddling tandem kayak through emerald Kilim Geoforest mangrove river',
    caption: 'Kilim Geoforest silent mangrove channels & karst cliffs',
    objectPosition: 'object-center',
  },
  {
    src: IMAGES.pantaiSunset,
    alt: 'Calm Andaman Sea beach at sunset in Pantai Tengah Langkawi',
    caption: 'Golden hour stroll along Pantai Tengah shore',
    objectPosition: 'object-center',
  },
  {
    src: IMAGES.langkawiBeachResort,
    alt: 'Lantern-lit beachfront deck and oceanfront pool in Langkawi',
    caption: 'Seaside farewell dinner & lantern-lit loungers',
    objectPosition: 'object-right',
  },
  {
    src: IMAGES.langkawiSkybridge,
    alt: 'Emerald rainforest peaks and turquoise island coves across Langkawi',
    caption: 'Machinchang Cambrian rainforest & turquoise bays',
    objectPosition: 'object-center',
  },
  {
    src: IMAGES.klThemePark,
    alt: 'Sunlit tropical waters and palm-lined island coastline',
    caption: 'Warm December sea breeze & clear lagoons',
    objectPosition: 'object-bottom',
  },
];

const LANGKAWI_BEACH_GALLERY: GalleryImage[] = [
  {
    src: IMAGES.pantaiSunset,
    alt: 'Couple walking along serene Pantai Tengah beach at sunset in Langkawi',
    caption: 'Pantai Tengah golden sunset walk for two',
    objectPosition: 'object-center',
  },
  {
    src: IMAGES.langkawiBeachResort,
    alt: 'Palm-fringed beachfront pool, white sun loungers, and glowing evening lanterns',
    caption: 'Boutique beachfront pool & sunset deck',
    objectPosition: 'object-left',
  },
  {
    src: IMAGES.langkawiSkybridge,
    alt: 'Panoramic turquoise Andaman Sea and lush Langkawi hills',
    caption: '20-minute coastal scenic drive from LGK airport',
    objectPosition: 'object-center',
  },
  {
    src: IMAGES.langkawiKayak,
    alt: 'Emerald water reflections beneath dramatic Langkawi limestone cliffs',
    caption: 'Day-trip access to Kilim mangrove coves',
    objectPosition: 'object-center',
  },
  {
    src: IMAGES.klSuite,
    alt: 'Bright modern suite interior for slow island mornings',
    caption: 'Airy couple sanctuary between beach walks',
    objectPosition: 'object-center',
  },
];

const EXPERIENCE_GALLERIES: Record<string, GalleryImage[]> = {
  petronas: PETRONAS_GALLERY,
  central_market: KL_HERITAGE_GALLERY,
  berjaya_park: KL_THEME_PARK_GALLERY,
  sunway_lagoon: KL_THEME_PARK_GALLERY,
  awana_skyway: GENTING_HIGHLAND_GALLERY,
  skyavenue: [
    GENTING_HIGHLAND_GALLERY[1],
    GENTING_HIGHLAND_GALLERY[0],
    GENTING_HIGHLAND_GALLERY[3],
    GENTING_HIGHLAND_GALLERY[2],
    GENTING_HIGHLAND_GALLERY[4],
  ],
  genting_skyworlds: [
    GENTING_HIGHLAND_GALLERY[1],
    GENTING_HIGHLAND_GALLERY[0],
    GENTING_HIGHLAND_GALLERY[4],
    GENTING_HIGHLAND_GALLERY[3],
    GENTING_HIGHLAND_GALLERY[2],
  ],
  genting_skytropolis: [
    GENTING_HIGHLAND_GALLERY[3],
    GENTING_HIGHLAND_GALLERY[1],
    GENTING_HIGHLAND_GALLERY[0],
    GENTING_HIGHLAND_GALLERY[2],
    GENTING_HIGHLAND_GALLERY[4],
  ],
  genting_both: GENTING_HIGHLAND_GALLERY,
  langkawi_private_skycab: LANGKAWI_SKYCAB_GALLERY,
  langkawi_diy_skycab: [
    LANGKAWI_SKYCAB_GALLERY[1],
    LANGKAWI_SKYCAB_GALLERY[0],
    LANGKAWI_SKYCAB_GALLERY[4],
    LANGKAWI_SKYCAB_GALLERY[2],
    LANGKAWI_SKYCAB_GALLERY[3],
  ],
  oriental_village: [
    LANGKAWI_SKYCAB_GALLERY[4],
    LANGKAWI_SKYCAB_GALLERY[0],
    LANGKAWI_SKYCAB_GALLERY[1],
    LANGKAWI_SKYCAB_GALLERY[3],
    LANGKAWI_SKYCAB_GALLERY[2],
  ],
  langkawi_kayaking: LANGKAWI_NATURE_GALLERY,
  langkawi_mangrove_boat: [
    LANGKAWI_NATURE_GALLERY[0],
    LANGKAWI_NATURE_GALLERY[3],
    LANGKAWI_NATURE_GALLERY[1],
    LANGKAWI_NATURE_GALLERY[2],
    LANGKAWI_NATURE_GALLERY[4],
  ],
};

const STAY_GALLERIES: Record<string, GalleryImage[]> = {
  'kl-sleeping-lion': [
    {
      src: IMAGES.klSuite,
      alt: 'Sleeping Lion Suites modern bedroom overlooking Bukit Bintang skyline',
      caption: 'Skyline-view suite in heart of Bukit Bintang',
    },
    {
      src: IMAGES.klHero,
      alt: 'PETRONAS Twin Towers twilight views minutes from Bukit Bintang',
      caption: '10-minute walk to KLCC & Pavilion KL',
    },
    {
      src: IMAGES.klHeritageMarket,
      alt: 'Vibrant Jalan Alor & Petaling Street food stalls nearby',
      caption: 'Walkable to Jalan Alor evening street food',
    },
    {
      src: IMAGES.petronasSkybridge,
      alt: 'Daytime Kuala Lumpur city center skyscrapers',
      caption: 'Easy monorail & MRT access across KL',
    },
    {
      src: IMAGES.klThemePark,
      alt: 'Berjaya Times Square & sunny KL Golden Triangle area',
      caption: 'Steps from Berjaya Times Square rides & malls',
    },
  ],
  'kl-royce-residence': [
    {
      src: IMAGES.klHero,
      alt: 'Royce Residence Kuala Lumpur overlooking PETRONAS Twin Towers',
      caption: 'Direct Twin Towers view from KLCC location',
    },
    {
      src: IMAGES.klSuite,
      alt: 'Spacious contemporary KLCC suite with floor-to-ceiling skyline glass',
      caption: 'Floor-to-ceiling city light views',
    },
    {
      src: IMAGES.petronasSkybridge,
      alt: 'Morning views across KLCC Park and Skybridge',
      caption: '6-minute stroll to KLCC Park & Suria KLCC',
    },
    {
      src: IMAGES.langkawiBeachResort,
      alt: 'Infinity rooftop pool deck vibe at dusk',
      caption: 'Skyline rooftop infinity pool lounge',
    },
    {
      src: IMAGES.klHeritageMarket,
      alt: 'Kuala Lumpur dining and cultural evening districts nearby',
      caption: 'Quick Grab to Saloma Link & Chinatown',
    },
  ],
  'genting-geo38': GENTING_HIGHLAND_GALLERY,
  'genting-skyworlds-hotel': [
    GENTING_HIGHLAND_GALLERY[1],
    GENTING_HIGHLAND_GALLERY[0],
    GENTING_HIGHLAND_GALLERY[3],
    GENTING_HIGHLAND_GALLERY[4],
    GENTING_HIGHLAND_GALLERY[2],
  ],
  'langkawi-villa-molek': LANGKAWI_BEACH_GALLERY,
  'langkawi-aloft': [
    LANGKAWI_BEACH_GALLERY[1],
    LANGKAWI_BEACH_GALLERY[0],
    LANGKAWI_BEACH_GALLERY[2],
    LANGKAWI_BEACH_GALLERY[3],
    LANGKAWI_BEACH_GALLERY[4],
  ],
};

const SLOT_GALLERIES: Record<string, GalleryImage[]> = {
  'd1-morning': [
    PETRONAS_GALLERY[1],
    PETRONAS_GALLERY[0],
    PETRONAS_GALLERY[2],
    PETRONAS_GALLERY[4],
    PETRONAS_GALLERY[3],
  ],
  'd1-afternoon': [
    PETRONAS_GALLERY[2],
    PETRONAS_GALLERY[0],
    PETRONAS_GALLERY[1],
    PETRONAS_GALLERY[4],
    PETRONAS_GALLERY[3],
  ],
  'd1-evening': [
    KL_HERITAGE_GALLERY[0],
    PETRONAS_GALLERY[2],
    PETRONAS_GALLERY[1],
    PETRONAS_GALLERY[0],
    KL_THEME_PARK_GALLERY[0],
  ],
  'd2-morning': PETRONAS_GALLERY,
  'd2-afternoon': KL_HERITAGE_GALLERY,
  'd2-evening': [
    KL_HERITAGE_GALLERY[0],
    KL_HERITAGE_GALLERY[1],
    PETRONAS_GALLERY[0],
    KL_HERITAGE_GALLERY[3],
    KL_HERITAGE_GALLERY[4],
  ],
  'd3-morning': KL_THEME_PARK_GALLERY,
  'd3-afternoon': [
    KL_THEME_PARK_GALLERY[0],
    PETRONAS_GALLERY[0],
    KL_HERITAGE_GALLERY[0],
    KL_THEME_PARK_GALLERY[1],
    KL_THEME_PARK_GALLERY[2],
  ],
  'd3-evening': [
    PETRONAS_GALLERY[2],
    PETRONAS_GALLERY[1],
    KL_HERITAGE_GALLERY[0],
    PETRONAS_GALLERY[0],
    KL_THEME_PARK_GALLERY[0],
  ],
  'd4-morning': [
    PETRONAS_GALLERY[2],
    GENTING_HIGHLAND_GALLERY[0],
    GENTING_HIGHLAND_GALLERY[1],
    PETRONAS_GALLERY[0],
    GENTING_HIGHLAND_GALLERY[4],
  ],
  'd4-afternoon': GENTING_HIGHLAND_GALLERY,
  'd4-evening': [
    GENTING_HIGHLAND_GALLERY[1],
    GENTING_HIGHLAND_GALLERY[0],
    GENTING_HIGHLAND_GALLERY[3],
    GENTING_HIGHLAND_GALLERY[2],
    GENTING_HIGHLAND_GALLERY[4],
  ],
  'd5-morning': [
    GENTING_HIGHLAND_GALLERY[1],
    GENTING_HIGHLAND_GALLERY[0],
    GENTING_HIGHLAND_GALLERY[4],
    GENTING_HIGHLAND_GALLERY[3],
    GENTING_HIGHLAND_GALLERY[2],
  ],
  'd5-afternoon': [
    GENTING_HIGHLAND_GALLERY[1],
    GENTING_HIGHLAND_GALLERY[3],
    GENTING_HIGHLAND_GALLERY[0],
    GENTING_HIGHLAND_GALLERY[2],
    GENTING_HIGHLAND_GALLERY[4],
  ],
  'd5-evening': [
    GENTING_HIGHLAND_GALLERY[3],
    GENTING_HIGHLAND_GALLERY[0],
    GENTING_HIGHLAND_GALLERY[1],
    GENTING_HIGHLAND_GALLERY[2],
    GENTING_HIGHLAND_GALLERY[4],
  ],
  'd6-morning': [
    LANGKAWI_SKYCAB_GALLERY[0],
    LANGKAWI_BEACH_GALLERY[0],
    GENTING_HIGHLAND_GALLERY[0],
    LANGKAWI_BEACH_GALLERY[1],
    LANGKAWI_NATURE_GALLERY[0],
  ],
  'd6-afternoon': LANGKAWI_BEACH_GALLERY,
  'd6-evening': [
    LANGKAWI_BEACH_GALLERY[0],
    LANGKAWI_BEACH_GALLERY[1],
    LANGKAWI_NATURE_GALLERY[0],
    LANGKAWI_SKYCAB_GALLERY[0],
    LANGKAWI_BEACH_GALLERY[4],
  ],
  'd7-morning': [
    LANGKAWI_SKYCAB_GALLERY[1],
    LANGKAWI_SKYCAB_GALLERY[0],
    LANGKAWI_SKYCAB_GALLERY[4],
    LANGKAWI_SKYCAB_GALLERY[2],
    LANGKAWI_SKYCAB_GALLERY[3],
  ],
  'd7-afternoon': LANGKAWI_SKYCAB_GALLERY,
  'd7-evening': LANGKAWI_BEACH_GALLERY,
  'd8-morning': LANGKAWI_NATURE_GALLERY,
  'd8-afternoon': [
    LANGKAWI_NATURE_GALLERY[0],
    LANGKAWI_BEACH_GALLERY[1],
    LANGKAWI_BEACH_GALLERY[0],
    LANGKAWI_SKYCAB_GALLERY[0],
    LANGKAWI_THEME_BACKUP(),
  ],
  'd8-evening': [
    LANGKAWI_BEACH_GALLERY[1],
    LANGKAWI_BEACH_GALLERY[0],
    LANGKAWI_NATURE_GALLERY[0],
    LANGKAWI_SKYCAB_GALLERY[0],
    LANGKAWI_BEACH_GALLERY[4],
  ],
  'd9-morning': LANGKAWI_BEACH_GALLERY,
  'd9-afternoon': [
    LANGKAWI_SKYCAB_GALLERY[0],
    LANGKAWI_BEACH_GALLERY[0],
    LANGKAWI_NATURE_GALLERY[0],
    LANGKAWI_BEACH_GALLERY[1],
    PETRONAS_GALLERY[1],
  ],
  'd9-evening': [
    PETRONAS_GALLERY[1],
    LANGKAWI_BEACH_GALLERY[0],
    GENTING_HIGHLAND_GALLERY[0],
    LANGKAWI_SKYCAB_GALLERY[0],
    PETRONAS_GALLERY[0],
  ],
};

function LANGKAWI_THEME_BACKUP(): GalleryImage {
  return {
    src: IMAGES.klThemePark,
    alt: 'Warm sunlit waters and tropical lagoon scenery',
    caption: 'Tropical afternoon swim & sun-drenched lagoon',
  };
}

const DESTINATION_FALLBACK: Record<DestinationId, GalleryImage[]> = {
  kl: PETRONAS_GALLERY,
  genting: GENTING_HIGHLAND_GALLERY,
  langkawi: LANGKAWI_BEACH_GALLERY,
};

export function getDayGallery(day: ItineraryDay): GalleryImage[] {
  const dayHero: GalleryImage = {
    src: day.heroImage,
    alt: day.heroAlt,
    caption: `Day ${day.dayNumber} · ${day.title}`,
  };
  const base = DESTINATION_FALLBACK[day.destination];
  const merged = [dayHero];
  const seen = new Set<string>([dayHero.src]);

  // Pull one highlight image from each slot on the day first for authentic variety
  for (const slot of day.slots) {
    const slotGallery = SLOT_GALLERIES[slot.id] ?? base;
    for (const candidate of slotGallery) {
      if (!seen.has(candidate.src) && merged.length < 5) {
        seen.add(candidate.src);
        merged.push({
          ...candidate,
          caption: `${slot.timeOfDay}: ${slot.placeName ?? slot.title}`,
        });
        break;
      }
    }
  }

  for (const candidate of base) {
    if (!seen.has(candidate.src) && merged.length < 5) {
      seen.add(candidate.src);
      merged.push(candidate);
    }
  }

  return merged;
}

export function getSlotGallery(
  slot: ScheduleSlot,
  destination: DestinationId
): GalleryImage[] {
  if (slot.gallery && slot.gallery.length >= 4) return slot.gallery;
  return SLOT_GALLERIES[slot.id] ?? DESTINATION_FALLBACK[destination];
}

export function getExperienceGallery(exp: ExperienceOption): GalleryImage[] {
  if (exp.gallery && exp.gallery.length >= 4) return exp.gallery;
  return EXPERIENCE_GALLERIES[exp.id] ?? PETRONAS_GALLERY;
}

export function getStayGallery(stay: StayOption): GalleryImage[] {
  if (stay.gallery && stay.gallery.length >= 4) return stay.gallery;
  return STAY_GALLERIES[stay.id] ?? DESTINATION_FALLBACK[stay.destination];
}

export function getTransitGallery(item: TransitItem): GalleryImage[] {
  if (item.gallery && item.gallery.length >= 4) return item.gallery;
  if (item.id === 'flight-main') {
    return [
      PETRONAS_GALLERY[1],
      LANGKAWI_SKYCAB_GALLERY[0],
      GENTING_HIGHLAND_GALLERY[0],
      LANGKAWI_BEACH_GALLERY[0],
      PETRONAS_GALLERY[0],
    ];
  }
  if (item.id === 'transit-kl-genting') {
    return GENTING_HIGHLAND_GALLERY;
  }
  return LANGKAWI_BEACH_GALLERY;
}
