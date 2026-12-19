import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {roles,screens,canOpen,landing,initialRecord,summary,company,type Role} from './model';
import {Status,Metric} from './components';
import {Onboarding} from './onboarding';
import {initialSetup,currentRequest,staleRequest} from './onboarding-model';
import {PlanningOverview,ReportingPlan} from './plan';
import {initialPlan} from './plan-model';
import {Tasks,Submission,ReviewCollection} from './collection';
import './style.css';

function App(){
 const [role,setRole]=useState<Role>('Coordinator');
 const [page,setPage]=useState<string>(location.hash.slice(1)||'overview');
 const [record,setRecord]=useState(initialRecord);
 const [setup,setSetup]=useState(initialSetup);
 const [plan,setPlan]=useState(initialPlan);
 const stats=summary(record);
 const navigate=(id:string,focus=true)=>{
  location.hash=id;
  setPage(id);
  if(focus) document.getElementById('content')?.focus();
 };
 useEffect(()=>{
  const handle=()=>setPage(location.hash.slice(1)||'overview');
  window.addEventListener('hashchange',handle);
  return()=>window.removeEventListener('hashchange',handle);
 },[]);
 const changeRole=(next:Role)=>{
  setRole(next);navigate(landing(next),false);
 };
 const reset=()=>{setSetup(initialSetup());setPlan(initialPlan());setRecord(initialRecord());setRole('Coordinator');navigate('overview');};
 const screen=screens.find(s=>s.id===page);
 const label=stats.partial?'Partial period':'12 months approved • illustrative';

 return <div className="layout">
  <a className="skip" href="#content" onClick={e=>{e.preventDefault();document.getElementById('content')?.focus();}}>Skip to content</a>
  <aside>
   <div className="brand"><span className="logo" aria-hidden="true">S</span>OpenSusty</div>
   <p className="caption">UX prototype · v0.5</p>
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
      {record.status==='APPROVED'&&record.history.at(-1)?.basis==='estimated'&&<p><Status tone="warning">Includes estimated December data</Status></p>}
      <section className="panel"><h2>Reporting obligations</h2><Status tone="warning">Unresolved</Status><p>{staleRequest(setup)?'Profile facts changed; review reopened.':currentRequest(setup)?'Sample review request recorded.':setup.facts.revenue==='unknown'&&setup.facts.assets==='unknown'?'Revenue and asset evidence is missing.':'Sample profile facts recorded; review required.'} No exemption or compliance conclusion.</p><div className="actions"><button onClick={()=>navigate('onboarding')}>{setup.step==='sign-in'?'Start organisation setup':'Resume organisation setup'}</button><button className="secondary" onClick={()=>navigate('plan')}>Review reporting plan</button></div></section>
     </>}
     {page==='overview'&&<PlanningOverview plan={plan} setup={setup} record={record} navigate={navigate}/>}
     {page==='plan'&&<ReportingPlan plan={plan} setup={setup} record={record} role={role} onChange={setPlan} navigate={navigate}/>}
     {page==='onboarding'&&<Onboarding state={setup} role={role} onChange={setSetup} onExit={()=>navigate('overview')}/>}
     {page==='tasks'&&<Tasks record={record} role={role} onChange={setRecord} navigate={navigate}/>}
     {page==='submit'&&<Submission record={record} role={role} onChange={setRecord} navigate={navigate}/>}
     {page==='review'&&<ReviewCollection record={record} role={role} onChange={setRecord} navigate={navigate}/>}
     {page==='emissions'&&<>
      <div className="metrics"><Metric label="Scope 1 recorded" value={stats.scope1.toFixed(2)} unit="tCO₂e" detail="1,000 L × 2.7 kgCO₂e/L"/><Metric label="Scope 2 location-based" value={stats.scope2.toFixed(2)} unit="tCO₂e" detail={label}/></div>
      <section className="panel"><h2>Calculation limitations</h2><Status tone="warning">Illustrative only</Status><p>Mock electricity factor: 0.4 kgCO₂e/kWh. Scope 3 screening pending, market-based methodology unresolved. Recorded figures use the seeded illustrative boundary v1, not the draft reporting plan. No annual inventory or compliance claim.</p>{record.status==='APPROVED'&&record.history.at(-1)?.basis==='estimated'&&<p><Status tone="warning">Includes estimated December data</Status></p>}</section>
     </>}
     {page==='catalogue'&&<section className="panel"><h2>Prototype screens</h2><p>Choose a permitted screen or switch the demo persona. Preview entries are not implemented workflows.</p><div className="catalogue">{screens.filter(s=>s.id!=='catalogue').map(s=><button className="catalogue-item" disabled={!canOpen(role,s.id)} key={s.id} onClick={()=>navigate(s.id)}><strong>{s.title}</strong><span>{!canOpen(role,s.id)?'Unavailable for persona':s.live?'Interactive demo':'Design preview'}</span></button>)}</div></section>}
     {!screen.live&&<section className="panel"><Status tone="warning">Design preview</Status><p>This screen is reserved for the next UX design iterations. No workflow or records are exposed here.</p><button onClick={()=>navigate('catalogue')}>Screen catalogue</button></section>}
    </>}
   <footer>OpenSusty prototype · no backend, production access or verified ESG calculations</footer>
  </main>
 </div>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
