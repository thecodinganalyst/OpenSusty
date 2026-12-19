import {describe,it,expect} from 'vitest';
import {initialRecord,blankDraft,assign,overdue,saveDraft,submitDraft,review,evidenceAccess,summary} from './model';
import {preview,stageBatch,batches} from './collection-model';
const sample={...blankDraft(),quantity:'1000',evidence:'available' as const};
describe('UX-07 bounded collection demo',()=>{
 it('derives overdue without changing status, scopes assignment',()=>{
  const r=initialRecord();expect(overdue(r)).toBe(true);expect(r.status).toBe('ASSIGNED');
  expect(()=>assign(r,'Contributor','Unassigned','2027-01-31')).toThrow();
  const u=assign(r,'Coordinator','Unassigned','2027-01-31');expect(overdue(u)).toBe(false);
  expect(()=>saveDraft(u,'Contributor',sample)).toThrow();expect(()=>submitDraft(u,'Contributor',sample)).toThrow();
 });
 it('saves missing draft but blocks missing, invalid units, overlap and unsupported estimates',()=>{
  const r=saveDraft(initialRecord(),'Contributor',{...blankDraft(),basis:'missing'});
  expect(r.draft?.quantity).toBe('');expect(summary(r).months).toBe(11);
  for(const d of [{...sample,basis:'estimated' as const},{...sample,unit:'L'},{...sample,overlap:true},{...sample,basis:'missing' as const},{...sample,evidence:'rejected' as const}])expect(()=>submitDraft(r,'Contributor',d)).toThrow();
  const z=submitDraft(r,'Contributor',{...sample,quantity:'0'});expect(z.history[0].basis).toBe('zero');expect(z.quantity).toBe(0);
 });
 it('blocks pending evidence approval and cross-scope access; correction keeps prior revision',()=>{
  const s=submitDraft(initialRecord(),'Contributor',{...sample,evidence:'pending'});
  expect(()=>review(s,'Reviewer',s.revision,true)).toThrow();expect(()=>evidenceAccess('Reviewer',s,'assigned')).toThrow();expect(()=>evidenceAccess('Reviewer',s,'other tenant')).toThrow();
  const r=review(s,'Reviewer',s.revision,false);
  const e=submitDraft(r,'Contributor',{...sample,basis:'estimated',method:'prior-month'});
  expect(e.history[0].status).toBe('CHANGES_REQUESTED');expect(e.history[0].evidence).toBe('pending');expect(e.history[1].basis).toBe('estimated');
  expect(()=>review(e,'Reviewer',s.revision,true)).toThrow();expect(()=>review(e,'Contributor',e.revision,true)).toThrow();expect(()=>evidenceAccess('Viewer',e,'assigned')).toThrow();
  expect(summary(review(e,'Reviewer',e.revision,true)).months).toBe(12);
 });
 it('stages fixed synthetic batch atomically, rejects invalid/macro/duplicate/revision/scope and no overwrite',()=>{
  const r=initialRecord();for(const b of batches.filter(b=>b!=='Valid sample')){expect(preview(b).some(row=>row.blocked)).toBe(true);expect(()=>stageBatch(r,'Contributor',b)).toThrow();expect(r.draft).toBeNull()}
  const d=stageBatch(r,'Contributor','Valid sample');expect(d.draft?.quantity).toBe('1000');expect(d.quantity).toBeNull();expect(d.revision).toBe(1);
  expect(()=>stageBatch(d,'Contributor','Valid sample')).toThrow();expect(()=>stageBatch(r,'Coordinator','Valid sample')).toThrow();
 });
});
