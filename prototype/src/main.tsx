import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {roles,screens,canOpen,landing,initialRecord,submit,review,summary,company,type Role} from './model';
import {Status,Metric,EmptyState,type Tone} from './components';
import {Onboarding} from './onboarding';
import {initialSetup,currentRequest,staleRequest} from './onboarding-model';
import {PlanningOverview,ReportingPlan} from './plan';
import {initialPlan} from './plan-model';
import './style.css';

function App(){
 const [role,setRole]=useState<Role>('Coordinator');
 const [page,setPage]=useState<string>(location.hash.slice(1)||'overview');
 const [record,setRecord]=useState(initialRecord);
 const [setup,setSetup]=useState(initialSetup);
 const [plan,setPlan]=useState(initialPlan);
 const [quantity,setQuantity]=useState('');
 const [evidence,setEvidence]=useState(false);
 const [feedback,setFeedback]=useState<{text:string;error:boolean}|null>(null);
 const [errors,setErrors]=useState<{quantity?:string;evidence?:string}>({});
 const stats=summary(record);
 const navigate=(id:string,focus=true)=>{
  location.hash=id;
  setPage(id);
  setFeedback(null);
  setErrors({});
  if(focus) document.getElementById('content')?.focus();
 };
 useEffect(()=>{
  const handle=()=>setPage(location.hash.slice(1)||'overview');
  window.addEventListener('hashchange',handle);
  return()=>window.removeEventListener('hashchange',handle);
 },[]);
 const changeRole=(next:Role)=>{
  setRole(next);navigate(landing(next),false);setQuantity('');setEvidence(false);
 };
 const reset=()=>{setSetup(initialSetup());setPlan(initialPlan());setRecord(initialRecord());setRole('Coordinator');setQuantity('');setEvidence(false);navigate('overview');};
 const screen=screens.find(s=>s.id===page);
 const perform=(fn:()=>void)=>{
  try{fn();setFeedback({text:'Demo updated.',error:false});}
  catch(e){setFeedback({text:(e as Error).message,error:true});}
 };
 const submitForm=(e:React.FormEvent)=>{
  e.preventDefault();
  const next:typeof errors={};
  if(quantity.trim()==='') next.quantity='Enter the electricity quantity. Zero is valid; missing is not.';
  else if(!Number.isFinite(Number(quantity))||Number(quantity)<0) next.quantity='Enter a finite quantity of zero or more.';
  if(!evidence) next.evidence='Attach sample bill metadata before submitting.';
  setErrors(next);setFeedback(null);
  if(next.quantity||next.evidence){
   setFeedback({text:'Review the highlighted fields and try again.',error:true});
   document.getElementById(next.quantity?'quantity':'evidence')?.focus();
   return;
  }
  perform(()=>setRecord(submit(record,role,Number(quantity),evidence)));
 };
 const status=record.status.replaceAll('_',' ').toLowerCase();
 const tone:Tone=record.status==='APPROVED'?'success':record.status==='SUBMITTED'?'info':'warning';
 const label=stats.partial?'Partial period':'12 months approved • illustrative';

 return <div className="layout">
  <a className="skip" href="#content" onClick={e=>{e.preventDefault();document.getElementById('content')?.focus();}}>Skip to content</a>
  <aside>
   <div className="brand"><span className="logo" aria-hidden="true">S</span>OpenSusty</div>
   <p className="caption">UX prototype · v0.4</p>
   <label htmlFor="role">Preview as</label>
   <select id="role" value={role} onChange={e=>changeRole(e.target.value as Role)}>{roles.map(r=><option key={r}>{r}</option>)}</select>
   <nav aria-label="Workspace navigation">
    {screens.filter(s=>canOpen(role,s.id)).map(s=><button key={s.id} aria-current={page===s.id?'page':undefined} onClick={()=>navigate(s.id)}>{s.title}{!s.live&&<span className="planned">Preview</span>}</button>)}
   </nav>
   <button className="reset" onClick={reset}>Reset demo</button>
  </aside>
  <main id="content" tabIndex={-1}>
   <div className="top"><span>{role==='Platform admin'?'Platform workspace':role==='Tenant admin'?'Tenant administration':role==='Coordinator'&&page==='onboarding'&&['sign-in','invitation','workspace'].includes(setup.step)?'Organisation setup demo':company+' / FY2026'}</span><Status>Synthetic data only</Status></div>
   {!screen||!canOpen(role,page)?
    <section className="panel"><h1>Screen unavailable</h1><p>This persona does not have access to this screen.</p><button onClick={()=>navigate(landing(role))}>Return to workspace</button></section>:
    <>
     <h1>{screen.title}</h1>
     {page==='overview'&&<>
      <p className="sub">Your sustainability reporting workspace</p>
      <section className="notice"><div><strong>{record.status==='SUBMITTED'?'December electricity awaiting review':record.status==='CHANGES_REQUESTED'?'December electricity needs correction':stats.partial?'Complete December electricity collection':'December electricity approved'}</strong><p>{stats.partial?'Annual electricity coverage is incomplete. Missing data is not zero.':'All sample electricity periods have approved records; regulatory and boundary questions remain.'}</p></div><button onClick={()=>navigate('tasks')}>View data requests</button></section>
      <div className="metrics">
       <Metric label="Electricity coverage" value={`${stats.months}/12`} detail={label} progress={stats.months/12*100}/>
       <Metric label="Scope 1 recorded" value={stats.scope1.toFixed(2)} unit="tCO₂e" detail="Synthetic factor"/>
       <Metric label="Scope 2 recorded" value={stats.scope2.toFixed(2)} unit="tCO₂e" detail={label}/>
      </div>
      <section className="panel"><h2>Reporting obligations</h2><Status tone="warning">Unresolved</Status><p>{staleRequest(setup)?'Profile facts changed; review reopened.':currentRequest(setup)?'Sample review request recorded.':setup.facts.revenue==='unknown'&&setup.facts.assets==='unknown'?'Revenue and asset evidence is missing.':'Sample profile facts recorded; review required.'} No exemption or compliance conclusion.</p><div className="actions"><button onClick={()=>navigate('onboarding')}>{setup.step==='sign-in'?'Start organisation setup':'Resume organisation setup'}</button><button className="secondary" onClick={()=>navigate('plan')}>Review reporting plan</button></div></section>
     </>}
     {page==='overview'&&<PlanningOverview plan={plan} setup={setup} record={record} navigate={navigate}/>}
     {page==='plan'&&<ReportingPlan plan={plan} setup={setup} record={record} role={role} onChange={setPlan} navigate={navigate}/>}
     {page==='onboarding'&&<Onboarding state={setup} role={role} onChange={setSetup} onExit={()=>navigate('overview')}/>}
     {page==='tasks'&&<section className="panel">
      <h2>Electricity requests</h2><p>{stats.months} of 12 monthly requests approved</p>
      <div className="months">{['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m,i)=><div key={m} className={i===11&&stats.partial?'missing':'done'}>{m}<small>{i===11?status:'approved'}</small></div>)}</div>
      <div className="table-wrap" role="region" aria-label="December request details" tabIndex={0}>
       <table><caption>December request</caption><thead><tr><th scope="col">Request</th><th scope="col">Status</th><th scope="col">Revision</th>{role==='Contributor'&&<th scope="col">Action</th>}</tr></thead>
       <tbody><tr><td><strong>Electricity</strong><br/>Singapore office</td><td><Status tone={tone}>{status}</Status></td><td>{record.revision}</td>{role==='Contributor'&&<td><button onClick={()=>navigate('submit')}>Open task</button></td>}</tr></tbody></table>
      </div>
     </section>}
     {page==='submit'&&<section className="panel">
      <h2>December electricity</h2><p>Singapore office · Dec 2026</p><Status tone={tone}>{status}</Status>
      {['ASSIGNED','CHANGES_REQUESTED'].includes(record.status)?
      <form noValidate onSubmit={submitForm}>
       <label htmlFor="quantity" style={{marginTop:'var(--s5)'}}>Actual electricity consumption (kWh)</label>
       <input id="quantity" type="number" value={quantity} min="0" step="any" required aria-invalid={!!errors.quantity} aria-describedby={errors.quantity?'quantity-hint quantity-error':'quantity-hint'} onChange={e=>{setQuantity(e.target.value);setErrors(v=>({...v,quantity:undefined}));}}/>
       <p id="quantity-hint" className="field-hint">Use the total on the sample bill. Enter 0 only if the actual consumption was zero.</p>
       {errors.quantity&&<p id="quantity-error" className="field-error">{errors.quantity}</p>}
       <label className="check"><input id="evidence" type="checkbox" checked={evidence} required aria-invalid={!!errors.evidence} aria-describedby={errors.evidence?'evidence-error':undefined} onChange={e=>{setEvidence(e.target.checked);setErrors(v=>({...v,evidence:undefined}));}}/>Attach sample bill metadata (no upload)</label>
       {errors.evidence&&<p id="evidence-error" className="field-error">{errors.evidence}</p>}
       <button type="submit">Submit for review</button>
      </form>:<p>Recorded quantity: {record.quantity} kWh. {record.status==='SUBMITTED'?'Awaiting reviewer.':'Approved.'}</p>}
     </section>}
     {page==='review'&&<section className="panel">
      <h2>Assigned review</h2>{record.status==='SUBMITTED'?<><Status tone="info">Submitted</Status><p>December electricity · {record.quantity} kWh · revision {record.revision}</p><p>Sample evidence metadata only. Separate reviewer persona.</p><div className="actions"><button onClick={()=>perform(()=>setRecord(review(record,role,record.revision,true)))}>Approve sample</button><button className="secondary" onClick={()=>perform(()=>setRecord(review(record,role,record.revision,false)))}>Request changes</button></div></>:<EmptyState title="Review queue clear">No submitted record awaiting review.</EmptyState>}
     </section>}
     {page==='emissions'&&<>
      <div className="metrics"><Metric label="Scope 1 recorded" value={stats.scope1.toFixed(2)} unit="tCO₂e" detail="1,000 L × 2.7 kgCO₂e/L"/><Metric label="Scope 2 location-based" value={stats.scope2.toFixed(2)} unit="tCO₂e" detail={label}/></div>
      <section className="panel"><h2>Calculation limitations</h2><Status tone="warning">Illustrative only</Status><p>Mock electricity factor: 0.4 kgCO₂e/kWh. Scope 3 screening pending, market-based methodology unresolved. Recorded figures use the seeded illustrative boundary v1, not the draft reporting plan. No annual inventory or compliance claim.</p></section>
     </>}
     {page==='catalogue'&&<section className="panel"><h2>Prototype screens</h2><p>Choose a permitted screen or switch the demo persona. Preview entries are not implemented workflows.</p><div className="catalogue">{screens.filter(s=>s.id!=='catalogue').map(s=><button className="catalogue-item" disabled={!canOpen(role,s.id)} key={s.id} onClick={()=>navigate(s.id)}><strong>{s.title}</strong><span>{!canOpen(role,s.id)?'Unavailable for persona':s.live?'Interactive demo':'Design preview'}</span></button>)}</div></section>}
     {!screen.live&&<section className="panel"><Status tone="warning">Design preview</Status><p>This screen is reserved for the next UX design iterations. No workflow or records are exposed here.</p><button onClick={()=>navigate('catalogue')}>Screen catalogue</button></section>}
    </>}
   <p role="status" className="feedback">{!feedback?.error?feedback?.text:''}</p>
   <p role="alert" className="feedback error">{feedback?.error?feedback.text:''}</p>
   <footer>OpenSusty prototype · no backend, production access or verified ESG calculations</footer>
  </main>
 </div>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
