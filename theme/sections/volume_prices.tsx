import { Container, Heading } from 'ui-kit';
import type { ProductData, Translate } from 'ui-kit';

// The product's volume prices (Swell's quantity price rules for guests) as a small table: each quantity band, its
// price each and what it saves on the product's price, worked out from Swell's numbers. The cart applies them itself
// (Swell prices the cart), so the table only tells. Nothing without volume prices: they reach sections once the core
// data carries them (ProductData.tiers: Swell's prices[] rows without an account group, from 2 units).
export const schema = {
  label: 'Volume pricing',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'heading', type: 'text', label: 'Heading', help: 'Leave empty to use the heading from Store text.' },
    { id: 'show_note', type: 'select', label: 'Line under the table', options: ['show', 'hide'], default: 'show' },
  ],
} as const;

type Props = { t: Translate; product?: ProductData | null; heading?: string; show_note?: string };
const tiersOf = (p: ProductData) => (Array.isArray(p.tiers) ? p.tiers : [])
  .filter((x) => x && Number.isInteger(x.min) && x.min >= 1 && x.price && typeof x.price.amount === 'number' && typeof x.price.formatted === 'string')
  .sort((a, b) => a.min - b.min);

export default function VolumePrices({ t, product, heading, show_note }: Props) {
  const p = product && typeof product === 'object' ? product : null;
  const tiers = p && p.price ? tiersOf(p) : [];
  if (!p || !p.price || !tiers.length) return null;
  const base = p.price.amount;
  const title = heading || t('tiers.title');
  // The product's own price from its least quantity (Swell's quantity_min) up to the first band, then each band.
  const least = p.quantity && p.quantity.min > 1 ? p.quantity.min : 1;
  const rows = [
    ...(tiers[0].min > least ? [{ min: least, max: tiers[0].min - 1, price: p.price }] : []),
    ...tiers.filter((r) => r.max === null || r.max >= least),
  ];
  const band = (r: { min: number; max: number | null }) =>
    r.max !== null && r.max > r.min ? t('tiers.range', { min: r.min, max: r.max }) : r.max === r.min ? String(r.min) : t('tiers.plus', { min: r.min });
  return (
    <section style={{ padding: 'var(--uk-space-6) 0' }}>
      <Container>
        <div style={{ maxWidth: 560 }}>
          {title ? <Heading level={2} size="sm">{title}</Heading> : null}
          <table style={{ width: '100%', marginTop: 'var(--uk-space-3)', borderCollapse: 'collapse', fontSize: 'var(--uk-text-sm)', fontVariantNumeric: 'tabular-nums' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--uk-color-line-strong)' }}>
                <th scope="col" style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 600 }}>{t('tiers.quantity')}</th>
                <th scope="col" style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 600 }}>{t('tiers.each')}</th>
                <th scope="col" style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 600 }}>{t('tiers.saving')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const save = base > 0 && r.price.amount < base ? Math.round((1 - r.price.amount / base) * 100) : 0;
                return (
                  <tr key={i} style={{ borderBottom: '1px solid var(--uk-color-line)' }}>
                    <th scope="row" style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 500 }}>{band(r)}</th>
                    <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 600, color: 'var(--uk-color-heading)' }}>{r.price.formatted}</td>
                    <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 600, color: save ? 'var(--uk-color-success, #15803d)' : 'var(--uk-color-text-subtle)' }}>{save ? `${save}%` : <span aria-hidden="true">–</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {show_note !== 'hide' && t('tiers.note') ? <p style={{ margin: 'var(--uk-space-3) 0 0', fontSize: 'var(--uk-text-xs)', color: 'var(--uk-color-text-muted)' }}>{t('tiers.note')}</p> : null}
        </div>
      </Container>
    </section>
  );
}
