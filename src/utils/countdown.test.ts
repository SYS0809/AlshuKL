import test from 'node:test';
import assert from 'node:assert/strict';
import { getDepartureCountdown, padCountdownUnit } from './countdown';

test('calculates exact days, hours, minutes, and seconds until Dec 12, 2026', () => {
  // Exactly 12 days, 5 hours, 30 minutes, 15 seconds before Dec 12, 2026 00:00 local
  const target = new Date(2026, 11, 12, 0, 0, 0).getTime();
  const sampleNow = target - ((12 * 86400 + 5 * 3600 + 30 * 60 + 15) * 1000);
  const result = getDepartureCountdown(sampleNow);

  assert.equal(result.status, 'upcoming');
  assert.equal(result.days, 12);
  assert.equal(result.hours, 5);
  assert.equal(result.minutes, 30);
  assert.equal(result.seconds, 15);
  assert.equal(padCountdownUnit(5), '05');
});

test('marks trip as ongoing between Dec 12 and Dec 20, 2026', () => {
  const midTrip = new Date(2026, 11, 15, 14, 0, 0).getTime();
  assert.equal(getDepartureCountdown(midTrip).status, 'ongoing');
});

test('marks trip as completed after Dec 20, 2026', () => {
  const afterTrip = new Date(2026, 11, 25, 10, 0, 0).getTime();
  assert.equal(getDepartureCountdown(afterTrip).status, 'completed');
});
