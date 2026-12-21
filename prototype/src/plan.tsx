import {useState} from 'react';
import {Status} from './components';
import {topics,lenses,key,gaps,planTransition,currentPlan,planStale,questions,suggestion,canPropose,type Answer,type Plan,type PlanFacts,type Screening,type Disposition,type Lens,type Topic} from './plan-model';
import {company,summary,type Role,type RecordState} from './model';
import type {Setup} from './onboarding-model';

type Props={plan:Plan;setup:Setup;record:RecordState;role:Role;onChange:(p:Plan)=>void;navigate:(id:string)=>void};
const sections=['Checklist','Materiality','Boundary & sources','Gap register'] as const;
type Section=typeof sections[number];

export function PlanningOverview({plan,setup,record,navigate}:Pick<Props,'plan'|'setup'|'record'|'navigate'>){
 const pending=gaps(plan,setup,record);
 return <section className="panel"><div className="setup-heading"><h2>Reporting plan and gaps</h2><Status tone="warning">{planStale(plan,setup)?'Review reopened':currentPlan(plan,setup)?'Sample review requested':'Draft'}</Status></div>
 <p>Plan revision {plan.revision} · {pending.length} open planning gaps. Electricity coverage is not inventory completeness.</p>
 <ul className="plan-list">{pending.slice(0,3).map(g=><li key={g.id}><strong>{g.title}</strong><Status tone="warning">{g.status}</Status><p>{g.detail}</p><button className="secondary" onClick={()=>navigate(g.next==='plan'?'plan':g.next)}>Open {g.next==='plan'?'reporting plan':g.next==='tasks'?'data requests':'organisation setup'}</button></li>)}</ul>
 </section>;
}
export function ReportingPlan({plan,setup,record,role,onChange,navigate}:Props){
 const [section,setSection]=useState<Section>('Checklist');
 const [message,setMessage]=useState('');
 const [error,setError]=useState('');
 const [topic,setTopic]=useState<Topic>('Climate');
 const change=(action:Parameters<typeof planTransition>[3])=>{
  try{onChange(planTransition(plan,setup,role,action));setError('');setMessage(action.type==='request'?'Sample review request saved. No approval granted.':'Draft updated.');}
  catch(e){setError((e as Error).message);setMessage('');}
 };
 const pending=gaps(plan,setup,record);
 const count=Object.values(plan.facts.screenings).filter(x=>x.disposition!=='unresolved').length;
 const state=planStale(plan,setup)?'Review reopened':currentPlan(plan,setup)?'Sample review requested':'Draft';
 const go=(s:Section)=>{setSection(s);setMessage('');setError('');};
 return <div className="planning">
  <p className="sub">FY2026 sample reporting plan · annual materiality review demonstrated separately</p>
  <div className="notice"><div><strong>Plan revision {plan.revision}</strong><p>{state} · Profile revision {setup.revision}. Review is simulated; no regulatory or practitioner decision.</p></div><Status tone="warning">{state}</Status></div>
  <div className="plan-nav" role="group" aria-label="Reporting plan sections">{sections.map(s=><button key={s} className={s===section?'':'secondary'} aria-pressed={s===section} onClick={()=>go(s)}>{s}</button>)}</div>
  {section==='Checklist'&&<section className="panel"><h2>Plan checklist</h2>
   <label htmlFor="framework">Reporting objective / framework exploration</label>
   <select id="framework" value={plan.facts.framework} onChange={e=>change({type:'framework',value:e.target.value as PlanFacts['framework']})}><option value="undecided">Undecided</option><option value="climate appendix">Voluntary climate appendix</option><option value="GRI exploration">Explore GRI impact reporting</option><option value="ISSB exploration">Explore ISSB climate reporting</option></select>
   <p>Edition, applicability and licensing unresolved. Selecting an objective does not remove requirements.</p>
   <ul className="plan-list">
    <li><strong>Organisation and applicability</strong><Status tone="warning">Unresolved</Status><p>Coordinator / compliance review</p><button className="secondary" onClick={()=>navigate('onboarding')}>Review organisation setup</button></li>
    <li><strong>Materiality screening · FY{plan.facts.materialityYear}</strong><Status tone="warning">{count}/12 proposed dispositions</Status><p>Coordinator and finance reviewer · consultation missing</p><button className="secondary" onClick={()=>go('Materiality')}>Screen topics</button></li>
    <li><strong>Boundary and source register</strong><Status tone="warning">{plan.facts.control==='unknown'?'Control unknown':'Proposed only'}</Status><p>Coordinator / practitioner · source completeness unconfirmed</p><button className="secondary" onClick={()=>go('Boundary & sources')}>Review sources</button></li>
    <li><strong>Data definitions and responsibilities</strong><Status tone="warning">Review required</Status><p>Diesel L, electricity kWh · sample definition v1; mapping unapproved. {record.assignee} · December request due {record.due} (sample).</p><button className="secondary" onClick={()=>navigate('tasks')}>View data requests</button></li>
    <li><strong>Outstanding gaps</strong><Status tone="warning">{pending.length} open</Status><button className="secondary" onClick={()=>go('Gap register')}>View gaps</button></li>
   </ul>
   <button onClick={()=>change({type:'request'})} disabled={!!currentPlan(plan,setup)}>Record sample plan review request</button>
   <h3>Review history</h3>{plan.history.length===0?<p>No request recorded.</p>:<ul>{plan.history.map(h=><li key={h.revision+':'+h.profileRevision}>Plan r{h.revision} / profile r{h.profileRevision} — {h===currentPlan(plan,setup)?'Current request':'Historical request'} · {h.facts.control} · {h.facts.framework} · materiality FY{h.facts.materialityYear}</li>)}</ul>}
  </section>}
  {section==='Materiality'&&<section className="panel"><h2>Materiality screening</h2>
   <div className="setup-option"><div className="setup-heading"><h3>FY{plan.facts.materialityYear} review</h3><Status tone="warning">{count}/12 proposed dispositions</Status></div>
   <p>Review each reporting period and whenever significant changes occur. Answer the questions using fictional information. Suggestions are not materiality determinations.</p>
   <p className="field-hint">Starting the next year keeps the current year's answers and proposals as read-only history and opens a fresh questionnaire. The rest of the demo (inventory, boundaries and reporting) remains FY2026.</p>
   <button className="secondary" onClick={()=>change({type:'next-materiality-year'})}>Start FY{plan.facts.materialityYear+1} materiality review</button>
   {plan.facts.materialityHistory.length>0&&<details><summary>Previous annual reviews ({plan.facts.materialityHistory.length})</summary>{plan.facts.materialityHistory.map(h=><details key={h.year}><summary>FY{h.year} · archived draft · plan r{h.planRevision} / profile r{h.profileRevision}</summary><ul>{topics.flatMap(t=>lenses.map(l=>{const prior=h.screenings[key(t,l)];return <li key={key(t,l)}><strong>{t} / {l}</strong> — {prior.disposition}; {prior.evidence==='sample'?'sample note':'evidence missing'}<ul>{questions[t][l].map((q,i)=><li key={q}>{q} <strong>{answerLabel(prior.answers[i])}</strong></li>)}</ul></li>}))}</ul></details>)}</details>}
   </div>
   <p>Assess both perspectives separately. Choose a topic to answer its specific questions; a positive answer suggests looking further, while uncertainty stays open.</p>
   <label htmlFor="topic">Topic</label><select id="topic" value={topic} onChange={e=>setTopic(e.target.value as Topic)}>{topics.map(t=><option key={t} value={t}>{t} ({lenses.filter(l=>plan.facts.screenings[key(t,l)].disposition!=='unresolved').length}/2 proposed)</option>)}</select>
   <div className="plan-columns">{lenses.map(l=><LensCard key={l} lens={l} topic={topic} screening={plan.facts.screenings[key(topic,l)]} prior={plan.facts.materialityHistory[plan.facts.materialityHistory.length-1]?.screenings[key(topic,l)]} priorYear={plan.facts.materialityHistory[plan.facts.materialityHistory.length-1]?.year} change={change}/>)}</div>
   <p><Status tone="warning">Consultation missing</Status> Stakeholder impacts, severity, likelihood, finance horizon and reviewer input remain unverified. Even a proposed screened-out climate topic cannot remove inventory requests or obligations.</p>
  </section>}
  {section==='Boundary & sources'&&<section className="panel"><h2>Boundary & source register</h2><dl className="setup-facts"><div><dt>Entity</dt><dd>{company}</dd></div><div><dt>Site</dt><dd>Singapore office (sample)</dd></div><div><dt>Boundary revision</dt><dd>Plan r{plan.revision} · draft</dd></div><div><dt>Cycle</dt><dd>FY2026</dd></div></dl>
   <label htmlFor="control">Control evidence</label><select id="control" value={plan.facts.control} onChange={e=>change({type:'control',value:e.target.value as PlanFacts['control']})}><option value="unknown">Unknown — further evidence needed</option><option value="sample operational control">Sample operational control proposal</option></select>
   <p>Equity share and financial control alternatives require practitioner review. No allocation calculated here; the seeded emissions retain their own illustrative boundary v1, not this draft.</p>
   <div className="table-wrap" role="region" aria-label="Sample source register" tabIndex={0}><table><caption>Sources · definition v1 (synthetic)</caption><thead><tr><th scope="col">Source / unit</th><th scope="col">Candidate scope</th><th scope="col">Evidence / coverage</th></tr></thead><tbody>
   <tr><td>Diesel · L</td><td>Scope 1</td><td><Status>Recorded sample</Status></td></tr>
   <tr><td>Electricity · kWh</td><td>Scope 2</td><td><Status tone={summary(record).partial?'warning':'success'}>{summary(record).months}/12 months approved</Status></td></tr>
   <tr><td>Refrigerants</td><td>Scope 1</td><td><Status tone="warning">Unscreened</Status></td></tr>
   <tr><td>Process emissions / thermal energy</td><td>To assess</td><td><Status tone="danger">Unsupported method</Status></td></tr>
   <tr><td>Value chain</td><td>Scope 3</td><td><Status tone="warning">15 categories unscreened</Status></td></tr>
   </tbody></table></div><p>No final annual inventory. Unknown and unsupported sources remain visible, not zero or excluded. Scope 3 category decisions and full computation are not implemented here.</p>
  </section>}
  {section==='Gap register'&&<section className="panel"><h2>Gap register</h2><p>{pending.length} open gaps · no complete inventory or disclosure claim.</p><ul className="plan-list">{pending.map(g=><li key={g.id}><strong>{g.title}</strong><Status tone={g.status==='Unsupported'?'danger':'warning'}>{g.status}</Status><p>{g.detail}</p><p>Next owner: {g.owner}</p>{g.next==='plan'?<button className="secondary" onClick={()=>go(g.id==='boundary'||g.id==='unsupported'||g.id==='scope3'?'Boundary & sources':g.id==='consultation'||g.id==='screening'?'Materiality':'Checklist')}>Review gap</button>:<button className="secondary" onClick={()=>navigate(g.next)}> {g.next==='tasks'?'View data requests':'Review organisation setup'}</button>}</li>)}</ul></section>}
  <p role="status" className="feedback">{message}</p><p role="alert" className="feedback error">{error}</p>
 </div>;
}
const answerLabel=(answer:Answer)=>({'unanswered':'Not answered','unknown':'Not sure','yes':'Yes','no':'No'}[answer]);
function LensCard({lens,topic,screening,prior,priorYear,change}:{lens:Lens;topic:Topic;screening:Screening;prior?:Screening;priorYear?:number;change:(a:Parameters<typeof planTransition>[3])=>void}){
 const id=lens.toLowerCase(), recommended=suggestion(screening);
 return <div className="setup-option"><h3>{lens==='Impact'?'Impact on people and environment':'Financial risks and opportunities'}</h3>
 <p>{lens==='Impact'?'Consider effects on people and the environment.':'Consider possible effects on costs, revenue, financing and business continuity.'}</p>
 {questions[topic][lens].map((q,i)=><div key={q}><label htmlFor={id+'-answer-'+i}>{q}</label>{prior&&<p className="field-hint">FY{priorYear} answer: {answerLabel(prior.answers[i])} (reference only)</p>}<select id={id+'-answer-'+i} value={screening.answers[i]} onChange={e=>change({type:'answer',topic,lens,index:i as 0|1,value:e.target.value as Answer})}><option value="unanswered">Choose an answer</option><option value="yes">Yes</option><option value="no">No</option><option value="unknown">Not sure</option></select></div>)}
 {prior&&<p className="field-hint">Previous proposal: {prior.disposition}; not carried forward as a decision.</p>}
 <p><strong>Suggestion: </strong>{recommended==='further assessment'?'Investigate further — at least one answer is Yes.':recommended==='review low relevance'?'Review possible low relevance — both answers are No; confirm with evidence.':'More information needed — a response is missing or uncertain.'}</p>
 <label htmlFor={id+'-evidence'}>{lens} evidence</label><select id={id+'-evidence'} value={screening.evidence} onChange={e=>change({type:'evidence',topic,lens,value:e.target.value as Screening['evidence']})}><option value="missing">Missing — unresolved</option><option value="sample">Sample preliminary note</option></select>
 <label htmlFor={id+'-disposition'}>{lens} disposition</label><select id={id+'-disposition'} value={screening.disposition} onChange={e=>change({type:'disposition',topic,lens,value:e.target.value as Disposition})}><option value="unresolved">Unresolved</option><option value="further assessment" disabled={!canPropose(screening,'further assessment')}>Identify for further assessment</option><option value="propose screened out" disabled={!canPropose(screening,'propose screened out')}>Propose screened out (review needed)</option></select>
 <p>{screening.evidence==='missing'?'No evidence; no decision. Changing an answer resets the evidence and proposal.':screening.disposition==='propose screened out'?'Sample rationale: preliminary note suggests low relevance; evidence incomplete and review required.':'Sample rationale: preliminary note warrants review; no determination.'}</p><Status tone="warning">{screening.disposition}</Status></div>;
}
