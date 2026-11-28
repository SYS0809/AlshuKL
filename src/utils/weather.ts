import type { ChecklistItem, DestinationId } from '../types/trip';

export type TempUnit = 'C' | 'F';

export interface DecemberClimateProfile {
  destination: DestinationId;
  name: string;
  stayWindow: string;
  elevationNote: string;
  decHighC: number;
  decLowC: number;
  decRainDays: string;
  decSummary: string;
  packingHeadline: string;
  packingItems: {
    label: string;
    detail: string;
    category: ChecklistItem['category'];
  }[];
}

export interface LiveDestinationWeather {
  destination: DestinationId;
  currentTempC: number | null;
  feelsLikeC: number | null;
  conditionText: string | null;
  humidityPct: number | null;
  rainProbPct: number | null;
  windKmh: number | null;
  forecastHighC: number | null;
  forecastLowC: number | null;
  dailyOutlook: {
    dateLabel: string;
    highC: number;
    lowC: number;
    rainProbPct: number;
    conditionText: string;
  }[];
  observedAt: string | null;
}

export const DECEMBER_CLIMATE_PROFILES: Record<DestinationId, DecemberClimateProfile> = {
  kl: {
    destination: 'kl',
    name: 'Kuala Lumpur',
    stayWindow: 'Dec 12 – 15 (Days 1–3)',
    elevationNote: 'City lowland · High humidity',
    decHighC: 32,
    decLowC: 24,
    decRainDays: 'Brief late-afternoon showers',
    decSummary:
      'Warm, sunlit mornings ideal for PETRONAS and Central Market, with passing tropical showers often cooling Bukit Bintang by late afternoon.',
    packingHeadline: 'Breathable cotton & compact umbrella',
    packingItems: [
      {
        label: 'Breathable cotton & linen daytime outfits for KL',
        detail: 'Kuala Lumpur stays around 24°C–32°C with tropical humidity.',
        category: 'Three-Climate Packing',
      },
      {
        label: 'Compact travel umbrella for KL afternoon showers',
        detail: 'December tropical downpours pass in 30–45 minutes.',
        category: 'Three-Climate Packing',
      },
    ],
  },
  genting: {
    destination: 'genting',
    name: 'Genting Highlands',
    stayWindow: 'Dec 15 – 17 (Days 4–5)',
    elevationNote: '1,740 m summit · Cool mountain mist',
    decHighC: 22,
    decLowC: 15,
    decRainDays: 'Frequent mist & evening chill',
    decSummary:
      'Noticeably cooler by 10–12°C than Kuala Lumpur. Cloud mist frequently drifts across Awana SkyWay and Genting SkyWorlds in the afternoon.',
    packingHeadline: 'Light jacket, scarf & closed-toe sneakers',
    packingItems: [
      {
        label: 'Warm fleece or light windbreaker jacket (15°C–22°C)',
        detail: 'Essential for misty Genting evenings and Awana SkyWay.',
        category: 'Three-Climate Packing',
      },
      {
        label: 'Lightweight rain poncho for SkyWorlds outdoor rides',
        detail: 'Keeps you dry on coasters if mountain drizzle passes through.',
        category: 'Three-Climate Packing',
      },
    ],
  },
  langkawi: {
    destination: 'langkawi',
    name: 'Langkawi',
    stayWindow: 'Dec 17 – 20 (Days 6–9)',
    elevationNote: 'Andaman Sea coast · Dry-season start',
    decHighC: 31,
    decLowC: 25,
    decRainDays: 'Sunny dry-season breezes',
    decSummary:
      'Mid-December marks Langkawi’s crisp dry season—calm turquoise waters for mangrove kayaking, clear SkyBridge panoramas, and golden Pantai Tengah sunsets.',
    packingHeadline: 'Swimwear, UV sunglasses & airy resort wear',
    packingItems: [
      {
        label: 'SPF 50+ reef-safe sunscreen & polarized sunglasses',
        detail: 'Strong coastal UV during Langkawi SkyBridge & mangrove kayaking.',
        category: 'Three-Climate Packing',
      },
      {
        label: 'Waterproof phone dry bag & coastal sandals',
        detail: 'Great for Pantai Tengah sunset walks and Kilim mangrove water tours.',
        category: 'Three-Climate Packing',
      },
    ],
  },
};

