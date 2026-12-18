import {describe,it,expect} from 'vitest';
import {initialPlan,planTransition,key,gaps,currentPlan,planStale} from './plan-model';
import {initialSetup} from './onboarding-model';
import {initialRecord,submit,review} from './model';

describe('UX-06 plan simulation',()=>{
 const setup=initialSetup(),record=initialRecord();
 it('keeps missing evidence unresolved and lenses independent',()=>{
  let p=initialPlan();
  expect(()=>planTransition(p,setup,'Coordinator',{type:'disposition',topic:'Climate',lens:'Impact',value:'propose screened out'})).toThrow(/Missing evidence/);
  p=planTransition(p,setup,'Coordinator',{type:'evidence',topic:'Climate',lens:'Impact',value:'sample'});
  p=planTransition(p,setup,'Coordinator',{type:'disposition',topic:'Climate',lens:'Impact',value:'propose screened out'});
  expect(p.facts.screenings[key('Climate','Financial')].disposition).toBe('unresolved');
  expect(gaps(p,setup,record).map(g=>g.id)).toContain('electricity');
  p=planTransition(p,setup,'Coordinator',{type:'evidence',topic:'Climate',lens:'Impact',value:'missing'});
  expect(p.facts.screenings[key('Climate','Impact')].disposition).toBe('unresolved');
 });
 it('retains snapshots and reopens review on boundary or profile change',()=>{
  const original=planTransition(initialPlan(),setup,'Coordinator',{type:'request'});
  const edited=planTransition(original,setup,'Coordinator',{type:'control',value:'sample operational control'});
  expect(planStale(edited,setup)).toBe(true);
  expect(original.history[0].facts.control).toBe('unknown');
  const resubmitted=planTransition(edited,setup,'Coordinator',{type:'request'});
  expect(currentPlan(resubmitted,setup)?.facts.control).toBe('sample operational control');
  expect(resubmitted.history).toHaveLength(2);
  expect(planTransition(resubmitted,setup,'Coordinator',{type:'request'})).toBe(resubmitted);
  expect(planStale(resubmitted,{...setup,revision:2})).toBe(true);
 });
 it('removes only electricity gap after approval, not unsupported or applicability',()=>{
  const p=initialPlan();
  const submitted=submit(record,'Contributor',1000,true);
  expect(gaps(p,setup,submitted).some(g=>g.id==='electricity')).toBe(true);
  const approved=review(submitted,'Reviewer',submitted.revision,true);
  const remaining=gaps(p,setup,approved).map(g=>g.id);
  expect(remaining).not.toContain('electricity');
  expect(remaining).toEqual(expect.arrayContaining(['unsupported','scope3','boundary','applicability','consultation']));
 });
 it('denies all non-coordinator mutations and resets independently',()=>{
  for(const role of ['Contributor','Reviewer','Management approver','Publisher','Assurance practitioner','Viewer','Tenant admin','Platform admin'] as const)
   expect(()=>planTransition(initialPlan(),setup,role,{type:'request'})).toThrow(/Only the coordinator/);
  expect(initialPlan().history).toEqual([]);
  expect(initialPlan().revision).toBe(1);
 });
});
