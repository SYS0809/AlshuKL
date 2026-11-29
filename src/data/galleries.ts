import type {
  DestinationId,
  ExperienceOption,
  GalleryImage,
  ScheduleSlot,
  StayOption,
  TransitItem,
} from '../types/trip';
import { IMAGES } from './tripData';

/* ── 29 Location-Specific Photographs ────────────────────────────────────── */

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
  caption: 'KLCC Twin Towers & Lake Symphony at Blue Hour',
  objectPosition: 'object-center',
};

const IMG_CENTRAL_MARKET: GalleryImage = {
  src: IMAGES.klHeritageMarket,
  alt: 'Central Market Art Deco blue facade and red lanterns along Kasturi Walk in Kuala Lumpur',
  caption: 'Central Market (Pasar Seni) & Kasturi Walk',
  objectPosition: 'object-center',
};

const IMG_KWAI_CHAI_HONG: GalleryImage = {
  src: IMAGES.kwaiChaiHong,
  alt: 'Kwai Chai Hong restored heritage mural lane with glowing red lanterns in Kuala Lumpur Chinatown',
  caption: 'Kwai Chai Hong · Restored Chinatown Heritage Alley',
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
  caption: 'Sunway Lagoon · Water Slides & Tropical Lagoon',
  objectPosition: 'object-center',
};

const IMG_SUNWAY_SUSPENSION_BRIDGE: GalleryImage = {
  src: IMAGES.sunwaySuspensionBridge,
  alt: 'Sunway Lagoon pedestrian suspension bridge spanning above turquoise pools, slides, and rocky waterfall cliffs',
  caption: 'Sunway Lagoon · Pedestrian Suspension Bridge',
  objectPosition: 'object-center',
};

const IMG_SUNWAY_SURF_BEACH: GalleryImage = {
  src: IMAGES.sunwaySurfBeach,
  alt: 'Sunway Lagoon Surf Beach wave pool with rolling turquoise waves, sandy umbrellas, and Kuala Lumpur skyline',
  caption: 'Sunway Lagoon · Surf Beach Wave Pool',
  objectPosition: 'object-center',
};

