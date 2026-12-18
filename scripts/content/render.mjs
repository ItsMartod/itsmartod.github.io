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
const DOWNLOAD =
  '<svg class="i" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 1.8v8.4M4.6 7 8 10.4 11.4 7M2.5 13.4h11" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>'
const EXPAND =
  '<svg class="i" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M6 2H2v4M10 2h4v4M6 14H2v-4M10 14h4v-4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>'

const T = {
  de: {
    nav: { home: 'Start', gallery: 'Galerie', about: 'Über mich', contact: 'Kontakt' },
    skip: 'Zum Inhalt springen',
    menu: 'Menü',
    close: 'Schließen',
    language: 'Sprache',
    scroll: 'Scrollen',
    view: 'Ansehen',
    index: 'Index',
    contact: 'Kontakt',
    contactCta: 'Schreib mir auf Discord',
    galleryCta: 'Zur Galerie',
    privacy: 'Datenschutz',
    copy: 'Kopieren',
    copied: 'Kopiert',
    rolle: 'Rolle',
    standort: 'Standort',
    kosten: 'Kosten',
    verfuegbar: 'Verfügbar für',
    sprachen: 'Sprachen',
    werkzeug: 'Werkzeug',
    erfahrung: 'Erfahrung',
    schwerpunkte: 'Schwerpunkte',
    fanNote: 'Fan-Projekt · unbezahlt',
    wasEyebrow: 'Schwerpunkte',
    wasTitel: 'Was ich mache',
    wasFallback:
      '- **Videoschnitt** — Material sichten, auf Musik schneiden, Farbe und Ton so, dass es zusammenpasst.\n- **Bildbearbeitung** — Screenshots aufräumen, Licht setzen, Kontraste, Details.\n- **Thumbnails** — Titelbilder, die auch klein noch lesbar sind.',
    galEyebrow: 'Galerie',
    galTitel: 'Bilder',
    galLead: 'Screenshots, Bearbeitungen und Ausschnitte aus Emergency Hamburg. Alles kostenlos herunterladbar.',
    galEmptyTitel: 'Noch keine Bilder',
    galEmptyText: 'Noch nichts da. Schau bald wieder vorbei.',
    galHint: 'Klick zum Vergrößern',
    galNote: 'Alles kostenlos. Kein Konto, keine Anmeldung, keine Bedingungen.',
    download: 'Herunterladen',
    countOne: 'Bild',
    countMany: 'Bilder',
    legalTitle: 'Rechtliches',
    rights:
      'Emergency Hamburg ist ein Spiel von Elbside Studios. Alle Rechte an Spiel, Name und Inhalten liegen bei Elbside Studios. Diese Seite ist ein privates Fan-Projekt: unbezahlt, ohne Auftrag und ohne offizielle Verbindung.',
    downloadsNote:
      'Alle Bilder auf dieser Seite sind kostenlos herunterladbar und dürfen für eigene Projekte genutzt werden. Die Rechte am Spiel selbst bleiben bei Elbside Studios.',
    madeWith:
      'Das Design ist an den offiziellen Emergency-Hamburg-Auftritt von Elbside Studios angelehnt. Diese Seite wurde mit Hilfe von KI gebaut.',
    copyright: '© {year} {name}. Alle Rechte vorbehalten.',
    notFoundTitle: 'Seite nicht gefunden',
    notFoundText: 'Diese Adresse gibt es nicht. Zurück zur Startseite.',
    pageNotFound: 'Nicht gefunden',
  },
  en: {
    nav: { home: 'Home', gallery: 'Gallery', about: 'About', contact: 'Contact' },
    skip: 'Skip to content',
    menu: 'Menu',
    close: 'Close',
    language: 'Language',
    scroll: 'Scroll',
    view: 'View',
    index: 'Index',
    contact: 'Contact',
    contactCta: 'Message me on Discord',
    galleryCta: 'Open the gallery',
    privacy: 'Privacy',
    copy: 'Copy',
    copied: 'Copied',
    rolle: 'Role',
    standort: 'Based in',
    kosten: 'Cost',
    verfuegbar: 'Available for',
    sprachen: 'Languages',
    werkzeug: 'Tools',
    erfahrung: 'Experience',
    schwerpunkte: 'Focus',
    fanNote: 'Fan project · unpaid',
    wasEyebrow: 'Focus',
    wasTitel: 'What I do',
    wasFallback:
      '- **Video editing** — watch the footage, cut to music, colour and sound so it holds together.\n- **Image work** — clean up screenshots, set light, contrast, detail.\n- **Thumbnails** — title images that still read at small size.',
    galEyebrow: 'Gallery',
    galTitel: 'Images',
    galLead: 'Screenshots, edits and crops from Emergency Hamburg. Everything free to download.',
    galEmptyTitel: 'No images yet',
    galEmptyText: 'Nothing here yet. Check back soon.',
    galHint: 'Click to enlarge',
    galNote: 'All free. No account, no sign-up, no conditions.',
    download: 'Download',
    countOne: 'image',
    countMany: 'images',
    legalTitle: 'Legal',
    rights:
      'Emergency Hamburg is a game by Elbside Studios. All rights to the game, its name and its content remain with Elbside Studios. This site is a private fan project: unpaid, uncommissioned and without any official connection.',
    downloadsNote:
      'Every image on this site can be downloaded for free and used in your own projects. Rights to the game itself stay with Elbside Studios.',
    madeWith:
      'The design is inspired by the official Emergency Hamburg site by Elbside Studios. This page was built with help from AI.',
    copyright: '© {year} {name}. All rights reserved.',
    notFoundTitle: 'Page not found',
    notFoundText: 'That address does not exist. Back to the start page.',
    pageNotFound: 'Not found',
  },
}

