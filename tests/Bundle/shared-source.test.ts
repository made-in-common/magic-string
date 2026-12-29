import { assert, describe, it } from 'vitest'
import { Bundle } from '../../src/index.ts'
import { IntegrityCheckingMagicString as MagicString } from '../__utils/IntegrityCheckingMagicString.ts'

describe('bundle', () => {
  describe('shared source', () => {
    it('indents each occurrence of a reused MagicString once', () => {
      const source = new MagicString('let n = 1;', { filename: 'source.js' })
      const bundle = new Bundle().addSource(source).addSource(source)

      assert.equal(bundle.indent('  ').toString(), '  let n = 1;\n  let n = 1;')
      assert.deepEqual(bundle.generateDecodedMap({ includeContent: true }).sourcesContent, ['let n = 1;'])
    })

    it('does not indent a reused occurrence in the middle of a line', () => {
      const source = new MagicString('token')
      const bundle = new Bundle({ separator: ';' }).addSource(source).addSource({ content: source })

      assert.equal(bundle.indent('  ').toString(), '  token;token')
    })

    it('respects per-occurrence indentExclusionRanges on a reused MagicString', () => {
      const source = new MagicString('a\nb')
      const bundle = new Bundle()
        .addSource({
          content: source,
          indentExclusionRanges: [0, 3],
        })
        .addSource({ content: source })

      assert.equal(bundle.indent('  ').toString(), 'a\nb\n  a\n  b')
    })

    it('isolates a reused MagicString added again after an earlier indent', () => {
      const source = new MagicString('x')
      const bundle = new Bundle().addSource(source).addSource(source)

      bundle.indent('  ')
      bundle.addSource(source)
      bundle.indent('>')

      assert.equal(bundle.toString(), '>  x\n>  x\n>  x')
    })

    it('trims only the leading edge of the output', () => {
      const source = new MagicString('  text  ')
      const bundle = new Bundle().addSource(source).addSource(source)

      assert.equal(bundle.trimStart().toString(), 'text  \n  text  ')
    })

    it('trims only the trailing edge of the output', () => {
      const source = new MagicString('  text  ')
      const bundle = new Bundle().addSource(source).addSource(source)

      assert.equal(bundle.trimEnd().toString(), '  text  \n  text')
    })

    it('trims only outer edges across three occurrences without detaching untouched middle ones', () => {
      const source = new MagicString('  text  ')
      const bundle = new Bundle().addSource(source).addSource(source).addSource(source)

      assert.equal(bundle.trim().toString(), 'text  \n  text  \n  text')

      source.prepend('>')
      assert.equal(bundle.toString(), 'text  \n>  text  \n  text')
    })

    it('does not trim later occurrences when trimStart stops at a non-whitespace separator', () => {
      const source = new MagicString('   ')
      const bundle = new Bundle({ separator: ';' }).addSource(source).addSource(source)

      assert.equal(bundle.trimStart().toString(), ';   ')
    })

    it('keeps edits visible until an operation actually mutates a repeated source', () => {
      const source = new MagicString('  text  ')
      const bundle = new Bundle()
        .addSource(new MagicString('head'))
        .addSource(source)
        .addSource(source)
        .addSource(new MagicString('tail'))

      bundle.indent('')
      bundle.trimStart()
      bundle.trimEnd()

      source.prepend('>')
      assert.equal(bundle.toString(), 'head\n>  text  \n>  text  \ntail')

      assert.equal(bundle.indent('  ').toString(), '  head\n  >  text  \n  >  text  \n  tail')
    })
  })
})
