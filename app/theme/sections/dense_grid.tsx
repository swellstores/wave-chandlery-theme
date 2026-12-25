import { useId } from 'react';
import { ActiveFilters, Badge, Container, Eyebrow, FilterForm, Heading, Icon, Image, Pagination, Price, QuickAdd, quickAddable, safeUrl, SearchBox, sectionColours, SortSelect } from 'ui-kit';
import type { ProductData, ProductList, SiteInfo, Translate } from 'ui-kit';

// A dense product list for big catalogs. Any list of the store's products shows as small cards (or rows), each with its
// price, the lowest volume price when the product has volume prices, a stock line from Swell's stock status (nothing
// when stock isn't tracked), quick add and a compare tick. How cards look is the theme's own settings
// (theme/config/settings_content.json, site.theme_settings): the line above the name, the second photo on hover, quick add,
// the stock line, the sale badge and the rating, the same on every list. The page's own list (a category's, all products' or a
// search's: it has sort options) also gets its bar (count, sort, a link to the filters), the category's filters beside
// it and its page links; on the search page, the search box and the result count above it.
//   Quick add: ui-kit's QuickAdd. A product with nothing to choose (no variant or required option, sold once) gets an
//   Add button, a plain form posting to /cart/add at its least quantity (the platform script opens the cart drawer with
//   the line already shown); any other product that can be bought gets "Choose options", a link to its page. A product
//   sold from a minimum or in multiples says so.
//   Compare (the theme setting, on the page's own list): each card's tick belongs (form=) to one GET form after the list, which opens /pages/compare?products=… (a
//   content page "compare" with the compare template; forms can't nest inside the quick add forms).
//   Filters beside: after the list in the page's order, drawn on the left. From 900 px wide they stay in view (under the
//   header, when it stays in view) while the list scrolls (scrolling inside when they are taller than the window). Narrower, they are hidden until the bar's
//   Filter button opens them above the list (its link targets them: no script), with a Close link, and the chosen
//   filters show in the bar as chips that remove them. Without the stylesheet, they simply follow the list.
//   Grid or list: the page's own grid gets a switch in its bar (two radio buttons; the stylesheet redraws the cards as
//   rows with up to four attributes and the summary). Every page starts on the theme setting's view (grid unless set).
//   Columns: at most the chosen number, fewer as the space narrows, never fewer than 2 on a phone.
//   Offsets: 16 px under the sticky header's height, --uk-header-sticky (ui-kit.css: 0 when no header sticks; html's
//   scroll-padding already clears it for jumps). Where ui-kit doesn't set it, the header's own 118 px stands in, and the
//   jump margin adds it itself (the two var()s cancel out once it's set).
export const styles = `
& section[id], & .ch-aside { scroll-margin-top: calc(16px + var(--uk-header-sticky, 118px) - var(--uk-header-sticky, 0px)); }
& .ch-aside { position: sticky; top: calc(var(--uk-header-sticky, 118px) + 16px); max-height: calc(100vh - var(--uk-header-sticky, 118px) - 32px); overflow-y: auto; }
& .ch-filter-open, & .ch-aside-close { display: none !important; }
@supports selector(:has(*)) {
  & .ch-view { display: inline-flex !important; }
}
& .ch-view label { display: inline-grid; place-items: center; width: 36px; height: 32px; border: 1px solid var(--uk-color-line-strong); color: var(--uk-color-text-muted); cursor: pointer; }
& .ch-view label:hover { color: var(--uk-color-heading); }
& .ch-view label:first-of-type { border-start-start-radius: var(--uk-radius-sm); border-end-start-radius: var(--uk-radius-sm); }
& .ch-view label:last-of-type { margin-inline-start: -1px; border-start-end-radius: var(--uk-radius-sm); border-end-end-radius: var(--uk-radius-sm); }
& .ch-view input:checked + label { position: relative; border-color: var(--uk-color-accent); background: var(--uk-color-accent-soft); color: var(--uk-color-accent-text, var(--uk-color-accent)); }
& .ch-view input:focus-visible + label { position: relative; outline: 2px solid var(--uk-color-accent); outline-offset: 2px; }
&:has(.ch-view-list:checked) .ch-grid { grid-template-columns: minmax(0, 1fr) !important; gap: 0 !important; border-top: 1px solid var(--uk-color-line); }
&:has(.ch-view-list:checked) .ch-promo { display: none !important; }
&:has(.ch-view-list:checked) .ch-card { display: grid !important; grid-template-columns: 96px minmax(0, 1fr) minmax(150px, 200px); column-gap: var(--uk-space-4) !important; row-gap: 8px !important; align-items: start; padding: var(--uk-space-4) 0 !important; border: 0 !important; border-bottom: 1px solid var(--uk-color-line) !important; border-radius: 0 !important; background: none !important; box-shadow: none !important; }
&:has(.ch-view-list:checked) .ch-mid, &:has(.ch-view-list:checked) .ch-end { display: grid !important; gap: 6px; align-content: start; min-width: 0; }
&:has(.ch-view-list:checked) .ch-more { display: grid !important; gap: 6px; }
&:has(.ch-view-list:checked) .ch-end > .ch-buy { margin-top: 0 !important; padding-top: 2px !important; }
@media (max-width: 599px) {
  &:has(.ch-view-list:checked) .ch-card { grid-template-columns: 72px minmax(0, 1fr); }
  &:has(.ch-view-list:checked) .ch-photo { grid-row: span 2; }
  &:has(.ch-view-list:checked) .ch-end { grid-column: 2; }
}
@media (max-width: 899px) {
  & .ch-layout { flex-direction: column !important; align-items: stretch !important; }
  & .ch-results { flex: none !important; }
  & .ch-aside { display: none; order: -1; position: static; max-height: none; flex: none !important; padding: var(--uk-space-4) !important; border: 1px solid var(--uk-color-line-strong); border-radius: var(--uk-radius-md); background: var(--uk-color-surface); }
  & .ch-aside:target { display: block; }
  & .ch-filter-open, & .ch-aside-close { display: inline-flex !important; }
  & .ch-chips { display: flex !important; }
}
`;

