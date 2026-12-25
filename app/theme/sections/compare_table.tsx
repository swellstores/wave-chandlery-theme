import { Container, Heading, Icon, Image, Price, QuickAdd, quickAddable } from 'ui-kit';
import type { ProductData, ProductList, SiteInfo, Translate } from 'ui-kit';

// Products side by side (at most 4): a column each with its photo, name, price, stock and its Add button or a link to
// choose options, then a row per attribute any of them has (Swell's visible attributes), a row whose values differ
// marked. The products are, by default, the ones the shopper ticked on a product list: the page's address names them
// (/pages/compare?products=…, the core's url_products source); or ones the merchant chooses here (a fixed comparison).
// Without products it says how to choose some, with a link to all products. Narrow screens scroll the table sideways,
// the row names staying in view (the scroller is positioned, so the visually hidden words in its cells stay inside it).
export const schema = {
  label: 'Compare products',
  fields: [
    { id: 'heading', type: 'text', label: 'Heading', help: 'Leave empty to use the page\'s title.' },
    { id: 'products', type: 'product_list', label: 'Products', help: 'The products shoppers tick to compare, or ones you choose.', max: 4, default: { from: 'url_products', limit: 4 } },
    { id: 'differences', type: 'select', label: 'Mark rows that differ', options: ['show', 'hide'], default: 'show' },
  ],
} as const;

type Props = { t: Translate; site?: SiteInfo; heading?: string; products?: ProductList | null; differences?: string };

// The buy control: ui-kit's QuickAdd, filling its column (Add, else Choose options, else nothing).
function Buy({ p, t }: { p: ProductData; t: Translate }) {
  return <QuickAdd product={p} labels={{ add: t('catalog.add'), choose: t('catalog.choose') }} full variant={quickAddable(p) ? 'primary' : 'secondary'} />;
}

function stockText(p: ProductData, t: Translate): string {
  // A product a guest can't buy for another reason (not for sale on its own) gets no stock word.
  if (!p.available && p.stock !== 'out_of_stock' && p.stock !== 'discontinued') return '';
  const words: Record<string, string> = {
    in_stock: t('catalog.in_stock'), out_of_stock: t('catalog.out_of_stock'), preorder: t('product.preorder'), backorder: t('product.backorder'), discontinued: t('catalog.discontinued'),
  };
  return p.stock ? words[p.stock] ?? '' : '';
}

// A cell's value, or a dash read as "Not listed".
function Value({ text, t }: { text: string; t: Translate }) {
  if (text) return <bdi>{text}</bdi>;
  return (
    <>
      <span aria-hidden="true" style={{ color: 'var(--uk-color-text-subtle)' }}>–</span>
      {t('compare.not_listed') ? <span className="uk-visually-hidden">{t('compare.not_listed')}</span> : null}
    </>
  );
}

