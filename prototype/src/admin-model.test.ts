import {it,expect} from 'vitest';
import {act,grants,initialAdmin} from './admin-model';
it('denies implicit admin evidence access and prevents duplicate provisioning',()=>{
 const s=initialAdmin();
 for(const r of ['Platform admin','Tenant admin'] as const){
  expect(act(s,r,'Try opening unassigned evidence').state).toBe(s);
  expect(act(s,r,'Try opening another tenant').state).toBe(s);
 }
 expect(act(s,'Tenant admin','Provision sample tenant').state).toBe(s);
 const p=act(s,'Platform admin','Provision sample tenant').state;
 expect(p.audit).toHaveLength(1);
 expect(act(p,'Platform admin','Provision sample tenant').state).toBe(p);
});
it('protects the last admin and blocks expiry until a verified reissue',()=>{
 const s=initialAdmin();const r='Tenant admin';
 expect(act(s,r,'Remove sample administrator').state).toBe(s);
 const pending=act(s,r,'Issue sample invitation').state;
 const expired=act(pending,r,'Expire sample invitation').state;
 expect(act(expired,r,'Simulate verified acceptance').state).toBe(expired);
 expect(act(act(expired,r,'Issue sample invitation').state,r,'Simulate verified acceptance').state.admins).toBe(2);
 expect(act(s,'Platform admin','Request controlled recovery').state.admins).toBe(1);
});
it('retains the approved partner grant without inheriting Workforce grants',()=>{
 const p=act(initialAdmin(),'Tenant admin','Enable partner provider').state;
 const v=act(p,'Tenant admin','Revoke workforce source').state;
 expect(grants(v,'Workforce SSO')).toBe('No effective grants');
 expect(grants(v,'Partner SSO')).toBe('Reviewer · Sample entity B');
});
