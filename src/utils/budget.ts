import {
  EXPERIENCES,
  ITINERARY_DAYS,
  MYR_PER_INR,
  STAYS,
} from '../data/tripData';
import type {
  BudgetLineItem,
  BudgetSummary,
  ExperienceOption,
  TripState,
} from '../types/trip';

export type HomeCurrencyCode = 'INR' | 'USD' | 'SGD' | 'EUR' | 'GBP';

export interface HomeCurrencyOption {
  code: HomeCurrencyCode;
  label: string;
  symbol: string;
  locale: string;
  perMyr: number;
}

// Indicative hardcoded exchange rates relative to 1 MYR
export const HOME_CURRENCY_OPTIONS: HomeCurrencyOption[] = [
  { code: 'INR', label: 'Indian Rupee', symbol: 'Rs.', locale: 'en-IN', perMyr: 19.5 },
  { code: 'USD', label: 'US Dollar', symbol: '$', locale: 'en-US', perMyr: 0.23 },
  { code: 'SGD', label: 'Singapore Dollar', symbol: 'S$', locale: 'en-SG', perMyr: 0.3 },
  { code: 'EUR', label: 'Euro', symbol: '€', locale: 'en-IE', perMyr: 0.21 },
  { code: 'GBP', label: 'British Pound', symbol: '£', locale: 'en-GB', perMyr: 0.18 },
];

export function getHomeCurrencyOption(code: HomeCurrencyCode): HomeCurrencyOption {
  return (
    HOME_CURRENCY_OPTIONS.find((item) => item.code === code) ??
    HOME_CURRENCY_OPTIONS[0]
  );
}

export function convertFromInr(
  inrAmount: number,
  target: 'MYR' | HomeCurrencyCode
): number {
  const myrAmount = inrAmount * MYR_PER_INR;
  if (target === 'MYR') return myrAmount;
  if (target === 'INR') return inrAmount;
  return myrAmount * getHomeCurrencyOption(target).perMyr;
}

export function convertBetweenMyrAndHome(
  amount: number,
  direction: 'myr_to_home' | 'home_to_myr',
  homeCode: HomeCurrencyCode
): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  const rate = getHomeCurrencyOption(homeCode).perMyr;
  return direction === 'myr_to_home' ? amount * rate : amount / rate;
}

export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(rounded);
  return `Rs. ${formatted}`;
}

export function formatMYR(inrAmount: number): string {
  const myr = Math.round(inrAmount * MYR_PER_INR);
  const formatted = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(myr);
  return `RM ${formatted}`;
}

