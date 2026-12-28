import {describe,it,expect} from 'vitest';
import {initialPlan,planTransition} from './plan-model';
import {initialSetup} from './onboarding-model';
import {initialCollectionPlan,generateRequests,currentBatch,requestTransition,blankActivity,validateActivity,type RequestConfig} from './collection-plan-model';
describe('generated evidence request handoff',()=>{
 it('generates period-specific requests once, guards roles and revisions, keeps history',()=>{
  const setup=initialSetup();
  let plan=initialPlan();
  const step=(a:Parameters<typeof planTransition>[3])=>plan=planTransition(plan,setup,'Coordinator',a);
  step({type:'control',value:'sample operational control'});
  step({type:'boundary',action:{type:'include',id:'F1',included:true}});
  step({type:'boundary',action:{type:'rationale',value:'Fictional control'}});
  step({type:'boundary',action:{type:'source',facility:'F1',source:'electricity',patch:{answer:'yes'}}});
  step({type:'boundary',action:{type:'snapshot'}});
  const config:Record<string,RequestConfig>={'F1:electricity':{frequency:'Quarterly',assignee:'Facilities contributor',days:15}};
  const initial=initialCollectionPlan();
  expect(()=>generateRequests(initial,plan,setup,'Contributor',config)).toThrow();
  expect(()=>generateRequests(initial,plan,setup,'Coordinator',{})).toThrow(/Assign every/);
  let s=generateRequests(initial,plan,setup,'Coordinator',config);
  const batch=currentBatch(s,plan,setup)!;
  expect(batch.requests.map(r=>[r.period,r.due])).toEqual([['2026 Q1','2026-04-15'],['2026 Q2','2026-07-15'],['2026 Q3','2026-10-15'],['2026 Q4','2027-01-15']]);
  expect(generateRequests(s,plan,setup,'Coordinator',config)).toBe(s);
  const id=batch.requests[0].id;
  const activity={...blankActivity('electricity'),quantity:'250.5',periodChecked:true};
  expect(()=>requestTransition(s,plan,setup,'Coordinator',id,'submit','Note')).toThrow();
  s=requestTransition(s,plan,setup,'Contributor',id,'submit','Fictional bill','Assigned',activity);
  expect(()=>requestTransition(s,plan,setup,'Reviewer',id,'review','Note','Other tenant')).toThrow();
  s=requestTransition(s,plan,setup,'Reviewer',id,'return','Clarify');
  s=requestTransition(s,plan,setup,'Contributor',id,'submit','Revised sample','Assigned',{...activity,quantity:'260'});
  s=requestTransition(s,plan,setup,'Reviewer',id,'review','Reviewed evidence');
  expect(currentBatch(s,plan,setup)?.requests[0].history.map(x=>x.activity?.quantity)).toEqual([250.5,250.5,260,260]);
  expect(currentBatch(s,plan,setup)?.requests[0].history.map(x=>x.status)).toEqual(['submitted','returned','submitted','reviewed']);
  step({type:'control',value:'sample financial control'});
  expect(currentBatch(s,plan,setup)).toBeUndefined();
  expect(()=>requestTransition(s,plan,setup,'Reviewer',id,'review','Note')).toThrow();
  expect(s.batches[0].requests[0].status).toBe('reviewed');
 });
});

 describe('source-specific activity validation',()=>{
 it('protects missing and explicit zero, validates units and estimation',()=>{
  const el={...blankActivity('electricity'),periodChecked:true};
  expect(()=>validateActivity('electricity',el)).toThrow();
  expect(()=>validateActivity('electricity',{...el,quantity:'0'})).toThrow();
  expect(validateActivity('electricity',{...el,basis:'explicit zero',quantity:'0'})).toMatchObject({quantity:0,unit:'kWh',basis:'explicit zero'});
  expect(()=>validateActivity('electricity',{...el,quantity:'-1'})).toThrow();
  expect(()=>validateActivity('electricity',{...el,quantity:'Infinity'})).toThrow();
  expect(()=>validateActivity('electricity',{...el,quantity:'1e3'})).toThrow();
  expect(()=>validateActivity('electricity',{...el,quantity:'10',periodChecked:false})).toThrow();
  const estimate={...el,basis:'estimated' as const,quantity:'10.5'};
  expect(()=>validateActivity('electricity',estimate)).toThrow(/estimation/);
  expect(validateActivity('electricity',{...estimate,method:'Sample method'})).toMatchObject({quantity:10.5,method:'Sample method'});
  expect(validateActivity('fuel',{...el,quantity:'32.5',fuel:'Natural gas'})).toMatchObject({quantity:32.5,unit:'m³',fuel:'Natural gas'});
  expect(()=>validateActivity('vehicles',{...el,quantity:'32.5',fuel:'Natural gas'})).toThrow();
  expect(validateActivity('vehicles',{...el,quantity:'5',fuel:'Petrol'})).toMatchObject({unit:'L',fuel:'Petrol'});
 });
 it('does not equate refrigerant additions or absent records with emissions; investigation is nonnumeric',()=>{
  const ref={...blankActivity('refrigerants'),periodChecked:true,refrigerant:'R-32'};
  expect(validateActivity('refrigerants',ref)).toEqual({basis:'unavailable',refrigerant:'R-32',periodChecked:true});
  expect(validateActivity('refrigerants',{...ref,basis:'no records'})).not.toHaveProperty('quantity');
  expect(()=>validateActivity('refrigerants',{...ref,basis:'no records',quantity:'0'})).toThrow();
  expect(validateActivity('refrigerants',{...ref,basis:'actual',quantity:'0.5'})).toMatchObject({quantity:0.5,unit:'kg refrigerant added'});
  expect(()=>validateActivity('refrigerants',{...ref,basis:'explicit zero',quantity:'0'})).toThrow();
  expect(()=>validateActivity('thermal',ref)).toThrow(/Investigation/);
  expect(validateActivity('thermal')).toBeUndefined();
 });
 });
