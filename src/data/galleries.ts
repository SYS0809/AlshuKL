import type {
  DestinationId,
  ExperienceOption,
  GalleryImage,
  ScheduleSlot,
  StayOption,
  TransitItem,
} from '../types/trip';
import { IMAGES } from './tripData';

/* ── Strict Location-Specific Photo Definitions ──────────────────────────── */

const IMG_PETRONAS_SKYBRIDGE: GalleryImage = {
  src: IMAGES.petronasSkybridge,
  alt: 'Inside the Level 41 double-decker Skybridge of PETRONAS Twin Towers overlooking KLCC Park',
  caption: 'Level 41 Skybridge · PETRONAS Twin Towers',
  objectPosition: 'object-center',
};

const IMG_PETRONAS_OBS_DECK: GalleryImage = {
  src: IMAGES.petronasObservationDeck,
  alt: 'View from the 86th-floor Observation Deck inside PETRONAS Twin Towers toward the twin spire and KLCC Park',
  caption: '86th-Floor Observation Deck · Twin Spire View',
  objectPosition: 'object-center',
};

const IMG_PETRONAS_SPIRES_DAY: GalleryImage = {
  src: IMAGES.petronasSpiresDaylight,
  alt: 'Upward daylight architectural view of the PETRONAS Twin Towers stainless-steel spires and Skybridge from KLCC Park',
  caption: 'PETRONAS Twin Towers · Morning View from KLCC Park',
  objectPosition: 'object-center',
};

const IMG_PETRONAS_KLCC_DUSK: GalleryImage = {
  src: IMAGES.klHero,
  alt: 'PETRONAS Twin Towers illuminated at blue hour above the KLCC Park reflecting pool',
  caption: 'KLCC Lake Symphony & Twin Towers at Blue Hour',
  objectPosition: 'object-center',
};

const IMG_CENTRAL_MARKET_CHINATOWN: GalleryImage = {
  src: IMAGES.klHeritageMarket,
  alt: 'Central Market Art Deco blue facade and red lanterns along Petaling Street in Kuala Lumpur',
  caption: 'Central Market (Pasar Seni) & Petaling Street',
  objectPosition: 'object-center',
};

const IMG_BUKIT_BINTANG_NIGHT: GalleryImage = {
  src: IMAGES.bukitBintangNightlife,
  alt: 'Warm glowing lanterns and lively street-food tables along Bukit Bintang and Jalan Alor at dusk',
  caption: 'Bukit Bintang & Jalan Alor · Evening Atmosphere',
  objectPosition: 'object-center',
};

const IMG_SUNWAY_LAGOON: GalleryImage = {
  src: IMAGES.klThemePark,
  alt: 'Sunway Lagoon water slides, surf beach wave pool, and tropical palm lagoon',
  caption: 'Sunway Lagoon · Water Slides & Wave Pool',
  objectPosition: 'object-center',
};

const IMG_KL_SUITE: GalleryImage = {
  src: IMAGES.klSuite,
  alt: 'Modern Kuala Lumpur high-rise hotel suite overlooking the city skyline',
  caption: 'Kuala Lumpur Skyline Suite Interior',
  objectPosition: 'object-center',
};

const IMG_AWANA_SKYWAY: GalleryImage = {
  src: IMAGES.gentingClouds,
  alt: 'Awana SkyWay cable car gondola gliding over misty Genting Highlands rainforest canopy',
  caption: 'Awana SkyWay · Gondola Over Genting Cloud Forest',
  objectPosition: 'object-center',
};

const IMG_GENTING_SKYWORLDS: GalleryImage = {
  src: IMAGES.gentingSkyworlds,
  alt: 'Genting SkyWorlds outdoor mountain rollercoasters and Chin Swee cliffside pagoda in mist',
  caption: 'Genting SkyWorlds & Chin Swee Highland Ridge',
  objectPosition: 'object-center',
};

