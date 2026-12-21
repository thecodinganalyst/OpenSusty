import type {Role,RecordState} from './model';
import {summary} from './model';
import type {Setup} from './onboarding-model';
import {currentRequest,staleRequest} from './onboarding-model';

export const topics=['Climate','Water','Waste','Workforce','Safety','Supply chain'] as const;
export const lenses=['Impact','Financial'] as const;
export type Topic=typeof topics[number];
export type Lens=typeof lenses[number];
export type Disposition='unresolved'|'further assessment'|'propose screened out';
export type Answer='unanswered'|'yes'|'no'|'unknown';
export type Screening={answers:[Answer,Answer];evidence:'missing'|'sample';disposition:Disposition};
export const questions:Record<Topic,Record<Lens,readonly [string,string]>>={
 Climate:{Impact:['Do your operations use electricity, fuel or refrigerants that may contribute to emissions?','Could your products, transport or suppliers contribute to climate impacts?'],Financial:['Could energy or carbon costs materially affect your expenses?','Could extreme weather or the transition to lower-carbon activities affect your business?']},
 Water:{Impact:['Do your operations or suppliers use substantial water?','Could water withdrawals or discharges affect ecosystems or communities?'],Financial:['Could water scarcity or disruption affect operations?','Could water prices, treatment costs or new requirements affect finances?']},
 Waste:{Impact:['Do your operations generate significant waste or potentially harmful materials?','Could waste handling or disposal affect people or the environment?'],Financial:['Could disposal or material costs significantly affect finances?','Could waste rules, incidents or circular-economy opportunities affect your business?']},
 Workforce:{Impact:['Could employment practices or working conditions affect workers’ wellbeing?','Are there potential concerns about fair treatment or access to opportunities?'],Financial:['Could recruitment, retention or workforce availability affect your business?','Could labour practices, skills or workforce disruption affect costs or revenue?']},
 Safety:{Impact:['Could your work expose employees, contractors or others to safety hazards?','Have incidents or potential health hazards been identified?'],Financial:['Could safety incidents interrupt operations or increase costs?','Could safety performance affect insurance, contracts or business relationships?']},
 'Supply chain':{Impact:['Could supplier activities affect people or the environment?','Are there potential labour or environmental concerns elsewhere in your value chain?'],Financial:['Could supplier disruptions or rising input costs affect your business?','Could customer sustainability requirements or supplier risks affect access to markets?']},
};
export const blankScreenings=():Record<string,Screening>=>Object.fromEntries(topics.flatMap(t=>lenses.map(l=>[key(t,l),{answers:['unanswered','unanswered'],evidence:'missing',disposition:'unresolved'}])));
export const suggestion=(s:Screening):'further assessment'|'review low relevance'|'unresolved'=>
 s.answers.includes('yes')?'further assessment':s.answers.every(a=>a==='no')?'review low relevance':'unresolved';
export const canPropose=(s:Screening,d:Disposition):boolean=>d==='unresolved'||(s.evidence==='sample'&&
 (d==='further assessment'?suggestion(s)!=='unresolved':suggestion(s)==='review low relevance'));
export type MaterialityArchive={year:number;planRevision:number;profileRevision:number;screenings:Record<string,Screening>};
export type PlanFacts={framework:'undecided'|'climate appendix'|'GRI exploration'|'ISSB exploration';control:'unknown'|'sample operational control';screenings:Record<string,Screening>;materialityYear:number;materialityHistory:MaterialityArchive[]};
export type PlanSnapshot={revision:number;facts:PlanFacts;profileRevision:number};
export type Plan={revision:number;facts:PlanFacts;history:PlanSnapshot[]};
export const key=(topic:Topic,lens:Lens)=>topic+':'+lens;
export const initialPlan=():Plan=>({revision:1,facts:{framework:'climate appendix',control:'unknown',
 screenings:blankScreenings(),materialityYear:2026,materialityHistory:[]},history:[]});
export const currentPlan=(plan:Plan,setup:Setup)=>plan.history.find(h=>h.revision===plan.revision&&h.profileRevision===setup.revision);
export const planStale=(plan:Plan,setup:Setup)=>plan.history.length>0&&!currentPlan(plan,setup);
type Action=
 | {type:'framework';value:PlanFacts['framework']}
 | {type:'control';value:PlanFacts['control']}
 | {type:'answer';topic:Topic;lens:Lens;index:0|1;value:Answer}
 | {type:'next-materiality-year'}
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
  case 'answer': {
   const k=key(action.topic,action.lens),old=f.screenings[k];
   if(old.answers[action.index]===action.value)return plan;
   const answers:[Answer,Answer]=[...old.answers];
   answers[action.index]=action.value;
   return update({...f,screenings:{...f.screenings,[k]:{...old,answers,evidence:'missing',disposition:'unresolved'}}});
  }
  case 'next-materiality-year': {
   const archived:MaterialityArchive={year:f.materialityYear,planRevision:plan.revision,profileRevision:setup.revision,screenings:structuredClone(f.screenings)};
   return update({...f,materialityYear:f.materialityYear+1,materialityHistory:[...f.materialityHistory,archived],screenings:blankScreenings()});
  }
  case 'evidence': {
   const k=key(action.topic,action.lens),old=f.screenings[k];
   return update({...f,screenings:{...f.screenings,[k]:{...old,evidence:action.value,disposition:old.evidence===action.value?old.disposition:'unresolved'}}});
  }
  case 'disposition': {
   const k=key(action.topic,action.lens),old=f.screenings[k];
   if(!canPropose(old,action.value))throw Error(old.evidence==='missing'?'Missing evidence stays unresolved.':'Answer the guided questions before proposing a disposition; positive or uncertain answers cannot be screened out.');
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
  {id:'screening',title:'Materiality screening decisions',detail:Object.values(plan.facts.screenings).filter(s=>s.disposition==='unresolved').length+' of 12 FY'+plan.facts.materialityYear+' topic/lens dispositions unresolved; all proposals require review.',owner:'Coordinator / reviewer',next:'plan',status:'Unresolved'},
  {id:'consultation',title:'Stakeholder and finance consultation',detail:'No consultation evidence in sample. Impact and financial lenses need separate review.',owner:'Coordinator / finance reviewer',next:'plan',status:'Missing'},
  {id:'unsupported',title:'Purchased thermal energy / process sources',detail:'Applicability not established; method coverage unsupported in this demo. Do not exclude or assume zero.',owner:'Coordinator / practitioner',next:'plan',status:'Unsupported'},
  {id:'scope3',title:'Scope 3 category screening',detail:'All 15 categories require screening; no calculation or exclusion.',owner:'Coordinator',next:'plan',status:'Unresolved'},
  {id:'framework',title:'Disclosure mapping and methods',detail:'Framework edition, definitions, factor approval, market method and disclosure rights require review. No full compliance claim.',owner:'Coordinator / practitioner',next:'plan',status:'Review required'},
 ];
 if(summary(record).partial)result.unshift({id:'electricity',title:'December electricity coverage',detail:record.status==='SUBMITTED'?'Submitted; awaiting reviewer.':'December approved record missing.',owner:record.status==='SUBMITTED'?'Reviewer':record.assignee==='Unassigned'?'Coordinator':record.assignee,next:'tasks',status:'Partial'});
 if(planStale(plan,setup))result.unshift({id:'revision',title:'Plan review reopened',detail:'Plan or profile facts changed; previous sample request is historical.',owner:'Coordinator',next:'plan',status:'Review required'});
 return result;
}
