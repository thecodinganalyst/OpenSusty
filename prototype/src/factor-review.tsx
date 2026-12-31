import {useState} from 'react';
import {Status} from './components';
import {compareEditions,decisionFor,editionKey,matchingFactors,reviewEdition,type CandidateRow,type CatalogueState,type Geography} from './factor-catalogue-model';
import type {Role} from './model';

export function FactorEditionReview({state,role,onChange,editionId}:{state:CatalogueState;role:Role;onChange:(next:CatalogueState)=>void;editionId:string}){
 const [error,setError]=useState('');
 const decision=decisionFor(state,editionId);
 const decide=(outcome:'Sample reviewed'|'Sample rejected')=>{try{onChange(reviewEdition(state,role,editionId,outcome));setError('');}catch(e){setError((e as Error).message);}};
 return <div>{decision?<><p><Status tone={decision.outcome==='Sample reviewed'?'success':'danger'}>{decision.outcome}</Status> · {decision.reviewer}</p><p>{decision.rationale}</p></>:role==='Reviewer'?<div className="actions"><button onClick={()=>decide('Sample reviewed')}>Approve sample review</button><button className="secondary" onClick={()=>decide('Sample rejected')}>Reject sample edition</button></div>:<p>Awaiting sample reviewer decision.</p>}
  <p>Sample review never authorizes production use or enables calculations.</p>{error&&<p role="alert">{error}</p>}</div>;
}
export function FactorComparison({state}:{state:CatalogueState}){
 const [from,setFrom]=useState('');const [to,setTo]=useState('');
 const before=state.editions.find(e=>editionKey(e)===from);
 const after=state.editions.find(e=>editionKey(e)===to&&e.source===before?.source&&editionKey(e)!==from);
 const differences=before&&after?compareEditions(before,after):null;
 const describe=(r:CandidateRow|undefined)=>r? r.activity+' · '+r.method+' · '+r.value+' '+r.unit:'—';
 const label=(e:CatalogueState['editions'][number])=>e.source+' · '+e.version+' / '+e.year+' / '+e.geography;
 return <section className="panel"><h2>Compare editions</h2><p>Compare two imported releases of the same publisher. Record IDs match case-insensitively; changes never revise an older edition.</p>
  <label htmlFor="factor-compare-from">Earlier edition</label><select id="factor-compare-from" value={from} onChange={e=>{setFrom(e.target.value);setTo('');}}><option value="">Select edition</option>{state.editions.map(e=><option key={editionKey(e)} value={editionKey(e)}>{label(e)}</option>)}</select>
  <label htmlFor="factor-compare-to">Comparison edition</label><select id="factor-compare-to" value={to} disabled={!before} onChange={e=>setTo(e.target.value)}><option value="">Select edition</option>{state.editions.filter(e=>e.source===before?.source&&editionKey(e)!==from).map(e=><option key={editionKey(e)} value={editionKey(e)}>{label(e)}</option>)}</select>
  {differences&&before&&after&&<><p>{before.year!==after.year||before.geography!==after.geography?'Effective year or geography differs; these editions are not interchangeable.':'Same effective year and geography.'}</p>
  <div className="table-wrap"><table aria-label="Edition comparison"><thead><tr><th>Record</th><th>Change</th><th>Earlier</th><th>Comparison</th></tr></thead><tbody>{differences.map(d=><tr key={d.id}><td>{d.id}</td><td>{d.change}</td><td>{describe(d.before)}</td><td>{describe(d.after)}</td></tr>)}</tbody></table></div></>}
 </section>;
}
export function FactorMatch({state}:{state:CatalogueState}){
 const [activity,setActivity]=useState<CandidateRow['activity']>('Electricity');const [geography,setGeography]=useState<Geography>('SG');const [year,setYear]=useState('2026');
 const valid=/^\d{4}$/.test(year)&&Number(year)>=1900&&Number(year)<=2100;
 const matches=valid?matchingFactors(state,activity,geography,Number(year)):[];
 return <section className="panel"><h2>Find matching factors</h2><p>Illustrative search only. Exact activity, geography and effective year; only sample-reviewed candidates appear. No automatic fallback, ranking or calculation selection.</p>
  <label htmlFor="factor-match-activity">Activity</label><select id="factor-match-activity" value={activity} onChange={e=>setActivity(e.target.value as CandidateRow['activity'])}><option>Electricity</option><option>Stationary diesel</option></select>
  <label htmlFor="factor-match-geo">Geography</label><select id="factor-match-geo" value={geography} onChange={e=>setGeography(e.target.value as Geography)}><option value="SG">Singapore (fictional)</option><option value="GB">United Kingdom (fictional)</option></select>
  <label htmlFor="factor-match-year">Effective reporting year</label><input id="factor-match-year" inputMode="numeric" maxLength={4} value={year} onChange={e=>setYear(e.target.value)}/>
  <p role="status">{!valid?'Enter a valid four-digit year.':matches.length===0?'No sample-reviewed exact match.':matches.length+' sample-reviewed exact match(es); still blocked for calculations.'}</p>
  {matches.length>0&&<div className="table-wrap"><table aria-label="Matching sample factors"><thead><tr><th>Source / edition</th><th>Record</th><th>Value / unit</th></tr></thead><tbody>{matches.map(({edition,row})=><tr key={editionKey(edition)+row.id}><td>{edition.source} · {edition.version}</td><td>{row.id}</td><td>{row.value} {row.unit}</td></tr>)}</tbody></table></div>}
 </section>;
}
