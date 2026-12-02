const names = ['site', 'calendar', 'eras', 'governors', 'mandates', 'elections', 'parties', 'history', 'neighborhoods', 'documents', 'culture', 'organisations', 'sports', 'sport-events', 'honours', 'symbols', 'referendums', 'governments', 'party-relationships', 'championships'];
const D = Object.fromEntries(await Promise.all(names.map(async (n) => [n, await (await fetch(`data/${n}.json`)).json()])));
// The royal archive is optional on older deployments.
D.monarchs = await fetch('data/monarchs.json').then(response => response.ok ? response.json() : []).catch(() => []);
if (!Array.isArray(D.monarchs)) D.monarchs = [];
// English translations are an optional sidecar. Original JSON values remain the source of truth.
const translationData = await fetch('data/translations-en.json')
    .then(response => response.ok ? response.json() : {})
    .catch(() => ({}));
const english = translationData && typeof translationData === 'object' && !Array.isArray(translationData) ? translationData : {};
function translated(value) {
    if (it || typeof value !== 'string') return value;
    return Object.prototype.hasOwnProperty.call(english, value) ? english[value] : value;
}
function hasTranslation(value) {
    return Object.prototype.hasOwnProperty.call(english, value);
}
function sourceParagraphs(values) {
    const paragraphs = (values || []).filter(value => typeof value === 'string' && value.trim());
    let previousUntranslated = false;
    return paragraphs.map(value => {
        const untranslated = !it && !hasTranslation(value);
        const needsNotice = untranslated && !previousUntranslated;
        previousUntranslated = untranslated;
        return (needsNotice ? '<p class="note">The following text is in Italian (English translation pending).</p>' : '')
            + `<p${untranslated ? ' lang="it"' : ''}>${esc(translated(value))}</p>`;
    }).join('');
}
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let it = localStorage.getItem('lang') === 'it';
const t = (a, b) => it ? b : a, note = () => it ? '' : `<p class="note">The following text is in Italian.</p>`, para = a => (a || []).map(x => `<p>${esc(translated(x))}</p>`).join(''), empty = () => `<p class="note">${t('Content awaiting documentation.', 'Contenuti in attesa di documentazione.')}</p>`, day = D.calendar.currentDay, effective = day ?? D.calendar.previewDay;
const routes = [['home', 'Home', 'Home'], ['discover', 'Discover', 'Esplora'], ['atlas', 'Atlas', 'Atlante'], ['history', 'History', 'Storia'], ['republic', 'The Republic', 'La Repubblica'], ['culture', 'Life & Culture', 'Vita e cultura'], ['about', 'About', 'Informazioni']];
const link = (r, a, b) => `<a class="tile" href="#${r}">
    <h3>${t(a, b)} ↗</h3>
    </a>`, head = (a, b, sub = '') => `<div class="page-head">
    <div class="eyebrow">VISIT LEVANTIA / ${t('Explore the Republic', 'Esplora la Repubblica')}</div>
    <h1>${t(a, b)}</h1>
    <p>${sub}</p>
    </div>`, section = h => `<section class="section">${h}</section>`, photo = (src, label) => `<div class="photo">${src ? `<img src="${esc(src)}" alt="${esc(label)}">` : esc(label) + ' · ' + t('IMAGE PENDING', 'IMMAGINE DA INSERIRE')}</div>`, card = (title, body, img = '', href = '') => `<article class="card">${photo(img, title)}<div class="pad">
    <h3>${esc(title)}</h3>${body}${href ? `<a class="explore-link" href="#${href}">${t('Explore', 'Esplora')} →</a>` : ''}</div>
    </article>`;
const cityName = name => D.site.cities.find(c => c.name === name)?.officialName || name;
const P = Object.fromEntries(D.parties.map(p => [p.id, p])), party = id => P[id] || { name: id, color: '#9b9b9b' }, stat = (v, l) => `<div class="stat"><strong>${esc(v)}</strong>${esc(l)}</div>`;
// Keep Back navigation inside the website, with parent routes for direct visits.
let navigationDepth = window.history.state?.levantiaDepth ?? 0;
window.history.replaceState({ ...window.history.state, levantiaDepth: navigationDepth }, '');

function parentRoute() {
    const [route, id] = decodeURIComponent(location.hash.slice(1)).split('/');
    if (route === 'neighborhood') {
        const neighborhood = D.neighborhoods.find(n => n.id === id);
        return neighborhood ? 'city/' + neighborhood.city : 'discover';
    }
    const parents = {
        city: 'discover', governor: 'governors', election: 'elections',
        elections: 'republic', governors: 'republic', parties: 'elections',
        monarchs: 'republic', monarch: 'monarchs',
        legal: 'republic', eras: 'republic', symbols: 'republic',
        referendums: 'elections', organisations: 'republic',
        sports: 'culture', honours: 'culture', calendar: 'culture'
    };
    return parents[route] || 'home';
}

function goBack() {
    if (navigationDepth > 0) {
        window.history.back();
    } else {
        location.replace('#' + parentRoute());
    }
}

function backButton() {
    return `<button type="button" class="page-back" data-back>← ${t('Back', 'Indietro')}</button>`;
}

document.addEventListener('click', event => {
    if (event.target.closest('[data-back]')) goBack();
});

// Include the election date so repeated party appearances can be distinguished.
function partyLink(id, electionDay) {
    const name = esc(party(id).name);
    if (!P[id] || id.startsWith('stato-ricalcolato')) return name;
    const route = `parties/${encodeURIComponent(id)}/${electionDay ?? ''}`;
    return `<a class="government-party-link" href="#${esc(route)}">${name}</a>`;
}

