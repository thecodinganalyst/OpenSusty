import fixture from '../mock-data/meridian-fy2026.json';
import type {RecordState,Role} from './model';

type Factor={id:string;label:string;version:string;value:number|null;unit:string;rights:'Synthetic only'|'Unverified — blocked';method:'fuel'|'location'|'market';};
export const factors:readonly Factor[]=[
 {id:'mock-fuel-v1',label:'Diesel example',version:'1',value:2.7,unit:'kgCO₂e/L',rights:'Synthetic only',method:'fuel'},
 {id:'mock-electricity-v1',label:'Grid example',version:'1',value:0.4,unit:'kgCO₂e/kWh',rights:'Synthetic only',method:'location'},
 {id:'mock-electricity-v2',label:'Grid example (alternative revision)',version:'2',value:0.42,unit:'kgCO₂e/kWh',rights:'Synthetic only',method:'location'},
 {id:'mock-contract-v1',label:'Contract example',version:'1',value:0.05,unit:'kgCO₂e/kWh',rights:'Synthetic only',method:'market'},
 {id:'mock-residual-v1',label:'Residual example',version:'1',value:0.5,unit:'kgCO₂e/kWh',rights:'Synthetic only',method:'market'},
 {id:'blocked-candidate',label:'External candidate (metadata placeholder)',version:'Unverified',value:null,unit:'Unverified',rights:'Unverified — blocked',method:'location'},
];
export const categories=['Purchased goods and services','Capital goods','Fuel- and energy-related activities','Upstream transportation and distribution','Waste generated in operations','Business travel','Employee commuting','Upstream leased assets','Downstream transportation and distribution','Processing of sold products','Use of sold products','End-of-life treatment of sold products','Downstream leased assets','Franchises','Investments'] as const;
export type ScreenStatus='Not assessed'|'Evidence needed'|'Potentially relevant';
export type Selection={location:string;market:boolean;failure:boolean};
type Input={id:string;revision:number;period:string;quantity:number;unit:string;basis:string;evidence:string};
type Line={method:string;quantity:number;factor:Factor;result:number;inputs:Input[]};
export type Run={id:number;inputKey:string;boundary:string;selection:Selection;months:number;lines:Line[];location:number|null;market:number|null;scope1:number;issues:string[];failed:boolean};
export type EmissionsState={selection:Selection;runs:Run[];screening:ScreenStatus[]};
export const inputKey=(record:RecordState)=>JSON.stringify([record.status,record.revision,record.quantity,record.history.at(-1)?.basis]);
const factor=(id:string)=>factors.find(f=>f.id===id);
const line=(method:string,quantity:number,f:Factor,inputs:Input[]):Line=>({method,quantity,factor:{...f},result:quantity*f.value!/1000,inputs:inputs.map(i=>({...i}))});
export function calculate(record:RecordState,selection:Selection,id:number):Run{
 const approved=record.status==='APPROVED';
 const inputs:Input[]=fixture.requests.electricity.slice(0,11).map(i=>({id:i.id,revision:i.revision,period:i.month,quantity:i.quantity!,unit:i.unit,basis:i.basis,evidence:i.evidence!.id}));
 if(approved)inputs.push({id:'elec-12',revision:record.revision,period:'2026-12',quantity:record.quantity!,unit:'kWh',basis:record.history.at(-1)!.basis,evidence:'Approved sample bill metadata'});
 const fuel=fixture.requests.diesel;
 const fuelLine=line('Scope 1 · stationary fuel example',fuel.quantity,factor('mock-fuel-v1')!,[{id:fuel.id,revision:fuel.revision,period:fuel.period,quantity:fuel.quantity,unit:fuel.unit,basis:fuel.basis,evidence:fuel.evidence.id}]);
 const run:Run={id,inputKey:inputKey(record),boundary:fixture.boundary.id,selection:{...selection},months:inputs.length,lines:[fuelLine],scope1:fuelLine.result,location:null,market:null,issues:[],failed:false};
 if(!approved)run.issues.push('December electricity not approved: excluded, not zero.');
 const f=factor(selection.location);
 const quantity=inputs.reduce((sum,i)=>sum+i.quantity,0);
 if(!f)run.issues.push('Missing location factor: no location-based total.');
 else if(f.rights!=='Synthetic only')run.issues.push('Unsupported factor: usage rights and methodology unverified.');
 else if(f.method!=='location'||f.unit!=='kgCO₂e/kWh')run.issues.push('Incompatible factor: expected location-based kgCO₂e/kWh.');
 else if(selection.failure) {run.failed=true;run.issues.push('Simulated electricity calculation failure: no location result. Previous runs retained.');}
 else {const l=line('Scope 2 · location-based',quantity,f,inputs);run.lines.push(l);run.location=l.result;}
 if(selection.market&&!selection.failure){
  // Only the fixed Jan–Nov synthetic contract split has sample evidence. Never extrapolate to December.
  const covered=inputs.slice(0,11);
  const contract=line('Scope 2 · market-based contract tranche (Jan–Nov)',6000,factor('mock-contract-v1')!,covered);
  const residual=line('Scope 2 · market-based residual tranche (Jan–Nov)',4000,factor('mock-residual-v1')!,covered);
  run.lines.push(contract,residual);run.market=contract.result+residual.result;
  run.issues.push('Market-based sample coverage: Jan–Nov only; December and eligibility unresolved.');
 }else run.issues.push(selection.failure&&selection.market?'Market calculation not executed after simulated failure.':'Market-based evidence not selected; no market result.');
 return run;
}
export const initialEmissions=(record:RecordState):EmissionsState=>{
 const selection={location:'mock-electricity-v1',market:false,failure:false};
 return {selection,runs:[calculate(record,selection,1)],screening:categories.map(()=> 'Not assessed')};
};
export const changeSelection=(state:EmissionsState,role:Role,selection:Selection):EmissionsState=>{
 if(role!=='Coordinator')throw Error('Coordinator only.');
 return {...state,selection:{...selection}};
};
export const runCalculation=(state:EmissionsState,role:Role,record:RecordState):EmissionsState=>{
 if(role!=='Coordinator')throw Error('Coordinator only.');
 return {...state,runs:[...state.runs,calculate(record,state.selection,state.runs.length+1)]};
};
export const screenCategory=(state:EmissionsState,role:Role,index:number,status:ScreenStatus):EmissionsState=>{
 if(role!=='Coordinator'||index<0||index>=categories.length||!['Not assessed','Evidence needed','Potentially relevant'].includes(status))throw Error('Screening unavailable.');
 return {...state,screening:state.screening.map((s,i)=>i===index?status:s)};
};
