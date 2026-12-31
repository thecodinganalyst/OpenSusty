import {OrganisationRegister,BoundaryPlanner} from './boundary';
import {sourceTypes,sourceAt,type SourceType} from './boundary-model';
import {useState,useRef,useLayoutEffect} from 'react';
import {categories,blankCategory,type CategoryEntry} from './scope3-model';
import {currentScope3,scope3Addressed} from './plan-model';
import {CollectionPlanning} from './collection-plan';
import {candidates,currentBatch,type CollectionPlan} from './collection-plan-model';
import {Status} from './components';
import {topics,lenses,key,gaps,planTransition,boundaryContext,currentPlan,planStale,questions,suggestion,canPropose,activeAssessment,emptyAssessment,assessmentReady,outcomeLabel,evidenceTypes,type EvidenceType,type EvidenceReference,type AssessmentFields,type AssessmentEvent,type Answer,type Plan,type PlanFacts,type Screening,type Disposition,type Lens,type Topic} from './plan-model';
import {company,summary,type Role,type RecordState} from './model';
import type {Setup} from './onboarding-model';

type Props={plan:Plan;setup:Setup;record:RecordState;role:Role;onChange:(p:Plan)=>void;navigate:(id:string)=>void};
const steps=['Checklist','Materiality','Boundary & sources','Data requirements','Collection plan','Review plan'] as const;
const sections=[...steps,'Gap register','Scope 3 screening','Disclosure requirements'] as const;
const stepNames=['Objectives & applicability','Materiality assessment','Boundary & sources','Data requirements','Collection plan','Review plan'];
type Section=typeof sections[number];

