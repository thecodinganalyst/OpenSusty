import {useState} from 'react';
import {Status,EmptyState} from './components';
import {assign,blankDraft,editable,evidenceAccess,overdue,saveDraft,submitDraft,summary,validateDraft,type Draft,type RecordState,type Role} from './model';
import {AccessSelector,FindingSelector} from './approval';
import {recordDecision,mayRead,mayAct,findingReasons,type Access,type Finding} from './approval-model';
import {batches,preview,stageBatch,type Batch} from './collection-model';
type Props={record:RecordState;role:Role;onChange:(r:RecordState,finding?:Finding)=>void;navigate:(id:string)=>void};
const status=(r:RecordState)=>r.status.replaceAll('_',' ').toLowerCase();
export function Tasks({record,role,onChange,navigate}:Props){
 const stats=summary(record),[message,setMessage]=useState('');
 const coordinator=role==='Coordinator';
 const assigned=record.assignee==='Facilities contributor';
 const change=(assignee:RecordState['assignee'],due:string)=>{try{onChange(assign(record,role,assignee,due));setMessage('Sample assignment updated.');}catch(e){setMessage((e as Error).message)}};
 return <section className="panel"><h2>Electricity requests</h2><p>{stats.months} of 12 monthly requests approved · Singapore office · FY2026</p>
 <p>Demo clock: 20 Jan 2027. Overdue is a derived indicator, not a workflow state.</p>
 {coordinator||assigned?<><div className="months">{['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m,i)=><div key={m} className={i===11&&stats.partial?'missing':'done'}>{m}<small>{i===11?status(record):'approved'}</small></div>)}</div>
 <div className="table-wrap" role="region" aria-label="December request details" tabIndex={0}><table><caption>December request</caption><thead><tr><th scope="col">Request</th><th scope="col">Status</th><th scope="col">Assignment</th><th scope="col">Revision</th>{!coordinator&&<th scope="col">Action</th>}</tr></thead>
 <tbody><tr><td><strong>Electricity</strong><br/>Singapore office · Dec 2026</td><td><Status tone={record.status==='APPROVED'?'success':record.status==='SUBMITTED'?'info':'warning'}>{status(record)}</Status>{overdue(record)&&<p><Status tone="warning">Overdue</Status></p>}{record.draft&&<p>Draft saved</p>}</td><td>{record.assignee}<br/>Due {record.due}</td><td>{record.revision}</td>{!coordinator&&<td><button onClick={()=>navigate('submit')}>Open task</button></td>}</tr></tbody></table></div>
 {coordinator&&<div className="setup-option"><h3>Assignment</h3><label htmlFor="assignee">Assigned to</label><select id="assignee" disabled={!['ASSIGNED','CHANGES_REQUESTED'].includes(record.status)} value={record.assignee} onChange={e=>change(e.target.value as RecordState['assignee'],record.due)}><option>Facilities contributor</option><option>Unassigned</option></select><label htmlFor="due">Due date (sample)</label><select id="due" disabled={!['ASSIGNED','CHANGES_REQUESTED'].includes(record.status)} value={record.due} onChange={e=>change(record.assignee,e.target.value)}><option value="2027-01-15">15 Jan 2027</option><option value="2027-01-31">31 Jan 2027</option></select><p>P1 reminders preview: {record.status==='SUBMITTED'||record.status==='APPROVED'?'suppressed — no outstanding contributor action':overdue(record)&&assigned?'eligible sample overdue reminder':'not currently eligible'}. No notifications sent.</p><p role="status">{message}</p></div>}
 </>:<EmptyState title="No assigned December request">Ask the coordinator to assign a task. No other contributor records are available.</EmptyState>}
 </section>;
}
export function Submission({record,role,onChange,navigate,recordFinding}:Props & {recordFinding?:string}){
 const [draft,setDraft]=useState<Draft>(()=>record.draft??blankDraft());
 const [errors,setErrors]=useState<Record<string,string>>({});
 const [feedback,setFeedback]=useState({message:'',error:false});
 const [importOpen,setImportOpen]=useState(false);
 const [batch,setBatch]=useState<Batch>('Valid sample');
 const [previewed,setPreviewed]=useState(false);
 const current=record.history.at(-1);
 const update=(patch:Partial<Draft>)=>{setDraft(d=>({...d,...patch}));setErrors({});setFeedback({message:'',error:false})};
 const run=(fn:()=>void,message='Demo updated.')=>{try{fn();setFeedback({message,error:false});}catch(e){setFeedback({message:(e as Error).message,error:true})}};
 const submit=(e:React.FormEvent)=>{e.preventDefault();const next=validateDraft(draft);setErrors(next);if(Object.keys(next).length){setFeedback({message:'Review the highlighted fields and try again.',error:true});document.getElementById(Object.keys(next)[0])?.focus();return;}run(()=>onChange(submitDraft(record,role,draft)))};
 if(record.assignee!=='Facilities contributor')return <section className="panel"><EmptyState title="Task unavailable">This persona is not assigned to this request.</EmptyState><button onClick={()=>navigate('tasks')}>Back to tasks</button></section>;
 return <section className="panel"><h2>December electricity</h2><p>Singapore office · Dec 2026 · assigned to Facilities contributor · due {record.due}</p><Status tone="info">{status(record)}</Status>{overdue(record)&&<p><Status tone="warning">Overdue</Status></p>}
 {recordFinding&&<p className="setup-warning">Reviewer finding: {recordFinding}</p>}
 {editable(record,role)?<>
 <form noValidate onSubmit={submit}>
 <label htmlFor="basis">Data basis</label><select id="basis" value={draft.basis} onChange={e=>{const basis=e.target.value as Draft['basis'];update({basis,quantity:basis==='zero'?'0':basis==='missing'?'':draft.quantity})}}><option value="actual">Actual</option><option value="estimated">Estimated</option><option value="zero">Explicit zero</option><option value="missing">Missing — draft only</option></select>
 <label htmlFor="quantity" style={{marginTop:'var(--s4)'}}>{draft.basis==='actual'?'Actual electricity consumption (kWh)':'Electricity consumption (kWh)'}</label>
 <input id="quantity" type="number" value={draft.quantity} min="0" step="any" required readOnly={draft.basis==='zero'||draft.basis==='missing'} aria-invalid={!!errors.quantity} aria-describedby={errors.quantity?'quantity-hint quantity-error':'quantity-hint'} onChange={e=>update({quantity:e.target.value})}/>
 <p id="quantity-hint" className="field-hint">Missing is not zero. An actual 0 is recorded as explicit zero.</p>{errors.quantity&&<p id="quantity-error" className="field-error">{errors.quantity}</p>}
 {draft.basis==='estimated'&&<><label htmlFor="method">Estimation method</label><select id="method" value={draft.method} aria-invalid={!!errors.method} aria-describedby={errors.method?'method-error':undefined} onChange={e=>update({method:e.target.value})}><option value="">Choose method</option><option value="prior-month">Prior-month sample estimate</option></select>{errors.method&&<p id="method-error" className="field-error">{errors.method}</p>}</>}
 <label htmlFor="unit">Source unit</label><select id="unit" value={draft.unit} aria-invalid={!!errors.unit} aria-describedby={errors.unit?'unit-error':undefined} onChange={e=>update({unit:e.target.value})}><option>kWh</option><option>L</option></select>{errors.unit&&<p id="unit-error" className="field-error">{errors.unit}</p>}
 <label htmlFor="overlap">Period check</label><select id="overlap" value={draft.overlap?'overlap':'distinct'} aria-invalid={!!errors.overlap} aria-describedby={errors.overlap?'overlap-error':undefined} onChange={e=>update({overlap:e.target.value==='overlap'})}><option value="distinct">December only</option><option value="overlap">Overlapping sample invoice</option></select>{errors.overlap&&<p id="overlap-error" className="field-error">{errors.overlap}</p>}
 <label className="check"><input id="evidence" type="checkbox" checked={draft.evidence!=='missing'} required aria-invalid={!!errors.evidence} aria-describedby={errors.evidence?'evidence-error':undefined} onChange={e=>update({evidence:e.target.checked?'available':'missing'})}/>Attach sample bill metadata (no upload)</label>
 {errors.evidence&&<p id="evidence-error" className="field-error">{errors.evidence}</p>}
 {draft.evidence!=='missing'&&<><label htmlFor="scan">Sample evidence scan status</label><select id="scan" value={draft.evidence} onChange={e=>update({evidence:e.target.value as Draft['evidence']})}><option value="available">Cleared — metadata only</option><option value="pending">Scan pending — approval blocked</option><option value="rejected">Rejected — replace evidence</option></select></>}
 <div className="actions"><button type="submit">Submit for review</button><button type="button" className="secondary" onClick={()=>run(()=>onChange(saveDraft(record,role,draft)),'Draft saved. Not submitted.')}>Save draft</button></div>
 </form>
 <div className="setup-option"><h3>Spreadsheet staging (P1 preview)</h3><p>Choose a fixed synthetic batch. No real spreadsheet upload or formula execution.</p><button className="secondary" onClick={()=>setImportOpen(!importOpen)}>{importOpen?'Close staging':'Open spreadsheet staging'}</button>
 {importOpen&&<><label htmlFor="batch">Sample batch</label><select id="batch" value={batch} onChange={e=>{setBatch(e.target.value as Batch);setPreviewed(false)}}>{batches.map(b=><option key={b}>{b}</option>)}</select><div className="actions"><button onClick={()=>setPreviewed(true)}>Preview sample batch</button></div>
 {previewed&&<><div className="table-wrap" role="region" aria-label="Import preview" tabIndex={0}><table><caption>Staged rows — nothing committed</caption><thead><tr><th scope="col">Period</th><th scope="col">Value / unit</th><th scope="col">Validation</th></tr></thead><tbody>{preview(batch).map((r,i)=><tr key={i}><td>{r.period}</td><td>{r.quantity} {r.unit}</td><td><Status tone={r.blocked?'danger':'neutral'}>{r.result}</Status></td></tr>)}</tbody></table></div><p>{preview(batch).some(r=>r.blocked)?'Batch has errors. All rows will be rejected.':'Valid candidate: new December draft only; identical November unchanged.'}</p><button onClick={()=>run(()=>{if(!record.draft&&JSON.stringify(draft)!==JSON.stringify(blankDraft()))throw Error("Save or clear the current form before staging; no overwrite.");const next=stageBatch(record,role,batch);onChange(next);setDraft(next.draft!);},'Sample batch staged as draft; not submitted.')}>Confirm sample batch</button></>}
 </>}</div>
 </>:<><p>Recorded quantity: {record.quantity} kWh. {record.status==='SUBMITTED'?'Awaiting reviewer.':'Approved.'}</p><p>Basis: {current?.basis} · evidence: {current?.evidence}</p></>}
 {record.history.length>0&&<History record={record}/>}
 <p role="status" className="feedback">{!feedback.error?feedback.message:''}</p><p role="alert" className="feedback error">{feedback.error?feedback.message:''}</p>
 </section>;
}
function History({record}:{record:RecordState}){return <section><h3>Submission history</h3><ul>{record.history.map(h=><li key={h.revision}>Revision {h.revision} · {h.quantity} kWh · {h.basis} · {h.status.replaceAll('_',' ').toLowerCase()}{h.method?' · '+h.method:''} · evidence {h.evidence}</li>)}</ul></section>}
export function ReviewCollection({record,role,onChange,access,onAccess}:Props & {access:Access;onAccess:(a:Access)=>void}){
 const [finding,setFinding]=useState<Finding>(findingReasons[0]);
 const [feedback,setFeedback]=useState({message:'',error:false});
 const current=record.history.at(-1);
 const run=(fn:()=>string|void)=>{try{setFeedback({message:fn()??'Demo updated.',error:false})}catch(e){setFeedback({message:(e as Error).message,error:true})}};
 return <section className="panel"><h2>Assigned review</h2><AccessSelector value={access} onChange={a=>{onAccess(a);setFeedback({message:'',error:false})}}/>{!mayRead(access)?<EmptyState title="Assignment unavailable">No records exposed.</EmptyState>:<>{record.status==='SUBMITTED'&&current?<><Status tone="info">Submitted</Status><p>December electricity · {record.quantity} kWh · revision {record.revision}</p><p>Basis: {current.basis}{current.method?' · '+current.method:''} · evidence {current.evidence}</p><p>Sample evidence metadata only. Separate reviewer persona.</p><div className="actions"><button className="secondary" onClick={()=>run(()=>evidenceAccess(role,record,'assigned'))}>View assigned sample evidence</button><button className="secondary" onClick={()=>run(()=>evidenceAccess(role,record,'other tenant'))}>Try restricted evidence</button></div>{current.evidence!=='available'&&<p><Status tone="warning">Approval blocked — evidence scan not cleared</Status></p>}<FindingSelector value={finding} onChange={setFinding}/><div className="actions"><button disabled={current.evidence!=='available'||!mayAct(access)} onClick={()=>run(()=>onChange(recordDecision(record,role,record.revision,'approve',access)))}>Approve sample</button><button className="secondary" disabled={!mayAct(access)} onClick={()=>run(()=>onChange(recordDecision(record,role,record.revision,'return',access,finding),finding))}>Request changes</button></div></>:<EmptyState title="Review queue clear">No submitted record awaiting review.</EmptyState>}
 {record.status==='APPROVED'&&<><FindingSelector value={finding} onChange={setFinding}/><button className="secondary" disabled={!mayAct(access)} onClick={()=>run(()=>onChange(recordDecision(record,role,record.revision,'revoke',access,finding),finding))}>Revoke data approval</button></>}
 {access==='Own submission'&&<p><Status tone="danger">Self-approval denied</Status></p>}
 {record.history.length>0&&<History record={record}/>}</>}<p role="status" className="feedback">{!feedback.error?feedback.message:''}</p><p role="alert" className="feedback error">{feedback.error?feedback.message:''}</p>
 </section>;
}
