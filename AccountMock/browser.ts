import {
  ACCOUNT_SECTIONS,
  ACCOUNT_STORAGE_KEY,
  MAX_NOTE_LENGTH,
  WORKSPACE_STORAGE_GROUPS,
  formatBytes,
  isSafeUrl,
  isSectionId,
  isValidEmail,
  isValidHandle,
  normalizeHandle,
  validatePasswordChange
} from './data.ts'

import type {
  AccountData,
  AccountInitialPayload,
  AccountSection,
  DigestCadence,
  ReadingFont,
  UiDensity
} from './data.ts'

interface AccountRuntime {
  root: HTMLElement
  controller: AbortController
  seed: AccountData
  saved: AccountData
  draftProfile: AccountData['profile']
  section: AccountSection
  confirmResetId: string | null
  confirmResetTimer: number | null
}

const textEncoder = new TextEncoder()
let rt: AccountRuntime | null = null
let navBound = false

function cloneAccount(data: AccountData): AccountData {
  return {
    profile: { ...data.profile },
    privacy: { ...data.privacy },
    appearance: { ...data.appearance },
    notifications: { ...data.notifications },
    twoFactorEnabled: data.twoFactorEnabled,
    sessions: data.sessions.map((session) => ({ ...session })),
    recoveryCodes: data.recoveryCodes.slice()
  }
}

