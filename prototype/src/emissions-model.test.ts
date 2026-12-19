import {describe,expect,it} from 'vitest';
import {initialRecord,submit,review} from './model';
import {initialEmissions,changeSelection,runCalculation,screenCategory,inputKey} from './emissions-model';
describe('emissions prototype',()=>{
 it('pins synthetic partial results, separately calculates market sample and retains old revisions',()=>{
  const record=initialRecord(); const state=initialEmissions(record);
  expect(state.runs[0]).toMatchObject({scope1:2.7,location:4,market:null,months:11});
  const next=runCalculation(changeSelection(state,'Coordinator',{location:'mock-electricity-v2',market:true,failure:false}),'Coordinator',record);
  expect(next.runs[1].location).toBeCloseTo(4.2);expect(next.runs[1].market).toBeCloseTo(2.3);
  expect(next.runs[0]).toEqual(state.runs[0]);
  expect(next.runs[1].lines[1].factor.id).toBe('mock-electricity-v2');
 });
 it.each(['','blocked-candidate','mock-fuel-v1'])('does not calculate missing, blocked or incompatible factor %s',location=>{
  const record=initialRecord();const state=initialEmissions(record);
  const next=runCalculation(changeSelection(state,'Coordinator',{location,market:false,failure:false}),'Coordinator',record);
  expect(next.runs[1].location).toBeNull();expect(next.runs[1].scope1).toBe(2.7);
  expect(next.runs[1].issues.length).toBeGreaterThan(1);
 });
 it('keeps prior runs on failure; only approved revisions are included, including zero',()=>{
  const record=initialRecord();const state=initialEmissions(record);
  const failed=runCalculation(changeSelection(state,'Coordinator',{...state.selection,market:true,failure:true}),'Coordinator',record);
  expect(failed.runs[1]).toMatchObject({failed:true,location:null,market:null});
  const submitted=submit(record,'Contributor',1000,true);
  expect(runCalculation(state,'Coordinator',submitted).runs[1].location).toBe(4);
  const approved=review(submitted,'Reviewer',submitted.revision,true);
  expect(state.runs[0].inputKey).not.toBe(inputKey(approved));
  const run=runCalculation(state,'Coordinator',approved).runs[1];
  expect(run.location).toBeCloseTo(4.4);expect(run.months).toBe(12);
  expect(run.lines[1].inputs.at(-1)).toMatchObject({id:'elec-12',revision:approved.revision,quantity:1000});
  const zero=submit(record,'Contributor',0,true);
  const zeroRun=runCalculation(state,'Coordinator',review(zero,'Reviewer',zero.revision,true)).runs[1];
  expect(zeroRun.location).toBe(4);expect(zeroRun.months).toBe(12);
 });
 it('restricts mutations and screening never computes totals',()=>{
  const record=initialRecord();const state=initialEmissions(record);
  expect(()=>runCalculation(state,'Reviewer',record)).toThrow();
  expect(()=>changeSelection(state,'Management approver',state.selection)).toThrow();
  expect(()=>screenCategory(state,'Assurance practitioner',0,'Evidence needed')).toThrow();
  const next=screenCategory(state,'Coordinator',0,'Potentially relevant');
  expect(next.screening[0]).toBe('Potentially relevant');expect(next.runs).toEqual(state.runs);
  expect(initialEmissions(record).screening.every(s=>s==='Not assessed')).toBe(true);
 });
});