function openDetail(html) {
    $('#detail').innerHTML = `<div class="detail-toolbar">${backButton()}<button type="button" class="page-back" data-toggle-language lang="${it ? 'en' : 'it'}">${it ? 'English' : 'Italiano'}</button></div>` + html;
    if (!$('#dialog').open)
        $('#dialog').showModal();
}
;
$('.close').onclick = () => $('#dialog').close();
$('#dialog').addEventListener('close', () => {
    if (location.hash.startsWith('#election/'))
        location.replace('#elections');
});
$('#dialog').addEventListener('click', e => {
    if (e.target === $('#dialog'))
        $('#dialog').close();
});
function heroArt() {
    return D.site.heroImage ? `<img src="${esc(D.site.heroImage)}" alt="The Federal Republic">` : `<div class="hero-placeholder">
    <span>01 / 03</span>
    <svg viewBox="0 0 600 500" aria-hidden="true"><g fill="none" stroke="#ffffff" stroke-opacity=".27" stroke-width="1.5"><path d="M40 410H560 M75 410V240H525V410 M55 240L300 95 545 240Z M100 255H500 M100 380H500 M125 255V380 M195 255V380 M265 255V380 M335 255V380 M405 255V380 M475 255V380 M60 430H540 M40 450H560"/><path d="M300 65V470 M20 240H580" stroke-dasharray="5 8"/></g>
    </svg>
    <span class="tag">ARCHITECTURAL IMAGE / PLACEHOLDER</span>
    </div>`;
}
function home() {
    return `<div class="hero">
    <div class="hero-copy">
    <div class="eyebrow">${t('The Federal Republic · The Sister Cities', 'La Repubblica Federale · Le Città Sorelle')}</div>
    <h1>${t('Three cities. One Republic.', 'Tre città. Una Repubblica.')}</h1>
    <p>${t('Discover the places, stories and heritage of Cismarina, Grontolom and Vestia.', 'Scopri i luoghi, la storia e il patrimonio di Cismarina, Grontolom e Vestia.')}</p>
    <a class="pill" href="#discover">${t('Explore the Republic', 'Esplora la Repubblica')} →</a>
    </div>
    <div class="hero-art">${heroArt()}</div>
    </div>${section(`<div class="eyebrow">01 / ${t('Destinations', 'Destinazioni')}</div>
    <h2>${t('Meet the sister cities', 'Le città sorelle')}</h2>
    <div class="grid">${D.site.cities.map(c => card(cityName(c.name), `<p>${D.neighborhoods.filter(n => n.city === c.name).length} ${t('documented neighborhoods', 'quartieri documentati')}</p>`, c.image, 'city/' + c.name)).join('')}</div>`)}<section class="section alt">
    <div class="eyebrow">02 / ${t('A living archive', 'Un archivio vivo')}</div>
    <h2>${t('Understand the Republic', 'Conosci la Repubblica')}</h2>
    <div class="tiles">${link('history', 'History', 'Storia')}${link('governors', 'Governors', 'Governatori')}${link('monarchs', 'Monarchs', 'Sovrani')}${link('elections', 'Parliamentary archive', 'Archivio parlamentare')}${link('legal', 'Legal archive', 'Archivio legislativo')}${link('culture', 'Life & Culture', 'Vita e cultura')}</div>
    </section>`;
}
function discover(city) {
    return head(city ? cityName(city) : 'Discover the Republic', city ? cityName(city) : 'Esplora la Repubblica') + section(`<div class="tiles">${D.site.cities.map(c => link('city/' + c.name, cityName(c.name), cityName(c.name))).join('')}</div>
    <h2>${t('Neighborhoods', 'Quartieri')}</h2>
    <div class="grid">${D.neighborhoods.filter(n => !city || n.city === city).map(n => card(translated(n.name), `<small>${esc(cityName(n.city))}</small>`, n.image, 'neighborhood/' + n.id)).join('')}</div>`);
}
function neighborhood(id) {
    let n = D.neighborhoods.find(n => n.id === id);
    if (!n)
        return empty();
    return head(esc(translated(n.name)), esc(n.name), esc(cityName(n.city))) + section(`<div class="detailtext">${photo(n.image, n.name)}${sourceParagraphs(n.paragraphs)}<h2>${t('Landmarks', 'Monumenti')}</h2>${(n.landmarks || []).map(l => `<article>
    <h3>${esc(l.name || l.title)}</h3>${(l.image ? photo(l.image, l.name) : '') + sourceParagraphs(l.paragraphs || l.text && [l.text])}</article>`).join('')}</div>`);
}
const span = (m) => m.sourceDurationDays ?? Math.max(0, (m.endDay ?? effective) - m.startDay), overlaps = (a, b, c, d) => a < d && c < b;
function governorStats(g) {
    let ms = D.mandates.filter(m => m.governorId === g.id && Number.isFinite(m.startDay));
    let ls = D.elections.filter(e => legislatureOfficeholders(e).some(entry => entry.mandate.governorId === g.id));
    let eras = D.eras.filter(e => ms.some(m => overlaps(m.startDay, (m.endDay ?? effective) + 1, e.startDay, e.endDay ?? Infinity)));
    return { g, ms, ls, eras, total: ms.reduce((s, m) => s + span(m), 0), longest: Math.max(0, ...ms.map(span)) };
}
function governors() {
    let gs = D.governors.filter(g => !D.monarchs.some(k => k.governorId === g.id)).map(governorStats), sorted = [...gs].sort((a, b) => b.total - a.total), top = sorted[0];
    return head('Governors', 'Governatori') + section(`<div class="tiles">${link('monarchs', 'Monarchs', 'Sovrani')}</div><p class="note">${day == null ? t('Ongoing statistics use an unconfirmed preview date. Legislature counts cover dated records only.', 'Le statistiche in corso usano una data provvisoria.') : ''}</p>
    <div class="stats">${stat(gs.length, t('Registered officeholders', 'Titolari registrati'))}${stat(top?.g.name, t('Longest cumulative service', 'Servizio cumulativo più lungo'))}${stat(top?.total, t('Days in office', 'Giorni in carica'))}${stat(Math.max(...gs.map(g => g.ls.length)), t('Most legislatures (dated records)', 'Maggior numero di legislature'))}</div>
    <input id="search" placeholder="Search / Cerca">
    <div class="grid searchable">${gs.map(s => `<article class="card filter" data-search="${esc(s.g.name.toLowerCase())}">
    <div class="portrait">${s.g.portrait ? `<img src="${esc(s.g.portrait)}" alt="">` : '♙'}</div>
    <div class="pad">
    <h3>
    <a href="#governor/${s.g.id}">${esc(s.g.name)}</a>
    </h3>
    <small>${s.eras.map(e => esc(it ? e.nameIt || e.name : e.name)).join(' · ')}</small>
    <p>${s.total} ${t('days', 'giorni')} · ${s.ls.length} ${t('legislatures', 'legislature')}</p>${s.ms.map(m => mandateEnding(m)).filter(Boolean).map(label => `<p class="mandate-ending">${esc(label)}</p>`).join('')}${s.ms.some(m => m.endDay === null) ? `<span class="badge">${t('In office', 'In carica')}</span>` : ''}</div>
    </article>`).join('')}</div>`);
}
function governor(id) {
    let g = D.governors.find(g => g.id === id);
    if (!g)
        return empty();
    let s = governorStats(g);
    return head(g.name, g.name, s.eras.map(e => esc(it ? e.nameIt || e.name : e.name)).join(' · ')) + section(`<div class="stats">${stat(s.total, t('Days in office', 'Giorni in carica'))}${stat(s.ms.length, t('Mandates', 'Mandati'))}${stat(s.longest, t('Longest recorded mandate', 'Mandato più lungo'))}${stat(s.ls.length, t('Legislatures with dated records', 'Legislature con date'))}</div>${g.bio ? sourceParagraphs([g.bio]) : ''}${D.monarchs.some(k => k.governorId === g.id) ? `<p><a href="#monarch/${D.monarchs.find(k => k.governorId === g.id).id}">${t('Royal archive record', 'Scheda nell’archivio dei sovrani')} →</a></p>` : ''}${s.ms.map(m => `<div class="listrow"><strong>${m.startDay} – ${m.endDay ?? t('Present', 'Presente')}</strong>
    <span>${m.affiliation && m.affiliation !== '-' ? esc(m.affiliation) : ''}${mandateEnding(m) ? `<small class="mandate-ending">${t('End of mandate', 'Fine del mandato')}: ${esc(mandateEnding(m))}</small>` : ''}</span>
    </div>`).join('')}<h2>${t('Legislatures', 'Legislature')}</h2>
    <div class="tiles">${s.ls.map(e => link('election/' + e.number, String(e.number), String(e.number))).join('')}</div>`);
}
// Optional historical reasons: only show a label when a source-backed value is supplied.
function mandateEnding(m) {
    if (m.endDay == null || !m.endReason) return '';
    const labels = {
        death: ['Died in office', 'Deceduto in carica'],
        succession: ['Political succession', 'Successione politica'],
        resignation: ['Resigned', 'Dimissioni'],
        removal: ['Removed from office', 'Destituito'],
        abdication: ['Abdicated', 'Abdicazione']
    };
    return labels[m.endReason] ? t(...labels[m.endReason]) : '';
}