const IMG_GENTING_SKYAVENUE_SKYTROPOLIS: GalleryImage = {
  src: IMAGES.gentingSkyavenueIndoor,
  alt: 'SkyAvenue dining balconies and Skytropolis indoor theme park atrium at Resorts World Genting Highlands',
  caption: 'SkyAvenue & Skytropolis Indoor Theme Park',
  objectPosition: 'object-center',
};

const IMG_LANGKAWI_SKYCAB: GalleryImage = {
  src: IMAGES.langkawiSkycabGondola,
  alt: 'Langkawi SkyCab cable-car gondola ascending Mount Mat Cincang above Oriental Village and the Andaman Sea',
  caption: 'Langkawi SkyCab · Ascent Above Oriental Village',
  objectPosition: 'object-center',
};

const IMG_LANGKAWI_SKYBRIDGE: GalleryImage = {
  src: IMAGES.langkawiSkybridge,
  alt: 'Curved Langkawi SkyBridge suspended high over Mount Mat Cincang rainforest and turquoise Andaman Sea',
  caption: 'Langkawi SkyBridge · Mount Mat Cincang Panorama',
  objectPosition: 'object-center',
};

const IMG_KILIM_MANGROVE: GalleryImage = {
  src: IMAGES.langkawiKayak,
  alt: 'Tandem kayak paddling through emerald Kilim Karst Geoforest mangrove channels in Langkawi',
  caption: 'Kilim Karst Geoforest · Mangrove Channels & Cliffs',
  objectPosition: 'object-center',
};

const IMG_SEVEN_WELLS: GalleryImage = {
  src: IMAGES.langkawiSevenWells,
  alt: 'Seven Wells Waterfall (Telaga Tujuh) cascading over smooth pale granite rock pools in Langkawi rainforest',
  caption: 'Seven Wells Waterfall (Telaga Tujuh) · Natural Rock Pools',
  objectPosition: 'object-center',
};

const IMG_LANGKAWI_BEACH_RESORT: GalleryImage = {
  src: IMAGES.langkawiBeachResort,
  alt: 'Palm-fringed beachfront resort pool, white loungers, and evening lanterns in Pantai Tengah, Langkawi',
  caption: 'Pantai Tengah Beachfront Resort Pool & Deck',
  objectPosition: 'object-center',
};

const IMG_PANTAI_TENGAH_SUNSET: GalleryImage = {
  src: IMAGES.pantaiSunset,
  alt: 'Couple strolling along serene Pantai Tengah shoreline at golden sunset in Langkawi',
  caption: 'Pantai Tengah · Golden Sunset Shoreline',
  objectPosition: 'object-center',
};

/* ── Strict Per-Place Galleries (Zero Cross-Location Padding) ────────────── */

const PETRONAS_ONLY: GalleryImage[] = [
  IMG_PETRONAS_SKYBRIDGE,
  IMG_PETRONAS_OBS_DECK,
  IMG_PETRONAS_SPIRES_DAY,
  IMG_PETRONAS_KLCC_DUSK,
];

const EXPERIENCE_GALLERIES: Record<string, GalleryImage[]> = {
  petronas: PETRONAS_ONLY,
  central_market: [IMG_CENTRAL_MARKET_CHINATOWN],
  berjaya_park: [
    {
      ...IMG_BUKIT_BINTANG_NIGHT,
      caption: 'Bukit Bintang District · Home of Berjaya Times Square',
    },
  ],
  sunway_lagoon: [IMG_SUNWAY_LAGOON],
  awana_skyway: [
    IMG_AWANA_SKYWAY,
    {
      ...IMG_GENTING_SKYWORLDS,
      caption: 'Chin Swee Caves Temple & Genting Ridge in Mist',
    },
  ],
  skyavenue: [IMG_GENTING_SKYAVENUE_SKYTROPOLIS],
  genting_skyworlds: [IMG_GENTING_SKYWORLDS, IMG_AWANA_SKYWAY],
  genting_skytropolis: [IMG_GENTING_SKYAVENUE_SKYTROPOLIS],
  genting_both: [
    IMG_GENTING_SKYWORLDS,
    IMG_GENTING_SKYAVENUE_SKYTROPOLIS,
    IMG_AWANA_SKYWAY,
  ],
  langkawi_private_skycab: [IMG_LANGKAWI_SKYCAB, IMG_LANGKAWI_SKYBRIDGE],
  langkawi_diy_skycab: [IMG_LANGKAWI_SKYCAB, IMG_LANGKAWI_SKYBRIDGE],
  oriental_village: [
    {
      ...IMG_LANGKAWI_SKYCAB,
      caption: 'Oriental Village Lakeside Base & SkyCab Station',
    },
  ],
  langkawi_kayaking: [IMG_KILIM_MANGROVE],
  langkawi_mangrove_boat: [
    {
      ...IMG_KILIM_MANGROVE,
      caption: 'Kilim Geoforest Limestone Cliffs & Emerald Waterways',
    },
  ],
};

