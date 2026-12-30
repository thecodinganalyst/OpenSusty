import {categories,blankCategory,categoryAddressed,categoryUpdate,type CategoryId,type CategoryEntry,type Scope3Register} from './scope3-model';
import {initialBoundary,boundaryTransition,boundaryCurrent,boundaryGaps,type BoundaryState,type BoundaryAction,type BoundaryContext} from './boundary-model';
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
export const evidenceTypes=['Operational records','Existing reports','Supplier information','Internal assessments','Stakeholder consultation','Professional judgement','Other'] as const;
export type EvidenceType=typeof evidenceTypes[number];
export type EvidenceReference={id:string;type:EvidenceType;title:string;year:number};
export const initialEvidence=():EvidenceReference[]=>[
 {id:'E-1',type:'Operational records',title:'Sample electricity bill metadata',year:2026},
 {id:'E-2',type:'Internal assessments',title:'Sample operational risk register',year:2026},
 {id:'E-3',type:'Supplier information',title:'Sample supplier questionnaire',year:2026}
];
export type AssessmentFields={significance:string;likelihood:string;context:string;consultation:string;rationale:string;outcome:''|'material'|'not material'};
export type AssessmentEvent={profileRevision:number;planRevision:number;fields:AssessmentFields;answers:[Answer,Answer];evidence:Screening['evidence'];evidenceNote:string;references:EvidenceReference[];screeningOutcome:Disposition;status:'submitted'|'confirmed'|'returned';note:string};
export type Assessment={fields:AssessmentFields;history:AssessmentEvent[];active?:AssessmentEvent};
export type Screening={answers:[Answer,Answer];evidence:'missing'|'sample';evidenceNote:string;references:EvidenceReference[];disposition:Disposition;assessment?:Assessment};
export const emptyAssessment=():Assessment=>({fields:{significance:'',likelihood:'',context:'',consultation:'',rationale:'',outcome:''},history:[]});
export const assessmentReady=(s:Screening):boolean=>{
 const f=s.assessment?.fields;
 return s.evidence==='sample'&&s.disposition!=='unresolved'&&s.answers.every(a=>a==='yes'||a==='no')&&!!f&&
 ['low','moderate','high'].includes(f.significance)&&['unlikely','possible','likely','actual'].includes(f.likelihood)&&
 !!f.context.trim()&&!!f.consultation.trim()&&!!f.rationale.trim()&&['material','not material'].includes(f.outcome);
};
export const activeAssessment=(s:Screening,profileRevision:number)=>s.assessment?.active?.profileRevision===profileRevision?s.assessment.active:undefined;
export const outcomeLabel=(d:Disposition)=>d==='further assessment'?'Further assessment':d==='propose screened out'?'Propose as low relevance':'Unresolved';
const invalidate=(s:Screening):Screening=>s.assessment?{...s,assessment:{...emptyAssessment(),history:s.assessment.history}}:s;
export const questions:Record<Topic,Record<Lens,readonly [string,string]>>={
 Climate:{Impact:['Do your operations use electricity, fuel or refrigerants that may contribute to emissions?','Could your products, transport or suppliers contribute to climate impacts?'],Financial:['Could energy or carbon costs materially affect your expenses?','Could extreme weather or the transition to lower-carbon activities affect your business?']},
 Water:{Impact:['Do your operations or suppliers use substantial water?','Could water withdrawals or discharges affect ecosystems or communities?'],Financial:['Could water scarcity or disruption affect operations?','Could water prices, treatment costs or new requirements affect finances?']},
 Waste:{Impact:['Do your operations generate significant waste or potentially harmful materials?','Could waste handling or disposal affect people or the environment?'],Financial:['Could disposal or material costs significantly affect finances?','Could waste rules, incidents or circular-economy opportunities affect your business?']},
 Workforce:{Impact:['Could employment practices or working conditions affect workers’ wellbeing?','Are there potential concerns about fair treatment or access to opportunities?'],Financial:['Could recruitment, retention or workforce availability affect your business?','Could labour practices, skills or workforce disruption affect costs or revenue?']},
 Safety:{Impact:['Could your work expose employees, contractors or others to safety hazards?','Have incidents or potential health hazards been identified?'],Financial:['Could safety incidents interrupt operations or increase costs?','Could safety performance affect insurance, contracts or business relationships?']},
 'Supply chain':{Impact:['Could supplier activities affect people or the environment?','Are there potential labour or environmental concerns elsewhere in your value chain?'],Financial:['Could supplier disruptions or rising input costs affect your business?','Could customer sustainability requirements or supplier risks affect access to markets?']},
};
export const blankScreenings=():Record<string,Screening>=>Object.fromEntries(topics.flatMap(t=>lenses.map(l=>[key(t,l),{answers:['unanswered','unanswered'],evidence:'missing',evidenceNote:'',references:[],disposition:'unresolved'}])));
export const suggestion=(s:Screening):'further assessment'|'review low relevance'|'unresolved'=>
 s.answers.includes('yes')?'further assessment':s.answers.every(a=>a==='no')?'review low relevance':'unresolved';
