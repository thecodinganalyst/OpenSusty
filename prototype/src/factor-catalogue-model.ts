import type {Role} from './model';

// Bundled artificial publisher snapshots: no remote fetch or real data.
export type CandidateRow=Readonly<{id:string;activity:string;method:'fuel'|'location';unit:string;value:number}>;
export type Edition=Readonly<{source:string;version:string;year:number;rows:readonly CandidateRow[];provenance:string;rights:'Fictional sample only';status:'Pending review — blocked'}>;
export type CatalogueState=Readonly<{editions:readonly Edition[]}>;
const sample=(source:string,version:string,year:number,rows:CandidateRow[]):Edition=>({source,version,year,rows,provenance:'Bundled OpenSusty synthetic source pack',rights:'Fictional sample only',status:'Pending review — blocked'});
export const sourcePacks:readonly Edition[]=[
 sample('Demo grid publisher','2026.1',2026,[{id:'grid',activity:'Electricity',method:'location',unit:'kgCO₂e/kWh',value:0.41}]),
 sample('Demo grid publisher','2026.2',2026,[{id:'grid',activity:'Electricity',method:'location',unit:'kgCO₂e/kWh',value:0.43}]),
 sample('Demo grid publisher','2027.1',2027,[{id:'grid',activity:'Electricity',method:'location',unit:'kgCO₂e/kWh',value:0.39}]),
 sample('Demo fuel publisher','2026.1',2026,[{id:'diesel',activity:'Stationary diesel',method:'fuel',unit:'kgCO₂e/L',value:2.71}]),
];
export const editionKey=(e:Edition)=>JSON.stringify([e.source,e.version]);
export const initialFactorCatalogue=():CatalogueState=>({editions:[]});
export const imported=(state:CatalogueState,e:Edition)=>state.editions.some(item=>editionKey(item)===editionKey(e));
export function previewEdition(key:string):Edition{
 const pack=sourcePacks.find(e=>editionKey(e)===key);
 if(!pack)throw Error('Select a bundled fictional edition.');
 if(!Number.isInteger(pack.year)||!pack.rows.length||new Set(pack.rows.map(r=>r.id)).size!==pack.rows.length||pack.rows.some(r=>!r.id||!Number.isFinite(r.value)||r.value<0||r.unit!==(r.method==='fuel'?'kgCO₂e/L':'kgCO₂e/kWh')))throw Error('Edition failed validation.');
 return {...pack,rows:pack.rows.map(row=>({...row}))};
}
export function importEdition(state:CatalogueState,role:Role,key:string):CatalogueState{
 if(role!=='Coordinator')throw Error('Coordinator only.');
 const edition=previewEdition(key);
 if(imported(state,edition))throw Error('This source edition is already imported. Existing history is unchanged.');
 return {editions:[...state.editions,edition]};
}
