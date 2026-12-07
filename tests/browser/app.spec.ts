import { test, expect } from '@playwright/test';

test('three calendar systems, compact daily details, and regular digits only',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/#/month/2026-12-06');
 await page.getByRole('tab',{name:/^Gregorian/}).click();
 await expect(page.locator('[aria-busy]')).toHaveAttribute('aria-busy','false');
 await expect(page.locator('.day-cell')).toHaveCount(31);
 await expect(page.locator('.lunar-month-ranges')).toContainText('కార్తీక మాసం');
 await expect(page.locator('[data-date="2026-12-06"] .tithi-end')).toHaveText('2:22a+1');
 await expect(page.locator('[data-date="2026-12-06"] .nakshatra-end')).toHaveText('1:38p');
 await expect(page.locator('[data-date="2026-12-06"] .cell-varjyam')).toContainText('7:44p');
 await page.getByRole('tab',{name:/^తెలుగు/}).click();
 await expect(page.locator('h1')).toContainText('కార్తీక మాసం');
 await expect(page.locator('[data-date="2026-12-06"] .cell-day')).toContainText('13');
 await expect(page.locator('.calendar-heading')).toContainText('1948 శకం');
 await page.getByRole('tab',{name:/^వైదిక/}).click();
 await expect(page.locator('.vedic-hierarchy')).toContainText('5127');
 await expect(page.locator('.vedic-units')).toContainText('విఘడియలు');
 expect(await page.locator('body').innerText()).not.toMatch(/[౦-౯]/);
 await page.locator('[data-date="2026-12-06"]').click();
 await expect(page.locator('.anga-card')).toHaveCount(5);
 await expect(page.locator('.nakshatra-pada')).toContainText('3');
 await expect(page.locator('.reference-timing-grid')).toContainText('వర్జ్యం');
 await expect(page.locator('.choghadiya-slot')).toHaveCount(8);
 await page.getByRole('button',{name:'రాత్రి',exact:true}).click();
 await expect(page.locator('.choghadiya-slot')).toHaveCount(8);
 expect(errors).toEqual([]);
});

test('festival search, year navigation, and daily links',async({page})=>{
 await page.goto('/#/festivals/2026-12-06');
 await expect(page.locator('.festival-count')).toContainText('24 ఏకాదశులు',{timeout:30000});
 await page.getByLabel('పండుగ వెతకండి').fill('ఉగాది');
 await expect(page.locator('.festival-entry')).toHaveCount(1);
 await expect(page.locator('.festival-day-number')).toContainText('19');
 await page.getByRole('button',{name:'ఉగాది',exact:true}).click();
 await expect(page.getByLabel('తేదీ ఎంచుకోండి')).toHaveValue('2026-03-19');
 await expect(page.locator('.month-transition-note')).toContainText('చైత్ర మాసం');
 await page.getByRole('button',{name:'పండుగలు Festivals',exact:true}).click();
 await page.getByLabel('సంవత్సరం ఎంచుకోండి').selectOption('2027');
 await expect(page.locator('h1')).toContainText('2027');
 await expect(page.locator('.festival-entry').first()).toBeVisible({timeout:30000});
});

test('phone sizing, searchable location, and theme/settings persistence',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/#/month/2026-12-06');
 await expect(page.locator('.day-cell').first()).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 expect(await page.locator('.calendar-scroll').evaluate(el=>el.scrollWidth>el.clientWidth)).toBe(true);
 await page.getByLabel('డార్క్ మోడ్',{exact:true}).click();
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.getByLabel('ప్రదేశం ఎంచుకోండి',{exact:true}).click();
 await page.getByLabel('ప్రదేశం వెతకండి').fill('New York');
 await page.getByRole('button',{name:/న్యూయార్క్/}).click();
 await expect(page.locator('.bottom-note')).toContainText('America/New_York');
 await page.getByLabel('సెట్టింగులు').click();await page.getByRole('checkbox',{name:/24 గంటల/}).check();await page.getByRole('button',{name:'సేవ్ చేయండి'}).click();
 await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await expect(page.locator('.bottom-note')).toContainText('America/New_York');
 await page.getByLabel('సెట్టింగులు').click();await expect(page.getByRole('checkbox',{name:/24 గంటల/})).toBeChecked();
 await page.getByLabel('మూసివేయండి').click();
 expect(await page.locator('body').innerText()).not.toMatch(/[౦-౯]/);
});

test('production app reloads and calculates a new year entirely offline',async({page,context})=>{
 await page.goto('/#/month/2026-12-06');await expect(page.getByText('ఆఫ్‌లైన్ వినియోగానికి సిద్ధం',{exact:true})).toBeVisible({timeout:30000});
 await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload();
 await expect(page.locator('[aria-busy]')).toHaveAttribute('aria-busy','false');
 await context.setOffline(true);await page.reload();
 await expect(page.locator('[aria-busy]')).toHaveAttribute('aria-busy','false');
 await page.getByLabel('తేదీ ఎంచుకోండి').fill('2050-05-15');
 await expect(page.locator('[data-date="2050-05-15"]')).toBeVisible({timeout:30000});
 await page.getByRole('button',{name:'పండుగలు Festivals',exact:true}).click();
 await expect(page.locator('.festival-entry').first()).toBeVisible({timeout:30000});
 await expect(page.locator('.error-card')).toHaveCount(0);
});
