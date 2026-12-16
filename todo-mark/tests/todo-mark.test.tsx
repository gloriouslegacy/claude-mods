// todo-mark tests: block, piece and colour functions, and the reply drawn on a stand-in host (docs/spec/v2.17.0.md F1, v2.18.0.md F1)
import { expect, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'
import { cleanColor, splitBlocks, splitPieces } from '../hooks/mark'

const MARK = '▶ **할 일:** run `fable status` now'
const marks = (text: string) => splitBlocks(text).filter(b => b.isMark).map(b => b.text)
/** Pieces as short strings: `b:` bold, `c:` code, `bc:` both, `:` plain. */
const pieces = (line: string) => splitPieces(line).map(p => `${p.isBold ? 'b' : ''}${p.isCode ? 'c' : ''}:${p.text}`)

// T1.1
test('T1.1 only the to-do lines are picked: first, middle, last, two in a row', () => {
  expect(splitBlocks(`${MARK}\nafter`)).toEqual([
    { isMark: true, text: MARK, hasGap: false },
    { isMark: false, text: 'after', hasGap: false },
  ])
  expect(splitBlocks(`\nIntro\nmore\n\n${MARK}\n\n\nOutro\n\n- a\n`)).toEqual([
    { isMark: false, text: 'Intro\nmore', hasGap: false },
    { isMark: true, text: MARK, hasGap: true },
    { isMark: false, text: 'Outro\n\n- a', hasGap: true },
  ])
  expect(splitBlocks(`Intro\n${MARK}`).map(b => b.isMark)).toEqual([false, true])
  expect(splitBlocks(`${MARK}\n▶ **할 일:** two`)).toEqual([
    { isMark: true, text: MARK, hasGap: false },
    { isMark: true, text: '▶ **할 일:** two', hasGap: false },
  ])
  expect(splitBlocks('')).toEqual([])
})

// T1.2
test('T1.2 a to-do line inside a fence is not picked, one after the fence is', () => {
  const inside = '▶ **할 일:** inside'
  for (const [open, close] of [
    ['```', '```'],
    ['```sh', '```  '],
    ['~~~ a `b`', '~~~~'],
    ['`````', '`````'],
    ['  ```', '  ```'],
    ['- ```sh', '  ```'],
    ['1. ~~~', '   ~~~'],
    ['2) ```', '   ```'],
    ['> - ```', '> ```'],
  ]) {
    expect(marks(`${open}\n${inside}\n${close}\n${MARK}`), open).toEqual([MARK])
  }
  // neither a shorter run, the other character, nor a run with text behind it closes a fence
  for (const still of ['```', '~~~~', '```` x']) expect(marks(`\`\`\`\`\n${still}\n${inside}`), still).toEqual([])
  expect(marks(`Intro\n\`\`\`sh\n${inside}`)).toEqual([])
  // a backtick in the info string: an inline code line, not a fence
  expect(marks(`\`\`\`a\`\`\` b\n${MARK}`)).toEqual([MARK])
})

// T1.3
test('T1.3 an indented, listed, quoted or unbold line is not a to-do line', () => {
  for (const line of [' ▶ **할 일:** x', '  - ▶ **할 일:** x', '> ▶ **할 일:** x', '▶ 할 일: x', 'see ▶ **할 일:** x', '▶ **할일:** x']) {
    expect(marks(line), line).toEqual([])
  }
})

// T1.4
test('T1.4 the blocks joined hold every line of the source in order, blank lines aside', () => {
  const filled = (s: string) => s.split('\n').filter(l => l.trim() !== '').join('\n')
  const text = `\n    indented\n\n| a | b |\n|---|---|\n${MARK}\n${MARK}  \n\n\`\`\`sh\n\n${MARK}\n\`\`\`\n \n${MARK}\n\n- x\n  - y\n\n`
  expect(filled(splitBlocks(text).map(b => b.text).join('\n'))).toBe(filled(text))
  expect(marks(text)).toHaveLength(3)
  expect(splitBlocks(text)[0]?.text.startsWith('    indented')).toBe(true)
})

// T1.5
test('T1.5 a to-do line in pieces: code before bold, what has no pair as written', () => {
  expect(pieces(MARK)).toEqual([':▶ ', 'b:할 일:', ': run ', 'c:fable status', ': now'])
  expect(pieces('a **b** c')).toEqual([':a ', 'b:b', ': c'])
  expect(pieces('**a `b` c**')).toEqual(['b:a ', 'bc:b', 'b: c'])
  expect(pieces('`a ** b` c')).toEqual(['c:a ** b', ': c'])
  expect(pieces('``a ` b`` c')).toEqual(['c:a ` b', ': c'])
  expect(pieces('`` `a` ``')).toEqual(['c:`a`'])
  expect(pieces('a ` b')).toEqual([':a ` b'])
  expect(pieces('a `` b ` c')).toEqual([':a `` b ` c'])
  expect(splitPieces('**a** b ** c').map(p => p.text).join('')).toBe('a b ** c')
  expect(splitPieces('a ** `b` c').some(p => p.isBold)).toBe(false)
  expect(pieces('[x](https://a.b) *c*')).toEqual([':[x](https://a.b) *c*'])
})

// T1.6
test('T1.6 an empty, blank or non-string colour is error; any other is kept', () => {
  for (const value of ['', '  ', undefined, null, 3, true, ['x']]) expect(cleanColor(value)).toBe('error')
  expect(cleanColor('#ff0000')).toBe('#ff0000')
  expect(cleanColor(' claude ')).toBe('claude')
})

// T1.7
type Mount = { surface?: 'terminal' | 'desktop' | 'vscode' | 'mobile'; isFirstOfReply?: boolean; isSummary?: true }

/** The block drawn over a host whose own drawing is a Box keyed `engine`. */
const draw = async ([$, on]: Parameters<TestBody>, text: string, { surface = 'terminal', isFirstOfReply = true, isSummary }: Mount = {}) => {
  on('ui.render', ($$, e) => {
    const { Box } = $$.ui.resolve(e)
    return <Box key="engine" />
  })
  return $.ui.mount({ plugin: 'todo-mark', surface, component: 'AssistantMessage', props: { text, isFirstOfReply, ...(isSummary && { isSummary }) } })
}

const REPLY = `Intro\n\n${MARK}\nOutro`

test('T1.7 a block without a to-do line keeps the host drawing', async ($, on) => {
  const ui = await draw([$, on], `Intro\n\`\`\`\n${MARK}\n\`\`\``)
  expect(await ui.drawn()).toMatchObject({ type: 'Box', props: { key: 'engine' } })
})

test('T1.7 a summary block keeps the host drawing', async ($, on) => {
  const ui = await draw([$, on], REPLY, { isSummary: true })
  expect(await ui.drawn()).toMatchObject({ type: 'Box', props: { key: 'engine' } })
})

for (const surface of ['desktop', 'vscode', 'mobile'] as const) {
  test(`T1.7 ${surface} keeps the host drawing`, async ($, on) => {
    const ui = await draw([$, on], REPLY, { surface })
    expect(await ui.drawn()).toMatchObject({ type: 'Box', props: { key: 'engine' } })
  })
}

test('T1.7 the to-do line takes the default colour, the rest is Markdown, a gap only where a blank line was', async ($, on) => {
  const ui = await draw([$, on], REPLY)
  expect(await ui.find({ key: 'engine' })).toBeUndefined()
  expect((await ui.findAll({ type: 'Markdown' })).map(m => m.props.text)).toEqual(['Intro', 'Outro'])
  const texts = await ui.findAll({ type: 'Text' })
  expect(texts[0]?.text).toBe('● ')
  expect(texts[1]?.text).toBe('▶ 할 일: run fable status now')
  expect(texts[1]?.props.color).toBe('error')
  expect(texts.find(t => t.text === '할 일:')?.props).toMatchObject({ bold: true, color: 'error' })
  expect(texts.find(t => t.text === 'fable status')?.props).toMatchObject({ color: 'permission' })
  const boxes = await ui.findAll({ type: 'Box' })
  // outer, bullet, column, then one per block
  expect(boxes.map(b => b.props.marginTop ?? null)).toEqual([1, null, null, 0, 1, 0])
})

test('T1.7 the colour setting paints the line; a later block has no bullet', { options: { color: ' #ff0000 ' } }, async ($, on) => {
  const ui = await draw([$, on], MARK, { isFirstOfReply: false })
  const texts = await ui.findAll({ type: 'Text' })
  expect(texts[0]?.text).toBe('  ')
  expect(texts[1]?.props.color).toBe('#ff0000')
  expect(await ui.find({ type: 'Markdown' })).toBeUndefined()
})

// T1.8
test('T1.8 100,000 characters split within a second each', () => {
  const timed = (name: string, text: string) => {
    expect(text.length >= 100_000, name).toBe(true)
    const start = Date.now()
    for (const b of splitBlocks(text)) if (b.isMark) splitPieces(b.text)
    expect(Date.now() - start < 1000, name).toBe(true)
  }
  const head = '▶ **할 일:** '
  timed('one long line', head + 'a'.repeat(100_000))
  timed('thousands of to-do lines', `${head}x\n`.repeat(10_000))
  // every run has its own length or no partner, so none closes
  const lone = Array.from({ length: 440 }, (_, i) => '`'.repeat(i + 1)).join(' ')
  timed('unpaired backticks in one line', `${head}${lone}${'*'.repeat(3_000)}`)
  timed('a to-do line per unpaired backtick', `${head}\` x\n`.repeat(30_000))
  timed('backticks with a backtick in the info string', `${'`'.repeat(99_998)} \``)
  timed('a long run of indentation', `${' '.repeat(100_000)}x`)
  timed('a long run of quote and list markers', `${'> - 1. '.repeat(15_000)}x`)
})

// v2.18.0 F1: a to-do line behind a list marker
const LISTED = '- ▶ **할 일:** x'

test('v2.18.0 T1.1 a to-do line behind each list marker is picked, the marker in the first plain piece', () => {
  for (const marker of ['-', '*', '+', '2.', '3)', '10.']) {
    const line = `${marker} ▶ **할 일:** run **it** now`
    expect(marks(line), marker).toEqual([line])
    expect(splitPieces(line).map(p => p.text).join(''), marker).toBe(line.replaceAll('**', ''))
    expect(splitPieces(line)[0], marker).toEqual({ text: `${marker} ▶ `, isBold: false, isCode: false })
  }
})

test('v2.18.0 T1.2 malformed or followed by an indented line is not picked; followed by a flush line or fence is', () => {
  for (const text of [
    `\`\`\`\n${LISTED}\n\`\`\``,
    '-\t▶ **할 일:** x',
    `  ${LISTED}`,
    '> ▶ **할 일:** x',
    '-▶ **할 일:** x',
    '-  ▶ **할 일:** x',
    '- [ ] ▶ **할 일:** x',
    '1234567890. ▶ **할 일:** x',
    '- ▶ 할 일: x',
    `${LISTED}\n  - a`,
    `${LISTED}\n  more`,
    `${LISTED}\n \n    code`,
  ]) {
    expect(marks(text), text).toEqual([])
  }
  expect(marks(`${LISTED}\n\nafter`)).toEqual([LISTED])
  expect(marks(`${LISTED}\n\`\`\`\n  code\n\`\`\``)).toEqual([LISTED])
  // a line with no list marker keeps the v2.17.0 rule
  expect(marks(`${MARK}\n  more`)).toEqual([MARK])
})

const LIST = '- fixing: x\n- ▶ **할 일:** register the key again.\n- reviewing: y'

test('v2.18.0 T1.3 a to-do line mid-list splits it into Markdown on each side with no gap', async ($, on) => {
  expect(splitBlocks(LIST)).toEqual([
    { isMark: false, text: '- fixing: x', hasGap: false },
    { isMark: true, text: '- ▶ **할 일:** register the key again.', hasGap: false },
    { isMark: false, text: '- reviewing: y', hasGap: false },
  ])
  const ui = await draw([$, on], LIST)
  expect((await ui.findAll({ type: 'Markdown' })).map(m => m.props.text)).toEqual(['- fixing: x', '- reviewing: y'])
  const texts = await ui.findAll({ type: 'Text' })
  expect(texts[1]?.text).toBe('- ▶ 할 일: register the key again.')
  expect(texts.find(t => t.text === '- ▶ ')?.props.color).toBe('error')
  expect((await ui.findAll({ type: 'Box' })).map(b => b.props.marginTop ?? null)).toEqual([1, null, null, 0, 0, 0])
})

test('v2.18.0 T1.4 the blocks joined hold every line of the source in order, listed to-do lines included', () => {
  const filled = (s: string) => s.split('\n').filter(l => l.trim() !== '').join('\n')
  const text = `- a\n${LISTED}\n  - c\n\n* ▶ **할 일:** d\n1. e\n2) ▶ **할 일:** f\n\n`
  expect(filled(splitBlocks(text).map(b => b.text).join('\n'))).toBe(filled(text))
  expect(marks(text)).toEqual(['* ▶ **할 일:** d', '2) ▶ **할 일:** f'])
})

test('v2.18.0 T1.6 100,000 characters of listed to-do lines split within a second', () => {
  const text = `${LISTED}\n`.repeat(7_000)
  expect(text.length >= 100_000).toBe(true)
  const start = Date.now()
  for (const b of splitBlocks(text)) if (b.isMark) splitPieces(b.text)
  expect(Date.now() - start < 1000).toBe(true)
})