/** `**WORD**` -> accent span. */
function inline(text = '') {
  return esc(text).replace(/\*\*(.+?)\*\*/g, '<em>$1</em>')
}

function headline(text) {
  return inline(text).replace(/\n/g, '<br>')
}

/** Markdown -> HTML, resolving note wiki-embeds to copied media. */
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

function assetOf(ctx, name) {
  if (!name) return null
  return ctx.media.get(String(name).trim().toLowerCase()) || null
}

function imgTag(ctx, asset, { alt = '', size = 'large', sizes = '100vw', eager = false, className = '' } = {}) {
  if (!asset) return ''
  const src = `${ctx.base}media/${asset[size] || asset.large}`
  const set =
    asset.kind === 'image' && asset.small !== asset.large && asset.smallWidth && asset.width
      ? ` srcset="${ctx.base}media/${asset.small} ${asset.smallWidth}w, ${ctx.base}media/${asset.large} ${asset.width}w"`
      : ''
  const dims = asset.width ? ` width="${asset.width}" height="${asset.height}"` : ''
  return `<img src="${src}"${set}${dims} sizes="${sizes}" alt="${esc(alt)}" class="${className}" ${
    eager ? 'fetchpriority="high"' : 'loading="lazy"'
  } decoding="async">`
}

/* ------------------------------------------------------------------ */
/* shell                                                               */
/* ------------------------------------------------------------------ */

function header(ctx, lang, paths, navKey) {
  const t = T[lang]
  const initial = (ctx.site.initial || ctx.site.name || 'P').slice(0, 2).toUpperCase()
  const links = {
    home: lang === 'de' ? '' : 'en/',
    gallery: lang === 'de' ? 'galerie/' : 'en/gallery/',
    about: lang === 'de' ? 'ueber-mich/' : 'en/about/',
    contact: lang === 'de' ? 'kontakt/' : 'en/contact/',
  }
  return `<header class="hdr" data-hdr>
  <div class="wrap hdr__in">
    <a class="brand" href="${ctx.base}${links.home}">
      <span class="brand__mark">${esc(initial)}</span>
      <span class="brand__name">${esc(ctx.site.name)}</span>
    </a>
    <nav class="nav" id="site-nav" aria-label="${esc(t.menu)}">
      <span class="nav__ink" aria-hidden="true"></span>
      ${['home', 'gallery', 'about', 'contact']
        .map(
          (key) =>
            `<a class="nav__a" href="${ctx.base}${links[key]}"${navKey === key ? ' aria-current="page"' : ''}>${esc(
              t.nav[key]
            )}</a>`
        )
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
            <li><a href="${ctx.base}${lang === 'de' ? 'galerie/' : 'en/gallery/'}">${esc(t.nav.gallery)}</a></li>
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
    <div class="ftr__legal">
      <p class="ftr__legal-h">${esc(t.legalTitle)}</p>
      <div class="ftr__legal-body">
        <p>${esc(t.rights)}</p>
        <p>${esc(t.downloadsNote)}</p>
        <p>${esc(t.madeWith)}</p>
      </div>
    </div>
    <div class="ftr__bot">
      <span>${esc(t.copyright.replace('{year}', String(y)).replace('{name}', ctx.site.name))}</span>
      <span class="ftr__links">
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
<script>document.documentElement.classList.add('js')</script>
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
${footer(ctx, lang)}
<script type="module" src="/src/js/main.js"></script>
</body>
</html>
`
}