const IMG_KL_SUITE: GalleryImage = {
  src: IMAGES.klSuite,
  alt: 'Modern Kuala Lumpur high-rise hotel suite overlooking the city skyline',
  caption: 'Bukit Bintang High-Rise Skyline Suite',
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

const IMG_LANGKAWI_ORIENTAL_VILLAGE: GalleryImage = {
  src: IMAGES.langkawiOrientalVillage,
  alt: 'Oriental Village tranquil green lake, arched wooden bridge, traditional Malay timber pavilions, and Mount Mat Cincang cable car behind',
  caption: 'Oriental Village · Foothill Lake & SkyCab Base',
  objectPosition: 'object-center',
};

const IMG_LANGKAWI_SKYCAB: GalleryImage = {
  src: IMAGES.langkawiSkycabGondola,
  alt: 'Langkawi SkyCab cable-car gondola ascending Mount Mat Cincang above Oriental Village and the Andaman Sea',
  caption: 'Langkawi SkyCab · Ascent Over Mount Mat Cincang',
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

const IMG_KILIM_EAGLES_RIVER: GalleryImage = {
  src: IMAGES.kilimEaglesRiver,
  alt: 'Emerald mangrove river winding past towering limestone karst cliffs with Brahminy kites soaring above Kilim Geoforest Park',
  caption: 'Kilim Karst Geoforest · Mangrove River & Soaring Eagles',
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

const IMG_LANGKAWI_COUPLES_SPA: GalleryImage = {
  src: IMAGES.langkawiCouplesSpa,
  alt: 'Open-air thatched tropical couples spa pavilion with linen massage beds and frangipani blossoms overlooking the Andaman Sea',
  caption: 'Pantai Tengah · Open-Air Andaman Sea Couples Spa',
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

/* ── Location-Aligned Multi-Image Slot Galleries (3–4 Photos Per Carousel) ──
 * Every rendered carousel carries 3–4 photographs strictly aligned to that
 * stop's exact neighborhood or attraction, with a unique lead image per stop
 * within every day. Pure flight & highway transfer rows omit carousels ([]).
 * ─────────────────────────────────────────────────────────────────────────── */

const SLOT_GALLERIES: Record<string, GalleryImage[]> = {
  // Day 1: Arrival & First Evening in Bukit Bintang, KL
  'd1-morning': [],
  'd1-afternoon': [],
  'd1-evening': [
    IMG_BUKIT_BINTANG_NIGHT,
    IMG_KL_SUITE,
    IMG_PAVILION_KL_NIGHT,
  ],

  // Day 2: PETRONAS Twin Towers, Central Market & Chinatown Night Walk
  'd2-morning': [
    IMG_PETRONAS_SKYBRIDGE,
    IMG_PETRONAS_OBS_DECK,
    IMG_PETRONAS_SPIRES_DAY,
    IMG_PETRONAS_KLCC_DUSK,
  ],
  'd2-afternoon': [
    IMG_CENTRAL_MARKET,
    {
      ...IMG_KWAI_CHAI_HONG,
      caption: 'Nearby Chinatown Heritage Lanes & Shophouse Cafes',
    },
    {
      ...IMG_SALOMA_LINK_NIGHT,
      caption: 'KL Heritage Quarter Pedestrian Link',
    },
  ],
  'd2-evening': [
    IMG_KWAI_CHAI_HONG,
    IMG_SALOMA_LINK_NIGHT,
    {
      ...IMG_PETRONAS_KLCC_DUSK,
      caption: 'KLCC Lake Symphony Fountains & Illuminated Spires',
    },
    {
      ...IMG_CENTRAL_MARKET,
      caption: 'Evening Lantern Walk Along Kasturi Promenade',
    },
  ],

  // Day 3: KL Theme Parks & Pavilion Bukit Bintang
  'd3-morning': [
    IMG_BERJAYA_INDOOR_COASTER,
    IMG_SUNWAY_LAGOON,
    IMG_SUNWAY_SUSPENSION_BRIDGE,
    IMG_SUNWAY_SURF_BEACH,
  ],
  'd3-afternoon': [
    IMG_SUNWAY_SURF_BEACH,
    IMG_SUNWAY_SUSPENSION_BRIDGE,
    IMG_SUNWAY_LAGOON,
  ],
  'd3-evening': [
    IMG_PAVILION_KL_NIGHT,
    IMG_BUKIT_BINTANG_NIGHT,
    {
      ...IMG_KL_SUITE,
      caption: 'Bukit Bintang High-Rise Skyline Views at Night',
    },
  ],

  // Day 4: Ascend to Genting Highlands
  'd4-morning': [],
  'd4-afternoon': [
    IMG_AWANA_SKYWAY,
    IMG_CHIN_SWEE_TEMPLE,
    {
      ...IMG_GENTING_SKYAVENUE_SKYTROPOLIS,
      caption: 'SkyAvenue Summit Arrival Station (6,000 ft)',
    },
  ],
  'd4-evening': [
    IMG_GENTING_SKYAVENUE_SKYTROPOLIS,
    {
      ...IMG_GENTING_SKYWORLDS,
      caption: 'Resorts World Genting Cool Mountain Promenade',
    },
    {
      ...IMG_CHIN_SWEE_TEMPLE,
      caption: 'Misty Genting Highland Ridge & Pagoda Overlook',
    },
  ],

  // Day 5: Genting Theme Parks
  'd5-morning': [
    IMG_GENTING_SKYWORLDS,
    {
      ...IMG_AWANA_SKYWAY,
      caption: 'Included Awana SkyWay Mountain Cable Car Ride',
    },
    {
      ...IMG_GENTING_SKYAVENUE_SKYTROPOLIS,
      caption: 'Adjacent SkyAvenue Dining & Park Gateway',
    },
  ],
  'd5-afternoon': [
    IMG_GENTING_SKYAVENUE_SKYTROPOLIS,
    {
      ...IMG_AWANA_SKYWAY,
      caption: 'Awana SkyWay Ride Down to Premium Outlets',
    },
    {
      ...IMG_CHIN_SWEE_TEMPLE,
      caption: 'Mid-Station Mountain Mist Terrace',
    },
  ],
  'd5-evening': [],

  // Day 6: Fly to Langkawi & Pantai Tengah Sunset
  'd6-morning': [],
  'd6-afternoon': [
    IMG_LANGKAWI_BEACH_RESORT,
    IMG_LANGKAWI_COUPLES_SPA,
    {
      ...IMG_PANTAI_TENGAH_SUNSET,
      caption: 'Direct Walk onto Quiet Pantai Tengah Beach',
    },
  ],
  'd6-evening': [
    IMG_PANTAI_TENGAH_SUNSET,
    {
      ...IMG_LANGKAWI_CLIFF_DINNER,
      caption: 'Pantai Tengah Seafront Sunset Dining Deck',
    },
    {
      ...IMG_LANGKAWI_BEACH_RESORT,
      caption: 'Warm Lanterns Around Pantai Tengah Resort Pool',
    },
  ],

  // Day 7: Oriental Village, SkyCab & Curved SkyBridge (Mount Mat Cincang)
  'd7-morning': [
    IMG_LANGKAWI_ORIENTAL_VILLAGE,
    IMG_LANGKAWI_SKYCAB,
    {
      ...IMG_LANGKAWI_SKYBRIDGE,
      caption: 'Summit Arrival Toward Langkawi SkyBridge',
    },
  ],
  'd7-afternoon': [
    IMG_LANGKAWI_SKYBRIDGE,
    IMG_LANGKAWI_SKYCAB,
    IMG_LANGKAWI_ORIENTAL_VILLAGE,
    {
      ...IMG_SEVEN_WELLS,
      caption: 'Mount Mat Cincang Foothill Rainforest Cascade',
    },
  ],
  'd7-evening': [],

  // Day 8: Kilim Geoforest Mangroves, Seven Wells / Spa & Farewell Sunset
  'd8-morning': [
    IMG_KILIM_KAYAK,
    IMG_KILIM_BOAT,
    IMG_KILIM_EAGLES_RIVER,
  ],
  'd8-afternoon': [
    IMG_SEVEN_WELLS,
    IMG_LANGKAWI_COUPLES_SPA,
    {
      ...IMG_LANGKAWI_BEACH_RESORT,
      caption: 'Quiet Afternoon Poolside Unwind in Pantai Tengah',
    },
  ],
  'd8-evening': [
    IMG_LANGKAWI_CLIFF_DINNER,
    {
      ...IMG_PANTAI_TENGAH_SUNSET,
      caption: 'Final Golden Sunset Walk Along Pantai Tengah',
    },
    {
      ...IMG_LANGKAWI_BEACH_RESORT,
      caption: 'Starlit Beachfront Resort Terrace',
    },
  ],

  // Day 9: Final Island Morning & Return Flight Home
  'd9-morning': [
    IMG_LANGKAWI_BEACH_RESORT,
    IMG_PANTAI_TENGAH_SUNSET,
    IMG_LANGKAWI_COUPLES_SPA,
  ],
  'd9-afternoon': [],
  'd9-evening': [],
};

/* ── Location-Aligned Stay Galleries (3–4 Photos, Unique Lead Per Stay) ─── */

const STAY_GALLERIES: Record<string, GalleryImage[]> = {
  'kl-sleeping-lion': [
    IMG_KL_SUITE,
    {
      ...IMG_BUKIT_BINTANG_NIGHT,
      caption: 'Jalan Alor Food Street · 5-Minute Walk',
    },
    {
      ...IMG_PAVILION_KL_NIGHT,
      caption: 'Pavilion KL & Bukit Bintang · 3-Minute Walk',
    },
  ],
  'kl-royce-residence': [
    {
      ...IMG_PETRONAS_KLCC_DUSK,
      caption: 'KLCC Twin Towers Views · Prime KLCC District',
    },
    {
      ...IMG_PETRONAS_SPIRES_DAY,
      caption: 'KLCC Park & PETRONAS Spires · 6-Minute Walk',
    },
    {
      ...IMG_SALOMA_LINK_NIGHT,
      caption: 'Saloma Link Pedestrian Bridge · Steps Away',
    },
    {
      ...IMG_KL_SUITE,
      caption: 'Contemporary High-Rise KL Residence Interior',
    },
  ],
  'genting-geo38': [
    {
      ...IMG_CHIN_SWEE_TEMPLE,
      caption: 'Gohtong Jaya & Mid-Hill Highland Ridge Views',
    },
    {
      ...IMG_AWANA_SKYWAY,
      caption: 'Awana SkyWay Cable Car Station · 5-Min Drive',
    },
    {
      ...IMG_GENTING_SKYAVENUE_SKYTROPOLIS,
      caption: 'Direct Summit Access to SkyAvenue Dining',
    },
  ],
  'genting-skyworlds-hotel': [
    {
      ...IMG_GENTING_SKYWORLDS,
      caption: 'Steps from Genting SkyWorlds Outdoor Park Entrance',
    },
    {
      ...IMG_GENTING_SKYAVENUE_SKYTROPOLIS,
      caption: 'Connected Indoors to SkyAvenue & Skytropolis',
    },
    {
      ...IMG_AWANA_SKYWAY,
      caption: 'Summit Awana SkyWay Gondola Terminal',
    },
  ],
  'langkawi-villa-molek': [
    IMG_LANGKAWI_BEACH_RESORT,
    IMG_LANGKAWI_COUPLES_SPA,
    IMG_PANTAI_TENGAH_SUNSET,
  ],
  'langkawi-aloft': [
    IMG_PANTAI_TENGAH_SUNSET,
    {
      ...IMG_LANGKAWI_CLIFF_DINNER,
      caption: 'Pantai Tengah Sunset Headland · 5 Minutes Away',
    },
    IMG_LANGKAWI_BEACH_RESORT,
    IMG_LANGKAWI_COUPLES_SPA,
  ],
};

/* ── Location-Aligned Activity Galleries (3–4 Photos, Unique Lead Per Card) */

const EXPERIENCE_GALLERIES: Record<string, GalleryImage[]> = {
  petronas: [
    IMG_PETRONAS_SKYBRIDGE,
    IMG_PETRONAS_OBS_DECK,
    IMG_PETRONAS_SPIRES_DAY,
    IMG_PETRONAS_KLCC_DUSK,
  ],
  central_market: [
    IMG_CENTRAL_MARKET,
    IMG_KWAI_CHAI_HONG,
    IMG_SALOMA_LINK_NIGHT,
  ],
  berjaya_park: [
    IMG_BERJAYA_INDOOR_COASTER,
    {
      ...IMG_PAVILION_KL_NIGHT,
      caption: 'Bukit Bintang District · 5-Minute Walk',
    },
    {
      ...IMG_BUKIT_BINTANG_NIGHT,
      caption: 'Evening Street Food Nearby on Jalan Alor',
    },
  ],
  sunway_lagoon: [
    IMG_SUNWAY_LAGOON,
    IMG_SUNWAY_SUSPENSION_BRIDGE,
    IMG_SUNWAY_SURF_BEACH,
  ],
  awana_skyway: [
    IMG_AWANA_SKYWAY,
    IMG_CHIN_SWEE_TEMPLE,
    {
      ...IMG_GENTING_SKYAVENUE_SKYTROPOLIS,
      caption: 'SkyAvenue Summit Station Arrival',
    },
  ],
  skyavenue: [
    IMG_GENTING_SKYAVENUE_SKYTROPOLIS,
    IMG_AWANA_SKYWAY,
    IMG_GENTING_SKYWORLDS,
  ],
  genting_skyworlds: [
    IMG_GENTING_SKYWORLDS,
    IMG_AWANA_SKYWAY,
    IMG_CHIN_SWEE_TEMPLE,
  ],
  genting_skytropolis: [
    IMG_GENTING_SKYAVENUE_SKYTROPOLIS,
    IMG_AWANA_SKYWAY,
    IMG_GENTING_SKYWORLDS,
  ],
  genting_both: [
    IMG_GENTING_SKYWORLDS,
    IMG_GENTING_SKYAVENUE_SKYTROPOLIS,
    IMG_AWANA_SKYWAY,
    IMG_CHIN_SWEE_TEMPLE,
  ],
  langkawi_private_skycab: [
    IMG_LANGKAWI_SKYBRIDGE,
    IMG_LANGKAWI_SKYCAB,
    IMG_LANGKAWI_ORIENTAL_VILLAGE,
    IMG_SEVEN_WELLS,
  ],
  langkawi_diy_skycab: [
    IMG_LANGKAWI_ORIENTAL_VILLAGE,
    IMG_LANGKAWI_SKYCAB,
    IMG_LANGKAWI_SKYBRIDGE,
  ],
  oriental_village: [
    IMG_LANGKAWI_ORIENTAL_VILLAGE,
    IMG_LANGKAWI_SKYCAB,
    IMG_LANGKAWI_SKYBRIDGE,
  ],
  langkawi_kayaking: [
    IMG_KILIM_KAYAK,
    IMG_KILIM_EAGLES_RIVER,
    IMG_KILIM_BOAT,
  ],
  langkawi_mangrove_boat: [
    IMG_KILIM_BOAT,
    IMG_KILIM_EAGLES_RIVER,
    IMG_KILIM_KAYAK,
  ],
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
