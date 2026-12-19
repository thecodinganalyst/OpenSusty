import {inputKey,type EmissionsState,type Run} from './emissions-model';
import {review,type RecordState,type Role} from './model';

export type Access='Assigned'|'Own submission'|'Revoked'|'Other tenant'|'Expired';
export const accessChoices:Access[]=['Assigned','Own submission','Revoked','Other tenant','Expired'];
export const mayRead=(access:Access)=>access==='Assigned'||access==='Own submission';
export const mayAct=(access:Access)=>access==='Assigned';
export const findingReasons=['Evidence needs clarification','Possible duplicate or overlap','Method or boundary needs review'] as const;
export type Finding=typeof findingReasons[number];
export type Context={record:RecordState;emissions:EmissionsState;planRevision:number;profileRevision:number};
type Stage='Awaiting review'|'Awaiting management'|'Changes requested'|'Approved sample'|'Invalidated'|'Revoked';
export type Packet={revision:number;key:string;run:Run;planRevision:number;profileRevision:number;screening:EmissionsState['screening'];stage:Stage;finding?:Finding;};
export type Event={sequence:number;actor:string;object:string;action:string;detail:string};
export type ApprovalState={packets:Packet[];events:Event[]};
export const initialApproval=():ApprovalState=>({packets:[],events:[]});
const current=(s:ApprovalState)=>s.packets.at(-1);
const key=(c:Context)=>JSON.stringify([inputKey(c.record),c.emissions.runs.at(-1)?.id,c.planRevision,c.profileRevision,c.emissions.screening]);
export function appendEvent(state:ApprovalState,actor:string,object:string,action:string,detail:string):ApprovalState{
 return {...state,events:[...state.events,{sequence:state.events.length+1,actor,object,action,detail}]};
}
export function recordDecision(record:RecordState,role:Role,revision:number,action:'approve'|'return'|'revoke',access:Access,finding?:Finding):RecordState{
 if(role!=='Reviewer'||!mayAct(access)||record.revision!==revision)throw Error('Review denied: assignment, separation of duties or exact revision check failed.');
 if(action!=='approve'&&!finding)throw Error('Select a finding.');
 if(action==='revoke'){
  if(record.status!=='APPROVED')throw Error('Only a current approval can be revoked.');
  // Preserve the original approved submission snapshot; current status and audit event record revocation.
  return {...record,status:'CHANGES_REQUESTED',draft:null};
 }
 return review(record,role,revision,action==='approve');
}
export function reconcile(state:ApprovalState,context:Context):ApprovalState{
 const p=current(state);
 if(!p||!['Awaiting review','Awaiting management','Approved sample'].includes(p.stage)||p.key===key(context))return state;
 return update(state,p,'Invalidated','System','Dependent inputs, run, plan, profile or screening changed; previous snapshot preserved.');
}
function update(s:ApprovalState,p:Packet,stage:Stage,actor:string,detail:string,finding?:Finding):ApprovalState{
 return appendEvent({...s,packets:s.packets.map(x=>x.revision===p.revision?{...x,stage,finding}:x)},actor,'Packet '+p.revision,stage,detail);
}
export function submitPacket(s:ApprovalState,c:Context,role:Role,expectedRun:number):ApprovalState{
 s=reconcile(s,c);
 const run=c.emissions.runs.at(-1)!;
 if(role!=='Coordinator'||run.id!==expectedRun||run.inputKey!==inputKey(c.record)||run.failed||run.location===null||JSON.stringify(run.selection)!==JSON.stringify(c.emissions.selection))throw Error('Submit a current, successful sample calculation using the selected factors.');
 if(current(s)&&['Awaiting review','Awaiting management','Approved sample'].includes(current(s)!.stage))throw Error('Current packet already submitted. Return or revoke it before resubmitting.');
 if(current(s)&&current(s)!.key===key(c))throw Error('Create a revised calculation or resolve the finding before resubmitting.');
 const p:Packet={revision:s.packets.length+1,key:key(c),run:structuredClone(run),planRevision:c.planRevision,profileRevision:c.profileRevision,screening:[...c.emissions.screening],stage:'Awaiting review'};
 return appendEvent({...s,packets:[...s.packets,p]},role,'Packet '+p.revision,p.stage,'Pinned sample calculation run '+run.id+'; not a report release.');
}
export function decidePacket(s:ApprovalState,c:Context,role:Role,revision:number,action:'approve'|'return'|'revoke',access:Access,acknowledged:boolean,finding?:Finding):ApprovalState{
 const p=current(s);
 if(!p||p.revision!==revision||p.key!==key(c)||!mayAct(access))throw Error('Decision denied: stale revision, own submission or unavailable assignment.');
 if(action==='revoke'){
  if(role!=='Management approver'||p.stage!=='Approved sample'||!finding)throw Error('Only management can revoke a current approval with a finding.');
  return update(s,p,'Revoked',role,finding,finding);
 }
 if(!((role==='Reviewer'&&p.stage==='Awaiting review')||(role==='Management approver'&&p.stage==='Awaiting management')))throw Error('Decision denied: another role or stage is required.');
 if(action==='return'){
  if(!finding)throw Error('Select a finding.');
  return update(s,p,'Changes requested',role,finding,finding);
 }
 if(!acknowledged)throw Error('Acknowledge the sample limitations before approving.');
 return update(s,p,role==='Reviewer'?'Awaiting management':'Approved sample',role,'Exact packet revision accepted for sample review only; no publication or compliance approval.');
}
export function auditPackets(s:ApprovalState,role:Role,access:Access):readonly Packet[]{
 if(role!=='Assurance practitioner'||access!=='Assigned')throw Error('Evidence unavailable for this assignment.');
 return s.packets;
}
