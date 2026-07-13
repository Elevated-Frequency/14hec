import { test, expect } from '@playwright/test'

test('searching "ash" shows only Ashoka Tree and Ashwagandha', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('14hec-disclaimer-accepted', 'true')
  })
  await page.goto('/')

  const search = page.getByRole('combobox', {
    name: 'Search plants, ailments, or conditions',
  })
  await search.fill('ash')

  const results = page.getByRole('listbox', { name: 'Search results' })
  await expect(results.getByRole('option')).toHaveCount(2)
  await expect(results.getByRole('option', { name: /Ashoka Tree/ })).toBeVisible()
  await expect(results.getByRole('option', { name: /Ashwagandha/ })).toBeVisible()
})

test('dashboard shows plant, ailment, and zodiac counts', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('button', { name: /I Understand/ }).click()

  await expect(page.getByRole('link', { name: '207 Plants' })).toBeVisible()
  await expect(page.getByRole('link', { name: '135 Ailments' })).toBeVisible()
  await expect(page.getByRole('link', { name: '12 Zodiac Signs' })).toBeVisible()
})
