import {test,expect,type Page} from '@playwright/test';

async function openProfile(page:Page){
 await page.goto('/');
 await page.getByRole('button',{name:'Start organisation setup'}).click();
 await page.getByRole('button',{name:'Continue with demo identity'}).click();
 await page.getByRole('button',{name:'Accept sample invitation'}).click();
 await page.getByRole('button',{name:'Open Meridian workspace'}).click();
 await expect(page.getByRole('heading',{name:'Profile & period'})).toBeVisible();
}
test('UX-05 blocked entry paths and authorized workspace',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Start organisation setup'}).click();
 await expect(page.getByRole('heading',{name:'Sign in',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Simulate expired session'}).click();
 await expect(page.locator('.setup [role=alert]')).toContainText('Sample session expired');
 await page.getByRole('button',{name:'Continue with demo identity'}).click();
 await expect(page.getByRole('heading',{name:'Invitation',exact:true})).toBeFocused();
 await page.getByRole('button',{name:'Try expired invitation'}).click();
 await expect(page.locator('.setup [role=alert]')).toContainText('invitation expired');
 await page.getByRole('button',{name:'Accept sample invitation'}).click();
 await page.getByRole('button',{name:'Try inaccessible workspace'}).click();
 await expect(page.locator('.setup [role=alert]')).toContainText('Workspace unavailable');
 await page.getByRole('button',{name:'Open Meridian workspace'}).click();
 await expect(page.getByRole('heading',{name:'Profile & period'})).toBeVisible();
 // Direct hash access under a non-authorized demo persona remains blocked.
 await page.getByLabel('Preview as').selectOption('Platform admin');
 await page.goto('/#onboarding');
 await expect(page.getByRole('heading',{name:'Screen unavailable'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Profile & period'})).toHaveCount(0);
});
test('UX-05 draft resume, unknown facts, voluntary path and revised review',async({page})=>{
 await openProfile(page);
 await page.getByRole('button',{name:'Save draft and exit'}).click();
 await expect(page.getByRole('heading',{name:'Overview'})).toBeVisible();
 await page.getByRole('button',{name:'Resume organisation setup'}).click();
 await expect(page.getByText('Draft saved · revision 1')).toBeVisible();
 await page.getByRole('checkbox',{name:'Voluntary public disclosure or climate inventory'}).check();
 await page.getByRole('button',{name:'Review applicability'}).click();
 await expect(page.getByText('Unresolved',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Record sample review request'}).click();
 await expect(page.getByText('Revision 2 — Current review request',{exact:false})).toBeVisible();
 await page.getByRole('button',{name:'Edit profile'}).click();
 await page.getByRole('checkbox',{name:'I don’t know revenue yet'}).uncheck();
 await page.getByLabel('Revenue (SGD)',{exact:true}).fill('1,200,000.50');
 await expect(page.getByText('Review reopened',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Review applicability'}).click();
 await expect(page.getByText('Unresolved',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Record sample review request'}).click();
 await expect(page.getByText('Revision 2 — Superseded',{exact:false})).toBeVisible();
 await expect(page.getByText('Revision 4 — Current review request',{exact:false})).toBeVisible();
 await page.getByRole('button',{name:'Return to overview'}).click();
 await expect(page.getByText('Sample review request recorded.',{exact:false})).toBeVisible();
 await page.getByRole('button',{name:'Reset demo'}).click();
 await expect(page.getByRole('button',{name:'Start organisation setup'})).toBeVisible();
});
test('UX-05 mobile undecided objective preserves draft and reflows',async({page})=>{
 await page.setViewportSize({width:320,height:760});
 await openProfile(page);
 await page.getByRole('button',{name:'Review applicability'}).click();
 await expect(page.getByText('Not ready to choose an objective?',{exact:false})).toBeVisible();
 await expect(page.getByRole('button',{name:'Record sample review request'})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Choose reporting objectives'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 await page.getByRole('button',{name:'Save draft and exit'}).click();
 await page.getByRole('button',{name:'Resume organisation setup'}).click();
 await expect(page.getByRole('heading',{name:'Applicability',exact:true})).toBeVisible();
 await expect(page.getByText('Draft saved · revision 1')).toBeVisible();
 await page.getByRole('button',{name:'Choose reporting objectives'}).click();
 await expect(page.getByRole('checkbox',{name:'Statutory or listing requirement'})).toBeFocused();
 await page.getByRole('checkbox',{name:'Statutory or listing requirement'}).check();
 await page.getByRole('checkbox',{name:'Customer, tender or supply-chain request'}).check();
 await page.getByRole('checkbox',{name:'Other reason',exact:true}).check();
 await page.getByLabel('Other reason (optional, fictional only)').fill('Fictional community request');
 await page.getByRole('button',{name:'Review applicability'}).click();
 await page.getByRole('button',{name:'Record sample review request'}).click();
 await expect(page.getByText('Review request recorded (sample)')).toBeVisible();
 await expect(page.getByText(/Statutory or listing requirement; Customer, tender or supply-chain request; Other reason/)).toBeVisible();
 await expect(page.getByText(/Fictional community request/)).toBeVisible();
 await expect(page.getByText('UNRESOLVED',{exact:true})).toBeVisible();
});

test('fictional amounts distinguish unknown, invalid and zero',async({page})=>{
 await page.setViewportSize({width:320,height:760});
 await openProfile(page);
 const assets=page.getByLabel('Total assets (SGD)',{exact:true});
 await expect(assets).toBeEditable();
 await page.getByRole('checkbox',{name:'I don’t know total assets yet'}).uncheck();
 await assets.fill('-1');
 await expect(assets).toHaveAttribute('aria-invalid','true');
 await page.getByRole('button',{name:'Review applicability'}).click();
 await expect(page.locator('.setup [role=alert]')).toContainText('Enter valid sample amounts');
 await assets.fill('0');
 await page.getByRole('button',{name:'Review applicability'}).click();
 await expect(page.getByText(/SGD\s*0\.00 · sample only, not verified/)).toBeVisible();
 await expect(page.getByText('Revenue evidence is missing.')).toBeVisible();
 await expect(page.getByText('Unresolved',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
});
