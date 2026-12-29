import { renderSettingsSection } from '../SectionView.tsx'

export const route = '/admin/settings/access'

export default async function AdminSettingsAccessView() {
  return renderSettingsSection({ sectionKey: 'access' })
}
