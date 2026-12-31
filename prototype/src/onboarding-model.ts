import type {Role} from './model';

export type SetupStep = 'sign-in' | 'invitation' | 'workspace' | 'profile' | 'applicability' | 'summary';
export type SampleAmount = string | null;
export const validSampleAmount = (value:SampleAmount):boolean => value===null||
 /^(?:[0-9]{1,13}|[0-9]{1,3}(?:,[0-9]{3}){1,4})(?:\.[0-9]{1,2})?$/.test(value.trim()) &&
 value.trim().replace(/,/g,'').split('.')[0].length<=13;
// Display only: preserve every decimal digit and never turn invalid input into a valid amount.
export const displaySampleAmount = (value:SampleAmount,editing=false):string => {
 if(value===null)return '';
 if(!validSampleAmount(value))return value;
 const raw=value.trim().replace(/,/g,'');
 if(editing)return raw;
 const [whole,fraction]=raw.split('.');
 return whole.replace(/\B(?=(\d{3})+(?!\d))/g,',')+(fraction===undefined?'':'.'+fraction);
};
export const objectives = [
 ['statutory','Statutory or listing requirement'],
 ['group','Parent company or group reporting'],
 ['customer','Customer, tender or supply-chain request'],
 ['finance','Investor, lender or financing request'],
 ['programme','Certification or sustainability programme'],
 ['internal','Internal measurement, targets or planning'],
 ['voluntary','Voluntary public disclosure or climate inventory'],
 ['other','Other reason'],
] as const;
export type Objective = typeof objectives[number][0];
export type Facts = {revenue: SampleAmount; assets: SampleAmount; objectives: Objective[]; otherObjective: string};
export type ReviewRequest = {year:number;revision: number; facts: Facts; status: 'UNRESOLVED'};
export type ProfileArchive={year:number;revision:number;facts:Facts;savedRevision:number|null};
export type Setup = {
  year:number;
  annualHistory:ProfileArchive[];
  step: SetupStep;
  facts: Facts;
  revision: number;
  savedRevision: number | null;
  requests: ReviewRequest[];
};
export const steps: {id: SetupStep; label: string}[] = [
  {id:'sign-in',label:'Sign in'},
  {id:'invitation',label:'Invitation'},
  {id:'workspace',label:'Workspace'},
  {id:'profile',label:'Profile & period'},
  {id:'applicability',label:'Applicability'},
  {id:'summary',label:'Review & next steps'},
];
export const initialSetup = (): Setup => ({
  year:2026,annualHistory:[],step:'sign-in', facts:{revenue:null,assets:null,objectives:[],otherObjective:''},
  revision:1,savedRevision:null,requests:[],
});
export const currentRequest = (state: Setup) => state.requests.find(r=>r.year===state.year&&r.revision===state.revision);
export const staleRequest = (state: Setup) => state.requests.length>0&&!currentRequest(state);
export const applicability = (_state: Setup): 'UNRESOLVED' => 'UNRESOLVED';

type SetupAction =
 | {type:'sign-in'; valid:boolean}
 | {type:'invite'; valid:boolean}
 | {type:'workspace'; permitted:boolean}
 | {type:'profile-next'}
 | {type:'save'}
 | {type:'edit'}
 | {type:'fact'; field:'revenue'|'assets'; value:SampleAmount}
 | {type:'objective'; value:Objective; selected:boolean}
 | {type:'other-objective'; value:string}
 | {type:'request'};
export function setupTransition(state:Setup,role:Role,action:SetupAction):Setup {
 if(role!=='Coordinator') throw Error('This persona does not have access to organisation setup.');
 const at=(step:SetupStep)=>{if(state.step!==step) throw Error('Complete the preceding setup step first.');};
 const profile=()=>{if(state.step!=='profile') throw Error('Open the profile to edit facts.');};
 const editable=()=>{if(!['profile','applicability','summary'].includes(state.step))throw Error('Choose the permitted workspace first.');};
 const checkAmounts=()=>{
  if(!validSampleAmount(state.facts.revenue)||!validSampleAmount(state.facts.assets))throw Error('Enter valid sample amounts, or mark unknown amounts as “I don’t know yet.”');
 };
 const update=(facts:Facts)=>JSON.stringify(facts)===JSON.stringify(state.facts)?state:
  {...state,facts,revision:state.revision+1};
 switch(action.type){
  case 'sign-in':
   at('sign-in');if(!action.valid)throw Error('Sample session expired. Start the demo sign-in again.');
   return {...state,step:'invitation'};
  case 'invite':
   at('invitation');if(!action.valid)throw Error('Sample invitation expired. Ask the inviting administrator for a new invitation.');
   return {...state,step:'workspace'};
  case 'workspace':
   at('workspace');if(!action.permitted)throw Error('Workspace unavailable. Check your invitation or choose an accessible workspace.');
   return {...state,step:'profile'};
  case 'fact':
   profile();return update({...state.facts,[action.field]:action.value});
  case 'objective': {
   profile();
   const selected=new Set(state.facts.objectives);
   if(action.selected)selected.add(action.value);else selected.delete(action.value);
   return update({...state.facts,objectives:objectives.map(([id])=>id).filter(id=>selected.has(id)),otherObjective:selected.has('other')?state.facts.otherObjective:''});
  }
  case 'other-objective':
   profile();if(!state.facts.objectives.includes('other'))throw Error('Select Other reason first.');
   return update({...state.facts,otherObjective:action.value.slice(0,120)});
  case 'profile-next':
   at('profile');checkAmounts();return {...state,step:'applicability'};
  case 'save':
   editable();checkAmounts();return {...state,savedRevision:state.revision};
  case 'edit':
   editable();return {...state,step:'profile'};
  case 'request':
   at('applicability');
   if(!state.facts.objectives.length)throw Error('Choose at least one reporting objective, or save your draft.');
   return {...state,step:'summary',savedRevision:state.revision,
    requests:currentRequest(state)?state.requests:[...state.requests,{year:state.year,revision:state.revision,facts:structuredClone(state.facts),status:'UNRESOLVED'}]};
 }
}

// Called only by the shared annual-cycle transition. Financial amounts and reporting reasons require new-year review.
export function advanceSetupYear(state:Setup,role:Role,year:number):Setup{
 if(role!=='Coordinator'||year!==state.year+1)throw Error('Only the next reporting year can be started by the coordinator.');
 return {...state,year,revision:state.revision+1,savedRevision:null,step:['profile','applicability','summary'].includes(state.step)?'profile':state.step,
  facts:{revenue:null,assets:null,objectives:[],otherObjective:''},
  annualHistory:[...state.annualHistory,{year:state.year,revision:state.revision,facts:structuredClone(state.facts),savedRevision:state.savedRevision}]};
}
