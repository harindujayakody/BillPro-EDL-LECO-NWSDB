export const EASE = 'cubic-bezier(0.2, 0, 0, 1)'

export const lessMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Waits for the fonts on the first screen, but never long enough to hold up the app. */
export const fontsReady = () =>
  Promise.race([
    Promise.all(['700 56px "Geist Mono Variable"', '500 16px "Geist Variable"'].map((f) => document.fonts.load(f))),
    new Promise((resolve) => setTimeout(resolve, 1000)),
  ]).catch(() => {})

/** The splash closes into the total card on Home. On any other screen it fades. Plays once. */
export function playOpening() {
  const splash = document.getElementById('splash')
  if (!splash || splash.dataset.leaving) return
  splash.dataset.leaving = 'true'
  // Home takes taps from the first moment.
  splash.style.pointerEvents = 'none'
  splash.style.animation = 'none'

  const card = document.querySelector('.total')?.getBoundingClientRect()
  const running: Animation[] = []
  const play = (el: Element | null, frames: Keyframe[], duration: number, delay = 0) => {
    if (el) running.push(el.animate(frames, { duration, delay, easing: EASE, fill: 'both' }))
  }
  const fade = [{ opacity: 1 }, { opacity: 0 }]
  const rise = (px: number) => [{ opacity: 0, transform: `translateY(${px}px)` }, { opacity: 1, transform: 'none' }]

  if (!card || lessMotion()) play(splash, fade, lessMotion() ? 120 : 160)
  else {
    // The header above the card has the same colour, so the splash only closes from the bottom.
    const edges = [0, innerWidth - card.right, innerHeight - card.bottom, card.left].map((v) => `${v}px`)
    play(
      splash,
      [{ clipPath: 'inset(0 round 0 0 0 0)' }, { clipPath: `inset(${edges.join(' ')} round 0 0 28px 28px)` }],
      420,
    )
    play(splash.firstElementChild, fade, 120)
    // Uncovers the card's own text. The colours match closely, so only the text seems to arrive.
    play(splash, fade, 180, 240)
    play(document.querySelector('.total .amount'), rise(8), 240, 240)
    play(document.querySelector('.utility.electricity'), rise(8), 160, 280)
    play(document.querySelector('.utility.water'), rise(8), 160, 320)
    play(document.querySelector('.tabbar'), rise(16), 200, 280)
  }

  const { AndroidSplash } = window as { AndroidSplash?: { closing: () => void } }
  running[0].ready.then(() => AndroidSplash?.closing()).catch(() => {})

  let done = false
  const finish = () => {
    if (done) return
    done = true
    removeEventListener('pointerdown', finish, true)
    splash.remove()
    for (const animation of running) animation.cancel()
  }
  // A tap jumps to the finished screen. The timer also covers a phone that pauses animations.
  addEventListener('pointerdown', finish, true)
  setTimeout(finish, 480)
}
