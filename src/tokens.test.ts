import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

test('CSS colours match DESIGN.md', () => {
  const frontmatter = readFileSync('DESIGN.md', 'utf8').split('---')[1]
  const css = readFileSync('src/tokens.css', 'utf8')
  const pick = (text: string, pattern: RegExp) =>
    Object.fromEntries([...text.matchAll(pattern)].map(([, name, hex]) => [name, hex.toLowerCase()]))

  const design = pick(frontmatter, /^ {2}([\w-]+): "(#[0-9a-f]{6})"/gim)
  expect(Object.keys(design).length).toBeGreaterThan(10)
  expect(pick(css, /--([\w-]+): (#[0-9a-f]{6});/gi)).toEqual(design)
})
