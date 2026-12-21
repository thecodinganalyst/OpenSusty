import {describe,it,expect} from 'vitest';
import {initialPlan,planTransition,key,gaps,currentPlan,planStale,suggestion} from './plan-model';
import {initialSetup} from './onboarding-model';
import {initialRecord,submit,review} from './model';

describe('UX-06 plan simulation',()=>{
 const setup=initialSetup(),record=initialRecord();
 it('keeps missing evidence unresolved and lenses independent',()=>{
  let p=initialPlan();
  expect(()=>planTransition(p,setup,'Coordinator',{type:'disposition',topic:'Climate',lens:'Impact',value:'propose screened out'})).toThrow(/Missing evidence/);
  for(const index of [0,1] as const)p=planTransition(p,setup,'Coordinator',{type:'answer',topic:'Climate',lens:'Impact',index,value:'no'});
  p=planTransition(p,setup,'Coordinator',{type:'evidence',topic:'Climate',lens:'Impact',value:'sample'});
  p=planTransition(p,setup,'Coordinator',{type:'disposition',topic:'Climate',lens:'Impact',value:'propose screened out'});
  expect(p.facts.screenings[key('Climate','Financial')].disposition).toBe('unresolved');
  expect(gaps(p,setup,record).map(g=>g.id)).toContain('electricity');
  p=planTransition(p,setup,'Coordinator',{type:'evidence',topic:'Climate',lens:'Impact',value:'missing'});
  expect(p.facts.screenings[key('Climate','Impact')].disposition).toBe('unresolved');
 });
 it('suggests further assessment without auto-deciding and resets evidence when answers change',()=>{
  let p=initialPlan();
  const k=key('Water','Financial');
  p=planTransition(p,setup,'Coordinator',{type:'answer',topic:'Water',lens:'Financial',index:0,value:'yes'});
  expect(suggestion(p.facts.screenings[k])).toBe('further assessment');
  expect(p.facts.screenings[k].disposition).toBe('unresolved');
  p=planTransition(p,setup,'Coordinator',{type:'evidence',topic:'Water',lens:'Financial',value:'sample'});
  expect(()=>planTransition(p,setup,'Coordinator',{type:'disposition',topic:'Water',lens:'Financial',value:'propose screened out'})).toThrow();
  p=planTransition(p,setup,'Coordinator',{type:'disposition',topic:'Water',lens:'Financial',value:'further assessment'});
  p=planTransition(p,setup,'Coordinator',{type:'answer',topic:'Water',lens:'Financial',index:0,value:'unknown'});
  expect(p.facts.screenings[k]).toEqual({answers:['unknown','unanswered'],evidence:'missing',disposition:'unresolved'});
  expect(suggestion(p.facts.screenings[k])).toBe('unresolved');
 });
 it('archives each annual review, opens fresh evidence and leaves prior snapshots unchanged',()=>{
  const k=key('Climate','Impact');
  let p=initialPlan();
  p=planTransition(p,setup,'Coordinator',{type:'answer',topic:'Climate',lens:'Impact',index:0,value:'yes'});
  p=planTransition(p,setup,'Coordinator',{type:'evidence',topic:'Climate',lens:'Impact',value:'sample'});
  p=planTransition(p,setup,'Coordinator',{type:'disposition',topic:'Climate',lens:'Impact',value:'further assessment'});
  p=planTransition(p,setup,'Coordinator',{type:'request'});
  const old=p;
  p=planTransition(p,setup,'Coordinator',{type:'next-materiality-year'});
  expect(p.facts.materialityYear).toBe(2027);
  expect(p.facts.materialityHistory[0].screenings[k].disposition).toBe('further assessment');
  expect(p.facts.screenings[k]).toEqual({answers:['unanswered','unanswered'],evidence:'missing',disposition:'unresolved'});
  expect(planStale(p,setup)).toBe(true);
  expect(old.history[0].facts.materialityYear).toBe(2026);
  p=planTransition(p,setup,'Coordinator',{type:'answer',topic:'Climate',lens:'Impact',index:0,value:'no'});
  expect(p.facts.materialityHistory[0].screenings[k].answers[0]).toBe('yes');
  p=planTransition(p,setup,'Coordinator',{type:'next-materiality-year'});
  expect(p.facts.materialityHistory.map(h=>h.year)).toEqual([2026,2027]);
  expect(p.facts.materialityYear).toBe(2028);
  expect(initialPlan().facts.materialityHistory).toEqual([]);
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
