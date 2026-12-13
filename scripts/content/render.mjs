import { marked } from 'marked'

const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const ARROW =
  '<svg class="i" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M1.5 8h12.5M9 3.2 13.8 8 9 12.8" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>'
const CHEVRON =
  '<svg class="i" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 6 8 10.5 12.5 6" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>'
const PLAY =
  '<svg class="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>'
const CLOSE =
  '<svg class="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'

const T = {
  de: {
    nav: { home: 'Start', works: 'Arbeiten', about: 'Über mich', contact: 'Kontakt' },
    skip: 'Zum Inhalt springen',
    menu: 'Menü',
    close: 'Schließen',
    language: 'Sprache',
    scroll: 'Scrollen',
    view: 'Ansehen',
    allWorks: 'Alle Arbeiten',
    back: 'Zurück zur Übersicht',
    prev: 'Vorherige',
    next: 'Nächste',
    filterAll: 'Alle',
    year: 'Jahr',
    type: 'Typ',
    tools: 'Werkzeug',
    client: 'Auftrag',
    duration: 'Dauer',
    copy: 'Kopieren',
    copied: 'Kopiert',
    privacy: 'Datenschutz',
    contact: 'Kontakt',
    contactCta: 'Schreib mir auf Discord',
    emptyTitle: 'Noch nichts veröffentlicht',
    emptyText: 'Die erste Auswahl ist in Produktion. Neue Stücke erscheinen hier, sobald sie fertig sind.',
    emptyCta: 'Fragen oder ein Projekt im Sinn?',
    worksEyebrow: 'Auswahl',
    worksTitle: 'Arbeiten',
    allWorksEyebrow: 'Archiv',
    allWorksTitle: 'Alles, was fertig ist',
    index: 'Index',
    schwerpunkte: 'Schwerpunkte',
    kosten: 'Kosten',
    verfuegbar: 'Verfügbar für',
    standort: 'Standort',
    hintEyebrow: 'Hinweis',
    hintTitle: 'Kein Studio.\n**Nur Hobby.**',
    hintBody:
      'Ich bin nicht Teil von Elbside Studios und arbeite nicht für sie. Emergency Hamburg ist ein Spiel von Elbside Studios — alle Rechte daran liegen bei ihnen. Diese Seite ist mein privates Hobby: kostenlos, unbezahlt, ohne Auftrag und ohne offizielle Verbindung. Wenn hier etwas offiziell aussieht, ist das nicht beabsichtigt.',
    hintNote: 'Fan-Projekt · unbezahlt · keine Verbindung zu Elbside Studios',
    hintMeta: [
      ['Vorbild', 'Das Design ist an den offiziellen Emergency-Hamburg-Auftritt von Elbside Studios angelehnt.'],
      ['Umsetzung', 'Diese Seite entstand mit Hilfe von KI.'],
    ],
    types: { video: 'Video', thumbnail: 'Thumbnail', bearbeitung: 'Bildbearbeitung', sonstiges: 'Sonstiges' },
    openVideo: 'Video abspielen',
    baHint: 'Ziehen zum Vergleichen',
    before: 'Vorher',
    after: 'Nachher',
    notFoundTitle: 'Seite nicht gefunden',
    notFoundText: 'Diese Adresse gibt es nicht. Zurück zur Startseite.',
    pageNotFound: 'Nicht gefunden',
    copyLabel: 'Kontakt kopieren',
  },
  en: {
    nav: { home: 'Home', works: 'Work', about: 'About', contact: 'Contact' },
    skip: 'Skip to content',
    menu: 'Menu',
    close: 'Close',
    language: 'Language',
    scroll: 'Scroll',
    view: 'View',
    allWorks: 'All work',
    back: 'Back to overview',
    prev: 'Previous',
    next: 'Next',
    filterAll: 'All',
    year: 'Year',
    type: 'Type',
    tools: 'Tools',
    client: 'Client',
    duration: 'Runtime',
    copy: 'Copy',
    copied: 'Copied',
    privacy: 'Privacy',
    contact: 'Contact',
    contactCta: 'Message me on Discord',
    emptyTitle: 'Nothing published yet',
    emptyText: 'The first selection is in production. New pieces land here as soon as they are done.',
    emptyCta: 'Questions, or a project in mind?',
    worksEyebrow: 'Selection',
    worksTitle: 'Work',
    allWorksEyebrow: 'Archive',
    allWorksTitle: 'Everything that is finished',
    index: 'Index',
    schwerpunkte: 'Focus',
    kosten: 'Cost',
    verfuegbar: 'Available for',
    standort: 'Based in',
    hintEyebrow: 'Notice',
    hintTitle: 'Not a studio.\n**Just a hobby.**',
    hintBody:
      'I am not part of Elbside Studios and I do not work for them. Emergency Hamburg is a game by Elbside Studios — all rights to it stay with them. This site is my private hobby: free, unpaid, no commission, no official connection. If anything here looks official, that is not intended.',
    hintNote: 'Fan project · unpaid · not affiliated with Elbside Studios',
    hintMeta: [
      ['Design', 'Inspired by the official Emergency Hamburg site by Elbside Studios.'],
      ['Build', 'This site was made with help from AI.'],
    ],
    types: { video: 'Video', thumbnail: 'Thumbnail', bearbeitung: 'Image editing', sonstiges: 'Other' },
    openVideo: 'Play video',
    baHint: 'Drag to compare',
    before: 'Before',
    after: 'After',
    notFoundTitle: 'Page not found',
    notFoundText: 'That address does not exist. Back to the start page.',
    pageNotFound: 'Not found',
    copyLabel: 'Copy contact',
  },
}