export const schema = {
  label: 'Product grid (dense)',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading' },
    { id: 'link_label', type: 'text', label: 'Link label' },
    { id: 'link_href', type: 'url', label: 'Link', default: '/products' },
    { id: 'products', type: 'product_list', label: 'Store products', max: 48, filters: true, default: { from: 'all', sort: 'best_selling', limit: 12 } },
    { id: 'layout', type: 'select', label: 'Layout', options: ['grid', 'list'], default: 'grid' },
    { id: 'columns', type: 'select', label: 'Columns', help: 'Shows at most this many columns.', options: ['6', '5', '4', '3'], default: '5' },
    { id: 'filters', type: 'select', label: 'Filters', help: 'For the page\'s own list.', options: ['beside', 'above', 'hide'], default: 'beside' },
    { id: 'show_sort', type: 'select', label: 'Sort', help: 'For the page\'s own list.', options: ['show', 'hide'], default: 'show' },
    { id: 'show_count', type: 'select', label: 'Product count', help: 'For the page\'s own list.', options: ['show', 'hide'], default: 'show' },
    { id: 'quick_add', type: 'select', label: 'Quick add (now a theme setting)', options: ['show', 'hide'], retired: true },
    { id: 'show_stock', type: 'select', label: 'Stock line (now a theme setting)', options: ['show', 'hide'], retired: true },
    { id: 'card_attribute', type: 'text', label: 'Line above the name (now a theme setting)', retired: true },
    { id: 'photo_hover', type: 'select', label: 'Photo on hover (now a theme setting)', options: ['second photo', 'none'], retired: true },
    { id: 'sale_badge', type: 'select', label: 'Sale badge (now a theme setting)', options: ['percent', 'word', 'none'], retired: true },
    { id: 'show_rating', type: 'select', label: 'Star rating (now a theme setting)', options: ['show', 'hide'], retired: true },
    { id: 'promo_heading', type: 'text', label: 'Promo tile: heading', help: 'Leave empty for no tile.' },
    { id: 'promo_text', type: 'text', label: 'Promo tile: text' },
    { id: 'promo_image', type: 'image', label: 'Promo tile: image' },
    { id: 'promo_link_label', type: 'text', label: 'Promo tile: link label' },
    { id: 'promo_href', type: 'url', label: 'Promo tile: link' },
    { id: 'promo_position', type: 'select', label: 'Promo tile: after product', options: ['2', '4', '6', '8', '0'], default: '4' },
    { id: 'compare', type: 'select', label: 'Compare ticks (now a theme setting)', options: ['hide', 'show'], retired: true },
    { id: 'search_box', type: 'select', label: 'Search box and heading', help: 'For the search page.', options: ['hide', 'show'], default: 'hide' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo;
  eyebrow?: string; heading?: string; link_label?: string; link_href?: string; products?: ProductList | null;
  layout?: string; columns?: string; filters?: string; show_sort?: string; show_count?: string; search_box?: string; tone?: string;
  promo_heading?: string; promo_text?: string; promo_image?: { url: string; alt?: string; focal?: { x: number; y: number } } | null; promo_link_label?: string; promo_href?: string; promo_position?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

// Volume prices: Swell's guest quantity prices (ProductData.tiers, from 2 units).
const tiersOf = (p: ProductData) => (Array.isArray(p.tiers) ? p.tiers : []).filter((x) => x && typeof x.min === 'number' && x.price && typeof x.price.formatted === 'string');

function Stock({ p, t }: { p: ProductData; t: Translate }) {
  const words: Record<string, string> = {
    in_stock: t('catalog.in_stock'), out_of_stock: t('catalog.out_of_stock'), preorder: t('product.preorder'), backorder: t('product.backorder'), discontinued: t('catalog.discontinued'),
  };
  // A product a guest can't buy for another reason (not for sale on its own) gets no "In stock" line.
  const text = p.stock && (p.available || p.stock === 'out_of_stock' || p.stock === 'discontinued') ? words[p.stock] : '';
  if (!text) return null;
  const good = p.stock === 'in_stock';
  return (
    <p style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0, fontSize: 'var(--uk-text-xs)', fontWeight: good ? 600 : 400, color: good ? 'var(--uk-color-success, #15803d)' : 'var(--uk-color-text-muted)' }}>
      <span aria-hidden="true" style={{ width: 7, height: 7, borderRadius: 999, flex: 'none', background: good ? 'var(--uk-color-success, #15803d)' : p.stock === 'preorder' || p.stock === 'backorder' ? 'var(--uk-color-highlight)' : 'var(--uk-color-outline)' }} />
      {text}
    </p>
  );
}