/* ------------------------------------------------------------------ */
/* pieces                                                              */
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

function sectionHead(eyebrow, title, right = '') {
  return `<div class="sec__head">
  <div class="sec__head-l">
    <p class="eyebrow" data-reveal>${esc(eyebrow)}</p>
    <h2 class="sec__t" data-reveal style="--d:80ms">${headline(title)}</h2>
  </div>
  ${right ? `<div class="sec__head-r" data-reveal style="--d:160ms">${right}</div>` : ''}
</div>`
}

function hero(ctx, slots, lang, data) {
  const t = T[lang]
  const media = assetOf(ctx, data.hero_bild)
  const title = slots.titel || (lang === 'de' ? 'Video.\nBild.\nHamburg.' : 'Video.\nImage.\nHamburg.')
  const sub = slots.untertitel || ''
  const galleryHref = `${ctx.base}${lang === 'de' ? 'galerie/' : 'en/gallery/'}`
  const lines = title
    .split('\n')
    .map((line, i) => `<span class="hero__ln" style="--i:${i}"><span>${inline(line)}</span></span>`)
    .join('')

  return `<section class="hero">
  <div class="hero__bg" aria-hidden="true">
    ${media ? `<div class="hero__media">${imgTag(ctx, media, { alt: '', sizes: '100vw', eager: true, className: 'hero__img' })}</div>` : ''}
    <span class="hero__light hero__light--l"></span>
    <span class="hero__light hero__light--r"></span>
    ${skyline()}
    <span class="hero__beacon"></span>
    <span class="hero__battenburg"></span>
    <span class="hero__scan"></span>
    <span class="hero__fade"></span>
  </div>
  <div class="wrap hero__in">
    <p class="eyebrow hero__eyebrow">${esc(slots.eyebrow || 'Portfolio')}</p>
    <h1 class="hero__t">${lines}</h1>
    ${sub ? `<p class="hero__s">${esc(sub)}</p>` : ''}
    <div class="hero__b">
      <a class="btn btn--primary" href="${galleryHref}">${esc(t.galleryCta)} ${ARROW}</a>
      <a class="btn" href="${ctx.base}${lang === 'de' ? 'kontakt/' : 'en/contact/'}">${esc(t.contact)} ${ARROW}</a>
    </div>
  </div>
  <div class="hero__foot wrap">
    <span class="hero__scroll">${esc(t.scroll)}</span>
    ${CHEVRON}
  </div>
</section>`
}

/** Full-bleed ticker of gallery images. Decorative, duplicated for the loop. */
function marquee(ctx, lang) {
  const items = ctx.gallery.slice(0, 10)
  if (!items.length) return ''
  const set = (hidden) =>
    `<ul class="marq__set"${hidden ? ' aria-hidden="true"' : ''}>${items
      .map(
        (it) =>
          `<li class="marq__i">${imgTag(ctx, it.asset, {
            alt: '',
            size: 'small',
            sizes: '260px',
            className: 'marq__img',
          })}</li>`
      )
      .join('')}</ul>`
  return `<section class="marq" aria-label="${esc(
    lang === 'de' ? 'Bilder aus der Galerie' : 'Images from the gallery'
  )}">
  <div class="marq__track">${set(false)}${set(true)}</div>
</section>`
}

function idCard(ctx, lang) {
  const t = T[lang]
  const rows = [
    [t.standort, ctx.site.standort[lang]],
    [t.kosten, ctx.site.kosten[lang]],
    [t.schwerpunkte, (ctx.site.schwerpunkte[lang] || []).join(' · ')],
    [t.contact, ctx.site.discord],
  ].filter(([, value]) => value)

  return `<div class="idcard">
  <span class="idcard__rail" aria-hidden="true"></span>
  <div class="idcard__head">
    <span class="idcard__mark">${esc((ctx.site.initial || 'M').slice(0, 1))}</span>
    <span class="idcard__role">${esc(ctx.site.rolle[lang] || '')}</span>
  </div>
  <p class="idcard__name">${esc(ctx.site.name)}</p>
  <dl class="idcard__rows">
    ${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
  </dl>
  <p class="idcard__note">${esc(t.fanNote)}</p>
</div>`
}