// Preserve approximate and unknown dates rather than deriving them from adjacent reigns.
function royalDate(value, approximate) {
    if (value == null) return t('Unknown', 'Non noto');
    return `${approximate ? 'c. ' : ''}${new Intl.NumberFormat(it ? 'it-IT' : 'en-GB', { useGrouping: false }).format(value)}`;
}

function royalKingdom(k) {
    return k.kingdom === 'grontolom' ? t('Kingdom of Grontolom', 'Regno di Grontolom') : t('Kingdom of Grontolom and Cismarina', 'Regno di Grontolom e Cismarina');
}

function royalDates(k) {
    return `${royalDate(k.startDay, k.startApproximate)} – ${royalDate(k.endDay, k.endApproximate)}`;
}

function royalDuration(k) {
    return k.durationDays == null ? t('Unknown', 'Non nota') : `${royalDate(k.durationDays, k.durationApproximate)} ${t('days', 'giorni')}`;
}

function monarchs() {
    const records = [...D.monarchs].sort((a, b) => a.number - b.number);
    const exact = records.filter(k => k.startDay != null && k.endDay != null && !k.startApproximate && !k.endApproximate);
    return head('Monarchs', 'Sovrani') + section(`
        <div class="tiles">${link('governors', 'Governors', 'Governatori')}</div>
        <div class="stats">${stat(records.length, t('Recorded monarchs', 'Sovrani registrati'))}${stat(exact.length, t('Precisely dated reigns', 'Regni con date certe'))}</div>
        <p class="note">${t('The succession follows the surviving historical records. Approximate and unknown dates are retained; numbers do not imply a known reign length.', 'La successione segue le fonti storiche conservate. Le date approssimative o ignote sono mantenute; i numeri non implicano una durata nota del regno.')}</p>
        <input id="search" placeholder="Search / Cerca">
        ${['grontolom', 'joint'].map(kingdom => {
            const group = records.filter(k => k.kingdom === kingdom);
            if (!group.length) return '';
            return `<h2>${royalKingdom(group[0])}</h2><div class="royal-list searchable">${group.map(k => `<article class="royal-row filter" data-search="${esc((k.name + ' ' + k.bio + ' ' + translated(k.bio)).toLowerCase())}">
                <span class="royal-number">${k.number}</span>
                <div class="royal-person"><h3><a href="#monarch/${encodeURIComponent(k.id)}">${esc(k.name)}</a></h3><small>${esc(royalDates(k))}</small></div>
                <span class="royal-duration">${esc(royalDuration(k))}</span>
            </article>`).join('')}</div>`;
        }).join('')}${records.length ? '' : empty()}`);
}

function monarch(id) {
    const k = D.monarchs.find(record => record.id === id);
    if (!k) return empty();
    const before = D.monarchs.find(record => record.number === k.number - 1);
    const after = D.monarchs.find(record => record.number === k.number + 1);
    return head(esc(k.name), esc(k.name), royalKingdom(k)) + section(`
        <div class="royal-profile-layout">
        <div class="royal-profile-copy">
        <div class="stats">${stat(k.number, t('Succession number', 'Numero nella successione'))}${stat(royalDate(k.startDay, k.startApproximate), t('Beginning of reign', 'Inizio del regno'))}${stat(royalDate(k.endDay, k.endApproximate), t('End of reign', 'Fine del regno'))}${stat(royalDuration(k), t('Recorded duration', 'Durata registrata'))}</div>
        ${k.bio ? sourceParagraphs([k.bio]) : empty()}
        </div>
        <figure class="royal-portrait">
            ${k.portrait ? `<img src="${esc(k.portrait)}" alt="${esc(t('Portrait of', 'Ritratto di') + ' ' + k.name)}">` : `<div class="royal-portrait-placeholder"><span aria-hidden="true">♔</span><small>${t('Portrait pending', 'Ritratto da inserire')}</small></div>`}
            <figcaption>${t('Portrait', 'Ritratto')} · ${esc(k.name)}</figcaption>
        </figure>
        </div>
        <h2>${t('Royal succession', 'Successione reale')}</h2>
        <div class="tiles">${before ? link('monarch/' + before.id, esc(before.name), esc(before.name)) : ''}${after ? link('monarch/' + after.id, esc(after.name), esc(after.name)) : ''}${k.governorId ? link('governor/' + k.governorId, 'Transition to the Republic', 'Transizione alla Repubblica') : ''}</div>`);
}

function diagram(e) {
    let total = e.results.reduce((s, p) => s + (Number(p.seats) || 0), 0);
    if (total !== 300)
        return `<p class="warning">${t('Unverified seat total:', 'Totale seggi da verificare:')} ${total} / 300. ${t('Diagram withheld.', 'Grafico non disponibile.')}</p>`;
    let pts = [];
    [25, 31, 37, 43, 49, 55, 60].forEach((n, r) => {
        for (let j = 0; j < n; j++) {
            let a = Math.PI - (j + .5) * Math.PI / n, rad = 62 + r * 17;
            pts.push({ a, rad, x: 180 + rad * Math.cos(a), y: 180 - rad * Math.sin(a) });
        }
    });
    pts.sort((a, b) => b.a - a.a || a.rad - b.rad);
    let colours = e.results.flatMap(r => Array(r.seats).fill(party(r.partyId).color));
    return `<svg class="diagram" viewBox="0 0 360 195" aria-label="300 seats">${pts.map((p, i) => `<circle cx="${p.x}" cy="${p.y}" r="3.2" fill="${esc(colours[i])}"/>`).join('')}<text x="180" y="155" text-anchor="middle" font-size="27" fill="currentColor">300</text>
    </svg>`;
}
// Navigate by recorded legislature number, including incomplete archive entries.
function legislatureNeighbors(number) {
    const numbers = [...new Set(D.elections.map(record => record.number))]
        .sort((a, b) => a - b);
    const index = numbers.indexOf(number);
    return {
        previous: index > 0 ? numbers[index - 1] : null,
        next: index >= 0 && index < numbers.length - 1 ? numbers[index + 1] : null
    };
}

function legislatureNavigation(number) {
    const { previous, next } = legislatureNeighbors(number);
    const button = (target, label, direction) => `
        <button type="button" class="legislature-step" data-legislature-step="${target ?? ''}"
            ${target == null ? 'disabled' : ''}>
            ${direction === 'previous' ? '← ' : ''}${label}${target == null ? '' : ` · ${target}`}${direction === 'next' ? ' →' : ''}
        </button>`;
    return `<nav class="legislature-navigation" aria-label="${t('Legislature navigation', 'Navigazione legislature')}">
        ${button(previous, t('Previous legislature', 'Legislatura precedente'), 'previous')}
        ${button(next, t('Next legislature', 'Legislatura successiva'), 'next')}
    </nav>`;
}

