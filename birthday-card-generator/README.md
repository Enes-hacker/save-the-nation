# Birthday Card Generator

A dark, neon birthday card maker with five environments. It's static HTML, CSS and JS with no build step.

| Page | File | What it does |
|---|---|---|
| **Create Card** | `index.html` | Enter a name, pick an environment and design, then generate the card. The preview updates as you type. |
| **View Shared Card** | `card.html` | Opens a card from its share URL with an intro sequence for each theme, confetti and music, plus share and download buttons. |

The card always reads **"Happy Birthday, {name}!"** over the chosen photo.

## Environments
- **GTA VI**: synthwave sun, perspective grid, swaying palms; Anton chrome-gradient type; the intro is a "phone text".
- **Matrix**: digital rain on the page *and* inside the card; the name decodes letter by letter; the intro is a terminal.
- **1950s Panavision**: 2.39:1 letterbox, a Technicolor-style grade, film grain and gate weave, a "Filmed in Super Panavision 70" credit; the intro is a film-leader countdown.
- **Neon Party**: neon bokeh, a Monoton and Tilt Neon sign look; the intro is a gift to unwrap.
- **Cyber 2099**: rain over a megacity, chromatic-aberration glitch type; the intro is a decrypt bar.

There are 30 designs, all free photos from the Unsplash CDN.

## Share URLs
`card.html?t=<theme>&d=<design>&n=<name>[&f=<from>&a=<age>&m=<message>]`

All the card data is stored in the URL, so there is no backend. All input is sanitized and length-limited, and it's rendered with `textContent` only.

## Run locally
```powershell
cd birthday-card-generator
python -m http.server 5178
```
Then open http://127.0.0.1:5178/ (ES modules don't load from `file://`).

## Deploy
Upload the folder to any static host, such as Netlify Drop, GitHub Pages, Cloudflare Pages or itch.io (as HTML). Share links work as soon as the folder is online.
