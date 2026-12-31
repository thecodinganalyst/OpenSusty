import {proposedTasks,type SourceType} from './boundary-model';
import {boundaryContext,type Plan} from './plan-model';
import type {Setup} from './onboarding-model';
import type {Role} from './model';

export type Candidate=ReturnType<typeof proposedTasks>[number];
export type Frequency='Monthly'|'Quarterly'|'Annual';
export const contributors=['Unassigned','Facilities contributor','Operations contributor','Finance contributor','HR contributor'] as const;
export type RequestConfig={frequency:Frequency;assignee:typeof contributors[number];days:7|15|30;instructions?:string};
export const fuelTypes=['Diesel','Petrol','Natural gas'] as const;
export type Fuel=typeof fuelTypes[number];
export type ActivityDraft={basis:'actual'|'estimated'|'explicit zero'|'no records'|'unavailable';quantity:string;fuel:Fuel;refrigerant:string;method:string;periodChecked:boolean};
export type Activity={basis:ActivityDraft['basis'];quantity?:number;unit?:string;fuel?:Fuel;refrigerant?:string;method?:string;periodChecked:boolean};
export const blankActivity=(source:SourceType):ActivityDraft=>({basis:source==='refrigerants'?'unavailable':'actual',quantity:'',fuel:'Diesel',refrigerant:'',method:'',periodChecked:false});
export const isQuantitative=(source:SourceType)=>['electricity','fuel','vehicles','refrigerants'].includes(source);
export const fuelUnit=(fuel:Fuel)=>fuel==='Natural gas'?'m³':'L';
export function activityUnit(source:SourceType,fuel:Fuel){return source==='electricity'?'kWh':source==='refrigerants'?'kg refrigerant added':fuelUnit(fuel);}
export function defaultEvidence(source:SourceType){switch(source){case 'electricity':return 'Electricity bill or meter reading for the request period.';case 'fuel':case 'vehicles':return 'Fuel invoices or consumption logs, fuel type and quantity for the request period.';case 'refrigerants':return 'Equipment type, refrigerant, service/top-up and recovery records; verify control and method. Additions are not necessarily emissions.';default:return 'Document applicability, evidence, uncertainty and the method to investigate.';}}
export function validateActivity(source:SourceType,draft?:ActivityDraft):Activity|undefined{
 if(!isQuantitative(source)){if(draft)throw Error('Investigation requests do not accept quantities.');return undefined;}
 if(!draft)throw Error('Enter the source-specific activity information.');
 const ref=source==='refrigerants';const allowed=ref?['actual','estimated','no records','unavailable']:['actual','estimated','explicit zero'];
 if(!allowed.includes(draft.basis))throw Error('Choose a valid data basis.');
 if(!draft.periodChecked)throw Error('Confirm the evidence period and check for overlapping records.');
 if(ref&&(!draft.refrigerant.trim()||draft.refrigerant.length>100))throw Error('Identify the refrigerant or enter Unknown.');
 if(ref&&['no records','unavailable'].includes(draft.basis)){if(draft.quantity.trim())throw Error('Do not enter a quantity when records are missing.');return {basis:draft.basis,refrigerant:draft.refrigerant.trim(),periodChecked:true};}
 if((source==='fuel'||source==='vehicles')&&(!fuelTypes.includes(draft.fuel)||(source==='vehicles'&&draft.fuel==='Natural gas')))throw Error('Choose a supported sample fuel type.');
 const q=Number(draft.quantity);
 if(!draft.quantity.trim()||!Number.isFinite(q)||q<0||q>1e12||!/^\d+(\.\d+)?$/.test(draft.quantity.trim()))throw Error('Enter a valid non-negative decimal quantity.');
 if(draft.basis==='explicit zero'?q!==0:q===0)throw Error('Zero consumption requires explicit zero; missing or absent refrigerant records are not zero.');
 if(draft.basis==='estimated'&&(!draft.method.trim()||draft.method.length>500))throw Error('Describe the estimation method.');
 return {basis:draft.basis,quantity:q,unit:activityUnit(source,draft.fuel),...(source==='fuel'||source==='vehicles'?{fuel:draft.fuel}:{}),...(ref?{refrigerant:draft.refrigerant.trim()}:{}),...(draft.basis==='estimated'?{method:draft.method.trim()}:{}),periodChecked:true};
}
export type WorkRequest={id:string;sourceId:string;sourceType:SourceType;label:string;facility:string;entity:string;unit:string;scope:string;period:string;due:string;assignee:RequestConfig['assignee'];owner:string;kind:string;instructions:string;activity?:Activity;status:'assigned'|'submitted'|'returned'|'reviewed';note:string;history:{status:WorkRequest['status'];note:string;activity?:Activity}[]};
export type Batch={key:string;year:number;requests:WorkRequest[];configs:Record<string,RequestConfig>};
export type CollectionPlan={batches:Batch[];draft?:{key:string;entries:Record<string,RequestConfig>}};
export const initialCollectionPlan=():CollectionPlan=>({batches:[]});
export const collectionKey=(plan:Plan,setup:Setup)=>[plan.facts.boundary.year,plan.revision,setup.revision].join(':');
export const candidates=(plan:Plan,setup:Setup)=>setup.year!==plan.facts.boundary.year?[]:proposedTasks(plan.facts.boundary,boundaryContext(plan,setup));
export const currentBatch=(state:CollectionPlan,plan:Plan,setup:Setup)=>setup.year!==plan.facts.boundary.year?undefined:state.batches.find(b=>b.key===collectionKey(plan,setup));
export const defaultConfig=(t:Candidate):RequestConfig=>({frequency:t.frequency,assignee:'Unassigned',days:15,instructions:''});
export function generateRequests(state:CollectionPlan,plan:Plan,setup:Setup,role:Role,config:Record<string,RequestConfig>):CollectionPlan{
 if(role!=='Coordinator')throw Error('Coordinator only.');
 if(currentBatch(state,plan,setup))return state;
 const tasks=candidates(plan,setup),year=plan.facts.boundary.year,key=collectionKey(plan,setup);
 if(!tasks.length)throw Error('Record a current boundary proposal with at least one affirmative source first.');
 const configs:Record<string,RequestConfig>={};
 const requests=tasks.flatMap(t=>{
  const c=config[t.id]??defaultConfig(t);
  if(!['Monthly','Quarterly','Annual'].includes(c.frequency)||!contributors.includes(c.assignee)||![7,15,30].includes(c.days)||(c.instructions?.length??0)>500)throw Error('Invalid collection configuration.');
  if(c.assignee==='Unassigned')throw Error('Assign every proposed task to a sample contributor before generating requests.');
  configs[t.id]={...c};
  const count=c.frequency==='Monthly'?12:c.frequency==='Quarterly'?4:1;
  return Array.from({length:count},(_,i)=>{
   const endMonth=(i+1)*12/count;
   const period=c.frequency==='Monthly'?year+'-'+String(i+1).padStart(2,'0'):c.frequency==='Quarterly'?year+' Q'+(i+1):'FY'+year;
   const due=new Date(Date.UTC(year,endMonth,c.days)).toISOString().slice(0,10);
   return {id:key+':'+t.id+':'+period,sourceId:t.id,sourceType:t.sourceType,label:t.label,facility:t.facility,entity:t.entity,unit:t.unit,scope:t.scope,period,due,assignee:c.assignee,owner:t.owner,kind:t.kind,instructions:c.instructions?.trim()||'',status:'assigned' as const,note:'',history:[]};
  });
 });
 return {...state,batches:[...state.batches,{key,year,requests,configs}]};
}
export function requestTransition(state:CollectionPlan,plan:Plan,setup:Setup,role:Role,id:string,action:'submit'|'return'|'review',note:string,access='Assigned',draft?:ActivityDraft):CollectionPlan{
 const batch=currentBatch(state,plan,setup),r=batch?.requests.find(x=>x.id===id);
 if(!batch||!r)throw Error('Current request unavailable; review the reporting plan.');
 if(!note.trim()||note.length>500)throw Error('Enter fictional evidence or review notes.');
 if(action==='submit'?(role!=='Contributor'||r.assignee==='Unassigned'||!['assigned','returned'].includes(r.status)):(role!=='Reviewer'||access!=='Assigned'||r.status!=='submitted'))throw Error('Request action not permitted.');
 const status=action==='submit'?'submitted':action==='return'?'returned':'reviewed';
 const activity=action==='submit'?validateActivity(r.sourceType,draft):r.activity;
 const next:WorkRequest={...r,status,activity,note:note.trim(),history:[...r.history,{status,note:note.trim(),activity}]};
 return {...state,batches:state.batches.map(b=>b===batch?{...b,requests:b.requests.map(x=>x===r?next:x)}:b)};
}