export function celsiusToFahrenheit(c: number): number {
  return Math.round((c * 9) / 5 + 32);
}

export function formatTemp(c: number, unit: TempUnit): string {
  const val = unit === 'C' ? Math.round(c) : celsiusToFahrenheit(c);
  return `${val}°${unit}`;
}

export function formatTempRange(lowC: number, highC: number, unit: TempUnit): string {
  return `${formatTemp(lowC, unit)} – ${formatTemp(highC, unit)}`;
}

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function asRecord(val: unknown): Record<string, unknown> | undefined {
  return val && typeof val === 'object' ? (val as Record<string, unknown>) : undefined;
}

function asNumber(val: unknown): number | null {
  return typeof val === 'number' && Number.isFinite(val) ? val : null;
}

export function parseGmpWeatherPayload(
  destination: DestinationId,
  currentRaw: unknown,
  dailyRaw: unknown
): LiveDestinationWeather {
  const cur = asRecord(currentRaw);
  const tempObj = asRecord(cur?.temperature);
  const feelsObj = asRecord(cur?.feelsLikeTemperature);
  const condObj = asRecord(cur?.weatherCondition);
  const condDesc = asRecord(condObj?.description);
  const precipObj = asRecord(cur?.precipitation);
  const precipProb = asRecord(precipObj?.probability);
  const windObj = asRecord(cur?.wind);
  const windSpeed = asRecord(windObj?.speed);

  const daily = asRecord(dailyRaw);
  const rawDays = Array.isArray(daily?.forecastDays) ? daily.forecastDays : [];

  const dailyOutlook: LiveDestinationWeather['dailyOutlook'] = [];
  for (const item of rawDays.slice(0, 5)) {
    const dayRec = asRecord(item);
    const displayDate = asRecord(dayRec?.displayDate);
    const maxObj = asRecord(dayRec?.maxTemperature);
    const minObj = asRecord(dayRec?.minTemperature);
    const daytime = asRecord(dayRec?.daytimeForecast);
    const dayCond = asRecord(asRecord(daytime?.weatherCondition)?.description);
    const dayRain = asRecord(asRecord(daytime?.precipitation)?.probability);

    const highC = asNumber(maxObj?.degrees);
    const lowC = asNumber(minObj?.degrees);
    const monthNum = asNumber(displayDate?.month);
    const dayNum = asNumber(displayDate?.day);

    if (highC !== null && lowC !== null) {
      const monthLabel =
        monthNum && monthNum >= 1 && monthNum <= 12
          ? SHORT_MONTHS[monthNum - 1]
          : '';
      const dateLabel =
        monthLabel && dayNum ? `${monthLabel} ${dayNum}` : `Day ${dailyOutlook.length + 1}`;
      dailyOutlook.push({
        dateLabel,
        highC,
        lowC,
        rainProbPct: asNumber(dayRain?.percent) ?? 0,
        conditionText:
          typeof dayCond?.text === 'string' ? dayCond.text : 'Seasonal skies',
      });
    }
  }

  const forecastHighC =
    dailyOutlook.length > 0
      ? Math.max(...dailyOutlook.map((d) => d.highC))
      : null;
  const forecastLowC =
    dailyOutlook.length > 0
      ? Math.min(...dailyOutlook.map((d) => d.lowC))
      : null;

  return {
    destination,
    currentTempC: asNumber(tempObj?.degrees),
    feelsLikeC: asNumber(feelsObj?.degrees),
    conditionText:
      typeof condDesc?.text === 'string' ? condDesc.text : null,
    humidityPct: asNumber(cur?.relativeHumidity),
    rainProbPct: asNumber(precipProb?.percent),
    windKmh: asNumber(windSpeed?.value),
    forecastHighC,
    forecastLowC,
    dailyOutlook,
    observedAt: typeof cur?.currentTime === 'string' ? cur.currentTime : null,
  };
}

export function isQuotaErrorResponse(status: number, payload: unknown): boolean {
  if (status === 429) return true;
  const rec = asRecord(payload);
  if (rec?.quotaExceeded === true) return true;
  if (rec?.status === 'RESOURCE_EXHAUSTED') return true;
  const err = asRecord(rec?.error);
  if (err?.status === 'RESOURCE_EXHAUSTED') return true;
  return false;
}
