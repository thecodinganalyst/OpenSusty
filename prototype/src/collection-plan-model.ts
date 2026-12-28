import {proposedTasks} from './boundary-model';
import {boundaryContext,type Plan} from './plan-model';
import type {Setup} from './onboarding-model';
import type {Role} from './model';

export type Candidate=ReturnType<typeof proposedTasks>[number];
export type Frequency='Monthly'|'Quarterly'|'Annual';
export type RequestConfig={frequency:Frequency;assignee:'Facilities contributor'|'Unassigned';days:15|30};
export type WorkRequest={id:string;sourceId:string;label:string;facility:string;unit:string;scope:string;period:string;due:string;assignee:RequestConfig['assignee'];owner:string;kind:string;status:'assigned'|'submitted'|'returned'|'reviewed';note:string;history:{status:WorkRequest['status'];note:string}[]};
export type Batch={key:string;year:number;requests:WorkRequest[]};
export type CollectionPlan={batches:Batch[];draft?:{key:string;entries:Record<string,RequestConfig>}};
export const initialCollectionPlan=():CollectionPlan=>({batches:[]});
export const collectionKey=(plan:Plan,setup:Setup)=>[plan.facts.boundary.year,plan.revision,setup.revision].join(':');
export const candidates=(plan:Plan,setup:Setup)=>proposedTasks(plan.facts.boundary,boundaryContext(plan,setup));
export const currentBatch=(state:CollectionPlan,plan:Plan,setup:Setup)=>state.batches.find(b=>b.key===collectionKey(plan,setup));
export const defaultConfig=(t:Candidate):RequestConfig=>({frequency:t.frequency,assignee:'Unassigned',days:15});
export function generateRequests(state:CollectionPlan,plan:Plan,setup:Setup,role:Role,config:Record<string,RequestConfig>):CollectionPlan{
 if(role!=='Coordinator')throw Error('Coordinator only.');
 if(currentBatch(state,plan,setup))return state;
 const tasks=candidates(plan,setup),year=plan.facts.boundary.year,key=collectionKey(plan,setup);
 if(!tasks.length)throw Error('Record a current boundary proposal with at least one affirmative source first.');
 const requests=tasks.flatMap(t=>{
  const c=config[t.id]??defaultConfig(t);
  if(!['Monthly','Quarterly','Annual'].includes(c.frequency)||!['Facilities contributor','Unassigned'].includes(c.assignee)||![15,30].includes(c.days))throw Error('Invalid collection configuration.');
  if(c.assignee==='Unassigned')throw Error('Assign every proposed task to a sample contributor before generating requests.');
  const count=c.frequency==='Monthly'?12:c.frequency==='Quarterly'?4:1;
  return Array.from({length:count},(_,i)=>{
   const endMonth=(i+1)*12/count;
   const period=c.frequency==='Monthly'?year+'-'+String(i+1).padStart(2,'0'):c.frequency==='Quarterly'?year+' Q'+(i+1):'FY'+year;
   const due=new Date(Date.UTC(year,endMonth,c.days)).toISOString().slice(0,10);
   return {id:key+':'+t.id+':'+period,sourceId:t.id,label:t.label,facility:t.facility,unit:t.unit,scope:t.scope,period,due,assignee:c.assignee,owner:t.owner,kind:t.kind,status:'assigned' as const,note:'',history:[]};
  });
 });
 return {...state,batches:[...state.batches,{key,year,requests}]};
}
export function requestTransition(state:CollectionPlan,plan:Plan,setup:Setup,role:Role,id:string,action:'submit'|'return'|'review',note:string,access='Assigned'):CollectionPlan{
 const batch=currentBatch(state,plan,setup),r=batch?.requests.find(x=>x.id===id);
 if(!batch||!r)throw Error('Current request unavailable; review the reporting plan.');
 if(!note.trim()||note.length>500)throw Error('Enter fictional evidence or review notes.');
 if(action==='submit'?(role!=='Contributor'||r.assignee!=='Facilities contributor'||!['assigned','returned'].includes(r.status)):(role!=='Reviewer'||access!=='Assigned'||r.status!=='submitted'))throw Error('Request action not permitted.');
 const status=action==='submit'?'submitted':action==='return'?'returned':'reviewed';
 const next:WorkRequest={...r,status,note:note.trim(),history:[...r.history,{status,note:note.trim()}]};
 return {...state,batches:state.batches.map(b=>b===batch?{...b,requests:b.requests.map(x=>x===r?next:x)}:b)};
}
