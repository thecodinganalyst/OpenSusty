// Synthetic boundary and source planning, deliberately separate from the calculation fixture.
export const sourceTypes=[
 {id:'electricity',label:'Purchased electricity',question:'Does this facility consume purchased electricity?',scope:'Scope 2',unit:'kWh',supported:true},
 {id:'fuel',label:'Stationary fuel combustion',question:'Does this facility burn fuel in generators, boilers or other equipment?',scope:'Scope 1',unit:'L / fuel-specific unit',supported:true},
 {id:'vehicles',label:'Controlled fuel vehicles',question:'Does this facility operate fuel-powered vehicles or equipment?',scope:'Scope 1',unit:'L / fuel-specific unit',supported:true},
 {id:'refrigerants',label:'Refrigeration and air-conditioning (fugitive emissions)',question:'Are refrigeration or air-conditioning systems present?',scope:'Scope 1 candidate — verify control',unit:'kg refrigerant',supported:true},
 {id:'thermal',label:'Purchased heat, steam or cooling',question:'Does this facility buy heat, steam or cooling?',scope:'Scope 2',unit:'Energy unit to verify',supported:false},
 {id:'process',label:'Industrial process emissions',question:'Could industrial or chemical processes release greenhouse gases?',scope:'Scope 1',unit:'Method to investigate',supported:false},
 {id:'travel',label:'Business travel',question:'Do employees travel for business using third-party transport?',scope:'Scope 3',unit:'Distance / travel records',supported:false},
 {id:'commuting',label:'Employee commuting',question:'Do employees commute to this facility?',scope:'Scope 3',unit:'Distance / survey',supported:false},
 {id:'waste',label:'Third-party waste treatment',question:'Is waste collected or treated by third parties?',scope:'Scope 3',unit:'kg / waste records',supported:false},
 {id:'other',label:'Other activity',question:'Are there other activities or emissions sources not listed?',scope:'To assess',unit:'To assess',supported:false},
] as const;
export type SourceType=typeof sourceTypes[number]['id'];
// Candidate metadata only; none of these options establishes a consolidation decision.
export const entityOwnershipOptions=['Unknown','Reporting entity itself','Wholly owned (100%)','Majority owned (over 50%, under 100%)','50% owned','Minority owned (under 50%)','No ownership interest','Other / complex'] as const;
export const entityControlOptions=['Unknown','Both financial and operational control','Financial control only','Operational control only','Joint control','Neither financial nor operational control','Other / complex'] as const;
export const facilityKindOptions=['Unknown','Office','Warehouse / distribution centre','Factory / manufacturing plant','Retail / service outlet','Data centre','Laboratory','Hospital / healthcare facility','Construction site','Other'] as const;
export const facilityArrangementOptions=['Unknown','Owned','Rented / leased','Shared / serviced space','Third-party operated','Other / complex'] as const;
export type EntityOwnership=typeof entityOwnershipOptions[number];
export type EntityControl=typeof entityControlOptions[number];
export type FacilityKind=typeof facilityKindOptions[number];
export type FacilityArrangement=typeof facilityArrangementOptions[number];
export type Entity={id:string;name:string;jurisdiction:string;ownership:EntityOwnership;control:EntityControl};
export type Facility={id:string;entityId:string;name:string;location:string;kind:FacilityKind;arrangement:FacilityArrangement};
export const refrigerationEquipmentOptions=['Office air-conditioning','Refrigerators','Freezers','Central cooling systems','Industrial refrigeration','Other'] as const;
export const refrigerantRecordOptions=['Not sure / records unavailable','Yes — reported leak or top-up','None recorded'] as const;
export type RefrigerationScreen={equipment:(typeof refrigerationEquipmentOptions[number])[];records:typeof refrigerantRecordOptions[number]};
export const blankRefrigeration=():RefrigerationScreen=>({equipment:[],records:'Not sure / records unavailable'});
export const refrigerationEvidenceChecklist=['Equipment type, count and refrigerant type','Refrigerant charge/capacity (kg) and equipment control/servicing responsibility','Service and repair records, including refrigerant added (kg)','Installation, disposal and refrigerant recovery records'] as const;
export type Source={refrigeration?:RefrigerationScreen;answer:'unknown'|'yes'|'no';label:string;owner:string;frequency:'Monthly'|'Quarterly'|'Annual';note:string};
export type BoundaryFacts={entities:Entity[];facilities:Facility[];included:string[];sources:Record<string,Source>;rationale:string};
export type BoundaryContext={profileRevision:number;control:string;framework:string};
export type BoundarySnapshot={year:number;revision:number;context:BoundaryContext;facts:BoundaryFacts};
export type BoundaryState={year:number;revision:number;facts:BoundaryFacts;review?:BoundarySnapshot;history:BoundarySnapshot[];reviewHistory:BoundarySnapshot[]};
export const sourceKey=(facility:string,type:SourceType)=>facility+':'+type;
export const blankSource=(type:SourceType):Source=>({answer:'unknown',label:sourceTypes.find(t=>t.id===type)!.label,owner:'',frequency:'Monthly',note:''});
export const sourceAt=(facts:BoundaryFacts,facility:string,type:SourceType)=>facts.sources[sourceKey(facility,type)]??blankSource(type);
export const initialBoundary=():BoundaryState=>({year:2026,revision:1,facts:{entities:[{id:'E1',name:'Meridian sample entity',jurisdiction:'Singapore',ownership:'Unknown',control:'Unknown'}],facilities:[{id:'F1',entityId:'E1',name:'Singapore office (sample)',location:'Singapore',kind:'Office',arrangement:'Unknown'}],included:[],sources:{},rationale:''},history:[],reviewHistory:[]});
export type BoundaryAction=
 | {type:'entity';entity:Omit<Entity,'id'>;id?:string}
 | {type:'facility';facility:Omit<Facility,'id'>;id?:string}
 | {type:'include';id:string;included:boolean}
 | {type:'source';facility:string;source:SourceType;patch:Partial<Source>}
 | {type:'rationale';value:string}
 | {type:'snapshot'}
 | {type:'next-year'};
