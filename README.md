# Chandlery

Chandlery is a free storefront theme for **Wave**, the Swell storefront app with a visual editor and an AI agent. It is built for big catalogs where shoppers search, filter and compare specs more than they browse: electronics, parts, hardware and home goods. It is dense but not cramped, with prices, stock and specifications shown plainly.

![Chandlery on a desktop screen](assets/preview.png)

- Listing copy (the Swell Theme Store page): [`DESCRIPTION.md`](DESCRIPTION.md)
- The installable theme app: [`app/`](app)

## Using it

1. Install Chandlery from the Swell Theme Store. It is free.
2. Customize it in the Wave editor: click any section or line of text to change it, set fonts, colors, spacing and Chandlery's own settings in the Theme tab, or ask the AI agent for a change in plain words.
3. Publish when it's ready. Until then every change stays a draft.

Chandlery reads the store's own Swell data (products and their attributes, stock, quantity prices, up-sells and cross-sells, categories, menus and store details), so set those up in the Swell dashboard first. Shoppers check out on Swell's hosted checkout.

## What's inside

Chandlery changes the store's look and puts search, filters and specifications first. Its own sections:

- `promo_bar`: a thin bar above the header: the store-wide announcement, then up to four short messages with links, and an optional last day after which the bar hides
- `mega_menu`: the header: logo, a wide search box, account and cart, with the menu on a second row; a menu item with children opens a full-width panel of up to three levels with an optional promo tile
- `promo_banners`: up to three banners for deals and departments, the first large; a drawn icon in the store's colors stands in for a missing image
- `category_tiles`: categories (the store's, or a category's subcategories) as small or medium tiles with their image, name and product count; also the categories page
- `category_heading`: a compact category heading, so products start high on the page: the trail, the name, the first paragraph of its description and a small image
- `dense_grid`: products as small cards or list rows: a line from an attribute such as Brand, the price, the lowest quantity price, a stock line, a sale badge, a reviews app's rating and quick add; on category and search pages, the count, sort and pages, a grid or list switch, and the category's filters beside the products (behind a Filter button on phones); an optional promo tile; on the search page, the search box
- `volume_prices`: the product's quantity prices as a table, with the saving at each step
- `spec_table`: the product's attributes as a specifications table, in one or two columns
- `compare_table`: up to four chosen products side by side: photo, name, price, stock and an Add button, then a row per attribute, with rows that differ marked
- `service_strip`: a strip above the footer: secure checkout, the refund policy, the store's phone or email and where it ships, each only when Swell holds it, then the merchant's own items
- `back_to_top`: a "Back to top" band at the foot of every page

Its own templates are home, product, collection, categories, search, cart and password, plus a Compare page layout; its own Header group holds the promotion bar and the header, and its own Footer group puts Back to top and the service strip above the footer. Its theme settings (`theme/config/settings_content.json`) cover: the product cards' line above the name (an attribute such as Brand), second photo on hover, quick add, stock line, sale badge and star rating; whether category and search pages open as a grid or a list, and compare ticks; a sticky header; what happens after adding to the cart; Powered by Swell. Its colors, fonts and style choices are in `theme/config/settings.json`.

## How it's built

Chandlery is built on Swell's shared theme core, like every Wave theme. The core provides the sections every theme has (header, footer, cart, account, search, blog, policies and the rest) and Store text, and every theme must show a Header and a Footer group on every page; Chandlery adds its own sections, templates, settings and design over it. `app/` is the assembled theme, built from the core and the files here; change Chandlery's own files and rebuild it, never edit `app/` by hand.

How a section is written, the repository layout and how a theme is assembled are the same for every theme on the core: see the README of [Tide](https://github.com/swellstores/wave-tide-theme), Swell's first free theme.

## License

Chandlery is open source under the MIT license (`LICENSE`).