export function formatCurrencyValue(
  amount: number,
  currency: 'MYR' | HomeCurrencyCode,
  decimals = 0
): string {
  if (currency === 'MYR') {
    const formatted = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(decimals === 0 ? Math.round(amount) : amount);
    return `RM ${formatted}`;
  }

  const opt = getHomeCurrencyOption(currency);
  const formatted = new Intl.NumberFormat(opt.locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(decimals === 0 ? Math.round(amount) : amount);
  return opt.symbol === 'Rs.' ? `Rs. ${formatted}` : `${opt.symbol}${formatted}`;
}

export function formatBudgetAmount(
  inrAmount: number,
  currency: 'MYR' | HomeCurrencyCode
): string {
  if (currency === 'INR') return formatINR(inrAmount);
  if (currency === 'MYR') return formatMYR(inrAmount);
  return formatCurrencyValue(convertFromInr(inrAmount, currency), currency, 0);
}

export function getExperienceCoupleCost(exp: ExperienceOption): number {
  if (exp.pricingBasis === 'free') return 0;
  if (exp.pricingBasis === 'per_group') return exp.priceInr;
  return exp.priceInr * 2;
}

export function calculateBudgetBreakdown(state: TripState): BudgetSummary {
  const items: BudgetLineItem[] = [];

  // 1. Flights (2 pax)
  const flightsCoupleInr = Math.max(0, state.flightPerPaxInr) * 2;
  items.push({
    id: 'budget-flights',
    category: 'Flights',
    label: 'Return Flights (DEL ↔ KUL ↔ LGK)',
    detail: `${formatINR(state.flightPerPaxInr)} per pax × 2 travelers`,
    coupleTotalInr: flightsCoupleInr,
    perPersonInr: Math.round(flightsCoupleInr / 2),
  });

  // 2. Selected Stays (3 destinations, 8 nights total)
  let staysCoupleInr = 0;
  (['kl', 'genting', 'langkawi'] as const).forEach((dest) => {
    const stay = STAYS.find((s) => s.id === state.selectedStays[dest]);
    if (stay) {
      staysCoupleInr += stay.priceTotalInr;
      items.push({
        id: `budget-stay-${dest}`,
        category: 'Stays',
        label: stay.name,
        detail: `${stay.dateRange} · ${stay.area}`,
        coupleTotalInr: stay.priceTotalInr,
        perPersonInr: Math.round(stay.priceTotalInr / 2),
      });
    }
  });

  // 3. Selected Experiences & Decisions
  let experiencesCoupleInr = 0;
  const activeExpIds: string[] = [];
  if (state.includePetronas) {
    activeExpIds.push('petronas');
  }
  activeExpIds.push(
    state.decisions.day3_park,
    state.decisions.day5_genting,
    state.decisions.day7_skycab,
    state.decisions.day8_nature
  );

  activeExpIds.forEach((expId) => {
    const exp = EXPERIENCES[expId];
    if (!exp) return;
    const coupleCost = getExperienceCoupleCost(exp);
    experiencesCoupleInr += coupleCost;
    const basisNote =
      exp.pricingBasis === 'per_group'
        ? 'Private group rate for couple'
        : `${formatINR(exp.priceInr)} per pax × 2`;
    items.push({
      id: `budget-exp-${exp.id}`,
      category: 'Experiences',
      label: exp.name,
      detail: basisNote,
      coupleTotalInr: coupleCost,
      perPersonInr: Math.round(coupleCost / 2),
    });
  });

  // 4. Airport Transfers
  const transfersCoupleInr = state.includeLgkTransfer ? 1933 : 0;
  if (state.includeLgkTransfer) {
    items.push({
      id: 'budget-transfer-lgk',
      category: 'Transfers',
      label: 'Langkawi Airport (LGK) Private Transport',
      detail: 'Private car to Pantai Tengah hotel',
      coupleTotalInr: 1933,
      perPersonInr: Math.round(1933 / 2),
    });
  }

  // 5. Daily Food & Local Grab Buffer (8 nights / 9 days, calculated over 8 active days)
  const activeDiningDays = 8;
  const dailyRate = Math.max(0, state.dailyFoodAndGrabCoupleInr);
  const foodAndLocalCoupleInr = dailyRate * activeDiningDays;
  items.push({
    id: 'budget-food-local',
    category: 'Dining & Local',
    label: 'Meals, Cafes & Local Grab Buffer',
    detail: `${formatINR(dailyRate)} / day for couple × ${activeDiningDays} active days`,
    coupleTotalInr: foodAndLocalCoupleInr,
    perPersonInr: Math.round(foodAndLocalCoupleInr / 2),
  });

  // 6. Custom Couple Stops
  let customCoupleInr = 0;
  state.customActivities.forEach((act) => {
    const cost = Math.max(0, act.costCoupleInr);
    customCoupleInr += cost;
    if (cost > 0) {
      items.push({
        id: `budget-custom-${act.id}`,
        category: 'Custom Stops',
        label: act.title,
        detail: `Day ${act.dayNumber} · ${act.timeOfDay} (Custom stop)`,
        coupleTotalInr: cost,
        perPersonInr: Math.round(cost / 2),
      });
    }
  });

  const grandTotalCoupleInr =
    flightsCoupleInr +
    staysCoupleInr +
    experiencesCoupleInr +
    transfersCoupleInr +
    foodAndLocalCoupleInr +
    customCoupleInr;

  return {
    items,
    flightsCoupleInr,
    staysCoupleInr,
    experiencesCoupleInr,
    transfersCoupleInr,
    foodAndLocalCoupleInr,
    customCoupleInr,
    grandTotalCoupleInr,
    grandTotalPerPersonInr: Math.round(grandTotalCoupleInr / 2),
    grandTotalCoupleMyr: Math.round(grandTotalCoupleInr * MYR_PER_INR),
  };
}

export function calculateReadiness(state: TripState): {
  checkedCount: number;
  totalChecklist: number;
  completedSlots: number;
  totalSlots: number;
  percentReady: number;
} {
  const checkedCount = state.checklist.filter((c) => c.checked).length;
  const totalChecklist = state.checklist.length;
  const totalSlots = ITINERARY_DAYS.reduce((acc, d) => acc + d.slots.length, 0);
  const completedSlots = state.completedSlotIds.length;
  const percentReady =
    totalChecklist === 0 ? 0 : Math.round((checkedCount / totalChecklist) * 100);
  return {
    checkedCount,
    totalChecklist,
    completedSlots,
    totalSlots,
    percentReady,
  };
}

export function buildExportSummary(state: TripState): string {
  const budget = calculateBudgetBreakdown(state);
  const klStay = STAYS.find((s) => s.id === state.selectedStays.kl);
  const gentingStay = STAYS.find((s) => s.id === state.selectedStays.genting);
  const langkawiStay = STAYS.find((s) => s.id === state.selectedStays.langkawi);

  const lines: string[] = [
    'ALSHUKL — MALAYSIA COUPLE TRIP DOSSIER',
    'Dates: Dec 12–20, 2026 (8 Nights / 9 Days)',
    'Route: New Delhi → Kuala Lumpur → Genting Highlands → Langkawi → New Delhi',
    'Style: Mid-range · Balanced Pace · Cable Cars, Theme Parks, Nature & Beaches',
    '',
    'SELECTED STAYS (8 NIGHTS)',
    `• Kuala Lumpur (3N): ${klStay?.name ?? 'TBD'} — ${formatINR(klStay?.priceTotalInr ?? 0)}`,
    `• Genting Highlands (2N): ${gentingStay?.name ?? 'TBD'} — ${formatINR(gentingStay?.priceTotalInr ?? 0)}`,
    `• Langkawi (3N): ${langkawiStay?.name ?? 'TBD'} — ${formatINR(langkawiStay?.priceTotalInr ?? 0)}`,
    '',
    'KEY EXPERIENCE CHOICES',
    `• Day 2: ${state.includePetronas ? EXPERIENCES.petronas.name : 'PETRONAS external view only'}`,
    `• Day 3: ${EXPERIENCES[state.decisions.day3_park]?.name ?? ''}`,
    `• Day 5: ${EXPERIENCES[state.decisions.day5_genting]?.name ?? ''}`,
    `• Day 7: ${EXPERIENCES[state.decisions.day7_skycab]?.name ?? ''}`,
    `• Day 8: ${EXPERIENCES[state.decisions.day8_nature]?.name ?? ''}`,
    '',
    'LIVE BUDGET SUMMARY (COUPLE · 2 PAX)',
    `• Flights (2 Pax): ${formatINR(budget.flightsCoupleInr)}`,
    `• Stays (8 Nights): ${formatINR(budget.staysCoupleInr)}`,
    `• Selected Experiences: ${formatINR(budget.experiencesCoupleInr)}`,
    `• Airport Transfers: ${formatINR(budget.transfersCoupleInr)}`,
    `• Food & Local Grab Buffer: ${formatINR(budget.foodAndLocalCoupleInr)}`,
  ];

  if (budget.customCoupleInr > 0) {
    lines.push(`• Custom Couple Stops: ${formatINR(budget.customCoupleInr)}`);
  }

  lines.push(
    `TOTAL ESTIMATE (2 PAX): ${formatINR(budget.grandTotalCoupleInr)} (~${formatMYR(budget.grandTotalCoupleInr)})`,
    `PER PERSON ESTIMATE: ${formatINR(budget.grandTotalPerPersonInr)}`,
    '',
    'DAY-BY-DAY HIGHLIGHTS'
  );

  ITINERARY_DAYS.forEach((day) => {
    lines.push(`Day ${day.dayNumber} (${day.dateLabel} · ${day.destinationLabel}): ${day.title}`);
    const customs = state.customActivities.filter((a) => a.dayNumber === day.dayNumber);
    customs.forEach((c) => {
      lines.push(`   + [${c.timeOfDay}] ${c.title}${c.costCoupleInr > 0 ? ` (${formatINR(c.costCoupleInr)})` : ''}`);
    });
  });

  return lines.join('\n');
}
