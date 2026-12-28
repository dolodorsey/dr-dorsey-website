# Tap cards v9 (2026-12-27)

Pages: /tap/{dorsey,kollective,sos,atf,good-times,sole-exchange}.html plus /tap/rsvp.html and /tap/portfolio.html.

- `card.css` holds the shared structure. Each brand's colors, corner radius and headline font sit in its `html[data-card]` block. `portfolio.css` covers only the RSVP and Explore pages.
- Company colors and button colors are set once, under `[data-company]` in `card.css`, and are used by the logo wall, the RSVP tickets and the Explore cards.
- One signature per brand: brushed metal contact card (Dr. Dorsey), logo wall (Kollective), service row (S.O.S.), six staggered lanes and 20 team logos (American Track & Field), live Atlanta clock (Good Times), box label (Sole Exchange).
- Every earlier link, tracking tag, video and form field is unchanged.
- If the donation form cannot save, it keeps what was typed and offers the same message as an email.
- Company contact files now carry the logo. The S.O.S. contact uses superherosonstandby@gmail.com, because help@ was retired on 2026-11-30.
- Bump the `?v=` number in the page heads when the CSS or JS changes.

Checks: `node scripts/test-nfc-playback.cjs`.
Fonts in `public/tap/fonts` are SIL Open Font License. Icons are Lucide (ISC).

## Compact pass (2026-12-27, evening)
- Phone cards are about half their earlier height. All phone sizing is in the "Phones: compact cards" block at the end of `card.css`.
- Explore shows two companies across on a phone and four on a wide screen.
- The American Track & Field logo is cut from the official crest (`assets/atf-brand.webp`), gold on oxblood.

## Clothing cards: STUSH, MAGA, FĚNYX

`stush.html`, `maga.html` and `fenyx.html` use the same `card.css` and `card.js`, plus `wear.css` for the three brand looks and the clothes tiles.

- They are also served at stushusa.com/tap, thaoldatlanta.com/tap and bodegabodegabodega.com/tap/fenyx. `/tap/*` files do not exist on those domains, so every stylesheet, script, image and video address in these pages must be a full `https://doctordorsey.com/tap/...` address.
- Header films (`motion/stush|maga|fenyx.mp4`) are Dr. Dorsey's own animations: the STUSH storefront film, "MAGA ANII" and "FENIX ANI".
- `wear/` holds product photos from each brand's own store. MAGA and FĚNYX products are cut out so each sits on its own color.
- When `card.css`, `card.js` or `wear.css` changes, raise the `?v=` number in these pages too.
