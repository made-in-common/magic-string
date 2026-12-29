/** The `charType` that `trimLines` passes to `trim`. */
export const LINE_BREAK_CHAR_TYPE = '[\\r\\n\\u2028\\u2029]'

const LINE_BREAKS = '\r\n\u2028\u2029'

function trimEndWhitespace(str: string): string {
  return str.trimEnd()
}

function trimEndLineBreaks(str: string): string {
  let end = str.length
  while (end > 0 && LINE_BREAKS.includes(str[end - 1]))
    end -= 1
  return str.slice(0, end)
}

/**
 * Returns a function that removes `charType` (defaults to `\s`) from the end of a string.
 *
 * An end-anchored regexp is retried from every character of a run that does not
 * reach the end, which is quadratic in the length of the run. Whitespace and line
 * breaks are trimmed backwards from the end instead. A custom `charType` can be
 * any pattern, so it still needs the regexp.
 */
export function createTrimEnd(charType?: string): (str: string) => string {
  // `\s` and `trimEnd` match the same characters: WhiteSpace and LineTerminator
  if (!charType || charType === '\\s')
    return trimEndWhitespace

  if (charType === LINE_BREAK_CHAR_TYPE)
    return trimEndLineBreaks

  const rx = new RegExp(`(?:${charType})+$`)
  return str => str.replace(rx, '')
}