/** Markdown -> HTML, resolving vault wiki-embeds to copied media. */
function md(text, ctx) {
  if (!text) return ''
  const prepared = String(text)
    .replace(/!\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, name, caption) => {
      const asset = ctx.media.get(String(name).trim().toLowerCase())
      if (!asset) return ''
      const src = `${ctx.base}media/${asset.large}`
      const cap = caption ? `<figcaption>${esc(caption)}</figcaption>` : ''
      return `\n\n<figure class="fig"><img src="${src}" alt="${esc(caption || '')}" loading="lazy" decoding="async">${cap}</figure>\n\n`
    })
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
  return marked.parse(prepared)
}

/** `**WORD**` becomes the accent span used in big headings. */
function headline(text) {
  return esc(text || '').replace(/\*\*(.+?)\*\*/g, '<em>$1</em>').replace(/\n/g, '<br>')
}

function assetOf(ctx, name) {
  if (!name) return null
  return ctx.media.get(String(name).trim().toLowerCase()) || null
}

function imgTag(ctx, asset, { alt = '', size = 'large', sizes = '100vw', eager = false, className = '' } = {}) {
  if (!asset) return ''
  const src = `${ctx.base}media/${asset[size] || asset.large}`
  const set =
    asset.kind === 'image' && asset.small !== asset.large
      ? ` srcset="${ctx.base}media/${asset.small} 900w, ${ctx.base}media/${asset.large} ${asset.width}w"`
      : ''
  const dims = asset.width ? ` width="${asset.width}" height="${asset.height}"` : ''
  return `<img src="${src}"${set}${dims} sizes="${sizes}" alt="${esc(alt)}" class="${className}" ${
    eager ? 'fetchpriority="high"' : 'loading="lazy"'
  } decoding="async">`
}

function youtubeId(url) {
  if (!url) return null
  const m = String(url).match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{6,})/)
  return m ? m[1] : null
}

function typeLabel(work, lang) {
  return T[lang].types[work.typ] || work.typ
}

function card(ctx, work, lang, index, wide = false) {
  const t = T[lang]
  const cover = assetOf(ctx, work.cover)
  const media = cover
    ? `<div class="card__media">${imgTag(ctx, cover, {
        alt: work.title[lang],
        size: 'small',
        sizes: '(max-width: 720px) 100vw, 50vw',
        className: 'card__img',
      })}<span class="card__tag">${esc(typeLabel(work, lang))}</span></div>`
    : `<div class="card__media card__media--ph"><span class="ph__n">${String(index + 1).padStart(2, '0')}</span><span class="ph__t">${esc(
        typeLabel(work, lang)
      )}</span></div>`

  return `<article class="card${wide ? ' card--wide' : ''}" data-type="${esc(work.typ)}">
  <a class="card__hit" href="${ctx.base}${work.paths[lang]}" aria-label="${esc(work.title[lang])}">
    ${media}
    <div class="card__body">
      <div class="card__top">
        <h3 class="card__title"><span class="card__n">${String(index + 1).padStart(2, '0')}</span>${esc(
    work.title[lang]
  )}</h3>
        <span class="card__year">${esc(work.jahr || '')}</span>
      </div>
      ${work.tools ? `<p class="card__meta">${esc(work.tools)}</p>` : ''}
      <span class="card__link">${esc(t.view)} ${ARROW}</span>
    </div>
  </a>
</article>`
}

function placeholderBlock(text) {
  return `<div class="ph ph--block"><span class="ph__t">${esc(text)}</span></div>`
}

