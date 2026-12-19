import {blankDraft,editable,saveDraft,type RecordState,type Role} from './model';
export const batches=['Valid sample','Invalid unit','Duplicate period','Formula / macro','Outside assignment','Changed approved value'] as const;
export type Batch=typeof batches[number];
type Row={period:string;quantity:string;unit:string;result:string;blocked:boolean};
export const preview=(batch:Batch):Row[]=>{
 const rows:Row[]=[{period:'Nov 2026',quantity:'1000',unit:'kWh',result:'Identical approved row — no change',blocked:false},{period:'Dec 2026',quantity:'1000',unit:'kWh',result:'Stage as draft',blocked:false}];
 switch(batch){
  case 'Invalid unit':rows[1]={...rows[1],unit:'L',result:'Invalid unit',blocked:true};break;
  case 'Duplicate period':rows.push({...rows[1],result:'Duplicate period — resolve overlap',blocked:true});break;
  case 'Formula / macro':rows[1]={...rows[1],quantity:'[formula]',result:'Unsupported content — never executed',blocked:true};break;
  case 'Outside assignment':rows[1]={period:'Restricted row',quantity:'—',unit:'—',result:'Unavailable for this scope',blocked:true};break;
  case 'Changed approved value':rows[0]={...rows[0],quantity:'1200',result:'Proposed revision requires separate review; no overwrite',blocked:true};break;
 }
 return rows;
};
export function stageBatch(state:RecordState,role:Role,batch:Batch):RecordState{
 const rows=preview(batch);
 if(!editable(state,role)||rows.some(r=>r.blocked))throw Error('Batch rejected atomically. No draft or approved records changed.');
 if(state.draft)throw Error('Existing draft must be reviewed; no overwrite or duplicate.');
 return saveDraft(state,role,{...blankDraft(),quantity:rows[1].quantity});
}