export function PlanningOverview({plan,setup,record,navigate}:Pick<Props,'plan'|'setup'|'record'|'navigate'>){
 const pending=gaps(plan,setup,record);
 return <section className="panel"><div className="setup-heading"><h2>Reporting plan and gaps</h2><Status tone="warning">{planStale(plan,setup)?'Review reopened':currentPlan(plan,setup)?'Sample review requested':'Draft'}</Status></div>
 <p>Plan revision {plan.revision} · {pending.length} open planning gaps. Electricity coverage is not inventory completeness.</p>
 <ul className="plan-list">{pending.slice(0,3).map(g=><li key={g.id}><strong>{g.title}</strong><Status tone="warning">{g.status}</Status><p>{g.detail}</p><button className="secondary" onClick={()=>navigate(g.next==='plan'?'plan':g.next)}>Open {g.next==='plan'?'reporting plan':g.next==='tasks'?'data requests':'organisation setup'}</button></li>)}</ul>
 </section>;
}
export function ReportingPlan({plan,setup,record,role,onChange,navigate,collection,onCollectionChange}:Props&{collection:CollectionPlan;onCollectionChange:(s:CollectionPlan)=>void}){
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
 const confirmed=Object.values(plan.facts.screenings).filter(x=>activeAssessment(x,setup.revision)?.status==='confirmed').length;
 const state=planStale(plan,setup)?'Review reopened':currentPlan(plan,setup)?'Sample review requested':'Draft';
 const heading=useRef<HTMLHeadingElement>(null);
 const [focusTarget,setFocusTarget]=useState<{id?:string}|null>(null);
 useLayoutEffect(()=>{if(focusTarget){const target=focusTarget.id?document.getElementById(focusTarget.id):heading.current;(target??heading.current)?.focus();}},[focusTarget]);
 const scope3=currentScope3(plan,setup);
 const [category,setCategory]=useState<number>(1);
 const [site,setSite]=useState('F1');
 const [returnSection,setReturnSection]=useState<Section|null>(null);
 const facts=plan.facts.boundary.facts;
 const index=steps.findIndex(s=>s===section);
 const go=(s:Section)=>{setSection(s);setReturnSection(null);setMessage('');setError('');setFocusTarget({});};
 const openSource=(facility:string,source?:SourceType)=>{setSite(facility);go('Boundary & sources');setReturnSection(section);setFocusTarget({id:facility+(source?'-'+source+'-answer':'-include')});};
 return <div className="planning">
  <p className="sub">FY{plan.facts.boundary.year} sample reporting plan · shared annual cycle</p>
  <div className="notice"><div><strong>Plan revision {plan.revision}</strong><p>{state} · Profile revision {setup.revision}. Review is simulated; no regulatory or practitioner decision.</p></div><Status tone="warning">{state}</Status></div>
  <h2 ref={heading} tabIndex={-1}>{index>=0?'Step '+(index+1)+' of '+steps.length+' — '+stepNames[index]:'Planning support — '+section}</h2>
  <p className="field-hint">Follow Next to plan progressively. You can revisit any step, even with unresolved gaps. Drafts remain in this demo session; advancing does not approve a decision.</p>
  <div className="plan-nav" role="group" aria-label="Reporting plan sections">{sections.map(s=><button key={s} className={s===section?'':'secondary'} aria-pressed={s===section} onClick={()=>go(s)}>{s}</button>)}</div>
  {section==='Checklist'&&<section className="panel"><h2>Plan checklist</h2><p>Start with organisation setup, then choose reporting objectives. Work through the steps in order, or revisit an earlier step.</p>
   <label htmlFor="framework">Reporting objective / framework exploration</label>
   <select id="framework" value={plan.facts.framework} onChange={e=>change({type:'framework',value:e.target.value as PlanFacts['framework']})}><option value="undecided">Undecided</option><option value="climate appendix">Voluntary climate appendix</option><option value="GRI exploration">Explore GRI impact reporting</option><option value="ISSB exploration">Explore ISSB climate reporting</option></select>
   <p>Edition, applicability and licensing unresolved. Selecting an objective does not remove requirements.</p>
   <ul className="plan-list">
    <li><strong>Organisation and applicability</strong><Status tone="warning">Unresolved</Status><p>Coordinator / compliance review</p><button className="secondary" onClick={()=>navigate('onboarding')}>Review organisation setup</button></li>
    <li><strong>Materiality assessment · FY{plan.facts.materialityYear}</strong><Status tone="warning">{count}/12 proposed screening outcomes</Status><p>Coordinator and assigned reviewer · actual consultation missing</p><button className="secondary" onClick={()=>go('Materiality')}>Screen topics</button></li>
    <li><strong>Boundary and source register</strong><Status tone="warning">{plan.facts.control==='unknown'?'Control unknown':'Proposed only'}</Status><p>Coordinator / practitioner · FY{plan.facts.boundary.year} · source completeness unconfirmed</p><button className="secondary" onClick={()=>go('Boundary & sources')}>Review sources</button></li>
    <li><strong>Data definitions and responsibilities</strong><Status tone="warning">Review required</Status><p>Diesel L, electricity kWh · sample definition v1; mapping unapproved. {plan.facts.boundary.year===2026?record.assignee+' · December request due '+record.due+' (sample).':'Configure current-year collection requests from the new boundary.'}</p><button className="secondary" onClick={()=>go('Collection plan')}>Set up data requests</button></li>
    <li><strong>Outstanding gaps</strong><Status tone="warning">{pending.length} open</Status><button className="secondary" onClick={()=>go('Gap register')}>View gaps</button></li>
   </ul>
   <button onClick={()=>change({type:'request'})} disabled={!!currentPlan(plan,setup)}>Record sample plan review request</button>
   <h3>Review history</h3>{plan.history.length===0?<p>No request recorded.</p>:<ul>{plan.history.map(h=><li key={h.revision+':'+h.profileRevision}>Plan r{h.revision} / profile r{h.profileRevision} — {h===currentPlan(plan,setup)?'Current request':'Historical request'} · {h.facts.control} · {h.facts.framework} · materiality FY{h.facts.materialityYear}</li>)}</ul>}
  </section>}
  {section==='Materiality'&&<section className="panel"><h2>Materiality assessment</h2>
   <div className="setup-option"><div className="setup-heading"><h3>FY{plan.facts.materialityYear} review</h3><Status tone="warning">{count}/12 proposed screening outcomes</Status></div>
   <p>{confirmed}/12 sample outcomes confirmed by reviewer. Actual materiality and reporting requirements remain unresolved.</p>{confirmed>0&&<ul>{topics.flatMap(t=>lenses.flatMap(l=>{const a=activeAssessment(plan.facts.screenings[key(t,l)],setup.revision);return a?.status==='confirmed'?[<li key={key(t,l)}>{t} / {l}: sample {a.fields.outcome} — planning reference only</li>]:[];}))}</ul>}<p>Review each reporting period and whenever significant changes occur. Answer the questions using fictional information. Suggestions are not materiality determinations.</p>
   <p className="field-hint">Use the reporting-cycle action above to archive this year's answers, assessments and review decisions together with the boundary and collection records. A new year starts unresolved.</p>

   {plan.facts.materialityHistory.length>0&&<details><summary>Previous annual reviews ({plan.facts.materialityHistory.length})</summary>{plan.facts.materialityHistory.map(h=><details key={h.year}><summary>FY{h.year} · archived draft · plan r{h.planRevision} / profile r{h.profileRevision}</summary><ul>{topics.flatMap(t=>lenses.map(l=>{const prior=h.screenings[key(t,l)];return <li key={key(t,l)}><strong>{t} / {l}</strong> — {outcomeLabel(prior.disposition)}; {prior.evidence==='sample'?'preliminary support recorded':'evidence incomplete'}<EvidenceSummary note={prior.evidenceNote} references={prior.references}/><ul>{questions[t][l].map((q,i)=><li key={q}>{q} <strong>{answerLabel(prior.answers[i])}</strong></li>)}</ul>{prior.assessment&&<><p>Archived detailed assessment draft</p><AssessmentSummary fields={prior.assessment.fields}/><AssessmentHistory events={prior.assessment.history}/></>}</li>}))}</ul></details>)}</details>}
   </div>
   <p>1. Screen topics → 2. Complete detailed assessment → 3. Request independent sample review. Confirmed sample outcomes inform planning only; nothing is automatically excluded.</p><p>Assess both perspectives separately. Choose a topic to answer its specific questions; a positive answer suggests looking further, while uncertainty stays open.</p>
   <label htmlFor="topic">Topic</label><select id="topic" value={topic} onChange={e=>setTopic(e.target.value as Topic)}>{topics.map(t=><option key={t} value={t}>{t} ({lenses.filter(l=>plan.facts.screenings[key(t,l)].disposition!=='unresolved').length}/2 proposed)</option>)}</select>
   <div className="plan-columns">{lenses.map(l=><LensCard key={key(topic,l)+":"+plan.facts.materialityYear} lens={l} topic={topic} catalogue={plan.facts.evidenceCatalogue} year={plan.facts.materialityYear} screening={plan.facts.screenings[key(topic,l)]} profileRevision={setup.revision} prior={plan.facts.materialityHistory[plan.facts.materialityHistory.length-1]?.screenings[key(topic,l)]} priorYear={plan.facts.materialityHistory[plan.facts.materialityHistory.length-1]?.year} change={change}/>)}</div>
   <p><Status tone="warning">Consultation missing</Status> Actual stakeholder impacts, severity, likelihood, finance horizon and practitioner input remain unverified. Even a proposed screened-out climate topic cannot remove inventory requests or obligations.</p>
  </section>}
  {section==='Boundary & sources'&&<section className="panel"><h2>Boundary & source register</h2><p>Configure the organisation once, then review its boundary and activities each reporting year. You can start before the configuration is complete.</p><details><summary>Manage legal entities and facilities</summary><OrganisationRegister state={plan.facts.boundary} change={action=>change({type:'boundary',action})}/></details><dl className="setup-facts"><div><dt>Legal entities</dt><dd>{plan.facts.boundary.facts.entities.length} configured</dd></div><div><dt>Facilities</dt><dd>{plan.facts.boundary.facts.facilities.length} configured</dd></div><div><dt>Boundary revision</dt><dd>Boundary r{plan.facts.boundary.revision} · draft</dd></div><div><dt>Cycle</dt><dd>FY{plan.facts.boundary.year}</dd></div></dl>
   <label htmlFor="control">Control evidence</label><select id="control" value={plan.facts.control} onChange={e=>change({type:'control',value:e.target.value as PlanFacts['control']})}><option value="unknown">Unknown — further evidence needed</option><option value="sample operational control">Sample operational control proposal</option><option value="sample financial control">Sample financial control proposal</option><option value="sample equity share">Sample equity share proposal</option></select>
   <p>All consolidation approaches require practitioner review. No allocation calculated here; the seeded emissions retain their own illustrative boundary v1, not this draft.</p>{returnSection&&<button className="secondary" onClick={()=>go(returnSection)}>{returnSection==='Gap register'?'Back to gaps':'Back to data requirements'}</button>}<BoundaryPlanner site={site} setSite={setSite} state={plan.facts.boundary} context={boundaryContext(plan,setup)} change={action=>change({type:'boundary',action})}/><h3>FY2026 illustrative inventory — separate historical fixture</h3>
   <div className="table-wrap" role="region" aria-label="Sample source register" tabIndex={0}><table><caption>Sources · definition v1 (synthetic)</caption><thead><tr><th scope="col">Source / unit</th><th scope="col">Candidate scope</th><th scope="col">Evidence / coverage</th></tr></thead><tbody>
   <tr><td>Diesel · L</td><td>Scope 1</td><td><Status>Recorded sample</Status></td></tr>
   <tr><td>Electricity · kWh</td><td>Scope 2</td><td><Status tone={summary(record).partial?'warning':'success'}>{summary(record).months}/12 months approved</Status></td></tr>
   <tr><td>Refrigerants</td><td>Scope 1</td><td><Status tone="warning">Unscreened</Status></td></tr>
   <tr><td>Process emissions / thermal energy</td><td>To assess</td><td><Status tone="danger">Unsupported method</Status></td></tr>
   <tr><td>Value chain</td><td>Scope 3</td><td><Status tone="warning">15 categories unscreened</Status></td></tr>
   </tbody></table></div><p>No final annual inventory. Unknown and unsupported sources remain visible, not zero or excluded. Scope 3 category decisions and full computation are not implemented here.</p>
  </section>}
  {section==='Data requirements'&&<section className="panel"><h2>Data requirements by facility</h2><p>Review the affirmative sources from your current boundary proposal. Each represents potential data or evidence to collect, not a confirmed emission.</p><h3>Thermal energy and process sources</h3><p>Screen purchased heating, steam, cooling and industrial processes at each included facility. Unsupported methods require evidence investigation, not exclusion or zero.</p><ul className="plan-list">{facts.facilities.map(f=><li key={f.id}><strong>{f.name}</strong>{!facts.included.includes(f.id)?<><p>Inclusion unresolved — confirm boundary first.</p><button className="secondary" onClick={()=>openSource(f.id)}>Review inclusion — {f.name}</button></>:sourceTypes.filter(t=>t.id==='thermal'||t.id==='process').map(t=>{const v=sourceAt(facts,f.id,t.id);return <div key={t.id}><p>{t.label} · {v.answer==='unknown'?'Not assessed':v.answer==='yes'?'Potential source — method unsupported':'Proposed no — review required'}</p><button className="secondary" onClick={()=>openSource(f.id,t.id)}>Review {t.label} — {f.name}</button></div>;})}</li>)}</ul>{candidates(plan,setup).length===0?<p>No current proposed sources. Screen facilities and record a boundary proposal.</p>:<ul className="plan-list">{candidates(plan,setup).map(t=><li key={t.id}><strong>{t.facility} — {t.label}</strong><p>{t.scope} · {t.unit} · {t.kind} · {t.frequency} · {t.owner}</p></li>)}</ul>}<button className="secondary" onClick={()=>go('Boundary & sources')}>Review facility sources</button></section>}
  {section==='Collection plan'&&<CollectionPlanning state={collection} plan={plan} setup={setup} role={role} onChange={onCollectionChange} navigate={navigate} onBoundary={()=>go('Boundary & sources')}/>}
  {section==='Review plan'&&<section className="panel"><h2>Review reporting plan</h2><ul className="plan-list"><li>Objectives: {plan.facts.framework}</li><li>Materiality: {count}/12 proposed outcomes; {confirmed}/12 sample confirmations</li><li>Boundary: {plan.facts.boundary.facts.included.length} proposed facilities · FY{plan.facts.boundary.year}</li><li>Collection: {currentBatch(collection,plan,setup)?.requests.length??0} current sample requests</li><li>{pending.length} unresolved gaps — independent review required.</li></ul><button className="secondary" onClick={()=>go('Gap register')}>Review outstanding gaps</button><button disabled={!!currentPlan(plan,setup)} onClick={()=>change({type:'request'})}>Record sample plan review request</button><p>No approval or completeness claim. Preliminary collection may proceed while gaps are investigated.</p><button onClick={()=>navigate('tasks')}>Continue to data collection</button></section>}
  {section==='Scope 3 screening'&&<section className="panel boundary-register"><h2>Scope 3 category screening · FY{plan.facts.boundary.year}</h2><p>{scope3Addressed(plan,setup)}/15 categories have preliminary responses, evidence notes and priorities. No response is an approved exclusion. Review boundary, duplicate coverage and evidence with a practitioner.</p>
 {plan.facts.scope3&&!scope3&&<p><Status tone="warning">Boundary or profile changed — start fresh screening</Status> Earlier responses remain historical.</p>}
 <label htmlFor="scope3-category">Category to screen</label><select id="scope3-category" value={category} onChange={e=>setCategory(Number(e.target.value))}>{categories.map(([id,name])=><option value={id} key={id}>{id}. {name} — {scope3?.entries[id]?.answer??'unknown'}</option>)}</select>
 {categories.filter(([id])=>id===category).map(([id,name,q,evidence])=>{const v=scope3?.entries[id]??blankCategory();const patch=(patch:Partial<CategoryEntry>)=>change({type:'scope3',id,patch});return <div key={id} className="setup-option"><h3>{id}. {name}</h3><p>{q}</p><label htmlFor="scope3-answer">Potential applicability</label><select id="scope3-answer" value={v.answer} onChange={e=>patch({answer:e.target.value as CategoryEntry['answer']})}><option value="unknown">Unknown / investigate</option><option>potentially applicable</option><option>propose not applicable</option></select><label htmlFor="scope3-priority">Evidence collection priority</label><select id="scope3-priority" value={v.priority} onChange={e=>patch({priority:e.target.value as CategoryEntry['priority']})}><option>pending</option><option>collect evidence</option><option>lower priority</option></select><label htmlFor="scope3-note">Evidence, rationale and overlap check</label><textarea id="scope3-note" maxLength={500} value={v.note} onChange={e=>patch({note:e.target.value})}/><p>Suggested evidence: {evidence}. A proposed not-applicable decision or lower priority still requires review.</p></div>})}
 <div className="actions"><button className="secondary" disabled={category===1} onClick={()=>setCategory(category-1)}>Previous category</button><button disabled={category===15} onClick={()=>setCategory(category+1)}>Next category</button><button className="secondary" onClick={()=>go('Gap register')}>Back to gaps</button></div>
 {!scope3&&!plan.facts.scope3&&!!plan.facts.scope3History?.length&&<p><Status tone="warning">Previous year screening archived — start fresh screening</Status></p>}
 {[...(plan.facts.scope3History??[]),...(plan.facts.scope3&&!scope3?[plan.facts.scope3]:[])].map((h,i)=><details key={i}><summary>Historical screening · FY{h.year} · {h.context}</summary><ul>{Object.entries(h.entries).map(([id,v])=>v&&<li key={id}>{id}: {v.answer}; {v.priority}; {v.note}</li>)}</ul></details>)}</section>}
  {section==='Disclosure requirements'&&<section className="panel"><h2>Disclosure requirements</h2><p>Exploring: {plan.facts.framework}. Confirm edition, applicability, definitions, factor and method approval, and disclosure rights with a practitioner. No approved mapping or compliance finding.</p><button className="secondary" onClick={()=>go('Checklist')}>Review reporting objective</button><button className="secondary" onClick={()=>navigate('disclosures')}>Open illustrative disclosures</button></section>}
  {section==='Gap register'&&<section className="panel"><h2>Gap register</h2><p>{pending.length} open gaps · no complete inventory or disclosure claim.</p><ul className="plan-list">{pending.map(g=><li key={g.id}><strong>{g.title}</strong><Status tone={g.status==='Unsupported'?'danger':'warning'}>{g.status}</Status><p>{g.detail}</p><p>Next owner: {g.owner}</p>{g.id==='boundary'&&<details><summary>Review specific facilities and activities</summary>{facts.facilities.map(f=><div key={f.id}><h3>{f.name}</h3>{!facts.included.includes(f.id)?<><p>Inclusion unresolved</p><button className="secondary" onClick={()=>openSource(f.id)}>Review inclusion — {f.name}</button></>:<>{sourceTypes.filter(t=>sourceAt(facts,f.id,t.id).answer==='unknown').length===0?<p>All activity questions answered — practitioner review still required.</p>:sourceTypes.filter(t=>sourceAt(facts,f.id,t.id).answer==='unknown').map(t=><div key={t.id}><button className="secondary" onClick={()=>openSource(f.id,t.id)}>Review {t.label} — {f.name}</button></div>)}</>}</div>)}</details>}{g.next==='plan'?<button className="secondary" onClick={()=>{if(g.id==='screening'||g.id==='consultation'){const t=topics.find(t=>lenses.some(l=>g.id==='screening'?plan.facts.screenings[key(t,l)].disposition==='unresolved':!plan.facts.screenings[key(t,l)].assessment?.fields.consultation.trim()));if(t)setTopic(t);}
 if(g.id==='scope3')setCategory(categories.find(([id])=>!scope3?.entries[id]||scope3?.entries[id]?.answer==='unknown')?.[0]??1);
 go(g.id==='scope3'?'Scope 3 screening':g.id==='framework'?'Disclosure requirements':g.id==='unsupported'?'Data requirements':g.id==='boundary'?'Boundary & sources':g.id==='consultation'||g.id==='screening'?'Materiality':'Review plan');}}>Review gap</button>:<button className="secondary" onClick={()=>navigate(g.next)}> {g.next==='tasks'?'View data requests':'Review organisation setup'}</button>}</li>)}</ul></section>}
  {index>=0&&<div className="actions"><button className="secondary" disabled={index===0} onClick={()=>go(steps[index-1])}>Previous</button><button className="secondary" onClick={()=>setMessage('Draft retained for this demo session. Refresh or reset clears it.')}>Save draft</button>{index<steps.length-1&&<button onClick={()=>go(steps[index+1])}>Next</button>}</div>}
  <p role="status" className="feedback">{message}</p><p role="alert" className="feedback error">{error}</p>
 </div>;
}
const answerLabel=(answer:Answer)=>({'unanswered':'Not answered','unknown':'Not sure','yes':'Yes','no':'No'}[answer]);
function LensCard({lens,topic,screening,prior,priorYear,change,profileRevision,catalogue,year}:{lens:Lens;topic:Topic;catalogue:EvidenceReference[];year:number;screening:Screening;profileRevision:number;prior?:Screening;priorYear?:number;change:(a:Parameters<typeof planTransition>[3])=>void}){
 const id=lens.toLowerCase(), recommended=suggestion(screening);
 return <div className="setup-option"><h3>{lens==='Impact'?'Impact on people and environment':'Financial risks and opportunities'}</h3>
 <p>{lens==='Impact'?'Consider effects on people and the environment.':'Consider possible effects on costs, revenue, financing and business continuity.'}</p>
 {questions[topic][lens].map((q,i)=><div key={q}><label htmlFor={id+'-answer-'+i}>{q}</label>{prior&&<p className="field-hint">FY{priorYear} answer: {answerLabel(prior.answers[i])} (reference only)</p>}<select id={id+'-answer-'+i} value={screening.answers[i]} onChange={e=>change({type:'answer',topic,lens,index:i as 0|1,value:e.target.value as Answer})}><option value="unanswered">Choose an answer</option><option value="yes">Yes</option><option value="no">No</option><option value="unknown">Not sure</option></select></div>)}
 {prior&&<p className="field-hint">Previous proposal: {outcomeLabel(prior.disposition)}; not carried forward as a decision.</p>}
 <p><strong>Suggestion: </strong>{recommended==='further assessment'?'Investigate further — at least one answer is Yes.':recommended==='review low relevance'?'Review possible low relevance — both answers are No; confirm with evidence.':'More information needed — a response is missing or uncertain.'}</p>
 <SupportingEvidence {...{lens,topic,screening,catalogue,year,change}}/>
 {recommended!=='unresolved'&&<button className="secondary" disabled={recommended==='review low relevance'&&!canPropose(screening,'propose screened out')} onClick={()=>change({type:'disposition',topic,lens,value:recommended==='further assessment'?'further assessment':'propose screened out'})}>Use suggested {lens.toLowerCase()} outcome</button>}
 <label htmlFor={id+'-disposition'}>{lens} proposed screening outcome</label><select id={id+'-disposition'} value={screening.disposition} onChange={e=>change({type:'disposition',topic,lens,value:e.target.value as Disposition})}><option value="unresolved">Unresolved</option><option value="further assessment" disabled={!canPropose(screening,'further assessment')}>Identify for further assessment</option><option value="propose screened out" disabled={!canPropose(screening,'propose screened out')}>Propose as low relevance (review needed)</option></select>
 <p>{screening.evidence==='missing'?'Evidence incomplete. You can investigate further and collect evidence; low relevance and review submission remain blocked.':screening.disposition==='propose screened out'?'Low relevance is a proposal only; independent review is required.':'Preliminary support recorded; no materiality determination.'}</p><Status tone="warning">{outcomeLabel(screening.disposition)}</Status><DetailedAssessment lens={lens} topic={topic} screening={screening} profileRevision={profileRevision} change={change}/></div>;
}