export const canPropose=(s:Screening,d:Disposition):boolean=>d==='unresolved'||(d==='further assessment'?s.answers.some(a=>a!=='unanswered'):s.evidence==='sample'&&suggestion(s)==='review low relevance');
export type MaterialityArchive={year:number;planRevision:number;profileRevision:number;screenings:Record<string,Screening>};
export type PlanFacts={framework:'undecided'|'climate appendix'|'GRI exploration'|'ISSB exploration';control:'unknown'|'sample operational control'|'sample financial control'|'sample equity share';screenings:Record<string,Screening>;materialityYear:number;materialityHistory:MaterialityArchive[];evidenceCatalogue:EvidenceReference[];boundary:BoundaryState;scope3?:Scope3Register;scope3History?:Scope3Register[]};
export type PlanSnapshot={revision:number;facts:PlanFacts;profileRevision:number};
export type Plan={revision:number;facts:PlanFacts;history:PlanSnapshot[]};
export const key=(topic:Topic,lens:Lens)=>topic+':'+lens;
export const initialPlan=():Plan=>({revision:1,facts:{framework:'climate appendix',control:'unknown',
 screenings:blankScreenings(),materialityYear:2026,materialityHistory:[],evidenceCatalogue:initialEvidence(),boundary:initialBoundary()},history:[]});
export const currentPlan=(plan:Plan,setup:Setup)=>plan.history.find(h=>h.revision===plan.revision&&h.profileRevision===setup.revision);
export const planStale=(plan:Plan,setup:Setup)=>plan.history.length>0&&!currentPlan(plan,setup);
export const boundaryContext=(plan:Plan,setup:Setup):BoundaryContext=>({profileRevision:setup.revision,control:plan.facts.control,framework:plan.facts.framework});
export const scope3Context=(plan:Plan,setup:Setup)=>[plan.facts.boundary.year,plan.facts.boundary.revision,setup.revision,plan.facts.framework,plan.facts.control].join(':');
export const currentScope3=(plan:Plan,setup:Setup)=>plan.facts.scope3?.context===scope3Context(plan,setup)?plan.facts.scope3:undefined;
export const scope3Addressed=(plan:Plan,setup:Setup)=>categories.filter(([id])=>categoryAddressed(currentScope3(plan,setup)?.entries[id]??blankCategory())).length;
type Action=
 | {type:'scope3';id:CategoryId;patch:Partial<CategoryEntry>}
 | {type:'boundary';action:BoundaryAction}
 | {type:'framework';value:PlanFacts['framework']}
 | {type:'control';value:PlanFacts['control']}
 | {type:'answer';topic:Topic;lens:Lens;index:0|1;value:Answer}
 | {type:'next-reporting-year'}
 | {type:'next-materiality-year'}
 | {type:'evidence-note';topic:Topic;lens:Lens;value:string}
 | {type:'link-evidence';topic:Topic;lens:Lens;id:string;linked:boolean}
 | {type:'add-evidence';topic:Topic;lens:Lens;category:EvidenceType;title:string}
 | {type:'disposition';topic:Topic;lens:Lens;value:Disposition}
 | {type:'assessment';topic:Topic;lens:Lens;field:keyof AssessmentFields;value:string}
 | {type:'submit-assessment';topic:Topic;lens:Lens}
 | {type:'review-assessment';topic:Topic;lens:Lens;decision:'confirmed'|'returned';note:string;submittedRevision:number;access:string}
 | {type:'request'};
