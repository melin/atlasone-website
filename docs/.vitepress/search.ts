// Index adjacent Han characters so queries also match inside unspaced sentences.
export function tokenize(text: string) {
  const parts = text.match(/\p{Script=Han}+|[\p{L}\p{N}_]+/gu) ?? []
  return parts.flatMap(part => {
    if (!/^\p{Script=Han}/u.test(part)) return [part]
    const chars = Array.from(part)
    return chars.length === 1 ? chars : chars.slice(1).map((c, i) => chars[i] + c)
  })
}
