import {useState} from 'react';
import {CollectedEmissions,type CollectedProps} from './collected-emissions';
import {currentBatch} from './collection-plan-model';
import {Metric,Status} from './components';
import {categories,factors,inputKey,changeSelection,runCalculation,screenCategory,type EmissionsState,type ScreenStatus} from './emissions-model';
import type {RecordState,Role} from './model';

export function Emissions({state,record,role,onChange,collected}:{state:EmissionsState;record:RecordState;role:Role;onChange:(state:EmissionsState)=>void;collected:CollectedProps}){
 const [selected,setSelected]=useState<number|null>(null);
 const [tab,setTab]=useState(()=>collected.plan.facts.boundary.year!==2026||currentBatch(collected.collection,collected.plan,collected.setup)||collected.state.runs.length?'collected':'results');
 const latest=state.runs.at(-1)!;
 const run=state.runs.find(r=>r.id===selected)??latest;
 const edit=role==='Coordinator'&&collected.plan.facts.boundary.year===2026;
 const stale=run.inputKey!==inputKey(record);
 const update=(patch:Partial<EmissionsState['selection']>)=>onChange(changeSelection(state,role,{...state.selection,...patch}));
 const value=(n:number|null)=>n===null?'Unavailable':n.toFixed(2);
 return <div className="planning">
  <p className="sub">Explore recorded emissions, factor versions and calculation evidence.</p>
  <div className="notice"><div><strong>Illustrative calculations only</strong><p>Fictional values; no approved factor dataset or annual inventory. Scope 2 methods are alternative views, never added together. Production methodology and rights remain unresolved.</p></div><Status tone="warning">Not for reporting</Status></div>
  <div className="plan-nav" aria-label="Emissions sections">{[['collected','Collected data calculations'],['results','Results & calculation'],['factors','Factor catalogue'],['screening','Scope 3 screening']].map(([id,label])=><button key={id} className={tab===id?'':'secondary'} aria-pressed={tab===id} onClick={()=>setTab(id)}>{label}</button>)}</div>
  {tab==='collected'&&<CollectedEmissions {...collected}/>}
  {tab==='results'&&<>
   <section className="panel"><h2>Calculation workspace</h2><p>FY2026 seeded illustrative boundary v1, separate from the current reporting plan. {edit?'Select factors, then create a new run.':'Read-only persona: calculation configuration and history are visible.'}</p>
    <label htmlFor="location-factor">Location-based factor version</label><select id="location-factor" value={state.selection.location} disabled={!edit} onChange={e=>update({location:e.target.value})}><option value="">Missing factor</option>{factors.filter(f=>f.method==='location'||f.method==='fuel').map(f=><option key={f.id} value={f.id}>{f.label} · v{f.version}</option>)}</select>
    <label className="check"><input type="checkbox" disabled={!edit} checked={state.selection.market} onChange={e=>update({market:e.target.checked})}/>Use sample market contract and residual evidence (Jan–Nov only)</label>
    <label className="check"><input type="checkbox" disabled={!edit} checked={state.selection.failure} onChange={e=>update({failure:e.target.checked})}/>Simulate calculation failure</label>
    {edit&&<button onClick={()=>{onChange(runCalculation(state,role,record));setSelected(null);}}>Run sample calculation</button>}
    {JSON.stringify(state.selection)!==JSON.stringify(latest.selection)&&<p><Status tone="warning">Selection changed — run required</Status> Existing results remain pinned.</p>}
   </section>
   <section className="panel"><h2>Run history</h2><label htmlFor="manifest-run">Calculation run</label><select id="manifest-run" value={run.id} onChange={e=>setSelected(Number(e.target.value))}>{[...state.runs].reverse().map(r=><option key={r.id} value={r.id}>Run {r.id}{r.failed?' · failed':r.location===null?' · blocked':' · recorded'}</option>)}</select>
    <p role="status">{stale?'Stale inputs — create a new run to use current records.':run.id!==latest.id?'Historical snapshot — unchanged.':'Latest snapshot.'}</p>
    <Status tone={run.failed?'danger':'warning'}>{run.failed?'Calculation failed':'Partial inventory'}</Status>
   </section>
   <div className="metrics"><Metric label="Scope 1 recorded" value={value(run.scope1)} unit="tCO₂e" detail="Fuel example only; other sources unresolved"/><Metric label="Scope 2 location-based" value={value(run.location)} unit={run.location===null?undefined:'tCO₂e'} detail={run.months+'/12 approved electricity months'}/><Metric label="Scope 2 market-based" value={value(run.market)} unit={run.market===null?undefined:'tCO₂e'} detail="Jan–Nov sample only; never additive"/></div>
   <section className="panel"><h2>Limitations and findings</h2><ul>{run.issues.map(i=><li key={i}>{i}</li>)}</ul><p>Scope 1 refrigerant and other source coverage unresolved. Scope 3 not calculated. No complete inventory or compliance claim.</p></section>
   <section className="panel"><h2>Calculation manifest · Run {run.id}</h2><p>Boundary: {run.boundary} · FY2026 · illustrative method v1. Each result retains its original input revisions and factor edition.</p>
   {run.lines.map(l=><div key={l.method} className="setup-option"><h3>{l.method}</h3><p>{l.quantity.toLocaleString()} × {l.factor.value} {l.factor.unit} ÷ 1,000 = <strong>{l.result.toFixed(2)} tCO₂e</strong></p><p>Factor: {l.factor.id} · revision {l.factor.version} · synthetic FY2026 illustration.</p><details><summary>Input revisions and evidence</summary><div className="table-wrap"><table aria-label={l.method+' inputs'}><thead><tr><th>Input / period</th><th>Revision</th><th>Quantity / basis</th><th>Evidence</th></tr></thead><tbody>{l.inputs.map(i=><tr key={i.id}><td>{i.id} / {i.period}</td><td>{i.revision}</td><td>{i.quantity} {i.unit} / {i.basis}</td><td>{i.evidence}</td></tr>)}</tbody></table></div>{l.factor.method==='market'&&<p>These are shared approved inputs; the synthetic contract split allocates 6,000 and 4,000 kWh once across the two tranches.</p>}</details></div>)}
   </section>
  </>}
  {tab==='factors'&&<section className="panel"><h2>Factor provenance</h2><p>All usable records are fictional walkthrough examples, not actual Singapore factors. External candidate is metadata only; no external values were acquired.</p>{factors.map(f=><div className="setup-option" key={f.id}><h3>{f.label}</h3><Status tone={f.value===null?'danger':'info'}>{f.rights}</Status><dl className="setup-facts"><div><dt>Record / version</dt><dd>{f.id} / {f.version}</dd></div><div><dt>Value / unit</dt><dd>{f.value===null?'Unavailable':f.value+' '+f.unit}</dd></div><div><dt>Dataset / year</dt><dd>{f.value===null?'Not verified':'OpenSusty fictional fixture / FY2026'}</dd></div><div><dt>Usage</dt><dd>{f.value===null?'Blocked pending rights review':'Prototype only; not production-approved'}</dd></div></dl></div>)}</section>}
  {tab==='screening'&&<section className="panel"><h2>Scope 3 category screening</h2><p>{state.screening.filter(s=>s!=='Not assessed').length}/15 categories with preliminary notes. No exclusions, materiality decisions or totals are inferred.</p>{categories.map((c,i)=><div className="setup-option" key={c}><label htmlFor={'category-'+i}>{i+1}. {c}</label><select id={'category-'+i} value={state.screening[i]} disabled={!edit} onChange={e=>onChange(screenCategory(state,role,i,e.target.value as ScreenStatus))}>{['Not assessed','Evidence needed','Potentially relevant'].map(s=><option key={s}>{s}</option>)}</select></div>)}</section>}
 </div>;
}
