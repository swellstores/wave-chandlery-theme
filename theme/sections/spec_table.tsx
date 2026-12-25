import { Container, Heading } from 'ui-kit';
import type { ProductData, Translate } from 'ui-kit';

// The product's attributes (Swell's visible attributes) as a specifications table, a row per attribute and its values.
// Two columns: on wide screens the rows split into two tables side by side, which stack on a phone. Nothing when the
// product has no attributes.
export const schema = {
  label: 'Specifications',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'heading', type: 'text', label: 'Heading', help: 'Leave empty to use the heading from Store text.' },
    { id: 'columns', type: 'select', label: 'Columns', options: ['two', 'one'], default: 'two' },
  ],
} as const;

type Props = { t: Translate; product?: ProductData | null; heading?: string; columns?: string };
type Row = { id: string; name: string; values: string[] };

function Table({ rows, t, caption, alone }: { rows: Row[]; t: Translate; caption: string; alone: boolean }) {
  return (
    <table style={{ flex: '1 1 320px', width: '100%', maxWidth: alone ? 760 : undefined, borderTop: '1px solid var(--uk-color-line)', borderCollapse: 'collapse', fontSize: 'var(--uk-text-sm)', alignSelf: 'flex-start' }}>
      {caption ? <caption className="uk-visually-hidden">{caption}</caption> : null}
      <thead className="uk-visually-hidden">
        <tr><th scope="col">{t('specs.name')}</th><th scope="col">{t('specs.value')}</th></tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={r.id} style={{ background: i % 2 ? undefined : 'var(--uk-color-muted-bg)' }}>
            <th scope="row" style={{ width: '42%', padding: '9px 12px', textAlign: 'start', verticalAlign: 'top', fontWeight: 600, color: 'var(--uk-color-heading)' }}>{r.name}</th>
            <td style={{ padding: '9px 12px', verticalAlign: 'top', color: 'var(--uk-color-ink)', overflowWrap: 'anywhere' }}><bdi>{r.values.join(', ')}</bdi></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function SpecTable({ t, product, heading, columns }: Props) {
  const p = product && typeof product === 'object' ? product : null;
  const rows: Row[] = (p && Array.isArray(p.attributes) ? p.attributes : [])
    .filter((a) => a && typeof a.name === 'string' && a.name && Array.isArray(a.values) && a.values.some((v) => typeof v === 'string' && v.trim()))
    .map((a) => ({ id: a.id, name: a.name, values: a.values.filter((v) => typeof v === 'string' && v.trim()) }));
  if (!rows.length) return null;
  const title = heading || t('specs.title');
  const split = columns !== 'one' && rows.length > 5 ? Math.ceil(rows.length / 2) : rows.length;
  return (
    <section style={{ padding: 'var(--uk-space-7) 0' }}>
      <Container>
        {title ? <Heading level={2} size="md">{title}</Heading> : null}
        <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: 'var(--uk-space-6)', rowGap: 0, marginTop: 'var(--uk-space-4)' }}>
          <Table rows={rows.slice(0, split)} t={t} caption={title} alone={split === rows.length} />
          {split < rows.length ? <Table rows={rows.slice(split)} t={t} caption="" alone={false} /> : null}
        </div>
      </Container>
    </section>
  );
}
