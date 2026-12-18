import {test,expect} from '@playwright/test';
test('desktop contributor to reviewer, reset and denied routes',async({page})=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{name:'Overview'})).toBeVisible();
 await expect(page.getByText('11/12',{exact:true})).toBeVisible();
 await page.getByLabel('Preview as').selectOption('Contributor');
 await page.getByRole('button',{name:'Open task'}).click();
 await page.getByLabel('Actual electricity consumption (kWh)').fill('1000');
 await page.getByRole('checkbox').check();
 await page.getByRole('button',{name:'Submit for review'}).click();
 await expect(page.getByText('Awaiting reviewer.',{exact:false})).toBeVisible();
 await page.getByLabel('Preview as').selectOption('Reviewer');
 await page.getByRole('button',{name:'Approve sample'}).click();
 await page.getByLabel('Preview as').selectOption('Coordinator');
 await expect(page.getByText('12/12',{exact:true})).toBeVisible();
 await page.getByLabel('Preview as').selectOption('Platform admin');
 await page.goto('/#emissions');
 await expect(page.getByRole('heading',{name:'Screen unavailable'})).toBeVisible();
 await page.getByRole('button',{name:'Reset demo'}).click();
 await expect(page.getByText('11/12',{exact:true})).toBeVisible();
});
test('mobile catalogue and keyboard skip navigation',async({page})=>{
 await page.setViewportSize({width:375,height:812});
 await page.goto('/');
 await page.keyboard.press('Tab');
 await expect(page.getByRole('link',{name:'Skip to content'})).toBeFocused();
 await page.keyboard.press('Enter');
 await expect(page.locator('main')).toBeFocused();
 await expect(page.getByRole('heading',{name:'Overview'})).toBeVisible();
 await page.getByRole('button',{name:'Screen catalogue',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Prototype screens'})).toBeVisible();
 await expect(page.getByRole('button',{name:/Tenant provisioning.*Unavailable for persona/})).toBeDisabled();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
});

test('UX-04 field errors are announced, linked and keyboard reachable; zero is accepted',async({page})=>{
 await page.goto('/');
 await page.getByLabel('Preview as').selectOption('Contributor');
 await expect(page.getByRole('table',{name:'December request'})).toBeVisible();
 await page.getByRole('button',{name:'Open task'}).click();
 await expect(page.locator('main')).toBeFocused();
 await page.getByRole('button',{name:'Submit for review'}).click();
 const quantity=page.getByLabel('Actual electricity consumption (kWh)');
 const evidence=page.getByRole('checkbox');
 await expect(quantity).toBeFocused();
 await expect(quantity).toHaveAttribute('aria-invalid','true');
 await expect(quantity).toHaveAttribute('aria-describedby',/quantity-error/);
 await expect(evidence).toHaveAttribute('aria-invalid','true');
 await expect(page.getByRole('alert')).toContainText('Review the highlighted fields');
 await quantity.fill('0');
 await evidence.check();
 await page.getByRole('button',{name:'Submit for review'}).click();
 await expect(page.getByRole('status')).toContainText('Demo updated.');
 await expect(page.getByText('Recorded quantity: 0 kWh.',{exact:false})).toBeVisible();
 await page.getByLabel('Preview as').selectOption('Reviewer');
 await page.getByRole('button',{name:'Approve sample'}).click();
 await expect(page.getByText('Review queue clear')).toBeVisible();
 await expect(page.getByText('No submitted record awaiting review.')).toBeVisible();
});

test('UX-04 palette contrast, keyboard focus and narrow layouts',async({page})=>{
 await page.goto('/');
 // Validate the actual CSS custom properties using WCAG relative luminance.
 const ratios=await page.evaluate(()=>{
  const css=getComputedStyle(document.documentElement);
  const pairs=[
   ['--text','--canvas'],['--text','--surface'],['--muted','--surface'],['--muted','--canvas'],
   ['--surface','--primary'],['--surface','--primary-hover'],['--sidebar-text','--sidebar'],
   ['--sidebar-muted','--sidebar'],['--sidebar-text','--sidebar-active'],['--sidebar-muted','--sidebar-active'],
   ['--success-text','--success-bg'],['--warning-text','--warning-bg'],['--danger-text','--danger-bg'],
   ['--info-text','--info-bg'],['--neutral-text','--neutral-bg'],['--primary','--primary-soft'],
   ['--muted','--primary-soft'],['--danger-text','--surface'],['--muted','--neutral-bg'],
  ];
  const lum=(v:string)=>{
   const rgb=v.trim().slice(1).match(/../g)!.map(x=>parseInt(x,16)/255)
    .map(n=>n<=0.04045?n/12.92:((n+0.055)/1.055)**2.4);
   return 0.2126*rgb[0]+0.7152*rgb[1]+0.0722*rgb[2];
  };
  const contrast=(a:string,b:string)=>{
   const x=lum(css.getPropertyValue(a)),y=lum(css.getPropertyValue(b));
   return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
  };
  return {text:pairs.map(([a,b])=>({pair:a+'/'+b,ratio:contrast(a,b)})),
   nonText:[['--focus','--canvas'],['--focus','--surface'],['--control-border','--surface'],['--control-border','--canvas']].map(([a,b])=>({pair:a+'/'+b,ratio:contrast(a,b)}))};
 });
 for(const {pair,ratio} of ratios.text) expect(ratio,pair).toBeGreaterThanOrEqual(4.5);
 for(const {pair,ratio} of ratios.nonText) expect(ratio,pair).toBeGreaterThanOrEqual(3);
 await page.keyboard.press('Tab');
 await expect(page.getByRole('link',{name:'Skip to content'})).toBeFocused();
 expect(await page.getByRole('link',{name:'Skip to content'}).evaluate(e=>getComputedStyle(e).outlineStyle)).toBe('solid');
 for(const width of [320,375,768,1440]){
  await page.setViewportSize({width,height:850});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`overview at ${width}px`).toBeTruthy();
 }
 await page.setViewportSize({width:320,height:740});
 await page.getByLabel('Preview as').selectOption('Contributor');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'table scroll stays inside panel').toBeTruthy();
 await page.getByRole('button',{name:'Open task'}).click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'form at 320px').toBeTruthy();
});
