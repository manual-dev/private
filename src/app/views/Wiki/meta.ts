import type { WikiMember, WikiTemplateId } from './types.ts'

export const CURRENT_USER_ID = 'nina'

export const FOLDERS: string[] = [
  'Start Here',
  'Community Norms',
  'Design System',
  'Engineering',
  'Events & Ops'
]

export const MEMBERS: Record<string, WikiMember> = {
  maya: {
    id: 'maya',
    name: 'Maya Lin',
    handle: '@mayalin',
    role: 'Design Lead',
    bio: 'Low-fatigue reading systems, color polarity, and calm tokens.',
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  daniel: {
    id: 'daniel',
    name: 'Daniel Okafor',
    handle: '@dokafor',
    role: 'Staff Engineer',
    bio: 'Local-first storage, browser compositors, and fast interfaces.',
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  hana: {
    id: 'hana',
    name: 'Hana Sato',
    handle: '@hsato',
    role: 'Color & Motion',
    bio: 'Optical typography, theme audits, and daylight legibility.',
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    illus: true
  },
  claire: {
    id: 'claire',
    name: 'Claire Moreau',
    handle: '@cmoreau',
    role: 'Systems',
    bio: 'Accessibility, event checklists, and community governance.',
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  nina: {
    id: 'nina',
    name: 'Nina Alvarez',
    handle: '@nalvarez',
    role: 'Editor',
    bio: 'Curating handbooks, listening rooms, and community guides.',
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200'
  }
}

export const PAGE_TEMPLATES: Record<
  WikiTemplateId,
  { label: string; body: string }
> = {
  blank: {
    label: 'Blank page',
    body: 'Start writing here. Link related docs with `[[Page Title]]`.\n\n## Overview\n\n'
  },
  guide: {
    label: 'How-to guide',
    body: '> [!TIP]\n> Summarize what a reader will finish in one sentence.\n\n## Prerequisites\n\n- List anything needed before starting\n\n## Steps\n\n- [ ] First concrete step\n- [ ] Second concrete step\n- [ ] Verify the result\n\n## Related docs\n\nSee [[Welcome to Tempo Handbook]].'
  },
  rfc: {
    label: 'Decision / Proposal',
    body: '> [!NOTE]\n> Status: Draft · Owner: @nalvarez\n\n## Context\n\nWhat problem are we trying to solve?\n\n## Proposal\n\nDescribe the recommended approach clearly.\n\n## Alternatives considered\n\n| Option | Pros | Trade-offs |\n| --- | --- | --- |\n| Option A | Simple | Limited flexibility |\n| Option B | Scalable | More moving parts |\n\n## Decision\n\nRecord the final call and link affected docs.'
  },
  runbook: {
    label: 'Checklist / Runbook',
    body: '> [!WARNING]\n> Confirm each step in order before closing out.\n\n## Preparation\n\n- [ ] Confirm owner and backup contact\n- [ ] Verify permissions and links\n\n## Execution\n\n- [ ] Step one\n- [ ] Step two\n\n## Follow-up\n\nDocument what changed and link back to [[Welcome to Tempo Handbook]].'
  }
}
