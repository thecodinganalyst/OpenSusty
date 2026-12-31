import {test,expect} from '@playwright/test';
test('separate factor menu, preview, append versions, duplicate and role gates',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Emission factors',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Emission factors',level:1})).toBeVisible();
 const source=page.getByLabel('Source edition');
 await page.getByRole('button',{name:'Preview edition'}).click();
 await expect(page.getByRole('heading',{name:'Import preview'})).toBeVisible();
 await page.getByRole('button',{name:'Import candidate edition'}).click();
 await expect(page.getByText('1 imported candidate editions.',{exact:false})).toBeVisible();
 await page.getByRole('button',{name:'Preview edition'}).click();
 await expect(page.getByRole('button',{name:'Import candidate edition'})).toBeDisabled();
 await source.selectOption({index:1});
 await page.getByRole('button',{name:'Preview edition'}).click();
 await page.getByRole('button',{name:'Import candidate edition'}).click();
 await expect(page.getByRole('heading',{name:'Demo grid publisher · 2026.1'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Demo grid publisher · 2026.2'})).toBeVisible();
 for(const width of [320,375,1440]){
  await page.setViewportSize({width,height:850});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.getByRole('button',{name:'Emissions',exact:true}).click();
 await expect(page.getByLabel('Location-based factor version')).toHaveValue('mock-electricity-v1');
 await expect(page.getByLabel('Location-based factor version').locator('option').filter({hasText:'Demo grid publisher'})).toHaveCount(0);
 await page.getByLabel('Preview as').selectOption('Reviewer');
 await page.getByRole('button',{name:'Emission factors',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Demo grid publisher · 2026.2'})).toBeVisible();
 await expect(source).toHaveCount(0);
 await page.getByLabel('Preview as').selectOption('Contributor');
 await page.evaluate(()=>{location.hash='factors'});
 await expect(page.getByRole('heading',{name:'Screen unavailable'})).toBeVisible();
 await page.getByRole('button',{name:'Reset demo'}).click();
 await page.getByRole('button',{name:'Emission factors',exact:true}).click();
 await expect(page.getByText('0 imported candidate editions.',{exact:false})).toBeVisible();
});
