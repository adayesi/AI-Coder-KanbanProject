import { test, expect } from '@playwright/test'

test.describe('Kanban Board', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('loads with 5 columns and dummy cards', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'To Do' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'In Progress' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'In Review' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Done' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Blocked' })).toBeVisible()
    await expect(page.getByText('Design new homepage')).toBeVisible()
  })

  test('rename a column by clicking its title', async ({ page }) => {
    const heading = page.getByRole('heading', { name: 'To Do' })
    await heading.click()
    const input = page.getByRole('textbox')
    await input.fill('Backlog')
    await input.press('Enter')
    await expect(page.getByRole('heading', { name: 'Backlog' })).toBeVisible()
  })

  test('add a card to a column', async ({ page }) => {
    const addButtons = page.getByText('Add card')
    await addButtons.first().click()
    await page.getByPlaceholder('Card title').fill('New task from test')
    await page.getByPlaceholder('Optional description').fill('Test details')
    await page.getByRole('button', { name: 'Add Card' }).click()
    await expect(page.getByText('New task from test')).toBeVisible()
  })

  test('open and delete a card', async ({ page }) => {
    await page.getByText('Design new homepage').click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.getByRole('button', { name: 'Delete' }).click()
    await expect(page.getByText('Design new homepage')).not.toBeVisible()
  })

  test('open card modal and save edits', async ({ page }) => {
    await page.getByText('Design new homepage').click()
    await page.getByLabel('Title').fill('Updated title')
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByText('Updated title')).toBeVisible()
  })
})
