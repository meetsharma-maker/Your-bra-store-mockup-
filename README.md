# Your Bra Store: AI Search & Filter mockup

A standalone demo of the AI Search & Filter app on a replica of the Your Bra Store theme. It's built for the client pitch, uses real product data, and has no links to the live store.

## How changes go live
1. Edit a file in `src/`, either on GitHub (pencil icon) or on your PC.
2. Commit / push to the `main` branch.
3. Vercel rebuilds automatically and the live link updates in about a minute.

## Where things are
| File | What it controls |
|---|---|
| `src/ui.js` | Pages and features: search pop-up, filters, search page, $20 OR LESS page, product page, cart drawer, badges |
| `src/app.css` | All app styling (filters, badges, product page, cart drawer, mobile) |
| `src/core.js` | Search logic: suggestions, popular searches, typo fixing, style numbers, collections |
| `src/data.js` | Product data (title, brand, type, colour, price, sizes, images) |
| `src/nr.js` | Products tagged NR (used for the Final sale badge) |
| `src/colmeta.js` | Collection titles and descriptions |
| `src/shell.html` | The store theme (header, footer, home page) |

## Build locally (optional)
```
node build.js
```
This writes `dist/index.html`, which you can open straight in a browser.
