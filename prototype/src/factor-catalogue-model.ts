import type {Role} from './model';
import {mappedRows,type Sheet,type Mapping} from './factor-file';

export type Geography='SG'|'GB';
export type CandidateRow=Readonly<{id:string;activity:'Electricity'|'Stationary diesel';method:'fuel'|'location';unit:string;value:number}>;
export type Edition=Readonly<{source:string;version:string;year:number;geography:Geography;rows:readonly CandidateRow[];provenance:string;rights:'Fictional sample only';status:'Pending review — blocked'}>;
export type Decision=Readonly<{key:string;outcome:'Sample reviewed'|'Sample rejected';reviewer:'Reviewer';rationale:string}>;
export type CatalogueState=Readonly<{editions:readonly Edition[];decisions:readonly Decision[]}>;
export const demoSources=['Demo grid publisher','Demo fuel publisher'] as const;
export type FileMetadata={source:string;version:string;year:string;geography:Geography};
const sample=(source:string,version:string,year:number,rows:CandidateRow[]):Edition=>({source,version,year,geography:'SG',rows,provenance:'Bundled OpenSusty synthetic source pack',rights:'Fictional sample only',status:'Pending review — blocked'});
export const sourcePacks:readonly Edition[]=[
 sample(demoSources[0],'2026.1',2026,[{id:'grid',activity:'Electricity',method:'location',unit:'kgCO₂e/kWh',value:0.41}]),
 sample(demoSources[0],'2026.2',2026,[{id:'grid',activity:'Electricity',method:'location',unit:'kgCO₂e/kWh',value:0.43}]),
 sample(demoSources[0],'2027.1',2027,[{id:'grid',activity:'Electricity',method:'location',unit:'kgCO₂e/kWh',value:0.39}]),
 sample(demoSources[1],'2026.1',2026,[{id:'diesel',activity:'Stationary diesel',method:'fuel',unit:'kgCO₂e/L',value:2.71}]),
];
export const editionKey=(e:Edition)=>JSON.stringify([e.source,e.version]);
export const initialFactorCatalogue=():CatalogueState=>({editions:[],decisions:[]});
export const imported=(state:CatalogueState,e:Edition)=>state.editions.some(item=>editionKey(item)===editionKey(e));
const validId=(v:string)=>/^[A-Za-z0-9][A-Za-z0-9._-]{0,39}$/.test(v);
function validateEdition(e:Edition):Edition{
 if(!demoSources.some(s=>s===e.source)||!validId(e.version)||!Number.isInteger(e.year)||e.year<1900||e.year>2100||!['SG','GB'].includes(e.geography)||e.rights!=='Fictional sample only'||e.status!=='Pending review — blocked')throw Error('Invalid fictional source, edition, effective year or geography.');
 if(!e.rows.length||e.rows.length>100)throw Error('An edition requires 1–100 data rows.');
 const ids=new Set<string>();
 for(const [i,r] of e.rows.entries()){
  if(!validId(r.id)||ids.has(r.id.toLowerCase()))throw Error('Row '+(i+1)+': invalid or duplicate record ID.');
  ids.add(r.id.toLowerCase());
  if(!Number.isFinite(r.value)||r.value<0)throw Error('Row '+(i+1)+': factor must be a finite, non-negative number.');
  const compatible=e.source===demoSources[0]&&r.activity==='Electricity'&&r.method==='location'&&r.unit==='kgCO₂e/kWh'||e.source===demoSources[1]&&r.activity==='Stationary diesel'&&r.method==='fuel'&&r.unit==='kgCO₂e/L';
  if(!compatible)throw Error('Row '+(i+1)+': incompatible activity, method, or unit for the fictional publisher.');
 }
 return {...e,rows:e.rows.map(row=>({...row}))};
}
export function previewEdition(key:string):Edition{
 const pack=sourcePacks.find(e=>editionKey(e)===key);
 if(!pack)throw Error('Select a bundled fictional edition.');
 return validateEdition(pack);
}
export function previewFile(sheet:Sheet,mapping:Mapping,meta:FileMetadata,synthetic:boolean):Edition{
 if(!synthetic)throw Error('Confirm that this file contains only fictional data.');
 if(!/^\d{4}$/.test(meta.year))throw Error('Enter a four-digit effective year.');
 const rows=mappedRows(sheet,mapping).map<CandidateRow>((r,i)=>{
  if(!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(r.value))throw Error('Row '+(i+1)+': factor must be an explicit non-negative decimal; blank is not zero.');
  if(r.activity!=='Electricity'&&r.activity!=='Stationary diesel')throw Error('Row '+(i+1)+': unsupported activity.');
  if(r.method!=='location'&&r.method!=='fuel')throw Error('Row '+(i+1)+': unsupported method.');
  return {id:r.id,activity:r.activity,method:r.method,unit:r.unit,value:Number(r.value)};
 });
 return validateEdition({source:meta.source,version:meta.version.trim(),year:Number(meta.year),geography:meta.geography,rows,provenance:'Local fictional spreadsheet (mapped preview)',rights:'Fictional sample only',status:'Pending review — blocked'});
}
function append(state:CatalogueState,role:Role,edition:Edition):CatalogueState{
 if(role!=='Coordinator')throw Error('Coordinator only.');
 if(imported(state,edition))throw Error('This source edition is already imported. Existing history is unchanged.');
 return {...state,editions:[...state.editions,edition]};
}
export function importEdition(state:CatalogueState,role:Role,key:string):CatalogueState{
 return append(state,role,previewEdition(key));
}
export function importFile(state:CatalogueState,role:Role,sheet:Sheet,mapping:Mapping,meta:FileMetadata,synthetic:boolean):CatalogueState{
 return append(state,role,previewFile(sheet,mapping,meta,synthetic));
}
export const decisionFor=(state:CatalogueState,key:string)=>state.decisions.find(d=>d.key===key);
export function reviewEdition(state:CatalogueState,role:Role,key:string,outcome:Decision['outcome']):CatalogueState{
 if(role!=='Reviewer')throw Error('Assigned reviewer only.');
 if(!state.editions.some(e=>editionKey(e)===key)||decisionFor(state,key))throw Error('Edition is missing or already has a review decision.');
 if(outcome!=='Sample reviewed'&&outcome!=='Sample rejected')throw Error('Invalid decision.');
 const rationale=outcome==='Sample reviewed'?'Fictional rows and metadata reviewed for this demonstration only.':'Fictional edition rejected; register a new corrected version.';
 return {...state,decisions:[...state.decisions,{key,outcome,reviewer:'Reviewer',rationale}]};
}
export type Difference={id:string;change:'Added'|'Removed'|'Changed'|'Unchanged';before?:CandidateRow;after?:CandidateRow};
export function compareEditions(before:Edition,after:Edition):Difference[]{
 if(before.source!==after.source||editionKey(before)===editionKey(after))throw Error('Select two distinct editions from the same source.');
 const a=new Map(before.rows.map(r=>[r.id.toLowerCase(),r])),b=new Map(after.rows.map(r=>[r.id.toLowerCase(),r]));
 return [...new Set([...a.keys(),...b.keys()])].map(id=>{
  const old=a.get(id),next=b.get(id);
  const change:Difference['change']=!old?'Added':!next?'Removed':old.activity!==next.activity||old.method!==next.method||old.unit!==next.unit||old.value!==next.value?'Changed':'Unchanged';
  return {id:next?.id??old!.id,change,before:old,after:next};
 });
}
export function matchingFactors(state:CatalogueState,activity:CandidateRow['activity'],geography:Geography,year:number){
 return state.editions.filter(e=>e.geography===geography&&e.year===year&&decisionFor(state,editionKey(e))?.outcome==='Sample reviewed').flatMap(edition=>edition.rows.filter(row=>row.activity===activity).map(row=>({edition,row})));
}
