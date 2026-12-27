// RibonTek · yuzey — only the homepage uses this optional sequence.
;(() => {
  'use strict'
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const visit = performance.getEntriesByType('navigation')[0]?.type
  const preview = new URLSearchParams(location.search).get('intro') === '1'
  if (motion.matches || location.hash || !Element.prototype.animate || visit === 'back_forward') return

  // A deliberate refresh replays the opening. Returning from a product page skips it.
  const key = 'ribontek:yuzey:intro'
  try {
    if (!preview && visit !== 'reload' && sessionStorage.getItem(key)) return
    if (!preview) sessionStorage.setItem(key, '1')
  } catch { /* Local file previews may disallow storage. */ }

  const intro = document.createElement('div')
  intro.id = 'rt-opening'
  // Light travelling along the curved film, with a second reflection on the foil print.
  const art = `
    <div class="rt-reel">
      <div class="rt-strip">
        <svg class="rt-film" viewBox="0 0 2000 720" preserveAspectRatio="none">
          <defs>
            <linearGradient id="rt-black" x1="0" x2="1" y1="0" y2=".06">
              <stop stop-color="#05090a"/>
              <stop offset=".12" stop-color="#0c1013"/>
              <stop offset=".18" stop-color="#293338"/>
              <stop offset=".202" stop-color="#59686d"/>
              <stop offset=".22" stop-color="#151a1d"/>
              <stop offset=".26" stop-color="#080c0f"/>
              <stop offset=".31" stop-color="#101419"/>
              <stop offset=".347" stop-color="#465256"/>
              <stop offset=".36" stop-color="#96aaae"/>
              <stop offset=".363" stop-color="#c6d2d5"/>
              <stop offset=".367" stop-color="#899da1"/>
              <stop offset=".38" stop-color="#354147"/>
              <stop offset=".408" stop-color="#141b1f"/>
              <stop offset=".452" stop-color="#0b1014"/>
              <stop offset=".56" stop-color="#06090b"/>
              <stop offset=".62" stop-color="#152125"/>
              <stop offset=".659" stop-color="#526064"/>
              <stop offset=".672" stop-color="#bccbd2"/>
              <stop offset=".679" stop-color="#d9e5e9"/>
              <stop offset=".688" stop-color="#64797f"/>
              <stop offset=".717" stop-color="#1b2227"/>
              <stop offset=".76" stop-color="#05090c"/>
              <stop offset=".81" stop-color="#1b2226"/>
              <stop offset=".846" stop-color="#56676a"/>
              <stop offset=".879" stop-color="#191f23"/>
              <stop offset="1" stop-color="#080c0e"/>
            </linearGradient>
            <linearGradient id="rt-silver" x1=".32" x2=".65" y1="0" y2=".05">
              <stop stop-color="#adccd4" stop-opacity="0"/>
              <stop offset=".35" stop-color="#adccd4" stop-opacity=".1"/>
              <stop offset=".48" stop-color="#ebfaff" stop-opacity=".65"/>
              <stop offset=".51" stop-color="#eefffd" stop-opacity=".88"/>
              <stop offset=".54" stop-color="#e8ffff" stop-opacity=".44"/>
              <stop offset=".65" stop-color="#adccd4" stop-opacity=".08"/>
              <stop offset="1" stop-color="#adccd4" stop-opacity="0"/>
            </linearGradient>
            <linearGradient id="rt-reflection" x1="0" x2="0" y1="0" y2="1">
              <stop stop-color="#e4ffff" stop-opacity=".19"/>
              <stop offset=".19" stop-color="#d3ffff" stop-opacity="0"/>
              <stop offset=".8" stop-color="#00111c" stop-opacity=".07"/>
              <stop offset="1" stop-color="#000" stop-opacity=".7"/>
            </linearGradient>
            <path id="rt-cut" d="M0 170C230 230 268 -1 452 52S676 249 850 200S1142 66 1290 154S1510 229 1650 119S1880 35 2000 66V498C1880 467 1790 441 1650 551S1438 674 1290 586S1024 583 850 632S636 537 452 484S230 662 0 602Z"/>
            <clipPath id="rt-contour"><use href="#rt-cut"/></clipPath>
          </defs>
          <use href="#rt-cut" fill="url(#rt-black)" stroke="#ccdfe94f" stroke-width="1.5"/>
          <g clip-path="url(#rt-contour)">
            <rect width="2000" height="720" fill="url(#rt-reflection)"/>
            <rect opacity=".12" width="2000" height="720" fill="url(#rt-silver)"/>
          </g>
        </svg>
      </div>
      <div class="rt-print">
        <img src="a/logo.png" alt="" width="977" height="291">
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
    const end = 2360, fade = 395
    const angle = innerWidth <= innerHeight ? -22 : -13
    const pose = (x, y, a, s) => `rotate(${a}deg) translate(${x}%,${y}%) scale(${s})`
    play('.rt-reel', [
      {transform:pose(-4,14,angle - 7,1.54), easing:easeOut},
      {transform:pose(0,0,angle,1), offset:.54, easing:'ease-in'},
      {transform:pose(.6,-.7,angle + 1,1), offset:.71, easing:easeInOut},
      {transform:pose(54,-35,angle - 18,.58)}
    ], end, 0, 'linear')
    play('.rt-strip', {transform:['translateX(-12%)', 'translateX(0)', 'translateX(4%)']}, 2250, 0, 'ease-out')
    
    play('.rt-print', {transform:['translateX(-10%)', 'translateX(0)'],opacity:[0,1]}, 880, 90)
    play('.rt-print img', {clipPath:['inset(6% 96% 6% 4%)','inset(6% 4% 6% 4%)']}, 780, 170, 'cubic-bezier(.3,.19,.19,1)')
    play('.rt-print', {opacity:[1,0]}, 265, 1620, 'ease-in', 'forwards')
    play('.rt-skip', { opacity: [1, 0] }, 170, end - 550)
    play(intro, { opacity: [1, 0] }, fade, end - fade, 'ease-in-out').onfinish = finish
  }
  document.addEventListener('DOMContentLoaded', () => start().catch(finish), options)
})()
