import {useRef,useState} from 'react';
import {Status} from './components';
import {refrigerationEquipmentOptions,refrigerantRecordOptions,refrigerationSummary,refrigerationEvidenceChecklist,blankRefrigeration,entityOwnershipOptions,entityControlOptions,facilityKindOptions,facilityArrangementOptions,sourceTypes,sourceAt,boundaryCurrent,boundaryGaps,proposedTasks,type BoundaryAction,type BoundaryState,type BoundaryContext,type BoundarySnapshot,type Entity,type Facility,type Source} from './boundary-model';
type Props={state:BoundaryState;change:(a:BoundaryAction)=>void};
const blankEntity:Omit<Entity,'id'>={name:'',jurisdiction:'Singapore',ownership:'Unknown',control:'Unknown'};
const blankFacility:Omit<Facility,'id'>={entityId:'',name:'',location:'Singapore',kind:'Unknown',arrangement:'Unknown'};
export function OrganisationRegister({state,change}:Props){
 const [entityId,setEntityId]=useState(''),[entity,setEntity]=useState(blankEntity),[facilityId,setFacilityId]=useState(''),[facility,setFacility]=useState(blankFacility);
 const facilityForm=useRef<HTMLDetailsElement>(null),facilityName=useRef<HTMLInputElement>(null);
 // A single entity is unambiguous. With multiple entities require an explicit parent or use its Add facility action.
 const parentId=facility.entityId||(state.facts.entities.length===1?state.facts.entities[0].id:'');
 const missing=[...(!state.facts.entities.some(e=>e.id===parentId)?['legal entity']:[]),...(!facility.name.trim()?['facility name']:[]),...(!facility.location.trim()?['location']:[])];
 const showFacilityForm=()=>{if(facilityForm.current)facilityForm.current.open=true;facilityName.current?.focus();};
 const startFacility=(id:string)=>{setFacilityId('');setFacility({...blankFacility,entityId:id});showFacilityForm();};
 const editEntity=(id:string)=>{setEntityId(id);const e=state.facts.entities.find(x=>x.id===id);setEntity(e?{name:e.name,jurisdiction:e.jurisdiction,ownership:e.ownership,control:e.control}:{...blankEntity});};
 const editFacility=(id:string)=>{setFacilityId(id);const f=state.facts.facilities.find(x=>x.id===id);setFacility(f?{entityId:f.entityId,name:f.name,location:f.location,kind:f.kind,arrangement:f.arrangement}:{...blankFacility});};
 return <section className="panel boundary-register"><h2>Organisation structure</h2><p>Maintain fictional legal entities and facilities here. The reporting plan reuses this register; adding or editing a record does not automatically include it in the inventory.</p>
 <h3>Legal entities</h3><ul className="plan-list">{state.facts.entities.map(e=><li key={e.id}><strong>{e.name}</strong><p>{e.jurisdiction} · Ownership: {e.ownership} · Control: {e.control}</p><button className="secondary" onClick={()=>editEntity(e.id)}>Edit entity {e.id}</button> <button className="secondary" onClick={()=>startFacility(e.id)}>Add facility for {e.name}</button></li>)}</ul>
 <details open><summary>{entityId?'Edit legal entity':'Add legal entity'}</summary>
 {(['name','jurisdiction'] as const).map(k=><div key={k}><label htmlFor={'entity-'+k}>Entity {k}</label><input id={'entity-'+k} maxLength={120} value={entity[k]} onChange={e=>setEntity({...entity,[k]:e.target.value})}/></div>)}
 <label htmlFor="entity-ownership">Entity ownership</label><select id="entity-ownership" value={entity.ownership} onChange={e=>setEntity({...entity,ownership:e.target.value as Entity['ownership']})}>{entityOwnershipOptions.map(v=><option key={v}>{v}</option>)}</select>
 <label htmlFor="entity-control">Entity control</label><select id="entity-control" value={entity.control} onChange={e=>setEntity({...entity,control:e.target.value as Entity['control']})}>{entityControlOptions.map(v=><option key={v}>{v}</option>)}</select>
 <p className="field-hint">Ownership and control are separate facts. These selections are preliminary; exact ownership percentages and documented control evidence still require review.</p>
 <button disabled={!entity.name.trim()||!entity.jurisdiction.trim()} onClick={()=>{change({type:'entity',entity,id:entityId||undefined});editEntity('');}}>Save entity</button>{entityId&&<button className="secondary" onClick={()=>editEntity('')}>Cancel entity edit</button>}</details>
 <h3>Facilities</h3><p>Each facility belongs to a legal entity. Add as many sites as needed, then select which to include in each annual reporting boundary.</p><ul className="plan-list">{state.facts.facilities.map(f=><li key={f.id}><strong>{f.name}</strong><p>{state.facts.entities.find(e=>e.id===f.entityId)?.name} · {f.location} · {f.kind} · {f.arrangement}</p><button className="secondary" onClick={()=>{editFacility(f.id);showFacilityForm();}}>Edit facility {f.id}</button></li>)}</ul>
 <details open ref={facilityForm}><summary>{facilityId?'Edit facility':'Add facility'}</summary>
 <label htmlFor="facility-entity">Facility legal entity</label><select id="facility-entity" value={parentId} required aria-describedby="facility-required" onChange={e=>setFacility({...facility,entityId:e.target.value})}><option value="" disabled>Choose legal entity</option>{state.facts.entities.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select>
 {(['name','location'] as const).map(k=><div key={k}><label htmlFor={'facility-'+k}>Facility {k}</label><input id={'facility-'+k} maxLength={120} required aria-describedby="facility-required" ref={k==='name'?facilityName:undefined} value={facility[k]} onChange={e=>setFacility({...facility,[k]:e.target.value})}/></div>)}
 <label htmlFor="facility-kind">Facility kind</label><select id="facility-kind" value={facility.kind} onChange={e=>setFacility({...facility,kind:e.target.value as Facility['kind']})}>{facilityKindOptions.map(v=><option key={v}>{v}</option>)}</select>
 <label htmlFor="facility-arrangement">Facility arrangement</label><select id="facility-arrangement" value={facility.arrangement} onChange={e=>setFacility({...facility,arrangement:e.target.value as Facility['arrangement']})}>{facilityArrangementOptions.map(v=><option key={v}>{v}</option>)}</select>
 <p className="field-hint">Select Unknown if unsure. Facility arrangement alone does not determine emission scope or inclusion.</p>
 <p id="facility-required" className="field-hint" aria-live="polite">{missing.length?'Required before saving: '+missing.join(', ')+'.':'Ready to save. Facility kind and arrangement can remain Unknown.'}</p>
 <button disabled={missing.length>0} onClick={()=>{change({type:'facility',facility:{...facility,entityId:parentId},id:facilityId||undefined});editFacility('');}}>Save facility</button>{facilityId&&<button className="secondary" onClick={()=>editFacility('')}>Cancel facility edit</button>}</details>
 </section>;
}
function SnapshotSummary({snapshot}:{snapshot:BoundarySnapshot}){
 return <div><p>FY{snapshot.year} · boundary r{snapshot.revision} · profile r{snapshot.context.profileRevision} · {snapshot.context.control} · {snapshot.context.framework}</p><p>Rationale: {snapshot.facts.rationale||'Missing'}</p><ul>{snapshot.facts.entities.map(e=><li key={e.id}>{e.name} · {e.jurisdiction} · Ownership: {e.ownership} · Control: {e.control}</li>)}</ul><ul>{snapshot.facts.facilities.map(f=><li key={f.id}><strong>{f.name}</strong> · {snapshot.facts.entities.find(e=>e.id===f.entityId)?.name} · {f.location} · {f.kind} · {f.arrangement} · {snapshot.facts.included.includes(f.id)?'Proposed included':'Not selected / unresolved'}<ul>{sourceTypes.map(t=>{const s=sourceAt(snapshot.facts,f.id,t.id);return <li key={t.id}>{s.label} — {s.answer}; {s.owner||'Unassigned'}; {s.frequency}; {s.note||'No note'}{t.id==='refrigerants'&&s.answer==='yes'&&<p>{refrigerationSummary(s)} (preliminary)</p>}</li>})}</ul></li>)}</ul></div>;
}
export function BoundaryPlanner({state,change,context}:{state:BoundaryState;change:(a:BoundaryAction)=>void;context:BoundaryContext}){
 const [site,setSite]=useState('F1');
 const facility=state.facts.facilities.find(f=>f.id===site)??state.facts.facilities[0];
 const prior=state.history.at(-1),current=boundaryCurrent(state,context);
 return <div className="boundary-register"><h3>Annual boundary review · FY{state.year}</h3><p>Choose facilities proposed for inclusion. Unselected facilities remain unresolved, not excluded. Validate ownership, control and all applicable activities; scope labels below are provisional.</p>
 <label htmlFor="boundary-rationale">Boundary approach rationale</label><textarea id="boundary-rationale" rows={3} maxLength={500} value={state.facts.rationale} onChange={e=>change({type:'rationale',value:e.target.value})} placeholder="Fictional consolidation basis and evidence"/>
 {state.facts.facilities.map(f=><div key={f.id}><label className="check"><input type="checkbox" checked={state.facts.included.includes(f.id)} onChange={e=>change({type:'include',id:f.id,included:e.target.checked})}/>Propose inclusion — {f.name}</label>{prior&&<p className="field-hint">FY{prior.year}: {prior.facts.included.includes(f.id)?'proposed included':'not selected'}</p>}</div>)}
 <h3>Identify potential emission sources</h3><p>Answer based on activities and equipment that may contribute to emissions. Yes identifies a source to investigate, not confirmed emissions. Collection establishes what occurred during the year; calculation and review follow separately.</p><label htmlFor="boundary-site">Facility to screen</label><select id="boundary-site" value={facility?.id??''} onChange={e=>setSite(e.target.value)}>{state.facts.facilities.map(f=><option value={f.id} key={f.id}>{f.name}</option>)}</select>
 {facility&&<div>{sourceTypes.map(t=>{const v=sourceAt(state.facts,facility.id,t.id),key=facility.id+'-'+t.id,patch=(patch:Partial<Source>)=>change({type:'source',facility:facility.id,source:t.id,patch});
 return <div className="setup-option" key={key}><label htmlFor={key+'-answer'}>{t.question}</label><select id={key+'-answer'} value={v.answer} onChange={e=>patch({answer:e.target.value as Source['answer']})}><option value="unknown">Not sure / not assessed</option><option value="yes">Yes</option><option value="no">No — proposed only</option></select>
 {prior&&<p className="field-hint">FY{prior.year}: {sourceAt(prior.facts,facility.id,t.id).answer} (reference only)</p>}
 {v.answer==='yes'&&<><p>{t.scope} · {t.unit} · {t.supported?'Candidate collection method; verify':'Method / category research needed'}</p>
 {t.id==='refrigerants'&&(()=>{const r=v.refrigeration??blankRefrigeration();return <div>
 <p className="field-hint">Including a pantry fridge or office air-conditioning is appropriate even without a known leak. Electricity is screened separately. Landlord-controlled cooling requires boundary assessment.</p>
 <fieldset><legend>Equipment types (select all that apply)</legend>{refrigerationEquipmentOptions.map(e=><label className="check" key={e}><input type="checkbox" checked={r.equipment.includes(e)} onChange={ev=>patch({refrigeration:{...r,equipment:ev.target.checked?[...r.equipment,e]:r.equipment.filter(x=>x!==e)}})}/>{e}</label>)}</fieldset>
 {r.equipment.length===0&&<p className="field-hint">No equipment types identified yet — investigate.</p>}
 <label htmlFor={key+'-records'}>Were refrigerant leaks or top-ups recorded during this reporting year?</label>
 <select id={key+'-records'} value={r.records} onChange={e=>patch({refrigeration:{...r,records:e.target.value as typeof r.records}})}>{refrigerantRecordOptions.map(o=><option key={o}>{o}</option>)}</select>
 <p className="field-hint">Preliminary information only. No recorded leak or top-up does not prove zero emissions; a top-up does not establish the amount leaked. Collect evidence and verify the boundary and method.</p>
 </div>})()}
 <label htmlFor={key+'-label'}>Source name — {t.label}</label><input id={key+'-label'} value={v.label} maxLength={120} onChange={e=>patch({label:e.target.value})}/><label htmlFor={key+'-owner'}>Data owner — {t.label}</label><input id={key+'-owner'} value={v.owner} maxLength={120} onChange={e=>patch({owner:e.target.value})}/><label htmlFor={key+'-frequency'}>Collection frequency — {t.label}</label><select id={key+'-frequency'} value={v.frequency} onChange={e=>patch({frequency:e.target.value as Source['frequency']})}><option>Monthly</option><option>Quarterly</option><option>Annual</option></select></>}
 {v.answer!=='unknown'&&<><label htmlFor={key+'-note'}>Supporting note — {t.label}</label><textarea id={key+'-note'} rows={2} maxLength={500} value={v.note} onChange={e=>patch({note:e.target.value})}/></>}
 </div>})}</div>}
 <p>{boundaryGaps(state).length} activities uncertain at proposed facilities; {state.facts.facilities.length-state.facts.included.length} facilities not selected. No answer establishes an approved exclusion.</p>
 <button disabled={!state.facts.included.length||context.control==='unknown'||!state.facts.rationale.trim()||current} onClick={()=>change({type:'snapshot'})}>Record boundary and source proposal</button>
 <p><Status tone="warning">{current?'Current sample proposal — review required':state.review?'Proposal reopened — record again':'Draft — no proposal recorded'}</Status></p>
 <ProposedTasks state={state} context={context}/>
 <p>Annual rollover retains entity and facility configuration and source settings, but requires fresh inclusion, control and activity decisions. The rest of the application still uses its separate FY2026 fixture.</p>
 <button className="secondary" onClick={()=>change({type:'next-year'})}>Start FY{state.year+1} boundary review</button>
 {state.reviewHistory.length>0&&<details><summary>Recorded boundary proposals ({state.reviewHistory.length})</summary>{state.reviewHistory.map((h,i)=><details key={i}><summary>FY{h.year} · proposal r{h.revision}</summary><SnapshotSummary snapshot={h}/></details>)}</details>}
 {state.history.length>0&&<details><summary>Past boundary years ({state.history.length})</summary>{state.history.map(h=><details key={h.year}><summary>FY{h.year} · archived working draft</summary><SnapshotSummary snapshot={h}/></details>)}</details>}
 </div>;
}
export function ProposedTasks({state,context}:{state:BoundaryState;context:BoundaryContext}){
 const tasks=proposedTasks(state,context);
 return <section className="panel boundary-register"><h3>Proposed collection tasks · FY{state.year}</h3><p>Planning suggestions only; not assigned requests, approved records or calculations. Record a current boundary proposal to regenerate this list.</p>{tasks.length===0?<p>No current proposed tasks.</p>:<ul className="plan-list">{tasks.map(t=><li key={t.id}><strong>{t.label}</strong><p>{t.facility} · {t.scope} · {t.unit} · {t.frequency} · {t.owner}</p>{t.refrigeration&&<div><p>Preliminary screening: {t.refrigeration}</p><p>Suggested evidence to collect (not a calculation or assigned request):</p><ul>{refrigerationEvidenceChecklist.map(e=><li key={e}>{e}</li>)}</ul><p className="field-hint">Verify control, reporting-year events and applicable method. Missing records are unresolved, not zero.</p></div>}<Status tone="warning">{t.kind}</Status></li>)}</ul>}</section>;
}
