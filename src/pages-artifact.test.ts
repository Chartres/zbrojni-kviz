import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// upload-pages-artifact drops dotfiles unless told otherwise, so public/.well-known/security.txt
// was built into dist but 404 on the live site (found by the 8 Dec 2026 live journey pass).
describe('Pages artifact', () => {
  it('keeps public/.well-known when it exists', () => {
    expect(existsSync('public/.well-known/security.txt')).toBe(true)
    const ci = readFileSync('.github/workflows/ci.yml', 'utf8')
    const step = ci.split('actions/upload-pages-artifact')[1] ?? ''
    expect(step.split('\n\n')[0]).toMatch(/include-hidden-files:\s*true/)
  })
})