function TierHint({ p, t }: { p: ProductData; t: Translate }) {
  const tiers = tiersOf(p);
  const best = tiers.length ? tiers.reduce((a, b) => (b.price.amount < a.price.amount ? b : a)) : null;
  if (!best || !p.price || best.price.amount >= p.price.amount || !t('catalog.tier_from')) return null;
  return <p style={{ margin: 0, fontSize: 'var(--uk-text-xs)', fontWeight: 600, color: 'var(--uk-color-accent-text, var(--uk-color-accent))', fontVariantNumeric: 'tabular-nums' }}>{t('catalog.tier_from', { price: best.price.formatted, min: best.min })}</p>;
}

// The buy controls: ui-kit's QuickAdd, filling the card: Add (a product with nothing to choose, at its least quantity;
// the platform script shows it in the cart drawer at once) in the accent, else Choose options (a link to its page),
// else nothing (sold out or not for guests). Its labels wrap in narrow cards; screen readers hear the product's name.
function Buy({ p, t, quick }: { p: ProductData; t: Translate; quick: boolean }) {
  if (!quick) return null;
  return <QuickAdd product={p} labels={{ add: t('catalog.add'), choose: t('catalog.choose') }} full variant={quickAddable(p) ? 'primary' : 'secondary'} />;
}

// How it is sold, when not one at a time: Swell raises a cart line to its minimum, then to a multiple of its step.
function Quantity({ p, t }: { p: ProductData; t: Translate }) {
  const min = p.quantity && p.quantity.min > 1 ? p.quantity.min : 0;
  const step = p.quantity && p.quantity.step > 1 ? p.quantity.step : 0;
  const text = [min && t('catalog.min_order') ? t('catalog.min_order', { min }) : '', step && t('catalog.multiples') ? t('catalog.multiples', { step }) : ''].filter(Boolean).join(' · ');
  return text ? <p style={{ margin: 0, fontSize: 'var(--uk-text-xs)', color: 'var(--uk-color-text-muted)' }}>{text}</p> : null;
}

function CompareTick({ p, t, form }: { p: ProductData; t: Translate; form: string }) {
  return (
    <label className="uk-check" style={{ gap: 6, fontSize: 'var(--uk-text-xs)', color: 'var(--uk-color-text-muted)', cursor: 'pointer' }}>
      <input type="checkbox" name="products" value={p.slug} form={form} aria-label={t('catalog.compare_named', { name: p.name })} style={{ width: 16, height: 16 }} />
      {t('catalog.compare')}
    </label>
  );
}

// How a card looks, from the section's settings. more: the card also carries its attributes and summary for list view.
type Look = { quick: boolean; stock: boolean; compare: string; swap: boolean; sale: string; brand: string; rating: boolean; more: boolean };

