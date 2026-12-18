import {test,expect} from '@playwright/test';

test('UX-06 independent lenses, source limits, revisions, role denial and reset',async({page})=>{
 await page.goto('/#plan');
 await expect(page.getByRole('heading',{name:'Plan checklist'})).toBeVisible();
 await page.getByRole('button',{name:'Screen topics'}).click();
 await expect(page.getByLabel('Impact disposition')).toHaveValue('unresolved');
 await expect(page.getByLabel('Impact disposition').locator('option[value="propose screened out"]')).toBeDisabled();
 await page.getByLabel('Impact evidence').selectOption('sample');
 await page.getByLabel('Impact disposition').selectOption('propose screened out');
 await expect(page.getByLabel('Financial disposition')).toHaveValue('unresolved');
 await expect(page.getByText('Consultation missing',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Boundary & sources',exact:true}).click();
 await expect(page.getByText('Unsupported method',{exact:true})).toBeVisible();
 await expect(page.getByText('15 categories unscreened',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Checklist',exact:true}).click();
 await page.getByRole('button',{name:'Record sample plan review request'}).click();
 await expect(page.getByText('Sample review requested',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Review sources'}).click();
 await page.getByLabel('Control evidence').selectOption('sample operational control');
 await expect(page.getByText('Review reopened',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Gap register',exact:true}).click();
 await expect(page.getByText('Plan review reopened',{exact:true})).toBeVisible();
 await expect(page.getByText('December electricity coverage',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Checklist',exact:true}).click();
 await expect(page.getByText(/Historical request/)).toBeVisible();
 await page.getByLabel('Preview as').selectOption('Reviewer');
 await page.getByRole('button',{name:'Screen catalogue'}).click();
 await expect(page.getByRole('button',{name:/Reporting plan.*Unavailable for persona/})).toBeDisabled();
 await page.evaluate(()=>location.hash='plan');
 await expect(page.getByRole('heading',{name:'Screen unavailable'})).toBeVisible();
 await page.getByRole('button',{name:'Reset demo'}).click();
 await page.getByRole('button',{name:'Review reporting plan'}).click();
 await expect(page.getByText('Plan revision 1',{exact:true})).toBeVisible();
 await expect(page.getByText('No request recorded.')).toBeVisible();
});

test('UX-06 plan reflows, keyboard controls and electricity handoff retains other gaps',async({page})=>{
 await page.goto('/#plan');
 for(const width of [320,375,768,1440]){
  await page.setViewportSize({width,height:850});
  for(const section of ['Checklist','Materiality','Boundary & sources','Gap register']){
   const button=page.getByRole('button',{name:section,exact:true});
   await button.focus();await page.keyboard.press('Enter');
   await expect(button).toHaveAttribute('aria-pressed','true');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),section+' '+width).toBeTruthy();
  }
 }
 await page.getByLabel('Preview as').selectOption('Contributor');
 await page.getByRole('button',{name:'Open task'}).click();
 await page.getByLabel('Actual electricity consumption (kWh)').fill('1000');
 await page.getByRole('checkbox').check();
 await page.getByRole('button',{name:'Submit for review'}).click();
 await page.getByLabel('Preview as').selectOption('Reviewer');
 await page.getByRole('button',{name:'Approve sample'}).click();
 await page.getByLabel('Preview as').selectOption('Coordinator');
 await expect(page.getByText('12/12',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Review reporting plan'}).click();
 await page.getByRole('button',{name:'Gap register',exact:true}).click();
 await expect(page.getByText('December electricity coverage',{exact:true})).toHaveCount(0);
 await expect(page.getByText('Purchased thermal energy / process sources',{exact:true})).toBeVisible();
 await expect(page.getByText('Reporting obligations',{exact:true})).toBeVisible();
});
