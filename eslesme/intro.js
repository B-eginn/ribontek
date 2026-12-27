// RibonTek · eslesme — only the homepage uses this optional sequence.
;(() => {
  'use strict'
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const visit = performance.getEntriesByType('navigation')[0]?.type
  const preview = new URLSearchParams(location.search).get('intro') === '1'
  if (motion.matches || location.hash || !Element.prototype.animate || visit === 'back_forward') return

  // A deliberate refresh replays the opening. Returning from a product page skips it.
  const key = 'ribontek:eslesme:intro'
  try {
    if (!preview && visit !== 'reload' && sessionStorage.getItem(key)) return
    if (!preview) sessionStorage.setItem(key, '1')
  } catch { /* Local file previews may disallow storage. */ }

  const intro = document.createElement('div')
  intro.id = 'rt-opening'
  // Follow the real seam in the original 1902 × 827 product photograph.
  const cut = 'C914 326 898 401 879 482S836 663 781 715Q750 744 710 753'
  const art = `
    <div class="rt-title"><span>Ribon</span><div class="rt-join"><b> ve </b><i><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M5 24h38M24 5v38"/></svg></i></div><span>etiket</span></div>
    <div class="rt-pair">
      <svg viewBox="0 0 1902 827">
        <defs>
          <clipPath id="rt-left"><path d="M962 0V224L950 251${cut}V827H0V0Z"/></clipPath>
          <clipPath id="rt-right"><path d="M1040 0V163Q998 184 952 251${cut}V827H1902V0Z"/></clipPath>
          <linearGradient id="rt-metal">
            <stop stop-color="#0b0a0c"/>
            <stop offset=".51" stop-color="#0d0d10"/>
            <stop offset=".82" stop-color="#252527"/>
            <stop offset=".95" stop-color="#383738"/>
            <stop offset="1" stop-color="#09090a"/>
          </linearGradient>
          <radialGradient id="rt-shadow">
            <stop stop-color="#241f1a" stop-opacity=".48"/>
            <stop offset="1" stop-color="#241f1a" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="rt-soft">
            <stop stop-color="white"/>
            <stop offset="1" stop-color="black"/>
          </linearGradient>
          <linearGradient id="rt-photo">
            <stop stop-color="black"/><stop offset=".04" stop-color="white"/>
            <stop offset=".91" stop-color="white"/><stop offset="1" stop-color="black"/>
          </linearGradient>
          <mask id="rt-edge" maskUnits="userSpaceOnUse" x="0" y="0" width="1902" height="827">
            <rect width="1902" height="827" fill="url(#rt-photo)"/>
          </mask>
          <mask id="rt-shade-l">
            <rect width="1902" height="716" fill="white"/>
            <rect y="716" width="590" height="111" fill="white"/>
            <rect x="590" y="716" width="120" height="111" fill="url(#rt-soft)"/>
          </mask>
          <mask id="rt-shade-r">
            <rect width="1902" height="755" fill="white"/>
            <rect x="798" y="755" width="1104" height="72" fill="white"/>
            <rect x="710" y="755" width="88" height="72" fill="url(#rt-soft)" transform="translate(1508 0) scale(-1 1)"/>
          </mask>
        </defs>
        <g class="rt-ribbon" mask="url(#rt-edge)">
          <ellipse cx="761" cy="713" rx="307" ry="58" fill="url(#rt-shadow)"/>
          <path d="M733 248H951V679Q950 716 740 716Z" fill="url(#rt-metal)"/>
          <image href="a/pair.webp" width="1902" height="827" clip-path="url(#rt-left)" mask="url(#rt-shade-l)"/>
        </g>
        <g class="rt-label" mask="url(#rt-edge)">
          <ellipse cx="911" cy="755" rx="287" ry="46" fill="url(#rt-shadow)"/>
          <image href="a/pair.webp" width="1902" height="827" clip-path="url(#rt-right)" mask="url(#rt-shade-r)"/>
        </g>
        <image class="rt-together" mask="url(#rt-edge)" href="a/pair.webp" width="1902" height="827"/>
      </svg>
    </div>`
  intro.innerHTML = `<div class="rt-art" aria-hidden="true">${art}</div>
    <button class="rt-skip" type="button" aria-label="Açılışı geç">Atla
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m4 3 5 5-5 5M12 3v10"/></svg>
    </button>`

  if (!window.AbortController || !motion.addEventListener) return
  const events = new AbortController()
  const options = { signal: events.signal, passive: true }
  const active = []
  const guard = setTimeout(finish, 3600)
  function finish() {
    clearTimeout(guard)
    events.abort()
    intro.remove()
    active.forEach(a => a.cancel())
  }
  intro.addEventListener('click', finish, options)
  for (const action of ['wheel', 'touchmove', 'pagehide', 'scroll']) {
    window.addEventListener(action, finish, options)
  }
  window.addEventListener('keydown', e => {
    if (['Escape', 'Tab', ' ', 'Enter', 'PageDown', 'ArrowDown', 'End'].includes(e.key)) finish()
  }, options)
  motion.addEventListener('change', finish, options)
  document.body.prepend(intro)

  const easeOut = 'cubic-bezier(.19,.82,.18,1)'
  const easeInOut = 'cubic-bezier(.65,0,.21,1)'
  const get = selector => intro.querySelector(selector)
  function play(target, frames, duration, delay = 0, easing = easeOut, fill = 'both') {
    const el = typeof target === 'string' ? get(target) : target
    const animation = el.animate(frames, { duration, delay, easing, fill })
    active.push(animation)
    return animation
  }

  async function start() {
    // Wait briefly for local fonts and for the destination geometry to be laid out.
    await Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 240))])
    if (!intro.isConnected) return
    if (!intro.clientWidth || getComputedStyle(intro).position !== 'fixed' || scrollY > 1) return finish()
    intro.classList.add('rt-playing')
    const end = 2110, fade = 210
    const title = get('.rt-title')
    const pair = get('.rt-pair')
    const destination = document.querySelector('.pair')
    const heading = document.querySelector('.lead h1')
    destination.getAnimations().filter(a => a.animationName === 'entry').forEach(a => a.finish())
    // Use the width of the uncropped photo at the destination, including object-fit on mobile.
    function settle(el, target, scale) {
      const a = el.getBoundingClientRect(), b = target.getBoundingClientRect()
      const x = b.left + b.width / 2 - a.left - a.width / 2
      const y = b.top + b.height / 2 - a.top - a.height / 2
      play(el, {transform:['none', `translate(${x}px,${y}px) scale(${scale})`]}, 660, 1170, easeInOut)
    }
    settle(pair, destination, Math.max(destination.offsetWidth, destination.offsetHeight * 1902 / 827) / get('.rt-pair svg').getBoundingClientRect().width)
    settle(title, heading, parseFloat(getComputedStyle(heading).fontSize) / parseFloat(getComputedStyle(title).fontSize))
    for (const [i, selector] of ['.rt-ribbon', '.rt-label'].entries()) {
      const sign = i ? 1 : -1
      play(selector, {transform: [`translateX(${sign*(innerWidth > innerHeight ? 12 : 17)}%)`, 'translateX(0%)']}, 1010, 60, 'cubic-bezier(.48,.06,.24,1)')
      play(title.querySelectorAll('span')[i], {transform:[`translateX(${sign*64}%)`, 'translateX(0%)'],opacity:[0,1]}, 830, 0, 'cubic-bezier(.34,.55,.2,1)')
    }
    play('.rt-together', {opacity:[0,1]}, 130, 966)
    play('.rt-title i', {transform:['scale(.4) rotate(-90deg)', 'scale(1) rotate(0deg)'],opacity:[0,1]}, 500, 405)
    play('.rt-title i', {transform:['rotate(0)', 'rotate(90deg) scale(.1)'], opacity:[1,0]}, 245, 1160, 'ease-in', 'forwards')
    play('.rt-join b', {opacity:[0,1]}, 235, 1360)
    play(intro, {backgroundColor:['#f4efee','transparent']}, 285, 1790, 'ease-in-out')
    play('.rt-skip', { opacity: [1, 0] }, 170, end - 550)
    play(intro, { opacity: [1, 0] }, fade, end - fade, 'ease-in-out').onfinish = finish
  }
  document.addEventListener('DOMContentLoaded', () => start().catch(finish), options)
})()
