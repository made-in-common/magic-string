const DRIVE = /^[a-z]:$/i

export function getRelativePath(from: string, to: string): string {
  if (/^(?:https?|file):\/\//i.test(to))
    return to

  const fromParts = from.split(/[/\\]/)
  const toParts = to.split(/[/\\]/)

  fromParts.pop() // get dirname

  // No relative path leads from a relative directory to a rooted target
  // without knowing where that directory is, so the target stays absolute
  if (fromParts.length && toParts.length > 1 && toParts[0] === '' && fromParts[0] !== '')
    return toParts.join('/')

  // Windows drive letters are case-insensitive (`c:` and `C:` are the same
  // drive), and no relative path leads from one drive to another, so a target
  // on another drive stays absolute, as with `path.win32.relative`
  if (fromParts.length && toParts.length > 1 && DRIVE.test(fromParts[0]) && DRIVE.test(toParts[0])) {
    if (fromParts[0].toUpperCase() !== toParts[0].toUpperCase())
      return toParts.join('/')
    fromParts.shift()
    toParts.shift()
  }

  // Keep the target filename, which also ends the loop once the directories are exhausted
  while (toParts.length > 1 && fromParts[0] === toParts[0]) {
    fromParts.shift()
    toParts.shift()
  }

  if (fromParts.length) {
    let i = fromParts.length
    while (i--) fromParts[i] = '..'
  }

  return fromParts.concat(toParts).join('/')
}
