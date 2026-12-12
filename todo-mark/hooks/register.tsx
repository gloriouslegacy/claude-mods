// todo-mark: draws a reply block that holds to-do lines itself, those lines coloured and the rest as the host's own markdown.
import type { Register } from 'claude-code'
import { cleanColor, splitBlocks, splitPieces } from './mark'

export const register: Register = (on, options) => {
  const color = cleanColor(options.color)

  on('ui.render', { component: 'AssistantMessage' }, ($, e, next) => {
    if (e.surface !== 'terminal' || e.props.isSummary) return next(e)
    const blocks = splitBlocks(e.props.text)
    if (!blocks.some(b => b.isMark)) return next(e)
    // Never next() from here on: after a next() with changed text, a failure leaves that cut text on screen as the reply.
    const { Box, Markdown, Text } = $.ui.resolve(e)
    return (
      <Box marginTop={1}>
        <Box flexShrink={0}>
          <Text>{e.props.isFirstOfReply ? '● ' : '  '}</Text>
        </Box>
        <Box flexDirection="column" flexGrow={1}>
          {blocks.map(b => (
            <Box marginTop={b.hasGap ? 1 : 0}>
              {b.isMark ? (
                <Text color={color}>
                  {splitPieces(b.text).map(p => (
                    <Text bold={p.isBold} color={p.isCode ? 'permission' : color}>
                      {p.text}
                    </Text>
                  ))}
                </Text>
              ) : (
                <Markdown text={b.text} />
              )}
            </Box>
          ))}
        </Box>
      </Box>
    )
  })
}
