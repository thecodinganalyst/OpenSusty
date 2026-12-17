import fixture from '../mock-data/meridian-fy2026.json';
export const roles=['Coordinator','Contributor','Reviewer','Management approver','Publisher','Assurance practitioner','Viewer','Tenant admin','Platform admin'] as const;
export type Role=typeof roles[number];
export const screens=[
{ id:'overview', title:'Overview', roles:['Coordinator'], live:true },
{ id:'onboarding', title:'Organisation setup', roles:['Coordinator'], live:false },
{ id:'plan', title:'Reporting plan', roles:['Coordinator'], live:false },
{ id:'tasks', title:'Data collection', roles:['Coordinator','Contributor'], live:true },
{ id:'submit', title:'December electricity', roles:['Contributor'], live:true },
{ id:'review', title:'Review queue', roles:['Reviewer'], live:true },
{ id:'emissions', title:'Emissions', roles:['Coordinator','Reviewer','Management approver','Assurance practitioner'], live:true },
{ id:'disclosures', title:'Disclosures', roles:['Coordinator','Management approver','Publisher'], live:false },
{ id:'audit', title:'Evidence & audit', roles:['Assurance practitioner'], live:false },
{ id:'report', title:'Released reports', roles:['Viewer'], live:false },
{ id:'administration', title:'Users & access', roles:['Tenant admin'], live:false },
{ id:'platform', title:'Tenant provisioning', roles:['Platform admin'], live:false },
{ id:'catalogue', title:'Screen catalogue', roles:[...roles], live:true }
] as const;
export type ScreenId=typeof screens[number]['id'];
export const canOpen=(role:Role,id:string)=>screens.some(s=>s.id===id&&(s.roles as readonly Role[]).includes(role));
export const landing=(role:Role):ScreenId=>screens.find(s=>(s.roles as readonly Role[]).includes(role))!.id;
export type RecordState={quantity:number|null;status:'ASSIGNED'|'SUBMITTED'|'CHANGES_REQUESTED'|'APPROVED';revision:number};
export const initialRecord=():RecordState=>({quantity:fixture.requests.electricity.at(-1)!.quantity,status:'ASSIGNED',revision:1});
export const submit=(state:RecordState,role:Role,quantity:number,evidence:boolean):RecordState=>{
 if(role!=='Contributor'||!['ASSIGNED','CHANGES_REQUESTED'].includes(state.status)||!Number.isFinite(quantity)||quantity<0||!evidence)throw Error('Submission requires an assigned task, valid quantity and sample evidence.');
 return {quantity,status:'SUBMITTED',revision:state.revision+1};
};
export const review=(state:RecordState,role:Role,revision:number,approve:boolean):RecordState=>{
 if(role!=='Reviewer'||state.status!=='SUBMITTED'||state.revision!==revision)throw Error('Review requires the current submitted revision and reviewer role.');
 return {...state,status:approve?'APPROVED':'CHANGES_REQUESTED'};
};
export const summary=(state:RecordState)=>{
 const baseline=fixture.requests.electricity.slice(0,11).reduce((total,item)=>total+(item.quantity??0),0);
 const approved=state.status==='APPROVED';
 return {months:approved?12:11,scope1:fixture.illustrativeResults.scope1.recordedTco2e,scope2:(baseline+(approved?state.quantity!:0))*fixture.factors[1].value/1000,partial:!approved};
};
export const company=fixture.tenant.name;
