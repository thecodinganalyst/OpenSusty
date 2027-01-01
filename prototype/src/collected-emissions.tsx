import {useState} from 'react';
import {Status,Metric} from './components';
import {collectedPreview,collectedInputKey,collectedFactorOptions,selectCollectedFactor,runCollectedCalculation,type CollectedEmissionsState,type CollectedLine} from './collected-emissions-model';
import type {CollectionPlan} from './collection-plan-model';
import type {Plan} from './plan-model';
import type {Setup} from './onboarding-model';
import type {Role} from './model';

export type CollectedProps={state:CollectedEmissionsState;collection:CollectionPlan;plan:Plan;setup:Setup;role:Role;onChange:(state:CollectedEmissionsState)=>void;onTasks:()=>void};
const value=(n:number|null)=>n===null?'Unavailable':n.toFixed(3);
function LineDetails({line}:{line:CollectedLine}){
 const a=line.activity;
 return <article className="setup-option"><div className="setup-heading"><h3>{line.facility} — {line.label}</h3><Status tone={line.result!==undefined?'success':'warning'}>{line.result!==undefined?'Illustrated':'Not calculated'}</Status></div><p>{line.entity} · {line.period} · {line.status}</p>
 {a&&<p>{a.basis}{a.quantity!==undefined?' · '+a.quantity.toLocaleString('en-SG')+' '+a.unit:''}{a.fuel?' · '+a.fuel:''}{a.refrigerant?' · '+a.refrigerant:''}{a.quantity===undefined?' · Quantity unresolved':''}</p>}
 {line.finding&&<p>{line.finding}</p>}
 {line.factor&&line.result!==undefined&&a&&<><p>{line.method}</p><p>{a.quantity?.toLocaleString('en-SG')} × {line.factor.value} {line.factor.unit} ÷ 1,000 = <strong>{value(line.result)} tCO₂e</strong></p><p>Factor: {line.factor.id} · version {line.factor.version} · Synthetic only</p></>}
 <details><summary>Request and review traceability</summary><dl className="setup-facts"><div><dt>Request ID</dt><dd>{line.requestId}</dd></div><div><dt>Source ID</dt><dd>{line.sourceId}</dd></div><div><dt>Submission event</dt><dd>{line.submissionRevision??'Unavailable'}</dd></div><div><dt>Review event</dt><dd>{line.reviewRevision??'Unavailable'}</dd></div></dl>{line.evidence&&<p>Submitted evidence: {line.evidence}</p>}{a?.method&&<p>Estimation method: {a.method}</p>}{line.reviewNote&&<p>Reviewer rationale: {line.reviewNote}</p>}</details>
 </article>;
}
export function CollectedEmissions({state,collection,plan,setup,role,onChange,onTasks}:CollectedProps){
 const [selected,setSelected]=useState<number|null>(null);
 const [error,setError]=useState('');
 const edit=role==='Coordinator';
 const preview=collectedPreview(state,collection,plan,setup);
 const latest=state.runs.at(-1);
 const run=state.runs.find(r=>r.id===selected)??latest;
 const currentKey=collectedInputKey(collection,plan,setup);
 const stale=!!run&&run.inputKey!==currentKey;
 const factorChanged=!!run&&run.locationFactorId!==state.locationFactorId;
 return <div className="boundary-register">
 <section className="panel"><h2>Collected activity calculations</h2><p>Calculate from current generated requests only after sample evidence review. Collected-data runs cannot be submitted for calculation approval or used in disclosures yet. To try approval and reporting, choose the separate Fixed sample calculation tab. Both workflows use fictional data.</p>
 {!preview?<div className="notice"><div><strong>No current generated collection batch.</strong><p>Record a boundary proposal, configure collection and generate requests. Historical batches are not eligible.</p></div>{edit&&<button onClick={onTasks}>Open data collection</button>}</div>:<>
 <p>FY{preview.year} · collection revision {preview.batchKey} · {preview.control}</p>
 <dl className="setup-facts"><div><dt>Scheduled requests</dt><dd>{preview.scheduled}</dd></div><div><dt>Sample reviewed</dt><dd>{preview.reviewed}</dd></div><div><dt>Eligible for illustration</dt><dd>{preview.calculated}</dd></div><div><dt>Not calculated</dt><dd>{preview.scheduled-preview.calculated}</dd></div></dl>
 <label htmlFor="collected-factor">Collected electricity factor version</label><select id="collected-factor" value={state.locationFactorId} disabled={!edit} onChange={e=>onChange(selectCollectedFactor(state,role,e.target.value))}><option value="">Missing factor</option>{collectedFactorOptions().map(f=><option key={f.id} value={f.id}>{f.label} · v{f.version}</option>)}</select>
 <p>Stationary diesel uses the existing fictional diesel v1 factor. No petrol, gas, mobile fuel, refrigerant leakage, market-based or Scope 3 calculation is available here. Sample operational-control proposal and FY2026 only.</p>
 {edit&&<div className="actions"><button onClick={()=>{try{onChange(runCollectedCalculation(state,role,collection,plan,setup));setSelected(null);setError('');}catch(e){setError((e as Error).message);}}}>Run collected-data illustration</button><button className="secondary" onClick={onTasks}>Open data collection</button></div>}
 <details><summary>Current request eligibility ({preview.scheduled})</summary>{preview.lines.map((line,i)=><div key={line.requestId+':'+i} className="setup-option"><strong>{line.facility} — {line.label} · {line.period}</strong><p>{line.finding??'Eligible for sample calculation'}</p></div>)}</details>
 </>}
 {error&&<p role="alert">{error}</p>}</section>
 {run&&<><section className="panel"><h2>Collected-data run history</h2><label htmlFor="collected-run">Collected-data calculation run</label><select id="collected-run" value={run.id} onChange={e=>setSelected(Number(e.target.value))}>{[...state.runs].reverse().map(r=><option value={r.id} key={r.id}>Collected run {r.id} · FY{r.year}</option>)}</select><p role="status">{stale?'Historical inputs — current collection changed or unavailable.':factorChanged?'Factor selection changed — new run required.':run.id!==latest?.id?'Historical snapshot — unchanged.':'Latest collected-data snapshot.'}</p><p>FY{run.year} · collection revision {run.batchKey} · {run.control} · {run.calculated}/{run.scheduled} scheduled requests illustrated; not inventory completeness.</p></section>
 <div className="metrics"><Metric label="Collected Scope 1 stationary diesel" value={value(run.scope1)} unit={run.scope1===null?undefined:'tCO₂e'} detail="Illustrated records only"/><Metric label="Collected Scope 2 location-based" value={value(run.location)} unit={run.location===null?undefined:'tCO₂e'} detail="Illustrated records only"/><Metric label="Uncalculated requests" value={String(run.scheduled-run.calculated)} detail="Missing or unsupported — not zero"/></div>
 <section className="panel"><h2>Collected-data manifest · Run {run.id}</h2><p>Each record is pinned to the original activity, evidence, review event and synthetic factor version. No combined total or market-based estimate.</p>{run.lines.map((line,i)=><LineDetails key={line.requestId+':'+i} line={line}/>)}</section></>}
 {!run&&<section className="panel"><h2>No collected-data calculation yet</h2><p>Run the illustration after reviewing activity records. Missing, unreviewed and unsupported requests remain visible as findings.</p></section>}
 </div>;
}
