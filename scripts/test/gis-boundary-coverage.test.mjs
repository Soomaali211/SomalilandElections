import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const manifest = JSON.parse(await readFile(
  new URL('../../data/gis/district-boundary-coverage.json', import.meta.url),
  'utf8'
));

const allDistricts = Object.values(manifest.regionAssignments).flat();

test('GIS registry lists 22 unique districts across six regions', () => {
  assert.equal(Object.keys(manifest.regionAssignments).length, 6);
  assert.equal(allDistricts.length, 22);
  assert.equal(new Set(allDistricts).size, 22);
  assert.ok(manifest.regionAssignments['Maroodi Jeex'].includes('Salahlay'));
  assert.ok(manifest.regionAssignments.Sanaag.includes('Garadag'));
  assert.ok(manifest.regionAssignments.Sanaag.includes('Dhahar'));
  assert.ok(manifest.regionAssignments['Maroodi Jeex'].includes('Baligubadle'));
});

test('published geometry gaps remain explicit and are not claimed as verified', () => {
  assert.equal(manifest.intendedCoverage.exactPublishedDistricts, 19);
  assert.deepEqual(
    [...manifest.intendedCoverage.estimatedDistricts].sort(),
    ['Dhahar', 'Garadag', 'Salahlay']
  );
  assert.equal(manifest.intendedCoverage.estimatedAccuracyTarget, 0.9);
  assert.equal(manifest.intendedCoverage.accuracyVerified, false);
  assert.equal(manifest.intendedCoverage.georeferencedWgs84Coverage, 0);
});

test('SVG paths are visual references, not WGS84 geometry', () => {
  assert.equal(manifest.svgReference.districtPathLabels, 22);
  assert.equal(manifest.svgReference.georeferenced, false);
  assert.match(manifest.svgReference.coordinateSystem, /SVG/i);
});

test('KML extras and missing districts are not silently merged into the 22-district registry', () => {
  assert.equal(manifest.suppliedKml.placemarkCount, 18);
  assert.equal(manifest.suppliedKml.officialDistrictMatches, 17);
  assert.deepEqual(manifest.suppliedKml.extraFeatures, ['Laasqoray']);
  assert.equal(manifest.suppliedKml.officialDistrictsMissing.length, 5);
});
