import {useState} from 'react';
import {Status,EmptyState} from './components';
import {accessChoices,mayRead,mayAct,findingReasons,submitPacket,decidePacket,auditPackets,type Access,type Finding,type Context,type ApprovalState,type Packet} from './approval-model';
import type {Role} from './model';

export function AccessSelector({value,onChange,id='review-access'}:{value:Access;onChange:(a:Access)=>void;id?:string}){
 return <div className="setup-option"><label htmlFor={id}>Simulated assignment</label><select id={id} value={value} onChange={e=>onChange(e.target.value as Access)}>{accessChoices.map(a=><option key={a}>{a}</option>)}</select><p>Demo scenario only. Does not grant actual access.</p></div>;
}
export function FindingSelector({value,onChange,id='finding'}:{value:Finding;onChange:(f:Finding)=>void;id?:string}){
 return <><label htmlFor={id}>Finding / reason</label><select id={id} value={value} onChange={e=>onChange(e.target.value as Finding)}>{findingReasons.map(f=><option key={f}>{f}</option>)}</select></>;
}
function Manifest({packet:p}:{packet:Packet}){
 return <><p>Packet {p.revision} · Fixed sample Run {p.run.id} · {p.run.boundary} · plan context r{p.planRevision} · profile context r{p.profileRevision}</p>
 <p>Scope 1: {p.run.scope1.toFixed(2)} tCO₂e · Scope 2 location: {p.run.location?.toFixed(2)??'Unavailable'} tCO₂e · Scope 2 market: {p.run.market===null?'Unavailable':p.run.market.toFixed(2)+' tCO₂e'} (alternative, not additive).</p>
 <p>{p.run.months}/12 approved electricity months. Scope 3 is screening only; {p.screening.filter(s=>s!=='Not assessed').length}/15 preliminarily assessed.</p>
 <ul>{p.run.issues.map(i=><li key={i}>{i}</li>)}</ul>
 <p>Fictional boundary and factors; unresolved methodology, applicability and other sources. Not a complete inventory, report or release.</p>
 {p.run.lines.map(l=><div className="setup-option" key={l.method}><h3>{l.method}</h3><p>{l.quantity.toLocaleString()} × {l.factor.value} {l.factor.unit} ÷ 1,000 = {l.result.toFixed(2)} tCO₂e</p><p>Factor {l.factor.id} · revision {l.factor.version} · synthetic method v1</p><details><summary>Trace input and evidence revisions</summary><div className="table-wrap" role="region" aria-label={l.method+' lineage'} tabIndex={0}><table><thead><tr><th>Input / period</th><th>Revision</th><th>Quantity / basis</th><th>Evidence metadata</th></tr></thead><tbody>{l.inputs.map(i=><tr key={i.id}><td>{i.id} / {i.period}</td><td>{i.revision}</td><td>{i.quantity} {i.unit} / {i.basis}</td><td>{i.evidence}</td></tr>)}</tbody></table></div></details></div>)}
 </>;
}
function Events({state}:{state:ApprovalState}){
 return <section className="panel"><h2>Audit history</h2>{state.events.length===0?<EmptyState title="No recorded actions">Submit a sample calculation or data revision to start the demo history.</EmptyState>:<ol className="plan-list">{state.events.map(e=><li key={e.sequence}><strong>{e.action}</strong> · {e.object}<p>{e.actor} · event {e.sequence}</p><p>{e.detail}</p></li>)}</ol>}</section>;
}
export function Approval({state,context,role,onChange,access,onAccess,onFixedEmissions}:{state:ApprovalState;context:Context;role:Role;onChange:(s:ApprovalState)=>void;access:Access;onAccess:(a:Access)=>void;onFixedEmissions:()=>void}){
 const [feedback,setFeedback]=useState({text:'',error:false});
 const [ack,setAck]=useState(false);
 const [finding,setFinding]=useState<Finding>(findingReasons[0]);
 const [selected,setSelected]=useState<number|null>(null);
 const latest=state.packets.at(-1);
 const p=state.packets.find(x=>x.revision===selected)??latest;
 const edit=role==='Coordinator';
 const run=context.emissions.runs.at(-1)!;
 const act=(fn:()=>ApprovalState)=>{try{onChange(fn());setFeedback({text:'Demo action recorded.',error:false});setAck(false);setSelected(null);}catch(e){setFeedback({text:(e as Error).message,error:true})}};
 const current=p&&p.revision===latest?.revision;
 const decision=current&&((role==='Reviewer'&&p.stage==='Awaiting review')||(role==='Management approver'&&p.stage==='Awaiting management'));
 return <><p className="sub">Fixed FY2026 sample inventory only. Collected-data runs cannot be submitted here or used in disclosures yet.</p>
 {!edit&&<AccessSelector value={access} onChange={a=>{onAccess(a);setAck(false);setFeedback({text:'',error:false})}}/>}
 {!edit&&!mayRead(access)?<section className="panel"><EmptyState title="Assignment unavailable">No packet or tenant evidence is exposed in this scenario.</EmptyState></section>:<>
 <section className="panel"><h2>Fixed sample calculation review queue</h2><p>Approval of a sample is not regulatory validation or publication. Separate contributor, reviewer and management personas.</p>
 {edit&&<><p>Latest fixed sample calculation: Run {run.id}.</p><div className="actions"><button onClick={()=>act(()=>submitPacket(state,context,role,run.id))}>Submit fixed sample for review</button><button className="secondary" onClick={onFixedEmissions}>Open fixed sample calculation</button></div></>}
 {!p?<EmptyState title="No packet awaiting review">The coordinator must submit a current fixed sample calculation run.</EmptyState>:<>
 <label htmlFor="packet">Packet revision</label><select id="packet" value={p.revision} onChange={e=>{setSelected(Number(e.target.value));setAck(false)}}>{[...state.packets].reverse().map(x=><option key={x.revision} value={x.revision}>Packet {x.revision} · {x.stage}</option>)}</select>
 <p><Status tone={p.stage==='Approved sample'?'success':p.stage==='Awaiting review'||p.stage==='Awaiting management'?'info':'warning'}>{p.stage}</Status></p>
 {p.finding&&<p>Finding: {p.finding}</p>}<Manifest packet={p}/>
 {decision&&<><label className="check"><input type="checkbox" disabled={!mayAct(access)} checked={ack} onChange={e=>setAck(e.target.checked)}/>I acknowledge the recorded gaps and sample-only limitations.</label><FindingSelector value={finding} onChange={setFinding}/><div className="actions"><button disabled={!mayAct(access)||!ack} onClick={()=>act(()=>decidePacket(state,context,role,p.revision,'approve',access,ack))}>{role==='Reviewer'?'Accept review':'Approve sample packet'}</button><button className="secondary" disabled={!mayAct(access)} onClick={()=>act(()=>decidePacket(state,context,role,p.revision,'return',access,false,finding))}>Return packet with finding</button></div></>}
 {current&&role==='Management approver'&&p.stage==='Approved sample'&&<><FindingSelector value={finding} onChange={setFinding}/><button className="secondary" disabled={!mayAct(access)} onClick={()=>act(()=>decidePacket(state,context,role,p.revision,'revoke',access,false,finding))}>Revoke sample approval</button></>}
 {access==='Own submission'&&!edit&&<p><Status tone="danger">Self-approval denied</Status></p>}
 </>}
 <p role={feedback.error?'alert':'status'}>{feedback.text}</p></section><Events state={state}/></>}
 </>;
}
export function Audit({state,role,access,onAccess}:{state:ApprovalState;role:Role;access:Access;onAccess:(a:Access)=>void}){
 const [selected,setSelected]=useState<number|null>(null);
 let packets:readonly Packet[]=[];
 try{packets=auditPackets(state,role,access)}catch{/* deny output */}
 const p=packets.find(x=>x.revision===selected)??packets.at(-1);
 return <><p className="sub">Read-only evidence index · synthetic metadata, no downloads.</p><AccessSelector id="audit-access" value={access} onChange={onAccess}/>
 {access!=='Assigned'?<section className="panel"><EmptyState title="Evidence unavailable">Assignment expired, revoked or outside the permitted scope. No records exposed.</EmptyState></section>:<>
 <section className="panel"><h2>Evidence lineage</h2>{!p?<EmptyState title="No calculation packets">A sample packet must be submitted before lineage is available.</EmptyState>:<><label htmlFor="audit-packet">Historical packet</label><select id="audit-packet" value={p.revision} onChange={e=>setSelected(Number(e.target.value))}>{[...packets].reverse().map(x=><option key={x.revision} value={x.revision}>Packet {x.revision} · {x.stage}</option>)}</select><p><Status>{p.stage}</Status></p><Manifest packet={p}/></>}</section><Events state={state}/></>}
 </>;
}