function galleryItem(ctx, item, lang, index) {
  const t = T[lang]
  const a = item.asset
  const ar = a.width && a.height ? (a.width / a.height).toFixed(4) : ''
  return `<figure class="gitem" data-reveal style="--d:${Math.min(index, 9) * 55}ms">
  <a class="gitem__open" href="${ctx.base}media/${a.large}" data-lightbox data-caption="${esc(
    item.title
  )}" data-download-label="${esc(t.download)}"${a.download ? ` data-download="${ctx.base}downloads/${a.download}"` : ''} aria-label="${esc(
    item.title
  )} — ${esc(t.view)}"${ar ? ` style="--ar:${ar}"` : ''}>
    ${imgTag(ctx, a, {
      alt: item.title,
      size: 'small',
      sizes: '(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw',
      className: 'gitem__img',
    })}
    <span class="gitem__zoom" aria-hidden="true">${EXPAND}</span>
  </a>
  <figcaption class="gitem__cap">
    <span class="gitem__t">${esc(item.title)}</span>
    ${
      a.download
        ? `<a class="gitem__dl" href="${ctx.base}downloads/${a.download}" download>${DOWNLOAD}<span>${esc(
            t.download
          )}</span><small>${esc(item.extLabel)}${a.bytes ? ` · ${esc(item.sizeLabel)}` : ''}</small></a>`
        : ''
    }
  </figcaption>
</figure>`
}

/* ------------------------------------------------------------------ */
/* pages                                                               */
/* ------------------------------------------------------------------ */

export function renderHome(ctx, lang, item, paths) {
  const t = T[lang]
  const slots = item.slots[lang]

  const stats = (lang === 'de'
    ? [
        ['0 €', 'Kostenlos'],
        ['2026', 'Anfänger seit'],
        ['EH', 'Fokus'],
        ['Discord', 'dev.martod']
      ]
    : [
        ['0 €', 'Free of charge'],
        ['2026', 'Beginner since'],
        ['EH', 'Focus'],
        ['Discord', 'dev.martod']
      ])
    .map(
      ([value, label], i) =>
        `<div class="stat" data-reveal style="--d:${i * 70}ms"><span class="stat__v">${esc(
          value
        )}</span><span class="stat__k">${esc(label)}</span></div>`
    )
    .join('')

  const intro = `<section class="sec" id="profil">
  <div class="wrap">
    ${sectionHead(
      slots.intro_eyebrow || (lang === 'de' ? 'Auf einen Blick' : 'At a glance'),
      slots.intro_titel || (lang === 'de' ? 'Kurz zu mir' : 'Short version')
    )}
    <div class="stats">${stats}</div>
  </div>
</section>`

  const was = `<section class="sec sec--dark">
  <div class="wrap">
    ${sectionHead(
      slots.was_eyebrow || t.wasEyebrow,
      slots.was_titel || t.wasTitel,
      `<span class="sec__count">01 — 03</span>`
    )}
    <div class="steps prose" data-reveal>${md(slots.was || t.wasFallback, ctx)}</div>
  </div>
</section>`

  const cta = `<section class="cta">
  <div class="wrap cta__in">
    <p class="eyebrow" data-reveal>${esc(t.contact)}</p>
    <h2 class="cta__t" data-reveal style="--d:80ms">${headline(
      slots.cta_titel || (lang === 'de' ? 'Reden wir.' : "Let's talk.")
    )}</h2>
    ${slots.cta_text ? `<p class="cta__p" data-reveal style="--d:140ms">${esc(slots.cta_text)}</p>` : ''}
    <a class="btn btn--primary btn--lg" data-reveal style="--d:200ms" href="${ctx.base}${
      lang === 'de' ? 'kontakt/' : 'en/contact/'
    }">${esc(t.contactCta)} ${ARROW}</a>
  </div>
</section>`

  return page(ctx, {
    lang,
    title: '',
    description: slots.untertitel || '',
    body: [hero(ctx, slots, lang, item.data), marquee(ctx, lang), intro, was, cta].filter(Boolean).join('\n'),
    paths,
    navKey: 'home',
    bodyClass: 'page-home',
    ogImage: assetOf(ctx, item.data.hero_bild)?.large || null,
  })
}

