import { Container, Icon, Image, sectionColours } from 'ui-kit';

// Up to three merchant banners for deals and departments: the first large, the others stacked beside it (all stacked on
// a phone). Each is its image with its words on a solid panel at its foot, so they read on any photo, and links as a
// whole. A banner without an image shows the theme's placeholder art (in the store's colors), so a new store looks
// finished before it has photos. Each banner's words sit on the page's surface or a band of the accent or the darkest
// color. Nothing without a banner that has a heading or an image.
export const schema = {
  label: 'Promo banners',
  fields: [
    {
      id: 'banners', type: 'list', label: 'Banners', max: 3,
      item: [
        { id: 'image', type: 'image', label: 'Image' },
        { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
        { id: 'heading', type: 'text', label: 'Heading' },
        { id: 'text', type: 'text', label: 'Text' },
        { id: 'link_label', type: 'text', label: 'Link label' },
        { id: 'link_href', type: 'url', label: 'Link' },
        { id: 'tone', type: 'select', label: 'Color', options: ['muted', 'accent', 'dark'], default: 'muted' },
        { id: 'icon', type: 'select', label: 'Art without an image', help: 'Drawn in the theme\'s placeholder style.', options: ['box', 'sparkle', 'truck', 'gift', 'globe', 'compass', 'shield', 'star'], default: 'box' },
      ],
      default: [],
    },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Banner = { image?: { url: string; alt?: string; focal?: { x: number; y: number } } | null; eyebrow?: string; heading?: string; text?: string; link_label?: string; link_href?: string; tone?: string; icon?: string };
const ART = ['box', 'sparkle', 'truck', 'gift', 'globe', 'compass', 'shield', 'star'] as const;
type Art = (typeof ART)[number];
const artOf = (v: unknown): Art => (typeof v === 'string' && (ART as readonly string[]).includes(v) ? (v as Art) : 'box');
type Props = { banners?: Banner[]; background_colour?: string; text_colour?: string; accent_colour?: string };

// The words' panel: the theme's muted color or a band of the accent or the darkest color, its words in the
// band's own colors (contrast as the theme's accent and heading colors give it).
function Card({ b, big, first }: { b: Banner; big: boolean; first: boolean }) {
  const tone = b.tone === 'accent' || b.tone === 'dark' ? b.tone : 'muted';
  const plain = tone === 'muted';
  // a banner that is only a photo has no panel
  const words = !b.eyebrow && !b.heading && !b.text && !b.link_label ? null : (
    <span style={{ flex: 'none', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', overflowWrap: 'anywhere', alignContent: 'end', gap: 4, padding: big ? 'var(--uk-space-5)' : 'var(--uk-space-4)', background: plain ? 'var(--uk-color-muted-bg)' : tone === 'accent' ? 'var(--uk-color-accent-strong)' : 'var(--uk-color-heading)', color: plain ? 'var(--uk-color-ink)' : tone === 'accent' ? 'var(--uk-color-on-accent)' : 'var(--uk-color-bg)' }}>
      {b.eyebrow ? <span style={{ fontSize: 'var(--uk-text-xs)', fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase', color: plain ? 'var(--uk-color-highlight)' : tone === 'accent' ? 'var(--uk-color-on-accent-muted)' : 'inherit' }}>{b.eyebrow}</span> : null}
      {b.heading ? <span style={{ fontSize: big ? 'var(--uk-heading-md)' : 'var(--uk-heading-sm)', fontWeight: 700, lineHeight: 1.15, letterSpacing: '-.01em', color: plain ? 'var(--uk-color-heading)' : 'inherit' }}>{b.heading}</span> : null}
      {b.text ? <span style={{ fontSize: 'var(--uk-text-sm)', color: plain ? 'var(--uk-color-text-muted)' : 'inherit' }}>{b.text}</span> : null}
      {b.link_label ? (
        plain ? <span className="uk-link" style={{ justifySelf: 'start', marginTop: 4 }}>{b.link_label}</span>
          : <span style={{ justifySelf: 'start', marginTop: 4, fontSize: 'var(--uk-text-sm)', fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: 4 }}>{b.link_label}</span>
      ) : null}
    </span>
  );
  // the photo, else the theme's placeholder art (ui-kit's --uk-art paints a .uk-media holding a drawing). Its height
  // comes from the banner (flex basis 0), so the drawing, sized 100% by ui-kit, never makes it square.
  const body = (
    <>
      <span className="uk-media" style={{ flex: '1 1 0px', minHeight: big ? 220 : 120, borderRadius: 0 }}>
        {b.image?.url ? (
          <Image src={b.image.url} focal={b.image.focal} alt={b.image.alt ?? ''} sizes={big ? '(max-width: 900px) 100vw, 60vw' : '(max-width: 900px) 100vw, 30vw'} priority={first} />
        ) : <Icon name={artOf(b.icon)} size={big ? 72 : 48} />}
      </span>
      {words}
    </>
  );
  return b.link_href ? (
    <a href={b.link_href} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden', borderRadius: 'var(--uk-radius-lg)', boxShadow: 'inset 0 0 0 1px var(--uk-color-line)', textDecoration: 'none' }}>{body}</a>
  ) : (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden', borderRadius: 'var(--uk-radius-lg)', boxShadow: 'inset 0 0 0 1px var(--uk-color-line)' }}>{body}</div>
  );
}

export default function PromoBanners({ banners, ...colours }: Props) {
  const list = (Array.isArray(banners) ? banners : []).filter((b) => b && (b.heading || b.image?.url)).slice(0, 3);
  if (!list.length) return null;
  const [first, ...rest] = list;
  return (
    <section style={{ padding: 'var(--uk-space-6) 0', ...sectionColours(colours), '--uk-color-highlight': colours.background_colour ? 'var(--uk-color-ink)' : undefined, '--uk-color-success': colours.background_colour ? 'var(--uk-color-ink)' : undefined }}>
      <Container>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ flex: '2 1 480px', display: 'flex', minHeight: rest.length ? 'min(400px, 90vw)' : 0 }}><Card b={first} big first /></div>
          {rest.length ? (
            <div style={{ flex: '1 1 280px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {rest.map((b, i) => <div key={i} style={{ flex: 1, display: 'flex' }}><Card b={b} big={false} first={false} /></div>)}
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
