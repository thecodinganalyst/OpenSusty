import {describe,it,expect} from 'vitest';
import {initialPlan,planTransition,type PlanFacts} from './plan-model';
import {initialSetup} from './onboarding-model';
import {blankActivity,currentBatch,generateRequests,initialCollectionPlan,requestTransition,type ActivityDraft,type RequestConfig} from './collection-plan-model';
import {initialCollectedEmissions,collectedPreview,runCollectedCalculation,selectCollectedFactor,collectedInputKey} from './collected-emissions-model';
import type {SourceType} from './boundary-model';
import {startNextReportingYear} from './reporting-cycle-model';

function scenario(control:PlanFacts['control']='sample operational control',nextYear=false,sources:SourceType[]=['electricity','fuel','refrigerants','thermal','vehicles']){
 let setup=initialSetup();let plan=initialPlan();
 const step=(action:Parameters<typeof planTransition>[3])=>plan=planTransition(plan,setup,'Coordinator',action);
 if(nextYear){const next=startNextReportingYear(plan,setup,'Coordinator',2026);plan=next.plan;setup=next.setup;}
 step({type:'control',value:control});step({type:'boundary',action:{type:'include',id:'F1',included:true}});step({type:'boundary',action:{type:'rationale',value:'Fictional control'}});
 sources.forEach(source=>step({type:'boundary',action:{type:'source',facility:'F1',source,patch:{answer:'yes'}}}));
 step({type:'boundary',action:{type:'snapshot'}});
 const config:Record<string,RequestConfig>=Object.fromEntries(sources.map(s=>['F1:'+s,{frequency:'Annual',assignee:'Facilities contributor',days:15}]));
 let collection=generateRequests(initialCollectionPlan(),plan,setup,'Coordinator',config);
 const submit=(source:SourceType,draft?:ActivityDraft,review=true)=>{
  const r=currentBatch(collection,plan,setup)!.requests.find(r=>r.sourceType===source)!;
  collection=requestTransition(collection,plan,setup,'Contributor',r.id,'submit','Fictional evidence','Assigned',draft);
  if(review)collection=requestTransition(collection,plan,setup,'Reviewer',r.id,'review','Sample review');
 };
 return {setup,get plan(){return plan},get collection(){return collection},step,submit};
}
const quantity=(source:SourceType,q:string)=>({...blankActivity(source),quantity:q,periodChecked:true});
describe('collected-data illustrative calculation',()=>{
 it('only illustrates reviewed compatible inputs, pins factor and review evidence, never fills missing with zero',()=>{
  const x=scenario();
  let state=initialCollectedEmissions();
  expect(collectedPreview(state,x.collection,x.plan,x.setup)).toMatchObject({scheduled:5,reviewed:0,calculated:0,scope1:null,location:null});
  x.submit('electricity',quantity('electricity','10000'),false);
  expect(collectedPreview(state,x.collection,x.plan,x.setup)?.location).toBeNull();
  // Return and resubmit the exact current request, retaining the earlier submission.
  let coll=x.collection;const id=currentBatch(coll,x.plan,x.setup)!.requests.find(r=>r.sourceType==='electricity')!.id;
  coll=requestTransition(coll,x.plan,x.setup,'Reviewer',id,'return','Correct quantity');
  coll=requestTransition(coll,x.plan,x.setup,'Contributor',id,'submit','Corrected sample bill','Assigned',quantity('electricity','10000'));
  coll=requestTransition(coll,x.plan,x.setup,'Reviewer',id,'review','Reviewed corrected sample');
  const pendingKey=collectedInputKey(x.collection,x.plan,x.setup);
  expect(collectedInputKey(coll,x.plan,x.setup)).not.toBe(pendingKey);
  state=runCollectedCalculation(state,'Coordinator',coll,x.plan,x.setup);
  expect(state.runs[0]).toMatchObject({location:4,scope1:null,calculated:1});
  expect(state.runs[0].lines.find(l=>l.sourceType==='electricity')).toMatchObject({submissionRevision:3,reviewRevision:4,evidence:'Corrected sample bill',reviewNote:'Reviewed corrected sample',factor:{id:'mock-electricity-v1',version:'1'},result:4});
  state=selectCollectedFactor(state,'Coordinator','mock-electricity-v2');
  state=runCollectedCalculation(state,'Coordinator',coll,x.plan,x.setup);
  expect(state.runs.map(r=>r.location)).toEqual([4,4.2]);
  expect(state.runs[0].lines.find(l=>l.sourceType==='electricity')?.factor?.version).toBe('1');
  expect(()=>runCollectedCalculation(state,'Reviewer',coll,x.plan,x.setup)).toThrow(/Coordinator/);
  expect(()=>selectCollectedFactor(state,'Reviewer','mock-electricity-v1')).toThrow(/Coordinator/);
  expect(()=>selectCollectedFactor(state,'Coordinator','mock-fuel-v1')).toThrow();
  x.step({type:'control',value:'sample financial control'});
  expect(collectedInputKey(coll,x.plan,x.setup)).toBeUndefined();
  expect(()=>runCollectedCalculation(state,'Coordinator',coll,x.plan,x.setup)).toThrow(/No current/);
  expect(state.runs[0].location).toBe(4);
 });
 it('calculates stationary diesel and explicit zero electricity; keeps unresolved refrigerants, mobile fuel and thermal investigations visible',()=>{
  const x=scenario();
  x.submit('electricity',{...quantity('electricity','0'),basis:'explicit zero'});
  x.submit('fuel',quantity('fuel','1000'));
  x.submit('vehicles',quantity('vehicles','200'));
  x.submit('refrigerants',{...blankActivity('refrigerants'),refrigerant:'Unknown',periodChecked:true});
  x.submit('thermal');
  const state=initialCollectedEmissions();
  const r=collectedPreview(state,x.collection,x.plan,x.setup)!;
  expect(r).toMatchObject({location:0,scope1:2.7,calculated:2,reviewed:5,scheduled:5});
  expect(r.lines.find(l=>l.sourceType==='refrigerants')).toMatchObject({finding:expect.stringContaining('not measured leakage')});
  expect(r.lines.find(l=>l.sourceType==='thermal')?.result).toBeUndefined();
  expect(r.lines.find(l=>l.sourceType==='vehicles')?.result).toBeUndefined();
  const blocked=collectedPreview(selectCollectedFactor(state,'Coordinator','blocked-candidate'),x.collection,x.plan,x.setup)!;
  expect(blocked.location).toBeNull();expect(blocked.scope1).toBe(2.7);
 });
 it('blocks incompatible fuel, duplicate schedule, unverified lineage, unsupported year and allocation',()=>{
  const x=scenario();
  x.submit('fuel',{...quantity('fuel','20'),fuel:'Natural gas'});
  x.submit('electricity',{...quantity('electricity','100'),basis:'estimated',method:'Sample estimate'});
  const state=initialCollectedEmissions();
  const p=collectedPreview(state,x.collection,x.plan,x.setup)!;
  expect(p.scope1).toBeNull();expect(p.location).toBe(0.04);
  expect(p.lines.find(l=>l.sourceType==='electricity')?.activity?.method).toBe('Sample estimate');
  const dup=structuredClone(x.collection);dup.batches[0].requests.push(dup.batches[0].requests[0]);
  expect(collectedPreview(state,dup,x.plan,x.setup)?.location).toBeNull();
  const invalid=structuredClone(x.collection);invalid.batches[0].requests[0].history.pop();
  expect(collectedPreview(state,invalid,x.plan,x.setup)?.location).toBeNull();
  const future=scenario('sample operational control',true,['electricity']);future.submit('electricity',quantity('electricity','100'));
  expect(collectedPreview(state,future.collection,future.plan,future.setup)?.location).toBeNull();
  const equity=scenario('sample equity share',false,['electricity']);equity.submit('electricity',quantity('electricity','100'));
  expect(collectedPreview(state,equity.collection,equity.plan,equity.setup)?.location).toBeNull();
 });
});
