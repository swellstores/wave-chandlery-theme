import { useId } from 'react';
import { CartLink, Container, Icon, Image, Notice, safeUrl, sectionColours } from 'ui-kit';
import type { MenuData, MenuItem, SiteInfo, Translate } from 'ui-kit';

// The header for a large catalog: the logo, a wide search box, the account link and the cart on the first row, and the
// store's menu (Swell's menu editor, up to 3 levels) on the second. A top item with children opens a full-width panel:
// its own "Shop all" link, its children as columns (a child with children is a column heading over its links; children
// without any are one list together) and, when this section has one for that item, a promo tile. Panels are <details>
// sharing one name, so opening one closes the other, and they work without scripts. The menu row scrolls sideways when
// it is wider than the screen (phones), and a panel's columns wrap to fit. Under 900 px the search box gives way to its
// button, which opens the search page.
// #main-content, after the header and before a failed action's notice (the page's ?notice=), is where the platform's
// skip link goes. Unless the theme setting sticky_header is off, the header stays at the top of the window while the
// page scrolls: the stylesheet makes the section's own wrapper sticky (a sticky element sticks only within its parent, and the wrapper is exactly the header's height).
// The header then carries uk-header-sticky, which sets --uk-header-sticky (ui-kit.css) for anchors and other sticky pieces to clear.
// The home page's sections have no h1 of their own, so on home the store's name follows #main-content as a visually hidden h1.
// #main-content sticks with it, so it gets a scroll margin taller than any page: a jump to it (the skip link, back to
// top) scrolls to the very top and moves focus to the content start.
// With a mouse, a panel also opens while the pointer rests on its item (after a short pause, so sweeping across the row
// opens nothing) and stays open over the panel; a panel opened by a click stays until another opens. Browsers without
// ::details-content open panels by click only, as touch screens and keyboards do everywhere.
// A button of the merchant's ends the first row ("Get a demo"). Beside a cart it gives way under 901 px and ends the menu
// row instead. A site with nothing to sell (site.shop false) has no search box, cart or "Shop all" links; its button stays
// on phones, and a menu short enough (beside) comes up into the first row, where the search box was, from 901 or 1200 px wide.
export const styles = `
&:has(.ch-sticky) { position: sticky; top: 0; z-index: 50; }
&:has(.ch-sticky) [id="main-content"] { scroll-margin-top: 999999px; }
& .ch-top > summary { padding-bottom: 3px; margin-bottom: -3px; }
& .ch-top > summary svg { transition: transform .15s ease; }
& .ch-top[open] > summary svg { transform: rotate(180deg); }
@media (hover: hover) and (pointer: fine) {
  @supports selector(::details-content) {
    & .ch-top::details-content { transition: content-visibility 0s allow-discrete; }
    & .ch-top:hover::details-content { content-visibility: visible; transition-delay: .14s; }
    & .ch-nav:has(.ch-top:hover) .ch-top[open]:not(:hover)::details-content { content-visibility: hidden; }
    & .ch-top:hover > summary svg { transform: rotate(180deg); }
    & .ch-top > summary:hover .ch-top-text { color: var(--uk-color-accent-text, var(--uk-color-accent)) !important; }
  }
}
& .ch-beside { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; }
@media (max-width: 900px) {
  & .ch-beside { grid-template-columns: minmax(0, 1fr) auto; }
  & .ch-beside > nav { order: 1; grid-column: 1 / -1; margin-inline: calc(var(--uk-gutter) * -1); padding-inline: var(--uk-gutter); border-top: 1px solid var(--uk-color-line); }
}
@media (max-width: 1199px) {
  & .ch-beside-lg { grid-template-columns: minmax(0, 1fr) auto; }
  & .ch-beside-lg > nav { order: 1; grid-column: 1 / -1; margin-inline: calc(var(--uk-gutter) * -1); padding-inline: var(--uk-gutter); border-top: 1px solid var(--uk-color-line); }
}
@media (prefers-reduced-motion: reduce) {
  & .ch-top > summary svg { transition: none; }
}
`;

