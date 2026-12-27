// RibonTek · istasyon — only the homepage uses this optional sequence.
;(() => {
  'use strict'
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const visit = performance.getEntriesByType('navigation')[0]?.type
  const preview = new URLSearchParams(location.search).get('intro') === '1'
  if (motion.matches || location.hash || !Element.prototype.animate || visit === 'back_forward') return

  // A deliberate refresh replays the opening. Returning from a product page skips it.
  const key = 'ribontek:istasyon:intro'
  try {
    if (!preview && visit !== 'reload' && sessionStorage.getItem(key)) return
    if (!preview) sessionStorage.setItem(key, '1')
  } catch { /* Local file previews may disallow storage. */ }

  const intro = document.createElement('div')
  intro.id = 'rt-opening'
  const bars = Array.from({length:72},(_, i) => {
    const widths = [2, 3, 1, 2, 1, 4, 2, 5, 2, 1, 3, 2, 1]
    const width = widths[(i * i + 3 * i + Math.floor(i / 4)) % widths.length]
    return `<rect x="${i*6}" width="${width}" height="85"/>`
  }).join('')
  const art = `
    <div class="rt-machine">
      <div class="rt-case">
        <div class="rt-panel">
          <div class="rt-vents"></div>
          <div class="rt-power"><i></i></div>
        </div>
        <div class="rt-slot"></div>
      </div>
      <div class="rt-feed">
        <div class="rt-ticket">
          <svg viewBox="0 0 520 326" fill="#181829">
            <g transform="translate(41 32)">
              <text x="0" y="72" letter-spacing="-5" font-size="86" font-weight="800">RibonTek</text>
              <path d="M0 98H438v2H0z"/>
              <g transform="translate(396 43)" fill="none" stroke="#533aea" stroke-width="6" stroke-linecap="round">
                <path d="M-31-14v-16h16m30 0h16v16M-31 14v16h16m30 0h16V14M-19-12v24m13-24v24m12-24v24m13-24v24"/>
              </g>
              <g transform="translate(3 125)">${bars}</g>
              <text x="219" y="251" text-anchor="middle" font-size="19" font-weight="750" letter-spacing="6">TERMAL TRANSFER</text>
            </g>
          </svg>
          <div class="rt-light"></div>
        </div>
      </div>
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
    const end = 2110, fade = 290
    const target = document.querySelector('#newlabel').getBoundingClientRect()
    const ticket = get('.rt-ticket').getBoundingClientRect()
    const x = target.left + target.width / 2 - ticket.left - ticket.width / 2
    const y = target.top + target.height / 2 - ticket.top - ticket.height / 2
    const scale = Math.max(.1, target.width / ticket.width)
    play('.rt-machine', {transform:['translateY(23%)', 'translateY(0)']}, 950, 120, easeInOut)
    play('.rt-power i', {opacity:[.18,1,.34,1]}, 560, 40, 'linear')
    play('.rt-ticket', [
      {transform:'translateY(-92%)',easing:'cubic-bezier(.35,0,.41,1)'},
      {transform:'translateY(-49%)',offset:.52},
      {transform:'translateY(-49%)',offset:.56,easing:'cubic-bezier(.28,0,.3,1)'},
      {transform:'translateY(0)'}
    ], 900, 150, 'linear')
    play('.rt-light', {transform:['translateY(0)', `translateY(${ticket.height*.32}px)`], opacity:[0,1,1,0]}, 470, 1010, 'linear')
    play('.rt-case', {transform:['none', 'translateY(-130%)'],opacity:[1,0]}, 460, 1460, 'ease-in')
    play('.rt-feed', {transformOrigin:['50% 39%', '50% 39%'],transform:['none',`translate(${x}px,${y}px) rotate(-23deg) scale(${scale})`]}, 530, 1530, easeInOut)
    play('.rt-feed', {filter:['brightness(1)', 'brightness(1.08)']}, 240, 1500)
    play('.rt-art', {opacity:[1,0]}, 160, 1950, 'ease-in')
    play('.rt-skip', { opacity: [1, 0] }, 170, end - 550)
    play(intro, { opacity: [1, 0] }, fade, end - fade, 'ease-in-out').onfinish = finish
  }
  document.addEventListener('DOMContentLoaded', () => start().catch(finish), options)
})()
