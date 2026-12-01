# Visit Levantia — v0.3

A static, bilingual-interface prototype. No database server or npm build needed. This is a development version, not a verified public archive.

## Preview and deploy
- Extract ZIP; run `python3 -m http.server 8000` in this directory and visit http://localhost:8000. Do not open index.html via file:// (JSON fetch requires HTTP).
- GitHub + Cloudflare Pages: upload the contents of this folder, framework preset None, no build command, output directory `/` (repository root). No domain/redirect changes have been made.
- Navigation uses hashes; election overlays and Governor/neighborhood pages can be linked directly.

## Edit the content
All JSON files are UTF-8 and must remain valid JSON. Use stable IDs. No public editing interface; edit files in GitHub then deploy.
- `calendar.json`: set `currentDay` to the confirmed absolute day. The header currently says date pending; ongoing service statistics use a clearly labelled preview day (8150). Formula assumes day 1 is first day of year 1, five months of 73 days. Verify the exact boundary convention before publication.
- `site.json`: set `logo`, `heroImage`, `mapImage`, `legacyUrl`, and images for the three cities. Use relative paths, e.g. `assets/logos/tourism.png`. Map currently supports image display, not interactive layers.
- `symbols.json`: four identity records; place original PNG/SVG files in assets/logos/ and set `logo` paths. No new emblems are invented. Original supplied logos are included.
- `governors.json`: one entry per person (id, name, portrait, bio). `mandates.json`: multiple terms per person (governorId, startDay, endDay, affiliation). Use null endDay for incumbent only; affiliation null when not applicable. Statistics are derived from dates, counting distinct dated legislatures that overlap the mandate. Durations use end minus start. Royal officeholders are currently included in the imported register; check classification and boundaries.
- `elections.json`: 99 legislature slots; each record holds number, day, endDay, results [{partyId,seats}], governmentSeats, notes. All diagrams require exactly 300 numeric seats; 151 is the majority threshold. The recorded 324-seat exception remains flagged; missing results stay missing. Dates for undated records must be supplied before tenure counts are complete. The coalition calculator was removed in v0.3.
- `parties.json`: central editable colours; preliminary colours are not official and need review. Party genealogy is the original uploaded graphic, not yet interactive.
- `history.json`: grouped original Italian chronology entries, including architectural records. Sorting/tagging by individual day and linking to people remain future migration work.
- `neighborhoods.json`: original Italian copy, grouped into cities and neighborhoods with nested landmark records. Set `image` paths. Draft dates and source contradictions have not been fact-checked; review before publication.
- `documents.json`: legal archive inventory, not full texts. Fill `path` with relative URLs to actual documents. Status and jurisdiction require verification before treating any document as current law.
- `organisations.json`, `sports.json`, `honours.json`, `symbols.json`, `referendums.json`: arrays rendered as directories. Each entry accepts id, name (or title), description, image (or logo). Some planned fields are not rendered yet.
- `governments.json`, `sport-events.json`: reserved datasets for future implementation.

## Source and scope
Initial data imported from supplied workbook, two DOCX files, party genealogy PNG and RAR filename inventory. This version preserves Italian source prose with an English/Italian language notice. It does not translate the source prose. The interface language toggle is functional but some labels and source metadata remain untranslated. Visual style, typography and illustrative hero art are provisional. No real screenshots or maps supplied; illustrative art is explicitly marked. No external live data or live Minecraft calendar integration.

## v0.2 changes
Visit Levantia branding and civic editorial palette; original federal and city logos are now included. History is nested by city and neighborhood, with search across titles and events. All prior data retained. Tourism logo and photographs remain placeholders. No public deployment performed.

## v0.3 changes
- City names and Explore links have separate spacing.
- Starred dates in the Governor worksheet are interpreted numerically; Gianni Eltoni and Adelmo Raffi retain their dates. The source-recorded duration is retained separately and used for the marked mandate when supplied.
- Legislature 27 spans 4500–4650 (150 days).
- Political party headers read their backgrounds from `parties.json` (six-digit HEX); text contrast is automatic. Edit `description` for each party. The original genealogy is a link at the end.
- `honours.json`: edit each description and the `recipients` array (strings or objects with a name). Four requested honour placeholders are included; Father of the State is the chosen placeholder name.
- `organisations.json`: three editable placeholder organisations. Add or remove records freely.
- Election overlays retain the list, search and scroll position when opened or closed from the electoral archive.
- Source files are formatted for human editing. No public deployment.