export default function CompareTable({ t, site, heading, products, differences }: Props) {
  const list = products && typeof products === 'object' ? products : null;
  const items = (Array.isArray(list?.items) ? list.items : []).slice(0, 4);
  const title = heading || site?.page.title || '';
  // Every attribute any of them has, in the order they first appear.
  const names: { key: string; name: string }[] = [];
  for (const p of items) {
    for (const a of Array.isArray(p.attributes) ? p.attributes : []) {
      if (!a || !a.name) continue;
      const key = a.name.trim().toLowerCase();
      if (!names.some((n) => n.key === key)) names.push({ key, name: a.name });
    }
  }
  const valueOf = (p: ProductData, key: string) => {
    const a = (Array.isArray(p.attributes) ? p.attributes : []).find((x) => x && x.name && x.name.trim().toLowerCase() === key);
    return a && Array.isArray(a.values) ? a.values.filter((v) => typeof v === 'string' && v.trim()).join(', ') : '';
  };
  const rows = [
    ...(t('compare.availability') ? [{ key: '$stock', name: t('compare.availability'), cells: items.map((p) => stockText(p, t)) }] : []),
    ...names.map((n) => ({ key: n.key, name: n.name, cells: items.map((p) => valueOf(p, n.key)) })),
  ];
  const mark = differences !== 'hide' && items.length > 1;
  return (
    <section style={{ padding: 'var(--uk-space-7) 0 var(--uk-section-sm)' }}>
      <Container>
        {title ? <Heading level={1} size="lg">{title}</Heading> : null}
        {!items.length ? (
          <div style={{ display: 'grid', justifyItems: 'start', gap: 'var(--uk-space-4)', marginTop: 'var(--uk-space-4)' }}>
            <p style={{ margin: 0, maxWidth: '60ch', fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)' }}>{t('compare.empty')}</p>
            {t('compare.browse') ? <a className="uk-button uk-button--primary" href="/products">{t('compare.browse')}</a> : null}
          </div>
        ) : (
          <div style={{ position: 'relative', marginTop: 'var(--uk-space-5)', overflowX: 'auto', border: '1px solid var(--uk-color-line)', borderRadius: 'var(--uk-radius-md)' }}>
            <table style={{ width: '100%', minWidth: 160 + items.length * 190, borderCollapse: 'separate', borderSpacing: 0, fontSize: 'var(--uk-text-sm)', tableLayout: 'fixed' }}>
              {title ? <caption className="uk-visually-hidden">{title}</caption> : null}
              <colgroup>
                <col style={{ width: 160 }} />
                {items.map((p) => <col key={p.id} />)}
              </colgroup>
              <thead>
                <tr>
                  <th scope="col" style={{ position: 'sticky', insetInlineStart: 0, zIndex: 1, padding: 12, textAlign: 'start', verticalAlign: 'bottom', background: 'var(--uk-color-surface)', borderBottom: '2px solid var(--uk-color-line-strong)', fontWeight: 600 }}>{t('compare.product')}</th>
                  {items.map((p) => (
                    <th key={p.id} scope="col" style={{ padding: 12, textAlign: 'start', verticalAlign: 'top', fontWeight: 400, background: 'var(--uk-color-surface)', borderBottom: '2px solid var(--uk-color-line-strong)', borderInlineStart: '1px solid var(--uk-color-line)' }}>
                      <div style={{ display: 'grid', gap: 8 }}>
                        <a href={p.url} tabIndex={-1} aria-hidden="true" className="uk-media" style={{ aspectRatio: '1 / 1', maxWidth: 160, background: 'var(--uk-color-surface)' }}>
                          {p.image ? <Image image={p.image} alt="" sizes="160px" /> : <span style={{ display: 'inline-grid', color: 'var(--uk-color-text-subtle)' }}><Icon name="box" size={36} /></span>}
                        </a>
                        <a href={p.url} style={{ fontWeight: 600, lineHeight: 1.35, color: 'var(--uk-color-heading)', textDecoration: 'none', overflowWrap: 'anywhere' }}>{p.name}</a>
                        <span style={{ fontSize: 'var(--uk-text-md)', fontVariantNumeric: 'tabular-nums', color: 'var(--uk-color-heading)' }}>
                          <Price price={p.price} compare={p.compare_at} labels={{ was: t('product.was'), now: t('product.now') }} />
                        </span>
                        <Buy p={p} t={t} />
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const differs = mark && new Set(r.cells.map((c) => c.toLowerCase())).size > 1;
                  return (
                    <tr key={r.key}>
                      <th scope="row" style={{ position: 'sticky', insetInlineStart: 0, zIndex: 1, padding: '10px 12px', textAlign: 'start', verticalAlign: 'top', fontWeight: 600, color: 'var(--uk-color-heading)', background: differs ? 'var(--uk-color-accent-soft)' : 'var(--uk-color-muted-bg)', borderBottom: '1px solid var(--uk-color-line)', overflowWrap: 'anywhere' }}>
                        {r.name}
                        {differs && t('compare.differs') ? <span className="uk-visually-hidden">{` (${t('compare.differs')})`}</span> : null}
                      </th>
                      {r.cells.map((c, i) => (
                        <td key={i} style={{ padding: '10px 12px', verticalAlign: 'top', background: differs ? 'var(--uk-color-accent-soft)' : undefined, borderBottom: '1px solid var(--uk-color-line)', borderInlineStart: '1px solid var(--uk-color-line)', overflowWrap: 'anywhere' }}>
                          <Value text={c} t={t} />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Container>
    </section>
  );
}
