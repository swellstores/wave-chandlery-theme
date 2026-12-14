import { safeUrl, sectionColours } from 'ui-kit';
import type { SiteInfo, Translate } from 'ui-kit';

// A thin bar of short promotions above the header. The store-wide announcement (theme settings), when there is one,
// is the first message, then this bar's own. Wide screens show the messages side by side; under 900 px each takes the
// whole row (a width switch in its flex basis) and the shopper swipes to the next (a scroll-snapped row: no script). An end date (the UTC day it ends on) hides
// the bar after that day and, when shown, adds "Ends <date>" to the first message. Nothing renders without a message.
export const schema = {
  label: 'Promotion bar',
  fields: [
    {
      id: 'messages', type: 'list', label: 'Messages', help: 'Shown after the store-wide announcement, when there is one.', max: 4,
      item: [
        { id: 'text', type: 'text', label: 'Text' },
        { id: 'link_label', type: 'text', label: 'Link label' },
        { id: 'link_href', type: 'url', label: 'Link' },
      ],
      default: [],
    },
    { id: 'ends', type: 'text', label: 'Last day', help: 'Write it as YYYY-MM-DD. Leave empty for no end date.' },
    { id: 'show_end', type: 'select', label: 'Show the last day', options: ['show', 'hide'], default: 'show' },
    { id: 'tone', type: 'select', label: 'Color', options: ['highlight', 'accent', 'dark'], default: 'highlight' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
  ],
} as const;

type Message = { text?: string; link_label?: string; link_href?: string };
type Props = {
  t: Translate; site?: SiteInfo;
  messages?: Message[]; ends?: string; show_end?: string; tone?: string; background_colour?: string; text_colour?: string;
};

const DAY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

// The end of the given UTC day in ms, else null (an empty or unreadable date: no end).
function endOf(day: string | undefined): number | null {
  const m = typeof day === 'string' ? DAY_RE.exec(day.trim()) : null;
  if (!m) return null;
  const at = Date.UTC(+m[1], +m[2] - 1, +m[3], 23, 59, 59, 999);
  const back = new Date(at);
  return back.getUTCFullYear() === +m[1] && back.getUTCMonth() === +m[2] - 1 ? at : null;
}

function dayText(at: number, locale: string | undefined): string {
  const format = (tag: string) => new Intl.DateTimeFormat(tag, { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(at));
  try {
    return format(locale || 'en-US');
  } catch {
    return format('en-US');
  }
}

const TONES: Record<string, string> = {
  highlight: 'var(--uk-color-highlight)',
  accent: 'var(--uk-color-accent-strong)',
  dark: 'var(--uk-color-heading)',
};

export default function PromoBar({ t, site, messages, ends, show_end, tone = 'highlight', ...colours }: Props) {
  const own = site?.brand.announcement;
  const list = [
    ...(own ? [{ text: own.text, label: own.link_label, href: safeUrl(own.link_url ?? undefined) }] : []),
    ...(Array.isArray(messages) ? messages : []).map((m) => ({ text: m?.text, label: m?.link_label, href: safeUrl(m?.link_href) })),
  ].filter((m) => typeof m.text === 'string' && m.text.trim());
  const end = endOf(ends);
  if (!list.length || (end !== null && Date.now() > end)) return null;
  const endText = end !== null && show_end !== 'hide' ? t('promo.ends', { date: dayText(end, site?.locale) }) : '';
  const several = list.length > 1;
  return (
    <div
      role="region"
      aria-label={t('promo.label') || undefined}
      style={{ background: TONES[tone] ?? TONES.highlight, color: tone === 'dark' ? 'var(--uk-color-bg)' : 'var(--uk-color-on-accent)', fontSize: 'var(--uk-text-xs)', lineHeight: 1.35, ...sectionColours(colours, 'accent') }}
    >
      <div className="uk-container uk-container--wide">
        <ul style={{ display: 'flex', margin: 0, padding: 0, listStyle: 'none', overflowX: 'auto', scrollSnapType: 'x mandatory', scrollbarWidth: 'none' }}>
          {list.map((m, i) => (
            <li key={i} style={{ flex: several ? '1 0 max(300px, calc((900px - 100%) * 1000))' : '1 0 100%', maxWidth: '100%', minWidth: 0, scrollSnapAlign: 'start', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: 10, rowGap: 2, padding: '9px 12px', textAlign: 'center' }}>
              <span style={{ fontWeight: 500 }}>{m.text}</span>
              {i === 0 && endText ? <span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{endText}</span> : null}
              {m.label && m.href ? (
                <a href={m.href} style={{ color: 'inherit', fontWeight: 700, whiteSpace: 'nowrap', textDecoration: 'underline', textUnderlineOffset: 3 }}>{m.label}</a>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
