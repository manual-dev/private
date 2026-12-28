import { expect, test } from 'bun:test'
import { formatTimestamp, parseTimestampToSec } from './utils.ts'

test('formatTimestamp formats mm:ss with zero padding', () => {
  expect(formatTimestamp(0)).toBe('00:00')
  expect(formatTimestamp(65)).toBe('01:05')
  expect(formatTimestamp(1540)).toBe('25:40')
  expect(formatTimestamp(-5)).toBe('00:00')
})

test('parseTimestampToSec handles valid and invalid tokens', () => {
  expect(parseTimestampToSec('08:12')).toBe(492)
  expect(parseTimestampToSec('00:00')).toBe(0)
  expect(parseTimestampToSec('25:59')).toBe(1559)
  expect(parseTimestampToSec('12:75')).toBeNull()
  expect(parseTimestampToSec('invalid')).toBeNull()
})
