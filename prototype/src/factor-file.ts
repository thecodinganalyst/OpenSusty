// Small, bounded plain-text spreadsheet reader. No workbook execution, network or persistence.
export const MAX_FILE_BYTES=65536;
export const columns=['id','activity','method','unit','value'] as const;
export type Column=typeof columns[number];
export type Mapping=Record<Column,string>;
export type Sheet={headers:string[];rows:string[][]};
export function readSheet(input:string,separator:','|'\t'):Sheet{
 if(new TextEncoder().encode(input).length>MAX_FILE_BYTES)throw Error('File exceeds 64 KiB.');
 const text=input.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
 const records:string[][]=[];let row:string[]=[];let field='';let quoted=false;let closed=false;
 const finishField=()=>{if(field.length>200)throw Error('Cell exceeds 200 characters.');row.push(field.trim());field='';closed=false;};
 const finishRow=()=>{finishField();if(row.length>20)throw Error('At most 20 columns are supported.');if(row.some(Boolean)){records.push(row);if(records.length>101)throw Error('At most 100 data rows are supported.');}row=[];};
 for(let i=0;i<text.length;i++){
  const ch=text[i];
  if(quoted){if(ch==='"'){if(text[i+1]==='"'){field+='"';i++;}else{quoted=false;closed=true;}}else field+=ch;continue;}
  if(ch===separator){finishField();continue;}
  if(ch==='\n'){finishRow();continue;}
  if(closed)throw Error('Unexpected text after closing quote.');
  if(ch==='"'){if(field)throw Error('Unexpected quote in unquoted cell.');quoted=true;}else field+=ch;
 }
 if(quoted)throw Error('Unclosed quoted cell.');
 if(row.length||field||closed)finishRow();
 const headers=records.shift()??[];
 if(!headers.length||headers.some(h=>!h)||new Set(headers.map(h=>h.toLowerCase())).size!==headers.length)throw Error('Header names must be non-empty and unique.');
 if(!records.length)throw Error('No data rows.');
 if(records.some(r=>r.length!==headers.length))throw Error('Every row must have the same number of columns as the header.');
 return {headers,rows:records};
}
export function defaultMapping(sheet:Sheet):Mapping{
 return Object.fromEntries(columns.map(c=>[c,sheet.headers.find(h=>h.toLowerCase()===c)??''])) as Mapping;
}
export function mappedRows(sheet:Sheet,mapping:Mapping):Record<Column,string>[]{
 const selected=columns.map(c=>mapping[c]);
 if(selected.some(h=>!h||!sheet.headers.includes(h))||new Set(selected).size!==columns.length)throw Error('Map each required field to a distinct column.');
 return sheet.rows.map(row=>Object.fromEntries(columns.map(c=>[c,row[sheet.headers.indexOf(mapping[c])]])) as Record<Column,string>);
}