const STAY_GALLERIES: Record<string, GalleryImage[]> = {
  'kl-sleeping-lion': [
    {
      ...IMG_KL_SUITE,
      caption: 'Modern High-Rise Room · Bukit Bintang',
    },
    {
      ...IMG_BUKIT_BINTANG_NIGHT,
      caption: 'Steps to Jalan Alor & Bukit Bintang Dining',
    },
  ],
  'kl-royce-residence': [
    {
      ...IMG_KL_SUITE,
      caption: 'KLCC Suite with Floor-to-Ceiling Skyline Views',
    },
    IMG_PETRONAS_KLCC_DUSK,
    IMG_PETRONAS_SPIRES_DAY,
  ],
  'genting-geo38': [
    {
      ...IMG_AWANA_SKYWAY,
      caption: 'Gohtong Jaya & Awana SkyWay Valley Access',
    },
    {
      ...IMG_GENTING_SKYAVENUE_SKYTROPOLIS,
      caption: '10-Minute Gondola Up to SkyAvenue & Skytropolis',
    },
  ],
  'genting-skyworlds-hotel': [
    {
      ...IMG_GENTING_SKYWORLDS,
      caption: 'Walk Directly Out to Genting SkyWorlds Gates',
    },
    IMG_GENTING_SKYAVENUE_SKYTROPOLIS,
    IMG_AWANA_SKYWAY,
  ],
  'langkawi-villa-molek': [
    {
      ...IMG_LANGKAWI_BEACH_RESORT,
      caption: 'Boutique Pool & Lantern-Lit Deck · Pantai Tengah',
    },
    IMG_PANTAI_TENGAH_SUNSET,
  ],
  'langkawi-aloft': [
    {
      ...IMG_PANTAI_TENGAH_SUNSET,
      caption: 'Pantai Tengah Beachfront Sunset Views',
    },
    {
      ...IMG_LANGKAWI_BEACH_RESORT,
      caption: 'Sea-View Resort Pool & Loungers · Pantai Tengah',
    },
  ],
};

/* Pure flight, airport, and highway transfer slots intentionally map to []
   so they never display unrelated attraction photos. */
