import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_TRIP_STATE } from '../data/tripData';
import {
  buildExportSummary,
  calculateBudgetBreakdown,
  calculateReadiness,
  convertBetweenMyrAndHome,
  formatBudgetAmount,
  formatINR,
  formatMYR,
} from './budget';

test('default stay trio equals the exact Rs. 40,675 baseline', () => {
  const budget = calculateBudgetBreakdown(DEFAULT_TRIP_STATE);
  assert.equal(budget.staysCoupleInr, 40675);
});

test('default flights equal Rs. 58,802 per pax and Rs. 1,17,604 for couple', () => {
  const budget = calculateBudgetBreakdown(DEFAULT_TRIP_STATE);
  assert.equal(budget.flightsCoupleInr, 117604);
  assert.equal(formatINR(budget.flightsCoupleInr), 'Rs. 1,17,604');
});

test('switching Day 3 from Berjaya Times Square to Sunway Lagoon increases couple total by Rs. 5,810', () => {
  const base = calculateBudgetBreakdown(DEFAULT_TRIP_STATE);
  const upgraded = calculateBudgetBreakdown({
    ...DEFAULT_TRIP_STATE,
    decisions: {
      ...DEFAULT_TRIP_STATE.decisions,
      day3_park: 'sunway_lagoon',
    },
  });
  // (4242 - 1337) * 2 = 2905 * 2 = 5810
  assert.equal(upgraded.experiencesCoupleInr - base.experiencesCoupleInr, 5810);
  assert.equal(upgraded.grandTotalCoupleInr - base.grandTotalCoupleInr, 5810);
});

test('switching KL stay from Sleeping Lion to Royce Residence increases stay total by Rs. 1,945', () => {
  const base = calculateBudgetBreakdown(DEFAULT_TRIP_STATE);
  const royce = calculateBudgetBreakdown({
    ...DEFAULT_TRIP_STATE,
    selectedStays: {
      ...DEFAULT_TRIP_STATE.selectedStays,
      kl: 'kl-royce-residence',
    },
  });
  // 23636 - 21691 = 1945
  assert.equal(royce.staysCoupleInr - base.staysCoupleInr, 1945);
});

test('Langkawi Private SkyCab tour is priced per_group (not doubled) while DIY is per_pax', () => {
  const withPrivate = calculateBudgetBreakdown(DEFAULT_TRIP_STATE);
  const withDiy = calculateBudgetBreakdown({
    ...DEFAULT_TRIP_STATE,
    decisions: {
      ...DEFAULT_TRIP_STATE.decisions,
      day7_skycab: 'langkawi_diy_skycab',
    },
  });
  // Private is 8529 per group; DIY is 2150 * 2 = 4300. Diff = 4229
  assert.equal(withPrivate.experiencesCoupleInr - withDiy.experiencesCoupleInr, 4229);
});

test('custom couple activities are added to budget and export summary', () => {
  const customState = {
    ...DEFAULT_TRIP_STATE,
    customActivities: [
      {
        id: 'c-1',
        dayNumber: 2,
        timeOfDay: 'Evening' as const,
        title: 'Vertigo Rooftop Sunset Toast',
        note: 'Book window table',
        costCoupleInr: 3500,
      },
    ],
  };
  const budget = calculateBudgetBreakdown(customState);
  assert.equal(budget.customCoupleInr, 3500);
  const summary = buildExportSummary(customState);
  assert.match(summary, /Vertigo Rooftop Sunset Toast/);
  assert.match(summary, /Sleeping Lion Suites/);
});

test('readiness calculation tracks checked checklist items accurately', () => {
  const readiness = calculateReadiness(DEFAULT_TRIP_STATE);
  assert.equal(readiness.checkedCount, 2);
  assert.equal(readiness.totalChecklist, 10);
  assert.equal(readiness.percentReady, 20);
});

test('formatINR and formatMYR format values cleanly', () => {
  assert.equal(formatINR(40675), 'Rs. 40,675');
  assert.equal(formatINR(225840), 'Rs. 2,25,840');
  assert.equal(formatMYR(19500), 'RM 1,000');
});

test('converts between MYR and home currencies accurately', () => {
  assert.equal(convertBetweenMyrAndHome(100, 'myr_to_home', 'INR'), 1950);
  assert.equal(convertBetweenMyrAndHome(1950, 'home_to_myr', 'INR'), 100);
  assert.equal(convertBetweenMyrAndHome(100, 'myr_to_home', 'USD'), 23);
  assert.equal(formatBudgetAmount(19500, 'MYR'), 'RM 1,000');
  assert.equal(formatBudgetAmount(19500, 'INR'), 'Rs. 19,500');
});
