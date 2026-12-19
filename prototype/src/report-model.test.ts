import {describe,it,expect} from 'vitest';
import {initialRecord,submit,review} from './model';
import {initialEmissions,runCalculation,changeSelection} from './emissions-model';
import {initialApproval,submitPacket,decidePacket,reconcile,type Context,type ApprovalState} from './approval-model';
import {initialReports,createDraft,editDraft,decideDraft,publish,attemptPublication,reconcileReport,readReleased,nextCycle,improvement,auditReleases,project} from './report-model';
function ctx():Context {const record=initialRecord();return {record,emissions:initialEmissions(record),planRevision:1,profileRevision:1}}
function approved(c:Context,s:ApprovalState=initialApproval()){
 const p=submitPacket(s,c,'Coordinator',c.emissions.runs.at(-1)!.id),rev=p.packets.at(-1)!.revision;
 return decidePacket(decidePacket(p,c,'Reviewer',rev,'approve','Assigned',true),c,'Management approver',rev,'approve','Assigned',true);
}
const draft=(a:ApprovalState)=>createDraft(initialReports(),a,'Coordinator');
const accepted=(a:ApprovalState)=>decideDraft(draft(a),a,'Management approver',1,'Assigned',true,true);
describe('disclosure release workflow',()=>{
 it('projects partial metrics without private evidence, keeps market alternatives separate',()=>{
  const c=ctx();const p=approved(c).packets[0],data=project(p);
  expect(data.scope1+data.location).toBeCloseTo(6.7);
  expect(data.months).toBe(11);expect(data.coverage).toBe('Partial period');
  expect(JSON.stringify(data)).not.toMatch(/ev-elec|mock-fuel|ev-fuel|inputKey|evidence\.id/);
  const market=runCalculation(changeSelection(c.emissions,'Coordinator',{...c.emissions.selection,market:true}),'Coordinator',c.record);
  const m=project(approved({...c,emissions:market}).packets[0]);expect(m.scope1+m.market!).toBeCloseTo(5);expect(m.marketMonths).toBe(11);
 });
 it('requires approved packet and separate exact draft management and publisher roles',()=>{
  const a=approved(ctx()),d=draft(a);
  expect(()=>createDraft(initialReports(),initialApproval(),'Coordinator')).toThrow();
  expect(()=>createDraft(initialReports(),a,'Publisher')).toThrow();
  expect(()=>decideDraft(d,a,'Coordinator',1,'Assigned',true,true)).toThrow();
  expect(()=>decideDraft(d,a,'Management approver',2,'Assigned',true,true)).toThrow();
  expect(()=>decideDraft(d,a,'Management approver',1,'Assigned',true,false)).toThrow();
  expect(()=>publish(d,a,'Publisher',1,'Assigned',true)).toThrow();
  const s=accepted(a);
  for(const role of ['Coordinator','Management approver','Viewer'] as const)expect(()=>publish(s,a,role,1,'Assigned',true)).toThrow();
  for(const access of ['Revoked','Own submission','Expired','Other tenant'] as const)expect(()=>publish(s,a,'Publisher',1,access,true)).toThrow();
  const denied=attemptPublication(s,a,'Publisher',1,'Revoked',true);
  expect(denied.state.releases).toHaveLength(0);expect(denied.state.events.at(-1)?.action).toBe('Publication denied');
  expect(()=>publish(s,a,'Publisher',1,'Assigned',false)).toThrow();
  const released=publish(s,a,'Publisher',1,'Assigned',true);expect(released.releases[0].filing).toBe('Unconfirmed');
  expect(()=>publish(released,a,'Publisher',1,'Assigned',true)).toThrow();
 });
 it('blocks unsupported narrative and private links, retains previous draft and return history',()=>{
  const a=approved(ctx()),s=draft(a);
  const edited=editDraft(s,a,'Coordinator',1,'Unsupported policy claim',true);
  expect(edited.drafts[0].stage).toBe('Stale');
  expect(()=>decideDraft(edited,a,'Management approver',2,'Assigned',true,true)).toThrow();
  const returned=decideDraft(edited,a,'Management approver',2,'Assigned',false,false);
  const revised=editDraft(returned,a,'Coordinator',2,'Recorded limitations only',false);
  expect(revised.drafts[1].stage).toBe('Changes requested');expect(revised.drafts[2].revision).toBe(3);
  expect(()=>decideDraft(revised,a,'Management approver',2,'Assigned',true,true)).toThrow();
  expect(decideDraft(revised,a,'Management approver',3,'Assigned',true,true).drafts[2].stage).toBe('Approved for sample release');
 });
 it('invalidates stale approval but retains immutable release and links corrected release',()=>{
  const c=ctx(),a=approved(c),s=accepted(a),released=publish(s,a,'Publisher',1,'Assigned',true);
  const submitted=submit(c.record,'Contributor',1000,true),record=review(submitted,'Reviewer',submitted.revision,true);
  const next={...c,record,emissions:runCalculation(c.emissions,'Coordinator',record)},invalid=reconcile(a,next);
  expect(reconcileReport(s,invalid).drafts[0].stage).toBe('Stale');expect(()=>publish(s,invalid,'Publisher',1,'Assigned',true)).toThrow();
  expect(reconcileReport(released,invalid)).toBe(released);
  expect(()=>createDraft(released,a,'Coordinator',1,'Corrected activity data')).toThrow();
  const a2=approved(next,invalid);const d2=createDraft(released,a2,'Coordinator',1,'Corrected activity data');
  const r2=publish(decideDraft(d2,a2,'Management approver',2,'Assigned',true,true),a2,'Publisher',2,'Assigned',true);
  expect(r2.releases[0]).toEqual(released.releases[0]);expect(r2.releases[1].corrects).toBe(1);
  expect(r2.releases[1].appendix.location).toBeCloseTo(4.4);expect(r2.releases[0].appendix.location).toBe(4);
  const viewer=readReleased(r2,'Viewer','Assigned');expect(viewer[0]).not.toHaveProperty('packet');expect(viewer[0]).not.toHaveProperty('run');
  expect(()=>readReleased(r2,'Viewer','Other tenant')).toThrow();expect(()=>auditReleases(r2,'Assurance practitioner','Expired')).toThrow();
  expect(auditReleases(r2,'Assurance practitioner','Assigned')[1].packet).toBe(2);
 });
 it('keeps next cycle reference-only and idempotent; requires evidence to close',()=>{
  const a=approved(ctx()),s=publish(accepted(a),a,'Publisher',1,'Assigned',true),next=nextCycle(s,'Coordinator');
  expect(next.nextCycle).toEqual({period:'FY2027',referenceVersion:1,status:'Proposal only'});expect(nextCycle(next,'Coordinator')).toBe(next);
  expect(()=>improvement(s,'Coordinator',false,true)).toThrow();expect(improvement(s,'Coordinator',true,true).improvement.status).toBe('Closed sample');
 });
});
