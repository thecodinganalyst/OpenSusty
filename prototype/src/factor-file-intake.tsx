import {useRef,useState,type ReactNode} from 'react';
import {columns,defaultMapping,MAX_FILE_BYTES,readSheet,type Column,type Mapping,type Sheet} from './factor-file';
import {demoSources,importFile,imported,previewFile,type CatalogueState,type Edition,type FileMetadata,type Geography} from './factor-catalogue-model';
import type {Role} from './model';

const example='id,activity,method,unit,value\ngrid,Electricity,location,kgCO₂e/kWh,0.44\n';
const baseMeta:FileMetadata={source:demoSources[0],version:'2026.3',year:'2026',geography:'SG'};
export function FactorFileIntake({state,role,onChange,details}:{state:CatalogueState;role:Role;onChange:(next:CatalogueState)=>void;details:(edition:Edition)=>ReactNode}){
 const [synthetic,setSynthetic]=useState(false);
 const [sheet,setSheet]=useState<Sheet|null>(null);
 const [mapping,setMapping]=useState<Mapping>({id:'',activity:'',method:'',unit:'',value:''});
 const [meta,setMeta]=useState(baseMeta);
 const [preview,setPreview]=useState<Edition|null>(null);
 const [error,setError]=useState('');
 const [message,setMessage]=useState('');
 const sequence=useRef(0);
 const invalidate=()=>{setPreview(null);setError('');setMessage('');};
 const loadContents=(contents:string,separator:','|'\t')=>{
  const next=readSheet(contents,separator);setSheet(next);setMapping(defaultMapping(next));invalidate();
 };
 const chooseFile=async(file:File|undefined)=>{
  const ticket=++sequence.current;setSheet(null);invalidate();
  if(!file)return;
  try{
   if(!synthetic)throw Error('Confirm fictional data before selecting a file.');
   const ext=file.name.toLowerCase().split('.').at(-1);
   if(ext!=='csv'&&ext!=='tsv')throw Error('Save Excel as UTF-8 CSV or TSV first. Native workbook files are not supported.');
   if(file.size>MAX_FILE_BYTES)throw Error('File exceeds 64 KiB.');
   const contents=await file.text();
   if(ticket!==sequence.current)return;
   loadContents(contents,ext==='tsv'?'\t':',');
  }catch(e){if(ticket===sequence.current)setError((e as Error).message);}
 };
 const changeMeta=(patch:Partial<FileMetadata>)=>{setMeta(prev=>({...prev,...patch}));invalidate();};
 const changeMapping=(field:Column,value:string)=>{setMapping(prev=>({...prev,[field]:value}));invalidate();};
 if(role!=='Coordinator')return null;
 return <section className="panel"><h2>Import local spreadsheet</h2>
  <p>Use a fictional UTF-8 CSV or TSV (including Excel exports), up to 64 KiB and 100 rows. Files stay in this browser session; do not use real, confidential or licensed datasets. No native XLSX support.</p>
  <label className="check"><input type="checkbox" checked={synthetic} onChange={e=>{sequence.current++;setSynthetic(e.target.checked);setSheet(null);invalidate();}}/>I confirm the file contains fictional sample data only</label>
  <div className="actions"><button className="secondary" disabled={!synthetic} onClick={()=>{sequence.current++;loadContents(example,',');}}>Load fictional example</button></div>
  {synthetic&&<><label htmlFor="factor-file-input">Choose local CSV or TSV</label><input id="factor-file-input" type="file" accept=".csv,.tsv" onChange={e=>{const file=e.target.files?.[0];void chooseFile(file);e.target.value='';}}/></>}
  {sheet&&synthetic&&<div className="setup-option"><h3>Map spreadsheet columns</h3><p>{sheet.rows.length} data rows. Map each required field; extra columns are ignored.</p>
   {columns.map(c=><div key={c}><label htmlFor={'factor-map-'+c}>{'Map '+c}</label><select id={'factor-map-'+c} value={mapping[c]} onChange={e=>changeMapping(c,e.target.value)}><option value="">Select column</option>{sheet.headers.map(h=><option key={h} value={h}>{h}</option>)}</select></div>)}
   <h3>Edition metadata</h3>
   <label htmlFor="file-source">Fictional publisher</label><select id="file-source" value={meta.source} onChange={e=>changeMeta({source:e.target.value})}>{demoSources.map(s=><option key={s}>{s}</option>)}</select>
   <label htmlFor="file-edition">Edition identifier</label><input id="file-edition" maxLength={40} value={meta.version} onChange={e=>changeMeta({version:e.target.value})}/>
   <label htmlFor="file-year">Effective year</label><input id="file-year" inputMode="numeric" maxLength={4} value={meta.year} onChange={e=>changeMeta({year:e.target.value})}/>
   <label htmlFor="file-geography">Illustrative geography</label><select id="file-geography" value={meta.geography} onChange={e=>changeMeta({geography:e.target.value as Geography})}><option value="SG">Singapore (fictional)</option><option value="GB">United Kingdom (fictional)</option></select>
   <button className="secondary" onClick={()=>{try{setPreview(previewFile(sheet,mapping,meta,synthetic));setError('');setMessage('');}catch(e){setPreview(null);setError((e as Error).message);}}}>Validate and preview spreadsheet</button>
   {preview&&<div className="setup-option"><h3>Validated spreadsheet preview</h3>{details(preview)}<button disabled={imported(state,preview)} onClick={()=>{try{onChange(importFile(state,role,sheet,mapping,meta,synthetic));setPreview(null);setMessage('Local candidate imported; calculations unchanged.');}catch(e){setError((e as Error).message);}}}>Import validated spreadsheet</button>{imported(state,preview)&&<p>Already imported; duplicate blocked.</p>}</div>}
  </div>}
  {error&&<p role="alert">{error}</p>}{message&&<p role="status">{message}</p>}
 </section>;
}