// Replace the current detail URL instead of adding a browser history entry.
// Keep the archive underneath the dialog intact, including its search and scroll.
$('#dialog').addEventListener('click', event => {
    const button = event.target.closest('[data-legislature-step]');
    if (!button || button.disabled || !button.dataset.legislatureStep) return;
    const number = Number(button.dataset.legislatureStep);
    if (!D.elections.some(record => record.number === number)) return;

    window.history.replaceState(window.history.state, '', `#election/${number}`);
    render();
    $('#dialog').scrollTop = 0;
    const heading = $('#detail h2');
    if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
    }
});

// Clip recorded mandates to the legislature boundaries. End dates are exclusive.
// Same-day records are retained, without inventing fractional dates or extra days.
function legislatureOfficeholders(e) {
    if (!Number.isFinite(e.day)) return [];
    const end = e.endDay ?? (Number.isFinite(effective) ? effective + 1 : null);
    if (!Number.isFinite(end) || end <= e.day) return [];
    return D.mandates.flatMap((mandate, index) => {
        if (!Number.isFinite(mandate.startDay)) return [];
        const governor = D.governors.find(g => g.id === mandate.governorId);
        const mandateEnd = mandate.endDay ?? effective;
        if (!Number.isFinite(mandateEnd) || mandateEnd < mandate.startDay) return [];
        const start = Math.max(e.day, mandate.startDay);
        const finish = Math.min(end, mandateEnd);
        const sameDay = mandate.endDay === mandate.startDay;
        const atStart = mandate.endDay == null && mandateEnd === e.day && mandate.startDay <= e.day;
        if (!(start < finish || (sameDay && e.day <= start && start === mandate.startDay && start < end) || atStart)) return [];
        return [{ mandate, governor, start, finish, days: Math.max(0, finish - start), sameDay, index }];
    }).sort((a, b) => a.start - b.start || a.index - b.index);
}

function legislatureGovernors(e) {
    const title = t('Governors in office during this Legislature', 'Governatori in carica durante questa legislatura');
    const entries = legislatureOfficeholders(e);
    if (!entries.length) {
        return `<section class="legislature-governors"><h3>${title}</h3>
            <p class="note">${t('No officeholder data for this period.', 'Dati sui governatori non disponibili per questo periodo.')}</p></section>`;
    }
    const duration = (e.endDay ?? effective + 1) - e.day;
    const count = new Set(entries.map(entry => entry.mandate.governorId)).size;
    const number = value => new Intl.NumberFormat(it ? 'it-IT' : 'en-GB', { maximumFractionDigits: 2, useGrouping: false }).format(value);
    const daysLabel = value => `${number(value)} ${value === 1 ? t('day', 'giorno') : t('days', 'giorni')}`;
    // Colours identify timeline segments, not party affiliations.
    const colours = ['#34365d', '#898aa6', '#bd8545', '#657989', '#8b657b', '#667e68'];
    const timeline = entries.map((entry, i) => {
        if (!entry.days) return '';
        const left = (entry.start - e.day) / duration * 100;
        const width = entry.days / duration * 100;
        const label = `${entry.governor?.name ?? entry.mandate.governorId}: ${daysLabel(entry.days)}`;
        return `<span style="left:${left}%;width:${width}%;background:${colours[i % colours.length]}" title="${esc(label)}"></span>`;
    }).join('');
    const preview = day == null && entries.some(entry => entry.mandate.endDay == null && entry.finish === effective);
    return `<section class="legislature-governors">
        <h3>${title}</h3>
        <p class="note">${count} ${count === 1 ? t('recorded officeholder', 'titolare registrato') : t('recorded officeholders', 'titolari registrati')} · ${t('Legislature duration', 'Durata della legislatura')}: ${daysLabel(duration)}</p>
        <div class="officeholder-timeline" aria-hidden="true">${timeline}</div>
        ${entries.map((entry, i) => {
            const { mandate, governor, start, finish, days, sameDay } = entry;
            const name = governor?.name ?? mandate.governorId;
            const profile = governor ? `<a href="#governor/${encodeURIComponent(governor.id)}">${esc(name)}</a>` : esc(name);
            const affiliation = mandate.affiliation && mandate.affiliation !== '-' ? ` · ${esc(mandate.affiliation)}` : '';
            const dateRange = sameDay ? number(start) : `${number(start)} – ${number(finish)}`;
            const ongoing = mandate.endDay == null && finish === effective;
            return `<div class="officeholder-row">
                <div class="officeholder-portrait" style="border-bottom-color:${colours[i % colours.length]}">${governor?.portrait ? `<img src="${esc(governor.portrait)}" alt="" loading="lazy">` : '<span aria-hidden="true">♙</span>'}</div>
                <div class="officeholder-info"><strong>${profile}</strong>
                    <small>${dateRange}${affiliation}${ongoing ? ` · ${t('In office', 'In carica')}` : ''}</small>
                    ${mandate.endDay != null && finish === mandate.endDay && mandateEnding(mandate) ? `<small class="mandate-ending">${esc(mandateEnding(mandate))}</small>` : ''}
                    ${sameDay && mandate.sourceDurationDays != null ? `<small>${t('Source mandate duration', 'Durata del mandato dalla fonte')}: ${daysLabel(mandate.sourceDurationDays)} · ${t('dated overlap unavailable', 'sovrapposizione non determinabile')}</small>` : ''}
                </div>
                <div class="officeholder-duration">${sameDay ? `<strong>${t('Same-day record', 'Registrato nello stesso giorno')}</strong>` : `<strong>${daysLabel(days)}</strong><small>${number(days / duration * 100)}%</small>`}</div>
            </div>`;
        }).join('')}
        ${preview ? `<p class="note">${t('Ongoing service is measured to the unconfirmed preview date.', 'Il servizio in corso è calcolato fino alla data provvisoria.')}</p>` : ''}
        ${entries.some(entry => entry.sameDay) ? `<p class="note">${t('Same-day records are listed separately; their duration cannot be inferred from the dates.', 'I mandati registrati nello stesso giorno sono elencati separatamente; la durata non è ricavabile dalle date.')}</p>` : ''}
    </section>`;
}

// Compare legislature dates with political era boundaries (exclusive end dates).
// An open-ended era covers dated future legislature records until a new era is defined.
function legislatureEraSegments(e) {
    if (!Number.isFinite(e.day)) return [];
    const end = Number.isFinite(e.endDay) && e.endDay > e.day ? e.endDay : null;
    return D.eras.flatMap(era => {
        if (!Number.isFinite(era.startDay)) return [];
        const eraEnd = era.endDay ?? Infinity;
        if (end == null) {
            return era.startDay <= e.day && e.day < eraEnd
                ? [{ era, start: e.day, end: null, days: null }] : [];
        }
        const start = Math.max(e.day, era.startDay);
        const finish = Math.min(end, eraEnd);
        return start < finish ? [{ era, start, end: finish, days: finish - start }] : [];
    }).sort((a, b) => a.start - b.start);
}

