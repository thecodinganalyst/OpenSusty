import type {Role} from './model';
export const sources=['Workforce SSO','Partner SSO'] as const;
type Source=typeof sources[number];
type Event={id:number;actor:Role;label:string};
export type State={tenant:boolean;invite:'none'|'pending'|'expired'|'accepted';admins:number;partner:boolean;workforce:boolean;audit:Event[]};
export type Action='Provision sample tenant'|'Request controlled recovery'|'Issue sample invitation'|'Expire sample invitation'|'Simulate verified acceptance'|'Remove sample administrator'|'Enable partner provider'|'Revoke workforce source'|'Try opening unassigned evidence'|'Try opening another tenant';
export const initialAdmin=():State=>({tenant:false,invite:'none',admins:1,partner:false,workforce:true,audit:[]});
export function grants(s:State,source:Source){
 return source==='Workforce SSO'?(s.workforce?'Contributor · Singapore office':'No effective grants'):(s.partner?'Reviewer · Sample entity B':'No effective grants');
}
export function act(s:State,role:Role,action:Action){
 const deny=(message:string)=>({state:s,message});
 const apply=(changes:Partial<State>,message:string)=>({state:{...s,...changes,audit:[...s.audit,{id:s.audit.length+1,actor:role,label:message}]},message});
 if(action==='Try opening unassigned evidence'||action==='Try opening another tenant')return deny('Denied: no explicit grant for this resource.');
 if(role==='Platform admin'){
  if(action==='Provision sample tenant'&&!s.tenant)return apply({tenant:true},'Sample tenant provisioned; initial admin invitation queued (simulation).');
  if(action==='Request controlled recovery')return apply({},'Recovery request logged for verification; no access granted.');
  return deny('Denied: operation outside platform scope or duplicate tenant.');
 }
 if(role!=='Tenant admin')return deny('Denied: tenant administrator required.');
 switch(action){
 case 'Issue sample invitation': return ['none','expired'].includes(s.invite)?apply({invite:'pending'},'Sample invitation issued; no email sent.'):deny('Denied: existing invitation or membership.');
 case 'Expire sample invitation': return s.invite==='pending'?apply({invite:'expired'},'Sample invitation expired.'):deny('No pending invitation.');
 case 'Simulate verified acceptance': return s.invite==='pending'?apply({invite:'accepted',admins:s.admins+1},'Sample admin activated with verified synthetic binding.'):deny('Denied: current pending invitation and verified binding required.');
 case 'Remove sample administrator': return s.admins>1?apply({admins:s.admins-1},'Sample administrator removed.'):deny('Denied: cannot remove the last administrator. Request controlled recovery.');
 case 'Enable partner provider': return !s.partner?apply({partner:true},'Partner provider enabled in simulation.'):deny('Partner provider already enabled.');
 case 'Revoke workforce source': return s.workforce?apply({workforce:false},'Workforce source revoked; partner access unchanged.'):deny('Workforce source already revoked.');
 default: return deny('Denied: operation outside tenant scope.');
 }
}