function beforeAfter(ctx, work, lang) {
  const t = T[lang]
  const before = assetOf(ctx, work.before)
  const after = assetOf(ctx, work.after)
  if (!before || !after) return ''
  return `<div class="ba" data-ba>
  <div class="ba__frame">
    ${imgTag(ctx, after, { alt: `${work.title[lang]} — ${t.after}`, className: 'ba__img' })}
    <div class="ba__clip">
      ${imgTag(ctx, before, { alt: `${work.title[lang]} — ${t.before}`, className: 'ba__img' })}
    </div>
    <span class="ba__label ba__label--l">${esc(t.before)}</span>
    <span class="ba__label ba__label--r">${esc(t.after)}</span>
    <span class="ba__line" aria-hidden="true"></span>
    <input class="ba__range" type="range" min="0" max="100" value="50" step="0.5" aria-label="${esc(t.baHint)}">
  </div>
</div>`
}

function videoBlock(ctx, work, lang) {
  const t = T[lang]
  const cover = assetOf(ctx, work.cover)
  const yt = youtubeId(work.video)
  const poster = cover ? imgTag(ctx, cover, { alt: '', className: 'facade__poster' }) : ''

  if (yt) {
    return `<div class="facade" data-video="${esc(yt)}" data-title="${esc(work.title[lang])}">
  ${poster}
  <span class="facade__scrim"></span>
  <button class="facade__btn" type="button" aria-label="${esc(t.openVideo)}">${PLAY}</button>
  <span class="facade__label">${esc(t.openVideo)}</span>
</div>`
  }
  if (work.video && /\.(mp4|webm)(\?|$)/i.test(work.video)) {
    const asset = assetOf(ctx, work.video.split('/').pop())
    const src = asset ? `${ctx.base}media/${asset.large}` : work.video
    return `<div class="facade facade--file">
  <video controls preload="none" playsinline poster="${cover ? `${ctx.base}media/${cover.large}` : ''}">
    <source src="${esc(src)}" type="video/mp4">
  </video>
</div>`
  }
  return ''
}

function galleryBlock(ctx, work, lang) {
  if (!work.gallery.length) return ''
  const items = work.gallery
    .map((name) => assetOf(ctx, name))
    .filter(Boolean)
    .map(
      (asset, i) =>
        `<a class="gal__item" href="${ctx.base}media/${asset.large}" data-lightbox data-caption="${esc(
          work.title[lang]
        )} — ${i + 1}">${imgTag(ctx, asset, {
          alt: `${work.title[lang]} — ${i + 1}`,
          size: 'small',
          sizes: '(max-width: 720px) 100vw, 33vw',
        })}</a>`
    )
    .join('')
  return `<div class="gal">${items}</div>`
}

function workMedia(ctx, work, lang) {
  const parts = []
  if (work.before && work.after) parts.push(beforeAfter(ctx, work, lang))
  if (work.video) parts.push(videoBlock(ctx, work, lang))
  if (work.gallery.length) parts.push(galleryBlock(ctx, work, lang))
  if (!parts.length && work.cover) {
    const cover = assetOf(ctx, work.cover)
    parts.push(`<figure class="fig fig--hero">${imgTag(ctx, cover, { alt: work.title[lang], sizes: '100vw', eager: true })}</figure>`)
  }
  if (!parts.length) parts.push(placeholderBlock(typeLabel(work, lang)))
  return parts.filter(Boolean).join('\n')
}

function header(ctx, lang, paths, navKey) {
  const t = T[lang]
  const initial = (ctx.site.initial || ctx.site.name || 'P').slice(0, 2).toUpperCase()
  return `<header class="hdr" data-hdr>
  <div class="wrap hdr__in">
    <a class="brand" href="${ctx.base}${lang === 'de' ? '' : 'en/'}">
      <span class="brand__mark">${esc(initial)}</span>
      <span class="brand__name">${esc(ctx.site.name)}</span>
    </a>
    <nav class="nav" id="site-nav" aria-label="${esc(t.menu)}">
      <span class="nav__ink" aria-hidden="true"></span>
      ${['home', 'works', 'about', 'contact']
        .map((key) => {
          const m = {
            home: lang === 'de' ? '' : 'en/',
            works: lang === 'de' ? 'arbeiten/' : 'en/work/',
            about: lang === 'de' ? 'ueber-mich/' : 'en/about/',
            contact: lang === 'de' ? 'kontakt/' : 'en/contact/',
          }
          return `<a class="nav__a" href="${ctx.base}${m[key]}"${navKey === key ? ' aria-current="page"' : ''}>${esc(
            t.nav[key]
          )}</a>`
        })
        .join('\n      ')}
    </nav>
    <div class="hdr__act">
      <div class="lang" role="group" aria-label="${esc(t.language)}">
        <a class="lang__a${lang === 'de' ? ' is-on' : ''}" href="${ctx.base}${paths.current.de}" hreflang="de">DE</a>
        <span class="lang__sep" aria-hidden="true">/</span>
        <a class="lang__a${lang === 'en' ? ' is-on' : ''}" href="${ctx.base}${paths.current.en}" hreflang="en">EN</a>
      </div>
      <button class="burger" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="${esc(t.menu)}">
        <span></span><span></span>
      </button>
    </div>
  </div>
</header>`
}

