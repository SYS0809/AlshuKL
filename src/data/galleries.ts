import type {
  DestinationId,
  ExperienceOption,
  GalleryImage,
  ScheduleSlot,
  StayOption,
  TransitItem,
} from '../types/trip';
import { IMAGES } from './tripData';

export interface LocationPhotoSpec {
  /** Unique registry key for global cross-activity deduplication */
  contextId: string;
  /** Primary exact location search query for Google Maps Places / Unsplash / Wikimedia */
  query: string;
  /** Secondary strictly same-location query if primary returns fewer than 3 photos */
  altQuery?: string;
  /** Optional coordinates to bias Google Maps Places Text Search accurately */
  lat?: number;
  lng?: number;
  /** Exclusive non-repeating local fallback photography (never duplicated across itinerary slots) */
  fallbackImages: GalleryImage[];
}

/* ── 29 Location-Specific Curated Fallback Photographs ───────────────────── */

const IMG_PETRONAS_SKYBRIDGE: GalleryImage = {
  src: IMAGES.petronasSkybridge,
  alt: 'Inside the Level 41 double-decker Skybridge of PETRONAS Twin Towers overlooking KLCC Park',
  caption: 'Level 41 Skybridge · PETRONAS Twin Towers',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_PETRONAS_OBS_DECK: GalleryImage = {
  src: IMAGES.petronasObservationDeck,
  alt: 'View from the 86th-floor Observation Deck inside PETRONAS Twin Towers toward the twin spire and KLCC Park',
  caption: '86th-Floor Observation Deck · Twin Spire View',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_PETRONAS_SPIRES_DAY: GalleryImage = {
  src: IMAGES.petronasSpiresDaylight,
  alt: 'Upward daylight architectural view of the PETRONAS Twin Towers stainless-steel spires and Skybridge from KLCC Park',
  caption: 'PETRONAS Twin Towers · Morning View from KLCC Park',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_PETRONAS_KLCC_DUSK: GalleryImage = {
  src: IMAGES.klHero,
  alt: 'PETRONAS Twin Towers illuminated at blue hour above the KLCC Park reflecting pool',
  caption: 'KLCC Twin Towers & Lake Symphony at Blue Hour',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_CENTRAL_MARKET: GalleryImage = {
  src: IMAGES.klHeritageMarket,
  alt: 'Central Market Art Deco blue facade and red lanterns along Kasturi Walk in Kuala Lumpur',
  caption: 'Central Market (Pasar Seni) & Kasturi Walk',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_KWAI_CHAI_HONG: GalleryImage = {
  src: IMAGES.kwaiChaiHong,
  alt: 'Kwai Chai Hong restored heritage mural lane with glowing red lanterns in Kuala Lumpur Chinatown',
  caption: 'Kwai Chai Hong · Restored Chinatown Heritage Alley',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_SALOMA_LINK_NIGHT: GalleryImage = {
  src: IMAGES.salomaLinkNight,
  alt: 'Illuminated Saloma Link pedestrian bridge glowing with gold and magenta LEDs toward the Kuala Lumpur skyline',
  caption: 'Saloma Link Bridge & Illuminated KL Night Skyline',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_BUKIT_BINTANG_NIGHT: GalleryImage = {
  src: IMAGES.bukitBintangNightlife,
  alt: 'Warm glowing lanterns and lively street-food tables along Jalan Alor in Bukit Bintang at dusk',
  caption: 'Jalan Alor & Bukit Bintang Street Dining',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_PAVILION_KL_NIGHT: GalleryImage = {
  src: IMAGES.pavilionBukitBintang,
  alt: 'Pavilion Kuala Lumpur illuminated crystal fountain plaza and Bukit Bintang boulevard at twilight',
  caption: 'Pavilion KL Crystal Fountain & Bukit Bintang Boulevard',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_BERJAYA_INDOOR_COASTER: GalleryImage = {
  src: IMAGES.berjayaIndoorCoaster,
  alt: 'Supersonic Odyssey indoor roller coaster looping inside Berjaya Times Square Theme Park atrium',
  caption: 'Berjaya Times Square · Supersonic Odyssey Indoor Coaster',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_SUNWAY_LAGOON: GalleryImage = {
  src: IMAGES.klThemePark,
  alt: 'Sunway Lagoon water slides, surf beach wave pool, and tropical palm lagoon',
  caption: 'Sunway Lagoon · Water Slides & Tropical Lagoon',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_SUNWAY_SUSPENSION_BRIDGE: GalleryImage = {
  src: IMAGES.sunwaySuspensionBridge,
  alt: 'Sunway Lagoon pedestrian suspension bridge spanning above turquoise pools, slides, and rocky waterfall cliffs',
  caption: 'Sunway Lagoon · Pedestrian Suspension Bridge',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_SUNWAY_SURF_BEACH: GalleryImage = {
  src: IMAGES.sunwaySurfBeach,
  alt: 'Sunway Lagoon Surf Beach wave pool with rolling turquoise waves, sandy umbrellas, and Kuala Lumpur skyline',
  caption: 'Sunway Lagoon · Surf Beach Wave Pool',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_KL_SUITE: GalleryImage = {
  src: IMAGES.klSuite,
  alt: 'Modern Kuala Lumpur high-rise hotel suite overlooking the city skyline',
  caption: 'Bukit Bintang High-Rise Skyline Suite',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_AWANA_SKYWAY: GalleryImage = {
  src: IMAGES.gentingClouds,
  alt: 'Awana SkyWay cable car gondola gliding over misty Genting Highlands rainforest canopy',
  caption: 'Awana SkyWay · Gondola Over Genting Cloud Forest',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_CHIN_SWEE_TEMPLE: GalleryImage = {
  src: IMAGES.chinSweeTemple,
  alt: 'Chin Swee Caves Temple nine-story red-and-gold pagoda perched on the misty forested cliffside of Genting Highlands',
  caption: 'Chin Swee Caves Temple · Nine-Story Cliffside Pagoda',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_GENTING_SKYWORLDS: GalleryImage = {
  src: IMAGES.gentingSkyworlds,
  alt: 'Genting SkyWorlds outdoor mountain rollercoasters framed by cool highland mist',
  caption: 'Genting SkyWorlds · Outdoor Mountain Theme Park',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_GENTING_SKYAVENUE_SKYTROPOLIS: GalleryImage = {
  src: IMAGES.gentingSkyavenueIndoor,
  alt: 'SkyAvenue dining balconies and Skytropolis indoor theme park atrium overlooking misty Genting mountains',
  caption: 'SkyAvenue Dining & Skytropolis Indoor Theme Park',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_LANGKAWI_ORIENTAL_VILLAGE: GalleryImage = {
  src: IMAGES.langkawiOrientalVillage,
  alt: 'Oriental Village tranquil green lake, arched wooden bridge, traditional Malay timber pavilions, and Mount Mat Cincang cable car behind',
  caption: 'Oriental Village · Foothill Lake & SkyCab Base',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_LANGKAWI_SKYCAB: GalleryImage = {
  src: IMAGES.langkawiSkycabGondola,
  alt: 'Langkawi SkyCab cable-car gondola ascending Mount Mat Cincang above Oriental Village and the Andaman Sea',
  caption: 'Langkawi SkyCab · Ascent Over Mount Mat Cincang',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_LANGKAWI_SKYBRIDGE: GalleryImage = {
  src: IMAGES.langkawiSkybridge,
  alt: 'Curved Langkawi SkyBridge suspended high over Mount Mat Cincang rainforest and turquoise Andaman Sea',
  caption: 'Langkawi SkyBridge · Mount Mat Cincang Panorama',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_KILIM_KAYAK: GalleryImage = {
  src: IMAGES.langkawiKayak,
  alt: 'Tandem kayak paddling through emerald Kilim Karst Geoforest mangrove channels in Langkawi',
  caption: 'Kilim Karst Geoforest · Guided Mangrove Kayaking',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_KILIM_BOAT: GalleryImage = {
  src: IMAGES.kilimMangroveBoat,
  alt: 'Wooden canopy tour boat cruising under a dramatic limestone sea-arch in Kilim Karst Geoforest Park',
  caption: 'Kilim Karst Geoforest · Limestone Sea-Arch Boat Tour',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_KILIM_EAGLES_RIVER: GalleryImage = {
  src: IMAGES.kilimEaglesRiver,
  alt: 'Emerald mangrove river winding past towering limestone karst cliffs with Brahminy kites soaring above Kilim Geoforest Park',
  caption: 'Kilim Karst Geoforest · Mangrove River & Soaring Eagles',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_SEVEN_WELLS: GalleryImage = {
  src: IMAGES.langkawiSevenWells,
  alt: 'Seven Wells Waterfall (Telaga Tujuh) cascading over smooth pale granite rock pools in Langkawi rainforest',
  caption: 'Seven Wells Waterfall (Telaga Tujuh) · Natural Rock Pools',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_LANGKAWI_BEACH_RESORT: GalleryImage = {
  src: IMAGES.langkawiBeachResort,
  alt: 'Palm-fringed beachfront resort pool, white loungers, and evening lanterns in Pantai Tengah, Langkawi',
  caption: 'Pantai Tengah Beachfront Resort Pool & Deck',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_LANGKAWI_COUPLES_SPA: GalleryImage = {
  src: IMAGES.langkawiCouplesSpa,
  alt: 'Open-air thatched tropical couples spa pavilion with linen massage beds and frangipani blossoms overlooking the Andaman Sea',
  caption: 'Pantai Tengah · Open-Air Andaman Sea Couples Spa',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_PANTAI_TENGAH_SUNSET: GalleryImage = {
  src: IMAGES.pantaiSunset,
  alt: 'Couple strolling along serene Pantai Tengah shoreline at golden sunset in Langkawi',
  caption: 'Pantai Tengah · Golden Sunset Shoreline',
  objectPosition: 'object-center',
  source: 'curated',
};

const IMG_LANGKAWI_CLIFF_DINNER: GalleryImage = {
  src: IMAGES.langkawiCliffDinner,
  alt: 'Open-air wooden cliffside restaurant deck with glowing lanterns overlooking the Andaman Sea at Pantai Tengah sunset',
  caption: 'The Cliff Restaurant · Headland Sunset Dining Deck',
  objectPosition: 'object-center',
  source: 'curated',
};

/* ── Pure Flight / Transfer Slots (No Photo Carousel Needed) ─────────────── */

const TRANSIT_ONLY_SLOT_IDS = new Set([
  'd1-morning',
  'd1-afternoon',
  'd4-morning',
  'd5-evening',
  'd6-morning',
  'd7-evening',
  'd9-afternoon',
  'd9-evening',
]);

/* ── Per-Slot Dynamic Location Search Config + Exclusive Fallbacks ─────────
 * Every fallback array across Days 1–9 is strictly disjoint (zero local files
 * shared between any two itinerary slots), and live Google Maps Places /
 * Unsplash / Wikimedia queries further guarantee unique, authentic photos per
 * activity with zero repetition across days.
 * ─────────────────────────────────────────────────────────────────────────── */

const SLOT_PHOTO_SPECS: Record<
  string,
  {
    query: string;
    altQuery?: string;
    fallbackImages: GalleryImage[];
  }
> = {
  // Day 1: Bukit Bintang & Jalan Alor
  'd1-evening': {
    query: 'Jalan Alor Kuala Lumpur night market',
    altQuery: 'Bukit Bintang Kuala Lumpur street',
    fallbackImages: [IMG_BUKIT_BINTANG_NIGHT, IMG_KL_SUITE],
  },

  // Day 2: PETRONAS, Central Market, Petaling Street & Saloma Link
  'd2-morning': {
    query: 'Petronas Twin Towers Kuala Lumpur',
    altQuery: 'KLCC Park Kuala Lumpur',
    fallbackImages: [
      IMG_PETRONAS_SKYBRIDGE,
      IMG_PETRONAS_OBS_DECK,
      IMG_PETRONAS_SPIRES_DAY,
    ],
  },
  'd2-afternoon': {
    query: 'Central Market Kuala Lumpur Pasar Seni',
    altQuery: 'Kasturi Walk Kuala Lumpur',
    fallbackImages: [IMG_CENTRAL_MARKET],
  },
  'd2-evening': {
    query: 'Saloma Link Kuala Lumpur',
    altQuery: 'Petaling Street Chinatown Kuala Lumpur',
    fallbackImages: [
      IMG_KWAI_CHAI_HONG,
      IMG_SALOMA_LINK_NIGHT,
      IMG_PETRONAS_KLCC_DUSK,
    ],
  },

  // Day 3: Berjaya Times Square, Sunway Lagoon & Pavilion KL
  'd3-morning': {
    query: 'Berjaya Times Square Theme Park Kuala Lumpur',
    altQuery: 'Berjaya Times Square Kuala Lumpur',
    fallbackImages: [IMG_BERJAYA_INDOOR_COASTER],
  },
  'd3-afternoon': {
    query: 'Sunway Lagoon Selangor',
    altQuery: 'Batu Caves Malaysia',
    fallbackImages: [
      IMG_SUNWAY_SURF_BEACH,
      IMG_SUNWAY_SUSPENSION_BRIDGE,
      IMG_SUNWAY_LAGOON,
    ],
  },
  'd3-evening': {
    query: 'Pavilion Kuala Lumpur',
    altQuery: 'Bukit Bintang Kuala Lumpur night',
    fallbackImages: [IMG_PAVILION_KL_NIGHT],
  },

  // Day 4: Awana SkyWay, Chin Swee Caves Temple & SkyAvenue
  'd4-afternoon': {
    query: 'Awana SkyWay Genting Highlands',
    altQuery: 'Chin Swee Caves Temple Genting',
    fallbackImages: [IMG_AWANA_SKYWAY, IMG_CHIN_SWEE_TEMPLE],
  },
  'd4-evening': {
    query: 'SkyAvenue Genting Highlands',
    altQuery: 'Resorts World Genting night',
    fallbackImages: [IMG_GENTING_SKYAVENUE_SKYTROPOLIS],
  },

  // Day 5: Genting SkyWorlds & Skytropolis
  'd5-morning': {
    query: 'Genting SkyWorlds Theme Park',
    altQuery: 'Genting Highlands Malaysia',
    fallbackImages: [IMG_GENTING_SKYWORLDS],
  },
  'd5-afternoon': {
    query: 'First World Plaza Genting Highlands',
    altQuery: 'Genting Highlands Premium Outlets',
    fallbackImages: [],
  },

  // Day 6: Pantai Tengah Beach Resort & Sunset
  'd6-afternoon': {
    query: 'Pantai Tengah beach Langkawi',
    altQuery: 'Langkawi beach resort pool',
    fallbackImages: [IMG_LANGKAWI_BEACH_RESORT],
  },
  'd6-evening': {
    query: 'Langkawi sunset beach Pantai Cenang',
    altQuery: 'Andaman Sea sunset Langkawi',
    fallbackImages: [IMG_PANTAI_TENGAH_SUNSET],
  },

  // Day 7: Oriental Village, SkyCab & Curved SkyBridge
  'd7-morning': {
    query: 'Oriental Village Langkawi',
    altQuery: 'Langkawi Cable Car SkyCab',
    fallbackImages: [IMG_LANGKAWI_ORIENTAL_VILLAGE, IMG_LANGKAWI_SKYCAB],
  },
  'd7-afternoon': {
    query: 'Langkawi Sky Bridge',
    altQuery: 'Gunung Mat Cincang Langkawi',
    fallbackImages: [IMG_LANGKAWI_SKYBRIDGE],
  },

  // Day 8: Kilim Geoforest, Seven Wells Waterfall / Spa & Farewell Sunset
  'd8-morning': {
    query: 'Kilim Karst Geoforest Park Langkawi',
    altQuery: 'Langkawi mangrove forest river',
    fallbackImages: [IMG_KILIM_KAYAK, IMG_KILIM_BOAT, IMG_KILIM_EAGLES_RIVER],
  },
  'd8-afternoon': {
    query: 'Telaga Tujuh Waterfall Langkawi',
    altQuery: 'Langkawi tropical rainforest waterfall',
    fallbackImages: [IMG_SEVEN_WELLS, IMG_LANGKAWI_COUPLES_SPA],
  },
  'd8-evening': {
    query: 'The Cliff Restaurant Langkawi',
    altQuery: 'Pantai Tengah Langkawi',
    fallbackImages: [IMG_LANGKAWI_CLIFF_DINNER],
  },

  // Day 9: Final Island Morning
  'd9-morning': {
    query: 'Tanjung Rhu Langkawi beach',
    altQuery: 'Langkawi island coastline morning',
    fallbackImages: [],
  },
};

/* ── Per-Stay Dynamic Location Search Config ─────────────────────────────── */

const STAY_PHOTO_SPECS: Record<
  string,
  {
    query: string;
    altQuery?: string;
    lat: number;
    lng: number;
    fallbackImages: GalleryImage[];
  }
> = {
  'kl-sleeping-lion': {
    query: 'Sleeping Lion Suites Kuala Lumpur',
    altQuery: 'Bukit Bintang Kuala Lumpur',
    lat: 3.1466,
    lng: 101.7113,
    fallbackImages: [IMG_KL_SUITE, IMG_BUKIT_BINTANG_NIGHT],
  },
  'kl-royce-residence': {
    query: 'Royce Residence Kuala Lumpur',
    altQuery: 'KLCC Park Kuala Lumpur',
    lat: 3.1605,
    lng: 101.7165,
    fallbackImages: [IMG_PETRONAS_KLCC_DUSK, IMG_SALOMA_LINK_NIGHT],
  },
  'genting-geo38': {
    query: 'Geo38 Premier Suites Genting Highlands',
    altQuery: 'Gohtong Jaya Genting Highlands',
    lat: 3.3945,
    lng: 101.7731,
    fallbackImages: [IMG_CHIN_SWEE_TEMPLE, IMG_AWANA_SKYWAY],
  },
  'genting-skyworlds-hotel': {
    query: 'Genting SkyWorlds Hotel',
    altQuery: 'Resorts World Genting Hotel',
    lat: 3.4227,
    lng: 101.7938,
    fallbackImages: [IMG_GENTING_SKYWORLDS, IMG_GENTING_SKYAVENUE_SKYTROPOLIS],
  },
  'langkawi-villa-molek': {
    query: 'Villa Molek Langkawi',
    altQuery: 'Pantai Tengah beach Langkawi',
    lat: 6.2768,
    lng: 99.7302,
    fallbackImages: [IMG_LANGKAWI_BEACH_RESORT, IMG_LANGKAWI_COUPLES_SPA],
  },
  'langkawi-aloft': {
    query: 'Aloft Langkawi Pantai Tengah',
    altQuery: 'Pantai Tengah Langkawi sunset',
    lat: 6.2752,
    lng: 99.7285,
    fallbackImages: [IMG_PANTAI_TENGAH_SUNSET, IMG_LANGKAWI_CLIFF_DINNER],
  },
};

/* ── Per-Experience Dynamic Location Search Config ───────────────────────── */

const EXPERIENCE_PHOTO_SPECS: Record<
  string,
  {
    query: string;
    altQuery?: string;
    lat: number;
    lng: number;
    fallbackImages: GalleryImage[];
  }
> = {
  petronas: {
    query: 'Petronas Twin Towers Kuala Lumpur',
    altQuery: 'Petronas Twin Towers Skybridge',
    lat: 3.1579,
    lng: 101.7116,
    fallbackImages: [
      IMG_PETRONAS_SKYBRIDGE,
      IMG_PETRONAS_OBS_DECK,
      IMG_PETRONAS_SPIRES_DAY,
    ],
  },
  central_market: {
    query: 'Central Market Kuala Lumpur',
    altQuery: 'Kasturi Walk Kuala Lumpur',
    lat: 3.1456,
    lng: 101.6956,
    fallbackImages: [IMG_CENTRAL_MARKET, IMG_KWAI_CHAI_HONG],
  },
  berjaya_park: {
    query: 'Berjaya Times Square Theme Park Kuala Lumpur',
    altQuery: 'Berjaya Times Square Kuala Lumpur',
    lat: 3.1422,
    lng: 101.7105,
    fallbackImages: [IMG_BERJAYA_INDOOR_COASTER],
  },
  sunway_lagoon: {
    query: 'Sunway Lagoon Selangor',
    altQuery: 'Sunway Lagoon Water Park Malaysia',
    lat: 3.0695,
    lng: 101.6068,
    fallbackImages: [
      IMG_SUNWAY_LAGOON,
      IMG_SUNWAY_SUSPENSION_BRIDGE,
      IMG_SUNWAY_SURF_BEACH,
    ],
  },
  awana_skyway: {
    query: 'Awana SkyWay Genting Highlands',
    altQuery: 'Chin Swee Caves Temple Genting',
    lat: 3.4083,
    lng: 101.7867,
    fallbackImages: [IMG_AWANA_SKYWAY, IMG_CHIN_SWEE_TEMPLE],
  },
  skyavenue: {
    query: 'SkyAvenue Genting Highlands',
    altQuery: 'Resorts World Genting',
    lat: 3.4234,
    lng: 101.7931,
    fallbackImages: [IMG_GENTING_SKYAVENUE_SKYTROPOLIS],
  },
  genting_skyworlds: {
    query: 'Genting SkyWorlds Theme Park',
    altQuery: 'Genting Highlands Malaysia',
    lat: 3.4214,
    lng: 101.7945,
    fallbackImages: [IMG_GENTING_SKYWORLDS],
  },
  genting_skytropolis: {
    query: 'Skytropolis Indoor Theme Park Genting',
    altQuery: 'First World Plaza Genting Highlands',
    lat: 3.4241,
    lng: 101.7959,
    fallbackImages: [IMG_GENTING_SKYAVENUE_SKYTROPOLIS],
  },
  genting_both: {
    query: 'Resorts World Genting Highlands',
    altQuery: 'Genting SkyWorlds Theme Park',
    lat: 3.423,
    lng: 101.793,
    fallbackImages: [IMG_GENTING_SKYWORLDS, IMG_AWANA_SKYWAY],
  },
  langkawi_private_skycab: {
    query: 'Langkawi Sky Bridge',
    altQuery: 'Mount Mat Cincang Langkawi',
    lat: 6.3863,
    lng: 99.6622,
    fallbackImages: [IMG_LANGKAWI_SKYBRIDGE],
  },
  langkawi_diy_skycab: {
    query: 'Oriental Village Langkawi',
    altQuery: 'Langkawi Cable Car SkyCab',
    lat: 6.3711,
    lng: 99.6716,
    fallbackImages: [IMG_LANGKAWI_ORIENTAL_VILLAGE, IMG_LANGKAWI_SKYCAB],
  },
  oriental_village: {
    query: 'Oriental Village Langkawi',
    altQuery: 'Langkawi Cable Car',
    lat: 6.3711,
    lng: 99.6716,
    fallbackImages: [IMG_LANGKAWI_ORIENTAL_VILLAGE],
  },
  langkawi_kayaking: {
    query: 'Kilim Karst Geoforest Park Langkawi',
    altQuery: 'Langkawi mangrove kayaking',
    lat: 6.4048,
    lng: 99.8585,
    fallbackImages: [IMG_KILIM_KAYAK, IMG_KILIM_EAGLES_RIVER],
  },
  langkawi_mangrove_boat: {
    query: 'Langkawi Mangrove Forest Kilim',
    altQuery: 'Kilim Geoforest Park Langkawi',
    lat: 6.4048,
    lng: 99.8585,
    fallbackImages: [IMG_KILIM_BOAT],
  },
};

const DESTINATION_LABELS: Record<DestinationId, string> = {
  kl: 'Kuala Lumpur Malaysia',
  genting: 'Genting Highlands Malaysia',
  langkawi: 'Langkawi Malaysia',
};

export function getSlotPhotoSpec(
  slot: ScheduleSlot,
  destination: DestinationId
): LocationPhotoSpec | null {
  if (TRANSIT_ONLY_SLOT_IDS.has(slot.id)) return null;

  const known = SLOT_PHOTO_SPECS[slot.id];
  if (known) {
    return {
      contextId: `slot:${slot.id}`,
      query: known.query,
      altQuery: known.altQuery,
      lat: slot.mapCoord?.lat,
      lng: slot.mapCoord?.lng,
      fallbackImages:
        slot.gallery && slot.gallery.length > 0
          ? slot.gallery
          : known.fallbackImages,
    };
  }

  // Custom user-added itinerary stops also get live location-matched carousels
  const locationLabel = (slot.placeName || slot.title).trim();
  if (!locationLabel) return null;

  return {
    contextId: `slot:${slot.id}`,
    query: `${locationLabel} ${DESTINATION_LABELS[destination]}`,
    altQuery: `${slot.title} ${DESTINATION_LABELS[destination]}`,
    lat: slot.mapCoord?.lat,
    lng: slot.mapCoord?.lng,
    fallbackImages: slot.gallery ?? [],
  };
}

export function getStayPhotoSpec(stay: StayOption): LocationPhotoSpec {
  const known = STAY_PHOTO_SPECS[stay.id];
  if (known) {
    return {
      contextId: `stay:${stay.id}`,
      query: known.query,
      altQuery: known.altQuery,
      lat: known.lat,
      lng: known.lng,
      fallbackImages:
        stay.gallery && stay.gallery.length > 0
          ? stay.gallery
          : known.fallbackImages,
    };
  }
  return {
    contextId: `stay:${stay.id}`,
    query: `${stay.name} ${stay.area}`,
    altQuery: stay.area,
    fallbackImages: stay.gallery ?? [],
  };
}

export function getExperiencePhotoSpec(
  exp: ExperienceOption
): LocationPhotoSpec {
  const known = EXPERIENCE_PHOTO_SPECS[exp.id];
  if (known) {
    return {
      contextId: `exp:${exp.id}`,
      query: known.query,
      altQuery: known.altQuery,
      lat: known.lat,
      lng: known.lng,
      fallbackImages:
        exp.gallery && exp.gallery.length > 0
          ? exp.gallery
          : known.fallbackImages,
    };
  }
  return {
    contextId: `exp:${exp.id}`,
    query: `${exp.name.replace(/^COMBO:\s*/i, '')} Malaysia`,
    fallbackImages: exp.gallery ?? [],
  };
}

export function getSlotGallery(
  slot: ScheduleSlot,
  destination: DestinationId
): GalleryImage[] {
  return getSlotPhotoSpec(slot, destination)?.fallbackImages ?? [];
}

export function getExperienceGallery(exp: ExperienceOption): GalleryImage[] {
  return getExperiencePhotoSpec(exp).fallbackImages;
}

export function getStayGallery(stay: StayOption): GalleryImage[] {
  return getStayPhotoSpec(stay).fallbackImages;
}

export function getTransitGallery(item: TransitItem): GalleryImage[] {
  if (item.gallery && item.gallery.length > 0) return item.gallery;
  return [];
}
