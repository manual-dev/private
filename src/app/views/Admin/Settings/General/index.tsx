import { renderSettingsSection } from '../SectionView.tsx'

export const route = '/admin/settings/general'

export default async function AdminSettingsGeneralView() {
  return renderSettingsSection({
    sectionKey: 'general',
    showExport: true
  })
}