function legislatureEraLabel(e) {
    const segments = legislatureEraSegments(e);
    if (!segments.length) return '';
    const eraName = era => it ? era.nameIt || era.name : era.name;
    const link = era => `<a href="#eras/${encodeURIComponent(era.id)}">${esc(eraName(era))}</a>`;
    const transition = segments.length > 1;
    const duration = e.endDay - e.day;
    const colours = ['#555555', '#999999', '#c5c5c5'];
    return `<div class="legislature-era">
        <p class="legislature-era-names">${segments.map(s => link(s.era)).join(' <span aria-hidden="true">→</span> ')}</p>
        ${transition ? `<div class="legislature-era-timeline" aria-hidden="true">
            ${segments.map((s, i) => `<span style="left:${(s.start - e.day) / duration * 100}%;width:${s.days / duration * 100}%;background:${colours[i % colours.length]}"></span>`).join('')}
        </div>
        <div class="legislature-era-dates">${segments.map(s => `<small>${esc(eraName(s.era))} · ${s.days} ${s.days === 1 ? t('day', 'giorno') : t('days', 'giorni')}</small>`).join('')}</div>` : ''}
    </div>`;
}

function election(e) {
    if (!e)
        return empty();

    // Highlight every party recorded in a government during this legislature.
    // Empty government records do not imply coalition membership.
    const governingPartyIds = new Set(
        D.governments
            .filter(g => g.legislatureNumber === e.number)
            .flatMap(g => g.partyIds || [])
    );
    const represented = e.results.filter(r => Number(r.seats) > 0);
    const unrepresented = e.results.filter(r => r.seats === 0);
    const governingPartyNote = represented.some(r => governingPartyIds.has(r.partyId))
        ? `<p class="government-legend-note">${t('Bold names indicate parties that served in government during this legislature.', 'I nomi in grassetto indicano i partiti che hanno fatto parte del governo durante questa legislatura.')}</p>`
        : '';

    return `<div class="eyebrow">${t('Parliamentary archive', 'Archivio parlamentare')}</div>
    <h2>${t('Legislature', 'Legislatura')} ${e.number}</h2>
    ${legislatureEraLabel(e)}
    ${legislatureNavigation(e.number)}
    <p>${e.day ?? t('Date pending', 'Data da verificare')}${e.endDay != null ? ` – ${e.endDay} · ${e.endDay - e.day} ${t('days', 'giorni')}` : ''}</p>${e.results.length ? diagram(e) + represented.map(r => `<div class="legend">
    <span><i class="swatch" style="background:${esc(party(r.partyId).color)}"></i>${governingPartyIds.has(r.partyId)
        ? `<strong>${partyLink(r.partyId, e.day)}</strong>`
        : esc(party(r.partyId).name)}</span><strong>${r.seats}</strong>
    </div>`).join('') + zeroSeatParticipants(unrepresented, e.day) + governingPartyNote + (e.governmentSeats != null ? `<p>${t('Recorded government seats', 'Seggi di governo registrati')}: ${esc(e.governmentSeats)}${manualGovernmentStatus(e.governmentStatus)}</p>` : (e.governmentStatus ? `<p>${esc(translated(e.governmentStatus))}</p>` : '')) : `<p class="note">${t('No electoral data', 'Dati elettorali non disponibili')}</p>`}${para(e.notes)}${e.results.length ? governmentDetails(e) : ''}${legislatureGovernors(e)}`;
}
// Parties may contest an election without obtaining parliamentary representation.
function zeroSeatParticipants(records, electionDay) {
    if (!records.length) return '';
    return `<h3>${t('Participated without winning seats', 'Partecipanti senza seggi')}</h3>
        ${records.map(record => `<div class="legend">
            <span>
                <i class="swatch" style="background:${esc(party(record.partyId).color)}"></i>
                ${partyLink(record.partyId, electionDay)}
            </span>
            <strong>0</strong>
        </div>`).join('')}`;
}

function elections() {
    return head('Parliamentary archive', 'Archivio parlamentare') + section(`<div class="tiles">${link('parties', 'Political parties', 'Partiti politici')}${link('governors', 'Governors', 'Governatori')}${link('referendums', 'Referendums', 'Referendum')}</div>
    <h2>${t('Legislatures', 'Legislature')}</h2>
    <input id="search" placeholder="Search / Cerca">
    <div class="list">${D.elections.map(e => `<button class="listrow filter" data-search="${e.number} ${e.day ?? ''}" data-election="${e.number}"><strong>${t('Legislature', 'Legislatura')} ${e.number}</strong>
    <small>${e.day ?? '—'}</small>${e.results.length ? `<span class="bar">${e.results.map(r => `<i style="width:${r.seats / 3}%;background:${esc(party(r.partyId).color)}"></i>`).join('')}</span>` : `<small>${t('No data', 'Dati non disponibili')}</small>`} ↗</button>`).join('')}</div>`);
}
function history() {
    let groups = [], city = null;
    for (const h of D.history) {
        if (h.title.startsWith('Città di ')) {
            city = { ...h, children: [] };
            groups.push(city);
        }
        else if (city && h.title.startsWith('Quartiere ')) {
            city.children.push(h);
        }
        else {
            groups.push(h);
        }
    }
    const events = h => h.entries.map(e => `<div class="event filter" data-search="${esc((h.title + ' ' + translated(h.title) + ' ' + e + ' ' + translated(e)).toLowerCase())}">${!it && !hasTranslation(e) ? '<small class="translation-pending">Italian · English translation pending</small>' : ''}<span${!it && !hasTranslation(e) ? ' lang="it"' : ''}>${esc(translated(e))}</span></div>`).join('');
    return head('History of the Republic', 'Storia della Repubblica') + section(`<input id="search" placeholder="Search / Cerca">
    <div class="history-tree">${groups.map(h => h.children ? `<details class="history-group" open>
    <summary>
    <h2>${esc(translated(h.title))}</h2>
    <small>${h.children.length} ${t('neighborhoods', 'quartieri')}</small>
    </summary>${events(h)}<div class="history-children">${h.children.map(n => `<details class="history-neighborhood" open>
    <summary>
    <h3>${esc(translated(n.title))}</h3>
    <small>${n.entries.length}</small>
    </summary>${events(n) || empty()}</details>`).join('')}</div>
    </details>` : `<details class="history-group" open>
    <summary>
    <h2>${esc(translated(h.title))}</h2>
    </summary>${events(h)}</details>`).join('')}</div>`);
}
function directory(key, a, b) {
    return head(a, b) + section(D[key].length ? `<div class="grid">${D[key].map(x => card(x.name || x.title, para([x.description || '']), x.image || x.logo || '')).join('')}</div>` : empty());
}
function legal() {
    return head('Legal archive', 'Archivio legislativo') + section(`<p>${t('Document inventory; legal status and full texts require verification.', 'Inventario dei documenti; stato giuridico e testi da verificare.')}</p>
    <input id="search" placeholder="Search / Cerca">${D.documents.map(d => `<div class="listrow document filter" data-search="${esc((d.title + ' ' + d.folder + ' ' + translated(d.title) + ' ' + translated(d.folder)).toLowerCase())}">
    <div><strong>${esc(translated(d.title))}</strong><br>
    <small>${esc(translated(d.folder))}</small>
    </div>${d.path ? `<a href="${esc(d.path)}">${t('Open', 'Apri')} ↗</a>` : `<small>${t('Inventory', 'Inventario')}</small>`}</div>`).join('')}`);
}
// Shared expandable archive panels. Titles and descriptions are editable in JSON.
function archivePanel(title, body, colour = '') {
    const validColour = /^#[0-9a-f]{6}$/i.test(colour) ? colour : '#34365d';
    const rgb = validColour.slice(1).match(/../g).map(x => parseInt(x, 16));
    const luminance = rgb.map(x => x / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4).reduce((s, x, i) => s + x * [.2126, .7152, .0722][i], 0);
    const foreground = luminance > .179 ? '#000000' : '#ffffff';
    return `
        <details class="history-group archive-panel">
            <summary style="background:${validColour};color:${foreground}">
                <h2>${esc(title)}</h2>
            </summary>
            <div class="archive-body">${body}</div>
        </details>`;
}
function organisations() {
    return head('Organisations', 'Organizzazioni', t('Discover the independent associations, agencies and organisations active in the Republic.', 'Scopri le associazioni, le agenzie e le organizzazioni indipendenti attive nella Repubblica.')) + section(D.organisations.map(o => archivePanel(o.name, (o.logo ? photo(o.logo, o.name) : '') + para([o.description]))).join('') || empty());
}
function honours() {
    return head('Honours', 'Onorificenze') + section(D.honours.map(h => archivePanel(h.name, `
            ${para([h.description])}
            <h3>${t('Recipients', 'Insigniti')}</h3>
            <ul>${(h.recipients || []).map(r => `<li>${esc(typeof r === 'string' ? r : r.name)}</li>`).join('')}</ul>
        `)).join('') || empty());
}
// Optional editorial labels are never inferred from seat totals.
function manualGovernmentStatus(status) {
    return typeof status === 'string' && status.trim()
        ? ` · ${esc(translated(status.trim()))}`
        : '';
}

