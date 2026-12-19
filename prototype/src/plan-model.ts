import type {Role,RecordState} from './model';
import {summary} from './model';
import type {Setup} from './onboarding-model';
import {currentRequest,staleRequest} from './onboarding-model';

export const topics=['Climate','Water','Waste','Workforce','Safety','Supply chain'] as const;
export const lenses=['Impact','Financial'] as const;
export type Topic=typeof topics[number];
export type Lens=typeof lenses[number];
export type Disposition='unresolved'|'further assessment'|'propose screened out';
export type Screening={evidence:'missing'|'sample';disposition:Disposition};
export type PlanFacts={framework:'undecided'|'climate appendix'|'GRI exploration'|'ISSB exploration';control:'unknown'|'sample operational control';screenings:Record<string,Screening>};
export type PlanSnapshot={revision:number;facts:PlanFacts;profileRevision:number};
export type Plan={revision:number;facts:PlanFacts;history:PlanSnapshot[]};
export const key=(topic:Topic,lens:Lens)=>topic+':'+lens;
export const initialPlan=():Plan=>({revision:1,facts:{framework:'climate appendix',control:'unknown',
 screenings:Object.fromEntries(topics.flatMap(t=>lenses.map(l=>[key(t,l),{evidence:'missing',disposition:'unresolved'}])))},history:[]});
export const currentPlan=(plan:Plan,setup:Setup)=>plan.history.find(h=>h.revision===plan.revision&&h.profileRevision===setup.revision);
export const planStale=(plan:Plan,setup:Setup)=>plan.history.length>0&&!currentPlan(plan,setup);
type Action=
 | {type:'framework';value:PlanFacts['framework']}
 | {type:'control';value:PlanFacts['control']}
 | {type:'evidence';topic:Topic;lens:Lens;value:Screening['evidence']}
 | {type:'disposition';topic:Topic;lens:Lens;value:Disposition}
 | {type:'request'};
export function planTransition(plan:Plan,setup:Setup,role:Role,action:Action):Plan {
 if(role!=='Coordinator')throw Error('Only the coordinator demo persona can change the reporting plan.');
 const f=plan.facts;
 const update=(facts:PlanFacts):Plan=>JSON.stringify(facts)===JSON.stringify(f)?plan:{...plan,revision:plan.revision+1,facts};
 switch(action.type){
  case 'framework':return update({...f,framework:action.value});
  case 'control':return update({...f,control:action.value});
  case 'evidence': {
   const k=key(action.topic,action.lens),old=f.screenings[k];
   return update({...f,screenings:{...f.screenings,[k]:{evidence:action.value,disposition:old.evidence===action.value?old.disposition:'unresolved'}}});
  }
  case 'disposition': {
   const k=key(action.topic,action.lens),old=f.screenings[k];
   if(old.evidence==='missing'&&action.value!=='unresolved')throw Error('Missing evidence stays unresolved.');
   return update({...f,screenings:{...f.screenings,[k]:{...old,disposition:action.value}}});
  }
  case 'request':
   return currentPlan(plan,setup)?plan:{...plan,history:[...plan.history,{revision:plan.revision,profileRevision:setup.revision,facts:structuredClone(f)}]};
 }
}
export type Gap={id:string;title:string;detail:string;owner:string;next:'onboarding'|'plan'|'tasks'|'emissions';status:'Unresolved'|'Missing'|'Unsupported'|'Partial'|'Review required'};
export function gaps(plan:Plan,setup:Setup,record:RecordState):Gap[]{
 const result:Gap[]=[
  {id:'applicability',title:'Reporting obligations',detail:staleRequest(setup)?'Profile changed; request review again.':currentRequest(setup)?'Legal and practitioner review still needed after sample request.':'Confirm profile evidence and request applicability review.',owner:'Coordinator / compliance',next:'onboarding',status:'Unresolved'},
  {id:'boundary',title:'Organisational boundary',detail:plan.facts.control==='unknown'?'Control evidence unknown; boundary unresolved.':'Sample operational control proposal; independent review still required.',owner:'Coordinator / practitioner',next:'plan',status:plan.facts.control==='unknown'?'Unresolved':'Review required'},
  {id:'screening',title:'Materiality screening decisions',detail:Object.values(plan.facts.screenings).filter(s=>s.disposition==='unresolved').length+' of 12 topic/lens dispositions unresolved; all proposals require review.',owner:'Coordinator / reviewer',next:'plan',status:'Unresolved'},
  {id:'consultation',title:'Stakeholder and finance consultation',detail:'No consultation evidence in sample. Impact and financial lenses need separate review.',owner:'Coordinator / finance reviewer',next:'plan',status:'Missing'},
  {id:'unsupported',title:'Purchased thermal energy / process sources',detail:'Applicability not established; method coverage unsupported in this demo. Do not exclude or assume zero.',owner:'Coordinator / practitioner',next:'plan',status:'Unsupported'},
  {id:'scope3',title:'Scope 3 category screening',detail:'All 15 categories require screening; no calculation or exclusion.',owner:'Coordinator',next:'plan',status:'Unresolved'},
  {id:'framework',title:'Disclosure mapping and methods',detail:'Framework edition, definitions, factor approval, market method and disclosure rights require review. No full compliance claim.',owner:'Coordinator / practitioner',next:'plan',status:'Review required'},
 ];
 if(summary(record).partial)result.unshift({id:'electricity',title:'December electricity coverage',detail:record.status==='SUBMITTED'?'Submitted; awaiting reviewer.':'December approved record missing.',owner:record.status==='SUBMITTED'?'Reviewer':record.assignee==='Unassigned'?'Coordinator':record.assignee,next:'tasks',status:'Partial'});
 if(planStale(plan,setup))result.unshift({id:'revision',title:'Plan review reopened',detail:'Plan or profile facts changed; previous sample request is historical.',owner:'Coordinator',next:'plan',status:'Review required'});
 return result;
}
