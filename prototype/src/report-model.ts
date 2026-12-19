import type {ApprovalState,Packet,Access} from './approval-model';
import type {Role} from './model';

export type Narrative='Recorded limitations only'|'Unsupported policy claim';
export type Correction='Corrected activity data'|'Updated calculation method'|'Clarified disclosure';
export const correctionReasons:Correction[]=['Corrected activity data','Updated calculation method','Clarified disclosure'];
export type PublicAppendix={period:string;scope1:number;location:number;market:number|null;months:number;marketMonths:number|null;screened:number;limitations:string[];coverage:'Partial period'|'12 months recorded — inventory incomplete'};
export type Draft={revision:number;packet:number;run:number;appendix:PublicAppendix;stage:'Draft'|'Approved for sample release'|'Changes requested'|'Stale'|'Released';narrative:Narrative;privateLink:boolean;corrects:number|null;reason:Correction|null};
export type Release={version:number;draft:number;packet:number;run:number;corrects:number|null;reason:Correction|null;appendix:PublicAppendix;filing:'Unconfirmed'};
type Event={sequence:number;actor:string;action:string;detail:string};
export type ReportState={drafts:Draft[];releases:Release[];events:Event[];nextCycle:{period:'FY2027';referenceVersion:number;status:'Proposal only'}|null;improvement:{status:'Open'|'Closed sample';evidence:boolean}};
export const initialReports=():ReportState=>({drafts:[],releases:[],events:[],nextCycle:null,improvement:{status:'Open',evidence:false}});
const event=(s:ReportState,actor:string,action:string,detail:string):ReportState=>({...s,events:[...s.events,{sequence:s.events.length+1,actor,action,detail}]});
const current=(s:ReportState)=>s.drafts.at(-1);
export const approvedPacket=(a:ApprovalState)=>{const p=a.packets.at(-1);return p?.stage==='Approved sample'?p:undefined};
export function project(p:Packet):PublicAppendix{
 if(p.run.location===null||p.run.failed)throw Error('Calculation unavailable.');
 // Explicit allowlist: no input/evidence IDs, links, actor names, private manifests or internal notes.
 return {period:'FY2026',scope1:p.run.scope1,location:p.run.location,market:p.run.market,months:p.run.months,marketMonths:p.run.market===null?null:11,screened:p.screening.filter(x=>x!=='Not assessed').length,coverage:p.run.months===12?'12 months recorded — inventory incomplete':'Partial period',
 limitations:['Voluntary fictional climate appendix; no verified reporting obligations or compliance claim.','Boundary and methodology unresolved; fuel example only. Scope 3 screening only, not calculated.','Synthetic factors only. Location and market methods are separate, never added together.',p.run.months===12?'All sample electricity periods recorded; other inventory gaps remain.':'December electricity missing or not approved; excluded, not zero.',p.run.market===null?'Market-based result unavailable.':'Market-based sample covers January–November only; eligibility unresolved.','No prior-year comparable boundary; comparison withheld.','External filing unconfirmed.']};
}
function update(s:ReportState,d:Draft):ReportState{return {...s,drafts:s.drafts.map(x=>x.revision===d.revision?d:x)}}
export function reconcileReport(s:ReportState,a:ApprovalState):ReportState{
 const d=current(s); if(!d||!['Draft','Approved for sample release'].includes(d.stage)||approvedPacket(a)?.revision===d.packet)return s;
 return event(update(s,{...d,stage:'Stale'}),'System','Draft approval invalidated','Calculation approval no longer current; preserve prior draft and releases.');
}
export function createDraft(s:ReportState,a:ApprovalState,role:Role,corrects:number|null=null,reason:Correction|null=null):ReportState{
 s=reconcileReport(s,a);const p=approvedPacket(a),d=current(s),last=s.releases.at(-1);
 if(role!=='Coordinator'||!p)throw Error('A current management-approved calculation packet is required.');
 if(d&&['Draft','Approved for sample release'].includes(d.stage))throw Error('An active draft already exists.');
 if(last){
  if(corrects!==last.version||!reason||!correctionReasons.includes(reason)||p.revision<=last.packet)throw Error('Correction needs the latest release, a reason and a newly approved calculation packet.');
 }else if(corrects!==null||reason!==null)throw Error('No release to correct.');
 const next:Draft={revision:s.drafts.length+1,packet:p.revision,run:p.run.id,appendix:project(p),stage:'Draft',narrative:'Recorded limitations only',privateLink:false,corrects,reason};
 return event({...s,drafts:[...s.drafts,next]},role,'Draft created','Draft '+next.revision+' from packet '+p.revision+(corrects?' · corrects release '+corrects:''));
}
export function editDraft(s:ReportState,a:ApprovalState,role:Role,revision:number,narrative:Narrative,privateLink:boolean):ReportState{
 s=reconcileReport(s,a);const d=current(s);
 if(role!=='Coordinator'||!d||d.revision!==revision||!['Draft','Changes requested'].includes(d.stage)||approvedPacket(a)?.revision!==d.packet)throw Error('Only the current editable draft may change.');
 if(!['Recorded limitations only','Unsupported policy claim'].includes(narrative))throw Error('Unknown narrative.');
 if(d.stage==='Changes requested'){
  const next={...d,revision:s.drafts.length+1,stage:'Draft' as const,narrative,privateLink};
  return event({...s,drafts:[...s.drafts,next]},role,'Revised draft created','Supersedes draft '+revision);
 }
 // Even edits to an unapproved draft create a distinct revision for exact review.
 if(d.narrative===narrative&&d.privateLink===privateLink)return s;
 const next={...d,revision:s.drafts.length+1,narrative,privateLink};
 const prior=update(s,{...d,stage:'Stale'});
 return event({...prior,drafts:[...prior.drafts,next]},role,'Draft revised','Supersedes draft '+revision);
}
export function decideDraft(s:ReportState,a:ApprovalState,role:Role,revision:number,access:Access,accept:boolean,ack:boolean):ReportState{
 s=reconcileReport(s,a);const d=current(s);
 if(role!=='Management approver'||access!=='Assigned'||!d||d.revision!==revision||d.stage!=='Draft'||approvedPacket(a)?.revision!==d.packet)throw Error('Management decision denied: stale draft or unavailable assignment.');
 if(!accept)return event(update(s,{...d,stage:'Changes requested'}),role,'Disclosure changes requested','Revisit narrative, coverage or redaction.');
 if(!ack||d.narrative!=='Recorded limitations only'||d.privateLink)throw Error('Resolve unsupported claims and remove private evidence references; acknowledge limitations.');
 return event(update(s,{...d,stage:'Approved for sample release'}),role,'Disclosure approved','Exact draft '+revision+'; sample-only, not filing.');
}
export function publish(s:ReportState,a:ApprovalState,role:Role,revision:number,access:Access,confirm:boolean):ReportState{
 s=reconcileReport(s,a);const d=current(s);
 if(role!=='Publisher'||access!=='Assigned'||!confirm||!d||d.revision!==revision||d.stage!=='Approved for sample release'||approvedPacket(a)?.revision!==d.packet||d.privateLink||d.narrative!=='Recorded limitations only')throw Error('Release denied: current approved and redacted draft, assigned publisher and explicit confirmation required.');
 const last=s.releases.at(-1);
 if((last?.version??null)!==d.corrects)throw Error('Release conflict: correction must link to latest version.');
 const release:Release={version:s.releases.length+1,draft:d.revision,packet:d.packet,run:d.run,corrects:d.corrects,reason:d.reason,appendix:structuredClone(d.appendix),filing:'Unconfirmed'};
 return event({...update(s,{...d,stage:'Released'}),releases:[...s.releases,release]},role,'Sample release created','Release '+release.version+' · draft '+revision+' · external filing unconfirmed.');
}
export function attemptPublication(s:ReportState,a:ApprovalState,role:Role,revision:number,access:Access,confirm:boolean):{state:ReportState;error:string|null}{
 try{return {state:publish(s,a,role,revision,access,confirm),error:null}}catch(e){
  return {state:event(reconcileReport(s,a),role,'Publication denied','Sample release guard rejected the action.'),error:(e as Error).message};
 }
}
export function readReleased(s:ReportState,role:Role,access:Access):readonly Pick<Release,'version'|'corrects'|'reason'|'appendix'|'filing'>[]{
 if(role!=='Viewer'||access!=='Assigned')throw Error('Released reports unavailable.');
 return s.releases.map(r=>({version:r.version,corrects:r.corrects,reason:r.reason,appendix:structuredClone(r.appendix),filing:r.filing}));
}
export function nextCycle(s:ReportState,role:Role):ReportState{
 const r=s.releases.at(-1);if(role!=='Coordinator'||!r)throw Error('A released reference and coordinator are required.');
 if(s.nextCycle)return s;
 return event({...s,nextCycle:{period:'FY2027',referenceVersion:r.version,status:'Proposal only'}},role,'Next-cycle proposal created','FY2027 · historical reference only, no actual data or requests approved.');
}
export function improvement(s:ReportState,role:Role,evidence:boolean,close:boolean):ReportState{
 if(role!=='Coordinator'||!s.releases.length||s.improvement.status==='Closed sample'||(close&&!evidence))throw Error('Closing the sample improvement requires evidence.');
 return event({...s,improvement:{status:close?'Closed sample':'Open',evidence}},role,close?'Improvement closed (sample)':'Improvement evidence updated','Coordinator-owned sample action; no actual filing.');
}
export function auditReleases(s:ReportState,role:Role,access:Access):readonly Release[]{
 if(role!=='Assurance practitioner'||access!=='Assigned')throw Error('Release lineage unavailable.');
 return s.releases;
}