function governmentPartyList(ids, election) {
    const ranked = election.results.filter(r => r.seats > 0).sort((a, b) => b.seats - a.seats);
    const members = [...new Set(ids)].map(id => {
        const result = ranked.find(r => r.partyId === id);
        return {
            id,
            seats: result?.seats ?? null,
            rank: result ? 1 + ranked.filter(r => r.seats > result.seats).length : null
        };
    }).sort((a, b) => (b.seats ?? -1) - (a.seats ?? -1));
    return `<div class="government-party-list">
        ${members.map(member => `<div class="legend government-member">
            <span>
                <i class="swatch" style="background:${esc(party(member.id).color)}"></i>
                <strong>${partyLink(member.id, election.day)}</strong>
                ${member.rank != null ? `<small class="government-rank">${t('Electoral rank', 'Posizione elettorale')}: ${member.rank}</small>` : ''}
            </span>
            <strong>${member.seats ?? '—'}</strong>
        </div>`).join('')}
    </div>`;
}

// Government records refer to legislature numbers and permanent party IDs.
function governmentDetails(e) {
    const records = D.governments.filter(g => g.legislatureNumber === e.number);
    return `<h3>${t('Governments', 'Governi')}</h3>${records.length ? records.map(g => {
        const ids = g.partyIds || [];
        const valid = ids.length && ids.every(id => e.results.some(r => r.partyId === id && r.seats > 0));
        const seats = valid ? e.results.filter(r => ids.includes(r.partyId)).reduce((sum, r) => sum + r.seats, 0) : null;
        return `<div class="government-record">
            <strong>${g.startDay ?? '—'} – ${g.endDay ?? '—'}</strong>
            ${g.provisionalDates ? `<p class="note">${t('Legislature boundaries only; government dates to confirm.', 'Date della legislatura; mandato di governo da verificare.')}</p>` : ''}
            ${ids.length ? governmentPartyList(ids, e) : (g.variableMajority
                ? `<p class="note">${t('Variable parliamentary majority; fixed governing-party membership and seat total not established.', 'Maggioranza parlamentare variabile; composizione fissa del governo e totale dei seggi non accertati.')}</p>`
                : `<p>${t('Governing parties not yet recorded.', 'Partiti di governo da registrare.')}</p>`)}
            ${Number.isFinite(g.assignedSeats)
                ? `<p><strong>${esc(g.assignedSeats)} / 300</strong> · ${t('Assigned government seats', 'Seggi di governo assegnati')}${manualGovernmentStatus(g.status)}</p>
                    ${g.recordedSeats != null ? `<p>${t('Seats won in election', 'Seggi ottenuti alle elezioni')}: ${esc(g.recordedSeats)}</p>` : ''}
                    ${Number.isFinite(g.recordedSeats) && g.assignedSeats > g.recordedSeats ? `<p>${t('Electoral bonus', 'Premio di maggioranza')}: +${g.assignedSeats - g.recordedSeats}</p>` : ''}`
                : `${seats !== null ? `<p>${seats} / 300${manualGovernmentStatus(g.status)}</p>` : ''}
                    ${seats === null && g.status ? `<p>${esc(translated(g.status))}</p>` : ''}
                    ${g.recordedSeats != null ? `<p>${t('Source seat figure', 'Seggi dalla fonte')}: ${esc(g.recordedSeats)}</p>` : ''}`}
            ${seats !== null && Number.isFinite(g.recordedSeats) && seats !== g.recordedSeats ? `<p class="warning">${t('Calculated and recorded seats differ.', 'I seggi calcolati e registrati differiscono.')}</p>` : ''}
            ${ids.length && !valid ? `<p class="warning">${t('Check party IDs against this legislature.', 'Verificare i partiti della legislatura.')}</p>` : ''}
            ${g.description ? sourceParagraphs([g.description]) : ''}
        </div>`;
    }).join('') : empty()}`;
}

function partyBody(p) {
    const governments = D.governments.filter(g => (g.partyIds || []).includes(p.id));
    const participation = D.elections.filter(e => e.results.some(r => r.partyId === p.id));
    const withoutSeats = participation.filter(e => e.results.some(r => r.partyId === p.id && r.seats === 0));
    return `${p.description ? sourceParagraphs([p.description]) : empty()}
        <p><small>HEX: ${esc(p.color)}</small></p>
        <p>${t('Recorded election appearances', 'Partecipazioni elettorali registrate')}: ${participation.length}</p>
        <p>${t('Elections without seats', 'Elezioni senza seggi')}: ${withoutSeats.length}</p>
        ${withoutSeats.length ? `<p>${withoutSeats.map(e => `<a href="#election/${e.number}">${t('Legislature', 'Legislatura')} ${e.number}</a>`).join(' · ')}</p>` : ''}
        <h3>${t('Recorded governments', 'Governi registrati')}</h3>
        ${governments.length ? governments.map(g => `<p><a href="#election/${g.legislatureNumber}">${t('Legislature', 'Legislatura')} ${g.legislatureNumber}</a> · ${g.startDay ?? '—'}–${g.endDay ?? '—'}</p>`).join('') : empty()}`;
}

