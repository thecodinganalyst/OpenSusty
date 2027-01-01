import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {roles,screens,canOpen,landing,initialRecord,summary,company,type Role} from './model';
import {Status,Metric} from './components';
import {Onboarding} from './onboarding';
import {initialSetup,currentRequest,staleRequest} from './onboarding-model';
import {PlanningOverview,ReportingPlan,MaterialityReview} from './plan';
import {initialPlan,boundaryContext,planTransition} from './plan-model';
import {OrganisationRegister,ProposedTasks} from './boundary';
import {GeneratedRequests} from './collection-plan';
import {initialCollectionPlan,currentBatch} from './collection-plan-model';
import type {BoundaryAction} from './boundary-model';
import {Tasks,Submission,ReviewCollection} from './collection';
import {Emissions} from './emissions';
import {FactorCatalogue} from './factor-catalogue';
import {initialFactorCatalogue} from './factor-catalogue-model';
import {initialEmissions} from './emissions-model';
import {initialCollectedEmissions} from './collected-emissions-model';
import {startNextReportingYear} from './reporting-cycle-model';
import {Approval,Audit,AccessSelector} from './approval';
import {initialApproval,reconcile,appendEvent,mayRead,type Access,type Finding} from './approval-model';
import {Disclosures,ReleasedReports,ReleaseAudit} from './report';
import {initialReports,reconcileReport} from './report-model';
import {Administration} from './administration';
import {initialAdmin} from './admin-model';
import './style.css';

