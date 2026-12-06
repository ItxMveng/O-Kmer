import test from 'node:test';import assert from 'node:assert/strict';
import {sectorAt,placeType,googleMapsSearch} from '../dist/localities.mjs';
test('known landmarks identify their sector without claiming exact borders',()=>{
 assert.equal(sectorAt(93,48).name,'Mvog-Mbi');assert.equal(sectorAt(-79,231).name,'Mvog-Atangana-Mballa');assert.equal(sectorAt(-576,501).name,'Olézoa');assert.equal(sectorAt(93,48).approximate,true);
});
test('uncovered location uses the city instead of an invented district',()=>assert.equal(sectorAt(-900,-900).name,'Yaoundé'));
test('merchant links escape text instead of inserting HTML or query parameters',()=>{
 const url=new URL(googleMapsSearch('A&B #1',3.85,11.52));assert.equal(url.hostname,'www.google.com');assert.ok(url.searchParams.get('query').startsWith('A&B #1'));assert.equal(url.searchParams.size,2);
});
test('mapped places retain useful categories',()=>{assert.equal(placeType({shop:'bakery'}),'Boulangerie');assert.equal(placeType({amenity:'marketplace'}),'Marché');});
