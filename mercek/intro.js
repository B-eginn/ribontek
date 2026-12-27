// RibonTek · mercek — only the homepage uses this optional sequence.
;(() => {
  'use strict'
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const visit = performance.getEntriesByType('navigation')[0]?.type
  const preview = new URLSearchParams(location.search).get('intro') === '1'
  if (motion.matches || location.hash || !Element.prototype.animate || visit === 'back_forward') return

  // A deliberate refresh replays the opening. Returning from a product page skips it.
  const key = 'ribontek:mercek:intro'
  try {
    if (!preview && visit !== 'reload' && sessionStorage.getItem(key)) return
    if (!preview) sessionStorage.setItem(key, '1')
  } catch { /* Local file previews may disallow storage. */ }

  const intro = document.createElement('div')
  intro.id = 'rt-opening'
  // The engraved scale and the focused photograph turn independently.
  const scale = Array.from({length:120}, (_,i) => {
    const h = i%10 === 0 ? 14 : i%5 === 0 ? 9 : 4
    return `<path transform="rotate(${3*i} 250 250)" d="M250 11v${h}" opacity="${h === 4 ? .4 : .92}"/>`
  }).join('')
  const art = `
    <div class="rt-field"></div>
    <div class="rt-lens">
      <div class="rt-glass"></div>
      <svg class="rt-dial" viewBox="0 0 500 500" fill="none" stroke="#f7e7cc">
        <circle cx="250" cy="250" r="247" opacity=".32"/>
        <circle cx="250" cy="250" r="218" opacity=".6"/>
        ${scale}
        <path stroke="var(--orange)" stroke-width="3" d="M250 3A247 247 0 0 1 424.65 75.35"/>
      </svg>
      <svg class="rt-sights" viewBox="0 0 500 500" fill="none" stroke="#ff9449" stroke-width="2.5">
        <path fill="#ff9449" stroke="none" d="M240 42h20l-10 14z"/>
        <path d="M43 250h22m370 0h22M250 435v22"/>
      </svg>
    </div>
    <div class="rt-word">Ribon<i>Tek</i></div>`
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
    const end = 2220, fade = 410
    const lens = get('.rt-lens')
    const point = document.querySelector('.point')
    const parent = point.offsetParent.getBoundingClientRect()
    const x = parent.left + (parseFloat(point.style.left) || point.offsetLeft) - intro.clientWidth / 2
    const y = parent.top + (parseFloat(point.style.top) || point.offsetTop) - intro.clientHeight / 2
    const zoom = (point.querySelector('.target').offsetWidth + 18) / lens.offsetWidth
    play('.rt-field', {transform: ['scale(1.21)', 'scale(1)']}, 2020, 0, 'ease-out')
    play('.rt-dial', {transform:['rotate(-118deg)', 'rotate(9deg)', 'rotate(0deg)']}, 1280, 0, 'cubic-bezier(.26,.64,.24,1)')
    play('.rt-glass', {filter:['blur(9px)', 'blur(0px)']}, 670, 140)
    play('.rt-sights', {opacity:[0,1]}, 260, 420)
    play('.rt-word', {filter:['blur(12px)', 'blur(0px)'], opacity:[0,1], transform:['scale(1.18)', 'scale(1)']}, 640, 270)
    play('.rt-word', {opacity:[1,0]}, 235, 1320, 'ease-in', 'forwards')
    play(lens, [
      {transform:'scale(1.33)',offset:0,easing:easeOut},
      {transform:'scale(1)',offset:.45},
      {transform:'scale(1)',offset:.67,easing:easeInOut},
      {transform:`translate(${x}px,${y}px) scale(${zoom})`}
    ], end-65, 0, 'linear')
    play('.rt-field', {opacity:[.82,0]}, 670, 1470, 'ease-in-out')
    play('.rt-glass', {opacity:[1,0]}, 440, 1450, 'ease-in-out')
    play(intro, {backgroundColor:['#11140d', 'transparent']}, 670, 1470, 'ease-in-out')
    play('.rt-skip', { opacity: [1, 0] }, 170, end - 550)
    play(intro, { opacity: [1, 0] }, fade, end - fade, 'ease-in-out').onfinish = finish
  }
  document.addEventListener('DOMContentLoaded', () => start().catch(finish), options)
})()
