const $ = (sel, root = document) => root.querySelector(sel)
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)]

/* ---------------------------------------------------------------- */
/* navigation                                                        */
/* ---------------------------------------------------------------- */

const nav = $('#site-nav')
const ink = nav?.querySelector('.nav__ink')
const navItems = nav ? [...nav.querySelectorAll('.nav__a')] : []
const activeItem = navItems.find((a) => a.getAttribute('aria-current') === 'page')

if (nav && ink && navItems.length) {
  let current = activeItem || null

  const place = (el) => {
    if (!el) {
      ink.style.width = '0px'
      ink.style.opacity = '0'
      return
    }
    ink.style.width = `${el.offsetWidth}px`
    ink.style.transform = `translateX(${el.offsetLeft}px)`
    ink.style.opacity = '1'
  }

  const goTo = (el) => {
    current = el
    place(el)
  }

  navItems.forEach((item) => {
    item.addEventListener('mouseenter', () => goTo(item))
    item.addEventListener('focus', () => goTo(item))
  })

  nav.addEventListener('mouseleave', () => {
    current = activeItem || null
    place(activeItem)
  })

  nav.addEventListener('focusout', (e) => {
    if (!nav.contains(e.relatedTarget)) {
      current = activeItem || null
      place(activeItem)
    }
  })

  window.addEventListener('resize', () => place(current))

  // fonts shift widths after load
  document.fonts?.ready.then(() => place(current))
  place(activeItem)
}

/* ---------------------------------------------------------------- */
/* header state                                                      */
/* ---------------------------------------------------------------- */

const hdr = $('[data-hdr]')
if (hdr) {
  const sync = () => hdr.classList.toggle('is-stuck', window.scrollY > 8)
  sync()
  window.addEventListener('scroll', sync, { passive: true })
}

const burger = $('.burger')

if (burger) {
  const close = () => {
    document.body.classList.remove('nav-open')
    burger.setAttribute('aria-expanded', 'false')
  }
  burger.addEventListener('click', () => {
    const open = document.body.classList.toggle('nav-open')
    burger.setAttribute('aria-expanded', String(open))
  })
  $$('.nav__a').forEach((a) => a.addEventListener('click', close))
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close()
  })
  window.addEventListener('resize', () => {
    if (window.innerWidth > 860) close()
  })
}

/* ---------------------------------------------------------------- */
/* before / after                                                    */
/* ---------------------------------------------------------------- */

$$('[data-ba]').forEach((root) => {
  const frame = $('.ba__frame', root)
  const range = $('.ba__range', root)
  if (!frame || !range) return
  const apply = () => {
    frame.style.setProperty('--pos', `${range.value}%`)
  }
  range.addEventListener('input', apply)
  apply()
})

/* ---------------------------------------------------------------- */
/* video facade                                                      */
/* ---------------------------------------------------------------- */

$$('.facade[data-video]').forEach((facade) => {
  $('.facade__btn', facade)?.addEventListener('click', () => {
    const id = facade.dataset.video
    if (!id) return
    const iframe = document.createElement('iframe')
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&modestbranding=1`
    iframe.title = facade.dataset.title || 'Video'
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'
    iframe.allowFullscreen = true
    iframe.setAttribute('loading', 'lazy')
    facade.replaceChildren(iframe)
  })
})

/* ---------------------------------------------------------------- */
/* lightbox                                                          */
/* ---------------------------------------------------------------- */

const items = $$('[data-lightbox]')
if (items.length) {
  const box = document.createElement('div')
  box.className = 'lb'
  box.setAttribute('role', 'dialog')
  box.setAttribute('aria-modal', 'true')
  box.innerHTML = `<button class="lb__close" type="button" aria-label="Schliessen / Close">
      <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
    </button>
    <img alt="">
    <p class="lb__cap"></p>`

  document.body.appendChild(box)
  const img = $('img', box)
  const cap = $('.lb__cap', box)
  const closeBtn = $('.lb__close', box)
  let opener = null

  const close = () => {
    box.classList.remove('is-open')
    document.body.classList.remove('nav-open')
    opener?.focus?.()
    opener = null
  }

  const open = (link) => {
    opener = link
    img.src = link.getAttribute('href')
    img.alt = link.dataset.caption || ''
    cap.textContent = link.dataset.caption || ''
    box.classList.add('is-open')
    closeBtn.focus()
  }

  items.forEach((link) =>
    link.addEventListener('click', (e) => {
      e.preventDefault()
      open(link)
    })
  )

  closeBtn.addEventListener('click', close)
  box.addEventListener('click', (e) => {
    if (e.target === box) close()
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && box.classList.contains('is-open')) close()
  })
}

/* ---------------------------------------------------------------- */
/* filters                                                           */
/* ---------------------------------------------------------------- */

const chips = $$('.chip')
const grid = $('[data-filter-target]')
if (chips.length && grid) {
  const cards = $$('.card', grid)
  const empty = $('[data-filter-empty]')
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => c.classList.toggle('is-on', c === chip))
      const filter = chip.dataset.filter
      let visible = 0
      cards.forEach((card) => {
        const match = filter === 'all' || card.dataset.type === filter
        card.classList.toggle('is-hidden', !match)
        if (match) visible++
      })
      if (empty) empty.classList.toggle('is-hidden', visible > 0)
    })
  })
}

/* ---------------------------------------------------------------- */
/* copy to clipboard                                                 */
/* ---------------------------------------------------------------- */

$$('[data-copy]').forEach((btn) => {
  const label = btn.textContent
  btn.addEventListener('click', async () => {
    const value = btn.dataset.copy
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = value
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    }
    btn.classList.add('is-done')
    btn.textContent = '✓'
    setTimeout(() => {
      btn.classList.remove('is-done')
      btn.textContent = label
    }, 1400)
  })
})
