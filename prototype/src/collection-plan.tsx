import {useState} from 'react';
import {Status} from './components';
import {candidates,currentBatch,collectionKey,defaultConfig,generateRequests,requestTransition,type CollectionPlan,type RequestConfig,type WorkRequest} from './collection-plan-model';
import type {Plan} from './plan-model';
import type {Setup} from './onboarding-model';
import type {Role} from './model';
type Props={state:CollectionPlan;plan:Plan;setup:Setup;role:Role;onChange:(s:CollectionPlan)=>void};
export function CollectionPlanning({state,plan,setup,role,onChange,navigate}:{navigate:(id:string)=>void}&Props){
 const tasks=candidates(plan,setup),batch=currentBatch(state,plan,setup);
 const version=collectionKey(plan,setup);
 const draft=state.draft;
 const [error,setError]=useState('');
 const config=draft?.key===version?draft.entries:{};
 const patch=(id:string,value:RequestConfig)=>onChange({...state,draft:{key:version,entries:{...config,[id]:value}}});
 const ready=tasks.length>0&&tasks.every(t=>(config[t.id]??defaultConfig(t)).assignee!=='Unassigned');
 return <section className="panel"><h2>Data collection plan</h2><p>Confirm who collects each potential source and when. Requests gather fictional evidence only; unsupported methods remain investigations, not calculations.</p>
 {!tasks.length?<p>No current proposed tasks. Record the boundary and source proposal first.</p>:<ul className="plan-list">{tasks.map(t=>{const c=config[t.id]??defaultConfig(t);return <li key={t.id}><strong>{t.facility} — {t.label}</strong><p>{t.scope} · {t.unit} · {t.kind} · Suggested data owner: {t.owner}</p>
 {!batch&&<><label htmlFor={'freq-'+t.id}>Frequency — {t.label}</label><select id={'freq-'+t.id} value={c.frequency} onChange={e=>patch(t.id,{...c,frequency:e.target.value as RequestConfig['frequency']})}><option>Monthly</option><option>Quarterly</option><option>Annual</option></select>
 <label htmlFor={'assignee-'+t.id}>Contributor — {t.label}</label><select id={'assignee-'+t.id} value={c.assignee} onChange={e=>patch(t.id,{...c,assignee:e.target.value as RequestConfig['assignee']})}><option>Unassigned</option><option>Facilities contributor</option></select>
 <label htmlFor={'due-'+t.id}>Days after period end — {t.label}</label><select id={'due-'+t.id} value={c.days} onChange={e=>patch(t.id,{...c,days:Number(e.target.value) as RequestConfig['days']})}><option value={15}>15</option><option value={30}>30</option></select><p>Reviewer: assigned independent Reviewer persona.</p></>}
 </li>})}</ul>}
 {batch?<><Status tone="success">{batch.requests.length} sample requests generated</Status><p>Generation is frozen for this revision; changes to planning facts reopen the handoff. Earlier requests remain historical, not current coverage.</p><button onClick={()=>navigate('tasks')}>Open generated data requests</button></>:<><button disabled={!ready} onClick={()=>{try{onChange(generateRequests(state,plan,setup,role,config));setError('');}catch(e){setError((e as Error).message)}}}>Confirm and generate sample requests</button><p className="field-hint">Choose a contributor for each candidate to enable generation. No production requests or notifications.</p></>}
 {error&&<p role="alert">{error}</p>}</section>;
}
function RequestCard({r,role,act}:{r:WorkRequest;role:Role;act:(action:'submit'|'return'|'review',note:string)=>void}){
 const [note,setNote]=useState('');
 return <li><strong>{r.facility} — {r.label} · {r.period}</strong><p>{r.kind} · {r.scope} · {r.unit} · Due {r.due} · {r.assignee}</p><Status tone="warning">{r.status==='reviewed'?'Evidence reviewed — sample only':r.status}</Status>{r.history.length>0&&<details><summary>Evidence and review history ({r.history.length})</summary><ul>{r.history.map((h,i)=><li key={i}>{h.status}: {h.note}</li>)}</ul></details>}
 {(role==='Contributor'&&['assigned','returned'].includes(r.status)||role==='Reviewer'&&r.status==='submitted')&&<><label htmlFor={'note-'+r.id}>{role==='Contributor'?'Fictional evidence note':'Reviewer rationale'} — {r.period}</label><textarea id={'note-'+r.id} maxLength={500} value={note} onChange={e=>setNote(e.target.value)}/>{role==='Contributor'?<button disabled={!note.trim()} onClick={()=>{act('submit',note);setNote('')}}>Submit sample evidence</button>:<div className="actions"><button disabled={!note.trim()} onClick={()=>{act('review',note);setNote('')}}>Confirm sample evidence review</button><button className="secondary" disabled={!note.trim()} onClick={()=>{act('return',note);setNote('')}}>Return sample request</button></div>}</>}
 </li>;
}
export function GeneratedRequests({state,plan,setup,role,onChange,access='Assigned'}:Props&{access?:string}){
 const [error,setError]=useState('');
 const batch=currentBatch(state,plan,setup);
 if(role!=='Coordinator'&&role!=='Contributor'&&!(role==='Reviewer'&&access==='Assigned'))return null;
 const items=batch?.requests.filter(r=>role==='Coordinator'||role==='Contributor'&&r.assignee==='Facilities contributor'||role==='Reviewer'&&r.status==='submitted')??[];
 return <section className="panel boundary-register"><h2>Generated reporting requests</h2><p>Separate from the fixed December electricity example. These sample evidence tasks never feed calculated emissions or approved coverage.</p>{!batch?<p>No current generated requests. Coordinator: confirm the collection plan after recording a boundary proposal.</p>:items.length===0?<p>No current requests for this persona.</p>:<ul className="plan-list">{items.map(r=><RequestCard key={r.id} r={r} role={role} act={(action,note)=>{try{onChange(requestTransition(state,plan,setup,role,r.id,action,note,access));setError('');}catch(e){setError((e as Error).message)}}}/>)}</ul>}
 {role==='Coordinator'&&state.batches.some(b=>b!==batch)&&<details><summary>Historical request batches (not actionable)</summary>{state.batches.filter(b=>b!==batch).map(b=><details key={b.key}><summary>FY{b.year} · {b.requests.length} historical requests · revision {b.key}</summary><ul>{b.requests.map(r=><li key={r.id}>{r.facility} — {r.label} · {r.period} · {r.status}</li>)}</ul></details>)}</details>}{error&&<p role="alert">{error}</p>}</section>;
}
