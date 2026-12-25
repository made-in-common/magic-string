import { describe, expect, it } from 'vitest'
import MagicString, { Bundle } from '../../src/index.ts'

describe('bundle with a reused MagicString', () => {
  it('indents each occurrence once', () => {
    const source = new MagicString('let n = 1;', { filename: 'source.js' })
    const bundle = new Bundle().addSource(source).addSource(source)

    expect(bundle.indent('  ').toString()).toBe('  let n = 1;\n  let n = 1;')
    expect(bundle.generateDecodedMap({ includeContent: true }).sourcesContent).toEqual(['let n = 1;'])
  })

  it('does not indent an occurrence in the middle of a line', () => {
    const source = new MagicString('token')
    const bundle = new Bundle({ separator: ';' }).addSource(source).addSource({ content: source })

    expect(bundle.indent('  ').toString()).toBe('  token;token')
  })

  it('trims only the leading edge of the output', () => {
    const source = new MagicString('  text  ')
    const bundle = new Bundle().addSource(source).addSource(source)

    expect(bundle.trimStart().toString()).toBe('text  \n  text  ')
  })

  it('trims only the trailing edge of the output', () => {
    const source = new MagicString('  text  ')
    const bundle = new Bundle().addSource(source).addSource(source)

    expect(bundle.trimEnd().toString()).toBe('  text  \n  text')
  })

  it('keeps edits visible until bundle operations need to distinguish occurrences', () => {
    const source = new MagicString('text')
    const bundle = new Bundle().addSource(source).addSource(source)
    source.prepend('>')
    expect(bundle.toString()).toBe('>text\n>text')

    expect(bundle.indent('  ').toString()).toBe('  >text\n  >text')
  })
})
