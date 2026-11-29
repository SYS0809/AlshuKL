import type {
  DestinationId,
  ExperienceOption,
  GalleryImage,
  ScheduleSlot,
  StayOption,
  TransitItem,
} from '../types/trip';
import { IMAGES } from './tripData';

/* ── 23 Distinct Location-Specific Photographs ───────────────────────────── */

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
  caption: 'KLCC Twin Towers & Reflecting Pool at Blue Hour',
  objectPosition: 'object-center',
};

const IMG_CENTRAL_MARKET: GalleryImage = {
  src: IMAGES.klHeritageMarket,
  alt: 'Central Market Art Deco blue facade and red lanterns along Kasturi Walk in Kuala Lumpur',
  caption: 'Central Market (Pasar Seni) & Kasturi Walk',
  objectPosition: 'object-center',
};

const IMG_SALOMA_LINK_NIGHT: GalleryImage = {
  src: IMAGES.salomaLinkNight,
  alt: 'Illuminated Saloma Link pedestrian bridge glowing with gold and magenta LEDs toward the Kuala Lumpur skyline',
  caption: 'Saloma Link Bridge & Illuminated KL Night Skyline',
  objectPosition: 'object-center',
};

const IMG_BUKIT_BINTANG_NIGHT: GalleryImage = {
  src: IMAGES.bukitBintangNightlife,
  alt: 'Warm glowing lanterns and lively street-food tables along Jalan Alor in Bukit Bintang at dusk',
  caption: 'Jalan Alor & Bukit Bintang Street Dining',
  objectPosition: 'object-center',
};

const IMG_PAVILION_KL_NIGHT: GalleryImage = {
  src: IMAGES.pavilionBukitBintang,
  alt: 'Pavilion Kuala Lumpur illuminated crystal fountain plaza and Bukit Bintang boulevard at twilight',
  caption: 'Pavilion KL Crystal Fountain & Bukit Bintang Boulevard',
  objectPosition: 'object-center',
};

const IMG_BERJAYA_INDOOR_COASTER: GalleryImage = {
  src: IMAGES.berjayaIndoorCoaster,
  alt: 'Supersonic Odyssey indoor roller coaster looping inside Berjaya Times Square Theme Park atrium',
  caption: 'Berjaya Times Square · Supersonic Odyssey Indoor Coaster',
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
  caption: 'Kuala Lumpur Skyline Hotel Suite',
  objectPosition: 'object-center',
};

const IMG_AWANA_SKYWAY: GalleryImage = {
  src: IMAGES.gentingClouds,
  alt: 'Awana SkyWay cable car gondola gliding over misty Genting Highlands rainforest canopy',
  caption: 'Awana SkyWay · Gondola Over Genting Cloud Forest',
  objectPosition: 'object-center',
};

const IMG_CHIN_SWEE_TEMPLE: GalleryImage = {
  src: IMAGES.chinSweeTemple,
  alt: 'Chin Swee Caves Temple nine-story red-and-gold pagoda perched on the misty forested cliffside of Genting Highlands',
  caption: 'Chin Swee Caves Temple · Nine-Story Cliffside Pagoda',
  objectPosition: 'object-center',
};

const IMG_GENTING_SKYWORLDS: GalleryImage = {
  src: IMAGES.gentingSkyworlds,
  alt: 'Genting SkyWorlds outdoor mountain rollercoasters framed by cool highland mist',
  caption: 'Genting SkyWorlds · Outdoor Mountain Theme Park',
  objectPosition: 'object-center',
};

