import {describe,expect,it} from 'vitest';
import {defaultMapping,mappedRows,readSheet} from './factor-file';
import {compareEditions,decisionFor,demoSources,editionKey,importEdition,importFile,initialFactorCatalogue,matchingFactors,previewFile,reviewEdition,sourcePacks,type FileMetadata} from './factor-catalogue-model';
import {calculate} from './emissions-model';
import {initialRecord} from './model';
const csv='id,activity,method,unit,value\nGrid,Electricity,location,kgCO₂e/kWh,0.44\n';
const meta:FileMetadata={source:demoSources[0],version:'2026.3',year:'2026',geography:'SG'};
const preview=(input:string,metadata=meta,confirmed=true)=>{const sheet=readSheet(input,',');return previewFile(sheet,defaultMapping(sheet),metadata,confirmed);};
describe('bounded fictional spreadsheet intake',()=>{
 it('supports quotes, escaped quotes, BOM, CRLF and Excel TSV column mapping',()=>{
  expect(readSheet('\uFEFFid,label\r\n"one","a, ""b"""\r\n',',')).toEqual({headers:['id','label'],rows:[['one','a, "b"']]});
  const sheet=readSheet('Name\tActivity name\tMode\tMeasure\tNumber\tUnused\nx\tElectricity\tlocation\tkgCO₂e/kWh\t0.5\tignored','\t');
  const mapping={id:'Name',activity:'Activity name',method:'Mode',unit:'Measure',value:'Number'};
  expect(previewFile(sheet,mapping,meta,true).rows[0].value).toBe(0.5);
  expect(()=>mappedRows(sheet,{...mapping,id:'Mode'})).toThrow(/distinct/);
 });
 it.each(['id,id\n1,2','id,other\n1','id,other\n"1,2','id,other\n"1"x,2','id,other\n1,"2" trailing','id,other\n','id,other\n1,'+'x'.repeat(201),'id\n'+Array.from({length:101},(_,i)=>i).join('\n'),'id\n'+'x'.repeat(65536)])('rejects malformed or oversized input %#',input=>expect(()=>readSheet(input,',')).toThrow());
 it('requires fictional declaration and valid metadata',()=>{
  expect(()=>preview(csv,meta,false)).toThrow(/fictional/);
  expect(()=>preview(csv,{...meta,year:'2026.5'})).toThrow(/year/);
  expect(()=>preview(csv,{...meta,year:'0000'})).toThrow(/year/);
  expect(()=>preview(csv,{...meta,source:'EMA'})).toThrow(/source/);
 });
 it.each(['','NaN','Infinity','-1','0x1','1e3','1,000','=1+1'])('rejects invalid factor text %s',value=>expect(()=>preview(csv.replace('0.44','"'+value+'"'))).toThrow());
 it('preserves explicit zero and blocks duplicate IDs or mismatched method and unit',()=>{
  expect(preview(csv.replace('0.44','0')).rows[0].value).toBe(0);
  expect(()=>preview(csv+'grid,Electricity,location,kgCO₂e/kWh,0.1\n')).toThrow(/duplicate/);
  expect(()=>preview(csv.replace('kgCO₂e/kWh','kgCO₂e/L'))).toThrow(/incompatible/);
  expect(()=>preview(csv.replace('location','fuel'))).toThrow(/incompatible/);
 });
 it('imports committed preview safely, prevents duplicate and role violations',()=>{
  const sheet=readSheet(csv,','),map=defaultMapping(sheet),initial=initialFactorCatalogue();
  const state=importFile(initial,'Coordinator',sheet,map,meta,true);
  expect(initial.editions).toHaveLength(0);
  expect(state.editions[0].rows[0].value).toBe(0.44);
  expect(()=>importFile(state,'Coordinator',sheet,map,meta,true)).toThrow(/already imported/);
  expect(()=>importFile(initial,'Reviewer',sheet,map,meta,true)).toThrow(/Coordinator/);
  expect(()=>importFile(initial,'Coordinator',sheet,map,meta,false)).toThrow(/fictional/);
 });
 it('compares additions, removals and changed values without altering old records',()=>{
  const before=preview(csv+'removed,Electricity,location,kgCO₂e/kWh,0.1\n'+'same,Electricity,location,kgCO₂e/kWh,0.2\n');
  const after=preview(csv.replace('0.44','0.45')+'added,Electricity,location,kgCO₂e/kWh,0.11\n'+'same,Electricity,location,kgCO₂e/kWh,0.2\n',{...meta,version:'2026.4'});
  expect(compareEditions(before,after).map(x=>[x.id,x.change])).toEqual([['Grid','Changed'],['removed','Removed'],['same','Unchanged'],['added','Added']]);
  expect(before.rows[0].value).toBe(0.44);
  expect(()=>compareEditions(before,before)).toThrow();
 });
 it('reviews exact editions independently; only reviewed exact activity/geography/year match and calculations remain blocked',()=>{
  const ids=sourcePacks.map(editionKey);
  const initial=ids.reduce((s,id)=>importEdition(s,'Coordinator',id),initialFactorCatalogue());
  expect(matchingFactors(initial,'Electricity','SG',2026)).toHaveLength(0);
  expect(()=>reviewEdition(initial,'Coordinator',ids[0],'Sample reviewed')).toThrow();
  expect(()=>reviewEdition(initial,'Reviewer','missing','Sample reviewed')).toThrow();
  const reviewed=reviewEdition(initial,'Reviewer',ids[0],'Sample reviewed');
  const rejected=reviewEdition(reviewed,'Reviewer',ids[1],'Sample rejected');
  expect(decisionFor(initial,ids[0])).toBeUndefined();
  expect(()=>reviewEdition(rejected,'Reviewer',ids[0],'Sample rejected')).toThrow();
  expect(matchingFactors(rejected,'Electricity','SG',2026).map(m=>m.edition.version)).toEqual(['2026.1']);
  expect(matchingFactors(rejected,'Electricity','GB',2026)).toHaveLength(0);
  expect(matchingFactors(rejected,'Electricity','SG',2027)).toHaveLength(0);
  expect(matchingFactors(rejected,'Stationary diesel','SG',2026)).toHaveLength(0);
  expect(calculate(initialRecord(),{location:ids[0],market:false,failure:false},1).location).toBeNull();
  expect(calculate(initialRecord(),{location:'mock-electricity-v1',market:false,failure:false},1).location).toBe(4);
 });
});