function hintBand(ctx, lang) {
  const t = T[lang]
  if (!t.hintBody) return ''
  return `<section class="hint" aria-labelledby="hint-title">
  <div class="wrap">
    <div class="hint__box">
      <div class="hint__l">
        <p class="eyebrow">${esc(t.hintEyebrow)}</p>
        <h2 class="hint__t" id="hint-title">${headline(t.hintTitle)}</h2>
        <p class="hint__note">${esc(t.hintNote)}</p>
      </div>
      <div class="hint__r">
        <p class="hint__p">${esc(t.hintBody)}</p>
        ${
          t.hintMeta?.length
            ? `<dl class="hint__meta">${t.hintMeta
                .map(
                  ([k, v]) =>
                    `<div class="hint__meta-row"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`
                )
                .join('')}</dl>`
            : ''
        }
      </div>
    </div>
  </div>
</section>`
}

function footer(ctx, lang) {
  const t = T[lang]
  const y = new Date().getFullYear()
  const socials = [
    ['Discord', ctx.site.discord, ''],
    ['E-Mail', ctx.site.email, `mailto:${ctx.site.email}`],
    ['YouTube', ctx.site.youtube, ctx.site.youtube],
  ].filter(([, value]) => value)

  return `<footer class="ftr">
  <div class="wrap">
    <div class="ftr__top">
      <div class="ftr__brand">
        <p class="eyebrow">${esc(ctx.site.rolle[lang] || '')}</p>
        <p class="ftr__big">${esc(ctx.site.name)}</p>
        ${ctx.site.tagline ? `<p class="ftr__tag">${esc(ctx.site.tagline[lang] || '')}</p>` : ''}
      </div>
      <div class="ftr__cols">
        <div class="ftr__col">
          <h3>${esc(t.index)}</h3>
          <ul>
            <li><a href="${ctx.base}${lang === 'de' ? 'arbeiten/' : 'en/work/'}">${esc(t.nav.works)}</a></li>
            <li><a href="${ctx.base}${lang === 'de' ? 'ueber-mich/' : 'en/about/'}">${esc(t.nav.about)}</a></li>
            <li><a href="${ctx.base}${lang === 'de' ? 'kontakt/' : 'en/contact/'}">${esc(t.nav.contact)}</a></li>
          </ul>
        </div>
        <div class="ftr__col">
          <h3>${esc(t.contact)}</h3>
          <ul>
            ${socials
              .map(([label, value, href]) =>
                href
                  ? `<li><a href="${esc(href)}"${href.startsWith('mailto') ? '' : ' target="_blank" rel="noopener"'}>${esc(
                      label
                    )}</a></li>`
                  : `<li><span class="ftr__static">${esc(value)}</span></li>`
              )
              .join('')}
          </ul>
        </div>
      </div>
    </div>
    <div class="ftr__bot">
      <span>© ${y} ${esc(ctx.site.name)}</span>
      <span class="ftr__legal">
        <a href="${ctx.base}${lang === 'de' ? 'datenschutz/' : 'en/privacy/'}">${esc(t.privacy)}</a>
      </span>
    </div>
  </div>
</footer>`
}

