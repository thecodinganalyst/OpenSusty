import {describe,it,expect} from 'vitest';
import {initialRecord,submit} from './model';
import {initialEmissions,runCalculation,changeSelection} from './emissions-model';
import {initialApproval,submitPacket,decidePacket,reconcile,recordDecision,auditPackets,findingReasons,type Context} from './approval-model';
const finding=findingReasons[0];
const context=():Context=>{const record=initialRecord();return {record,emissions:initialEmissions(record),planRevision:1,profileRevision:1}};
const queued=(c:Context)=>submitPacket(initialApproval(),c,'Coordinator',1);
const reviewed=(c:Context)=>decidePacket(queued(c),c,'Reviewer',1,'approve','Assigned',true);
const approved=(c:Context)=>decidePacket(reviewed(c),c,'Management approver',1,'approve','Assigned',true);
describe('review and approval prototype',()=>{
 it('enforces staged roles, exact revision, acknowledgment and assignment',()=>{
  const c=context(),s=queued(c);
  expect(()=>decidePacket(s,c,'Coordinator',1,'approve','Assigned',true)).toThrow();
  expect(()=>decidePacket(s,c,'Management approver',1,'approve','Assigned',true)).toThrow();
  for(const a of ['Own submission','Revoked','Other tenant','Expired'] as const)expect(()=>decidePacket(s,c,'Reviewer',1,'approve',a,true)).toThrow();
  expect(()=>decidePacket(s,c,'Reviewer',2,'approve','Assigned',true)).toThrow();
  expect(()=>decidePacket(s,c,'Reviewer',1,'approve','Assigned',false)).toThrow();
  const r=reviewed(c);expect(r.packets[0].stage).toBe('Awaiting management');
  expect(()=>decidePacket(r,c,'Reviewer',1,'approve','Assigned',true)).toThrow();
  expect(approved(c).packets[0].stage).toBe('Approved sample');
  expect(s.packets[0].stage).toBe('Awaiting review');
 });
 it('return finding requires changed revision; approval revocation retains original manifest',()=>{
  const c=context(),s=queued(c);
  const returned=decidePacket(s,c,'Reviewer',1,'return','Assigned',false,finding);
  expect(returned.packets[0].finding).toBe(finding);
  expect(()=>submitPacket(returned,c,'Coordinator',1)).toThrow();
  const next={...c,emissions:runCalculation(c.emissions,'Coordinator',c.record)};
  const resubmitted=submitPacket(returned,next,'Coordinator',2);
  expect(resubmitted.packets.map(p=>p.stage)).toEqual(['Changes requested','Awaiting review']);
  expect(()=>decidePacket(resubmitted,next,'Reviewer',1,'approve','Assigned',true)).toThrow();
  const a=approved(c),revoked=decidePacket(a,c,'Management approver',1,'revoke','Assigned',false,finding);
  expect(revoked.packets[0].stage).toBe('Revoked');
  expect(revoked.packets[0].run).toEqual(a.packets[0].run);
  expect(revoked.events.map(e=>e.action)).toContain('Approved sample');
 });
 it('invalidates on new run or changed boundary context/input, not on factor selection alone',()=>{
  const c=context(),a=approved(c);
  const selected=changeSelection(c.emissions,'Coordinator',{...c.emissions.selection,location:'mock-electricity-v2'});
  expect(reconcile(a,{...c,emissions:selected})).toBe(a);
  const next={...c,emissions:runCalculation(selected,'Coordinator',c.record)};
  for(const changed of [next,{...c,planRevision:2},{...c,profileRevision:2},{...c,record:submit(c.record,'Contributor',1000,true)}]){
   const invalid=reconcile(a,changed);
   expect(invalid.packets[0].stage).toBe('Invalidated');
   expect(invalid.packets[0].run).toEqual(a.packets[0].run);
   expect(reconcile(invalid,changed)).toBe(invalid);
   expect(()=>decidePacket(a,changed,'Management approver',1,'revoke','Assigned',false,finding)).toThrow();
  }
 });
 it('blocks failed or stale calculation submissions and unauthorised audit access',()=>{
  const c=context();
  expect(()=>submitPacket(initialApproval(),{...c,record:submit(c.record,'Contributor',1000,true)},'Coordinator',1)).toThrow();
  const failed=runCalculation(changeSelection(c.emissions,'Coordinator',{...c.emissions.selection,failure:true}),'Coordinator',c.record);
  expect(()=>submitPacket(initialApproval(),{...c,emissions:failed},'Coordinator',2)).toThrow();
  expect(()=>submitPacket(initialApproval(),c,'Reviewer',1)).toThrow();
  const a=approved(c);
  expect(auditPackets(a,'Assurance practitioner','Assigned')[0].run.lines[0].inputs).not.toHaveLength(0);
  for(const access of ['Expired','Revoked','Other tenant','Own submission'] as const)expect(()=>auditPackets(a,'Assurance practitioner',access)).toThrow();
  expect(()=>auditPackets(a,'Viewer','Assigned')).toThrow();
 });
 it('guards data approval, revocation and new revision while retaining old approved snapshot',()=>{
  const r=submit(initialRecord(),'Contributor',1000,true);
  expect(()=>recordDecision(r,'Reviewer',r.revision,'approve','Own submission')).toThrow();
  expect(()=>recordDecision(r,'Reviewer',r.revision-1,'approve','Assigned')).toThrow();
  const a=recordDecision(r,'Reviewer',r.revision,'approve','Assigned');
  expect(()=>recordDecision(a,'Reviewer',r.revision,'approve','Assigned')).toThrow();
  const revoked=recordDecision(a,'Reviewer',r.revision,'revoke','Assigned',finding);
  expect(revoked.status).toBe('CHANGES_REQUESTED');expect(revoked.history).toEqual(a.history);
  const corrected=submit(revoked,'Contributor',1100,true);
  expect(corrected.revision).toBe(r.revision+1);expect(corrected.history[0]).toEqual(a.history[0]);
 });
});