// Up to four of a product's attributes as a definition list (rows, and cards in list view).
function Facts({ p }: { p: ProductData }) {
  const facts = (Array.isArray(p.attributes) ? p.attributes : []).filter((a) => a && a.name && Array.isArray(a.values) && a.values.length).slice(0, 4);
  if (!facts.length) return null;
  return (
    <dl style={{ display: 'flex', flexWrap: 'wrap', columnGap: 16, rowGap: 2, margin: 0, fontSize: 'var(--uk-text-xs)', color: 'var(--uk-color-text-muted)' }}>
      {facts.map((a) => (
        <div key={a.id} style={{ display: 'flex', gap: 4 }}>
          <dt style={{ fontWeight: 600 }}>{a.name}:</dt>
          <dd style={{ margin: 0 }}><bdi>{a.values.join(', ')}</bdi></dd>
        </div>
      ))}
    </dl>
  );
}

// The sale badge's words: "−20%" (from Swell's two prices, whole percent) or the word, or none.
function saleText(p: ProductData, t: Translate, sale: string): string {
  if (sale === 'none' || !p.compare_at || !p.price || !p.available) return '';
  const off = p.compare_at.amount > 0 ? Math.round((1 - p.price.amount / p.compare_at.amount) * 100) : 0;
  return sale === 'percent' && off >= 1 && t('catalog.sale_percent') ? t('catalog.sale_percent', { percent: off }) : t('product.sale');
}

// The photo (decorative: the name links too, so it is out of the tab order and hidden from screen readers), its second
// photo shown on hover (ui-kit's .uk-card-alt: an a > .uk-media > .uk-card-alt fades in, still under reduced motion),
// and its badge: sold out (out of stock or discontinued, not just unavailable to guests), else the sale.
function Photo({ p, t, sizes, priority, look, className }: { p: ProductData; t: Translate; sizes: string; priority: boolean; look: Look; className?: string }) {
  const sold = !!p.price && !p.available && (p.stock === 'out_of_stock' || p.stock === 'discontinued');
  const second = look.swap && p.image ? (Array.isArray(p.images) ? p.images : []).find((i) => i && i.url && i.url !== p.image!.url) : undefined;
  const sale = sold ? '' : saleText(p, t, look.sale);
  return (
    <a href={p.url} tabIndex={-1} aria-hidden="true" className={className} style={{ display: 'block' }}>
      <span className="uk-media" style={{ display: 'grid', aspectRatio: '1 / 1', background: 'var(--uk-color-surface)' }}>
        {p.image ? <Image image={p.image} alt="" sizes={sizes} priority={priority} /> : <span style={{ display: 'inline-grid', color: 'var(--uk-color-text-subtle)' }}><Icon name="box" size={40} /></span>}
        {second ? <span className="uk-card-alt"><Image image={second} alt="" sizes={sizes} /></span> : null}
        {sold && t('product.sold_out') ? <span className="uk-card-badges"><Badge>{t('product.sold_out')}</Badge></span> : sale ? <span className="uk-card-badges"><span className="uk-badge" style={{ background: 'var(--uk-color-sale-price, var(--uk-color-sale))', color: 'var(--uk-color-bg)' }}><bdi>{sale}</bdi></span></span> : null}
      </span>
    </a>
  );
}

// The line above the name: the values of the product's attribute with that name (e.g. its brand), else nothing.
function Brand({ p, name }: { p: ProductData; name: string }) {
  const key = name.trim().toLowerCase();
  const a = key ? (Array.isArray(p.attributes) ? p.attributes : []).find((x) => x && typeof x.name === 'string' && x.name.trim().toLowerCase() === key) : null;
  const text = a && Array.isArray(a.values) ? a.values.filter((v) => typeof v === 'string' && v.trim()).join(', ') : '';
  if (!text) return null;
  return <p style={{ margin: '4px 0 0', fontSize: 'var(--uk-text-xs)', fontWeight: 600, letterSpacing: '.04em', textTransform: 'uppercase', color: 'var(--uk-color-text-subtle)', overflowWrap: 'anywhere' }}>{text}</p>;
}

// A reviews app's rating (product.rating): a star, the average and the count; read out in full.
function Rating({ p, t }: { p: ProductData; t: Translate }) {
  const r = p.rating;
  if (!r || typeof r.average !== 'number' || typeof r.count !== 'number' || r.count < 1) return null;
  const average = Math.round(r.average * 10) / 10;
  return (
    <p style={{ display: 'flex', alignItems: 'center', gap: 4, margin: 0, fontSize: 'var(--uk-text-xs)', color: 'var(--uk-color-text-muted)', fontVariantNumeric: 'tabular-nums' }}>
      <span aria-hidden="true" style={{ display: 'inline-flex', color: 'var(--uk-color-highlight)' }}><Icon name="star" size={14} /></span>
      <span aria-hidden="true">{`${average.toFixed(1)} (${r.count})`}</span>
      {t('product.rating') ? <span className="uk-visually-hidden">{t('product.rating', { average, count: r.count })}</span> : null}
    </p>
  );
}

