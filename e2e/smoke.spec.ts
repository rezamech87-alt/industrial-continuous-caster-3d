import { expect, test } from '@playwright/test'

test('loads 3D continuous caster simulator, interacts with panels, language, faults and measures performance', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })

  await page.goto('/')
  await expect(page.locator('canvas')).toBeVisible()
  await expect(page.getByText('Educational simulator. Not for equipment selection')).toBeVisible()
  await expect(page.getByText('Developed by Reza Mardani')).toBeVisible()

  // Switch language EN -> DE -> EN
  await page.getByRole('button', { name: 'EN', exact: true }).click()
  await expect(page.getByText('Entwickelt von Reza Mardani')).toBeVisible()
  await page.getByRole('button', { name: 'DE', exact: true }).click()
  await expect(page.getByText('Developed by Reza Mardani')).toBeVisible()

  // Toggle Transparent View
  await page.getByRole('button', { name: /Transparent View/i }).click()

  // Check Calculators, HMI, Monitoring, Slab Quality, Maintenance, About tabs
  await page.getByRole('button', { name: /Calculators/i }).click()
  await expect(page.getByText(/4\.019 t\/min/)).toBeVisible()
  await page.getByRole('button', { name: /Monitoring/i }).click()
  await expect(page.getByText(/FFT Spectrum/i)).toBeVisible()
  await page.getByRole('button', { name: /Slab Quality/i }).click()
  await expect(page.getByText(/Longitudinal Facial Crack/i).first()).toBeVisible()
  await page.getByRole('button', { name: /Maintenance/i }).click()
  await expect(page.getByText(/Mould Quick-Change/i)).toBeVisible()

  // Check Left Configurator, Academy & Faults tabs
  await page.getByRole('button', { name: /Configurator/i }).click()
  await expect(page.getByText(/Technical Sales Inquiry Checklist/i)).toBeVisible()
  await page.getByRole('button', { name: /Academy/i }).click()
  await expect(page.getByRole('combobox').filter({ hasText: /Why Continuous Casting/i })).toBeVisible()
  await page.getByRole('button', { name: /Faults/i }).click()
  await expect(page.getByText(/One Withdrawal Drive Failed/i)).toBeVisible()

  // Measure frame time across 30 animation frames
  const perf = await page.evaluate(
    () =>
      new Promise<{ avgMs: number; fps: number }>((resolve) => {
        const times: number[] = []
        let last = performance.now()
        const tick = (now: number) => {
          times.push(now - last)
          last = now
          if (times.length >= 25) {
            const avg = times.reduce((a, b) => a + b, 0) / times.length
            resolve({ avgMs: Math.round(avg * 10) / 10, fps: Math.round((1000 / Math.max(1, avg)) * 10) / 10 })
          } else {
            requestAnimationFrame(tick)
          }
        }
        requestAnimationFrame(tick)
      }),
  )
  console.log('Browser render metrics (headless SwiftShader):', perf)
  expect(perf.avgMs).toBeLessThan(2000)
  expect(errors.filter((e) => !e.includes('favicon'))).toEqual([])
})