export function planTransition(plan:Plan,setup:Setup,role:Role,action:Action):Plan {
 if(action.type==='review-assessment'){if(role!=='Reviewer'||action.access!=='Assigned')throw Error('Assigned independent reviewer only.');}
 else if(role!=='Coordinator')throw Error('Only the coordinator demo persona can change the reporting plan.');
 const f=plan.facts;
 const update=(facts:PlanFacts):Plan=>JSON.stringify(facts)===JSON.stringify(f)?plan:{...plan,revision:plan.revision+1,facts};
 const advanceYear=():Plan=>{
  const archived:MaterialityArchive={year:f.boundary.year,planRevision:plan.revision,profileRevision:setup.revision,screenings:structuredClone(f.screenings)};
  const boundary=boundaryTransition(f.boundary,{type:'next-year'},boundaryContext(plan,setup));
  return update({...f,boundary,materialityYear:boundary.year,materialityHistory:[...f.materialityHistory,archived],screenings:blankScreenings(),control:'unknown',framework:'undecided',scope3:undefined,scope3History:[...(f.scope3History??[]),...(f.scope3?[structuredClone(f.scope3)]:[])]});
 };
 const evidenceUpdate=(old:Screening,note:string,refs:EvidenceReference[]):Screening=>{
  const evidence=note.trim()&&refs.length?'sample':'missing';
  const next:Screening={...old,evidence,evidenceNote:note,references:refs,...(old.assessment?{assessment:{fields:old.assessment.fields,history:old.assessment.history}}:{})};
  if(next.disposition==='propose screened out'||!canPropose(next,next.disposition))next.disposition='unresolved';
  return next;
 };
 switch(action.type){
  case 'scope3':{if(!categories.some(([id])=>id===action.id))throw Error('Unknown category.');const existing=currentScope3(plan,setup);const register:Scope3Register=existing??{context:scope3Context(plan,setup),year:f.boundary.year,entries:{}};const old=register.entries[action.id]??blankCategory();const next=categoryUpdate(old,action.patch);return update({...f,scope3:{...register,entries:{...register.entries,[action.id]:next}},scope3History:!existing&&f.scope3?[...(f.scope3History??[]),f.scope3]:(f.scope3History??[])});}
  case 'boundary': {if(action.action.type==='next-year')return advanceYear();const boundary=boundaryTransition(f.boundary,action.action,boundaryContext(plan,setup));if(boundary===f.boundary)return plan;return update({...f,boundary,screenings:action.action.type==='snapshot'?f.screenings:Object.fromEntries(Object.entries(f.screenings).map(([k,s])=>[k,invalidate(s)]))});}
  case 'framework':return action.value===f.framework?plan:update({...f,framework:action.value,boundary:{...f.boundary,revision:f.boundary.revision+1},screenings:Object.fromEntries(Object.entries(f.screenings).map(([k,s])=>[k,invalidate(s)]))});
  case 'control':return action.value===f.control?plan:update({...f,control:action.value,boundary:{...f.boundary,revision:f.boundary.revision+1},screenings:Object.fromEntries(Object.entries(f.screenings).map(([k,s])=>[k,invalidate(s)]))});
  case 'answer': {
   const k=key(action.topic,action.lens),old=f.screenings[k];
   if(old.answers[action.index]===action.value)return plan;
   const answers:[Answer,Answer]=[...old.answers];
   answers[action.index]=action.value;
   return update({...f,screenings:{...f.screenings,[k]:{...invalidate(old),answers,evidence:'missing',evidenceNote:'',references:[],disposition:'unresolved'}}});
  }
  case 'next-materiality-year':
  case 'next-reporting-year':return advanceYear();
  case 'evidence-note': {
   const k=key(action.topic,action.lens),old=f.screenings[k];
   if(old.evidenceNote===action.value)return plan;
   return update({...f,screenings:{...f.screenings,[k]:evidenceUpdate(old,action.value.slice(0,500),old.references)}});
  }
  case 'link-evidence': {
   const k=key(action.topic,action.lens),old=f.screenings[k],ref=f.evidenceCatalogue.find(r=>r.id===action.id);
   if(!ref)throw Error('Reference is not in the sample evidence catalogue.');
   if(old.references.some(r=>r.id===ref.id)===action.linked)return plan;
   const refs=action.linked?[...old.references,ref]:old.references.filter(r=>r.id!==ref.id);
   return update({...f,screenings:{...f.screenings,[k]:evidenceUpdate(old,old.evidenceNote,refs)}});
  }
  case 'add-evidence': {
   const k=key(action.topic,action.lens),old=f.screenings[k],title=action.title.trim();
   if(!title||title.length>120||!evidenceTypes.includes(action.category))throw Error('Provide a fictional reference title and category.');
   const ref:EvidenceReference=f.evidenceCatalogue.find(r=>r.title===title&&r.type===action.category&&r.year===f.materialityYear)??{id:'E-'+(f.evidenceCatalogue.length+1),title,type:action.category,year:f.materialityYear};
   if(old.references.some(r=>r.id===ref.id))return plan;
   return update({...f,evidenceCatalogue:f.evidenceCatalogue.some(r=>r.id===ref.id)?f.evidenceCatalogue:[...f.evidenceCatalogue,ref],screenings:{...f.screenings,[k]:evidenceUpdate(old,old.evidenceNote,[...old.references,ref])}});
  }
  case 'disposition': {
   const k=key(action.topic,action.lens),old=f.screenings[k];
   if(!canPropose(old,action.value))throw Error(old.evidence==='missing'&&action.value==='propose screened out'?'Missing evidence: add a supporting explanation and reference before proposing low relevance.':'Answer the guided questions before proposing an outcome; positive or uncertain answers cannot be screened out.');
   return old.disposition===action.value?plan:update({...f,screenings:{...f.screenings,[k]:{...invalidate(old),disposition:action.value}}});
  }
  case 'assessment': {
   const k=key(action.topic,action.lens),old=f.screenings[k],a=old.assessment??emptyAssessment();
   if(old.disposition==='unresolved')throw Error('Complete preliminary screening first.');
   if(a.fields[action.field]===action.value)return plan;
   return update({...f,screenings:{...f.screenings,[k]:{...old,assessment:{fields:{...a.fields,[action.field]:action.value},history:a.history}}}});
  }
  case 'submit-assessment': {
   const k=key(action.topic,action.lens),old=f.screenings[k],a=old.assessment;
   if(!a||!assessmentReady(old))throw Error('Complete both answers, detailed assessment, supporting explanation and evidence references before requesting review.');
   const active=activeAssessment(old,setup.revision);
   if(active?.status==='submitted'||active?.status==='confirmed')return plan;
   const event:AssessmentEvent={profileRevision:setup.revision,planRevision:plan.revision+1,fields:structuredClone(a.fields),answers:[...old.answers],evidence:old.evidence,evidenceNote:old.evidenceNote,references:structuredClone(old.references),screeningOutcome:old.disposition,status:'submitted',note:''};
   return update({...f,screenings:{...f.screenings,[k]:{...old,assessment:{...a,active:event,history:[...a.history,event]}}}});
  }
  case 'review-assessment': {
   const k=key(action.topic,action.lens),old=f.screenings[k],a=old.assessment,active=activeAssessment(old,setup.revision);
   if(!a||active?.status!=='submitted'||active.planRevision!==action.submittedRevision||!action.note.trim())throw Error('Current submitted assessment and reviewer rationale required.');
   const event:AssessmentEvent={...active,status:action.decision,note:action.note.trim()};
   return update({...f,screenings:{...f.screenings,[k]:{...old,assessment:{...a,active:event,history:[...a.history,event]}}}});
  }
  case 'request':
   return currentPlan(plan,setup)?plan:{...plan,history:[...plan.history,{revision:plan.revision,profileRevision:setup.revision,facts:structuredClone(f)}]};
 }
}
export type Gap={id:string;title:string;detail:string;owner:string;next:'onboarding'|'plan'|'tasks'|'emissions';status:'Unresolved'|'Missing'|'Unsupported'|'Partial'|'Review required'};
export function gaps(plan:Plan,setup:Setup,record:RecordState):Gap[]{
 const result:Gap[]=[
  {id:'applicability',title:'Reporting obligations',detail:staleRequest(setup)?'Profile changed; request review again.':currentRequest(setup)?'Legal and practitioner review still needed after sample request.':'Confirm profile evidence and request applicability review.',owner:'Coordinator / compliance',next:'onboarding',status:'Unresolved'},
  {id:'boundary',title:'Organisational boundary',detail:plan.facts.control==='unknown'?'Control evidence unknown; boundary unresolved.':(boundaryCurrent(plan.facts.boundary,boundaryContext(plan,setup))?'Current sample boundary snapshot; independent review still required.':'Boundary proposal not current; capture a new snapshot.')+' '+boundaryGaps(plan.facts.boundary).length+' included-facility activities unresolved.',owner:'Coordinator / practitioner',next:'plan',status:plan.facts.control==='unknown'?'Unresolved':'Review required'},
  {id:'screening',title:'Materiality screening decisions',detail:Object.values(plan.facts.screenings).filter(s=>s.disposition==='unresolved').length+' of 12 FY'+plan.facts.materialityYear+' topic/lens screening outcomes unresolved; '+Object.values(plan.facts.screenings).filter(s=>s.evidence==='missing').length+' lack preliminary support. Sample assessment review cannot establish actual materiality.',owner:'Coordinator / reviewer',next:'plan',status:'Unresolved'},
  {id:'consultation',title:'Stakeholder and finance consultation',detail:'Fictional consultation notes only. Actual impact and financial consultation and practitioner review still required.',owner:'Coordinator / finance reviewer',next:'plan',status:'Missing'},
  {id:'unsupported',title:'Purchased thermal energy / process sources',detail:'Applicability not established; method coverage unsupported in this demo. Do not exclude or assume zero.',owner:'Coordinator / practitioner',next:'plan',status:'Unsupported'},
  {id:'scope3',title:'Scope 3 category screening',detail:scope3Addressed(plan,setup)+' of 15 categories have preliminary responses, evidence notes and priorities; independent review remains required. No calculation or exclusion.',owner:'Coordinator',next:'plan',status:'Unresolved'},
  {id:'framework',title:'Disclosure mapping and methods',detail:'Framework edition, definitions, factor approval, market method and disclosure rights require review. No full compliance claim.',owner:'Coordinator / practitioner',next:'plan',status:'Review required'},
 ];
 if(plan.facts.boundary.year===2026&&summary(record).partial)result.unshift({id:'electricity',title:'December electricity coverage',detail:record.status==='SUBMITTED'?'Submitted; awaiting reviewer.':'December approved record missing.',owner:record.status==='SUBMITTED'?'Reviewer':record.assignee==='Unassigned'?'Coordinator':record.assignee,next:'tasks',status:'Partial'});
 if(planStale(plan,setup))result.unshift({id:'revision',title:'Plan review reopened',detail:'Plan, profile or reporting year changed; previous sample request is historical.',owner:'Coordinator',next:'plan',status:'Review required'});
 return result;
}
