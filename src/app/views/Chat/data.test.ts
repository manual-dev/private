import { describe, expect, test } from 'bun:test'
import {
  formatDuration,
  formatTimeLabel,
  serializeInitialData,
  slugifyChannelName,
  tokenizeMessageText
} from './data.ts'

describe('Chat data helpers', () => {
  test('tokenizeMessageText separates inline code, mentions, and channels', () => {
    const tokens = tokenizeMessageText('Ping @nina about #design-systems and `scrollbar-gutter` now')
    expect(tokens).toEqual([
      { type: 'text', value: 'Ping ' },
      { type: 'mention', value: '@nina' },
      { type: 'text', value: ' about ' },
      { type: 'channel', value: '#design-systems' },
      { type: 'text', value: ' and ' },
      { type: 'code', value: 'scrollbar-gutter' },
      { type: 'text', value: ' now' }
    ])
  })

  test('slugifyChannelName normalizes channel names cleanly', () => {
    expect(slugifyChannelName('  Ship Notes!! 2026  ')).toBe('ship-notes-2026')
    expect(slugifyChannelName('design---ops')).toBe('design-ops')
  })

  test('formatDuration formats huddle timers with zero padding', () => {
    expect(formatDuration(0)).toBe('00:00')
    expect(formatDuration(75)).toBe('01:15')
    expect(formatDuration(-4)).toBe('00:00')
  })

  test('formatTimeLabel formats 12-hour clock strings', () => {
    expect(formatTimeLabel(new Date(2026, 11, 23, 0, 5))).toBe('12:05 AM')
    expect(formatTimeLabel(new Date(2026, 11, 23, 14, 9))).toBe('2:09 PM')
  })

  test('serializeInitialData preserves member and conversation graph', () => {
    const parsed = JSON.parse(serializeInitialData())
    expect(parsed.currentUserId).toBe('nina')
    expect(parsed.conversations.length).toBeGreaterThanOrEqual(8)
    expect(Object.keys(parsed.members).length).toBe(6)
    expect(parsed.slashCommands.length).toBeGreaterThanOrEqual(4)
  })
})