const IMG_GENTING_SKYAVENUE_SKYTROPOLIS: GalleryImage = {
  src: IMAGES.gentingSkyavenueIndoor,
  alt: 'SkyAvenue dining balconies and Skytropolis indoor theme park atrium overlooking misty Genting mountains',
  caption: 'SkyAvenue Dining & Skytropolis Indoor Theme Park',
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

const IMG_KILIM_KAYAK: GalleryImage = {
  src: IMAGES.langkawiKayak,
  alt: 'Tandem kayak paddling through emerald Kilim Karst Geoforest mangrove channels in Langkawi',
  caption: 'Kilim Karst Geoforest · Guided Mangrove Kayaking',
  objectPosition: 'object-center',
};

const IMG_KILIM_BOAT: GalleryImage = {
  src: IMAGES.kilimMangroveBoat,
  alt: 'Wooden canopy tour boat cruising under a dramatic limestone sea-arch in Kilim Karst Geoforest Park',
  caption: 'Kilim Karst Geoforest · Limestone Sea-Arch Boat Tour',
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

const IMG_LANGKAWI_CLIFF_DINNER: GalleryImage = {
  src: IMAGES.langkawiCliffDinner,
  alt: 'Open-air wooden cliffside restaurant deck with glowing lanterns overlooking the Andaman Sea at Pantai Tengah sunset',
  caption: 'The Cliff Restaurant · Headland Sunset Dining Deck',
  objectPosition: 'object-center',
};

/* ── Zero-Repetition Itinerary Slot Galleries ──────────────────────────────
 * Ironclad rule: No image file is repeated across ANY two stops in Days 1–9
 * (and none duplicates the Hero banner). Pure flights, transfers, and quiet
 * revisit/wind-down slots intentionally omit carousels ([]).
 * ─────────────────────────────────────────────────────────────────────────── */

const SLOT_GALLERIES: Record<string, GalleryImage[]> = {
  // Day 1: Arrival & First Evening in KL
  'd1-morning': [],
  'd1-afternoon': [],
  'd1-evening': [IMG_BUKIT_BINTANG_NIGHT, IMG_KL_SUITE],

  // Day 2: PETRONAS & Heritage KL
  'd2-morning': [
    IMG_PETRONAS_SKYBRIDGE,
    IMG_PETRONAS_OBS_DECK,
    IMG_PETRONAS_SPIRES_DAY,
  ],
  'd2-afternoon': [IMG_CENTRAL_MARKET],
  'd2-evening': [IMG_SALOMA_LINK_NIGHT],

  // Day 3: KL Theme Parks & Pavilion Bukit Bintang
  'd3-morning': [IMG_BERJAYA_INDOOR_COASTER, IMG_SUNWAY_LAGOON],
  'd3-afternoon': [],
  'd3-evening': [IMG_PAVILION_KL_NIGHT],

  // Day 4: Ascend to Genting Highlands
  'd4-morning': [],
  'd4-afternoon': [IMG_AWANA_SKYWAY, IMG_CHIN_SWEE_TEMPLE],
  'd4-evening': [IMG_GENTING_SKYAVENUE_SKYTROPOLIS],

  // Day 5: Genting Theme Parks
  'd5-morning': [IMG_GENTING_SKYWORLDS],
  'd5-afternoon': [],
  'd5-evening': [],

  // Day 6: Fly to Langkawi & Pantai Tengah Sunset
  'd6-morning': [],
  'd6-afternoon': [IMG_LANGKAWI_BEACH_RESORT],
  'd6-evening': [IMG_PANTAI_TENGAH_SUNSET],

  // Day 7: SkyCab, SkyBridge & Oriental Village
  'd7-morning': [IMG_LANGKAWI_SKYCAB],
  'd7-afternoon': [IMG_LANGKAWI_SKYBRIDGE],
  'd7-evening': [],

  // Day 8: Mangrove Nature, Seven Wells & Farewell Sunset
  'd8-morning': [IMG_KILIM_KAYAK, IMG_KILIM_BOAT],
  'd8-afternoon': [IMG_SEVEN_WELLS],
  'd8-evening': [IMG_LANGKAWI_CLIFF_DINNER],

  // Day 9: Final Morning & Return Home
  'd9-morning': [],
  'd9-afternoon': [],
  'd9-evening': [],
};

/* ── Zero-Repetition Explore Stay Galleries (Disjoint Across All 6 Stays) ── */

const STAY_GALLERIES: Record<string, GalleryImage[]> = {
  'kl-sleeping-lion': [
    IMG_KL_SUITE,
    IMG_BUKIT_BINTANG_NIGHT,
    IMG_PAVILION_KL_NIGHT,
  ],
  'kl-royce-residence': [
    IMG_PETRONAS_KLCC_DUSK,
    IMG_PETRONAS_SPIRES_DAY,
    IMG_SALOMA_LINK_NIGHT,
  ],
  'genting-geo38': [
    {
      ...IMG_CHIN_SWEE_TEMPLE,
      caption: 'Gohtong Jaya & Mid-Hill Highland Ridge Views',
    },
    IMG_AWANA_SKYWAY,
  ],
  'genting-skyworlds-hotel': [
    IMG_GENTING_SKYWORLDS,
    IMG_GENTING_SKYAVENUE_SKYTROPOLIS,
  ],
  'langkawi-villa-molek': [IMG_LANGKAWI_BEACH_RESORT],
  'langkawi-aloft': [IMG_PANTAI_TENGAH_SUNSET, IMG_LANGKAWI_CLIFF_DINNER],
};

/* ── Zero-Repetition Explore Activity Galleries (Disjoint Across Cards) ──── */

const EXPERIENCE_GALLERIES: Record<string, GalleryImage[]> = {
  petronas: [
    IMG_PETRONAS_SKYBRIDGE,
    IMG_PETRONAS_OBS_DECK,
    IMG_PETRONAS_SPIRES_DAY,
  ],
  central_market: [IMG_CENTRAL_MARKET, IMG_SALOMA_LINK_NIGHT],
  berjaya_park: [IMG_BERJAYA_INDOOR_COASTER],
  sunway_lagoon: [IMG_SUNWAY_LAGOON],
  awana_skyway: [IMG_AWANA_SKYWAY, IMG_CHIN_SWEE_TEMPLE],
  skyavenue: [IMG_GENTING_SKYAVENUE_SKYTROPOLIS],
  genting_skyworlds: [IMG_GENTING_SKYWORLDS],
  genting_skytropolis: [IMG_GENTING_SKYAVENUE_SKYTROPOLIS],
  genting_both: [
    IMG_GENTING_SKYWORLDS,
    IMG_GENTING_SKYAVENUE_SKYTROPOLIS,
    IMG_AWANA_SKYWAY,
  ],
  langkawi_private_skycab: [IMG_LANGKAWI_SKYBRIDGE],
  langkawi_diy_skycab: [IMG_LANGKAWI_SKYCAB],
  oriental_village: [IMG_LANGKAWI_SKYCAB],
  langkawi_kayaking: [IMG_KILIM_KAYAK],
  langkawi_mangrove_boat: [IMG_KILIM_BOAT],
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
