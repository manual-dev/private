export interface ComposerPhotoPreset {
  id: string
  label: string
  src: string
  alt: string
  caption: string
}

export const COMPOSER_PHOTO_PRESETS: ComposerPhotoPreset[] = [
  {
    id: 'sunlit',
    label: 'Drafting room',
    src: 'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1400&q=84',
    alt: 'Warm afternoon sunlight falling across a minimalist plaster studio room',
    caption: 'Late afternoon light in the studio.'
  },
  {
    id: 'desk',
    label: 'Workstation',
    src: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1400&q=82',
    alt: 'Minimal desk setup with open laptop under soft daylight',
    caption: 'Morning desk reset before reviews.'
  },
  {
    id: 'courtyard',
    label: 'Courtyard',
    src: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=82',
    alt: 'Modern architectural courtyard with clean glass lines and timber framing',
    caption: 'West wing courtyard at dawn.'
  }
]
