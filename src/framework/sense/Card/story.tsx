import {
  Button,
  Card,
  CardActions,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardMedia,
  CardMeta,
  CardTitle
} from '../index.ts'
import { Badge } from '../Badge/index.tsx'
import { Text } from '../Text/index.tsx'
import { Avatar } from '../Avatar/index.tsx'

export const meta = {
  id: 'card',
  title: 'Card',
  group: 'Surfaces',
  pattern: 'Container',
  status: 'stable',
  summary:
    'Compound surface container with boolean elevation, layout, and media subpart support.',
  tokens: [
    '--panel-bg',
    '--surface',
    '--surface-foot',
    '--line-hair',
    '--line-strong',
    '--accent-soft',
    '--r-card'
  ],
  a11y: [
    'Use article when representing standalone syndicatable content.',
    'Interactive cards with href render as native <a> elements with focus-visible rings.'
  ]
}

export const stories = [
  {
    id: 'editorial',
    title: 'Editorial Media Card',
    render: () => (
      <div data-s='grid-2'>
        <Card
          article
          interactive
        >
          <CardMedia
            wide
            href='#article-1'
            kicker={<Badge accent>Design Systems</Badge>}
            badge={<Badge done>New</Badge>}
          >
            <div data-s='media-placeholder'>16:9 Cover Media</div>
          </CardMedia>
          <CardHeader>
            <CardTitle>
              Native Popovers & CSS Anchor Positioning
            </CardTitle>
            <CardDescription>
              Replacing hand-rolled overlay coordinates with top-layer
              browser primitives.
            </CardDescription>
          </CardHeader>
          <CardMeta>
            <Avatar
              alt='Ada Lovelace'
              xs
            />
            <span>Ada Lovelace</span>
            <span>·</span>
            <span>6 min read</span>
          </CardMeta>
          <CardActions>
            <Button
              ghost
              sm
            >
              Bookmark
            </Button>
            <Button
              primary
              sm
              href='#article-1'
            >
              Read article
            </Button>
          </CardActions>
        </Card>

        <Card
          article
          featured
        >
          <CardMedia
            wide
            badge={<Badge live>Featured</Badge>}
          >
            <div data-s='media-placeholder-alt'>Theme Engine</div>
          </CardMedia>
          <CardHeader>
            <CardTitle>59 Themes, Zero Flash Swaps</CardTitle>
            <CardDescription>
              Cached stylesheet injection preserves scroll position
              and transitions cleanly across every surface.
            </CardDescription>
          </CardHeader>
          <CardMeta>
            <Avatar
              alt='Grace Hopper'
              xs
            />
            <span>Grace Hopper</span>
            <span>·</span>
            <span>4 min read</span>
          </CardMeta>
          <CardActions>
            <Text
              as='span'
              xs
              subtle
            >
              Updated today
            </Text>
            <Button
              accent
              sm
              href='/sense/matrix'
            >
              Explore
            </Button>
          </CardActions>
        </Card>
      </div>
    )
  },
  {
    id: 'horizontal',
    title: 'Horizontal Feature Card',
    render: () => (
      <div data-s='wide'>
        <Card
          article
          horizontal
          interactive
        >
          <CardMedia classic>
            <div data-s='media-placeholder'>4:3 Media</div>
          </CardMedia>
          <div data-s='stack-sm'>
            <CardHeader>
              <CardTitle>Community Handbook · 2026 Edition</CardTitle>
              <CardDescription>
                Guidelines for moderation, publishing, and cross-team
                RFC review workflows.
              </CardDescription>
            </CardHeader>
            <CardMeta>
              <Badge neutral>Docs</Badge>
              <span>·</span>
              <span>18 pages</span>
            </CardMeta>
            <CardActions divided={false}>
              <Text
                as='span'
                xs
                subtle
              >
                Edited 2h ago
              </Text>
              <Button
                ghost
                sm
              >
                Open →
              </Button>
            </CardActions>
          </div>
        </Card>
      </div>
    )
  },
  {
    id: 'surfaces',
    title: 'Surface Variants',
    render: () => (
      <div data-s='grid-3'>
        <Card raised>
          <CardHeader>
            <CardTitle>Raised (default)</CardTitle>
            <CardDescription>
              Standard elevated card surface.
            </CardDescription>
          </CardHeader>
          <CardBody>
            <Text
              sm
              muted
            >
              Uses --panel-bg and --elev-1.
            </Text>
          </CardBody>
          <CardFooter>
            <Text
              as='span'
              xs
              subtle
            >
              L2 surface
            </Text>
          </CardFooter>
        </Card>

        <Card flat>
          <CardHeader>
            <CardTitle>Flat</CardTitle>
            <CardDescription>
              Subtle flush card with no shadow.
            </CardDescription>
          </CardHeader>
          <CardBody>
            <Text
              sm
              muted
            >
              Uses --surface and --elev-0.
            </Text>
          </CardBody>
          <CardFooter>
            <Text
              as='span'
              xs
              subtle
            >
              L3 surface
            </Text>
          </CardFooter>
        </Card>

        <Card
          ghost
          padMd
        >
          <div data-s='stack-sm'>
            <CardTitle>Ghost Compact</CardTitle>
            <Text
              sm
              muted
            >
              Transparent container framed by a hairline border.
            </Text>
          </div>
        </Card>
      </div>
    )
  }
]
