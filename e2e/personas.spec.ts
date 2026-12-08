// Persona journeys from docs/PERSONAS.md that no other spec walks end to end. P1, P4, P5 and P6
// live in bezpecnost/quiz/resume/daily, cases, classroom and seo specs.
import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })

type Q = { id: number; q: string; a: string; b: string; c: string; correct: 'a' | 'b' | 'c' }
const BANK = JSON.parse(readFileSync('data/questions.json', 'utf8')) as Q[]
const LETTERS = ['a', 'b', 'c'] as const

/** Answer the question on screen right or wrong, using the official key in data/questions.json. */
async function answer(page: Page, right: boolean): Promise<string> {
  const options = page.locator('button[data-state]')
  const [stem, texts] = await Promise.all([
    page.locator('h2').first().innerText(),
    options.allInnerTexts(),
  ])
  const norm = (s: string) => s.replace(/\s+/g, ' ').trim()
  const q = BANK.find((x) => norm(x.q) === norm(stem) && LETTERS.every((l, i) => norm(texts[i] ?? '').includes(norm(x[l]).slice(0, 40))))
  if (!q) throw new Error(`question not found in the bank: ${stem}`)
  const key = LETTERS.indexOf(q.correct)
  await options.nth(right ? key : (key + 1) % 3).click()
  return stem
}

/** A full mock exam with the first `wrong` questions missed; returns the stems she missed. */
async function takeExam(page: Page, wrong: number) {
  const missed: string[] = []
  await page.goto('/')
  await page.getByRole('button', { name: 'Procvičovat' }).click()
  await page.getByRole('button', { name: /Zkušební test/ }).click()
  for (let i = 1; i <= 30; i++) {
    await expect(page.getByText(`${String(i).padStart(2, '0')} / 30`)).toBeVisible()
    const stem = await answer(page, i > wrong)
    if (i <= wrong) missed.push(stem)
    await page.getByRole('button', { name: i === 30 ? 'Dokončit' : /^Další/ }).click()
  }
  return missed
}

test('P2 Lucie: one retake left — a mock she fails, then her mistakes first', async ({ page }) => {
  const missed = await takeExam(page, 6) // 24 of 30: under the 26 of the general licence
  await expect(page.getByText('Neprospěl(a)')).toBeVisible()
  await expect(page.getByText(/Zbrojní oprávnění: 26 z 30 ✗/)).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Chybné odpovědi (6)' })).toBeVisible()
  await page.screenshot({ path: 'e2e/shots/persona-lucie-exam-failed.png' })

  // "Opakovat chyby" starts the review queue: her six misses come first. The queue also holds
  // every question answered right only once (not yet mastered); see PERSONAS.md P2, gap.
  await page.getByRole('button', { name: 'Opakovat chyby' }).click()
  await expect(page.getByText(/^01 \/ \d+$/)).toBeVisible()
  for (let i = 0; i < 6; i++) {
    const stem = (await page.locator('h2').first().innerText()).trim()
    expect(missed).toContain(stem)
    if (i === 0) await page.screenshot({ path: 'e2e/shots/persona-lucie-review.png' })
    await answer(page, true)
    await page.getByRole('button', { name: /^Další/ }).click()
  }
})

test('P3 Tomáš: concealed carry needs 28 — 27 right passes the general licence, not the extended one', async ({ page }) => {
  await takeExam(page, 3)
  await expect(page.getByText('Prospěl(a)')).toBeVisible()
  await expect(page.getByText('27 / 30')).toBeVisible()
  await expect(page.getByText(/Zbrojní oprávnění: 26 z 30 ✓ · rozšířené: 28 z 30 ✗/)).toBeVisible()
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
  await page.screenshot({ path: 'e2e/shots/persona-tomas-extended-27.png' })
})

test('P5 Karel: a search for one okruh lands in its practice', async ({ page }) => {
  await page.goto('/okruh/zakon-o-zbranich/')
  await expect(page.getByText(/^01 \/ \d+$/)).toBeVisible()
  await expect(page.getByText(/Zákon o zbraních/).first()).toBeVisible()
  await page.locator('button[data-state="idle"]').first().click()
  await expect(page.locator('button[data-state="correct"]')).toHaveCount(1)
  await page.screenshot({ path: 'e2e/shots/persona-karel-okruh-landing.png', fullPage: true })
})