export const schema = {
  label: 'Header with category menu',
  fields: [
    { id: 'menu', type: 'menu', label: 'Menu', default: 'main_menu' },
    {
      id: 'promos', type: 'list', label: 'Promo tiles in menu panels', max: 8,
      item: [
        { id: 'item', type: 'text', label: 'Under the menu item named' },
        { id: 'image', type: 'image', label: 'Image' },
        { id: 'heading', type: 'text', label: 'Heading' },
        { id: 'text', type: 'text', label: 'Text' },
        { id: 'link_label', type: 'text', label: 'Link label' },
        { id: 'link_href', type: 'url', label: 'Link' },
      ],
      default: [],
    },
    { id: 'button_label', type: 'text', label: 'Button label' },
    { id: 'button_href', type: 'url', label: 'Button link' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Promo = { item?: string; image?: { url: string; alt?: string; focal?: { x: number; y: number } } | null; heading?: string; text?: string; link_label?: string; link_href?: string };
type Props = {
  t: Translate; site?: SiteInfo; menu?: MenuData | null; promos?: Promo[]; button_label?: string; button_href?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

const named = (i: MenuItem | null | undefined): i is MenuItem => !!i && typeof i.name === 'string' && i.name !== '';
const kids = (i: MenuItem) => (Array.isArray(i.items) ? i.items.filter(named) : []);
const key = (s: string | undefined) => (s ?? '').trim().toLowerCase();
const isShop = (url: string) => /^(\/[a-z]{2}(-[a-z]{2,4})?)?\/(products|categories)([/?#]|$)/i.test(url);

// A text's width in em, a little generously: a full-width character (CJK, an emoji) 1.25, a capital .72, any other .55.
const ems = (s: string) => [...s].reduce((w, c) => w + (/[\u1100-\u115f\u2e80-\uffe6\u{1f000}-\u{3fffd}]/u.test(c) ? 1.25 : /\p{Lu}/u.test(c) ? 0.72 : 0.55), 0);
const BUTTON_MAX = 260; // the button's widest: a longer label takes two lines

// A menu link (a heading or column without a URL is text), opening in a new tab when the merchant set it to.
function Link({ item, strong = false }: { item: MenuItem; strong?: boolean }) {
  const to = { href: safeUrl(item.url ?? undefined) };
  if (!to.href) return <span style={{ fontSize: 'var(--uk-text-sm)', fontWeight: strong ? 700 : 400, lineHeight: 1.35, color: strong ? 'var(--uk-color-heading)' : 'var(--uk-color-text-muted)' }}>{item.name}</span>;
  return (
    <a
      className="uk-nav-link" href={to.href} aria-current={item.current ? 'page' : undefined} target={item.target ?? undefined} rel={item.target ? 'noopener' : undefined}
      style={{ fontSize: 'var(--uk-text-sm)', fontWeight: strong ? 700 : 400, lineHeight: 1.35, color: strong ? 'var(--uk-color-heading)' : 'var(--uk-color-text-muted)', textDecoration: 'none' }}
    >
      {item.name}
    </a>
  );
}

// A top item's words, the same in its panel's summary, its link and a plain heading.
function TopText({ item, open = false }: { item: MenuItem; open?: boolean }) {
  return (
    <span className="ch-top-text" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, minHeight: 44, padding: '0 10px', whiteSpace: 'nowrap', fontSize: 'var(--uk-text-sm)', fontWeight: 600, color: item.active ? 'var(--uk-color-accent-text, var(--uk-color-accent))' : 'var(--uk-color-heading)' }}>
      {item.name}
      {open ? <Icon name="chevron" size={16} /> : null}
    </span>
  );
}

function Panel({ item, promo, shop, t }: { item: MenuItem; promo: Promo | null; shop: boolean; t: Translate }) {
  const children = kids(item);
  const leaves = children.filter((c) => !kids(c).length);
  const groups = children.filter((c) => kids(c).length);
  const tile = promo && (promo.heading || promo.image?.url) ? promo : null;
  const to = { all: safeUrl(item.url ?? undefined), tile: safeUrl(tile?.link_href) };
  // "Shop all Cable"; "Shop all" for an item whose name the words already say (Shop)
  const every = t('mega.shop_all', { name: '' }).trim();
  // without a shop, the item's own page under its own name, unless it's a shop page
  const all = !shop ? (to.all && !isShop(to.all) ? item.name : '') : !t('mega.shop_all') ? '' : ` ${every} `.toLowerCase().includes(` ${item.name.toLowerCase()} `) ? every : t('mega.shop_all', { name: item.name });
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: '100%', zIndex: 40, maxHeight: 'min(72vh, 640px)', overflowY: 'auto', background: 'var(--uk-color-surface)', borderTop: '1px solid var(--uk-color-line)', borderBottom: '2px solid var(--uk-color-line-strong)' }}>
      <Container>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--uk-space-6)', padding: 'var(--uk-space-5) 0 var(--uk-space-6)' }}>
          <div style={{ flex: '999 1 420px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 180px), 1fr))', alignContent: 'start', gap: '20px 32px' }}>
            {to.all && all ? (
              <p style={{ gridColumn: '1 / -1', margin: 0 }}>
                <a className="uk-link" href={to.all}>{all}</a>
              </p>
            ) : null}
            {leaves.length ? (
              <ul style={{ display: 'grid', gap: 8, margin: 0, padding: 0, listStyle: 'none', alignContent: 'start' }}>
                {leaves.map((c, i) => <li key={i}><Link item={c} strong /></li>)}
              </ul>
            ) : null}
            {groups.map((g, i) => (
              <div key={i} style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
                <Link item={g} strong />
                <ul style={{ display: 'grid', gap: 6, margin: 0, padding: 0, listStyle: 'none' }}>
                  {kids(g).map((c, j) => <li key={j}><Link item={c} /></li>)}
                </ul>
              </div>
            ))}
          </div>
          {tile ? (
            <div style={{ flex: '1 1 240px', maxWidth: 360, display: 'grid', alignContent: 'start', gap: 10 }}>
              {tile.image?.url ? (
                <div className="uk-media" style={{ aspectRatio: '4 / 3' }}>
                  <Image src={tile.image.url} focal={tile.image.focal} alt={tile.image.alt ?? ''} sizes="360px" />
                </div>
              ) : null}
              {tile.heading ? <p style={{ margin: 0, fontWeight: 700, fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-heading)' }}>{tile.heading}</p> : null}
              {tile.text ? <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{tile.text}</p> : null}
              {tile.link_label && to.tile ? <a className="uk-link" href={to.tile} style={{ justifySelf: 'start' }}>{tile.link_label}</a> : null}
            </div>
          ) : null}
        </div>
      </Container>
    </div>
  );
}

export default function MegaMenu({ t, site, menu, promos, button_label, button_href, ...colours }: Props) {
  const group = useId().replace(/[^\w-]/g, '');
  // the theme setting (on unless set to false; without theme settings in the site data, on)
  const sticky = site?.theme_settings?.sticky_header !== false;
  const name = site?.store.name ?? '';
  const logo = site?.brand.logo ?? null;
  const width = site?.brand.logo_width ?? null;
  // the site has nothing to sell yet: the account only where customers have something in it (Store access, plans) or are signed in
  const shop = site?.shop !== false;
  const account = site?.store.accounts !== 'disabled' && (shop || site?.plans === true || !!site?.store_access || site?.shopper?.signed_in === true);
  const label = typeof button_label === 'string' ? button_label.trim() : '';
  const action = { url: label ? safeUrl(button_href) : undefined };
  const items = menu && Array.isArray(menu.items) ? menu.items.filter(named) : [];
  const tiles = Array.isArray(promos) ? promos : [];
  const notice = site?.notice;
  const failed = !!t('errors.try_again') && (notice?.code === 'invalid' || notice?.code === 'unavailable');
  const searchLabel = t('search.search') || 'Search';
  // the store's CDN resizes: twice the shown width, for sharp screens; the upload's own size, when known, for its shape
  const mark = logo ? {
    src: logo.url.startsWith('https://cdn.swell.store/') && !logo.url.includes('?') ? `${logo.url}?width=${(width ?? 160) * 2}` : logo.url,
    w: logo.width && logo.height ? (width ?? Math.round((36 * logo.width) / logo.height)) : undefined,
    h: logo.width && logo.height ? (width ? Math.round((width * logo.height) / logo.width) : 36) : undefined,
  } : null;
  // what the first row holds without the search box and cart: the logo, the menu, the account link, the button and two gaps.
  // The gutters leave it 805 px of a 901 px window and 1104 px of a 1200 px one
  const room = { logo: logo ? Math.min(Math.max(mark?.w ?? width ?? 240, 96), 240) : Math.min(ems(name) * 22, 440), account: account ? 44 : 0, button: action.url ? Math.min(ems(label) * 14 + 40, BUTTON_MAX) + 8 : 0 };
  const links = items.reduce((w, i) => w + ems(i.name) * 14 + 32 + (kids(i).length ? 20 : 0), -32);
  const needs = room.logo + links + room.account + room.button + 64;
  const beside = shop || !items.length || !(logo || name) || needs > 1104 ? undefined : needs > 805 ? 'ch-beside ch-beside-lg' : 'ch-beside';
  const wraps = !shop && !logo; // the store's name as the logo, with no search box needing the room: on two lines before it is cut
  const button = action.url ? (
    <a
      href={action.url} className={`uk-button uk-button--primary${shop ? ' uk-hide-sm' : ''}`}
      // on a phone, what the logo (a name in its smaller type) and the account link leave it: a longer label takes two lines
      style={{ flex: 'none', width: 'max-content', maxWidth: `min(${BUTTON_MAX}px, max(114px, 100vw - ${Math.ceil((logo ? room.logo : ems(name) * 19) + room.account + 70)}px))`, minHeight: 44, marginInlineStart: 8, padding: '6px clamp(12px, 3.4vw, 20px)', borderRadius: 'var(--uk-radius-sm)', lineHeight: 1.2, textAlign: 'center', whiteSpace: 'normal' }}
    >
      <span style={{ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2, overflow: 'hidden', overflowWrap: 'anywhere', textWrap: 'balance' }}>{label}</span>
    </a>
  ) : null;
  const inMenu = !!button && shop;
  const list = (
    <ul className="ch-nav" style={{ display: 'flex', gap: 'clamp(4px, 1.5vw, 12px)', margin: '0 -10px', padding: '2px 0', listStyle: 'none', overflowX: 'auto', scrollbarWidth: 'thin' }}>
      {items.map((item, i) => {
        const promo = tiles.find((p) => p && key(p.item) && key(p.item) === key(item.name)) ?? null;
        const to = { href: safeUrl(item.url ?? undefined) };
        return (
          <li key={i} style={{ flex: 'none' }}>
            {kids(item).length ? (
              <details className="uk-nav-dropdown ch-top" name={group} style={{ position: 'static' }}>
                <summary style={{ display: 'block' }}><TopText item={item} open /></summary>
                <Panel item={item} promo={promo} shop={shop} t={t} />
              </details>
            ) : to.href ? (
              <a href={to.href} aria-current={item.current ? 'page' : undefined} target={item.target ?? undefined} rel={item.target ? 'noopener' : undefined} style={{ display: 'block', textDecoration: 'none' }}><TopText item={item} /></a>
            ) : <TopText item={item} />}
          </li>
        );
      })}
      {inMenu ? (
        <li className="uk-only-sm" style={{ flex: 'none', display: 'flex', alignItems: 'center', minHeight: 44, marginInlineStart: 'auto', paddingInline: 10 }}>
          <a href={action.url} className="uk-button uk-button--primary" style={{ minHeight: 36, padding: '0 14px', borderRadius: 'var(--uk-radius-sm)', whiteSpace: 'nowrap' }}>{label}</a>
        </li>
      ) : null}
    </ul>
  );
  const navLabel = t('navigation.menu') || menu?.name || 'Menu';
  return (
    <>
      <header className={sticky ? 'ch-sticky uk-header-sticky' : undefined} style={{ position: sticky ? 'sticky' : undefined, top: sticky ? 0 : undefined, zIndex: sticky ? 50 : undefined, background: 'var(--uk-color-bg)', borderBottom: '1px solid var(--uk-color-line)', ...sectionColours(colours) }}>
        <Container>
          <div className={beside} style={{ display: beside ? undefined : 'flex', alignItems: 'center', gap: beside ? '0 clamp(10px, 2.5vw, 32px)' : 'clamp(10px, 2.5vw, 32px)', minHeight: 68 }}>
            {logo || name ? (
              <a href="/" style={{ flex: '0 1 auto', justifySelf: beside ? 'start' : undefined, minWidth: wraps ? 0 : 'min(96px, 30vw)', maxWidth: wraps ? 440 : 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: wraps ? 'normal' : 'nowrap', display: wraps ? '-webkit-box' : undefined, WebkitBoxOrient: wraps ? 'vertical' : undefined, WebkitLineClamp: wraps ? 2 : undefined, lineHeight: wraps ? 1.2 : undefined, textWrap: wraps ? 'balance' : undefined, overflowWrap: wraps ? 'anywhere' : undefined, fontFamily: 'var(--uk-font-heading)', fontSize: 'clamp(19px, 4.6vw, 22px)', fontWeight: 800, letterSpacing: '-.01em', color: 'var(--uk-color-heading)', textDecoration: 'none' }}>
                {logo && mark ? (
                  <img
                    src={mark.src}
                    alt={logo.alt || name || t('navigation.home') || 'Home'}
                    width={mark.w}
                    height={mark.h}
                    style={{ display: 'block', width: width ? `min(${width}px, 100%)` : 'auto', height: 'auto', maxHeight: 'min(48px, 11vw)', objectFit: 'contain', objectPosition: 'calc(50% - 50% * var(--uk-dir, 1)) center' }}
                  />
                ) : name}
              </a>
            ) : null}
            {beside ? <nav aria-label={navLabel} style={{ minWidth: 0 }}>{list}</nav> : null}
            {shop ? (
              <form action="/search" role="search" aria-label={searchLabel} style={{ flex: '1 1 auto', display: 'flex', justifyContent: 'flex-end', maxWidth: 760, marginInlineStart: 'auto' }}>
                <span className="uk-hide-sm" style={{ flex: 1, display: 'flex' }}>
                  <input
                    className="uk-input" type="search" name="q" aria-label={t('search.field') || searchLabel} placeholder={t('search.field') || undefined} data-site-suggest=""
                    style={{ minHeight: 44, padding: '0 14px', borderInlineEnd: 0, borderRadius: 0, borderStartStartRadius: 'var(--uk-radius-sm)', borderEndStartRadius: 'var(--uk-radius-sm)' }}
                  />
                </span>
                <button type="submit" aria-label={searchLabel} className="uk-button uk-button--primary" style={{ flex: 'none', minHeight: 44, width: 48, padding: 0, borderRadius: 'var(--uk-radius-sm)' }}>
                  <Icon name="search" size={20} />
                </button>
              </form>
            ) : null}
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, flex: 'none', minHeight: beside ? 68 : undefined, marginInlineStart: shop ? undefined : 'auto' }}>
              {account ? (
                <a href="/account" aria-label={t('account.title') || 'Account'} style={{ display: 'inline-grid', placeItems: 'center', width: 40, height: 40, borderRadius: 'var(--uk-radius-sm)', color: 'var(--uk-color-ink)' }}>
                  <Icon name="user" size={22} />
                </a>
              ) : null}
              {shop ? <CartLink label={t('cart.title')} /> : null}
              {button}
            </div>
          </div>
        </Container>
        {!beside && (items.length || inMenu) ? (
          <nav className={items.length ? undefined : 'uk-only-sm'} aria-label={navLabel} style={{ borderTop: '1px solid var(--uk-color-line)' }}>
            <Container>
              {list}
            </Container>
          </nav>
        ) : null}
      </header>
      <span id="main-content" tabIndex={-1} />
      {site?.page.kind === 'home' && name ? <h1 className="uk-visually-hidden">{name}</h1> : null}
      {failed ? (
        <Container>
          <div style={{ paddingTop: 'var(--uk-space-4)' }}>
            <Notice notice={notice} messages={{ invalid: t('errors.try_again'), unavailable: t('errors.try_again') }} />
          </div>
        </Container>
      ) : null}
    </>
  );
}
