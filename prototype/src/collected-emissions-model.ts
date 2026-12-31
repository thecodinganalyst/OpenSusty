// Separate, synthetic calculation workspace for the current generated collection batch.
import {factors} from './emissions-model';
import {currentBatch,type CollectionPlan,type WorkRequest} from './collection-plan-model';
import type {Plan} from './plan-model';
import type {Setup} from './onboarding-model';
import type {Role} from './model';

type Factor=typeof factors[number];
export type CollectedLine={
 requestId:string;sourceId:string;entity:string;facility:string;label:string;period:string;
 status:WorkRequest['status'];sourceType:WorkRequest['sourceType'];submissionRevision?:number;reviewRevision?:number;
 activity?:WorkRequest['activity'];evidence?:string;reviewNote?:string;factor?:Factor;result?:number;
 method?:'Scope 1 · stationary diesel'|'Scope 2 · location-based';finding?:string;
};
export type CollectedRun={id:number;inputKey:string;batchKey:string;year:number;locationFactorId:string;control:string;lines:CollectedLine[];scope1:number|null;location:number|null;calculated:number;reviewed:number;scheduled:number};
export type CollectedEmissionsState={locationFactorId:string;runs:CollectedRun[]};
export const initialCollectedEmissions=():CollectedEmissionsState=>({locationFactorId:'mock-electricity-v1',runs:[]});
export const collectedInputKey=(collection:CollectionPlan,plan:Plan,setup:Setup)=>{
 const batch=currentBatch(collection,plan,setup);
 return batch?JSON.stringify([batch.key,batch.requests]):undefined;
};
export const collectedFactorOptions=()=>factors.filter(f=>f.method==='location');
export function selectCollectedFactor(state:CollectedEmissionsState,role:Role,id:string):CollectedEmissionsState{
 if(role!=='Coordinator')throw Error('Coordinator only.');
 if(id!==''&&!collectedFactorOptions().some(f=>f.id===id))throw Error('Unknown location factor.');
 return {...state,locationFactorId:id};
}
export function collectedPreview(state:CollectedEmissionsState,collection:CollectionPlan,plan:Plan,setup:Setup):CollectedRun|undefined{
 const batch=currentBatch(collection,plan,setup);
 const inputKey=collectedInputKey(collection,plan,setup);
 if(!batch||!inputKey)return undefined;
 // A repeated scheduled source/period must never add a second quantity.
 const counts=new Map<string,number>();
 const key=(r:WorkRequest)=>JSON.stringify([r.sourceId,r.period]);
 for(const r of batch.requests)counts.set(key(r),(counts.get(key(r))??0)+1);
 const lines=batch.requests.map((r):CollectedLine=>{
  const base:CollectedLine={requestId:r.id,sourceId:r.sourceId,sourceType:r.sourceType,entity:r.entity,facility:r.facility,label:r.label,period:r.period,status:r.status};
  const block=(finding:string):CollectedLine=>({...base,finding});
  if((counts.get(key(r))??0)>1)return block('Duplicate source and period — investigate before any calculation.');
  if(r.status!=='reviewed')return block('Sample review incomplete — not included, not zero.');
  const last=r.history.at(-1),submission=r.history.at(-2);
  if(last?.status!=='reviewed'||submission?.status!=='submitted'||JSON.stringify(submission.activity)!==JSON.stringify(last.activity)||JSON.stringify(r.activity)!==JSON.stringify(last.activity)||!submission.note.trim()||!last.note.trim())return block('Reviewed submission lineage unavailable — investigate.');
  base.submissionRevision=r.history.length-1;base.reviewRevision=r.history.length;
  base.activity=r.activity?{...r.activity}:undefined;base.evidence=submission.note;base.reviewNote=last.note;
  if(r.sourceType==='refrigerants')return block('Refrigerant additions or missing records are not measured leakage; method and evidence unresolved.');
  if(r.sourceType!=='electricity'&&r.sourceType!=='fuel')return block('No compatible synthetic method for this source; investigation remains open.');
  if(batch.year!==2026)return block('Synthetic factor examples are pinned to FY2026; no factor for this year.');
  if(plan.facts.control!=='sample operational control')return block('Only the sample operational-control proposal is illustrated; other control/allocation methods unresolved.');
  const a=r.activity;
  if(!a||!a.periodChecked||a.quantity===undefined||!Number.isFinite(a.quantity)||a.quantity<0||a.quantity>1e12||!['actual','estimated','explicit zero'].includes(a.basis)||(a.basis==='explicit zero'?a.quantity!==0:a.quantity===0)||(a.basis==='estimated'&&!a.method?.trim()))return block('Activity quantity, basis or evidence period unresolved; not zero.');
  const electricity=r.sourceType==='electricity';
  if(electricity?a.unit!=='kWh':a.fuel!=='Diesel'||a.unit!=='L')return block('No compatible synthetic factor for this fuel or unit; no conversion assumed.');
  const f=factors.find(f=>f.id===(electricity?state.locationFactorId:'mock-fuel-v1'));
  const expected=electricity?'kgCO₂e/kWh':'kgCO₂e/L';
  if(!f||f.value===null||f.rights!=='Synthetic only'||f.unit!==expected||f.method!==(electricity?'location':'fuel'))return block('Missing, incompatible or rights-blocked factor; no calculation.');
  return {...base,factor:{...f},method:electricity?'Scope 2 · location-based':'Scope 1 · stationary diesel',result:a.quantity*f.value/1000};
 });
 const total=(method:CollectedLine['method'])=>{const calculated=lines.filter(l=>l.method===method&&l.result!==undefined);return calculated.length?calculated.reduce((sum,l)=>sum+l.result!,0):null;};
 return {id:state.runs.length+1,inputKey,batchKey:batch.key,year:batch.year,locationFactorId:state.locationFactorId,control:plan.facts.control,lines,scope1:total('Scope 1 · stationary diesel'),location:total('Scope 2 · location-based'),calculated:lines.filter(l=>l.result!==undefined).length,reviewed:lines.filter(l=>l.status==='reviewed').length,scheduled:lines.length};
}
export function runCollectedCalculation(state:CollectedEmissionsState,role:Role,collection:CollectionPlan,plan:Plan,setup:Setup):CollectedEmissionsState{
 if(role!=='Coordinator')throw Error('Coordinator only.');
 const run=collectedPreview(state,collection,plan,setup);
 if(!run)throw Error('No current generated collection batch.');
 return {...state,runs:[...state.runs,run]};
}
