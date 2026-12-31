import {useState,useRef,type ReactNode} from 'react';
import {Status} from './components';
import {company,type Role} from './model';
import {steps,setupTransition,currentRequest,staleRequest,applicability,type Setup,validSampleAmount,displaySampleAmount,type SampleAmount,objectives} from './onboarding-model';

type Action = Parameters<typeof setupTransition>[2];
const evidenceLabel=(value:SampleAmount)=>value===null?'Unknown — evidence missing':!validSampleAmount(value)?'Sample amount not entered or invalid':new Intl.NumberFormat('en-SG',{style:'currency',currency:'SGD',currencyDisplay:'code'}).format(Number(value.replace(/,/g,'')))+' · sample only, not verified';
function AmountInput({field,label,value,change}:{field:'revenue'|'assets';label:string;value:SampleAmount;change:(value:SampleAmount)=>void}){
 const [editing,setEditing]=useState(false);
 const id='setup-'+field, invalid=value!==null&&value.trim()!==''&&!validSampleAmount(value);
 return <div className="setup-option">
  <label htmlFor={id}>{label} (SGD)</label>
  <input id={id} type="text" inputMode="decimal" maxLength={21} value={displaySampleAmount(value,editing)} onFocus={()=>setEditing(true)} onBlur={()=>setEditing(false)} aria-invalid={invalid||undefined} aria-describedby={id+'-hint'} onChange={e=>change(e.target.value===''?null:e.target.value)}/>
  <p id={id+'-hint'} className="field-hint">{invalid?'Use a non-negative amount with up to two decimal places.':'Fictional figures only. Thousands separators appear when you leave the field.'}</p>
  <label><input type="checkbox" checked={value===null} onChange={e=>change(e.target.checked?null:'')}/> I don’t know {field==='assets'?'total assets':'revenue'} yet</label>
 </div>;
}
function FactsSummary({state}:{state:Setup}){
 return <dl className="setup-facts">
  <div><dt>Organisation</dt><dd>{company}</dd></div>
  <div><dt>Jurisdiction / entity type</dt><dd>Singapore / fictional private company</dd></div>
  <div><dt>Reporting cycle</dt><dd>FY{state.year} · 1 Jan – 31 Dec {state.year}</dd></div>
  <div><dt>Revenue (SGD)</dt><dd>{evidenceLabel(state.facts.revenue)}</dd></div>
  <div><dt>Total assets (SGD)</dt><dd>{evidenceLabel(state.facts.assets)}</dd></div>
  <div><dt>Reporting objective</dt><dd>{objectives.filter(([id])=>state.facts.objectives.includes(id)).map(([,label])=>label).join('; ')||'Not decided'}{state.facts.otherObjective&&<span> ({state.facts.otherObjective})</span>}</dd></div>
 </dl>;
}
export function Onboarding({state,role,onChange,onExit,onPlan}:{
 state:Setup;role:Role;onChange:(next:Setup)=>void;onExit:()=>void;onPlan:()=>void;
}){
 const [error,setError]=useState('');
 const [message,setMessage]=useState('');
 const heading=useRef<HTMLHeadingElement>(null);
 const objective=useRef<HTMLInputElement>(null);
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
    <div className="setup-option"><h3>{company}</h3><p>Coordinator · FY{state.year} · sample workspace</p>{button('Open Meridian workspace',{type:'workspace',permitted:true})}</div>
    <div className="setup-option"><Status tone="warning">Unavailable</Status><p>No organisation details are disclosed for an inaccessible workspace.</p>{button('Try inaccessible workspace',{type:'workspace',permitted:false},true)}</div></>;break;
  case 'profile':
   body=<><p>Review the fictional organisation and its reporting cycle. Enter fictional amounts only. No amounts are sent or stored outside this demo session; the FY2026 electricity fixture stays unchanged.</p>
    <FactsSummary state={state}/>
    <div className="setup-fields">
     <AmountInput field="revenue" label="Revenue" value={state.facts.revenue} change={value=>transition({type:'fact',field:'revenue',value})}/>
     <AmountInput field="assets" label="Total assets" value={state.facts.assets} change={value=>transition({type:'fact',field:'assets',value})}/>
     <fieldset className="setup-option" style={{minInlineSize:0}}><legend>Reporting objectives</legend>
      <p>Select all that apply. If you’re not sure yet, leave them unchecked. This records why you’re reporting; it does not determine your obligations.</p>
      {objectives.map(([id,label],i)=><label className="check" key={id}><input ref={i===0?objective:undefined} type="checkbox" checked={state.facts.objectives.includes(id)} onChange={e=>transition({type:'objective',value:id,selected:e.target.checked})}/>{label}</label>)}
      {state.facts.objectives.includes('other')&&<><label htmlFor="setup-other-objective">Other reason (optional, fictional only)</label><input id="setup-other-objective" maxLength={120} value={state.facts.otherObjective} onChange={e=>transition({type:'other-objective',value:e.target.value})}/></>}
     </fieldset>
    </div>
    <div className="actions">{button('Review applicability',{type:'profile-next'})}<button className="secondary" onClick={save}>Save draft and exit</button></div></>;break;
  case 'applicability':
   body=<><Status tone="warning">Unresolved</Status>
    <p>These facts are not an obligation or exemption decision. A legal/compliance reviewer and sustainability practitioner must review the applicable rule edition and evidence.</p>
    <FactsSummary state={state}/>
    <section className="setup-option"><h3>What needs review</h3><ul>
     <li>{state.facts.revenue===null?'Revenue evidence is missing.':'Revenue has a fictional amount, not verified evidence; verify source, basis and period.'}</li>
     <li>{state.facts.assets===null?'Asset evidence is missing.':'Assets are fictional sample evidence; verify basis and period.'}</li>
     <li>Rule edition, entity classification, applicability dates and any relief or exemption remain subject to review.</li>
    </ul><p>Draft planning only. No regulatory rules are evaluated in this prototype.</p></section>
    {state.facts.objectives.length===0&&<p>Not ready to choose an objective? Save your draft and come back later. Choose one or more reasons to record a sample review request. Your reporting obligations will still be unresolved.</p>}
    <div className="actions">{state.facts.objectives.length>0?<>{button('Record sample review request',{type:'request'})}{button('Edit profile',{type:'edit'},true)}</>:<button onClick={()=>transition({type:'edit'},false,true)}>Choose reporting objectives</button>}<button className="secondary" onClick={save}>Save draft and exit</button></div></>;break;
  case 'summary':
   body=<><Status tone="info">Review request recorded (sample)</Status> <Status tone="warning">{applicability(state)}</Status>
    <p>Your reporting reasons have been recorded for this walkthrough. This does not confirm exemption, a statutory obligation or compliance.</p>
    <FactsSummary state={state}/>
    <div className="setup-option"><h3>Review history</h3><ul>{state.requests.map(r=><li key={r.revision}>FY{r.year} · Revision {r.revision} — {r.revision===state.revision?'Current review request':'Superseded; retained for history'} · Unresolved</li>)}</ul></div>
    <div className="actions"><button onClick={onPlan}>Continue to reporting plan</button><button className="secondary" onClick={onExit}>Return to overview</button>{button('Edit profile',{type:'edit'},true)}</div></>;break;
 }
 return <>
  <p className="sub">Guided FY{state.year} reporting cycle · simulated identity and synthetic facts only</p>
  <section className="panel setup">
   <ol className="setup-steps" aria-label="Onboarding progress">{steps.map((s,i)=><li key={s.id} aria-current={i===index?'step':undefined} className={i===index?'current':i<index?'complete':''}><span>{i+1}</span>{s.label}{i<index&&<span className="sr-only"> (completed)</span>}</li>)}</ol>
   <div className="setup-heading"><div><p className="field-hint">Step {index+1} of {steps.length}</p><h2 ref={heading} tabIndex={-1}>{steps[index].label}</h2></div>{profileState&&<Status tone={state.savedRevision===state.revision?'success':'neutral'}>{state.savedRevision===state.revision?'Draft saved':'Draft not saved'} · revision {state.revision}</Status>}</div>
   {staleRequest(state)&&<div className="setup-warning"><Status tone="warning">Review reopened</Status><p>Facts changed. The previous review request belongs to an earlier revision; request a new review before relying on the assessment.</p></div>}
   {currentRequest(state)&&state.step!=='summary'&&<p>Current review request: revision {state.revision}; final obligation remains unresolved.</p>}
   {body}
   {profileState&&state.annualHistory.length>0&&<details><summary>Previous annual profiles ({state.annualHistory.length})</summary>{state.annualHistory.map(h=><details key={h.year}><summary>FY{h.year} · archived profile r{h.revision}</summary><dl className="setup-facts"><div><dt>Revenue (SGD)</dt><dd>{evidenceLabel(h.facts.revenue)}</dd></div><div><dt>Total assets (SGD)</dt><dd>{evidenceLabel(h.facts.assets)}</dd></div><div><dt>Reporting objectives</dt><dd>{objectives.filter(([id])=>h.facts.objectives.includes(id)).map(([,label])=>label).join('; ')||'Not decided'}{h.facts.otherObjective&&' · '+h.facts.otherObjective}</dd></div></dl></details>)}</details>}
   <p role="alert" className="feedback error">{error}</p>
   <p role="status" className="feedback">{message}</p>
  </section>
  <p className="field-hint">Demo state is kept in memory only. Reset or refresh clears it. Returning to Organisation setup resumes the current step during this session.</p>
 </>;
}
