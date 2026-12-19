import {useState} from 'react';
import {act,grants,sources,type Action,type State} from './admin-model';
import type {Role} from './model';
export function Administration({state,role,change}:{state:State;role:Role;change:(s:State)=>void}){
 const [message,setMessage]=useState('');
 const button=(a:Action)=><button onClick={()=>{const r=act(state,role,a);change(r.state);setMessage(r.message);}}>{a}</button>;
 const events=state.audit.filter(e=>e.actor===role);
 return <section className="panel"><p>Simulation only. No real data, email, authentication or credentials.</p>
 {role==='Platform admin'?<><h2>Platform tenant provisioning</h2><p>Sample tenant: {state.tenant?'Provisioned':'Not provisioned'}</p>{button('Provision sample tenant')}{button('Request controlled recovery')}</>:<>
 <h2>Invitations and memberships</h2><p>Invitation: {state.invite}. Active administrators: {state.admins}.</p>
 {button('Issue sample invitation')}{button('Expire sample invitation')}{button('Simulate verified acceptance')}{button('Remove sample administrator')}
 <h2>Identity providers and source-scoped grants</h2><ul>{sources.map(s=><li key={s}>{s}: {grants(state,s)}</li>)}</ul>
 {button('Enable partner provider')}{button('Revoke workforce source')}
 <p>SCIM (P1 design): staged provisioning, explicit connection-specific mappings and reconciliation audit. No endpoint or credentials are accepted.</p></>}
 <h2>Access boundaries</h2>{button('Try opening unassigned evidence')}{button('Try opening another tenant')}<p role="status">{message}</p>
 <h2>Administrative audit</h2>{events.length?<ol>{events.map(e=><li key={e.id}>Event {e.id} · {e.actor} · {e.label}</li>)}</ol>:<p>No administrative changes in this workspace.</p>}</section>;
}