function AssessmentSummary({fields}:{fields:AssessmentFields}){
 return <dl className="setup-facts"><div><dt>Significance</dt><dd>{fields.significance||'Not assessed'}</dd></div><div><dt>Likelihood</dt><dd>{fields.likelihood||'Not assessed'}</dd></div><div><dt>Context</dt><dd>{fields.context||'Missing'}</dd></div><div><dt>Consultation</dt><dd>{fields.consultation||'Missing'}</dd></div><div><dt>Rationale and evidence</dt><dd>{fields.rationale||'Missing'}</dd></div><div><dt>Proposed outcome</dt><dd>{fields.outcome||'Unresolved'}</dd></div></dl>;
}
function AssessmentHistory({events}:{events:AssessmentEvent[]}){
 return events.length>0?<details><summary>Assessment history ({events.length})</summary>{events.map((e,i)=><details key={i}><summary>Sample {e.status} · submitted plan r{e.planRevision} / profile r{e.profileRevision}</summary><p>Screening: {outcomeLabel(e.screeningOutcome)} · {e.evidence==='sample'?'sample evidence':'missing evidence'} · Answers: {e.answers.map(answerLabel).join(', ')}</p><EvidenceSummary note={e.evidenceNote} references={e.references}/><AssessmentSummary fields={e.fields}/>{e.note&&<p>Reviewer rationale: {e.note}</p>}</details>)}</details>:null;
}
function DetailedAssessment({lens,topic,screening,profileRevision,change}:{lens:Lens;topic:Topic;screening:Screening;profileRevision:number;change:(a:Parameters<typeof planTransition>[3])=>void}){
 const a=screening.assessment??emptyAssessment(),active=activeAssessment(screening,profileRevision),id=lens.toLowerCase()+'-detail',impact=lens==='Impact';
 const field=(field:keyof AssessmentFields,value:string)=>change({type:'assessment',topic,lens,field,value});
 const select=(f:keyof AssessmentFields,label:string,options:string[]) => <div><label htmlFor={id+'-'+f}>{lens} {label}</label><select id={id+'-'+f} value={a.fields[f]} onChange={e=>field(f,e.target.value)}><option value="">Choose an answer</option>{options.map(x=><option key={x}>{x}</option>)}</select></div>;
 const note=(f:keyof AssessmentFields,label:string,placeholder:string)=><div><label htmlFor={id+'-'+f}>{lens} {label}</label><textarea id={id+'-'+f} rows={3} maxLength={500} value={a.fields[f]} placeholder={placeholder} onChange={e=>field(f,e.target.value)}/></div>;
 return <details><summary>Detailed {lens.toLowerCase()} assessment{active?' · sample '+active.status:''}</summary>
 {screening.disposition==='unresolved'?<p>Choose a screening outcome first. Further assessment is available even before evidence is collected.</p>:<>
 <p>Use fictional notes only. These are prompts for judgment, not an approved scoring method.</p>
 <h4>Evidence reused from screening</h4><EvidenceSummary note={screening.evidenceNote} references={screening.references}/>
 {screening.evidence==='missing'&&<p>Add supporting explanation and references in the section above before requesting review; you can fill in this draft now.</p>}
 {select('significance',impact?'severity or scale':'financial significance',['low','moderate','high'])}
 {select('likelihood','likelihood',['unlikely','possible','likely','actual'])}
 {note('context',impact?'affected people, scope and reversibility':'time horizon, risk or opportunity',impact?'Example: affected workers, scale, ability to remedy':'Example: short, medium or long term; costs or revenue')}
 {note('consultation',impact?'stakeholder consultation':'finance consultation','Example: fictional people consulted and findings')}
 {note('rationale','evidence and rationale','Example: sample records and why they support the proposed outcome')}
 {select('outcome','proposed assessment outcome',['material','not material'])}
 {active&&<p><Status tone="warning">Sample {active.status}</Status>{active.note?' '+active.note:''}</p>}
 {!active&&a.active&&<p>Profile changed; previous review is historical. Revalidate the notes before requesting review.</p>}
 <button className="secondary" disabled={!assessmentReady(screening)||active?.status==='submitted'||active?.status==='confirmed'} onClick={()=>change({type:'submit-assessment',topic,lens})}>Request {lens.toLowerCase()} assessment review</button>
 <p className="field-hint">All answers, supporting explanation, linked references and assessment notes required. Changing any input reopens review; no confirmed result changes inventory or disclosure obligations.</p>
 </>}
 <AssessmentHistory events={a.history}/></details>;
}
export function MaterialityReview({plan,setup,role,access,onChange}:{plan:Plan;setup:Setup;role:Role;access:string;onChange:(p:Plan)=>void}){
 const [error,setError]=useState('');
 if(role!=='Reviewer'||access!=='Assigned')return <section className="panel"><h2>Materiality review</h2><p>Assigned independent reviewer only. No assessments available for this access scenario.</p></section>;
 const items=topics.flatMap(topic=>lenses.map(lens=>({topic,lens,screening:plan.facts.screenings[key(topic,lens)]}))).filter(x=>activeAssessment(x.screening,setup.revision)?.status==='submitted');
 return <section className="panel"><h2>Materiality review · FY{plan.facts.materialityYear}</h2><p>Review fictional submissions independently. A sample confirmation does not establish regulatory materiality, approval of a framework or permission to omit reporting.</p>
 {items.length===0?<p>No current assessment awaiting review.</p>:items.map(({topic,lens,screening})=>{const event=activeAssessment(screening,setup.revision)!;return <ReviewAssessmentCard key={key(topic,lens)+event.planRevision} {...{topic,lens,event}} decide={(decision,note)=>{try{onChange(planTransition(plan,setup,role,{type:'review-assessment',topic,lens,decision,note,submittedRevision:event.planRevision,access}));setError('');}catch(e){setError((e as Error).message);}}}/>;})}
 {error&&<p role="alert" className="feedback error">{error}</p>}</section>;
}
function ReviewAssessmentCard({topic,lens,event,decide}:{topic:Topic;lens:Lens;event:AssessmentEvent;decide:(d:'confirmed'|'returned',note:string)=>void}){
 const [note,setNote]=useState(''),id='review-'+key(topic,lens);
 return <div className="setup-option"><h3>{topic} / {lens}</h3><p>{outcomeLabel(event.screeningOutcome)} · sample supporting evidence · plan r{event.planRevision} / profile r{event.profileRevision}</p><ul>{questions[topic][lens].map((q,i)=><li key={q}>{q} — {answerLabel(event.answers[i])}</li>)}</ul><EvidenceSummary note={event.evidenceNote} references={event.references}/><AssessmentSummary fields={event.fields}/><label htmlFor={id}>Reviewer rationale — {topic} / {lens}</label><textarea id={id} rows={3} maxLength={500} value={note} onChange={e=>setNote(e.target.value)}/><div className="actions"><button disabled={!note.trim()} onClick={()=>decide('confirmed',note)}>Confirm sample outcome</button><button className="secondary" disabled={!note.trim()} onClick={()=>decide('returned',note)}>Return for changes</button></div></div>;
}