const SLOT_GALLERIES: Record<string, GalleryImage[]> = {
  // Day 1: Arrival & First Evening in KL
  'd1-morning': [],
  'd1-afternoon': [],
  'd1-evening': [
    IMG_BUKIT_BINTANG_NIGHT,
    {
      ...IMG_KL_SUITE,
      caption: 'Evening Check-In · Kuala Lumpur Hotel',
    },
  ],

  // Day 2: PETRONAS & Heritage KL
  'd2-morning': PETRONAS_ONLY,
  'd2-afternoon': [
    {
      ...IMG_CENTRAL_MARKET_CHINATOWN,
      caption: 'Central Market (Pasar Seni) & Kasturi Walk',
    },
  ],
  'd2-evening': [
    {
      ...IMG_PETRONAS_KLCC_DUSK,
      caption: 'KLCC Lake Symphony Fountain & Twin Towers at Night',
    },
    {
      ...IMG_CENTRAL_MARKET_CHINATOWN,
      caption: 'Petaling Street Red Lanterns & Chinatown Lanes',
    },
  ],

  // Day 3: KL Theme Parks & Bukit Bintang
  'd3-morning': [IMG_SUNWAY_LAGOON],
  'd3-afternoon': [],
  'd3-evening': [
    {
      ...IMG_BUKIT_BINTANG_NIGHT,
      caption: 'Bukit Bintang Evening Dining & City Lights',
    },
    {
      ...IMG_PETRONAS_KLCC_DUSK,
      caption: 'Kuala Lumpur Night Skyline Toast',
    },
  ],

  // Day 4: Ascend to Genting Highlands
  'd4-morning': [],
  'd4-afternoon': [
    IMG_AWANA_SKYWAY,
    {
      ...IMG_GENTING_SKYWORLDS,
      caption: 'Chin Swee Cliffside Pagoda & Highland Mist',
    },
  ],
  'd4-evening': [
    {
      ...IMG_GENTING_SKYAVENUE_SKYTROPOLIS,
      caption: 'SkyAvenue Highland Dining & Atrium Lights',
    },
  ],

  // Day 5: Genting Theme Parks
  'd5-morning': [IMG_GENTING_SKYWORLDS, IMG_AWANA_SKYWAY],
  'd5-afternoon': [
    {
      ...IMG_GENTING_SKYAVENUE_SKYTROPOLIS,
      caption: 'Skytropolis Indoor Theme Park Rides & Atrium',
    },
  ],
  'd5-evening': [],

  // Day 6: Fly to Langkawi & Pantai Tengah Sunset
  'd6-morning': [],
  'd6-afternoon': [IMG_LANGKAWI_BEACH_RESORT],
  'd6-evening': [IMG_PANTAI_TENGAH_SUNSET],

  // Day 7: SkyCab, SkyBridge & Oriental Village
  'd7-morning': [IMG_LANGKAWI_SKYCAB],
  'd7-afternoon': [IMG_LANGKAWI_SKYBRIDGE],
  'd7-evening': [
    {
      ...IMG_LANGKAWI_BEACH_RESORT,
      caption: 'Evening Pool Unwind Back at Pantai Tengah Resort',
    },
  ],

  // Day 8: Mangrove Nature, Seven Wells & Farewell Sunset
  'd8-morning': [IMG_KILIM_MANGROVE],
  'd8-afternoon': [IMG_SEVEN_WELLS],
  'd8-evening': [
    {
      ...IMG_PANTAI_TENGAH_SUNSET,
      caption: 'Final Langkawi Golden Sunset at Pantai Tengah',
    },
    {
      ...IMG_LANGKAWI_BEACH_RESORT,
      caption: 'Lantern-Lit Seaside Farewell Dinner',
    },
  ],

  // Day 9: Final Morning & Return Home
  'd9-morning': [
    {
      ...IMG_LANGKAWI_BEACH_RESORT,
      caption: 'Unhurried Final Pool & Coffee Morning',
    },
    {
      ...IMG_PANTAI_TENGAH_SUNSET,
      caption: 'Last Walk Along Pantai Tengah Shoreline',
    },
  ],
  'd9-afternoon': [],
  'd9-evening': [],
};

export function getSlotGallery(
  slot: ScheduleSlot,
  _destination: DestinationId
): GalleryImage[] {
  if (slot.gallery && slot.gallery.length > 0) return slot.gallery;
  return SLOT_GALLERIES[slot.id] ?? [];
}

export function getExperienceGallery(exp: ExperienceOption): GalleryImage[] {
  if (exp.gallery && exp.gallery.length > 0) return exp.gallery;
  return EXPERIENCE_GALLERIES[exp.id] ?? [];
}

export function getStayGallery(stay: StayOption): GalleryImage[] {
  if (stay.gallery && stay.gallery.length > 0) return stay.gallery;
  return STAY_GALLERIES[stay.id] ?? [];
}

export function getTransitGallery(item: TransitItem): GalleryImage[] {
  if (item.gallery && item.gallery.length > 0) return item.gallery;
  return [];
}
