import {expect,test} from '@playwright/test';

test('integrated Meridian preview: every persona has a working landing and no external services',async ({page})=>{
 await page.setViewportSize({width:390,height:844});
 const requests:string[]=[];
 page.on('request',r=>{
  if(!r.url().startsWith('http://127.0.0.1:4173/')||['fetch','xhr','websocket'].includes(r.resourceType()))requests.push(r.url());
 });
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await page.keyboard.press('Tab');
 await expect(page.getByRole('link',{name:'Skip to content'})).toBeFocused();
 await page.keyboard.press('Enter');
 await expect(page.locator('main')).toBeFocused();
 const routes=[
  ['Coordinator','Overview'],['Contributor','Data collection'],['Reviewer','Review queue'],
  ['Management approver','Emissions'],['Publisher','Disclosures'],
  ['Assurance practitioner','Emissions'],['Viewer','Released reports'],
  ['Tenant admin','Users & access'],['Platform admin','Tenant provisioning'],
 ];
 for(const [role,title] of routes){
  await page.getByLabel('Preview as').selectOption(role);
  await expect(page.getByRole('heading',{name:title,level:1,exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'Screen catalogue',exact:true})).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.goto('/#report');
 await expect(page.getByRole('heading',{name:'Screen unavailable'})).toBeVisible();
 await page.getByRole('button',{name:'Reset demo'}).click();
 await expect(page.getByRole('heading',{name:'Overview'})).toBeVisible();
 await expect(page.getByText('11/12',{exact:true})).toBeVisible();
 expect(errors).toEqual([]);
 expect(requests).toEqual([]);
});
