import { expect, test } from 'bun:test'
import {
  INITIAL_ROOMS,
  MEMBERS,
  formatTimestamp,
  parseTimestampToSec,
  serializeInitialData
} from './data.ts'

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

test('serializeInitialData preserves rooms and member graph', () => {
  const parsed = JSON.parse(serializeInitialData())
  expect(parsed.rooms.length).toBe(INITIAL_ROOMS.length)
  expect(Object.keys(parsed.members).length).toBe(Object.keys(MEMBERS).length)
  expect(parsed.rooms[0].moments.length).toBeGreaterThan(0)
})