export function renderGallery(ctx, lang, item, paths) {
  const t = T[lang]
  const slots = item.slots[lang]
  const all = ctx.gallery
  const count = `${all.length} ${all.length === 1 ? t.countOne : t.countMany}`

  const head = `<section class="page-head">
  <div class="wrap">
    <p class="eyebrow">${esc(slots.eyebrow || t.galEyebrow)}</p>
    <h1 class="page-head__t">${headline(slots.titel || t.galTitel)}</h1>
    ${slots.lead ? `<p class="page-head__lead">${esc(slots.lead)}</p>` : ''}
    ${all.length ? `<p class="page-head__meta">${esc(count)} · ${esc(t.galNote)}</p>` : ''}
  </div>
</section>`

  const grid = all.length
    ? `<section class="sec sec--flush">
  <div class="wrap">
    <div class="gal" data-gallery>${all.map((it, i) => galleryItem(ctx, it, lang, i)).join('\n')}</div>
    <p class="sec__fine">${esc(t.galHint)}</p>
  </div>
</section>`
    : `<section class="sec sec--flush">
  <div class="wrap">
    <div class="empty">
      <h2 class="empty__t">${esc(t.galEmptyTitel)}</h2>
      <p class="empty__p">${esc(t.galEmptyText)}</p>
    </div>
  </div>
</section>`

  return page(ctx, {
    lang,
    title: slots.titel || t.galTitel,
    description: slots.lead || t.galLead,
    body: head + grid,
    paths,
    navKey: 'gallery',
    bodyClass: 'page-gallery',
  })
}

export function renderAbout(ctx, lang, item, paths) {
  const t = T[lang]
  const slots = item.slots[lang]
  const portrait = assetOf(ctx, item.data.portrait)
  const pick = (key) => String(item.data[`${key}_${lang}`] ?? item.data[key] ?? '').trim()

  const facts = [
    [t.rolle, ctx.site.rolle[lang]],
    [t.standort, ctx.site.standort[lang]],
    [t.werkzeug, pick('werkzeug')],
    [t.erfahrung, pick('erfahrung')],
    [t.contact, ctx.site.discord],
  ].filter(([, value]) => value)

  const blocks = [
    ['werdegang', lang === 'de' ? 'Werdegang' : 'Background'],
    ['wie_ich_arbeite', lang === 'de' ? 'Wie ich arbeite' : 'How I work'],
    ['warum', lang === 'de' ? 'Warum Emergency Hamburg' : 'Why Emergency Hamburg'],
    ['grenzen', lang === 'de' ? 'Was ich nicht mache' : 'What I do not do'],
  ]
    .filter(([key]) => slots[key])
    .map(
      ([key, title]) =>
        `<div class="block" data-reveal><h2 class="block__t">${esc(title)}</h2><div class="prose">${md(
          slots[key],
          ctx
        )}</div></div>`
    )
    .join('')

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
      <div class="about__main">
        ${
          blocks ||
          `<div class="prose">${md(slots.intro || slots.body || '', ctx)}</div>`
        }
      </div>
      <aside class="about__aside">
        ${
          portrait
            ? `<figure class="fig fig--portrait" data-reveal>${imgTag(ctx, portrait, {
                alt: ctx.site.name,
                sizes: '(max-width: 900px) 100vw, 360px',
                eager: true,
              })}</figure>`
            : `<div class="mono" data-reveal><span class="mono__mark">${esc(
                (ctx.site.initial || 'M').slice(0, 1)
              )}</span><span class="mono__line">${esc(ctx.site.name)}</span></div>`
        }
        <dl class="facts" data-reveal style="--d:100ms">
          ${facts
            .map(([k, v]) => `<div class="facts__row"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)
            .join('')}
        </dl>
      </aside>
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
    <ul class="contact" data-reveal>
      ${rows
        .map(
          ([label, value, href]) => `<li class="contact__row">
        <span class="contact__label">${esc(label)}</span>
        <span class="contact__value">${
          href ? `<a href="${esc(href)}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${esc(value)}</a>` : esc(value)
        }</span>
        <button class="contact__copy" type="button" data-copy="${esc(value)}" aria-label="${esc(t.copy)}">${esc(
          t.copy
        )}</button>
      </li>`
        )
        .join('\n      ')}
    </ul>
    ${
      slots.body || slots.intro
        ? `<div class="prose prose--contact" data-reveal style="--d:120ms">${md(slots.body || slots.intro, ctx)}</div>`
        : ''
    }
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
