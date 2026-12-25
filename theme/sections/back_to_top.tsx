import { Container, Icon, sectionColours } from 'ui-kit';
import type { Translate } from 'ui-kit';

// A full-width "Back to top" band at the foot of every page (the footer group's first section), for long catalog
// pages. It links to #main-content, the start of the page's content that the header places (and the platform's skip
// link uses), so a keyboard user's focus moves there too and the next Tab is the page's first link. The header keeps
// that target in view, so its stylesheet gives the target a scroll margin as tall as any page: the jump always goes to
// the very top. A plain jump: the browser's own scroll, with no motion to turn off.
export const schema = {
  label: 'Back to top',
  fields: [
    { id: 'tone', type: 'select', label: 'Color', options: ['plain', 'dark'], default: 'plain' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
  ],
} as const;

type Props = { t: Translate; tone?: string; background_colour?: string; text_colour?: string };

export default function BackToTop({ t, tone, ...colours }: Props) {
  if (!t('back_to_top.label')) return null;
  const dark = tone === 'dark';
  return (
    <div style={{ background: dark ? 'var(--uk-color-heading)' : 'var(--uk-color-surface)', color: dark ? 'var(--uk-color-bg)' : 'var(--uk-color-accent-text, var(--uk-color-accent))', borderTop: dark ? undefined : '1px solid var(--uk-color-line)', ...sectionColours(colours, 'accent') }}>
      <Container>
        <a href="#main-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 48, color: 'inherit', fontSize: 'var(--uk-text-sm)', fontWeight: 600, textDecoration: 'none' }}>
          <span aria-hidden="true" style={{ display: 'inline-flex', transform: 'rotate(calc(-90deg * var(--uk-dir, 1)))' }}><Icon name="arrow" size={16} /></span>
          {t('back_to_top.label')}
        </a>
      </Container>
    </div>
  );
}
