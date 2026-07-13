import { test, expect } from '@playwright/test'

test('app loads, disclaimer accepts, and navigation renders', async ({ page }) => {
  await page.goto('/')

  await expect(page).toHaveTitle('14 HEC — Plant Intelligence System')

  // First visit shows the disclaimer modal; entering the app dismisses it.
  const enterButton = page.getByRole('button', { name: /I Understand/ })
  await expect(enterButton).toBeVisible()
  await enterButton.click()
  await expect(enterButton).toBeHidden()

  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible()
})

test('plant catalog is reachable and lists plants', async ({ page }) => {
  // Pre-accept the disclaimer so the modal does not cover the catalog.
  await page.addInitScript(() => {
    localStorage.setItem('14hec-disclaimer-accepted', 'true')
  })
  await page.goto('/plants')

  await expect(page.getByRole('link', { name: /Yarrow/ })).toBeVisible()
})