type Item = { p: ProductData; t: Translate; look: Look; priority: boolean; level: 2 | 3 };

// A product's name as a card title: an h2, or an h3 under the section's own heading.
function Title({ p, level, size }: { p: ProductData; level: 2 | 3; size: string }) {
  const link = <a href={p.url} style={{ color: 'var(--uk-color-heading)', textDecoration: 'none' }}>{p.name}</a>;
  return level === 2
    ? <h2 style={{ margin: 0, fontSize: size, fontWeight: 600, lineHeight: 1.35, overflowWrap: 'anywhere' }}>{link}</h2>
    : <h3 style={{ margin: 0, fontSize: size, fontWeight: 600, lineHeight: 1.35, overflowWrap: 'anywhere' }}>{link}</h3>;
}

// A card. Its middle (brand, name, rating) and end (price to buy controls) are wrappers that take no box in the grid
// (display: contents), so list view can redraw them as the row's columns.
function Card({ p, t, look, priority, level }: Item) {
  return (
    <article className="uk-card-frame ch-card" style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%', minWidth: 0, background: 'var(--uk-color-surface)' }}>
      <Photo p={p} t={t} sizes="(max-width: 600px) calc(50vw - 54px), (max-width: 1200px) 25vw, 220px" priority={priority} look={look} className="ch-photo" />
      <div className="ch-mid" style={{ display: 'contents' }}>
        {look.brand ? <Brand p={p} name={look.brand} /> : null}
        <Title p={p} level={level} size="var(--uk-text-sm)" />
        {look.rating ? <Rating p={p} t={t} /> : null}
        {look.more && (p.summary || (Array.isArray(p.attributes) && p.attributes.length)) ? (
          <div className="ch-more" style={{ display: 'none' }}>
            <Facts p={p} />
            {p.summary ? <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{p.summary}</p> : null}
          </div>
        ) : null}
      </div>
      <div className="ch-end" style={{ display: 'contents' }}>
        <p style={{ margin: 0, fontSize: 'var(--uk-text-md)', fontVariantNumeric: 'tabular-nums', color: 'var(--uk-color-heading)' }}>
          <Price price={p.price} compare={p.compare_at} labels={{ was: t('product.was'), now: t('product.now') }} />
        </p>
        <TierHint p={p} t={t} />
        <Quantity p={p} t={t} />
        {look.stock ? <Stock p={p} t={t} /> : null}
        <div className="ch-buy" style={{ display: 'grid', gap: 8, marginTop: 'auto', paddingTop: 6 }}>
          <Buy p={p} t={t} quick={look.quick} />
          {look.compare ? <CompareTick p={p} t={t} form={look.compare} /> : null}
        </div>
      </div>
    </article>
  );
}

// A row: photo, name with up to four of its attributes and its summary, then price, stock and the buy controls.
function Row({ p, t, look, priority, level }: Item) {
  return (
    <article style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 'var(--uk-space-4)', padding: 'var(--uk-space-4) 0', borderBottom: '1px solid var(--uk-color-line)' }}>
      <div style={{ flex: '0 0 96px' }}>
        <Photo p={p} t={t} sizes="96px" priority={priority} look={look} />
      </div>
      <div style={{ flex: '1 1 240px', minWidth: 0, display: 'grid', gap: 6 }}>
        {look.brand ? <Brand p={p} name={look.brand} /> : null}
        <Title p={p} level={level} size="var(--uk-text-md)" />
        {look.rating ? <Rating p={p} t={t} /> : null}
        <Facts p={p} />
        {p.summary ? <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{p.summary}</p> : null}
        {look.compare ? <CompareTick p={p} t={t} form={look.compare} /> : null}
      </div>
      <div style={{ flex: '0 1 200px', display: 'grid', gap: 6, justifyItems: 'stretch' }}>
        <p style={{ margin: 0, fontSize: 'var(--uk-text-lg)', fontVariantNumeric: 'tabular-nums', color: 'var(--uk-color-heading)' }}>
          <Price price={p.price} compare={p.compare_at} labels={{ was: t('product.was'), now: t('product.now') }} />
        </p>
        <TierHint p={p} t={t} />
        <Quantity p={p} t={t} />
        {look.stock ? <Stock p={p} t={t} /> : null}
        <Buy p={p} t={t} quick={look.quick} />
      </div>
    </article>
  );
}

