import {describe,expect,it} from 'vitest';
import {canOpen,initialRecord,submit,review,summary,landing,roles} from './model';
describe('mock journeys',()=>{
 it('retains missing period and partial total',()=>expect(summary(initialRecord())).toEqual({months:11,scope1:2.7,scope2:4,partial:true}));
 it('submits and approves sample, rejects wrong persona and stale revision',()=>{const s=submit(initialRecord(),'Contributor',1000,true);expect(summary(s).months).toBe(11);expect(()=>review(s,'Contributor',s.revision,true)).toThrow();expect(()=>review(s,'Reviewer',1,true)).toThrow();expect(summary(review(s,'Reviewer',s.revision,true))).toEqual({months:12,scope1:2.7,scope2:4.4,partial:false});});
 it('requires evidence and allows explicit zero',()=>{expect(()=>submit(initialRecord(),'Contributor',0,false)).toThrow();expect(submit(initialRecord(),'Contributor',0,true).quantity).toBe(0)});
 it('preserves correction handoff and resets',()=>{const s=submit(initialRecord(),'Contributor',1000,true);const returned=review(s,'Reviewer',s.revision,false);expect(submit(returned,'Contributor',1100,true).revision).toBe(3);expect(initialRecord().quantity).toBeNull()});
 it('guards catalogue and role destinations',()=>{expect(canOpen('Platform admin','emissions')).toBe(false);expect(canOpen('Viewer','submit')).toBe(false);for(const r of roles)expect(canOpen(r,landing(r))).toBe(true)});
});
