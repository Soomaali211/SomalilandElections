import test from 'node:test';
import assert from 'node:assert/strict';
import { matchDistrict, matchRegion, suggestParty, validateDistrictRow, createImportRecord } from '../lib/election-document-schema.mjs';

test('district aliases resolve only within the matching region', () => {
  assert.equal(matchDistrict('Boorame','Awdal').id,'Borama');
  assert.equal(matchDistrict('Berbara','Saaxil').id,'Berbera');
  assert.equal(matchDistrict('Ceerigaabo','Sanaag').id,'Erigavo');
  assert.equal(matchDistrict('Buuhoodle','Togdheer').id,'Buhoodle');
  assert.equal(matchDistrict('Boorame','Sanaag').status,'unmatched');
});
test('region aliases resolve to stable IDs', () => { assert.equal(matchRegion('Maroodi-Jeex'),'Maroodijeex'); assert.equal(matchRegion('Saaxil'),'Sahil'); });
test('Kaah remains separate from UCID in the 2024 organizations ballot', () => {
  assert.equal(suggestParty('Kaah','political-parties').partyId,'kaah');
  assert.equal(suggestParty('UCID','political-parties').partyId,'ucid');
  assert.equal(suggestParty('Wadani','presidential').partyId,'waddani');
  assert.equal(suggestParty('Kaah','presidential').status,'unmatched');
});
test('row validation rejects negative and inconsistent vote totals', () => {
  const row={district:'Hargeysa',region:'Maroodi-Jeex',totalCast:100,invalid:2,disputed:1,valid:97,partyVotes:{waddani:50,kulmiye:40,ucid:7}};
  assert.equal(validateDistrictRow(row,'presidential').ok,true);
  assert.ok(validateDistrictRow({...row,partyVotes:{...row.partyVotes,ucid:-1}},'presidential').errors.includes('invalid_party_vote_ucid'));
  assert.ok(validateDistrictRow({...row,totalCast:101},'presidential').errors.includes('cast_total_mismatch'));
  assert.ok(validateDistrictRow({...row,partyVotes:{...row.partyVotes,ucid:8}},'presidential').errors.includes('party_sum_does_not_equal_valid'));
});
test('new imports are staged for review, not published', () => { const record=createImportRecord({electionType:'presidential',sourceFile:'result.pdf',rows:[]}); assert.equal(record.status,'pending_review'); });
