import {describe,it,expect} from 'vitest';
import {editionKey,importEdition,initialFactorCatalogue,previewEdition,sourcePacks} from './factor-catalogue-model';
import {calculate} from './emissions-model';
import {canOpen,initialRecord} from './model';
describe('factor catalogue',()=>{
 it('previews and imports independent editions without overwriting history',()=>{
  const initial=initialFactorCatalogue();
  const first=importEdition(initial,'Coordinator',editionKey(sourcePacks[0]));
  const second=importEdition(first,'Coordinator',editionKey(sourcePacks[1]));
  expect(initial.editions).toHaveLength(0);
  expect(second.editions.map(e=>e.rows[0].value)).toEqual([0.41,0.43]);
  expect(second.editions[0]).toEqual(first.editions[0]);
  expect(second.editions.every(e=>e.status==='Pending review — blocked')).toBe(true);
  expect(()=>importEdition(second,'Coordinator',editionKey(sourcePacks[0]))).toThrow(/already imported/);
 });
 it('rejects arbitrary packs and unauthorized mutations, keeps candidates out of calculations',()=>{
  expect(()=>previewEdition('EMA')).toThrow();
  expect(()=>importEdition(initialFactorCatalogue(),'Reviewer',editionKey(sourcePacks[0]))).toThrow();
  expect(canOpen('Contributor','factors')).toBe(false);
  expect(canOpen('Assurance practitioner','factors')).toBe(true);
  const run=calculate(initialRecord(),{location:editionKey(sourcePacks[0]),market:false,failure:false},1);
  expect(run.location).toBeNull();
  expect(calculate(initialRecord(),{location:'mock-electricity-v1',market:false,failure:false},1).location).toBe(4);
 });
});