// The two small drawings on the view switch.
function GridArt() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="6" height="6" rx="1" fill="currentColor" />
      <rect x="9" y="1" width="6" height="6" rx="1" fill="currentColor" />
      <rect x="1" y="9" width="6" height="6" rx="1" fill="currentColor" />
      <rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" />
    </svg>
  );
}
function ListArt() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <rect x="1" y="2" width="14" height="3" rx="1" fill="currentColor" />
      <rect x="1" y="6.5" width="14" height="3" rx="1" fill="currentColor" />
      <rect x="1" y="11" width="14" height="3" rx="1" fill="currentColor" />
    </svg>
  );
}

// Grid or list for the page's own grid: two radio buttons (shown only where the stylesheet can act on them).
function ViewSwitch({ id, t, list }: { id: string; t: Translate; list: boolean }) {
  if (!t('catalog.view_grid') || !t('catalog.view_list')) return null;
  return (
    <fieldset className="ch-view" style={{ display: 'none', alignItems: 'center', margin: 0, padding: 0, border: 0, minWidth: 0 }}>
      <legend className="uk-visually-hidden">{t('catalog.view')}</legend>
      <input type="radio" name={`${id}-view`} id={`${id}-grid`} className="uk-visually-hidden ch-view-grid" defaultChecked={!list} />
      <label htmlFor={`${id}-grid`}><GridArt /><span className="uk-visually-hidden">{t('catalog.view_grid')}</span></label>
      <input type="radio" name={`${id}-view`} id={`${id}-list`} className="uk-visually-hidden ch-view-list" defaultChecked={list} />
      <label htmlFor={`${id}-list`}><ListArt /><span className="uk-visually-hidden">{t('catalog.view_list')}</span></label>
    </fieldset>
  );
}

// A merchant's tile among the products (a deal, a department, a guide): its image (or the theme's placeholder art), its
// heading and text, and a link over the whole tile. One grid cell, after the chosen product on the list's first page.
function PromoTile({ heading, text, image, label, href }: { heading: string; text?: string; image?: { url: string; alt?: string; focal?: { x: number; y: number } } | null; label?: string; href?: string }) {
  const body = (
    <>
      <span className="uk-media" style={{ display: 'grid', aspectRatio: '1 / 1' }}>
        {image?.url ? <Image src={image.url} focal={image.focal} alt={image.alt ?? ''} sizes="(max-width: 600px) 50vw, 220px" /> : <Icon name="sparkle" size={40} />}
      </span>
      <span style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 4, padding: '2px 2px 4px', overflowWrap: 'anywhere' }}>
        <span style={{ fontSize: 'var(--uk-text-md)', fontWeight: 700, lineHeight: 1.25, color: 'var(--uk-color-heading)' }}>{heading}</span>
        {text ? <span style={{ fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{text}</span> : null}
        {label && href ? <span className="uk-link" style={{ justifySelf: 'start', marginTop: 4 }}>{label}</span> : null}
      </span>
    </>
  );
  return href ? (
    <a href={href} className="uk-card-frame" style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%', background: 'var(--uk-color-accent-soft)', textDecoration: 'none', color: 'inherit' }}>{body}</a>
  ) : (
    <div className="uk-card-frame" style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%', background: 'var(--uk-color-accent-soft)' }}>{body}</div>
  );
}

