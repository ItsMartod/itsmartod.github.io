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
/* scroll reveal                                                     */
/* ---------------------------------------------------------------- */

const revealItems = $$('[data-reveal]')
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

if (revealItems.length && !reduceMotion && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-in')
        io.unobserve(entry.target)
      })
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
  )
  revealItems.forEach((el) => io.observe(el))
} else {
  revealItems.forEach((el) => el.classList.add('is-in'))
}

/* ---------------------------------------------------------------- */
/* hero: sky drifts slower than the page                             */
/* ---------------------------------------------------------------- */

const hero = $('.hero')
const sky = hero?.querySelector('.hero__sky')

if (hero && sky && !reduceMotion) {
  let ticking = false
  const shift = () => {
    const rect = hero.getBoundingClientRect()
    if (rect.bottom > 0) {
      sky.style.setProperty('--sky-y', `${Math.min(rect.top * 0.18, 40)}px`)
    }
    ticking = false
  }
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(shift)
      }
    },
    { passive: true }
  )
  shift()
}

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
    <div class="lb__bar">
      <p class="lb__cap"></p>
      <a class="lb__dl" download hidden>
        <svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.8v8.4M4.6 7 8 10.4 11.4 7M2.5 13.4h11" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>
        <span></span>
      </a>
    </div>`

  document.body.appendChild(box)
  const img = $('img', box)
  const cap = $('.lb__cap', box)
  const dl = $('.lb__dl', box)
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
    if (link.dataset.download) {
      dl.href = link.dataset.download
      dl.hidden = false
      $('span', dl).textContent = link.dataset.downloadLabel || 'Download'
    } else {
      dl.hidden = true
      dl.removeAttribute('href')
    }
    box.classList.add('is-open')
    document.body.classList.add('nav-open')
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