function page(ctx, { lang, title, description, body, paths, navKey, bodyClass = '', ogImage = null, noindex = false }) {
  const t = T[lang]
  const siteTitle = ctx.site.name || 'Portfolio'
  const fullTitle = title ? `${title} — ${siteTitle}` : siteTitle
  const initial = (ctx.site.initial || siteTitle || 'P').slice(0, 2).toUpperCase()
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: ctx.site.name,
    jobTitle: ctx.site.rolle[lang],
    url: ctx.base,
    sameAs: [ctx.site.youtube, ctx.site.github].filter(Boolean),
  }

  return `<!doctype html>
<html lang="${lang}" data-alt-de="${paths.current.de}" data-alt-en="${paths.current.en}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description || ctx.site.tagline[lang] || '')}">
<meta name="theme-color" content="#0A0B0D">
<meta name="color-scheme" content="dark">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<link rel="icon" href="${ctx.base}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${ctx.base}favicon.svg">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(siteTitle)}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description || ctx.site.tagline[lang] || '')}">
<meta property="og:locale" content="${lang === 'de' ? 'de_DE' : 'en_US'}">
${ogImage ? `<meta property="og:image" content="${ctx.base}media/${ogImage}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/src/styles/main.css">
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body class="lang-${lang} ${bodyClass}">
<a class="skip" href="#main">${esc(t.skip)}</a>
${header(ctx, lang, paths, navKey)}
<main id="main">
${body}
</main>
${hintBand(ctx, lang)}
${footer(ctx, lang)}
<script type="module" src="/src/js/main.js"></script>
</body>
</html>
`
}

/* ------------------------------------------------------------------ */
/* page bodies                                                         */
/* ------------------------------------------------------------------ */

/* Hamburg silhouette, drawn simple on purpose — it reads as a city, not a logo. */
function skyline() {
  return `<svg class="hero__sky" viewBox="0 0 1440 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
  <g fill="currentColor">
    <rect x="0" y="176" width="58" height="84"/>
    <rect x="58" y="160" width="46" height="100"/>
    <polygon points="58,160 81,146 104,160"/>
    <rect x="104" y="188" width="40" height="72"/>
    <rect x="150" y="206" width="120" height="54"/>
    <rect x="158" y="196" width="18" height="14"/>
    <rect x="188" y="196" width="18" height="14"/>
    <rect x="218" y="196" width="18" height="14"/>
    <rect x="288" y="150" width="34" height="110"/>
    <rect x="296" y="104" width="18" height="50"/>
    <polygon points="305,44 313,104 297,104"/>
    <rect x="303" y="28" width="4" height="18"/>
    <rect x="356" y="72" width="9" height="188"/>
    <rect x="347" y="98" width="27" height="26"/>
    <rect x="358" y="20" width="3" height="52"/>
    <rect x="392" y="146" width="76" height="114"/>
    <rect x="468" y="168" width="38" height="92"/>
    <rect x="506" y="128" width="54" height="132"/>
    <rect x="512" y="114" width="30" height="16"/>
    <rect x="584" y="196" width="248" height="64"/>
    <path d="M584 196C604 156 616 150 634 168c18 18 30-18 50-10s32 38 52 18 32-34 52-16 32 8 44 36z"/>
    <rect x="852" y="158" width="70" height="102"/>
    <rect x="922" y="176" width="44" height="84"/>
    <rect x="966" y="164" width="30" height="96"/>
    <rect x="1000" y="146" width="336" height="5"/>
    <rect x="1062" y="94" width="10" height="166"/>
    <rect x="1218" y="94" width="10" height="166"/>
    <rect x="1230" y="186" width="96" height="74"/>
    <rect x="1336" y="116" width="6" height="144"/>
    <rect x="1338" y="116" width="72" height="4"/>
    <rect x="1382" y="120" width="2" height="32"/>
    <rect x="1356" y="120" width="20" height="6"/>
  </g>
  <g fill="none" stroke="currentColor" stroke-width="2">
    <path d="M1067 98 1000 148M1067 98 1100 148M1067 98 1160 148M1067 98 1330 148M1223 98 1100 148M1223 98 1160 148"/>
  </g>
</svg>`
}

function hero(ctx, slots, lang, paths, data) {
  const t = T[lang]
  const media = assetOf(ctx, data.hero_bild)
  const title = slots.titel || (lang === 'de' ? 'Video.\nBild.\nHamburg.' : 'Video.\nImage.\nHamburg.')
  const sub = slots.untertitel || ''
  return `<section class="hero">
  <div class="hero__bg" aria-hidden="true">
    ${media ? `<div class="hero__media">${imgTag(ctx, media, { alt: '', sizes: '100vw', eager: true, className: 'hero__img' })}</div>` : ''}
    <span class="hero__light hero__light--l"></span>
    <span class="hero__light hero__light--r"></span>
    ${skyline()}
    <span class="hero__battenburg"></span>
    <span class="hero__fade"></span>
  </div>
  <div class="wrap hero__in">
    <p class="eyebrow">${esc(slots.eyebrow || 'Portfolio')}</p>
    <h1 class="hero__t">${headline(title)}</h1>
    ${sub ? `<p class="hero__s">${esc(sub)}</p>` : ''}
    <div class="hero__b">
      <a class="btn btn--primary" href="${ctx.base}${lang === 'de' ? 'arbeiten/' : 'en/work/'}">${PLAY}${esc(
    lang === 'de' ? 'Arbeiten ansehen' : 'See the work'
  )}</a>
      <a class="btn" href="${ctx.base}${lang === 'de' ? 'kontakt/' : 'en/contact/'}">${esc(t.contact)} ${ARROW}</a>
    </div>
  </div>
  <div class="hero__foot wrap">
    <span class="hero__scroll">${esc(t.scroll)}</span>
    ${CHEVRON}
  </div>