function EvidenceSummary({note,references}:{note:string;references:EvidenceReference[]}){
 return <div><p>{note||'No supporting explanation recorded.'}</p>{references.length?<ul>{references.map(r=><li key={r.id}>{r.title} · {r.type} · FY{r.year}</li>)}</ul>:<p>No evidence references linked.</p>}</div>;
}
function SupportingEvidence({lens,topic,screening,catalogue,year,change}:{lens:Lens;topic:Topic;screening:Screening;catalogue:EvidenceReference[];year:number;change:(a:Parameters<typeof planTransition>[3])=>void}){
 const [category,setCategory]=useState<EvidenceType>('Operational records'),[title,setTitle]=useState(''),[selected,setSelected]=useState('');
 const id=lens.toLowerCase()+'-support',available=catalogue.filter(r=>!screening.references.some(x=>x.id===r.id));
 return <div className="setup-option"><h4>{lens} supporting evidence</h4><p>Explain what supports your answers. Use only fictional notes and references; no documents are uploaded.</p>
 <label htmlFor={id+'-note'}>{lens} supporting explanation</label><textarea id={id+'-note'} rows={3} maxLength={500} value={screening.evidenceNote} placeholder="What records or observations support your answers?" onChange={e=>change({type:'evidence-note',topic,lens,value:e.target.value})}/>
 <p><Status tone="warning">{screening.evidence==='sample'?'Preliminary support recorded — unverified':'Supporting evidence incomplete'}</Status></p>
 {screening.references.length>0&&<ul className="plan-list">{screening.references.map(r=><li key={r.id}><strong>{r.title}</strong><p>{r.type} · FY{r.year} · {r.id}{r.year!==year?' · prior-period reference; revalidate relevance':''}</p><button className="secondary" onClick={()=>change({type:'link-evidence',topic,lens,id:r.id,linked:false})}>Remove {lens.toLowerCase()} reference {r.id}</button></li>)}</ul>}
 <label htmlFor={id+'-existing'}>{lens} existing reference</label><select id={id+'-existing'} value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Choose from sample evidence catalogue</option>{available.map(r=><option key={r.id} value={r.id}>{r.title} · FY{r.year}</option>)}</select>
 <button className="secondary" disabled={!available.some(r=>r.id===selected)} onClick={()=>{change({type:'link-evidence',topic,lens,id:selected,linked:true});setSelected('');}}>Link {lens.toLowerCase()} reference</button>
 <details><summary>Add a fictional evidence reference</summary><label htmlFor={id+'-category'}>{lens} evidence type</label><select id={id+'-category'} value={category} onChange={e=>setCategory(e.target.value as EvidenceType)}>{evidenceTypes.map(t=><option key={t}>{t}</option>)}</select>
 <label htmlFor={id+'-title'}>{lens} reference title</label><input id={id+'-title'} maxLength={120} value={title} onChange={e=>setTitle(e.target.value)} placeholder="Example: sample risk assessment"/><button className="secondary" disabled={!title.trim()} onClick={()=>{change({type:'add-evidence',topic,lens,category,title});setTitle('');}}>Add {lens.toLowerCase()} reference</button><p className="field-hint">This adds metadata only to the shared materiality catalogue, for reuse across topics, lenses and years. Actual uploads and cross-workflow evidence storage are not implemented.</p></details>
 </div>;
}
