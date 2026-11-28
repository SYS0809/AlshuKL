import test from 'node:test';
import assert from 'node:assert/strict';
import {
  celsiusToFahrenheit,
  DECEMBER_CLIMATE_PROFILES,
  formatTemp,
  formatTempRange,
  isQuotaErrorResponse,
  parseGmpWeatherPayload,
} from './weather';

test('converts Celsius to Fahrenheit accurately', () => {
  assert.equal(celsiusToFahrenheit(0), 32);
  assert.equal(celsiusToFahrenheit(18), 64);
  assert.equal(celsiusToFahrenheit(32), 90);
});

test('formats single temperatures and ranges in °C and °F', () => {
  assert.equal(formatTemp(24.6, 'C'), '25°C');
  assert.equal(formatTemp(24.6, 'F'), '76°F');
  assert.equal(formatTempRange(15, 22, 'C'), '15°C – 22°C');
  assert.equal(formatTempRange(15, 22, 'F'), '59°F – 72°F');
});

test('includes December climate profiles for all three Malaysia chapters', () => {
  assert.equal(DECEMBER_CLIMATE_PROFILES.kl.decHighC, 32);
  assert.equal(DECEMBER_CLIMATE_PROFILES.genting.decLowC, 15);
  assert.equal(DECEMBER_CLIMATE_PROFILES.langkawi.decHighC, 31);
  assert.ok(DECEMBER_CLIMATE_PROFILES.genting.decHighC < DECEMBER_CLIMATE_PROFILES.kl.decHighC);
});

test('parses Google Maps Platform Weather API current and daily forecast payloads cleanly', () => {
  const sampleCurrent = {
    currentTime: '2026-11-28T06:30:00Z',
    weatherCondition: {
      description: { text: 'Partly cloudy' },
    },
    temperature: { degrees: 29.4, unit: 'CELSIUS' },
    feelsLikeTemperature: { degrees: 33.1, unit: 'CELSIUS' },
    relativeHumidity: 76,
    precipitation: { probability: { percent: 35, type: 'RAIN' } },
    wind: { speed: { value: 11, unit: 'KILOMETERS_PER_HOUR' } },
  };

  const sampleDaily = {
    forecastDays: [
      {
        displayDate: { year: 2026, month: 11, day: 29 },
        maxTemperature: { degrees: 31.8 },
        minTemperature: { degrees: 24.1 },
        daytimeForecast: {
          weatherCondition: { description: { text: 'Scattered showers' } },
          precipitation: { probability: { percent: 45 } },
        },
      },
      {
        displayDate: { year: 2026, month: 11, day: 30 },
        maxTemperature: { degrees: 32.5 },
        minTemperature: { degrees: 23.7 },
        daytimeForecast: {
          weatherCondition: { description: { text: 'Mostly sunny' } },
          precipitation: { probability: { percent: 20 } },
        },
      },
    ],
  };

  const parsed = parseGmpWeatherPayload('kl', sampleCurrent, sampleDaily);
  assert.equal(parsed.currentTempC, 29.4);
  assert.equal(parsed.feelsLikeC, 33.1);
  assert.equal(parsed.conditionText, 'Partly cloudy');
  assert.equal(parsed.humidityPct, 76);
  assert.equal(parsed.rainProbPct, 35);
  assert.equal(parsed.windKmh, 11);
  assert.equal(parsed.forecastHighC, 32.5);
  assert.equal(parsed.forecastLowC, 23.7);
  assert.equal(parsed.dailyOutlook.length, 2);
  assert.equal(parsed.dailyOutlook[0].dateLabel, 'Nov 29');
});

test('detects HTTP 429 and RESOURCE_EXHAUSTED quota responses accurately', () => {
  assert.equal(isQuotaErrorResponse(429, {}), true);
  assert.equal(isQuotaErrorResponse(200, { status: 'RESOURCE_EXHAUSTED' }), true);
  assert.equal(isQuotaErrorResponse(200, { error: { status: 'RESOURCE_EXHAUSTED' } }), true);
  assert.equal(isQuotaErrorResponse(500, { error: 'Network error' }), false);
});
