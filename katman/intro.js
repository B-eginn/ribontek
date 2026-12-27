// RibonTek · katman — only the homepage uses this optional sequence.
;(() => {
  'use strict'
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const visit = performance.getEntriesByType('navigation')[0]?.type
  const preview = new URLSearchParams(location.search).get('intro') === '1'
  if (motion.matches || location.hash || !Element.prototype.animate || visit === 'back_forward') return

  // A deliberate refresh replays the opening. Returning from a product page skips it.
  const key = 'ribontek:katman:intro'
  try {
    if (!preview && visit !== 'reload' && sessionStorage.getItem(key)) return
    if (!preview) sessionStorage.setItem(key, '1')
  } catch { /* Local file previews may disallow storage. */ }

  const intro = document.createElement('div')
  intro.id = 'rt-opening'
  // Separate cuts of liner, adhesive and print register on the same spot.
  const bars = [2,1,3,1,1,2,2,4,1,1,3,2,1,4,1,1,2,3,2,1,2,1,4,3,1,2,2,3,1,1,2,4,1,3,1,2,2,1,3,1,4,1,1,2,3,1,2,1,1,4,1,2,3]
  let x = 40
  const barcode = bars.map((w, i) => {
    const bar = `M${x} 277v92h${w * 2}v-92z`
    x += w * 2 + (i % 4 === 1 ? 5 : 3)
    return bar
  }).join('')
  const art = `
  <div class="rt-ink"></div>
  <div class="rt-stack">
    <div class="rt-carrier"></div>
    <div class="rt-glue"></div>
    <div class="rt-paper">
      <svg viewBox="0 0 694 456" fill="currentColor">
        <text x="31" y="145" font-size="123" font-weight="665" letter-spacing="-8.3">RibonTek</text>
        <g fill="#ed4120">
          <path d="m551 76 47-18 47 18-47 18z"/>
          <path d="m551 99 47-18 47 18-47 18z"/>
          <path d="m551 122 47-18 47 18-47 18z"/>
        </g>
        <path d="M39 186H655v2H39zM39 241H655v2H39z"/>
        <g font-size="19" font-weight="680" letter-spacing=".45">
          <text x="40" y="222">RİBON VE ETİKET</text>
          <text x="293" y="222">TERMAL TRANSFER</text>
        </g>
        <path d="${barcode}"/>
        <text x="40" y="406" font-size="19" font-weight="570" letter-spacing="15">RIBONTEK.COM</text>
        <path d="M520 368l90-84v68m0-68h-68" fill="none" stroke="currentColor" stroke-width="10"/>
      </svg>
    </div>
    <div class="rt-peel"></div>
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
    const end = 2160, fade = 220
    const stack = get('.rt-stack')
    const panel = document.querySelector('.specimen').getBoundingClientRect()
    const canvas = document.querySelector('.scene canvas').getBoundingClientRect()
    const dx = canvas.x + canvas.width / 2 - intro.clientWidth / 2
    const dy = canvas.y + canvas.height / 2 - intro.clientHeight / 2
    const scale = Math.min(canvas.width / 1400, canvas.height / 1160) * 1010 / stack.offsetWidth
    const crop = [panel.top, intro.clientWidth - panel.right, intro.clientHeight - panel.bottom, panel.left]
    play('.rt-carrier', {transform: ['translate(-24%,37%) rotate(-13deg)', 'none']}, 820)
    play('.rt-glue', {transform: ['translate(9%,0) rotate(5deg)', 'none']}, 660, 190)
    play('.rt-paper', {transform: ['translate(18%,-38%) rotate(16deg)', 'none']}, 740, 290)
    play('.rt-paper svg', {clipPath:['inset(0 100% 0 0)', 'inset(0)']}, 590, 370, easeInOut)
    play('.rt-paper', {clipPath:['polygon(0 0,100% 0,100% 100%,100% 100%,0 100%)','polygon(0 0,100% 0,100% 36.4%,58.2% 100%,0 100%)']}, 530, 1020, easeInOut)
    play('.rt-peel', {transform:['scale(0)', 'scale(1)']}, 530, 1020, easeInOut)
    play(stack, {transform:['rotate(-10deg)', `translate(${dx}px,${dy}px) rotate(-15deg) scale(${scale})`]}, 700, 1390, easeInOut)
    play('.rt-ink', {clipPath: ['inset(0px 0px 0px 0px)', 'inset(' + crop.map(v=>v+'px').join(' ') + ')']}, 690, 1390, easeInOut)
    play('.rt-skip', { opacity: [1, 0] }, 170, end - 550)
    play(intro, { opacity: [1, 0] }, fade, end - fade, 'ease-in-out').onfinish = finish
  }
  document.addEventListener('DOMContentLoaded', () => start().catch(finish), options)
})()