// Draw actual predecessor links as thin SVG lines between expandable cards.
function politicalParties() {
    const included = new Set();
    const families = D['party-relationships'].map(f => {
        const nodes = [...f.appearances].sort((a, b) => a.day - b.day);
        return `<section class="party-family">
            <h2>${esc(f.name)}</h2>
            <div class="genealogy">
                <svg class="genealogy-lines" aria-hidden="true"></svg>
                ${nodes.map(n => {
                    const p = party(n.partyId);
                    included.add(n.partyId);
                    const parents = n.predecessors.map(id => nodes.find(x => x.id === id)).filter(Boolean);
                    return `<div class="party-node" data-node="${esc(n.id)}" data-party="${esc(n.partyId)}" data-party-day="${n.day}" data-parents="${esc(n.predecessors.join(' '))}">
                        <p class="party-date">${n.day}${parents.length ? ' · ' + t('From', 'Da') + ' ' + parents.map(x => esc(party(x.partyId).name)).join(' + ') : ''}</p>
                        ${archivePanel(p.name, `${n.lastElectionDay != null ? `<p>${t('Recorded electoral appearances', 'Partecipazioni elettorali registrate')}: ${n.day} – ${n.lastElectionDay}</p>` : ''}${n.description ? sourceParagraphs([n.description]) : ''}${partyBody(p)}`, p.color)}
                        ${n.ceasedDay != null ? `<p class="party-end">× ${t('Activity ends in diagram', 'Fine attività nel diagramma')} · ${n.ceasedDay}</p>` : ''}
                    </div>`;
                }).join('')}
            </div>
        </section>`;
    }).join('');
    const others = D.parties.filter(p => !included.has(p.id) && !p.id.startsWith('stato-ricalcolato'));
    return head('Political parties', 'Partiti politici') + section(`<p class="note">${t('Appearances and connections transcribed from the historical diagram; dates and relationships remain editable. Separate branches are not necessarily successive parties.', 'Apparizioni e collegamenti trascritti dal diagramma storico; date e relazioni modificabili.')}</p>
        ${families}
        ${others.length ? `<h2>${t('Other records / relationships pending', 'Altri partiti / relazioni da verificare')}</h2>${others.map(p => `<div data-party="${esc(p.id)}">${archivePanel(p.name, partyBody(p), p.color)}</div>`).join('')}` : ''}
        <p><a href="assets/party-genealogy.png" target="_blank" rel="noopener">${t('View original political genealogy', 'Visualizza la genealogia politica originale')} ↗</a></p>`);
}

function drawGenealogy() {
    document.querySelectorAll('.genealogy').forEach(tree => {
        const svg = tree.querySelector('svg');
        const bounds = tree.getBoundingClientRect();
        const nodes = [...tree.querySelectorAll('.party-node')];
        svg.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);
        svg.innerHTML = nodes.flatMap(node => node.dataset.parents.split(' ').filter(Boolean).map((id, i) => {
            const parent = nodes.find(n => n.dataset.node === id);
            if (!parent) return '';
            const a = parent.querySelector('summary').getBoundingClientRect();
            const b = node.querySelector('summary').getBoundingClientRect();
            const y1 = a.top + a.height / 2 - bounds.top;
            const y2 = b.top + b.height / 2 - bounds.top;
            const x = 7 + (nodes.indexOf(parent) % 4) * 7 + i * 2;
            return `<path d="M ${a.left - bounds.left} ${y1} H ${x} V ${y2} H ${b.left - bounds.left}"/>`;
        })).join('');
    });
}

function politicalEras() {
    return head('Political Eras', 'Ere politiche') + section(D.eras.map(e => {
        const end = e.endDay ?? effective;
        const legislatures = D.elections.filter(l => legislatureEraSegments(l).some(segment => segment.era.id === e.id));
        return `<div data-era="${esc(e.id)}">${archivePanel(it ? e.nameIt || e.name : e.name, `
            <p><strong>${e.startDay} – ${e.endDay ?? t('Present', 'Presente')}</strong></p>
            ${e.description ? sourceParagraphs([e.description]) : empty()}
            <p>${t('Duration', 'Durata')}: ${end - e.startDay} ${t('days', 'giorni')}${e.endDay == null && day == null ? ' (' + t('preview', 'provvisoria') + ')' : ''}</p>
            <h3>${t('Legislatures', 'Legislature')}</h3>
            <div class="era-links">${legislatures.map(l => `<a href="#election/${l.number}">${l.number}</a>`).join('') || '—'}</div>`)}</div>`;
    }).join(''));
}

function sports() {
    const records = D.championships.filter(c => c.winner);
    const latest = [...records].sort((a, b) => b.edition - a.edition)[0];
    const counts = new Map();
    records.forEach(c => counts.set(c.winner, (counts.get(c.winner) || 0) + 1));
    return directory('sports', 'Stadio Game', 'Stadio Game') + section(`
        <h2>${t('Hall of Champions — Albo d’Oro', 'Albo d’Oro')}</h2>
        <div class="stats">${stat(latest?.winner || '—', t('Reigning champion (recorded)', 'Campione in carica (registrato)'))}${stat(records.length, t('Recorded championships', 'Campionati registrati'))}</div>
        ${D.championships.map(c => `<div class="listrow"><strong>${t('Edition', 'Edizione')} ${esc(c.edition)}</strong><span>${esc(c.day ?? '—')}</span><span>${esc(c.winner || t('Winner pending', 'Vincitore da inserire'))}</span></div>${c.notes ? para([c.notes]) : ''}`).join('')}
        <h3>${t('Championship titles', 'Titoli vinti')}</h3>
        ${[...counts].sort((a,b) => b[1] - a[1]).map(([name, count]) => `<p>${esc(name)} · ${count}</p>`).join('') || empty()}`);
}

function calendarPage() {
    const months = D.calendar.monthsPerYear;
    const days = D.calendar.daysPerMonth;
    return head('Calendar of the Republic', 'Calendario della Repubblica') + section(`
        <div class="stats">${stat(months * days, t('Days per year', 'Giorni per anno'))}${stat(months, t('Months per year', 'Mesi per anno'))}${stat(days, t('Days per month', 'Giorni per mese'))}</div>
        <p>${day == null ? t('Official date pending.', 'Data ufficiale da aggiornare.') : t('Absolute day', 'Giorno assoluto') + ': ' + day}</p>
        <p>${t('Ordinary parliamentary terms last 50 days; the Directory legislature lasted 150 days.', 'Le legislature ordinarie durano 50 giorni; quella del Direttorio durò 150 giorni.')}</p>
        ${D.calendar.description ? sourceParagraphs([D.calendar.description]) : empty()}
        <label for="calendar-month">${t('View month', 'Visualizza mese')}</label>
        <select id="calendar-month">${Array.from({length: months}, (_, i) => `<option value="${i + 1}">${t('Month', 'Mese')} ${i + 1}</option>`).join('')}</select>
        <div id="calendar-grid" class="calendar-grid"></div>`);
}

function renderCalendarMonth() {
    const grid = $('#calendar-grid');
    if (!grid) return;
    const month = Number($('#calendar-month').value);
    const currentMonth = day == null ? null : Math.floor(((day - 1) % (D.calendar.daysPerMonth * D.calendar.monthsPerYear)) / D.calendar.daysPerMonth) + 1;
    grid.innerHTML = Array.from({length: D.calendar.daysPerMonth}, (_, i) => `<span class="${month === currentMonth && i + 1 === (day - 1) % D.calendar.daysPerMonth + 1 ? 'current-day' : ''}">${i + 1}</span>`).join('');
}

