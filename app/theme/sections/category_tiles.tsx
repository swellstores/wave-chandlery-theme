import { Container, Heading, Icon, Image, sectionColours } from 'ui-kit';
import type { CollectionData, SiteInfo, Translate } from 'ui-kit';

// Many small category tiles: the page's category's subcategories (Subcategories of: on a category page, its own), or
// the store's categories (Store categories). Each is its image (contained on white, so product shots on white sit
// well; a box icon without one), its name and, when Swell gives one, its product count. The tiles fill the row,
// as many as fit: small ones three across on a phone, medium ones two. Nothing without categories, except the categories page's own list (Page
// list), which has the page's heading (h1) and says when the store has none.
export const schema = {
  label: 'Category tiles',
  fields: [
    { id: 'heading', type: 'text', label: 'Heading' },
    { id: 'link_label', type: 'text', label: 'Link label' },
    { id: 'link_href', type: 'url', label: 'Link', default: '/categories' },
    { id: 'source', type: 'select', label: 'Show', options: ['subcategories', 'categories'], default: 'categories' },
    { id: 'collection', type: 'collection', label: 'Subcategories of', default: 'current' },
    { id: 'collections', type: 'collection_list', label: 'Store categories', max: 24, default: { from: 'top', limit: 12 } },
    { id: 'size', type: 'select', label: 'Tile size', options: ['small', 'medium'], default: 'small' },
    { id: 'page_list', type: 'select', label: 'The categories page\'s own list', help: 'Its heading is the page\'s.', options: ['no', 'yes'], default: 'no' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo;
  heading?: string; link_label?: string; link_href?: string; source?: string; collection?: CollectionData | null; collections?: CollectionData[] | null;
  size?: string; page_list?: string; tone?: string; background_colour?: string; text_colour?: string; accent_colour?: string;
};

type Tile = { key: string; name: string; url: string; image: CollectionData['image']; count: number | null };

// A product count, when Swell gives one (requested from the core for subcategories and lists).
const countOf = (c: unknown): number | null => {
  const n = c && typeof c === 'object' ? (c as { count?: unknown }).count : null;
  return typeof n === 'number' && Number.isInteger(n) && n >= 0 ? n : null;
};

export default function CategoryTiles({ t, site, heading, link_label, link_href, source, collection, collections, size, page_list, tone, ...colours }: Props) {
  const own = page_list === 'yes' && site?.page.kind === 'categories';
  const parent = collection && typeof collection === 'object' ? collection : null;
  const tiles: Tile[] = source === 'subcategories'
    ? (parent && Array.isArray(parent.children) ? parent.children : []).map((c) => ({ key: c.slug, name: c.name, url: c.url, image: c.image, count: countOf(c) }))
    : (Array.isArray(collections) ? collections : []).map((c) => ({ key: c.id, name: c.name, url: c.url, image: c.image, count: countOf(c) }));
  const shown = tiles.filter((c) => c && typeof c.name === 'string' && c.name);
  if (!shown.length && !(own && t('collection.no_categories'))) return null;
  // three to a row on a phone, two on one so narrow that a word like "Outerwear" would break
  const least = size === 'medium' ? 'min(180px, calc(50% - 6px))' : 'min(120px, max(92px, calc(33.33% - 8px)))';
  return (
    <section style={{ padding: own ? 'var(--uk-space-7) 0 var(--uk-section-sm)' : 'var(--uk-space-6) 0', background: tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined, ...sectionColours(colours) }}>
      <Container>
        {own && !heading && site?.page.title ? <h1 className="uk-visually-hidden">{site.page.title}</h1> : null}
        {heading || link_label ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', columnGap: 24, rowGap: 8, marginBottom: 'var(--uk-space-5)' }}>
            {heading ? <Heading level={own ? 1 : 2} size={own ? 'xl' : 'md'}>{heading}</Heading> : <span />}
            {link_label ? <a className="uk-link" href={link_href}>{link_label}</a> : null}
          </div>
        ) : null}
        {shown.length ? (
          <ul style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(${least}, 1fr))`, gap: 12, margin: 0, padding: 0, listStyle: 'none' }}>
            {shown.map((c) => (
              <li key={c.key} style={{ display: 'flex' }}>
                <a href={c.url} className="uk-card-frame" style={{ flex: 1, display: 'grid', alignContent: 'start', gap: 8, padding: 10, borderRadius: 'var(--uk-radius-md)', background: 'var(--uk-color-surface)', boxShadow: 'inset 0 0 0 1px var(--uk-color-line)', color: 'inherit', textDecoration: 'none' }}>
                  <span className="uk-media" style={{ aspectRatio: '1 / 1', background: 'var(--uk-color-surface)' }}>
                    {c.image ? <Image image={c.image} alt="" sizes={size === 'medium' ? '(max-width: 600px) 50vw, 220px' : '(max-width: 600px) 33vw, 140px'} /> : <span style={{ display: 'inline-grid', color: 'var(--uk-color-text-subtle)' }}><Icon name="box" size={36} /></span>}
                  </span>
                  <span style={{ display: 'grid', gap: 2, textAlign: 'center' }}>
                    <span style={{ fontSize: 'var(--uk-text-sm)', fontWeight: 600, lineHeight: 1.3, color: 'var(--uk-color-heading)', overflowWrap: 'anywhere' }}>{c.name}</span>
                    {c.count !== null && t('collection.count') ? <span style={{ fontSize: 'var(--uk-text-xs)', color: 'var(--uk-color-text-muted)', fontVariantNumeric: 'tabular-nums' }}>{t('collection.count', { count: c.count })}</span> : null}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ) : <p style={{ margin: 0, fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)' }}>{t('collection.no_categories')}</p>}
      </Container>
    </section>
  );
}
