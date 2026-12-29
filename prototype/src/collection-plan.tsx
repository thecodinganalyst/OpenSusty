import {useState} from 'react';
import {Status} from './components';
import {candidates,currentBatch,collectionKey,defaultConfig,generateRequests,requestTransition,contributors,defaultEvidence,blankActivity,isQuantitative,activityUnit,fuelTypes,validateActivity,type Activity,type ActivityDraft,type CollectionPlan,type RequestConfig,type WorkRequest} from './collection-plan-model';
import type {Plan} from './plan-model';
import type {Setup} from './onboarding-model';
import type {Role} from './model';
type Props={state:CollectionPlan;plan:Plan;setup:Setup;role:Role;onChange:(s:CollectionPlan)=>void};
const suggested=(source:WorkRequest['sourceType']):RequestConfig['assignee']=>source==='fuel'||source==='vehicles'?'Operations contributor':source==='travel'?'Finance contributor':source==='commuting'?'HR contributor':'Facilities contributor';
const perYear=(frequency:RequestConfig['frequency'])=>frequency==='Monthly'?12:frequency==='Quarterly'?4:1;
export function CollectionPlanning({state,plan,setup,role,onChange,navigate,onBoundary}:{navigate:(id:string)=>void;onBoundary:()=>void}&Props){
 const tasks=candidates(plan,setup),batch=currentBatch(state,plan,setup);
 const version=collectionKey(plan,setup);
 const draft=state.draft;
 const [error,setError]=useState('');
 const [facility,setFacility]=useState('');
 const entries=batch?.configs??(draft?.key===version?draft.entries:{});
 const config=(t:typeof tasks[number])=>entries[t.id]??defaultConfig(t);
 const patch=(id:string,value:RequestConfig)=>onChange({...state,draft:{key:version,entries:{...entries,[id]:value}}});
 const assigned=tasks.filter(t=>config(t).assignee!=='Unassigned').length;
 const total=tasks.reduce((n,t)=>n+perYear(config(t).frequency),0);
 const ready=tasks.length>0&&assigned===tasks.length;
 const facilities=[...new Map(tasks.map(t=>[t.facilityId,t.facility])).entries()];
 const visible=tasks.filter(t=>!facility||!facilities.some(([id])=>id===facility)||t.facilityId===facility);
 return <section className="panel boundary-register"><h2>Data collection plan · FY{plan.facts.boundary.year}</h2><p>Confirm who collects each potential source and when. Numerical activity records and method investigations are separate. This is a fictional planning register, not an approved inventory.</p>
 {!tasks.length?<div className="notice"><div><strong>No current proposed tasks.</strong><p>Select a control approach, enter the rationale, include facilities, answer Yes to relevant activities and record the boundary and source proposal. Return here to configure requests.</p></div><button onClick={onBoundary}>Review boundary &amp; sources</button></div>:<>
 <dl className="setup-facts"><div><dt>Data requirements</dt><dd>{tasks.length}</dd></div><div><dt>Assigned</dt><dd>{assigned}</dd></div><div><dt>Unassigned</dt><dd>{tasks.length-assigned}</dd></div><div><dt>Scheduled requests</dt><dd>{total}</dd></div></dl>
 <label htmlFor="collection-facility">Filter by facility</label><select id="collection-facility" value={facilities.some(([id])=>id===facility)?facility:''} onChange={e=>setFacility(e.target.value)}><option value="">All facilities</option>{facilities.map(([id,name])=><option key={id} value={id}>{name}</option>)}</select>
 {!batch&&<button className="secondary" onClick={()=>onChange({...state,draft:{key:version,entries:Object.fromEntries(tasks.map(t=>[t.id,{...config(t),assignee:config(t).assignee==='Unassigned'?suggested(t.sourceType):config(t).assignee}]))}})} disabled={ready}>Use suggested contributors for unassigned items</button>}
 <p className="field-hint">Assignments are fictional departmental examples. The single Contributor persona previews all sample contributor assignments; independent Reviewer persona reviews submissions.</p>
 <ul className="plan-list">{visible.map(t=>{const c=config(t);return <li key={t.id}><div className="setup-heading"><strong>{t.facility} — {t.label}</strong><Status tone={c.assignee==='Unassigned'?'warning':'success'}>{c.assignee==='Unassigned'?'Unassigned':'Assigned'}</Status></div><p>{t.entity} · {t.scope} · {t.unit} · {t.kind}</p><p>Suggested data owner: {t.owner==='Unassigned'?suggested(t.sourceType):t.owner}</p><p><strong>Evidence to collect:</strong> {defaultEvidence(t.sourceType)}</p>
 {batch?<><p>{c.frequency} · {c.assignee} · Due {c.days} days after period end · {perYear(c.frequency)} requests</p>{c.instructions&&<p>Instructions: {c.instructions}</p>}<p>Reviewer: assigned independent Reviewer persona.</p></>:<><label htmlFor={'freq-'+t.id}>Frequency — {t.label}</label><select id={'freq-'+t.id} value={c.frequency} onChange={e=>patch(t.id,{...c,frequency:e.target.value as RequestConfig['frequency']})}><option>Monthly</option><option>Quarterly</option><option>Annual</option></select>
 <label htmlFor={'assignee-'+t.id}>Contributor — {t.label}</label><select id={'assignee-'+t.id} value={c.assignee} onChange={e=>patch(t.id,{...c,assignee:e.target.value as RequestConfig['assignee']})}>{contributors.map(a=><option key={a}>{a}</option>)}</select>
 <label htmlFor={'due-'+t.id}>Days after period end — {t.label}</label><select id={'due-'+t.id} value={c.days} onChange={e=>patch(t.id,{...c,days:Number(e.target.value) as RequestConfig['days']})}><option value={7}>7</option><option value={15}>15</option><option value={30}>30</option></select>
 <label htmlFor={'instructions-'+t.id}>Additional instructions — {t.label}</label><textarea id={'instructions-'+t.id} rows={2} maxLength={500} value={c.instructions??''} onChange={e=>patch(t.id,{...c,instructions:e.target.value})} placeholder="Optional fictional collection guidance"/><p>Reviewer: assigned independent Reviewer persona. {perYear(c.frequency)} requests per year.</p></>}
 </li>})}</ul></>}
 {batch?<><Status tone="success">{batch.requests.length} sample requests generated</Status><p>Generation is frozen for this revision; changes to planning facts reopen the handoff. Earlier requests remain historical, not current coverage.</p><button onClick={()=>navigate('tasks')}>Open generated data requests</button></>:<><button disabled={!ready} onClick={()=>{try{onChange(generateRequests(state,plan,setup,role,entries));setError('');}catch(e){setError((e as Error).message)}}}>Confirm and generate sample requests</button><p className="field-hint">Choose a contributor for each candidate to enable generation. No production requests or notifications.</p></>}
 {error&&<p role="alert">{error}</p>}</section>;
}
function ActivitySummary({activity}:{activity:Activity}){
 return <div><p>Data basis: {activity.basis==='no records'?'No additions recorded':activity.basis==='unavailable'?'Records unavailable':activity.basis}{activity.quantity!==undefined?' · '+activity.quantity.toLocaleString('en-SG')+' '+activity.unit:''}{activity.fuel?' · '+activity.fuel:''}{activity.refrigerant?' · Refrigerant: '+activity.refrigerant:''}</p>{activity.method&&<p>Estimation method: {activity.method}</p>}<p className="field-hint">{activity.quantity===undefined?'No quantity — unresolved, not zero.':activity.unit==='kg refrigerant added'?'Added refrigerant is not a measured leak or emissions result.':'Activity data only — not a calculated emission.'}</p></div>;
}
function ActivityFields({r,draft,change}:{r:WorkRequest;draft:ActivityDraft;change:(next:ActivityDraft)=>void}){
 const ref=r.sourceType==='refrigerants',fuel=r.sourceType==='fuel'||r.sourceType==='vehicles';
 const id=r.id,patch=(v:Partial<ActivityDraft>)=>change({...draft,...v});
 const missing=ref&&['no records','unavailable'].includes(draft.basis);
 return <fieldset><legend>Source-specific activity data</legend>
 <label htmlFor={'basis-'+id}>Data basis — {r.label}</label><select id={'basis-'+id} value={draft.basis} onChange={e=>patch({basis:e.target.value as ActivityDraft['basis'],quantity:e.target.value==='explicit zero'?'0':['no records','unavailable'].includes(e.target.value)?'':draft.basis==='explicit zero'?'':draft.quantity})}><option value="actual">{ref?'Recorded refrigerant addition':'Actual consumption'}</option><option value="estimated">{ref?'Estimated refrigerant addition':'Estimated consumption'}</option>{ref?<><option value="no records">No additions recorded</option><option value="unavailable">Records unavailable / unknown</option></>:<option value="explicit zero">Explicit zero consumption</option>}</select>
 {fuel&&<><label htmlFor={'fuel-'+id}>Fuel type — {r.label}</label><select id={'fuel-'+id} value={draft.fuel} onChange={e=>patch({fuel:e.target.value as ActivityDraft['fuel'],quantity:''})}>{fuelTypes.filter(f=>r.sourceType!=='vehicles'||f!=='Natural gas').map(f=><option key={f}>{f}</option>)}</select></>}
 {ref&&<><label htmlFor={'gas-'+id}>Refrigerant type — {r.label}</label><input id={'gas-'+id} maxLength={100} placeholder="e.g. R-32 or Unknown" value={draft.refrigerant} onChange={e=>patch({refrigerant:e.target.value})}/><p className="field-hint">Record additions only; this does not quantify leakage. Missing records do not establish zero emissions.</p></>}
 {!missing&&<><label htmlFor={'qty-'+id}>{ref?'Refrigerant added':r.sourceType==='electricity'?'Electricity consumption':'Fuel consumption'} ({activityUnit(r.sourceType,draft.fuel)}) — {r.label}</label><input id={'qty-'+id} inputMode="decimal" value={draft.quantity} readOnly={draft.basis==='explicit zero'} onChange={e=>patch({quantity:e.target.value})}/></>}
 {draft.basis==='estimated'&&<><label htmlFor={'method-'+id}>Estimation method — {r.label}</label><textarea id={'method-'+id} maxLength={500} value={draft.method} onChange={e=>patch({method:e.target.value})}/></>}
 <label className="check"><input type="checkbox" checked={draft.periodChecked} onChange={e=>patch({periodChecked:e.target.checked})}/>I checked the reporting period and possible overlapping records.</label>
 </fieldset>;
}
function RequestCard({r,role,act}:{r:WorkRequest;role:Role;act:(action:'submit'|'return'|'review',note:string,draft?:ActivityDraft)=>boolean}){
 const [note,setNote]=useState('');
 const [draft,setDraft]=useState<ActivityDraft>(()=>r.activity?{...blankActivity(r.sourceType),...r.activity,quantity:r.activity.quantity===undefined?'':String(r.activity.quantity)}:blankActivity(r.sourceType));
 const quantitative=isQuantitative(r.sourceType);
 let invalid='';if(quantitative){try{validateActivity(r.sourceType,draft);}catch(e){invalid=(e as Error).message;}}
 const contributor=role==='Contributor'&&['assigned','returned'].includes(r.status),reviewer=role==='Reviewer'&&r.status==='submitted';
 return <li><strong>{r.facility} — {r.label} · {r.period}</strong><p>{r.entity} · {r.kind} · {r.scope} · Due {r.due} · {r.assignee}</p><p><strong>Evidence to collect:</strong> {defaultEvidence(r.sourceType)}</p>{r.instructions&&<p>Instructions: {r.instructions}</p>}<Status tone="warning">{r.status==='reviewed'?'Evidence reviewed — sample only':r.status}</Status>
 {r.activity&&<ActivitySummary activity={r.activity}/>}
 {r.history.length>0&&<details><summary>Evidence and review history ({r.history.length})</summary><ul>{r.history.map((h,i)=><li key={i}>{h.status}: {h.note}{h.activity&&<ActivitySummary activity={h.activity}/>}</li>)}</ul></details>}
 {(contributor||reviewer)&&<>{reviewer&&<p><strong>Submitted evidence note:</strong> {r.note}</p>}{r.status==='returned'&&<p><strong>Reviewer feedback:</strong> {r.note}</p>}{contributor&&quantitative&&<ActivityFields r={r} draft={draft} change={setDraft}/>}
 <label htmlFor={'note-'+r.id}>{contributor?'Fictional evidence note':'Reviewer rationale'} — {r.period}</label><textarea id={'note-'+r.id} maxLength={500} value={note} onChange={e=>setNote(e.target.value)}/>
 {contributor?<>{invalid&&<p className="field-hint">{invalid}</p>}<button disabled={!note.trim()||!!invalid} onClick={()=>{if(act('submit',note,quantitative?draft:undefined))setNote('')}}>Submit sample evidence</button></>:<div className="actions"><button disabled={!note.trim()} onClick={()=>{if(act('review',note))setNote('')}}>Confirm sample evidence review</button><button className="secondary" disabled={!note.trim()} onClick={()=>{if(act('return',note))setNote('')}}>Return sample request</button></div>}</>}
 </li>;
}
export function GeneratedRequests({state,plan,setup,role,onChange,access='Assigned',onEmissions}:Props&{access?:string;onEmissions?:()=>void}){
 const [error,setError]=useState('');
 const [status,setStatus]=useState('');
 const batch=currentBatch(state,plan,setup);
 if(role!=='Coordinator'&&role!=='Contributor'&&!(role==='Reviewer'&&access==='Assigned'))return null;
 const available=batch?.requests.filter(r=>role==='Coordinator'||role==='Contributor'&&r.assignee!=='Unassigned'||role==='Reviewer'&&r.status==='submitted')??[];
 const items=available.filter(r=>!status||r.status===status);
 return <section className="panel boundary-register"><h2>Generated reporting requests</h2><p>Separate from the fixed December electricity example. Reviewed eligible electricity and stationary diesel records can feed the separate collected-data illustration, never the fixed sample inventory or approved coverage.</p>{!batch?<p>No current generated requests. Coordinator: confirm the collection plan after recording a boundary proposal.</p>:<>
 <dl className="setup-facts"><div><dt>Current requests</dt><dd>{available.length}</dd></div><div><dt>Assigned / returned</dt><dd>{available.filter(r=>r.status==='assigned'||r.status==='returned').length}</dd></div><div><dt>Awaiting review</dt><dd>{available.filter(r=>r.status==='submitted').length}</dd></div><div><dt>Sample reviewed</dt><dd>{available.filter(r=>r.status==='reviewed').length}</dd></div></dl>
 {role==='Coordinator'&&onEmissions&&<button className="secondary" onClick={onEmissions}>Review collected-data calculations</button>}
 <label htmlFor="generated-status">Filter request status</label><select id="generated-status" value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option>{['assigned','returned','submitted','reviewed'].map(s=><option key={s}>{s}</option>)}</select>
 {items.length===0?<p>No current requests for this persona and filter.</p>:<ul className="plan-list">{items.map(r=><RequestCard key={r.id} r={r} role={role} act={(action,note,draft)=>{try{onChange(requestTransition(state,plan,setup,role,r.id,action,note,access,draft));setError('');return true;}catch(e){setError((e as Error).message);return false;}}}/>)}</ul>}</>}
 {role==='Coordinator'&&state.batches.some(b=>b!==batch)&&<details><summary>Historical request batches (not actionable)</summary>{state.batches.filter(b=>b!==batch).map(b=><details key={b.key}><summary>FY{b.year} · {b.requests.length} historical requests · revision {b.key}</summary><ul>{b.requests.map(r=><li key={r.id}>{r.facility} — {r.label} · {r.period} · {r.status}{r.activity&&<ActivitySummary activity={r.activity}/>}<details><summary>Historical notes and activity</summary><ul>{r.history.map((h,i)=><li key={i}>{h.status}: {h.note}{h.activity&&<ActivitySummary activity={h.activity}/>}</li>)}</ul></details></li>)}</ul></details>)}</details>}{error&&<p role="alert">{error}</p>}</section>;
}
