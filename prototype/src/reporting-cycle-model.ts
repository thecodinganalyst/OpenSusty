import {planTransition,type Plan} from './plan-model';
import {advanceSetupYear,type Setup} from './onboarding-model';
import type {Role} from './model';
// One operation updates the profile and annual planning context. Prior requests and calculation batches are not rewritten.
export function startNextReportingYear(plan:Plan,setup:Setup,role:Role,expectedYear:number):{plan:Plan;setup:Setup}{
 const year=plan.facts.boundary.year;
 if(role!=='Coordinator'||year!==expectedYear||setup.year!==year||plan.facts.materialityYear!==year)throw Error('Reporting cycle changed or is unavailable. Review the current year before advancing.');
 const nextPlan=planTransition(plan,setup,role,{type:'next-reporting-year'});
 const nextSetup=advanceSetupYear(setup,role,nextPlan.facts.boundary.year);
 return {plan:nextPlan,setup:nextSetup};
}