</section>`
}

function sectionHead(eyebrow, title, right = '') {
  return `<div class="sec__head">
  <div class="sec__head-l">
    <p class="eyebrow">${esc(eyebrow)}</p>
    <h2 class="sec__t">${headline(title)}</h2>
  </div>
  ${right ? `<div class="sec__head-r">${right}</div>` : ''}
</div>`
}

function emptyState(ctx, lang) {
  const t = T[lang]
  return `<div class="empty">
  <p class="eyebrow">In Produktion</p>
  <h3 class="empty__t">${esc(t.emptyTitle)}</h3>
  <p class="empty__p">${esc(t.emptyText)}</p>
  <p class="empty__p">${esc(t.emptyCta)} <a class="link" href="${ctx.base}${lang === 'de' ? 'kontakt/' : 'en/contact/'}">${esc(
    t.contactCta
  )}</a></p>
</div>`
}

export function renderHome(ctx, lang, item, paths) {
  const t = T[lang]
  const slots = item.slots[lang]
  const featured = ctx.works.filter((w) => w.featured).slice(0, 6)
  const showcase = featured.length ? featured : ctx.works.slice(0, 6)

  const facts = [
    ctx.site.kosten ? [t.kosten, ctx.site.kosten[lang]] : null,
    ctx.site.standort ? [t.standort, ctx.site.standort[lang]] : null,
    ctx.site.schwerpunkte && ctx.site.schwerpunkte[lang] && ctx.site.schwerpunkte[lang].length ? [t.schwerpunkte, ctx.site.schwerpunkte[lang].join(' · ')] : null,
  ].filter(Boolean)

  const intro = `<section class="sec" id="profil">
  <div class="wrap">
    ${sectionHead(
      slots.intro_eyebrow || (lang === 'de' ? 'Profil' : 'Profile'),
      slots.intro_titel || (lang === 'de' ? 'Wer hier arbeitet' : 'Who is behind this')
    )}
    <div class="split">
      <div class="prose prose--lead">${md(slots.intro || slots.body || '', ctx)}</div>
      ${
        facts.length
          ? `<aside class="facts">
        <dl class="facts__list">
          ${facts
            .map(
              ([label, value]) =>
                `<div class="facts__row"><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`
            )
            .join('')}
        </dl>
      </aside>`
          : ''
      }
    </div>
  </div>
</section>`

  const worksSection = `<section class="sec sec--works">
  <div class="wrap">
    ${sectionHead(
      t.worksEyebrow,
      slots.arbeiten_titel || t.worksTitle,
      `<a class="link-arrow" href="${ctx.base}${lang === 'de' ? 'arbeiten/' : 'en/work/'}">${esc(t.allWorks)} ${ARROW}</a>`
    )}
    ${
      showcase.length
        ? `<div class="wgrid" data-featured>${showcase
            .map((w, i) => card(ctx, w, lang, i, i === 0 && showcase.length >= 3))
            .join('\n')}</div>`
        : emptyState(ctx, lang)
    }
  </div>
</section>`

  const baWork = ctx.works.find((w) => w.before && w.after)
  const baSection = baWork
    ? `<section class="sec">
  <div class="wrap">
    ${sectionHead(slots.ba_eyebrow || (lang === 'de' ? 'Vorher / Nachher' : 'Before / After'), slots.ba_titel || (lang === 'de' ? 'Der Unterschied' : 'The difference'))}
    ${beforeAfter(ctx, baWork, lang)}
    <p class="sec__fine">${esc(t.baHint)}</p>
  </div>
</section>`
    : ''

  const cta = `<section class="cta">
  <div class="wrap cta__in">
    <p class="eyebrow">${esc(t.contact)}</p>
    <h2 class="cta__t">${headline(slots.cta_titel || (lang === 'de' ? 'Reden wir.' : "Let's talk."))}</h2>
    ${slots.cta_text ? `<p class="cta__p">${esc(slots.cta_text)}</p>` : ''}
    <a class="btn btn--primary btn--lg" href="${ctx.base}${lang === 'de' ? 'kontakt/' : 'en/contact/'}">${esc(
    t.contactCta
  )} ${ARROW}</a>
  </div>
