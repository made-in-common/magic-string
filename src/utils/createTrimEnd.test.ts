import { assert, describe, it } from 'vitest'
import { createTrimEnd, LINE_BREAK_CHAR_TYPE } from './createTrimEnd.ts'

describe('createTrimEnd', () => {
  it.each([
    ['whitespace', undefined, '\\s'],
    ['explicit \\s', '\\s', '\\s'],
    ['line breaks', LINE_BREAK_CHAR_TYPE, LINE_BREAK_CHAR_TYPE],
  ])('trims the same characters as the regexp for %s', (_, charType, pattern) => {
    const trimEnd = createTrimEnd(charType)
    const rx = new RegExp(`(?:${pattern})+$`)

    for (let code = 0; code <= 0xFFFF; code += 1) {
      const char = String.fromCharCode(code)
      const str = `${char}a${char}${char}`
      if (trimEnd(str) !== str.replace(rx, ''))
        assert.fail(`differs for U+${code.toString(16).padStart(4, '0')}`)
    }
  })

  it('returns an empty string when everything is trimmed', () => {
    assert.equal(createTrimEnd()(' \n\t'), '')
    assert.equal(createTrimEnd(LINE_BREAK_CHAR_TYPE)('\r\n\u2028\u2029'), '')
    assert.equal(createTrimEnd('ab')('abab'), '')
  })

  it('stays linear for explicit \\s', () => {
    const run = ' '.repeat(100_000)
    assert.equal(createTrimEnd('\\s')(`a${run}b `), `a${run}b`)
  })
})
