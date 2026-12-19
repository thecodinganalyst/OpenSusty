import {useState,useRef,type ReactNode} from 'react';
import {Status} from './components';
import {company,type Role} from './model';
import {steps,setupTransition,currentRequest,staleRequest,applicability,type Setup,type Evidence,type Objective} from './onboarding-model';

type Action = Parameters<typeof setupTransition>[2];
const evidenceLabel=(value:Evidence)=>value==='unknown'?'Unknown — evidence missing':'Sample evidence recorded';
function FactsSummary({state}:{state:Setup}){
 return <dl className="setup-facts">
  <div><dt>Organisation</dt><dd>{company}</dd></div>
  <div><dt>Jurisdiction / entity type</dt><dd>Singapore / fictional private company</dd></div>
  <div><dt>Reporting cycle</dt><dd>FY2026 · 1 Jan – 31 Dec 2026</dd></div>
  <div><dt>Revenue (SGD)</dt><dd>{evidenceLabel(state.facts.revenue)}{state.facts.revenue==='sample'?' · SGD 120 million (illustrative)':''}</dd></div>
  <div><dt>Total assets (SGD)</dt><dd>{evidenceLabel(state.facts.assets)}{state.facts.assets==='sample'?' · SGD 60 million (illustrative)':''}</dd></div>
  <div><dt>Reporting objective</dt><dd>{state.facts.objective==='voluntary'?'Voluntary climate inventory':'Not decided'}</dd></div>
 </dl>;
}
export function Onboarding({state,role,onChange,onExit}:{
 state:Setup;role:Role;onChange:(next:Setup)=>void;onExit:()=>void;
}){
 const [error,setError]=useState('');
 const [message,setMessage]=useState('');
 const heading=useRef<HTMLHeadingElement>(null);
 const objective=useRef<HTMLSelectElement>(null);
 const index=steps.findIndex(s=>s.id===state.step);
 const transition=(action:Action,exit=false,focusObjective=false)=>{
  try{
   const next=setupTransition(state,role,action);
   onChange(next);setError('');setMessage(action.type==='save'?'Draft saved for this demo session.':'');
   if(exit)onExit();else if(next.step!==state.step)requestAnimationFrame(()=> (focusObjective?objective.current:heading.current)?.focus());
  }catch(e){setError((e as Error).message);setMessage('');}
 };
 const button=(label:string,action:Action,secondary=false)=><button className={secondary?'secondary':undefined} onClick={()=>transition(action)}>{label}</button>;
 const save=()=>transition({type:'save'},true);
 const profileState=['profile','applicability','summary'].includes(state.step);
 let body:ReactNode;
 switch(state.step){
  case 'sign-in':
   body=<><p>Explore how an invited sustainability coordinator would enter OpenSusty. This is a simulation, not a login service. Do not enter any credentials.</p>
    <div className="setup-option"><strong>Sample organisation identity provider</strong><p>Continue as the fictional coordinator using an example federated sign-in.</p>{button('Continue with demo identity',{type:'sign-in',valid:true})}</div>
    {button('Simulate expired session',{type:'sign-in',valid:false},true)}</>;break;
  case 'invitation':
   body=<><p>Accept a sample invitation to the coordinator role. In a real system the verified identity, invitation and active membership must match; an email address alone is not sufficient.</p>
    <div className="setup-option"><Status tone="info">Sample invitation</Status><h3>{company}</h3><p>Role: Sustainability coordinator</p>{button('Accept sample invitation',{type:'invite',valid:true})}</div>
    {button('Try expired invitation',{type:'invite',valid:false},true)}</>;break;
  case 'workspace':
   body=<><p>Choose an accessible workspace. Access to one organisation does not grant access to another.</p>
    <div className="setup-option"><h3>{company}</h3><p>Coordinator · FY2026 · sample workspace</p>{button('Open Meridian workspace',{type:'workspace',permitted:true})}</div>
    <div className="setup-option"><Status tone="warning">Unavailable</Status><p>No organisation details are disclosed for an inaccessible workspace.</p>{button('Try inaccessible workspace',{type:'workspace',permitted:false},true)}</div></>;break;
  case 'profile':
   body=<><p>Review the fictional organisation and its reporting cycle. Use only the provided sample choices; the FY2026 electricity fixture stays unchanged.</p>
    <FactsSummary state={state}/>
    <div className="setup-fields">
     <label htmlFor="setup-revenue">Revenue evidence (SGD)</label>
     <select id="setup-revenue" value={state.facts.revenue} onChange={e=>transition({type:'fact',field:'revenue',value:e.target.value as Evidence})}><option value="unknown">Unknown — evidence missing</option><option value="sample">Sample SGD 120 million</option></select>
     <label htmlFor="setup-assets">Total assets evidence (SGD)</label>
     <select id="setup-assets" value={state.facts.assets} onChange={e=>transition({type:'fact',field:'assets',value:e.target.value as Evidence})}><option value="unknown">Unknown — evidence missing</option><option value="sample">Sample SGD 60 million</option></select>
     <label htmlFor="setup-objective">Reporting objective</label>
     <select ref={objective} id="setup-objective" value={state.facts.objective} onChange={e=>transition({type:'objective',value:e.target.value as Objective})}><option value="voluntary">Voluntary climate inventory</option><option value="undecided">Not decided — explore obligations first</option></select>
    </div>
    <div className="actions">{button('Review applicability',{type:'profile-next'})}<button className="secondary" onClick={save}>Save draft and exit</button></div></>;break;
  case 'applicability':
   body=<><Status tone="warning">Unresolved</Status>
    <p>These facts are not an obligation or exemption decision. A legal/compliance reviewer and sustainability practitioner must review the applicable rule edition and evidence.</p>
    <FactsSummary state={state}/>
    <section className="setup-option"><h3>What needs review</h3><ul>
     <li>{state.facts.revenue==='unknown'?'Revenue evidence is missing.':'Revenue is fictional sample evidence; verify basis and period.'}</li>
     <li>{state.facts.assets==='unknown'?'Asset evidence is missing.':'Assets are fictional sample evidence; verify basis and period.'}</li>
     <li>Rule edition, entity classification, applicability dates and any relief or exemption remain subject to review.</li>
    </ul><p>Draft planning only. No regulatory rules are evaluated in this prototype.</p></section>
    {state.facts.objective==='undecided'&&<p>Not ready to choose an objective? Save your draft and come back later. To try the voluntary demo, change the reporting objective first. Your reporting obligations will still be unresolved.</p>}
    <div className="actions">{state.facts.objective==='voluntary'?<>{button('Record voluntary path and review request',{type:'request'})}{button('Edit profile',{type:'edit'},true)}</>:<button onClick={()=>transition({type:'edit'},false,true)}>Change reporting objective</button>}<button className="secondary" onClick={save}>Save draft and exit</button></div></>;break;
  case 'summary':
   body=<><Status tone="info">Review request recorded (sample)</Status> <Status tone="warning">{applicability(state)}</Status>
    <p>Voluntary inventory can proceed as a design walkthrough. This does not confirm exemption, a statutory obligation or compliance.</p>
    <FactsSummary state={state}/>
    <div className="setup-option"><h3>Review history</h3><ul>{state.requests.map(r=><li key={r.revision}>Revision {r.revision} — {r.revision===state.revision?'Current review request':'Superseded; retained for history'} · Unresolved</li>)}</ul></div>
    <div className="actions"><button onClick={onExit}>Return to overview</button>{button('Edit profile',{type:'edit'},true)}</div></>;break;
 }
 return <>
  <p className="sub">Guided first reporting cycle · simulated identity and synthetic facts only</p>
  <section className="panel setup">
   <ol className="setup-steps" aria-label="Onboarding progress">{steps.map((s,i)=><li key={s.id} aria-current={i===index?'step':undefined} className={i===index?'current':i<index?'complete':''}><span>{i+1}</span>{s.label}{i<index&&<span className="sr-only"> (completed)</span>}</li>)}</ol>
   <div className="setup-heading"><div><p className="field-hint">Step {index+1} of {steps.length}</p><h2 ref={heading} tabIndex={-1}>{steps[index].label}</h2></div>{profileState&&<Status tone={state.savedRevision===state.revision?'success':'neutral'}>{state.savedRevision===state.revision?'Draft saved':'Draft not saved'} · revision {state.revision}</Status>}</div>
   {staleRequest(state)&&<div className="setup-warning"><Status tone="warning">Review reopened</Status><p>Facts changed. The previous review request belongs to an earlier revision; request a new review before relying on the assessment.</p></div>}
   {currentRequest(state)&&state.step!=='summary'&&<p>Current review request: revision {state.revision}; final obligation remains unresolved.</p>}
   {body}
   <p role="alert" className="feedback error">{error}</p>
   <p role="status" className="feedback">{message}</p>
  </section>
  <p className="field-hint">Demo state is kept in memory only. Reset or refresh clears it. Returning to Organisation setup resumes the current step during this session.</p>
 </>;
}
