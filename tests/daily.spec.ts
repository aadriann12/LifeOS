import {test,expect} from '@playwright/test'
test.beforeEach(async({page})=>{
 await page.clock.setFixedTime(new Date('2026-03-17T08:00:00Z'))
 await page.goto('/')
 await expect(page.locator('.hero')).toBeVisible()
})
test('responsive dashboard',async({page})=>{
 for(const width of [1440,320,375,390,430,768,1024,1920]){
 await page.setViewportSize({width,height:980})
 await page.evaluate(()=>document.fonts.ready)
 await page.screenshot({path:'test-results/'+width+'.png'})
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
 }
})
test('capture, plan, undo and persist',async({page})=>{
 await page.getByText('Añadir tarea',{exact:true}).click()
 await page.getByLabel('Título').fill('Revisar informe hoy durante 15 minutos')
 await page.getByText('Guardar',{exact:true}).click()
 await expect(page.locator('dialog')).toHaveCount(0)
 await page.reload()
 await page.getByText('Organizar mi día',{exact:true}).click()
 await expect(page.locator('dialog')).toContainText('Revisar informe')
 await page.getByText('Aplicar plan').click()
 await page.getByTitle('Deshacer').click()
 await page.keyboard.press('Control+k')
 await page.locator('dialog input').fill('informe')
 await expect(page.locator('dialog')).toContainText('Revisar informe')
})
