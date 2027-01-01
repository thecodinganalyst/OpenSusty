import {useState} from 'react';
import {Status,EmptyState,Metric} from './components';
import {AccessSelector} from './approval';
import {mayRead,type Access,type ApprovalState} from './approval-model';
import {approvedPacket,createDraft,editDraft,decideDraft,attemptPublication,readReleased,nextCycle,improvement,auditReleases,correctionReasons,type Correction,type ReportState,type PublicAppendix} from './report-model';
import type {Role} from './model';

function Appendix({data,title}:{data:PublicAppendix;title:string}){
 return <section className="setup-option"><h3>{title}</h3><p>Meridian Example Pte Ltd · {data.period} · voluntary climate appendix</p><Status tone="warning">{data.coverage}</Status>
 <div className="metrics"><Metric label="Scope 1 recorded" value={data.scope1.toFixed(2)} unit="tCO₂e" detail="Fuel example only"/><Metric label="Scope 2 location-based" value={data.location.toFixed(2)} unit="tCO₂e" detail={data.months+'/12 electricity months'}/><Metric label="Recorded combined (location)" value={(data.scope1+data.location).toFixed(2)} unit="tCO₂e" detail="Illustrative, not annual inventory"/></div>
 <p>Market-based Scope 2: {data.market===null?'Unavailable':data.market.toFixed(2)+' tCO₂e · Jan–Nov only'}. {data.market!==null&&<>Alternative combined: {(data.scope1+data.market).toFixed(2)} tCO₂e (fuel plus Jan–Nov market sample; mixed coverage, not annual total).</>}</p>
 <p>Scope 3: {data.screened}/15 screened; no calculated total.</p>
 <h3>Limitations</h3><ul>{data.limitations.map(x=><li key={x}>{x}</li>)}</ul>
 </section>;
}
function History({state}:{state:ReportState}){
 return <section className="panel"><h2>Release history</h2>{state.releases.length===0?<p>No sample releases.</p>:<ul>{state.releases.map(r=><li key={r.version}>Release {r.version} · draft {r.draft} · calculation packet {r.packet}{r.corrects?' · corrects release '+r.corrects:''} · external filing {r.filing.toLowerCase()}</li>)}</ul>}
 <h3>Disclosure action log</h3><ol className="plan-list">{state.events.map(e=><li key={e.sequence}><strong>{e.action}</strong> · {e.actor}<p>{e.detail}</p></li>)}</ol></section>;
}
export function Disclosures({state,approval,role,access,onAccess,onChange,navigate}:{state:ReportState;approval:ApprovalState;role:Role;access:Access;onAccess:(a:Access)=>void;onChange:(s:ReportState)=>void;navigate:(id:string)=>void}){
 const [ack,setAck]=useState(false),[confirm,setConfirm]=useState(false),[reason,setReason]=useState<Correction>(correctionReasons[0]);
 const [feedback,setFeedback]=useState({text:'',error:false});
 const d=state.drafts.at(-1),p=approvedPacket(approval),last=state.releases.at(-1);
 const publishAttempt=(revision:number,assignment:Access,confirmed:boolean)=>{const result=attemptPublication(state,approval,role,revision,assignment,confirmed);onChange(result.state);setConfirm(false);setFeedback({text:result.error??'Demo action recorded.',error:!!result.error});};
 const coordinator=role==='Coordinator',manager=role==='Management approver',publisher=role==='Publisher';
 const act=(fn:()=>ReportState)=>{try{onChange(fn());setAck(false);setConfirm(false);setFeedback({text:'Demo action recorded.',error:false})}catch(e){setFeedback({text:(e as Error).message,error:true})}};
 return <><p className="sub">Prepare a limited synthetic appendix from the approved fixed FY2026 sample inventory. Collected-data runs cannot feed this workflow yet. No external filing or real publication occurs.</p>
 {!coordinator&&<AccessSelector id="disclosure-access" value={access} onChange={a=>{onAccess(a);setAck(false);setConfirm(false)}}/>}
 {!coordinator&&!mayRead(access)?<section className="panel"><EmptyState title="Assignment unavailable">No report draft or evidence is exposed.</EmptyState></section>:<>
 <section className="panel"><h2>Disclosure coverage</h2><p>Illustrative coverage checklist, not verified GRI or ISSB clause mapping.</p><ul className="plan-list">
 <li><strong>Reporting obligations</strong> <Status tone="warning">Unresolved</Status><p>Applicability and framework edition require independent review.</p></li>
 <li><strong>Fixed sample emissions</strong> <Status tone="warning">{p?p.run.months+'/12 electricity months':'Fixed sample calculation approval required'}</Status><p>Boundary, methods, factor rights and completeness remain unresolved.</p></li>
 <li><strong>Scope 3 and other disclosures</strong> <Status tone="warning">Unsupported / screening</Status><p>No exclusion, materiality or full compliance conclusion; boundary mismatch not fulfilled.</p></li>
 <li><strong>Governance narrative</strong> <Status tone="warning">Evidence needed</Status><p>Unverified policy claims cannot be released.</p></li></ul>
 {coordinator&&<button className="secondary" onClick={()=>navigate('approval')}>Open fixed sample approvals</button>}
 </section>
 <section className="panel"><h2>Appendix workspace</h2>{coordinator&&(!d||['Stale','Released','Changes requested'].includes(d.stage))&&<>
 {last&&<><p>New draft must link to release {last.version} and use a newly approved calculation packet.</p><label htmlFor="correction-reason">Correction reason</label><select id="correction-reason" value={reason} onChange={e=>setReason(e.target.value as Correction)}>{correctionReasons.map(x=><option key={x}>{x}</option>)}</select></>}
 <button disabled={!p} onClick={()=>act(()=>createDraft(state,approval,role,last?.version??null,last?reason:null))}>{last?'Create correction draft':'Create appendix draft'}</button></>}
 {!d?<EmptyState title="No appendix draft">The coordinator needs a current management-approved fixed sample calculation packet.</EmptyState>:<>
 <p>Draft {d.revision} · calculation packet {d.packet} · Fixed sample Run {d.run}{d.corrects?' · corrects release '+d.corrects:''}</p><Status tone={d.stage==='Approved for sample release'||d.stage==='Released'?'success':'warning'}>{d.stage}</Status>
 {coordinator&&['Draft','Changes requested'].includes(d.stage)&&<>
 <label htmlFor="narrative">Narrative scenario</label><select id="narrative" value={d.narrative} onChange={e=>act(()=>editDraft(state,approval,role,d.revision,e.target.value as typeof d.narrative,d.privateLink))}><option>Recorded limitations only</option><option>Unsupported policy claim</option></select>
 <label className="check"><input type="checkbox" checked={d.privateLink} onChange={e=>act(()=>editDraft(state,approval,role,d.revision,d.narrative,e.target.checked))}/>Simulate private evidence link in draft</label>
 {d.stage==='Changes requested'&&<button onClick={()=>act(()=>editDraft(state,approval,role,d.revision,d.narrative,d.privateLink))}>Submit revised draft</button>}</>}
 {d.narrative==='Unsupported policy claim'&&<p><Status tone="danger">Unsupported narrative — approval blocked</Status></p>}
 {d.privateLink&&<p><Status tone="danger">Private evidence link detected — release blocked</Status> Link withheld from preview.</p>}
 <Appendix data={d.appendix} title={d.stage==='Released'?'Released draft reference':'Draft appendix preview — not published'}/>
 <details><summary>CSV export preview (sample, not a file)</summary><div className="table-wrap"><table><caption>{d.stage==='Released'?'Released reference':'DRAFT'} · {d.appendix.coverage} · synthetic only, filing unconfirmed</caption><thead><tr><th>Metric</th><th>tCO₂e</th></tr></thead><tbody><tr><td>Scope 1 recorded</td><td>{d.appendix.scope1.toFixed(2)}</td></tr><tr><td>Scope 2 location</td><td>{d.appendix.location.toFixed(2)}</td></tr><tr><td>Scope 2 market</td><td>{d.appendix.market?.toFixed(2)??'Unavailable'}</td></tr></tbody></table></div><p>Limitations above apply to all rows. No evidence identifiers or links included.</p></details>
 {manager&&d.stage==='Draft'&&<><label className="check"><input type="checkbox" checked={ack} disabled={access!=='Assigned'} onChange={e=>setAck(e.target.checked)}/>Acknowledge partial coverage and sample-only limitations</label><div className="actions"><button disabled={!ack||access!=='Assigned'||d.privateLink||d.narrative!=='Recorded limitations only'} onClick={()=>act(()=>decideDraft(state,approval,role,d.revision,access,true,ack))}>Approve appendix for sample release</button><button className="secondary" disabled={access!=='Assigned'} onClick={()=>act(()=>decideDraft(state,approval,role,d.revision,access,false,false))}>Request disclosure changes</button></div></>}
 {publisher&&<><label className="check"><input type="checkbox" checked={confirm} disabled={d.stage!=='Approved for sample release'||access!=='Assigned'} onChange={e=>setConfirm(e.target.checked)}/>Confirm redacted sample release; no external filing</label><button disabled={!confirm||access!=='Assigned'||d.stage!=='Approved for sample release'} onClick={()=>publishAttempt(d.revision,access,confirm)}>Publish sample appendix</button><button className="secondary" onClick={()=>publishAttempt(d.revision,'Revoked',true)}>Test denied publication</button></>}
 </>}
 {access==='Own submission'&&!coordinator&&<p><Status tone="danger">Self-approval / publication denied</Status></p>}
 <p role={feedback.error?'alert':'status'}>{feedback.text}</p></section><History state={state}/>
 {coordinator&&last&&<section className="panel"><h2>Next cycle and improvement</h2><p>FY2027 proposal uses release {last.version} as historical reference only. No prior-year comparison until boundary compatibility is verified.</p><button disabled={!!state.nextCycle} onClick={()=>act(()=>nextCycle(state,role))}>Create FY2027 proposal</button>{state.nextCycle&&<p>FY2027 proposal recorded · reference release {state.nextCycle.referenceVersion} · no approved actuals or generated requests.</p>}
 <h3>Improvement action</h3><p>Owner: Coordinator · document missing period and boundary evidence.</p><label className="check"><input type="checkbox" disabled={state.improvement.status==='Closed sample'} checked={state.improvement.evidence} onChange={e=>act(()=>improvement(state,role,e.target.checked,false))}/>Attach synthetic improvement evidence</label><button disabled={!state.improvement.evidence||state.improvement.status==='Closed sample'} onClick={()=>act(()=>improvement(state,role,true,true))}>Close improvement action</button><p>{state.improvement.status}</p></section>}</>}
 </>;
}
export function ReleasedReports({state,role,access,onAccess}:{state:ReportState;role:Role;access:Access;onAccess:(a:Access)=>void}){
 const [version,setVersion]=useState<number|null>(null);let releases:ReturnType<typeof readReleased>=[];
 try{releases=readReleased(state,role,access)}catch{/* deny */}
 const r=releases.find(x=>x.version===version)??releases.at(-1);
 return <><AccessSelector id="viewer-access" value={access} onChange={onAccess}/><section className="panel"><h2>Released appendices</h2><p>Fixed FY2026 sample inventory releases only; not reports from generated collection requests.</p>{access!=='Assigned'?<EmptyState title="Released reports unavailable">No permitted release in this scenario.</EmptyState>:!r?<EmptyState title="No published appendix">Drafts and approval history are not available to viewers.</EmptyState>:<>
 <label htmlFor="release-version">Release version</label><select id="release-version" value={r.version} onChange={e=>setVersion(Number(e.target.value))}>{[...releases].reverse().map(x=><option key={x.version} value={x.version}>Release {x.version}{x.corrects?' · correction of '+x.corrects:''}</option>)}</select>
 <p><Status tone="success">Sample released</Status> · external filing {r.filing.toLowerCase()}</p>{r.corrects&&<p>Corrects release {r.corrects}: {r.reason}. Original remains available.</p>}<Appendix title={'Release '+r.version+' — read-only sample'} data={r.appendix}/></>}</section></>;
}
export function ReleaseAudit({state,role,access}:{state:ReportState;role:Role;access:Access}){
 let releases:readonly ReturnType<typeof auditReleases>[number][]=[];try{releases=auditReleases(state,role,access)}catch{return null}
 return <section className="panel"><h2>Release lineage</h2>{releases.length===0?<p>No sample release.</p>:<ul>{releases.map(r=><li key={r.version}>Release {r.version} · draft {r.draft} · packet {r.packet} · fixed sample run {r.run}{r.corrects?' · corrects release '+r.corrects:''} · external filing unconfirmed.</li>)}</ul>}<h3>Release decisions</h3><ol>{state.events.map(e=><li key={e.sequence}>{e.actor} · {e.action} · {e.detail}</li>)}</ol></section>;
}