function esc(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function toast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

function byId<T extends HTMLElement = HTMLElement>(
  id: string
): T | null {
  return rt ? rt.root.querySelector<T>(`#${id}`) : null
}

function setHidden(id: string, hidden: boolean): void {
  const node = byId(id)
  if (node) {
    node.hidden = hidden
  }
}

function setText(id: string, text: string): void {
  const node = byId(id)
  if (node) {
    node.textContent = text
  }
}

function setHtml(id: string, html: string): void {
  const node = byId(id)
  if (node) {
    node.innerHTML = html
  }
}

function setInputValue(id: string, value: string): void {
  const node = byId<
    HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
  >(id)
  if (node) {
    node.value = value
  }
}

function setChecked(id: string, checked: boolean): void {
  const node = byId<HTMLInputElement>(id)
  if (node) {
    node.checked = checked
  }
}

function setDisabled(id: string, disabled: boolean): void {
  const node = byId<HTMLButtonElement>(id)
  if (node) {
    node.disabled = disabled
  }
}

function showInlineError(id: string, message: string | null): void {
  if (!message) {
    setHidden(id, true)
    setText(id, '')
    return
  }
  setText(id, message)
  setHidden(id, false)
}

function readPayload(
  root: HTMLElement
): AccountInitialPayload | null {
  const raw = root
    .querySelector('#account-payload')
    ?.getAttribute('data-json')
  if (!raw) {
    return null
  }
  try {
    return JSON.parse(raw) as AccountInitialPayload
  } catch {
    return null
  }
}

function loadAccount(seed: AccountData): AccountData {
  try {
    const raw = localStorage.getItem(ACCOUNT_STORAGE_KEY)
    if (!raw) {
      return cloneAccount(seed)
    }
    const parsed = JSON.parse(raw) as Partial<AccountData>
    return {
      profile: { ...seed.profile, ...(parsed.profile ?? {}) },
      privacy: { ...seed.privacy, ...(parsed.privacy ?? {}) },
      appearance: {
        ...seed.appearance,
        ...(parsed.appearance ?? {})
      },
      notifications: {
        ...seed.notifications,
        ...(parsed.notifications ?? {})
      },
      twoFactorEnabled:
        typeof parsed.twoFactorEnabled === 'boolean'
          ? parsed.twoFactorEnabled
          : seed.twoFactorEnabled,
      sessions:
        Array.isArray(parsed.sessions) && parsed.sessions.length > 0
          ? parsed.sessions
          : seed.sessions.map((session) => ({ ...session })),
      recoveryCodes:
        Array.isArray(parsed.recoveryCodes) &&
        parsed.recoveryCodes.length > 0
          ? parsed.recoveryCodes
          : seed.recoveryCodes.slice()
    }
  } catch {
    return cloneAccount(seed)
  }
}

function persistAccount(): void {
  if (!rt) {
    return
  }
  try {
    localStorage.setItem(
      ACCOUNT_STORAGE_KEY,
      JSON.stringify(rt.saved)
    )
  } catch {
    return
  }
}

function isProfileDirty(): boolean {
  if (!rt) {
    return false
  }
  const a = rt.draftProfile
  const b = rt.saved.profile
  return (
    a.name !== b.name ||
    a.handle !== b.handle ||
    a.role !== b.role ||
    a.note !== b.note ||
    a.city !== b.city ||
    a.tz !== b.tz ||
    a.avatar !== b.avatar ||
    a.illustrated !== b.illustrated
  )
}

function syncUrl(section: AccountSection, replace = false): void {
  const url = new URL(location.href)
  if (section === 'profile') {
    url.searchParams.delete('section')
  } else {
    url.searchParams.set('section', section)
  }
  const next = `${url.pathname}${url.search}${url.hash}`
  if (
    next === `${location.pathname}${location.search}${location.hash}`
  ) {
    return
  }
  if (replace) {
    history.replaceState({ accountSection: section }, '', next)
  } else {
    history.pushState({ accountSection: section }, '', next)
  }
}

function measureKeys(keys: string[]): number {
  let total = 0
  try {
    for (const key of keys) {
      const value = localStorage.getItem(key)
      if (value !== null) {
        total += textEncoder.encode(value).byteLength
      }
    }
  } catch {
    return 0
  }
  return total
}

function readShellThemeLabel(): { preset: string; mode: string } {
  const shell = document.getElementById('shell')
  return {
    preset: shell?.dataset.preset ?? 'espresso',
    mode: shell?.dataset.theme ?? 'dark'
  }
}

function renderCardAndSnapshot(): void {
  if (!rt) {
    return
  }
  const p = rt.draftProfile
  const priv = rt.saved.privacy
  const illusCls = p.illustrated ? 'is-illus' : ''
  const cityLabel =
    priv.showCity && p.city.trim() ? p.city.trim() : 'City hidden'
  const dirLabel = priv.showInDirectory ? 'Visible' : 'Hidden'
  const dirCls = priv.showInDirectory ? 'is-on' : 'is-off'
  const noteHtml = p.note.trim()
    ? `<p class='ac-cp-note'>${esc(p.note.trim())}</p>`
    : ''
  const preview = byId('ac-card-preview')
  if (preview) {
    preview.dataset.hidden = priv.showInDirectory ? 'false' : 'true'
    preview.innerHTML = `<div class='ac-cp-top'><img src='${esc(p.avatar)}' alt='${esc(p.name)}' referrerpolicy='no-referrer' class='ac-avatar lg ${illusCls}' /><div class='ac-cp-id'><strong>${esc(p.name || 'Unnamed')}</strong><span>${esc(p.handle)} · ${esc(p.role || 'Member')}</span></div></div>${noteHtml}<div class='ac-cp-meta'><span>${esc(cityLabel)}</span><span aria-hidden='true'>·</span><span>Joined ${esc(p.joined)}</span></div><div class='ac-cp-foot'><span>Opt-out compact card</span><span class='ac-status-dot ${dirCls}'>${dirLabel}</span></div>`
  }

  const sideAvatar = byId<HTMLImageElement>('ac-side-avatar')
  if (sideAvatar) {
    sideAvatar.src = p.avatar
    sideAvatar.alt = p.name
    sideAvatar.className = p.illustrated
      ? 'ac-avatar is-illus'
      : 'ac-avatar'
  }
  setText('ac-side-name', p.name || 'Unnamed')
  setText('ac-side-handle', p.handle)

  const theme = readShellThemeLabel()
  setText('ac-sum-dir', priv.showInDirectory ? 'Listed' : 'Hidden')
  setText('ac-sum-2fa', rt.saved.twoFactorEnabled ? 'Enabled' : 'Off')
  setText('ac-sum-sessions', `${rt.saved.sessions.length} active`)
  setText('ac-sum-theme', theme.preset)
  setText('ac-active-theme', `${theme.preset} · ${theme.mode} mode`)
}

function renderDirtyState(): void {
  const dirty = isProfileDirty()
  setHidden('ac-dirty-pill', !dirty)
  setDisabled('ac-save-top-btn', !dirty)
  setDisabled('ac-discard-btn', !dirty)
}

function renderProfileInputs(): void {
  if (!rt) {
    return
  }
  const p = rt.draftProfile
  setInputValue('ac-in-name', p.name)
  setInputValue('ac-in-handle', p.handle)
  setInputValue('ac-in-role', p.role)
  setInputValue('ac-in-note', p.note)
  setInputValue('ac-in-city', p.city)
  setInputValue('ac-in-tz', p.tz)
  setInputValue('ac-in-avatar-url', '')
  setInputValue('ac-in-email', rt.saved.profile.email)
  setText('ac-note-count', `${p.note.length}/${MAX_NOTE_LENGTH}`)
  setText('ac-delete-expected', rt.saved.profile.handle)
  const delInput = byId<HTMLInputElement>('ac-delete-confirm-input')
  if (delInput) {
    delInput.placeholder = rt.saved.profile.handle
  }

  for (const btn of rt.root.querySelectorAll<HTMLButtonElement>(
    '[data-avatar-src]'
  )) {
    btn.setAttribute(
      'aria-pressed',
      btn.dataset.avatarSrc === p.avatar ? 'true' : 'false'
    )
  }
}

function renderControls(): void {
  if (!rt) {
    return
  }
  setChecked('ac-priv-directory', rt.saved.privacy.showInDirectory)
  setChecked('ac-priv-city', rt.saved.privacy.showCity)
  setChecked('ac-priv-events', rt.saved.privacy.showOnEvents)
  setChecked('ac-priv-anon-qa', rt.saved.privacy.anonQa)
  setChecked('ac-priv-spoilers', rt.saved.privacy.autoVeilSpoilers)
  setChecked('ac-priv-receipts', rt.saved.privacy.readReceipts)

  setChecked('ac-notif-mentions', rt.saved.notifications.mentions)
  setChecked('ac-notif-events', rt.saved.notifications.eventReminders)
  setChecked('ac-notif-hangouts', rt.saved.notifications.hangoutsLive)
  setChecked('ac-notif-wiki', rt.saved.notifications.wikiReviews)
  setInputValue('ac-notif-digest', rt.saved.notifications.digest)
  setInputValue('ac-quiet-start', rt.saved.notifications.quietStart)
  setInputValue('ac-quiet-end', rt.saved.notifications.quietEnd)
  setChecked('ac-sec-2fa', rt.saved.twoFactorEnabled)

  for (const btn of rt.root.querySelectorAll<HTMLButtonElement>(
    '[data-pref-font]'
  )) {
    btn.setAttribute(
      'aria-pressed',
      btn.dataset.prefFont === rt.saved.appearance.readingFont
        ? 'true'
        : 'false'
    )
  }
  for (const btn of rt.root.querySelectorAll<HTMLButtonElement>(
    '[data-pref-density]'
  )) {
    btn.setAttribute(
      'aria-pressed',
      btn.dataset.prefDensity === rt.saved.appearance.density
        ? 'true'
        : 'false'
    )
  }
  const reduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches
  setText('ac-motion-status', reduced ? 'Reduced' : 'Standard')
}

function renderSessions(): void {
  if (!rt) {
    return
  }
  const rows = rt.saved.sessions
    .map((session) => {
      const action = session.current
        ? `<span class='ac-mono-badge'>Current</span>`
        : `<button type='button' class='ac-ghost-btn sm' data-revoke-session='${esc(session.id)}'>Sign out</button>`
      return `<div class='ac-session-row'><div><strong>${esc(session.device)}</strong><span>${esc(session.browser)} · ${esc(session.location)} · ${esc(session.lastActive)}</span></div>${action}</div>`
    })
    .join('')
  setHtml('ac-sessions-list', rows)
  setDisabled(
    'ac-signout-others-btn',
    rt.saved.sessions.filter((session) => !session.current).length ===
      0
  )
}

function renderStorage(): void {
  if (!rt) {
    return
  }
  let totalBytes = 0
  const rows = WORKSPACE_STORAGE_GROUPS.map((group) => {
    const bytes = measureKeys(group.keys)
    totalBytes += bytes
    const keyMeta =
      group.keys.length === 1
        ? group.keys[0]
        : `${group.keys.length} keys`
    const resetLabel =
      rt!.confirmResetId === `store:${group.id}`
        ? 'Confirm reset'
        : 'Reset'
    const btnCls =
      rt!.confirmResetId === `store:${group.id}`
        ? 'ac-ghost-btn sm ac-danger'
        : 'ac-ghost-btn sm'
    return `<div class='ac-storage-row'><div><strong>${esc(group.label)}</strong><span>${esc(keyMeta)}</span></div><div class='ac-storage-right'><span class='ac-storage-size'>${esc(formatBytes(bytes))}</span><button type='button' class='${btnCls}' data-reset-storage='${esc(group.id)}'>${resetLabel}</button></div></div>`
  }).join('')
  setHtml('ac-storage-list', rows)
  setText('ac-storage-total', formatBytes(totalBytes))
}

function renderSection(): void {
  if (!rt) {
    return
  }
  const meta =
    ACCOUNT_SECTIONS.find((entry) => entry.id === rt!.section) ??
    ACCOUNT_SECTIONS[0]
  rt.root.dataset.section = rt.section
  setText('ac-top-title', meta.label)
  setText('ac-top-sub', meta.description)

  for (const btn of rt.root.querySelectorAll<HTMLButtonElement>(
    '[data-account-section]'
  )) {
    if (btn.dataset.accountSection === rt.section) {
      btn.setAttribute('aria-current', 'page')
    } else {
      btn.removeAttribute('aria-current')
    }
  }
  for (const section of ACCOUNT_SECTIONS) {
    setHidden(`ac-sec-${section.id}`, section.id !== rt.section)
  }
  if (rt.section === 'data') {
    renderStorage()
  }
  if (rt.section === 'security') {
    renderSessions()
  }
}

function renderAll(): void {
  renderProfileInputs()
  renderControls()
  renderSessions()
  renderStorage()
  renderCardAndSnapshot()
  renderDirtyState()
  renderSection()
}

function switchSection(
  section: AccountSection,
  pushUrl = true
): void {
  if (!rt) {
    return
  }
  rt.section = section
  if (pushUrl) {
    syncUrl(section)
  }
  renderSection()
  if (window.innerWidth <= 820) {
    document.dispatchEvent(new CustomEvent('window:close-drawers'))
  }
}

function armConfirm(key: string): boolean {
  if (!rt) {
    return false
  }
  if (rt.confirmResetId === key) {
    rt.confirmResetId = null
    if (rt.confirmResetTimer !== null) {
      window.clearTimeout(rt.confirmResetTimer)
      rt.confirmResetTimer = null
    }
    return true
  }
  rt.confirmResetId = key
  if (rt.confirmResetTimer !== null) {
    window.clearTimeout(rt.confirmResetTimer)
  }
  rt.confirmResetTimer = window.setTimeout(() => {
    if (rt) {
      rt.confirmResetId = null
      renderStorage()
      setText('ac-reset-account-btn', 'Reset defaults')
    }
  }, 3000)
  return false
}

function exportAccountJson(): void {
  if (!rt) {
    return
  }
  const bundle = {
    schema: 'tempo-account-v1',
    exportedAt: new Date().toISOString(),
    account: { ...rt.saved, recoveryCodes: undefined }
  }
  const blob = new Blob([JSON.stringify(bundle, null, 2)], {
    type: 'application/json'
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const dateTag = new Date().toISOString().slice(0, 10)
  link.href = url
  link.download = `tempo-account-${dateTag}.json`
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  toast('Account JSON downloaded')
}

function saveProfileDraft(): void {
  if (!rt) {
    return
  }
  const name = rt.draftProfile.name.trim()
  const handle = normalizeHandle(rt.draftProfile.handle)
  if (!name) {
    showInlineError(
      'ac-profile-error',
      'Display name cannot be empty.'
    )
    return
  }
  if (!isValidHandle(handle)) {
    showInlineError(
      'ac-profile-error',
      'Handle must be 3–24 lowercase letters, numbers, or underscores.'
    )
    return
  }
  showInlineError('ac-profile-error', null)
  rt.draftProfile.name = name
  rt.draftProfile.handle = handle
  rt.draftProfile.role = rt.draftProfile.role.trim() || 'Member'
  rt.draftProfile.note = rt.draftProfile.note
    .trim()
    .slice(0, MAX_NOTE_LENGTH)
  rt.draftProfile.city = rt.draftProfile.city.trim()
  rt.saved.profile = { ...rt.draftProfile }
  persistAccount()
  renderProfileInputs()
  renderCardAndSnapshot()
  renderDirtyState()
  toast('Profile saved')
}

function openRecoveryModal(): void {
  if (!rt) {
    return
  }
  setHtml(
    'ac-recovery-list',
    rt.saved.recoveryCodes
      .map((code) => `<code>${esc(code)}</code>`)
      .join('')
  )
  setHidden('ac-recovery-modal', false)
}

function handleClick(event: MouseEvent): void {
  if (!rt) {
    return
  }
  const target = event.target as HTMLElement | null
  if (!target) {
    return
  }

  const secBtn = target.closest<HTMLElement>('[data-account-section]')
  if (
    secBtn?.dataset.accountSection &&
    isSectionId(secBtn.dataset.accountSection)
  ) {
    switchSection(secBtn.dataset.accountSection)
    return
  }

  const avBtn = target.closest<HTMLElement>('[data-avatar-src]')
  if (avBtn?.dataset.avatarSrc) {
    rt.draftProfile.avatar = avBtn.dataset.avatarSrc
    rt.draftProfile.illustrated = avBtn.dataset.avatarIllus === 'true'
    for (const btn of rt.root.querySelectorAll<HTMLButtonElement>(
      '[data-avatar-src]'
    )) {
      btn.setAttribute(
        'aria-pressed',
        btn === avBtn ? 'true' : 'false'
      )
    }
    renderCardAndSnapshot()
    renderDirtyState()
    return
  }

  const fontBtn = target.closest<HTMLElement>('[data-pref-font]')
  if (fontBtn?.dataset.prefFont) {
    rt.saved.appearance.readingFont =
      fontBtn.dataset.prefFont === 'serif' ? 'serif' : 'sans'
    persistAccount()
    renderControls()
    toast(`Reading font: ${rt.saved.appearance.readingFont}`)
    return
  }

  const densityBtn = target.closest<HTMLElement>(
    '[data-pref-density]'
  )
  if (densityBtn?.dataset.prefDensity) {
    rt.saved.appearance.density =
      densityBtn.dataset.prefDensity === 'compact'
        ? 'compact'
        : 'comfortable'
    persistAccount()
    renderControls()
    toast(`Density: ${rt.saved.appearance.density}`)
    return
  }

  const revokeBtn = target.closest<HTMLElement>(
    '[data-revoke-session]'
  )
  if (revokeBtn?.dataset.revokeSession) {
    rt.saved.sessions = rt.saved.sessions.filter(
      (session) => session.id !== revokeBtn.dataset.revokeSession
    )
    persistAccount()
    renderSessions()
    renderCardAndSnapshot()
    toast('Session signed out')
    return
  }

  const resetStoreBtn = target.closest<HTMLElement>(
    '[data-reset-storage]'
  )
  if (resetStoreBtn?.dataset.resetStorage) {
    const groupId = resetStoreBtn.dataset.resetStorage
    const group = WORKSPACE_STORAGE_GROUPS.find(
      (entry) => entry.id === groupId
    )
    if (!group) {
      return
    }
    if (!armConfirm(`store:${groupId}`)) {
      renderStorage()
      return
    }
    try {
      for (const key of group.keys) {
        localStorage.removeItem(key)
      }
    } catch {
      return
    }
    if (groupId === 'account') {
      rt.saved = cloneAccount(rt.seed)
      rt.draftProfile = { ...rt.saved.profile }
      renderAll()
    } else {
      renderStorage()
    }
    toast(`Cleared ${group.label}`)
    return
  }

  if (target.closest('[data-copy-handle]')) {
    void navigator.clipboard
      ?.writeText(rt.draftProfile.handle)
      .catch(() => {})
    toast(`Copied ${rt.draftProfile.handle}`)
    return
  }
  if (target.closest('#ac-discard-btn')) {
    rt.draftProfile = { ...rt.saved.profile }
    showInlineError('ac-profile-error', null)
    renderProfileInputs()
    renderCardAndSnapshot()
    renderDirtyState()
    toast('Changes discarded')
    return
  }
  if (
    target.closest('#ac-open-themes-btn') ||
    target.closest('#ac-aside-theme-btn')
  ) {
    document.getElementById('tp-panel')?.togglePopover?.()
    return
  }
  if (
    target.closest('#ac-export-btn') ||
    target.closest('#ac-aside-export-btn')
  ) {
    exportAccountJson()
    return
  }
  if (target.closest('#ac-signout-others-btn')) {
    rt.saved.sessions = rt.saved.sessions.filter(
      (session) => session.current
    )
    persistAccount()
    renderSessions()
    renderCardAndSnapshot()
    toast('Signed out other sessions')
    return
  }
  if (target.closest('#ac-recovery-btn')) {
    openRecoveryModal()
    return
  }
  if (target.closest('#ac-copy-recovery-btn')) {
    void navigator.clipboard
      ?.writeText(rt.saved.recoveryCodes.join('\n'))
      .catch(() => {})
    toast('Recovery codes copied')
    return
  }
  if (target.closest('#ac-reset-account-btn')) {
    if (!armConfirm('reset-account')) {
      setText('ac-reset-account-btn', 'Confirm reset')
      return
    }
    try {
      localStorage.removeItem(ACCOUNT_STORAGE_KEY)
    } catch {
      return
    }
    rt.saved = cloneAccount(rt.seed)
    rt.draftProfile = { ...rt.saved.profile }
    setText('ac-reset-account-btn', 'Reset defaults')
    renderAll()
    toast('Account reset to defaults')
    return
  }
  if (target.closest('#ac-open-delete-btn')) {
    setInputValue('ac-delete-confirm-input', '')
    setDisabled('ac-delete-submit-btn', true)
    setHidden('ac-delete-modal', false)
    byId<HTMLInputElement>('ac-delete-confirm-input')?.focus()
    return
  }
  if (
    target.closest('[data-close-recovery]') ||
    target.id === 'ac-recovery-modal'
  ) {
    setHidden('ac-recovery-modal', true)
    return
  }
  if (
    target.closest('[data-close-delete]') ||
    target.id === 'ac-delete-modal'
  ) {
    setHidden('ac-delete-modal', true)
  }
}

function handleInput(event: Event): void {
  if (!rt) {
    return
  }
  const target = event.target as HTMLElement | null
  if (!target) {
    return
  }

  if (target.id === 'ac-in-name') {
    rt.draftProfile.name = (target as HTMLInputElement).value
  } else if (target.id === 'ac-in-handle') {
    rt.draftProfile.handle = (target as HTMLInputElement).value
  } else if (target.id === 'ac-in-role') {
    rt.draftProfile.role = (target as HTMLInputElement).value
  } else if (target.id === 'ac-in-note') {
    rt.draftProfile.note = (target as HTMLTextAreaElement).value
    setText(
      'ac-note-count',
      `${rt.draftProfile.note.length}/${MAX_NOTE_LENGTH}`
    )
  } else if (target.id === 'ac-in-city') {
    rt.draftProfile.city = (target as HTMLInputElement).value
  } else if (target.id === 'ac-in-avatar-url') {
    const raw = (target as HTMLInputElement).value.trim()
    if (isSafeUrl(raw)) {
      rt.draftProfile.avatar = raw
      rt.draftProfile.illustrated = false
    }
  } else if (target.id === 'ac-delete-confirm-input') {
    const val = (target as HTMLInputElement).value
      .trim()
      .toLowerCase()
    setDisabled(
      'ac-delete-submit-btn',
      val !== rt.saved.profile.handle.toLowerCase()
    )
    return
  } else {
    return
  }

  renderCardAndSnapshot()
  renderDirtyState()
}

function handleChange(event: Event): void {
  if (!rt) {
    return
  }
  const target = event.target as HTMLElement | null
  if (!target) {
    return
  }

  if (target.id === 'ac-in-tz') {
    rt.draftProfile.tz = (target as HTMLSelectElement).value
    renderDirtyState()
    return
  }

  if (target.id === 'ac-priv-directory') {
    rt.saved.privacy.showInDirectory = (
      target as HTMLInputElement
    ).checked
  } else if (target.id === 'ac-priv-city') {
    rt.saved.privacy.showCity = (target as HTMLInputElement).checked
  } else if (target.id === 'ac-priv-events') {
    rt.saved.privacy.showOnEvents = (
      target as HTMLInputElement
    ).checked
  } else if (target.id === 'ac-priv-anon-qa') {
    rt.saved.privacy.anonQa = (target as HTMLInputElement).checked
  } else if (target.id === 'ac-priv-spoilers') {
    rt.saved.privacy.autoVeilSpoilers = (
      target as HTMLInputElement
    ).checked
  } else if (target.id === 'ac-priv-receipts') {
    rt.saved.privacy.readReceipts = (
      target as HTMLInputElement
    ).checked
  } else if (target.id === 'ac-notif-mentions') {
    rt.saved.notifications.mentions = (
      target as HTMLInputElement
    ).checked
  } else if (target.id === 'ac-notif-events') {
    rt.saved.notifications.eventReminders = (
      target as HTMLInputElement
    ).checked
  } else if (target.id === 'ac-notif-hangouts') {
    rt.saved.notifications.hangoutsLive = (
      target as HTMLInputElement
    ).checked
  } else if (target.id === 'ac-notif-wiki') {
    rt.saved.notifications.wikiReviews = (
      target as HTMLInputElement
    ).checked
  } else if (target.id === 'ac-notif-digest') {
    rt.saved.notifications.digest = (target as HTMLSelectElement)
      .value as DigestCadence
  } else if (target.id === 'ac-quiet-start') {
    rt.saved.notifications.quietStart = (
      target as HTMLInputElement
    ).value
  } else if (target.id === 'ac-quiet-end') {
    rt.saved.notifications.quietEnd = (
      target as HTMLInputElement
    ).value
  } else if (target.id === 'ac-sec-2fa') {
    rt.saved.twoFactorEnabled = (target as HTMLInputElement).checked
  } else {
    return
  }

  persistAccount()
  renderCardAndSnapshot()
  toast('Preference saved')
}

function handleSubmit(event: SubmitEvent): void {
  if (!rt) {
    return
  }
  const form = event.target as HTMLFormElement | null
  if (!form) {
    return
  }

  if (form.id === 'ac-profile-form') {
    event.preventDefault()
    saveProfileDraft()
    return
  }

  if (form.id === 'ac-email-form') {
    event.preventDefault()
    const email =
      byId<HTMLInputElement>('ac-in-email')?.value.trim() ?? ''
    if (!isValidEmail(email)) {
      showInlineError(
        'ac-email-error',
        'Enter a valid email address.'
      )
      return
    }
    showInlineError('ac-email-error', null)
    rt.saved.profile.email = email
    rt.draftProfile.email = email
    persistAccount()
    toast('Email updated')
    return
  }

  if (form.id === 'ac-pw-form') {
    event.preventDefault()
    const currentPw =
      byId<HTMLInputElement>('ac-pw-current')?.value ?? ''
    const nextPw = byId<HTMLInputElement>('ac-pw-next')?.value ?? ''
    const confirmPw =
      byId<HTMLInputElement>('ac-pw-confirm')?.value ?? ''
    const err = validatePasswordChange(currentPw, nextPw, confirmPw)
    showInlineError('ac-pw-error', err)
    if (err) {
      return
    }
    setInputValue('ac-pw-current', '')
    setInputValue('ac-pw-next', '')
    setInputValue('ac-pw-confirm', '')
    toast('Password updated (local mock)')
    return
  }

  if (form.id === 'ac-delete-form') {
    event.preventDefault()
    try {
      localStorage.removeItem(ACCOUNT_STORAGE_KEY)
    } catch {
      return
    }
    rt.saved = cloneAccount(rt.seed)
    rt.draftProfile = { ...rt.saved.profile }
    setHidden('ac-delete-modal', true)
    renderAll()
    toast('Account cleared locally (mock)')
  }
}

function handleKeydown(event: KeyboardEvent): void {
  if (!rt || event.key !== 'Escape') {
    return
  }
  setHidden('ac-recovery-modal', true)
  setHidden('ac-delete-modal', true)
}

function handlePopstate(): void {
  if (!rt) {
    return
  }
  const sec = new URLSearchParams(location.search).get('section')
  switchSection(isSectionId(sec) ? sec : 'profile', false)
}

function mountAccount(): void {
  const root = document.getElementById('account')
  if (!root) {
    rt?.controller.abort()
    rt = null
    return
  }
  const payload = readPayload(root)
  if (!payload) {
    return
  }

  rt?.controller.abort()
  const controller = new AbortController()
  const saved = loadAccount(payload.account)
  const rawSection = new URLSearchParams(location.search).get(
    'section'
  )

  const active: AccountRuntime = {
    root,
    controller,
    seed: cloneAccount(payload.account),
    saved,
    draftProfile: { ...saved.profile },
    section: isSectionId(rawSection) ? rawSection : 'profile',
    confirmResetId: null,
    confirmResetTimer: null
  }
  rt = active

  const { signal } = controller
  signal.addEventListener('abort', () => {
    if (active.confirmResetTimer !== null) {
      window.clearTimeout(active.confirmResetTimer)
    }
  })

  root.addEventListener('click', handleClick, { signal })
  root.addEventListener('input', handleInput, { signal })
  root.addEventListener('change', handleChange, { signal })
  root.addEventListener('submit', handleSubmit, { signal })
  document.addEventListener('keydown', handleKeydown, { signal })
  document.addEventListener(
    'shell:themechange',
    renderCardAndSnapshot,
    { signal }
  )
  window.addEventListener('popstate', handlePopstate, { signal })

  renderAll()
}

mountAccount()

if (!navBound) {
  navBound = true
  window.navigation?.addEventListener('navigatesuccess', mountAccount)
}
