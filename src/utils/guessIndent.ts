export function guessIndent(code: string): string | null {
  // one pass over the line starts, instead of splitting into lines and
  // filtering them with regexps
  let tabbed = 0
  let spaced = 0
  let min = Infinity

  // A lone `\r`, `\u2028` or `\u2029` starts a line just like `\n` does, so
  // line starts after one count too. Without any of them (the LF and CRLF
  // cases) the walk stays on `indexOf`.
  const terminatorRx = /[\u2028\u2029]|\r(?!\n)/.test(code)
    ? /[\n\r\u2028\u2029]/g
    : null

  let start = 0
  while (true) {
    const char = code.charCodeAt(start)
    if (char === 9 /* \t */ || (char === 32 /* space */ && code.charCodeAt(start + 1) === 32)) {
      // a whitespace-only line says nothing about the indent, so trailing
      // whitespace on blank lines must not shrink or flip the guess
      let spacesEnd = start
      while (code.charCodeAt(spacesEnd) === 32) spacesEnd++
      let end = spacesEnd
      while (code.charCodeAt(end) === 9 || code.charCodeAt(end) === 32) end++
      const nextChar = code.charCodeAt(end)
      const isBlank = Number.isNaN(nextChar)
        || nextChar === 10 /* \n */
        || nextChar === 13 /* \r */
        || nextChar === 0x2028
        || nextChar === 0x2029
      if (!isBlank) {
        if (char === 9) {
          tabbed++
        }
        else {
          spaced++
          if (spacesEnd - start < min)
            min = spacesEnd - start
        }
      }
    }

    let next: number
    if (terminatorRx) {
      terminatorRx.lastIndex = start
      next = terminatorRx.exec(code)?.index ?? -1
    }
    else {
      next = code.indexOf('\n', start)
    }
    if (next === -1)
      break
    start = next + 1
  }

  if (tabbed === 0 && spaced === 0) {
    return null
  }

  // More lines tabbed than spaced? Assume tabs, and
  // default to tabs in the case of a tie (or nothing
  // to go on)
  if (tabbed >= spaced) {
    return '\t'
  }

  // Otherwise, we need to guess the multiple
  return ' '.repeat(min)
}
