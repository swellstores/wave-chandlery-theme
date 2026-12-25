import { Breadcrumbs, Container, Heading, Image, RichText } from 'ui-kit';
import type { CollectionData, Translate } from 'ui-kit';

// A compact heading for a category page, so the products start high on the screen: the trail (Home › its parent ›
// it), its name, the first paragraph of its description and, when it has an image, a small thumbnail beside them; the rest
// of the description under them.
// Without a category it shows the heading and text set here, and nothing when they are empty.
export const schema = {
  label: 'Category heading',
  fields: [
    { id: 'collection', type: 'collection', label: 'Category', default: 'current' },
    { id: 'heading', type: 'text', label: 'Heading', help: 'Shown when the page has no category.' },
    { id: 'text', type: 'textarea', label: 'Text', help: 'Shown when the page has no category.' },
    { id: 'show_image', type: 'select', label: 'Category image', options: ['show', 'hide'], default: 'show' },
  ],
} as const;

type Props = { t: Translate; collection?: CollectionData | null; heading?: string; text?: string; show_image?: string };

export default function CategoryHeading({ t, collection, heading, text, show_image }: Props) {
  const c = collection && typeof collection === 'object' ? collection : null;
  const title = c ? c.name : heading;
  // its first paragraph; the rest of what the merchant wrote stands under both
  const all = c && Array.isArray(c.description) ? c.description : [];
  const stop = all.findIndex((b, i) => i === 1 || b.kind !== 'p');
  const lead = stop < 0 ? all : all.slice(0, stop);
  const rest = all.slice(lead.length);
  const image = c && show_image !== 'hide' ? c.image : null;
  if (!title && !all.length && (c || !text)) return null;
  return (
    <section style={{ padding: 'var(--uk-space-5) 0 var(--uk-space-3)' }}>
      <Container>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--uk-space-5)' }}>
          {image ? (
            <div className="uk-media" style={{ flex: 'none', width: 'clamp(64px, 12vw, 104px)', aspectRatio: '1 / 1', background: 'var(--uk-color-surface)', boxShadow: 'inset 0 0 0 1px var(--uk-color-line)' }}>
              <Image image={image} alt="" sizes="104px" priority />
            </div>
          ) : null}
          <div style={{ minWidth: 0 }}>
            {c ? <Breadcrumbs items={[t('navigation.home') ? { name: t('navigation.home'), url: '/' } : null, c.parent, { name: c.name, url: c.url }]} label={t('navigation.breadcrumb')} /> : null}
            {title ? <div style={{ marginTop: c ? 'var(--uk-space-2)' : 0 }}><Heading level={1} size="lg">{title}</Heading></div> : null}
            {lead.length || (!c && text) ? <div style={{ maxWidth: '72ch', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}><RichText value={c ? lead : [{ kind: 'p', text: text ?? '' }]} /></div> : null}
          </div>
        </div>
        {rest.length ? <div style={{ maxWidth: '72ch', marginTop: 'var(--uk-space-4)', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}><RichText value={rest} /></div> : null}
      </Container>
    </section>
  );
}