let renderedRoute = null;
function render(force = false) {
    let [r, id, partyDay] = decodeURIComponent(location.hash.slice(1) || 'home').split('/');
    const baseRoute = r === 'election' ? 'elections' : r;
    if (!force && baseRoute === 'elections' && renderedRoute === 'elections') {
        if (r === 'election') {
            openDetail(election(D.elections.find(e => e.number === Number(id))));
        }
        else if ($('#dialog').open) {
            $('#dialog').close();
        }
        return;
    }
    renderedRoute = baseRoute;
    document.documentElement.lang = it ? 'it' : 'en';
    $('#language').textContent = it ? 'EN' : 'IT';
    $('#nav').innerHTML = routes.map(([k, a, b]) => `<a class="${k === r ? 'active' : ''}" href="#${k}">${t(a, b)}</a>`).join('');
    let n = day;
    $('#date').textContent = n == null ? t('Official date pending', 'Data ufficiale da aggiornare') : `${((n - 1) % 73) + 1} / ${Math.floor(((n - 1) % 365) / 73) + 1} / ${Math.floor((n - 1) / 365) + 1} · ${t('Day', 'Giorno')} ${n}`;
    $('#foot').textContent = t('Official Tourism Authority', 'Autorità turistica ufficiale');
    if (D.site.logo)
        $('#brand').innerHTML = `<img src="${esc(D.site.logo)}" alt="Visit Levantia" style="max-height:70px">`;
    let h;
    switch (r) {
        case 'home':
            h = home();
            break;
        case 'discover':
        case 'city':
            h = discover(id);
            break;
        case 'neighborhood':
            h = neighborhood(id);
            break;
        case 'history':
            h = history();
            break;
        case 'monarchs':
            h = monarchs();
            break;
        case 'monarch':
            h = monarch(id);
            break;
        case 'governors':
            h = governors();
            break;
        case 'governor':
            h = governor(id);
            break;
        case 'elections':
            h = elections();
            break;
        case 'election':
            h = elections();
            break;
        case 'legal':
            h = legal();
            break;
        case 'parties':
            h = politicalParties();
            break;
        case 'atlas':
            h = head('National atlas', 'Atlante nazionale') + section(`<div class="map">${D.site.mapImage ? `<img src="${esc(D.site.mapImage)}" alt="National map">` : t('Original map awaiting production', 'Mappa in preparazione')}</div>`);
            break;
        case 'republic':
            h = head('The Republic', 'La Repubblica') + section(`<div class="tiles">${link('governors', 'Governors', 'Governatori')}${link('monarchs', 'Monarchs', 'Sovrani')}${link('elections', 'Parliamentary archive', 'Archivio parlamentare')}${link('legal', 'Legal archive', 'Archivio legislativo')}${link('eras', 'Political Eras', 'Ere politiche')}${link('symbols', 'Official identities', 'Identità ufficiali')}${link('organisations', 'Organisations', 'Organizzazioni')}</div>`);
            break;
        case 'culture':
            h = head('Life & Culture', 'Vita e cultura') + section(`<div class="tiles">${link('sports', 'Stadio Game', 'Stadio Game')}${link('organisations', 'Organisations', 'Organizzazioni')}${link('honours', 'Honours', 'Onorificenze')}${link('calendar', 'Calendar', 'Calendario')}</div>${sourceParagraphs(D.culture)}`);
            break;
        case 'sports':
            h = sports();
            break;
        case 'eras':
            h = politicalEras();
            break;
        case 'calendar':
            h = calendarPage();
            break;
        case 'organisations':
            h = organisations();
            break;
        case 'honours':
            h = honours();
            break;
        case 'symbols':
            h = directory('symbols', 'Official identities', 'Identità ufficiali');
            break;
        case 'referendums':
            h = directory('referendums', 'Referendums', 'Referendum');
            break;
        default: h = head('About', 'Informazioni') + section(`<p>${esc(D.site.publisher)}</p>${D.site.legacyUrl ? `<a href="${esc(D.site.legacyUrl)}">Legacy site</a>` : empty()}`);
    }
    $('#main').innerHTML = (r === 'home' ? '' : `<div class="back-bar">${backButton()}</div>`) + h;
    if (r === 'parties') {
        drawGenealogy();
        document.querySelectorAll('.party-node details').forEach(x => x.addEventListener('toggle', drawGenealogy));
    }
    if (r === 'calendar') {
        renderCalendarMonth();
        $('#calendar-month').addEventListener('change', renderCalendarMonth);
    }
    $('#search')?.addEventListener('input', e => {
        let q = e.target.value.trim().toLowerCase();
        document.querySelectorAll('.filter').forEach(x => {
            let city = x.closest('.history-group')?.querySelector('summary h2')?.textContent.toLowerCase() || '';
            x.hidden = !(x.dataset.search + ' ' + city).includes(q);
        });
        document.querySelectorAll('.history-neighborhood,.history-group').forEach(x => {
            x.hidden = !!q && ![...x.querySelectorAll('.filter')].some(y => !y.hidden) && !x.querySelector('summary').textContent.toLowerCase().includes(q);
            if (q && !x.hidden)
                x.open = true;
        });
    });
    document.querySelectorAll('[data-election]').forEach(b => b.onclick = () => {
        location.hash = 'election/' + b.dataset.election;
    });
    if ($('#dialog').open && r !== 'election')
        $('#dialog').close();
    if (r === 'election') {
        openDetail(election(D.elections.find(e => e.number === Number(id))));
    }
    if (r === 'eras' && id) {
        const target = [...document.querySelectorAll('[data-era]')]
            .find(node => node.dataset.era === id);
        if (target) {
            const panel = target.querySelector('details');
            if (panel) panel.open = true;
            requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
            return;
        }
    }
    if (r === 'parties' && id) {
        const matches = [...document.querySelectorAll('[data-party]')]
            .filter(node => node.dataset.party === id);
        matches.sort((a, b) => Number(a.dataset.partyDay || 0) - Number(b.dataset.partyDay || 0));
        const matchingDate = matches.filter(node => Number(node.dataset.partyDay || 0) <= Number(partyDay));
        const target = (partyDay && matchingDate.length ? matchingDate.at(-1) : matches[0]);
        if (target) {
            const details = target.querySelector('details');
            if (details) details.open = true;
            requestAnimationFrame(() => {
                drawGenealogy();
                target.scrollIntoView({ block: 'start' });
            });
            return;
        }
    }
    window.scrollTo(0, 0);
}
function toggleLanguage() {
    it = !it;
    localStorage.setItem('lang', it ? 'it' : 'en');
    render(true);
}
$('#language').onclick = toggleLanguage;
$('#dialog').addEventListener('click', event => {
    if (event.target.closest('[data-toggle-language]')) toggleLanguage();
});
window.addEventListener('resize', drawGenealogy);
window.addEventListener('hashchange', () => {
    if (window.history.state?.levantiaDepth == null) {
        navigationDepth += 1;
        window.history.replaceState({ ...window.history.state, levantiaDepth: navigationDepth }, '');
    } else {
        navigationDepth = window.history.state.levantiaDepth;
    }
    render();
});
render();