export const boundaryCurrent=(s:BoundaryState,context:BoundaryContext)=>s.review?.revision===s.revision&&JSON.stringify(s.review.context)===JSON.stringify(context);
export const refrigerationSummary=(v:Source)=>{const r=v.refrigeration??blankRefrigeration();return (r.equipment.join(', ')||'Equipment types not yet identified')+' · '+r.records;};
const resetSource=(v:Source):Source=>({...v,answer:'unknown',note:'',refrigeration:undefined});
export const boundaryGaps=(s:BoundaryState)=>s.facts.facilities.filter(f=>s.facts.included.includes(f.id)).flatMap(f=>sourceTypes.filter(t=>sourceAt(s.facts,f.id,t.id).answer==='unknown').map(t=>f.name+' / '+t.label));
export const boundarySnapshot=(s:BoundaryState,context:BoundaryContext):BoundarySnapshot=>({year:s.year,revision:s.revision,context:{...context},facts:structuredClone(s.facts)});
export function boundaryTransition(s:BoundaryState,a:BoundaryAction,context:BoundaryContext):BoundaryState{
 const f=s.facts;
 const update=(facts:BoundaryFacts)=>JSON.stringify(facts)===JSON.stringify(f)?s:{...s,revision:s.revision+1,facts};
 const clean=(x:string)=>x.trim().slice(0,120);
 const resetSources=(ids:string[])=>Object.fromEntries(Object.entries(f.sources).map(([k,v])=>[k,ids.some(id=>k.startsWith(id+':'))?resetSource(v):v]));
 switch(a.type){
  case 'entity':{
   const e={...a.entity,name:clean(a.entity.name),jurisdiction:clean(a.entity.jurisdiction)};
   if(!e.name||!e.jurisdiction)throw Error('Enter the fictional entity name and jurisdiction.');
   if(!entityOwnershipOptions.includes(e.ownership)||!entityControlOptions.includes(e.control))throw Error('Choose a listed ownership and control option.');
   if(a.id&&!f.entities.some(x=>x.id===a.id))throw Error('Unknown entity.');
   if(a.id&&f.entities.some(x=>x.id===a.id&&Object.entries(e).every(([k,v])=>x[k as keyof Entity]===v)))return s;
   const entities=a.id?f.entities.map(x=>x.id===a.id?{...e,id:x.id}:x):[...f.entities,{...e,id:'E'+(f.entities.length+1)}];
   const affected=f.facilities.filter(x=>x.entityId===a.id).map(x=>x.id);
   return update({...f,entities,included:f.included.filter(id=>!affected.includes(id)),sources:resetSources(affected)});
  }
  case 'facility':{
   const v={...a.facility,name:clean(a.facility.name),location:clean(a.facility.location)};
   if(!v.name||!v.location||!f.entities.some(e=>e.id===v.entityId))throw Error('Enter facility, location and a valid entity.');
   if(!facilityKindOptions.includes(v.kind)||!facilityArrangementOptions.includes(v.arrangement))throw Error('Choose a listed facility kind and arrangement.');
   if(a.id&&!f.facilities.some(x=>x.id===a.id))throw Error('Unknown facility.');
   if(a.id&&f.facilities.some(x=>x.id===a.id&&Object.entries(v).every(([k,value])=>x[k as keyof Facility]===value)))return s;
   return update({...f,facilities:a.id?f.facilities.map(x=>x.id===a.id?{...v,id:x.id}:x):[...f.facilities,{...v,id:'F'+(f.facilities.length+1)}],included:f.included.filter(id=>id!==a.id),sources:resetSources(a.id?[a.id]:[])});
  }
  case 'include':
   if(!f.facilities.some(x=>x.id===a.id))throw Error('Unknown facility.');
   return update({...f,included:a.included?[...new Set([...f.included,a.id])]:f.included.filter(id=>id!==a.id)});
  case 'source':{
   if(!f.facilities.some(x=>x.id===a.facility)||!sourceTypes.some(x=>x.id===a.source))throw Error('Unknown source.');
   const old=sourceAt(f,a.facility,a.source),next={...old,...a.patch};
   if(!['unknown','yes','no'].includes(next.answer)||!['Monthly','Quarterly','Annual'].includes(next.frequency))throw Error('Enter a valid source proposal.');
   if(a.source!=='refrigerants'&&next.refrigeration)throw Error('Refrigeration screening applies only to refrigerant equipment.');
   if(next.refrigeration&&(!Array.isArray(next.refrigeration.equipment)||!next.refrigeration.equipment.every(e=>refrigerationEquipmentOptions.includes(e))||!refrigerantRecordOptions.includes(next.refrigeration.records)))throw Error('Choose listed equipment and record status.');
   // Non-affirmative answers must not retain hidden annual evidence; no answer proves zero emissions.
   const refrigeration=a.source==='refrigerants'&&next.answer==='yes'?{...(next.refrigeration??blankRefrigeration()),equipment:[...new Set((next.refrigeration??blankRefrigeration()).equipment)]}:undefined;
   return update({...f,sources:{...f.sources,[sourceKey(a.facility,a.source)]:{...next,refrigeration,label:next.label.slice(0,120),owner:next.owner.slice(0,120),note:next.note.slice(0,500)}}});
  }
  case 'rationale':return update({...f,rationale:a.value.slice(0,500)});
  case 'snapshot':{
   if(!f.included.length||context.control==='unknown'||!f.rationale.trim())throw Error('Select facilities and record the proposed control approach and rationale first.');
   if(boundaryCurrent(s,context))return s;
   const review=boundarySnapshot(s,context);
   return {...s,review,reviewHistory:[...s.reviewHistory,review]};
  }
  case 'next-year':{
   const archived=boundarySnapshot(s,context);
   const sources=Object.fromEntries(Object.entries(f.sources).map(([k,v])=>[k,resetSource(v)]));
   return {...s,year:s.year+1,revision:s.revision+1,history:[...s.history,archived],review:undefined,facts:{...f,included:[],rationale:'',sources}};
  }
 }
}
export function proposedTasks(s:BoundaryState,context:BoundaryContext){
 if(!boundaryCurrent(s,context)||!s.review)return [];
 const snap=s.review;
 return snap.facts.facilities.filter(f=>snap.facts.included.includes(f.id)).flatMap(f=>sourceTypes.flatMap(t=>{
  const v=sourceAt(snap.facts,f.id,t.id);
  return v.answer==='yes'?[{id:sourceKey(f.id,t.id),facility:f.name,facilityId:f.id,entity:snap.facts.entities.find(e=>e.id===f.entityId)?.name??'Unknown entity',sourceType:t.id,label:v.label.trim()||t.label,scope:t.scope,unit:t.unit,owner:v.owner||'Unassigned',frequency:v.frequency,kind:t.supported?'Proposed collection':'Investigate method / evidence',refrigeration:t.id==='refrigerants'?refrigerationSummary(v):undefined}]:[];
 }));
}
