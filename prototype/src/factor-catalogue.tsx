import {useState} from 'react';
import {Status} from './components';
import {factors} from './emissions-model';
import {editionKey,imported,importEdition,previewEdition,sourcePacks,type CatalogueState,type Edition} from './factor-catalogue-model';
import type {Role} from './model';
import {FactorFileIntake} from './factor-file-intake';
import {FactorComparison,FactorEditionReview,FactorMatch} from './factor-review';

const factorSections=[
 {id:'calculation',label:'Calculation factors'},
 {id:'sources',label:'Source register'},
 {id:'source-import',label:'Import source edition',coordinatorOnly:true},
 {id:'file-import',label:'Import spreadsheet',coordinatorOnly:true},
 {id:'history',label:'Edition history'},
 {id:'compare',label:'Compare editions'},
 {id:'match',label:'Find matching factors'},
] as const;
type FactorSection=typeof factorSections[number]['id'];

function EditionDetails({edition}:{edition:Edition}){
 return <><dl className="setup-facts"><div><dt>Source</dt><dd>{edition.source}</dd></div><div><dt>Edition / effective year</dt><dd>{edition.version} / {edition.year}</dd></div><div><dt>Geography</dt><dd>{edition.geography} (fictional)</dd></div><div><dt>Provenance</dt><dd>{edition.provenance}</dd></div><div><dt>Rights</dt><dd>{edition.rights}</dd></div></dl>
 <div className="table-wrap"><table aria-label={'Factors for '+edition.source+' '+edition.version}><thead><tr><th>Record / activity</th><th>Method</th><th>Value / unit</th></tr></thead><tbody>{edition.rows.map(r=><tr key={r.id}><td>{r.id} / {r.activity}</td><td>{r.method}</td><td>{r.value} {r.unit}</td></tr>)}</tbody></table></div><p><Status tone="warning">{edition.status==='Pending review — blocked'?'Calculation blocked':edition.status}</Status> Not selectable for any calculation.</p></>;
}
export function FactorCatalogue({state,role,onChange}:{state:CatalogueState;role:Role;onChange:(state:CatalogueState)=>void}){
 const [key,setKey]=useState(editionKey(sourcePacks[0]));
 const [preview,setPreview]=useState<Edition|null>(null);
 const [message,setMessage]=useState('');
 const [error,setError]=useState('');
 const edit=role==='Coordinator';
 const [section,setSection]=useState<FactorSection>('calculation');
 const sections=factorSections.filter(item=>!('coordinatorOnly' in item)||edit);
 const active=sections.some(item=>item.id===section)?section:'calculation';
 return <div className="planning">
  <div className="notice"><div><strong>Prototype factor library</strong><p>Manage independent source editions. Only the existing fictional calculation fixtures are usable; newly imported samples remain blocked pending rights and methodology review. No external downloads or production use.</p></div><Status tone="warning">Synthetic only</Status></div>
  <nav className="factor-section-navigation" aria-label="Emission factor sections">
   <div className="plan-nav factor-section-buttons">{sections.map(item=><button key={item.id} className={active===item.id?'':'secondary'} aria-pressed={active===item.id} aria-controls={'factor-section-'+item.id} onClick={()=>setSection(item.id)}>{item.label}</button>)}</div>
   <div className="factor-section-select"><label htmlFor="factor-section-menu">Emission factor section</label><select id="factor-section-menu" value={active} onChange={e=>setSection(e.target.value as FactorSection)}>{sections.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}</select></div>
  </nav>
  <div className="factor-section" id="factor-section-calculation" hidden={active!=='calculation'}>
  <section className="panel"><h2>Existing calculation factors</h2><p>Fictional walkthrough values only, not Singapore factors. Calculations retain their original factor version.</p>{factors.map(f=><div className="setup-option" key={f.id}><h3>{f.label}</h3><Status tone={f.value===null?'danger':'info'}>{f.rights}</Status><dl className="setup-facts"><div><dt>Record / version</dt><dd>{f.id} / {f.version}</dd></div><div><dt>Value / unit</dt><dd>{f.value===null?'Unavailable':f.value+' '+f.unit}</dd></div><div><dt>Dataset / year</dt><dd>{f.value===null?'Not verified':'OpenSusty fictional fixture / FY2026'}</dd></div><div><dt>Usage</dt><dd>{f.value===null?'Blocked pending rights review':'Prototype only; not production-approved'}</dd></div></dl></div>)}</section>
  </div>
  <div className="factor-section" id="factor-section-sources" hidden={active!=='sources'}>
  <section className="panel"><h2>Singapore source register</h2><p>Research references only. No external values or live import connectors are exposed here.</p>
  <div className="setup-option"><h3>Energy Market Authority — historical grid dataset</h3><p>2005–2020 · historical candidate, not for current reporting years. Hosted use and methodology gates remain separate.</p><Status tone="warning">Reference only</Status></div>
  <div className="setup-option"><h3>Energy Market Authority — Singapore Energy Statistics</h3><p>Current edition research: exact artifact, rights and method must be cleared before integration.</p><Status tone="warning">Reference only</Status></div>
  <div className="setup-option"><h3>Singapore Emission Factors Registry</h3><p>Deferred; no acquisition, copying or permission enquiry.</p><Status tone="danger">Blocked</Status></div></section>
  </div>
  {edit&&<div className="factor-section" id="factor-section-source-import" hidden={active!=='source-import'}>
  <section className="panel"><h2>Import source edition</h2>
  <p>Select a bundled fictional publisher release to preview its rows and register an immutable candidate edition.</p>
   <label htmlFor="factor-source-edition">Source edition</label><select id="factor-source-edition" value={key} onChange={e=>{setKey(e.target.value);setPreview(null);setMessage('');setError('');}}>{sourcePacks.map(e=><option key={editionKey(e)} value={editionKey(e)}>{e.source} · {e.version} (FY{e.year}){imported(state,e)?' · imported':''}</option>)}</select>
   <button className="secondary" onClick={()=>{try{setPreview(previewEdition(key));setError('');setMessage('');}catch(e){setError((e as Error).message);}}}>Preview edition</button>
   {preview&&<div className="setup-option"><h3>Import preview</h3><EditionDetails edition={preview}/><button disabled={imported(state,preview)} onClick={()=>{try{onChange(importEdition(state,role,editionKey(preview)));setPreview(null);setMessage('Candidate edition imported. Previous editions and calculations unchanged.');setError('');}catch(e){setError((e as Error).message);}}}>Import candidate edition</button>{imported(state,preview)&&<p>Already imported; duplicate blocked.</p>}</div>}
   {message&&<p role="status">{message}</p>}{error&&<p role="alert">{error}</p>}
  </section>
  </div>}
  {edit&&<div className="factor-section" id="factor-section-file-import" hidden={active!=='file-import'}>
  <FactorFileIntake state={state} role={role} onChange={onChange} details={edition=><EditionDetails edition={edition}/>}/>
  </div>}
  <div className="factor-section" id="factor-section-history" hidden={active!=='history'}>
  <section className="panel"><h2>Imported edition history</h2><p>{state.editions.length} imported candidate editions. A newer release does not replace an older one or change any reporting-year selection.</p>{state.editions.map(e=><div className="setup-option" key={editionKey(e)}><h3>{e.source} · {e.version}</h3><EditionDetails edition={e}/><FactorEditionReview state={state} role={role} onChange={onChange} editionId={editionKey(e)}/></div>)}</section>
  </div>
  <div className="factor-section" id="factor-section-compare" hidden={active!=='compare'}><FactorComparison state={state}/></div>
  <div className="factor-section" id="factor-section-match" hidden={active!=='match'}><FactorMatch state={state}/></div>
 </div>;
}