</section>`

  return page(ctx, {
    lang,
    title: '',
    description: slots.untertitel || '',
    body: [hero(ctx, slots, lang, paths, item.data), intro, worksSection, baSection, cta].join('\n'),
    paths,
    navKey: 'home',
    bodyClass: 'page-home',
    ogImage: assetOf(ctx, item.data.hero_bild)?.large || null,
  })
}

export function renderWorks(ctx, lang, item, paths) {
  const t = T[lang]
  const slots = item.slots[lang]
  const all = ctx.works
  const types = [...new Set(all.map((w) => w.typ))]

  const chips = types.length > 1
    ? `<div class="chips" role="group" aria-label="${esc(t.filterAll)}">
      <button class="chip is-on" type="button" data-filter="all">${esc(t.filterAll)}</button>
      ${types.map((ty) => `<button class="chip" type="button" data-filter="${esc(ty)}">${esc(t.types[ty] || ty)}</button>`).join('\n      ')}
    </div>`
    : ''

  const head = `<section class="page-head">
  <div class="wrap">
    <p class="eyebrow">${esc(slots.eyebrow || t.allWorksEyebrow)}</p>
    <h1 class="page-head__t">${headline(slots.titel || t.worksTitle)}</h1>
    ${slots.lead ? `<p class="page-head__lead">${esc(slots.lead)}</p>` : ''}
    ${chips}
  </div>
</section>`

  const grid = all.length
    ? `<section class="sec sec--flush">
  <div class="wrap">
    <div class="wgrid" data-filter-target>${all
      .map((w, i) => card(ctx, w, lang, i, i === 0 && all.length >= 3))
      .join('\n')}</div>
    <p class="sec__fine is-hidden" data-filter-empty>${esc(t.emptyText)}</p>
  </div>
