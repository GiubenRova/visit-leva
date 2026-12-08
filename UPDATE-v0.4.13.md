# Visit Leva — v0.4.13

Identity-only update based on v0.4.12.1.

## Installation
- Replace `app.js` and `index.html`. If you have customised `index.html` (for example favicon or social image tags), merge those customisations into the updated file.
- Add `data/identity.json` inside your existing `data` folder. Do not replace the folder.
- Add `sitemap.xml` and `robots.txt` at the site root. If you already have these files, merge the new canonical domain and preserve any intentional crawl restrictions.
- Keep your existing `style.css`, all original JSON files and assets. The new identity configuration controls current branding independently of `site.json`; the existing site configuration still controls images, city settings and the legacy link.
- Optional: align the three old branding fields in your existing `site.json` manually (`name`: Visit Leva; `publisher`: Tourism Authority of Leva; `domain`: visit-leva.uk). Do not overwrite your existing image paths or city records. Current branding comes from `identity.json`, with matching built-in fallback values.

## Changes
Current website, institutional labels, homepage, About, footer and social metadata use Leva / Visit Leva. The About page lists the official terms in both languages: Levese / Levesi and Levesque / Levasco, Levasca, Levaschi, Levasche. The working name “Federal Republic of Leva” / “Repubblica Federale di Leva” is used for current institutional labels; the historical official names are preserved in the databases.

The sitemap lists only the root URL because the website uses client-side hash routes, which are not separate crawlable pages. Configure the new custom domain in Cloudflare separately. The package does not change DNS, redirects or deployed files. Existing image assets remain unaltered; if a custom wordmark includes the previous name, supply an updated logo when ready. The original federal republic logo retains its existing inscription.

No changes to parties, government records, monarchs, governors, legislation, historical translations, sports or club data. No style changes. The internal history-state key is retained for navigation compatibility.
