import { renderSettingsSection } from '../SectionView.tsx'

export const route = '/admin/settings/policies'

export default async function AdminSettingsPoliciesView() {
  return renderSettingsSection({ sectionKey: 'policies' })
}
