import {describe,it,expect} from 'vitest';
import {initialSetup,setupTransition,applicability,currentRequest,staleRequest,validSampleAmount,displaySampleAmount} from './onboarding-model';

const open=()=>setupTransition(setupTransition(setupTransition(initialSetup(),'Coordinator',{type:'sign-in',valid:true}),'Coordinator',{type:'invite',valid:true}),'Coordinator',{type:'workspace',permitted:true});
const voluntary=()=>setupTransition(open(),'Coordinator',{type:'objective',value:'voluntary',selected:true});
describe('UX-05 mock onboarding',()=>{
 it('distinguishes unknown and zero from invalid amounts',()=>{
  for(const v of [null,'0','1,200,000.50','1000000'])expect(validSampleAmount(v)).toBe(true);
  for(const v of ['','-1','Infinity','1e9','12,00','12.345'])expect(validSampleAmount(v)).toBe(false);
  const state=setupTransition(open(),'Coordinator',{type:'fact',field:'revenue',value:'-1'});
  expect(()=>setupTransition(state,'Coordinator',{type:'profile-next'})).toThrow('valid sample amounts');
 });
 it('formats valid sample amounts without changing decimal precision or invalid/unknown values',()=>{
  for(const [input,display] of [['1200000','1,200,000'],['1234567890123.05','1,234,567,890,123.05'],['1,200,000.50','1,200,000.50'],['0','0'],['0.01','0.01'],['12,00','12,00'],['-1','-1'],['','']] as const)expect(displaySampleAmount(input)).toBe(display);
  expect(displaySampleAmount(null)).toBe('');
  expect(displaySampleAmount('1,200,000.50',true)).toBe('1200000.50');
  const profile=setupTransition(open(),'Coordinator',{type:'fact',field:'revenue',value:'1000000000'});
  expect(displaySampleAmount(profile.facts.revenue)).toBe('1,000,000,000');
  expect(profile.facts.objectives).toEqual([]);
  expect(applicability(profile)).toBe('UNRESOLVED');
 });
 it('does not allow a non-coordinator or stage bypass',()=>{
  expect(()=>setupTransition(initialSetup(),'Platform admin',{type:'sign-in',valid:true})).toThrow();
  expect(()=>setupTransition(initialSetup(),'Coordinator',{type:'workspace',permitted:true})).toThrow();
  expect(()=>setupTransition(initialSetup(),'Coordinator',{type:'save'})).toThrow();
 });
 it('rejects expired session and invitation and inaccessible workspace',()=>{
  const seed=initialSetup();
  expect(()=>setupTransition(seed,'Coordinator',{type:'sign-in',valid:false})).toThrow('expired');
  const signed=setupTransition(seed,'Coordinator',{type:'sign-in',valid:true});
  expect(()=>setupTransition(signed,'Coordinator',{type:'invite',valid:false})).toThrow('expired');
  const invited=setupTransition(signed,'Coordinator',{type:'invite',valid:true});
  expect(()=>setupTransition(invited,'Coordinator',{type:'workspace',permitted:false})).toThrow('unavailable');
  expect(invited.step).toBe('workspace');
 });
 it('saves a draft without claiming applicability',()=>{
  const profile=open();
  const saved=setupTransition(profile,'Coordinator',{type:'save'});
  expect(saved.savedRevision).toBe(1);
  expect(saved.step).toBe('profile');
  expect(applicability(saved)).toBe('UNRESOLVED');
 });
 it('preserves unknown and sample facts without evaluating rules',()=>{
  const sample=setupTransition(open(),'Coordinator',{type:'fact',field:'revenue',value:'1200000'});
  expect(sample.facts.assets).toBeNull();
  expect(applicability(sample)).toBe('UNRESOLVED');
 });
 it('keeps prior review request immutable and reopens changed facts',()=>{
  const profile=voluntary();
  const first=setupTransition(setupTransition(profile,'Coordinator',{type:'profile-next'}),'Coordinator',{type:'request'});
  expect(currentRequest(first)?.revision).toBe(2);
  const edited=setupTransition(setupTransition(first,'Coordinator',{type:'edit'}),'Coordinator',{type:'fact',field:'assets',value:'0'});
  expect(staleRequest(edited)).toBe(true);
  expect(edited.requests[0].facts.assets).toBeNull();
  expect(applicability(edited)).toBe('UNRESOLVED');
  const second=setupTransition(setupTransition(edited,'Coordinator',{type:'profile-next'}),'Coordinator',{type:'request'});
  expect(second.requests.map(r=>r.revision)).toEqual([2,3]);
  expect(staleRequest(second)).toBe(false);
  expect(initialSetup().requests).toEqual([]);
 });
 it('keeps overlapping objectives in the historical request without deciding applicability',()=>{
  let profile=open();
  for(const value of ['statutory','customer','other'] as const)profile=setupTransition(profile,'Coordinator',{type:'objective',value,selected:true});
  profile=setupTransition(profile,'Coordinator',{type:'other-objective',value:'Fictional community request'});
  const request=setupTransition(setupTransition(profile,'Coordinator',{type:'profile-next'}),'Coordinator',{type:'request'});
  expect(request.requests[0].facts.objectives).toEqual(['statutory','customer','other']);
  expect(request.requests[0].facts.otherObjective).toBe('Fictional community request');
  expect(applicability(request)).toBe('UNRESOLVED');
  const edited=setupTransition(setupTransition(request,'Coordinator',{type:'edit'}),'Coordinator',{type:'objective',value:'other',selected:false});
  expect(edited.facts.otherObjective).toBe('');
  expect(edited.requests[0].facts.objectives).toContain('other');
 });
 it('lets undecided users save without implying voluntary decision',()=>{
  const undecided=open();
  const review=setupTransition(undecided,'Coordinator',{type:'profile-next'});
  expect(()=>setupTransition(review,'Coordinator',{type:'request'})).toThrow('at least one');
  expect(setupTransition(review,'Coordinator',{type:'save'}).savedRevision).toBe(1);
 });
});
