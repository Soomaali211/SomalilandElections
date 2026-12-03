export const REGIONS = ['Awdal', 'Maroodijeex', 'Sahil', 'Sanaag', 'Sool', 'Togdheer'];
export const REGION_LABEL = { Maroodijeex: 'Maroodi Jeex', Sahil: 'Saaxil' };
export const key = (s) => String(s ?? '').toLowerCase().replace(/[^a-z]/g, '');
const A = { awdal: 'Awdal', maroodijeex: 'Maroodijeex', maroodijeh: 'Maroodijeex', marodijeex: 'Maroodijeex', marodijeh: 'Maroodijeex', hargeisa: 'Maroodijeex', sahil: 'Sahil', saaxil: 'Sahil', sanaag: 'Sanaag', sanag: 'Sanaag', sool: 'Sool', togdheer: 'Togdheer', togdher: 'Togdheer' };
export const canonRegion = (s) => A[key(s)] ?? null;
const P = { waddani: 'Waddani', wadani: 'Waddani', kulmiye: 'Kulmiye', peaceunityanddevelopmentparty: 'Kulmiye', ucid: 'UCID', kaah: 'UCID', forjusticeanddevelopment: 'UCID', justiceandwelfareparty: 'UCID', udub: 'UDUB' };
export const canonParty = (s) => P[key(s)] ?? (String(s || '').trim() || null);
export const PARTY_COLOR = { Kulmiye: '#16a34a', Waddani: '#f97316', UCID: '#2563eb', UDUB: '#eab308' };
// The 22 districts, spelled exactly as the dashboard (DR in index.html) spells them.
export const DISTRICT_REGION = { Borama: 'Awdal', Zeila: 'Awdal', Lughaya: 'Awdal', Baki: 'Awdal', Hargeisa: 'Maroodijeex', Gabiley: 'Maroodijeex', Baligubadle: 'Maroodijeex', Salahlay: 'Maroodijeex', Berbera: 'Sahil', Sheikh: 'Sahil', Erigavo: 'Sanaag', 'El Afweyn': 'Sanaag', Garadag: 'Sanaag', Badhan: 'Sanaag', Dhahar: 'Sanaag', 'Las Anod': 'Sool', Aynabo: 'Sool', Hudun: 'Sool', Taleh: 'Sool', Burao: 'Togdheer', Odweyne: 'Togdheer', Buhoodle: 'Togdheer' };
const DA = { zeylac: 'Zeila', zaylac: 'Zeila', hargeysa: 'Hargeisa', salaxlay: 'Salahlay', salahley: 'Salahlay', sheekh: 'Sheikh', ceerigaabo: 'Erigavo', erigaabo: 'Erigavo', ceerigavo: 'Erigavo', ceelafweyn: 'El Afweyn', garadaag: 'Garadag', dhaxaar: 'Dhahar', dhahaar: 'Dhahar', laascaanood: 'Las Anod', lasanod: 'Las Anod', lascanod: 'Las Anod', caynabo: 'Aynabo', xudun: 'Hudun', taleex: 'Taleh', burco: 'Burao', buurao: 'Burao', oodweyne: 'Odweyne', buuhoodle: 'Buhoodle', buhodle: 'Buhoodle', gebiley: 'Gabiley', boorama: 'Borama', lughaye: 'Lughaya' };
const DK = Object.fromEntries(Object.keys(DISTRICT_REGION).map((d) => [key(d), d]));
export const canonDistrict = (s) => DK[key(s)] ?? DA[key(s)] ?? null;
