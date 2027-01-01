import { expect, test } from 'vitest'
import { describeError } from './reports'

test('crash reports never carry saved data', () => {
  let bad: unknown
  try {
    JSON.parse('{"bills":[{"units":155,"total":5320')
  } catch (e) {
    bad = e
  }
  expect(describeError(bad).message).toBe('SyntaxError')
  expect(describeError(new Error('Bad total 5,320.50 in "home 7"')).message).toBe('Error: Bad total … in …')
  expect(describeError('5320')).toEqual({ message: 'Unknown error', stacktrace: [] })
})

test('crash reports say where the error was', () => {
  const error = new TypeError('x is not a function')
  error.stack = `TypeError: x is not a function
    at drawCard (https://localhost/assets/index-Ab1.js:120:7)
    at https://localhost/assets/index-Ab1.js:9:3`
  expect(describeError(error).stacktrace).toEqual([
    { functionName: 'drawCard', fileName: 'index-Ab1.js', lineNumber: 120 },
    { functionName: 'anonymous', fileName: 'index-Ab1.js', lineNumber: 9 },
  ])
})
