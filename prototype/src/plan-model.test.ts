import {describe,it,expect} from 'vitest';
import {initialPlan,planTransition,key,gaps,currentPlan,planStale,suggestion,activeAssessment,assessmentReady} from './plan-model';
import {initialSetup} from './onboarding-model';
import {initialRecord,submit,review} from './model';

describe('UX-06 plan simulation',()=>{
 const setup=initialSetup(),record=initialRecord();
 it('keeps missing evidence unresolved and lenses independent',()=>{
  let p=initialPlan();
  expect(()=>planTransition(p,setup,'Coordinator',{type:'disposition',topic:'Climate',lens:'Impact',value:'propose screened out'})).toThrow(/Missing evidence/);
  for(const index of [0,1] as const)p=planTransition(p,setup,'Coordinator',{type:'answer',topic:'Climate',lens:'Impact',index,value:'no'});
  p=planTransition(p,setup,'Coordinator',{type:'evidence-note',topic:'Climate',lens:'Impact',value:'Sample rationale'});
  p=planTransition(p,setup,'Coordinator',{type:'link-evidence',topic:'Climate',lens:'Impact',id:'E-1',linked:true});
  p=planTransition(p,setup,'Coordinator',{type:'disposition',topic:'Climate',lens:'Impact',value:'propose screened out'});
  expect(p.facts.screenings[key('Climate','Financial')].disposition).toBe('unresolved');
  expect(gaps(p,setup,record).map(g=>g.id)).toContain('electricity');
  p=planTransition(p,setup,'Coordinator',{type:'link-evidence',topic:'Climate',lens:'Impact',id:'E-1',linked:false});
  expect(p.facts.screenings[key('Climate','Impact')].disposition).toBe('unresolved');
 });
 it('suggests further assessment without auto-deciding and resets evidence when answers change',()=>{
  let p=initialPlan();
  const k=key('Water','Financial');
  p=planTransition(p,setup,'Coordinator',{type:'answer',topic:'Water',lens:'Financial',index:0,value:'yes'});
  expect(suggestion(p.facts.screenings[k])).toBe('further assessment');
  expect(p.facts.screenings[k].disposition).toBe('unresolved');
  p=planTransition(p,setup,'Coordinator',{type:'evidence-note',topic:'Water',lens:'Financial',value:'Sample rationale'});
  p=planTransition(p,setup,'Coordinator',{type:'link-evidence',topic:'Water',lens:'Financial',id:'E-1',linked:true});
  expect(()=>planTransition(p,setup,'Coordinator',{type:'disposition',topic:'Water',lens:'Financial',value:'propose screened out'})).toThrow();
  p=planTransition(p,setup,'Coordinator',{type:'disposition',topic:'Water',lens:'Financial',value:'further assessment'});
  p=planTransition(p,setup,'Coordinator',{type:'answer',topic:'Water',lens:'Financial',index:0,value:'unknown'});
  expect(p.facts.screenings[k]).toEqual({answers:['unknown','unanswered'],evidence:'missing',evidenceNote:'',references:[],disposition:'unresolved'});
  expect(suggestion(p.facts.screenings[k])).toBe('unresolved');
 });
 it('archives each annual review, opens fresh evidence and leaves prior snapshots unchanged',()=>{
  const k=key('Climate','Impact');
  let p=initialPlan();
  p=planTransition(p,setup,'Coordinator',{type:'answer',topic:'Climate',lens:'Impact',index:0,value:'yes'});
  p=planTransition(p,setup,'Coordinator',{type:'evidence-note',topic:'Climate',lens:'Impact',value:'Sample rationale'});
  p=planTransition(p,setup,'Coordinator',{type:'link-evidence',topic:'Climate',lens:'Impact',id:'E-1',linked:true});
  p=planTransition(p,setup,'Coordinator',{type:'disposition',topic:'Climate',lens:'Impact',value:'further assessment'});
  p=planTransition(p,setup,'Coordinator',{type:'request'});
  const old=p;
  p=planTransition(p,setup,'Coordinator',{type:'next-materiality-year'});
  expect(p.facts.materialityYear).toBe(2027);
  expect(p.facts.materialityHistory[0].screenings[k].disposition).toBe('further assessment');
  expect(p.facts.screenings[k]).toEqual({answers:['unanswered','unanswered'],evidence:'missing',evidenceNote:'',references:[],disposition:'unresolved'});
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

describe('detailed sample materiality assessment',()=>{
 const setup=initialSetup(),record=initialRecord(),topic='Climate',lens='Impact',k=key(topic,lens);
 const transition=(p:ReturnType<typeof initialPlan>,a:Parameters<typeof planTransition>[3])=>planTransition(p,setup,'Coordinator',a);
 function draft(){
  let p=initialPlan();
  for(const index of [0,1] as const)p=transition(p,{type:'answer',topic,lens,index,value:'yes'});
  p=transition(p,{type:'evidence-note',topic,lens,value:'Sample support'});
  p=transition(p,{type:'link-evidence',topic,lens,id:'E-1',linked:true});
  p=transition(p,{type:'disposition',topic,lens,value:'further assessment'});
  expect(()=>transition(p,{type:'submit-assessment',topic,lens})).toThrow(/Complete both answers/);
  for(const [field,value] of Object.entries({significance:'high',likelihood:'actual',context:'sample scale',consultation:'sample consultation',rationale:'sample note',outcome:'material'}) as [keyof import('./plan-model').AssessmentFields,string][])p=transition(p,{type:'assessment',topic,lens,field,value});
  return p;
 }
 it('requires an explicit independent decision on the current revision; retains history and never clears obligations',()=>{
  const p=draft();
  expect(assessmentReady(p.facts.screenings[k])).toBe(true);
  const submitted=transition(p,{type:'submit-assessment',topic,lens});
  const action={type:'review-assessment',topic,lens,decision:'confirmed',note:'sample independent rationale',submittedRevision:submitted.revision,access:'Assigned'} as const;
  expect(()=>planTransition(submitted,setup,'Coordinator',action)).toThrow(/Assigned independent/);
  for(const access of ['Own submission','Other tenant','Revoked','Expired'])expect(()=>planTransition(submitted,setup,'Reviewer',{...action,access})).toThrow();
  expect(()=>planTransition(submitted,setup,'Reviewer',{...action,note:''})).toThrow();
  expect(()=>planTransition(submitted,{...setup,revision:2},'Reviewer',action)).toThrow();
  expect(()=>planTransition(submitted,setup,'Reviewer',{...action,submittedRevision:1})).toThrow();
  const confirmed=planTransition(submitted,setup,'Reviewer',action);
  expect(activeAssessment(confirmed.facts.screenings[k],setup.revision)?.status).toBe('confirmed');
  expect(gaps(confirmed,setup,record).map(g=>g.id)).toEqual(expect.arrayContaining(['applicability','consultation','electricity','scope3']));
  const edited=transition(confirmed,{type:'assessment',topic,lens,field:'rationale',value:'changed'});
  expect(activeAssessment(edited.facts.screenings[k],setup.revision)).toBeUndefined();
  expect(edited.facts.screenings[k].assessment?.history).toHaveLength(2);
  expect(()=>planTransition(edited,setup,'Reviewer',action)).toThrow();
  const evidenceChanged=transition(confirmed,{type:'evidence-note',topic,lens,value:'Updated supporting note'});
  expect(activeAssessment(evidenceChanged.facts.screenings[k],setup.revision)).toBeUndefined();
  expect(evidenceChanged.facts.screenings[k].assessment?.history[0].evidenceNote).toBe('Sample support');
  expect(evidenceChanged.facts.screenings[k].assessment?.history[0].references[0].id).toBe('E-1');
  const annual=transition(confirmed,{type:'next-materiality-year'});
  expect(annual.facts.screenings[k].assessment).toBeUndefined();
  expect(annual.facts.materialityHistory[0].screenings[k].assessment?.history.at(-1)?.status).toBe('confirmed');
 });
 it('returns for changes and invalidates decisions on screening or framework changes',()=>{
  const submitted=transition(draft(),{type:'submit-assessment',topic,lens});
  const returned=planTransition(submitted,setup,'Reviewer',{type:'review-assessment',topic,lens,decision:'returned',note:'More detail',submittedRevision:submitted.revision,access:'Assigned'});
  expect(activeAssessment(returned.facts.screenings[k],setup.revision)?.status).toBe('returned');
  const edited=transition(returned,{type:'answer',topic,lens,index:0,value:'unknown'});
  expect(assessmentReady(edited.facts.screenings[k])).toBe(false);
  expect(edited.facts.screenings[k].assessment?.fields.rationale).toBe('');
  expect(edited.facts.screenings[k].assessment?.history).toHaveLength(2);
  expect(edited.facts.screenings[k].assessment?.history[0].answers).toEqual(['yes','yes']);
  const changed=transition(submitted,{type:'framework',value:'GRI exploration'});
  expect(activeAssessment(changed.facts.screenings[k],setup.revision)).toBeUndefined();
 });
});

describe('U-07 evidence catalogue and investigation',()=>{
 const setup=initialSetup(),topic='Climate',lens='Impact',k=key(topic,lens);
 const go=(p:ReturnType<typeof initialPlan>,a:Parameters<typeof planTransition>[3])=>planTransition(p,setup,'Coordinator',a);
 it('allows investigation with missing or uncertain evidence but never low relevance or submission',()=>{
  let p=go(initialPlan(),{type:'answer',topic,lens,index:0,value:'unknown'});
  p=go(p,{type:'disposition',topic,lens,value:'further assessment'});
  p=go(p,{type:'assessment',topic,lens,field:'context',value:'Investigate cloud usage'});
  expect(p.facts.screenings[k].assessment?.fields.context).toBe('Investigate cloud usage');
  expect(assessmentReady(p.facts.screenings[k])).toBe(false);
  expect(()=>go(p,{type:'submit-assessment',topic,lens})).toThrow();
  expect(()=>go(p,{type:'disposition',topic,lens,value:'propose screened out'})).toThrow();
  expect(gaps(p,setup,initialRecord()).find(g=>g.id==='screening')?.detail).toContain('12 lack preliminary support');
 });
 it('reuses distinct sample metadata, requires notes, and stores original snapshots',()=>{
  let p=initialPlan();
  for(const index of [0,1] as const)p=go(p,{type:'answer',topic,lens,index,value:'no'});
  p=go(p,{type:'add-evidence',topic,lens,category:'Internal assessments',title:'Sample review memo'});
  expect(p.facts.screenings[k].evidence).toBe('missing');
  expect(()=>go(p,{type:'disposition',topic,lens,value:'propose screened out'})).toThrow();
  p=go(p,{type:'evidence-note',topic,lens,value:'Fictional explanation'});
  p=go(p,{type:'disposition',topic,lens,value:'propose screened out'});
  p=go(p,{type:'link-evidence',topic,lens:'Financial',id:'E-4',linked:true});
  expect(p.facts.evidenceCatalogue).toHaveLength(4);
  expect(p.facts.screenings[key(topic,'Financial')].references[0]).toEqual(p.facts.screenings[k].references[0]);
  expect(p.facts.screenings[key(topic,'Financial')].evidence).toBe('missing');
  p=go(p,{type:'next-materiality-year'});
  expect(p.facts.screenings[k].references).toEqual([]);
  expect(p.facts.materialityHistory[0].screenings[k].evidenceNote).toBe('Fictional explanation');
  expect(p.facts.materialityHistory[0].screenings[k].references[0].title).toBe('Sample review memo');
  p=go(p,{type:'link-evidence',topic,lens,id:'E-4',linked:true});
  expect(p.facts.screenings[k].evidence).toBe('missing');
  expect(()=>go(p,{type:'link-evidence',topic,lens,id:'unknown',linked:true})).toThrow();
 });
});

describe('Scope 3 candidate register',()=>{
 it('retains historical responses and never treats them as approved exclusions',()=>{
  const setup=initialSetup();
  let p=initialPlan();
  p=planTransition(p,setup,'Coordinator',{type:'scope3',id:1,patch:{answer:'propose not applicable',priority:'lower priority',note:'Fictional explanation'}});
  expect(p.facts.scope3?.entries[1]?.answer).toBe('propose not applicable');
  expect(()=>planTransition(p,setup,'Reviewer',{type:'scope3',id:2,patch:{answer:'potentially applicable'}})).toThrow();
  p=planTransition(p,setup,'Coordinator',{type:'boundary',action:{type:'next-year'}});
  p=planTransition(p,setup,'Coordinator',{type:'scope3',id:1,patch:{answer:'potentially applicable'}});
  expect(p.facts.scope3?.year).toBe(2027);
  expect(p.facts.scope3?.entries[1]?.note).toBe('');
  expect(p.facts.scope3History?.[0].entries[1]?.note).toBe('Fictional explanation');
 });
});
