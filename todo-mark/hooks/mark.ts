// todo-mark: finds the to-do lines of a reply outside code fences, cuts one into plain, bold and code pieces, and cleans the colour setting.

/** A run of the reply's lines: one to-do line, or the markdown between two of them. */
export type Block = { isMark: boolean; text: string; hasGap: boolean }

/** A stretch of a to-do line drawn in one style. */
export type Piece = { text: string; isBold: boolean; isCode: boolean }

// The text is agreed with Claude Orchestration (fable v0.43.0), which writes it; a list marker before it is taken too, for replies that break that rule.
const MARK = /^(?:([-*+]|\d{1,9}[.)]) )?▶ \*\*할 일:\*\*/
// A fence may open behind indentation, quote marks and list markers; a backtick in a backtick fence's info string makes it no fence.
const OPEN = /^(?:[\s>]|(?:[-*+]|\d{1,9}[.)])(?=\s))*(?:(`{3,})[^`]*$|(~{3,}))/
const CLOSE = /^[\s>]*(`{3,}|~{3,})\s*$/

/** Whether the next non-blank line is indented: a listed to-do line then has sub-items or a continuation that splitting would unnest. */
const hasIndentedNext = (lines: string[], at: number): boolean => {
  let next = at + 1
  while (lines[next]?.trim() === '') next++
  return /^[ \t]/.test(lines[next] ?? '')
}

/** The reply as blocks in order. Blank lines at a block's edges are left out; `hasGap` says one stood before it. */
export const splitBlocks = (text: string): Block[] => {
  const lines = text.split('\n')
  const spans: { isMark: boolean; from: number; to: number }[] = []
  let fence = ''
  lines.forEach((line, at) => {
    if (line.trim() === '') return
    const mark = fence === '' ? MARK.exec(line) : null
    const isMark = mark !== null && !(mark[1] && hasIndentedNext(lines, at))
    if (fence === '') {
      const open = OPEN.exec(line)
      fence = open?.[1] ?? open?.[2] ?? ''
    } else if (CLOSE.exec(line)?.[1]?.startsWith(fence)) {
      fence = ''
    }
    const last = spans.at(-1)
    if (last && !last.isMark && !isMark) last.to = at
    else spans.push({ isMark, from: at, to: at })
  })
  return spans.map(({ isMark, from, to }, i) => ({
    isMark,
    text: lines.slice(from, to + 1).join('\n'),
    hasGap: i > 0 && from - (spans[i - 1]?.to ?? 0) > 1,
  }))
}

/** Cuts out the code spans: a backtick run closed by the next run of the same length. */
const splitCode = (line: string): { text: string; isCode: boolean }[] => {
  const runs = [...line.matchAll(/`+/g)].map(m => ({ at: m.index, size: m[0].length, close: -1 }))
  // Looked up from the right once, so that many unpaired runs stay linear.
  const nextOfSize = new Map<number, number>()
  for (const run of [...runs].reverse()) {
    run.close = nextOfSize.get(run.size) ?? -1
    nextOfSize.set(run.size, run.at)
  }
  const parts: { text: string; isCode: boolean }[] = []
  let from = 0
  for (const { at, size, close } of runs) {
    if (at < from || close < 0) continue
    const code = line.slice(at + size, close)
    parts.push({ text: line.slice(from, at), isCode: false })
    parts.push({ text: code.trim() !== '' && code.startsWith(' ') && code.endsWith(' ') ? code.slice(1, -1) : code, isCode: true })
    from = close + size
  }
  parts.push({ text: line.slice(from), isCode: false })
  return parts
}

/** A to-do line as styled pieces: code first, then `**` pairs in what is not code. What has no pair stays as written. */
export const splitPieces = (line: string): Piece[] => {
  const parts = splitCode(line).map(p => ({ ...p, texts: p.isCode ? [p.text] : p.text.split('**') }))
  let markers = parts.reduce((sum, p) => sum + p.texts.length - 1, 0)
  const pieces: Piece[] = []
  let isBold = false
  for (const { texts, isCode } of parts) {
    texts.forEach((text, i) => {
      let shown = text
      if (i > 0) {
        // A lone last marker has nothing to pair with.
        if (markers === 1 && !isBold) shown = `**${text}`
        else isBold = !isBold
        markers--
      }
      if (shown !== '') pieces.push({ text: shown, isBold, isCode })
    })
  }
  return pieces
}

/** The colour to paint with; anything but a non-blank string is the theme's `error`. */
export const cleanColor = (value: unknown): string => (typeof value === 'string' && value.trim()) || 'error'
