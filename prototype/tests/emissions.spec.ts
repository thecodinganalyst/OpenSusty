import {test,expect} from '@playwright/test';
test('versioned calculations, separate methods, failed run, historical manifest and screening',async({page})=>{
 await page.goto('/#emissions');
 await expect(page.getByRole('heading',{name:'Fixed sample manifest · Run 1'})).toBeVisible();
 await page.getByLabel('Location-based factor version').selectOption('mock-electricity-v2');
 await expect(page.getByText('Selection changed — run required')).toBeVisible();
 await page.getByLabel('Use sample market contract and residual evidence').check();
 await page.getByRole('button',{name:'Run fixed sample calculation'}).click();
 await expect(page.getByRole('heading',{name:'Fixed sample manifest · Run 2'})).toBeVisible();
 await expect(page.locator('.metrics article').filter({hasText:'Scope 2 location-based'})).toContainText('4.20');
 await expect(page.locator('.metrics article').filter({hasText:'Scope 2 market-based'})).toContainText('2.30');
 await page.getByLabel('Simulate calculation failure').check();
 await page.getByRole('button',{name:'Run fixed sample calculation'}).click();
 await expect(page.getByText('Calculation failed',{exact:true})).toBeVisible();
 await expect(page.locator('.metrics article').filter({hasText:'Scope 2 location-based'})).toContainText('Unavailable');
 await page.getByLabel('Calculation run').selectOption('1');
 await expect(page.locator('.metrics article').filter({hasText:'Scope 2 location-based'})).toContainText('4.00');
 await page.getByRole('button',{name:'Emission factors',exact:true}).click();
 await expect(page.getByText('Unverified — blocked',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Emissions',exact:true}).click();
 await page.getByRole('button',{name:'Scope 3 screening'}).click();
 await page.getByLabel('1. Purchased goods and services',{exact:true}).selectOption('Evidence needed');
 await expect(page.getByText('1/15 categories',{exact:false})).toBeVisible();
 for(const width of [320,375,1440]){
  await page.setViewportSize({width,height:850});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
 await page.getByLabel('Preview as').selectOption('Assurance practitioner');
 await page.getByRole('button',{name:'Emissions',exact:true}).click();
 await page.getByRole('button',{name:'Fixed sample calculation'}).click();
 await expect(page.getByLabel('Location-based factor version')).toBeDisabled();
 await expect(page.getByRole('button',{name:'Run fixed sample calculation'})).toHaveCount(0);
 await page.getByRole('button',{name:'Scope 3 screening'}).click();
 await expect(page.getByLabel('1. Purchased goods and services',{exact:true})).toBeDisabled();
 await page.getByRole('button',{name:'Reset demo'}).click();
 await page.getByRole('button',{name:'Emissions',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Fixed sample manifest · Run 1'})).toBeVisible();
});
