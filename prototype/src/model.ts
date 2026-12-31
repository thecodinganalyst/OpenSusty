import fixture from '../mock-data/meridian-fy2026.json';
export const roles=['Coordinator','Contributor','Reviewer','Management approver','Publisher','Assurance practitioner','Viewer','Tenant admin','Platform admin'] as const;
export type Role=typeof roles[number];
export const screens=[
{ id:'overview', title:'Overview', roles:['Coordinator'], live:true },
{ id:'onboarding', title:'Organisation setup', roles:['Coordinator'], live:true },
{ id:'plan', title:'Reporting plan', roles:['Coordinator'], live:true },
{ id:'tasks', title:'Data collection', roles:['Coordinator','Contributor'], live:true },
{ id:'submit', title:'December electricity', roles:['Contributor'], live:true },
{ id:'review', title:'Review queue', roles:['Reviewer'], live:true },
{ id:'emissions', title:'Emissions', roles:['Coordinator','Reviewer','Management approver','Assurance practitioner'], live:true },
{ id:'factors', title:'Emission factors', roles:['Coordinator','Reviewer','Management approver','Assurance practitioner'], live:true },
{ id:'approval', title:'Calculation approvals', roles:['Coordinator','Reviewer','Management approver'], live:true },
{ id:'disclosures', title:'Disclosures', roles:['Coordinator','Management approver','Publisher'], live:true },
{ id:'audit', title:'Evidence & audit', roles:['Assurance practitioner'], live:true },
{ id:'report', title:'Released reports', roles:['Viewer'], live:true },
{ id:'administration', title:'Users & access', roles:['Tenant admin'], live:true },
{ id:'platform', title:'Tenant provisioning', roles:['Platform admin'], live:true },
{ id:'catalogue', title:'Screen catalogue', roles:[...roles], live:true }
] as const;
export type ScreenId=typeof screens[number]['id'];
export const canOpen=(role:Role,id:string)=>screens.some(s=>s.id===id&&(s.roles as readonly Role[]).includes(role));
export const landing=(role:Role):ScreenId=>screens.find(s=>(s.roles as readonly Role[]).includes(role))!.id;
export type Basis='actual'|'estimated'|'zero'|'missing';
export type EvidenceState='missing'|'pending'|'available'|'rejected';
export type Draft={quantity:string;basis:Basis;method:string;unit:string;evidence:EvidenceState;overlap:boolean};
export type Snapshot={revision:number;quantity:number;basis:Basis;method:string;evidence:EvidenceState;status:'SUBMITTED'|'CHANGES_REQUESTED'|'APPROVED'};
export type RecordState={quantity:number|null;status:'ASSIGNED'|'SUBMITTED'|'CHANGES_REQUESTED'|'APPROVED';revision:number;history:Snapshot[];draft:Draft|null;assignee:'Facilities contributor'|'Unassigned';due:string};
export const blankDraft=():Draft=>({quantity:'',basis:'actual',method:'',unit:'kWh',evidence:'missing',overlap:false});
export const initialRecord=():RecordState=>({quantity:fixture.requests.electricity.at(-1)!.quantity,status:'ASSIGNED',revision:1,history:[],draft:null,assignee:'Facilities contributor',due:'2027-01-15'});
export const editable=(state:RecordState,role:Role)=>role==='Contributor'&&state.assignee==='Facilities contributor'&&['ASSIGNED','CHANGES_REQUESTED'].includes(state.status);
export const overdue=(state:RecordState)=>['ASSIGNED','CHANGES_REQUESTED'].includes(state.status)&&state.due<'2027-01-20';
export const assign=(state:RecordState,role:Role,assignee:RecordState['assignee'],due:string):RecordState=>{
 if(role!=='Coordinator'||!['ASSIGNED','CHANGES_REQUESTED'].includes(state.status)||!['2027-01-15','2027-01-31'].includes(due))throw Error('Assignment is unavailable for this request.');
 return {...state,assignee,due};
};
export const validateDraft=(draft:Draft):Record<string,string>=>{
 const errors:Record<string,string>={};
 if(draft.basis==='missing'||draft.quantity.trim()==='')errors.quantity='Enter the electricity quantity. Zero is valid; missing is not.';
 else if(!Number.isFinite(Number(draft.quantity))||Number(draft.quantity)<0||(draft.basis==='zero'&&Number(draft.quantity)!==0))errors.quantity='Enter a valid non-negative quantity matching the basis.';
 if(draft.basis==='estimated'&&!draft.method)errors.method='Select a sample estimation method.';
 if(draft.unit!=='kWh')errors.unit='Electricity requires kWh; no conversion is assumed.';
 if(draft.overlap)errors.overlap='Overlapping periods require a finding; submission blocked.';
 if(draft.evidence==='missing'||draft.evidence==='rejected')errors.evidence='Attach acceptable sample bill metadata before submitting.';
 return errors;
};
export const saveDraft=(state:RecordState,role:Role,draft:Draft):RecordState=>{
 if(!editable(state,role))throw Error('Assigned contributor only.');
 return {...state,draft:{...draft}};
};
export const submitDraft=(state:RecordState,role:Role,draft:Draft):RecordState=>{
 if(!editable(state,role)||Object.keys(validateDraft(draft)).length)throw Error('Submission requires an assigned task, valid quantity, method, unit and sample evidence.');
 const snapshot:Snapshot={revision:state.revision+1,quantity:Number(draft.quantity),basis:draft.basis==='actual'&&Number(draft.quantity)===0?'zero':draft.basis,method:draft.basis==='estimated'?draft.method:'',evidence:draft.evidence,status:'SUBMITTED'};
 return {...state,quantity:snapshot.quantity,status:'SUBMITTED',revision:snapshot.revision,draft:null,history:[...state.history,snapshot]};
};
export const submit=(state:RecordState,role:Role,quantity:number,evidence:boolean):RecordState=>submitDraft(state,role,{...blankDraft(),quantity:String(quantity),evidence:evidence?'available':'missing'});
export const review=(state:RecordState,role:Role,revision:number,approve:boolean):RecordState=>{
 const current=state.history.at(-1);
 if(role!=='Reviewer'||state.status!=='SUBMITTED'||state.revision!==revision||!current||(approve&&current.evidence!=='available'))throw Error('Review requires the current submitted revision, reviewer role and cleared evidence for approval.');
 const status=approve?'APPROVED':'CHANGES_REQUESTED';
 return {...state,status,history:state.history.map(h=>h.revision===revision?{...h,status}:h)};
};
export const evidenceAccess=(role:Role,state:RecordState,scope:'assigned'|'other tenant'):string=>{
 const current=state.history.at(-1);
 if(scope!=='assigned'||!['Contributor','Reviewer'].includes(role)||(role==='Contributor'&&state.assignee!=='Facilities contributor'))throw Error('Evidence unavailable for this scope.');
 if(!current||current.evidence!=='available')throw Error('Evidence unavailable until sample scan clears.');
 return 'Sample electricity bill metadata only · Dec 2026';
};
export const summary=(state:RecordState)=>{
 const baseline=fixture.requests.electricity.slice(0,11).reduce((total,item)=>total+(item.quantity??0),0);
 const approved=state.status==='APPROVED';
 return {months:approved?12:11,scope1:fixture.illustrativeResults.scope1.recordedTco2e,scope2:(baseline+(approved?state.quantity!:0))*fixture.factors[1].value/1000,partial:!approved};
};
export const company=fixture.tenant.name;
