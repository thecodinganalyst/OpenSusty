import {describe,it,expect} from 'vitest';
import {initialSetup,setupTransition,applicability,currentRequest,staleRequest} from './onboarding-model';

const open=()=>setupTransition(setupTransition(setupTransition(initialSetup(),'Coordinator',{type:'sign-in',valid:true}),'Coordinator',{type:'invite',valid:true}),'Coordinator',{type:'workspace',permitted:true});
describe('UX-05 mock onboarding',()=>{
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
  const sample=setupTransition(open(),'Coordinator',{type:'fact',field:'revenue',value:'sample'});
  expect(sample.facts.assets).toBe('unknown');
  expect(applicability(sample)).toBe('UNRESOLVED');
 });
 it('keeps prior review request immutable and reopens changed facts',()=>{
  const profile=open();
  const first=setupTransition(setupTransition(profile,'Coordinator',{type:'profile-next'}),'Coordinator',{type:'request'});
  expect(currentRequest(first)?.revision).toBe(1);
  const edited=setupTransition(setupTransition(first,'Coordinator',{type:'edit'}),'Coordinator',{type:'fact',field:'assets',value:'sample'});
  expect(staleRequest(edited)).toBe(true);
  expect(edited.requests[0].facts.assets).toBe('unknown');
  expect(applicability(edited)).toBe('UNRESOLVED');
  const second=setupTransition(setupTransition(edited,'Coordinator',{type:'profile-next'}),'Coordinator',{type:'request'});
  expect(second.requests.map(r=>r.revision)).toEqual([1,2]);
  expect(staleRequest(second)).toBe(false);
  expect(initialSetup().requests).toEqual([]);
 });
 it('lets undecided users save without implying voluntary decision',()=>{
  const undecided=setupTransition(open(),'Coordinator',{type:'objective',value:'undecided'});
  const review=setupTransition(undecided,'Coordinator',{type:'profile-next'});
  expect(()=>setupTransition(review,'Coordinator',{type:'request'})).toThrow('voluntary');
  expect(setupTransition(review,'Coordinator',{type:'save'}).savedRevision).toBe(2);
 });
});