export default function DenseGrid(p: Props) {
  const { t, site } = p;
  const anchor = useId();
  const list = p.products && typeof p.products === 'object' ? p.products : null;
  const items = Array.isArray(list?.items) ? list.items : [];
  const main = !!list && Array.isArray(list.sort_options) && list.sort_options.length > 0;
  // the search page's own results: the box (with the shopper's query) and heading above them, even before a search
  const search = p.search_box === 'show' && site?.page.kind === 'search';
  const query = search && typeof list?.query === 'string' ? list.query : '';
  const chosen = main && Array.isArray(list.active_filters) ? list.active_filters.length : 0;
  const none = !items.length;
  // Only the page's own list says it has nothing (a category with no products, filters or a search matching none).
  if (none && !main && !search) return null;
  const columns = ['6', '5', '4', '3'].includes(p.columns ?? '') ? Number(p.columns) : 5;
  const least = { 6: 150, 5: 170, 4: 200, 3: 250 }[columns as 6 | 5 | 4 | 3];
  // the theme's settings as the platform resolves them (every one, defaults filled in); a value of the wrong kind (or
  // site data without theme settings) is the schema's default
  const ts = site?.theme_settings ?? {};
  const on = (id: string, fallback: boolean) => (typeof ts[id] === 'boolean' ? ts[id] as boolean : fallback);
  const compare = main && on('compare', false) && t('catalog.compare') && t('catalog.compare_go') && items.length > 1 ? `${anchor}-compare` : '';
  // the grid/list switch: the page's own grid, with at least two products
  const viewSwitch = main && p.layout !== 'list' && items.length > 1 && !!t('catalog.view_grid') && !!t('catalog.view_list');
  // the line above the name: an attribute's name; empty turns it off
  const look: Look = {
    quick: on('card_quick_add', true), stock: on('card_stock', true), compare, swap: on('card_photo_hover', true),
    sale: ts.card_sale_badge === 'word' || ts.card_sale_badge === 'none' ? ts.card_sale_badge : 'percent',
    brand: typeof ts.card_label === 'string' ? ts.card_label.trim() : 'Brand', rating: on('card_rating', true), more: viewSwitch,
  };
  // the promo tile: on the grid's first page, after the chosen product (0: first), when it has a heading
  const promoAt = p.promo_heading && p.layout !== 'list' && (list?.page ?? 1) <= 1 ? Math.min(Number(p.promo_position ?? 4) || 0, items.length) : -1;
  const promo = promoAt >= 0 ? (
    <li key="promo" className="ch-promo" style={{ display: 'flex', minWidth: 0 }}>
      <PromoTile heading={p.promo_heading!} text={p.promo_text} image={p.promo_image} label={p.promo_link_label} href={p.promo_href} />
    </li>
  ) : null;
  const filterPlace = (main && !none) || chosen ? (p.filters === 'above' || p.filters === 'hide' ? p.filters : 'beside') : 'hide';
  const hasFilters = main && filterPlace !== 'hide' && ((list?.filters.length ?? 0) > 0 || chosen > 0);
  const form = hasFilters ? (
    <FilterForm list={list} labels={{ apply: t('common.apply'), min: t('filter.min'), max: t('filter.max'), count: t('filter.count_word'), remove: t('filter.remove') }} anchor={anchor} active={!(filterPlace === 'above' && t('filter.button'))} />
  ) : null;
  const beside = !!form && filterPlace === 'beside';
  // the chosen filters as chips in the bar (phones, where the sidebar is closed): each removes its filter
  const chips = beside && t('filter.remove') && Array.isArray(list?.active_filters) ? list!.active_filters.flatMap((a, i) => {
    const removal = safeUrl(a.remove_url);
    return a && typeof a.label === 'string' && removal && removal.startsWith('/') ? [{ key: i, label: a.label, href: `${removal.replace(/#.*$/, '')}#${anchor}` }] : [];
  }) : [];
  const countText = main && p.show_count !== 'hide'
    ? (search ? (query ? t('search.results', { count: list!.total, query }) : '') : t('collection.count', { count: list!.total }))
    : '';
  const sortLabels = {
    label: t('sort.label'), apply: t('common.apply'), featured: search ? t('search.sort_best_match') : t('sort.featured'), best_selling: t('sort.best_selling'), newest: t('sort.newest'),
    price_asc: t('sort.price_low'), price_desc: t('sort.price_high'), name: t('sort.name'),
  };
  const emptyText = chosen ? t('filter.empty') : search ? (query ? t('search.empty') : '') : t('collection.empty');
  const head = p.eyebrow || p.heading || p.link_label;
  const level = head ? 3 : 2;
  const grid = items.length ? (
    p.layout === 'list' ? (
      <ul style={{ margin: 0, padding: 0, listStyle: 'none', borderTop: '1px solid var(--uk-color-line)' }}>
        {items.map((x, i) => <li key={x.id}><Row p={x} t={t} look={look} priority={main && i < 4} level={level} /></li>)}
      </ul>
    ) : (
      <ul className="ch-grid" style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(max(min(${least}px, calc(50% - 6px)), calc((100% - ${columns - 1} * 12px) / ${columns})), 1fr))`, gap: 12, margin: 0, padding: 0, listStyle: 'none' }}>
        {promoAt === 0 ? promo : null}
        {items.map((x, i) => [
          <li key={x.id} style={{ display: 'flex', minWidth: 0 }}><Card p={x} t={t} look={look} priority={main && i < columns} level={level} /></li>,
          promoAt === i + 1 ? promo : null,
        ])}
      </ul>
    )
  ) : null;
  const results = (
    <div className="ch-results" style={{ flex: '999 1 560px', minWidth: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--uk-space-5)', alignContent: 'start' }}>
      {main && !none ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, paddingBottom: 'var(--uk-space-3)', borderBottom: '1px solid var(--uk-color-line)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>
            {countText ? <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)', fontVariantNumeric: 'tabular-nums' }}>{countText}</p> : null}
            {beside && t('filter.button') ? (
              <a href={`#${anchor}-filters`} className="uk-chip ch-filter-open" style={{ minHeight: 32, padding: '0 12px' }}>
                <Icon name="sliders" size={16} />
                {chosen ? `${t('filter.button')} (${chosen})` : t('filter.button')}
              </a>
            ) : null}
            {viewSwitch ? <ViewSwitch id={anchor} t={t} list={ts.list_view === 'list'} /> : null}
          </div>
          {p.show_sort !== 'hide' ? <SortSelect list={list} anchor={anchor} labels={sortLabels} /> : null}
        </div>
      ) : null}
      {chips.length ? (
        <div className="ch-chips" style={{ display: 'none', flexWrap: 'wrap', gap: 8 }}>
          {chips.map((c) => (
            <a key={c.key} href={c.href} rel="nofollow" className="uk-chip" style={{ minHeight: 32, padding: '0 12px' }}>
              <span className="uk-visually-hidden">{`${t('filter.remove')}: `}</span>
              {c.label}
              <span aria-hidden="true" style={{ fontSize: 'var(--uk-text-md)', lineHeight: 1 }}>×</span>
            </a>
          ))}
        </div>
      ) : null}
      {form && filterPlace === 'above' && t('filter.button') ? (
        // closed even while filters are chosen, so a filtered page opens at its products; the chosen filters' removal
        // links under it
        <>
          <details className="uk-disclosure">
            <summary>
              {chosen ? `${t('filter.button')} (${chosen})` : t('filter.button')}
              <Icon name="chevron" size={18} />
            </summary>
            <div style={{ maxWidth: 640 }}>{form}</div>
          </details>
          <ActiveFilters list={list} labels={{ remove: t('filter.remove') }} anchor={anchor} />
        </>
      ) : null}
      {none ? (emptyText ? <p style={{ margin: 0, fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)' }}>{emptyText}</p> : null) : grid}
      {compare ? (
        <form id={compare} method="get" action="/pages/compare" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, margin: 0 }}>
          <button type="submit" className="uk-button uk-button--secondary" style={{ minHeight: 40, padding: '0 16px' }}>{t('catalog.compare_go')}</button>
          {t('catalog.compare_hint') ? <span style={{ fontSize: 'var(--uk-text-xs)', color: 'var(--uk-color-text-muted)' }}>{t('catalog.compare_hint')}</span> : null}
        </form>
      ) : null}
      {main && list.pages > 1 && (list.prev_url || list.next_url) ? (
        <Pagination list={list} prev={t('pagination.previous')} next={t('pagination.next')} label={t('pagination.label')} page={t('pagination.page')} of={t('pagination.of')} anchor={anchor} />
      ) : null}
    </div>
  );
  return (
    <section id={main ? anchor : undefined} style={{ padding: `${head || search ? 'var(--uk-section-sm)' : 'var(--uk-space-5)'} 0 var(--uk-section-sm)`, background: p.tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined, ...sectionColours(p), '--uk-color-highlight': p.background_colour ? 'var(--uk-color-ink)' : undefined, '--uk-color-success': p.background_colour ? 'var(--uk-color-ink)' : undefined }}>
      <Container>
        {search ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--uk-space-3)', marginBottom: 'var(--uk-space-6)' }}>
            {t('search.search') ? <Heading level={1} size="lg">{t('search.search')}</Heading> : null}
<SearchBox query={query} labels={{ field: t('search.field') || t('search.search'), button: t('search.search') }} />
          </div>
        ) : null}
        {head ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', columnGap: 24, rowGap: 8, marginBottom: 'var(--uk-space-5)' }}>
            <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
              {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
              {p.heading ? <Heading level={2} size="md">{p.heading}</Heading> : null}
            </div>
            {p.link_label ? <a className="uk-link" href={p.link_href}>{p.link_label}</a> : null}
          </div>
        ) : null}
        {beside ? (
          <div className="ch-layout" style={{ display: 'flex', flexDirection: 'row-reverse', flexWrap: 'wrap', alignItems: 'flex-start', gap: 'var(--uk-space-6)' }}>
            {results}
            <aside id={`${anchor}-filters`} className="ch-aside" tabIndex={-1} aria-label={t('filter.button') || undefined} style={{ flex: '1 1 220px', paddingInlineEnd: 4 }}>
              <p style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0 0 var(--uk-space-4)', fontWeight: 700, color: 'var(--uk-color-heading)' }}>
                <Icon name="sliders" size={18} />
                {t('filter.button')}
                {t('common.close') ? <a href={`#${anchor}`} className="uk-link ch-aside-close" style={{ marginInlineStart: 'auto', fontSize: 'var(--uk-text-sm)', fontWeight: 500 }}>{t('common.close')}</a> : null}
              </p>
              {form}
            </aside>
          </div>
        ) : results}
      </Container>
    </section>
  );
}
