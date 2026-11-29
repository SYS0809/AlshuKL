import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildRouteCoordsParam,
  haversineMeters,
  parseOsrmRouteResponse,
  parseRouteCoordsParam,
} from './routePath.ts';

test('buildRouteCoordsParam & parseRouteCoordsParam round-trip valid stops', () => {
  const stops = [
    { lat: 3.1579, lng: 101.7116 },
    { lat: 3.1456, lng: 101.6956 },
    { lat: 3.144, lng: 101.6976 },
  ];
  const param = buildRouteCoordsParam(stops);
  assert.equal(param, '101.71160,3.15790;101.69560,3.14560;101.69760,3.14400');

  const parsed = parseRouteCoordsParam(param);
  assert.equal(parsed.length, 3);
  assert.deepEqual(parsed[0], { lat: 3.1579, lng: 101.7116 });
});

test('parseRouteCoordsParam rejects invalid or single-point input', () => {
  assert.deepEqual(parseRouteCoordsParam('101.7,3.1'), []);
  assert.deepEqual(parseRouteCoordsParam('999,3.1;101.7,3.1'), []);
  assert.deepEqual(parseRouteCoordsParam('abc,def;101.7,3.1'), []);
});

test('parseOsrmRouteResponse converts GeoJSON [lng,lat] to {lat,lng} and stitches start/end anchors', () => {
  const stops = [
    { lat: 3.1579, lng: 101.7116 },
    { lat: 3.1456, lng: 101.6956 },
  ];

  const osrmMock = {
    code: 'Ok',
    waypoints: [
      { distance: 35, location: [101.7114, 3.1577] },
      { distance: 50, location: [101.6952, 3.1454] },
    ],
    routes: [
      {
        distance: 5220,
        duration: 594,
        geometry: {
          type: 'LineString',
          coordinates: [
            [101.7114, 3.1577],
            [101.705, 3.152],
            [101.699, 3.149],
            [101.6952, 3.1454],
          ],
        },
      },
    ],
  };

  const parsed = parseOsrmRouteResponse(osrmMock, stops);
  assert.ok(parsed);
  assert.equal(parsed.source, 'osrm');
  assert.equal(parsed.distanceMeters, 5220);
  assert.equal(parsed.durationSeconds, 594);
  // Start and end were >18m away from road snap so both raw markers should anchor ends cleanly
  assert.deepEqual(parsed.path[0], stops[0]);
  assert.deepEqual(parsed.path[parsed.path.length - 1], stops[1]);
  assert.equal(parsed.path.length, 6);
});

test('parseOsrmRouteResponse anchors off-road intermediate mountain peak waypoint cleanly', () => {
  const stops = [
    { lat: 6.3711, lng: 99.6716 },
    { lat: 6.3863, lng: 99.6622 },
    { lat: 6.2921, lng: 99.7277 },
  ];

  const osrmMock = {
    code: 'Ok',
    waypoints: [
      { distance: 69, location: [99.6712, 6.3706] },
      { distance: 1285, location: [99.6712, 6.379] },
      { distance: 6, location: [99.7277, 6.2921] },
    ],
    routes: [
      {
        distance: 20600,
        duration: 2280,
        geometry: {
          type: 'LineString',
          coordinates: [
            [99.6712, 6.3706],
            [99.6712, 6.379],
            [99.701, 6.335],
            [99.7277, 6.2921],
          ],
        },
      },
    ],
  };

  const parsed = parseOsrmRouteResponse(osrmMock, stops);
  assert.ok(parsed);
  // Peak point stops[1] should be included in the stitched path
  const includesPeak = parsed.path.some(
    (pt) => haversineMeters(pt, stops[1]) < 1
  );
  assert.equal(includesPeak, true);
});