function App(){
 const [admin,setAdmin]=useState(initialAdmin);
 const [role,setRole]=useState<Role>('Coordinator');
 const [page,setPage]=useState<string>(location.hash.slice(1)||'overview');
 const [emissionsSection,setEmissionsSection]=useState<'results'|undefined>();
 const [record,setRecord]=useState(initialRecord);
 const [setup,setSetup]=useState(initialSetup);
 const [plan,setPlan]=useState(initialPlan);
 const [collectionPlan,setCollectionPlan]=useState(initialCollectionPlan);
 const [boundaryError,setBoundaryError]=useState('');
 const [cycleConfirm,setCycleConfirm]=useState<number|null>(null);
 const [cycleError,setCycleError]=useState('');
 const [factorCatalogue,setFactorCatalogue]=useState(initialFactorCatalogue);
 const [emissions,setEmissions]=useState(()=>initialEmissions(initialRecord()));
 const [collectedEmissions,setCollectedEmissions]=useState(initialCollectedEmissions);
 const [approval,setApproval]=useState(initialApproval);
 const [reviewAccess,setReviewAccess]=useState<Access>('Assigned');
 const [managementAccess,setManagementAccess]=useState<Access>('Assigned');
 const [auditAccess,setAuditAccess]=useState<Access>('Assigned');
 const [reports,setReports]=useState(initialReports);
 const [publisherAccess,setPublisherAccess]=useState<Access>('Assigned');
 const [viewerAccess,setViewerAccess]=useState<Access>('Assigned');
 const year=plan.facts.boundary.year;
 const legacy=year===2026;
 const generatedBatch=currentBatch(collectionPlan,plan,setup);
 const reportState=reconcileReport(reports,approval);
 useEffect(()=>{setReports(prev=>reconcileReport(prev,approval))},[approval]);
 const context={record,emissions,planRevision:plan.revision,profileRevision:setup.revision};
 const changeRecord=(next:typeof record,finding?:Finding)=>{
  if(!legacy)return;
  setRecord(next);setApproval(prev=>{
   const changed=next.status!==record.status||next.revision!==record.revision;
   const state=changed?appendEvent(prev,role,'December electricity r'+next.revision,next.status==='CHANGES_REQUESTED'&&record.status==='APPROVED'?'Approval revoked':next.status.replaceAll('_',' '),finding??'Sample record transition; evidence metadata only.'):prev;
   return reconcile(state,{...context,record:next});
  });
 };
 const changeEmissions=(next:typeof emissions)=>{if(!legacy)return;setEmissions(next);setApproval(prev=>reconcile(prev,{...context,emissions:next}));};
 const changePlan=(next:typeof plan)=>{setPlan(next);setApproval(prev=>reconcile(prev,{...context,planRevision:next.revision}));};
 const changeBoundary=(action:BoundaryAction)=>{try{changePlan(planTransition(plan,setup,role,{type:'boundary',action}));setBoundaryError('');}catch(e){setBoundaryError((e as Error).message);}};
 const changeSetup=(next:typeof setup)=>{setSetup(next);setApproval(prev=>reconcile(prev,{...context,profileRevision:next.revision}));};
 const advanceCycle=()=>{try{if(cycleConfirm===null)return;const next=startNextReportingYear(plan,setup,role,cycleConfirm);setPlan(next.plan);setSetup(next.setup);setApproval(prev=>reconcile(prev,{...context,planRevision:next.plan.revision,profileRevision:next.setup.revision}));setCycleConfirm(null);setCycleError('');}catch(e){setCycleError((e as Error).message);setCycleConfirm(null);}};
 const emissionsDenied=(role==='Assurance practitioner'&&auditAccess!=='Assigned')||(role==='Reviewer'&&!mayRead(reviewAccess))||(role==='Management approver'&&!mayRead(managementAccess));
 const recordFinding=record.status==='CHANGES_REQUESTED'?[...approval.events].reverse().find(e=>e.object==='December electricity r'+record.revision)?.detail:undefined;
 const stats=summary(record);
 const navigate=(id:string,focus=true,section?:'results')=>{
  setEmissionsSection(section);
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
  setCycleConfirm(null);setCycleError('');setRole(next);navigate(landing(next),false);
 };
 const reset=()=>{setAdmin(initialAdmin());setSetup(initialSetup());setPlan(initialPlan());setCycleConfirm(null);setCycleError('');setCollectionPlan(initialCollectionPlan());setBoundaryError('');setRecord(initialRecord());setFactorCatalogue(initialFactorCatalogue());setEmissions(initialEmissions(initialRecord()));setCollectedEmissions(initialCollectedEmissions());setApproval(initialApproval());setReports(initialReports());setPublisherAccess('Assigned');setViewerAccess('Assigned');setReviewAccess('Assigned');setManagementAccess('Assigned');setAuditAccess('Assigned');setRole('Coordinator');navigate('overview');};
 const screen=screens.find(s=>s.id===page);
 const label=stats.partial?'Partial period':'12 months approved • illustrative';

 return <div className="layout">
  <a className="skip" href="#content" onClick={e=>{e.preventDefault();document.getElementById('content')?.focus();}}>Skip to content</a>
  <aside>
   <div className="brand"><span className="logo" aria-hidden="true">S</span>OpenSusty</div>
   <p className="caption">UX prototype · v0.9</p>
   <label htmlFor="role">Preview as</label>
   <select id="role" value={role} onChange={e=>changeRole(e.target.value as Role)}>{roles.map(r=><option key={r}>{r}</option>)}</select>
   <nav aria-label="Workspace navigation">
    {screens.filter(s=>canOpen(role,s.id)).map(s=><button key={s.id} aria-current={page===s.id?'page':undefined} onClick={()=>navigate(s.id)}>{s.title}{!s.live&&<span className="planned">Preview</span>}</button>)}
   </nav>
   <button className="reset" onClick={reset}>Reset demo</button>
  </aside>
  <main id="content" tabIndex={-1}>
   <div className="top"><span>{role==='Platform admin'?'Platform workspace':role==='Tenant admin'?'Tenant administration':role==='Coordinator'&&page==='onboarding'&&['sign-in','invitation','workspace'].includes(setup.step)?'Organisation setup demo':company+' / FY'+year}</span><Status>Synthetic data only</Status></div>
   {!screen||!canOpen(role,page)?
    <section className="panel"><h1>Screen unavailable</h1><p>This persona does not have access to this screen.</p><button onClick={()=>navigate(landing(role))}>Return to workspace</button></section>:
    <>
     <h1>{screen.title}</h1>
     {role==='Coordinator'&&['overview','plan'].includes(page)&&<section className="panel boundary-register"><div className="setup-heading"><div><h2>Reporting cycle · FY{year}</h2><p>1 Jan – 31 Dec {year} · current working year</p></div><Status tone="info">{plan.facts.boundary.history.length} archived years</Status></div><p>One year for profile, materiality, boundary, Scope 3, collection and collected-data calculations. Prior years remain read-only.</p>{cycleConfirm===year?<div className="setup-option"><p>Archive FY{year}, start FY{year+1} with new annual decisions and financial facts. Entities, facilities and source settings stay; earlier requests, evidence and runs remain historical. No completion or approval is implied.</p><div className="actions"><button onClick={advanceCycle}>Confirm start FY{year+1}</button><button className="secondary" onClick={()=>setCycleConfirm(null)}>Cancel</button></div></div>:<button className="secondary" onClick={()=>{setCycleConfirm(year);setCycleError('');}}>Start FY{year+1} reporting cycle</button>}{cycleError&&<p role="alert">{cycleError}</p>}{!legacy&&<p><button className="secondary" onClick={()=>navigate('onboarding')}>Review current-year profile</button></p>}</section>}
     {!legacy&&['tasks','submit','review','emissions','approval','disclosures','audit','report'].includes(page)&&<p className="field-hint">Current reporting year FY{year}. The fixed FY2026 inventory, approval and release examples are historical and cannot be changed in this cycle.</p>}
     {page==='overview'&&<>
      <p className="sub">Your sustainability reporting workspace</p>
      <section className="panel"><h2>Your reporting journey</h2><ol className="plan-list">
      <li><strong>1. Organisation setup</strong><p>{currentRequest(setup)?'Sample applicability review requested':'Complete profile and reporting objectives first.'}</p><button className="secondary" onClick={()=>navigate('onboarding')}>Open setup</button></li>
      <li><strong>2. Reporting plan</strong><p>Follow the six guided planning steps and propose a collection plan.</p><button className="secondary" onClick={()=>navigate('plan')}>Open guided plan</button></li>
      <li><strong>3. Data collection</strong><p>Generated evidence requests are separate from the existing sample electricity workflow.</p><button className="secondary" onClick={()=>navigate('tasks')}>Open collection</button></li>
      <li><strong>4. Emissions, review and disclosure</strong><p>Calculate from generated requests, or try approval and reporting using the separate fixed FY2026 sample. The two workflows are not connected yet.</p><button className="secondary" onClick={()=>navigate('emissions')}>Open emissions</button></li></ol></section>
      {!legacy&&<section className="panel"><h2>Current-year collection · FY{year}</h2><p>{generatedBatch?generatedBatch.requests.filter(r=>r.status==='reviewed').length+' / '+generatedBatch.requests.length+' scheduled requests sample reviewed.':'No current generated requests; review the new boundary and collection plan.'} No annual inventory or approved coverage.</p><button onClick={()=>navigate('plan')}>Continue current reporting plan</button></section>}
      {legacy&&<><section className="notice"><div><strong>{record.status==='SUBMITTED'?'December electricity awaiting review':record.status==='CHANGES_REQUESTED'?'December electricity needs correction':stats.partial?'Complete December electricity collection':'December electricity approved'}</strong><p>{stats.partial?'Annual electricity coverage is incomplete. Missing data is not zero.':'All sample electricity periods have approved records; regulatory and boundary questions remain.'}</p></div><button onClick={()=>navigate('tasks')}>View data requests</button></section>
      <div className="metrics">
       <Metric label="Electricity coverage" value={`${stats.months}/12`} detail={label} progress={stats.months/12*100}/>
       <Metric label="Scope 1 recorded" value={stats.scope1.toFixed(2)} unit="tCO₂e" detail="Seeded example factor"/>
       <Metric label="Scope 2 recorded" value={stats.scope2.toFixed(2)} unit="tCO₂e" detail={label}/>
      </div>
      <p className="caption">Overview uses seeded factors; visit Emissions for versioned calculation runs.</p>
      {record.status==='APPROVED'&&record.history.at(-1)?.basis==='estimated'&&<p><Status tone="warning">Includes estimated December data</Status></p>}</>}
      <section className="panel"><h2>Reporting obligations</h2><Status tone="warning">Unresolved</Status><p>{staleRequest(setup)?'Profile facts changed; review reopened.':currentRequest(setup)?'Sample review request recorded.':setup.facts.revenue===null&&setup.facts.assets===null?'Revenue and asset evidence is missing.':'Sample profile facts recorded; review required.'} No exemption or compliance conclusion.</p><div className="actions"><button onClick={()=>navigate('onboarding')}>{setup.step==='sign-in'?'Start organisation setup':'Resume organisation setup'}</button><button className="secondary" onClick={()=>navigate('plan')}>Review reporting plan</button></div></section>
     </>}
     {page==='overview'&&<PlanningOverview plan={plan} setup={setup} record={record} navigate={navigate}/>}
     {page==='plan'&&<ReportingPlan plan={plan} setup={setup} record={record} role={role} onChange={changePlan} navigate={navigate} collection={collectionPlan} onCollectionChange={setCollectionPlan}/>}
     {page==='onboarding'&&<><Onboarding state={setup} role={role} onChange={changeSetup} onExit={()=>navigate('overview')} onPlan={()=>navigate('plan')}/>{['profile','applicability','summary'].includes(setup.step)&&<><OrganisationRegister state={plan.facts.boundary} change={changeBoundary}/>{boundaryError&&<p role="alert">{boundaryError}</p>}</>}</>}
     {page==='tasks'&&<><GeneratedRequests state={collectionPlan} plan={plan} setup={setup} role={role} onChange={setCollectionPlan} onEmissions={()=>navigate('emissions')}/>{legacy&&<Tasks record={record} role={role} onChange={changeRecord} navigate={navigate}/>}{role==='Coordinator'&&<ProposedTasks state={plan.facts.boundary} context={boundaryContext(plan,setup)}/>}</>}
     {page==='submit'&&legacy&&<Submission record={record} role={role} onChange={changeRecord} navigate={navigate} recordFinding={recordFinding}/>}
     {page==='submit'&&!legacy&&<section className="panel"><h2>Historical electricity request</h2><p>The December FY2026 fixture is read-only. Use generated requests for FY{year}.</p><button onClick={()=>navigate('tasks')}>Open current data collection</button></section>}
     {page==='review'&&<>{!legacy&&<AccessSelector value={reviewAccess} onChange={setReviewAccess}/>}<GeneratedRequests state={collectionPlan} plan={plan} setup={setup} role={role} onChange={setCollectionPlan} access={reviewAccess}/>{legacy&&<ReviewCollection record={record} role={role} onChange={changeRecord} navigate={navigate} access={reviewAccess} onAccess={setReviewAccess}/>}<MaterialityReview plan={plan} setup={setup} role={role} access={reviewAccess} onChange={changePlan}/></>}
     {['emissions','factors'].includes(page)&&emissionsDenied&&<section className="panel"><h2>Evidence unavailable</h2><p>Assignment unavailable.</p><button onClick={()=>navigate(role==='Assurance practitioner'?'audit':'approval')}>Review assignment scenario</button></section>}
     {page==='factors'&&!emissionsDenied&&<FactorCatalogue state={factorCatalogue} role={role} onChange={setFactorCatalogue}/>}
     {page==='emissions'&&!emissionsDenied&&<Emissions state={emissions} record={record} role={role} onChange={changeEmissions} onFactors={()=>navigate('factors')} initialSection={emissionsSection} onApproval={legacy&&canOpen(role,'approval')?()=>navigate('approval'):undefined} collected={{state:collectedEmissions,collection:collectionPlan,plan,setup,role,onChange:setCollectedEmissions,onTasks:()=>navigate('tasks')}}/>}
     {page==='approval'&&legacy&&<Approval state={approval} context={context} role={role} onChange={setApproval} access={role==='Reviewer'?reviewAccess:role==='Management approver'?managementAccess:'Assigned'} onAccess={role==='Reviewer'?setReviewAccess:setManagementAccess} onFixedEmissions={()=>navigate('emissions',true,'results')}/>}
     {!legacy&&['approval','disclosures'].includes(page)&&<section className="panel"><h2>Current-year approval and disclosure unavailable</h2><p>FY{year} generated collection records do not yet feed an approved inventory or disclosure. The FY2026 sample approval and release records remain historical; no new approval or publication is allowed here.</p></section>}
     {page==='audit'&&<><Audit state={approval} role={role} access={auditAccess} onAccess={setAuditAccess}/><ReleaseAudit state={reportState} role={role} access={auditAccess}/></>}
     {page==='disclosures'&&legacy&&<Disclosures state={reportState} approval={approval} role={role} access={role==='Management approver'?managementAccess:role==='Publisher'?publisherAccess:'Assigned'} onAccess={role==='Management approver'?setManagementAccess:setPublisherAccess} onChange={setReports} navigate={navigate}/>}
     {page==='report'&&<ReleasedReports state={reportState} role={role} access={viewerAccess} onAccess={setViewerAccess}/>}
     {(page==='administration'||page==='platform')&&<Administration key={role} state={admin} role={role} change={setAdmin}/>}
     {page==='catalogue'&&<section className="panel"><h2>Prototype screens</h2><p>Choose a permitted screen or switch the demo persona. Preview entries are not implemented workflows.</p><div className="catalogue">{screens.filter(s=>s.id!=='catalogue').map(s=><button className="catalogue-item" disabled={!canOpen(role,s.id)} key={s.id} onClick={()=>navigate(s.id)}><strong>{s.title}</strong><span>{!canOpen(role,s.id)?'Unavailable for persona':s.live?'Interactive demo':'Design preview'}</span></button>)}</div></section>}
     {!screen.live&&<section className="panel"><Status tone="warning">Design preview</Status><p>This screen is reserved for the next UX design iterations. No workflow or records are exposed here.</p><button onClick={()=>navigate('catalogue')}>Screen catalogue</button></section>}
    </>}
   <footer>OpenSusty prototype · no backend, production access or verified ESG calculations</footer>
  </main>
 </div>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
