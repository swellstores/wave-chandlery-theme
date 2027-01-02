import { Container, countryNames, Icon, sectionColours, telHref } from 'ui-kit';
import type { SiteInfo, Translate } from 'ui-kit';

// A strip of store services, from the store's own data so a new store shows true facts at once: secure checkout (when
// it takes payments; methods are never named in words, only as logos where a theme shows them), its refund policy
// (when it has one), how to reach it (its support phone, else email)
// and where it ships (its shipping countries). Each fact appears only when Swell holds it, and while
// the site has nothing to sell (site.shop false) only how to reach it does. The merchant's own items
// follow (an icon, a heading, a line and a link), or stand alone with Store facts off. Four across on wide screens
// (five items stand in one row, six as three and three), two on a phone, where each item's icon sits above its words.
// Nothing without an item.
const ICONS = ['truck', 'return', 'shield', 'chat', 'phone', 'mail', 'clock', 'box', 'gift', 'globe', 'pin', 'check', 'star', 'sparkle'] as const;
export const schema = {
  label: 'Service strip',
  fields: [
    { id: 'auto', type: 'select', label: 'Store facts', help: 'Includes checkout, refunds, contact and shipping.', options: ['show', 'hide'], default: 'show' },
    {
      id: 'items', type: 'list', label: 'Your own items', max: 4,
      item: [
        { id: 'icon', type: 'select', label: 'Icon', options: ['truck', 'return', 'shield', 'chat', 'phone', 'mail', 'clock', 'box', 'gift', 'globe', 'pin', 'check', 'star', 'sparkle'], default: 'check' },
        { id: 'title', type: 'text', label: 'Heading' },
        { id: 'text', type: 'text', label: 'Text' },
        { id: 'href', type: 'url', label: 'Link' },
      ],
      default: [],
    },
    { id: 'tone', type: 'select', label: 'Background', options: ['muted', 'page'], default: 'muted' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Icon = (typeof ICONS)[number];
type Own = { icon?: string; title?: string; text?: string; href?: string };
type Props = {
  t: Translate; site?: SiteInfo; auto?: string; items?: Own[]; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};
type Item = { key: string; icon: Icon; title: string; text: string; href?: string };

const isIcon = (v: unknown): v is Icon => typeof v === 'string' && (ICONS as readonly string[]).includes(v);

// The store's own facts, each only when Swell holds it.
function facts(t: Translate, site: SiteInfo | undefined): Item[] {
  const store = site?.store;
  if (!store || store.missing) return [];
  const out: Item[] = [];
  const shop = site?.shop !== false;
  const pays = Array.isArray(store.payment_methods) && store.payment_methods.some((m) => m && typeof m.id === 'string');
  if (shop && pays && t('service.secure')) out.push({ key: 'secure', icon: 'shield', title: t('service.secure'), text: t('service.secure_text') });
  const refund = (Array.isArray(store.policies) ? store.policies : []).find((x) => x && x.id === 'refund');
  if (shop && refund && t('service.returns')) out.push({ key: 'returns', icon: 'return', title: t('service.returns'), text: t('service.returns_link'), href: refund.url });
  const phone = typeof store.support_phone === 'string' ? store.support_phone.trim() : '';
  const email = typeof store.support_email === 'string' ? store.support_email.trim() : '';
  if ((phone || email) && t('service.questions')) {
    out.push({ key: 'contact', icon: phone ? 'phone' : 'mail', title: t('service.questions'), text: phone || email, href: phone ? telHref(phone) : `mailto:${email}` });
  }
  const countries = Array.isArray(store.countries) ? store.countries.filter((c) => typeof c === 'string' && c) : [];
  if (shop && countries.length && t('service.shipping')) {
    out.push({
      key: 'shipping', icon: 'truck', title: t('service.shipping'),
      text: countries.length === 1 ? t('service.ships_within', { country: countryNames(site?.locale)(countries[0]) }) : t('service.ships_to', { count: countries.length }),
    });
  }
  return out;
}

function Entry({ item }: { item: Item }) {
  const body = (
    <>
      <span aria-hidden="true" style={{ flex: 'none', display: 'inline-grid', placeItems: 'center', width: 40, height: 40, borderRadius: 'var(--uk-radius-md)', background: 'var(--uk-color-accent-soft)', color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}>
        <Icon name={item.icon} size={22} />
      </span>
      <span style={{ flex: '1 1 120px', display: 'grid', alignContent: 'center', gap: 2, minWidth: 0, minHeight: 40, overflowWrap: 'anywhere' }}>
        {item.title ? <span style={{ fontSize: 'var(--uk-text-sm)', fontWeight: 700, color: 'var(--uk-color-heading)', textDecoration: item.href && !item.text ? 'underline' : undefined, textUnderlineOffset: 3 }}>{item.title}</span> : null}
        {item.text ? <span style={{ fontSize: 'var(--uk-text-xs)', color: item.href ? 'var(--uk-color-accent-text, var(--uk-color-accent))' : 'var(--uk-color-text-muted)', textDecoration: item.href ? 'underline' : undefined, textUnderlineOffset: 3 }}>{item.text}</span> : null}
      </span>
    </>
  );
  return item.href ? (
    <a href={item.href} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: '8px 12px', color: 'inherit', textDecoration: 'none' }}>{body}</a>
  ) : (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: '8px 12px' }}>{body}</div>
  );
}

export default function ServiceStrip({ t, site, auto, items, tone, ...colours }: Props) {
  const own: Item[] = (Array.isArray(items) ? items : []).flatMap((x, i) => (x && (x.title || x.text) ? [{ key: `own-${i}`, icon: isIcon(x.icon) ? x.icon : 'check', title: x.title ?? '', text: x.text ?? '', href: x.href || undefined }] : []));
  const list = [...(auto === 'hide' ? [] : facts(t, site)), ...own];
  if (!list.length) return null;
  const across = list.length === 6 ? 3 : 4;
  return (
    <section aria-label={t('service.label') || undefined} style={{ padding: 'var(--uk-space-6) 0', background: tone === 'page' ? undefined : 'var(--uk-color-muted-bg)', borderTop: '1px solid var(--uk-color-line)', ...sectionColours(colours) }}>
      <Container>
        <ul style={{ display: 'grid', gridTemplateColumns: list.length === 4 ? 'repeat(auto-fit, minmax(min(50% - 8px, max(220px, (928px - 100%) * 999)), 1fr))' : list.length > 5 ? `repeat(auto-fill, minmax(max(min(50% - 8px, max(220px, (${across === 3 ? 720 : 928}px - 100%) * 999)), (100% - ${(across - 1) * 16}px) / ${across}), 1fr))` : 'repeat(auto-fit, minmax(min(220px, calc(50% - 8px)), 1fr))', gap: 'var(--uk-space-5) var(--uk-space-4)', margin: 0, padding: 0, listStyle: 'none' }}>
          {list.map((item) => <li key={item.key}><Entry item={item} /></li>)}
        </ul>
      </Container>
    </section>
  );
}
