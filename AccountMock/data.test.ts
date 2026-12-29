import {
  DEFAULT_ACCOUNT,
  formatBytes,
  isSafeUrl,
  isSectionId,
  isValidEmail,
  isValidHandle,
  normalizeHandle,
  serializeInitialData,
  validatePasswordChange
} from './data.ts'

import { describe, expect, test } from 'bun:test'

describe('Account data helpers', () => {
  test('normalizeHandle and isValidHandle enforce safe handles', () => {
    expect(normalizeHandle('  @Nina Alvarez!! ')).toBe('@ninaalvarez')
    expect(normalizeHandle('@@@')).toBe('@')
    expect(isValidHandle('@nalvarez')).toBe(true)
    expect(isValidHandle('@ab')).toBe(false)
    expect(isValidHandle('nalvarez')).toBe(false)
  })

  test('isValidEmail, isSafeUrl, and isSectionId validate inputs', () => {
    expect(isValidEmail('nina@tempo.local')).toBe(true)
    expect(isValidEmail('not-an-email')).toBe(false)
    expect(isSafeUrl('https://images.pexels.com/a.jpg')).toBe(true)
    expect(isSafeUrl('javascript:alert(1)')).toBe(false)
    expect(isSectionId('privacy')).toBe(true)
    expect(isSectionId('billing')).toBe(false)
  })

  test('validatePasswordChange reports clear validation errors', () => {
    expect(
      validatePasswordChange('', 'longpassword', 'longpassword')
    ).toBe('Enter your current password.')
    expect(validatePasswordChange('old', 'short', 'short')).toBe(
      'New password must be at least 8 characters.'
    )
    expect(
      validatePasswordChange('old', 'longpassword', 'different')
    ).toBe('New passwords do not match.')
    expect(
      validatePasswordChange('old', 'longpassword', 'longpassword')
    ).toBeNull()
  })

  test('formatBytes formats byte sizes cleanly', () => {
    expect(formatBytes(0)).toBe('0 B')
    expect(formatBytes(512)).toBe('512 B')
    expect(formatBytes(2048)).toBe('2.0 KB')
    expect(formatBytes(1572864)).toBe('1.50 MB')
  })

  test('serializeInitialData outputs escaped account payload', () => {
    const parsed = JSON.parse(serializeInitialData())
    expect(parsed.account.profile.handle).toBe(
      DEFAULT_ACCOUNT.profile.handle
    )
    expect(parsed.account.sessions.length).toBe(3)
    expect(parsed.account.recoveryCodes.length).toBe(6)
  })
})