</section>`
    : `<section class="sec sec--flush"><div class="wrap">${emptyState(ctx, lang)}</div></section>`

  return page(ctx, {
    lang,
    title: slots.titel || t.worksTitle,
    description: slots.lead || '',
    body: head + grid,
    paths,
    navKey: 'works',
    bodyClass: 'page-works',
  })
}

export function renderWork(ctx, lang, work, neighbours, paths) {
  const t = T[lang]
  const meta = [
    work.jahr ? [t.year, work.jahr] : null,
    [t.type, typeLabel(work, lang)],
    work.tools ? [t.tools, work.tools] : null,
    work.client ? [t.client, work.client] : null,
    work.duration ? [t.duration, work.duration] : null,
  ].filter(Boolean)

  const body = `<article class="work">
  <div class="wrap">
    <a class="back" href="${ctx.base}${lang === 'de' ? 'arbeiten/' : 'en/work/'}">${ARROW} ${esc(t.back)}</a>
    <header class="work__head">
      <p class="eyebrow">${esc(typeLabel(work, lang))}${work.jahr ? ` — ${esc(work.jahr)}` : ''}</p>
      <h1 class="work__t">${esc(work.title[lang])}</h1>
      ${work.lead[lang] ? `<p class="work__lead">${esc(work.lead[lang])}</p>` : ''}
    </header>
    <div class="work__media">${workMedia(ctx, work, lang)}</div>
    <div class="work__grid">
      <div class="prose">${md(work.body[lang], ctx)}</div>
      <aside class="work__aside">
        <dl class="facts__list">
          ${meta.map(([k, v]) => `<div class="facts__row"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
        </dl>
      </aside>
    </div>
    ${
      neighbours.prev || neighbours.next
        ? `<nav class="work__nav">
      ${neighbours.prev ? `<a class="work__nav-a" href="${ctx.base}${neighbours.prev.paths[lang]}"><span>${esc(t.prev)}</span><strong>${esc(neighbours.prev.title[lang])}</strong></a>` : '<span></span>'}
      ${neighbours.next ? `<a class="work__nav-a work__nav-a--r" href="${ctx.base}${neighbours.next.paths[lang]}"><span>${esc(t.next)}</span><strong>${esc(neighbours.next.title[lang])}</strong></a>` : '<span></span>'}
    </nav>`
        : ''
    }
  </div>
</article>`

  return page(ctx, {
    lang,
    title: work.title[lang],
    description: work.lead[lang] || work.title[lang],
    body,
    paths,
    navKey: 'works',
    bodyClass: 'page-work',
    ogImage: assetOf(ctx, work.cover)?.large || null,
  })
}

export function renderAbout(ctx, lang, item, paths) {
  const t = T[lang]
  const slots = item.slots[lang]
  const portrait = assetOf(ctx, item.data.portrait)

  const body = `<section class="page-head">
  <div class="wrap">
    <p class="eyebrow">${esc(slots.eyebrow || (lang === 'de' ? 'Über mich' : 'About'))}</p>
    <h1 class="page-head__t">${headline(slots.titel || (lang === 'de' ? 'Über mich' : 'About me'))}</h1>
    ${slots.lead ? `<p class="page-head__lead">${esc(slots.lead)}</p>` : ''}
  </div>
</section>
<section class="sec sec--flush">
  <div class="wrap">
    <div class="about">
      <div class="about__col">
        ${slots.werdegang ? `<div class="block"><h2 class="block__t">${esc(lang === 'de' ? 'Werdegang' : 'Background')}</h2><div class="prose">${md(slots.werdegang, ctx)}</div></div>` : ''}
        ${slots.werkzeug ? `<div class="block"><h2 class="block__t">${esc(lang === 'de' ? 'Werkzeug' : 'Toolkit')}</h2><div class="prose">${md(slots.werkzeug, ctx)}</div></div>` : ''}
        ${slots.warum ? `<div class="block"><h2 class="block__t">${esc(lang === 'de' ? 'Warum Hamburg' : 'Why Hamburg')}</h2><div class="prose">${md(slots.warum, ctx)}</div></div>` : ''}
        ${!slots.werdegang && !slots.werkzeug && !slots.warum ? `<div class="prose">${md(slots.intro || slots.body || '', ctx)}</div>` : ''}
      </div>
      ${
        portrait
          ? `<aside class="about__aside"><figure class="fig fig--portrait">${imgTag(ctx, portrait, { alt: ctx.site.name, sizes: '(max-width: 900px) 100vw, 380px', eager: true })}</figure></aside>`
          : ''
      }
    </div>
  </div>
</section>`

  return page(ctx, {
    lang,
    title: slots.titel || (lang === 'de' ? 'Über mich' : 'About'),
    description: slots.lead || '',
    body,
    paths,
    navKey: 'about',
    bodyClass: 'page-about',
  })
}

export function renderContact(ctx, lang, item, paths) {
  const t = T[lang]
  const slots = item.slots[lang]
  const rows = [
    ctx.site.email ? ['E-Mail', ctx.site.email, `mailto:${ctx.site.email}`] : null,
    ctx.site.discord ? ['Discord', ctx.site.discord, null] : null,
    ctx.site.youtube ? ['YouTube', ctx.site.youtube, ctx.site.youtube] : null,
    ctx.site.github ? ['GitHub', ctx.site.github, ctx.site.github] : null,
  ].filter(Boolean)

  const body = `<section class="page-head">
  <div class="wrap">
    <p class="eyebrow">${esc(slots.eyebrow || t.contact)}</p>
    <h1 class="page-head__t">${headline(slots.titel || (lang === 'de' ? 'Kontakt' : 'Contact'))}</h1>
    ${slots.lead ? `<p class="page-head__lead">${esc(slots.lead)}</p>` : ''}
  </div>
</section>
<section class="sec sec--flush">
  <div class="wrap">
    <ul class="contact">
      ${rows
        .map(
          ([label, value, href]) => `<li class="contact__row">
        <span class="contact__label">${esc(label)}</span>
        <span class="contact__value">${href ? `<a href="${esc(href)}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${esc(value)}</a>` : esc(value)}</span>
        <button class="contact__copy" type="button" data-copy="${esc(value)}" aria-label="${esc(t.copy)}">${esc(t.copy)}</button>
      </li>`
        )
        .join('\n      ')}
    </ul>
    ${slots.body || slots.intro ? `<div class="prose prose--contact">${md(slots.body || slots.intro, ctx)}</div>` : ''}
  </div>
</section>`

  return page(ctx, {
    lang,
    title: slots.titel || t.contact,
    description: slots.lead || '',
    body,
    paths,
    navKey: 'contact',
    bodyClass: 'page-contact',
  })
}

export function renderLegal(ctx, lang, item, paths, navKey) {
  const slots = item.slots[lang]
  const body = `<section class="page-head">
  <div class="wrap">
    <p class="eyebrow">${esc(lang === 'de' ? 'Rechtliches' : 'Legal')}</p>
    <h1 class="page-head__t">${headline(slots.titel || item.data.titel || '')}</h1>
  </div>
</section>
<section class="sec sec--flush">
  <div class="wrap">
    <div class="prose prose--legal">${md(slots.body || slots.intro || '', ctx)}</div>
  </div>
</section>`

  return page(ctx, {
    lang,
    title: slots.titel || '',
    description: '',
    body,
    paths,
    navKey,
    bodyClass: 'page-legal',
    noindex: false,
  })
}

export function render404(ctx, lang, paths) {
  const t = T[lang]
  const body = `<section class="page-head page-head--404">
  <div class="wrap">
    <p class="eyebrow">404</p>
    <h1 class="page-head__t">${esc(t.notFoundTitle)}</h1>
    <p class="page-head__lead">${esc(t.notFoundText)}</p>
    <p><a class="btn btn--primary" href="${ctx.base}${lang === 'de' ? '' : 'en/'}">${esc(t.nav.home)} ${ARROW}</a></p>
  </div>
</section>`

  return page(ctx, {
    lang,
    title: t.pageNotFound,
    description: '',
    body,
    paths,
    navKey: '',
    bodyClass: 'page-404',
    noindex: true,
  })
}
