import districts from '../../data/election-registries/2024-districts.json' with { type: 'json' };
import presidential from '../../data/election-registries/2024-presidential.json' with { type: 'json' };
import politicalParties from '../../data/election-registries/2024-political-parties.json' with { type: 'json' };

export const REGISTRIES = Object.freeze({ districts, presidential, politicalParties });
export const normalizeLabel = (value) => String(value ?? '').normalize('NFKD').replace(/[\\u0300-\\u036f]/g, '').toLocaleLowerCase('en').replace(/[’‘`´]/g, "'").replace(/[^a-z0-9]/g, '');

const regionIndex = new Map();
for (const region of districts.regions) for (const label of [region.id, ...region.aliases]) regionIndex.set(normalizeLabel(label), region.id);
const districtIndex = new Map();
for (const district of districts.districts) for (const label of [district.id, ...district.aliases]) { const key = normalizeLabel(label); const values = districtIndex.get(key) ?? []; values.push({ id: district.id, region: district.region, matchedLabel: label }); districtIndex.set(key, values); }

export function matchRegion(label) { return regionIndex.get(normalizeLabel(label)) ?? null; }
// Exact alias matching only. Fuzzy candidates must never be silently approved.
export function matchDistrict(label, regionLabel) {
  const matches = districtIndex.get(normalizeLabel(label)) ?? [];
  const region = regionLabel ? matchRegion(regionLabel) : null;
  const scoped = region ? matches.filter((item) => item.region === region) : matches;
  if (scoped.length === 1) return { status: 'matched', ...scoped[0] };
  if (scoped.length > 1) return { status: 'ambiguous', candidates: scoped };
  return { status: 'unmatched', candidates: [] };
}
export function suggestParty(label, electionType) {
  const registry = electionType === 'presidential' ? presidential : electionType === 'political-parties' ? politicalParties : null;
  if (!registry) throw new Error('Unsupported election type');
  const key = normalizeLabel(label);
  const matches = registry.parties.filter((party) => [party.name, ...(party.aliases ?? [])].some((name) => normalizeLabel(name) === key));
  if (matches.length === 1) return { status: 'matched', partyId: matches[0].id, name: matches[0].name };
  return { status: matches.length ? 'ambiguous' : 'unmatched', candidates: matches.map((party) => party.id) };
}
export function validateDistrictRow(row, electionType) {
  const registry = electionType === 'presidential' ? presidential : electionType === 'political-parties' ? politicalParties : null;
  if (!registry) return { ok: false, errors: ['unsupported_election_type'] };
  const errors = []; const district = matchDistrict(row.district, row.region);
  if (district.status !== 'matched') errors.push('district_' + district.status);
  for (const field of ['totalCast', 'invalid', 'disputed', 'valid']) if (!Number.isSafeInteger(row[field]) || row[field] < 0) errors.push('invalid_' + field);
  const partyVotes = row.partyVotes ?? {};
  for (const partyId of registry.partyVoteIds) if (!Number.isSafeInteger(partyVotes[partyId]) || partyVotes[partyId] < 0) errors.push('invalid_party_vote_' + partyId);
  const partySum = registry.partyVoteIds.reduce((sum, id) => sum + (partyVotes[id] ?? 0), 0);
  if (Number.isSafeInteger(row.valid) && partySum !== row.valid) errors.push('party_sum_does_not_equal_valid');
  if ([row.totalCast,row.invalid,row.disputed,row.valid].every(Number.isSafeInteger) && row.totalCast !== row.invalid + row.disputed + row.valid) errors.push('cast_total_mismatch');
  return { ok: errors.length === 0, errors, district };
}
export function createImportRecord({ electionType, sourceFile, rows, importedAt = new Date().toISOString() }) {
  const registry = electionType === 'presidential' ? presidential : electionType === 'political-parties' ? politicalParties : null;
  if (!registry) throw new Error('Unsupported election type');
  return { schemaVersion: 1, electionType, electionId: registry.electionId, sourceFile, importedAt, status: 'pending_review', rows: rows.map((row) => ({ ...row, validation: validateDistrictRow(row, electionType) })) };
}
