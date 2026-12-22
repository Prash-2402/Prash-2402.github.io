import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// All scroll choreography. CSS holds the finished state of each scene, so the
// page still reads when none of this runs.
export function direct(root: HTMLElement) {
  const ctx = gsap.context(() => {
    const phone = window.innerWidth < 768
    const scene = (id: string) =>
      gsap.timeline({ defaults: { ease: 'none', duration: 1 }, scrollTrigger: { trigger: id, start: 'top top', end: 'bottom bottom', scrub: 0.7, invalidateOnRefresh: true } })

    // Opening shot, plays once
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from('.flood', { y: '46vh', duration: 2.4 }, 0)
      .from('.h-pagoda', { yPercent: 40, duration: 2 }, 0.15)
      .from('.h-hills', { yPercent: 100, duration: 1.8 }, 0)
      .from('.h-bough', { xPercent: 45, rotate: 7, duration: 2.2 }, 0.2)
      .fromTo('.h-bough .bloom', { clipPath: 'circle(0% at 100% 90%)' }, { clipPath: 'circle(135% at 100% 90%)', duration: 2.6, ease: 'power1.inOut' }, 0.7)
      .from('.letter', { yPercent: 130, duration: 1.2, stagger: 0.04 }, 0.5)
      .from('.hero-text, .title .btn, .kana', { opacity: 0, duration: 1, stagger: 0.12 }, 1.3)

    // 1. The sun swallows the scene
    scene('#top')
      .fromTo('.flood', { '--r': phone ? '36vmin' : '29vmin' }, { '--r': '150vmax', duration: 0.62, ease: 'power2.in' }, 0.3)
      .to('.title', { y: '-26vh', opacity: 0, duration: 0.4 }, 0)
      .to('.kana', { opacity: 0, duration: 0.2 }, 0)
      .to('.cord-hint', { opacity: 0, duration: 0.1 }, 0)
      .to('.h-pagoda', { x: '-24vw', scale: 1.5, duration: 0.95 }, 0)
      .to('.h-pagoda', { y: '110vh', duration: 0.4, ease: 'power1.in' }, 0.55)
      .to('.h-bough', { x: '65vw', y: '10vh', rotate: 14, scale: 1.4, duration: 0.95 }, 0)
      .to('.h-hills', { y: '40vh', scaleY: 1.4, duration: 0.9 }, 0)

    // 2. Words light up while the skyline passes, then through the gate
    const words = '.statement span'
    scene('#story')
      .fromTo(words, { opacity: 0.22 }, { opacity: 1, stagger: { amount: 0.62 }, duration: 0.05 }, 0.02)
      .fromTo('.s-hills', { x: 0, y: '30vh' }, { x: '-70vw', y: 0, duration: 0.72 }, 0)
      .fromTo('.s-pagoda-1', { x: '20vw', y: '80vh' }, { x: '-60vw', y: 0, duration: 0.72 }, 0)
      .fromTo('.s-pagoda-2', { x: '40vw', y: '60vh' }, { x: '-34vw', y: 0, duration: 0.72 }, 0)
      .fromTo('.s-bough', { x: '40vw', rotate: 10 }, { x: '0vw', rotate: 0, duration: 0.4 }, 0)
      .to('.s-bough', { x: '60vw', duration: 0.25 }, 0.6)
      .to('.statement', { y: '-60vh', opacity: 0, duration: 0.14, ease: 'power1.in' }, 0.68)
      .fromTo('.s-torii', { y: '110vh', scale: 1 }, { y: 0, duration: 0.16, ease: 'power1.out' }, 0.64)
      .to('.s-torii', { scale: 9, duration: 0.2, ease: 'power2.in' }, 0.8)

    // 3. Every project opens out of a circle, like another sun
    const reel = scene('#projects')
    const eps = gsap.utils.toArray<HTMLElement>('.projects .ep')
    const from = ['50% 50%', '82% 28%', '14% 74%', '50% 108%', '88% 70%', '10% 20%', '60% 40%']
    eps.forEach((ep, i) => {
      const q = gsap.utils.selector(ep)
      const at = i * 1.6 - 1
      if (i > 0) {
        reel
          .fromTo(ep, { clipPath: `circle(0vmax at ${from[i]})` }, { clipPath: `circle(145vmax at ${from[i]})`, duration: 1, ease: 'power2.in' }, at)
          .fromTo(q('.ep-print'), { scale: 1.5, y: '18vh' }, { scale: 1, y: 0, duration: 0.7, ease: 'power2.out' }, at + 0.5)
          .fromTo(q('.ep-text > *'), { y: 90, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.04, ease: 'power2.out' }, at + 0.55)
      }
      if (i < eps.length - 1) reel.to(ep.children, { scale: 0.9, duration: 0.9, ease: 'power1.in' }, at + 1.65)
    })
    reel.to({}, { duration: 0.35 })

    // Headings and prints ease up into place
    gsap.utils.toArray<HTMLElement>('.shorts > h2, .skills > h2, .wins > header').forEach(el => {
      gsap.from(el, { y: 110, opacity: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top 100%', end: 'top 55%', scrub: 0.6 } })
    })
    gsap.utils.toArray<HTMLElement>('.short').forEach((el, i) => {
      gsap.from(el, { y: 120 + (i % 3) * 80, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 50%', scrub: 0.6 } })
      gsap.fromTo(el.querySelector('img'), { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 45%', scrub: 0.6 } })
    })

    // 4. The bough blooms and paper strips unroll beneath it
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#skills', start: 'top 85%', end: 'top -15%', scrub: 0.7 } })
      .from('.k-bough', { x: '45vw', rotate: -6, duration: 0.6 }, 0)
      .fromTo('.k-bough .bloom', { clipPath: 'circle(0% at 100% 90%)' }, { clipPath: 'circle(135% at 100% 90%)', duration: 0.8 }, 0.2)
      .fromTo('.strip', { clipPath: 'inset(-90px 0px 100% 0px)' }, { clipPath: 'inset(-90px 0px 0% 0px)', duration: 0.5, stagger: 0.08 }, 0.3)
    gsap.utils.toArray<HTMLElement>('.strip').forEach((s, i) => {
      gsap.fromTo(s, { rotate: i % 2 ? 1 : -1 }, { rotate: i % 2 ? -1 : 1, duration: 2.6 + i * 0.3, ease: 'sine.inOut', yoyo: true, repeat: -1 })
    })

    // 5. Walking the town at sundown, then the hills rise into night
    const track = document.querySelector<HTMLElement>('.track')!
    scene('#experience')
      .to(track, { x: () => window.innerWidth - track.scrollWidth, duration: 0.84 }, 0)
      .fromTo('.x-far', { x: 0 }, { x: '-45vw', duration: 0.84 }, 0)
      .fromTo('.x-sun', { y: '-8vh' }, { y: '34vh', duration: 1 }, 0)
      .to('.experience h2', { x: '-60vw', duration: 0.2 }, 0)
      .fromTo('.x-rise', { y: '135vh' }, { y: 0, duration: 0.18, ease: 'power1.in' }, 0.82)

    // 6. Night. The moon climbs, seals are stamped down
    gsap.fromTo('.moon', { y: '55vh' }, { y: '-6vh', ease: 'none', scrollTrigger: { trigger: '#wins', start: 'top 60%', end: 'bottom bottom', scrub: 0.8 } })
    gsap.fromTo('.w-bough', { x: '30vw' }, { x: 0, ease: 'none', scrollTrigger: { trigger: '#wins', start: 'top 60%', end: 'top -60%', scrub: 0.8 } })
    gsap.utils.toArray<HTMLElement>('.podium > li').forEach(li => {
      ScrollTrigger.create({ trigger: li, start: 'top 80%', end: 'max', toggleClass: 'stamped' })
    })

    // 7. The moon opens into a new morning
    scene('#contact')
      .fromTo('.sunrise', { clipPath: 'circle(0vmax at 50% 40%)' }, { clipPath: 'circle(125vmax at 50% 40%)', duration: 0.55, ease: 'power2.in' }, 0)
      .fromTo('.c-sun', { y: '60vh' }, { y: 0, duration: 0.7, ease: 'power1.out' }, 0.25)
      .fromTo('.c-pagoda', { y: '50vh' }, { y: 0, duration: 0.6, ease: 'power1.out' }, 0.3)
      .fromTo('.c-hills', { y: '20vh' }, { y: 0, duration: 0.6 }, 0.3)
      .fromTo('.c-bough', { x: '-40vw' }, { x: 0, duration: 0.6, ease: 'power1.out' }, 0.35)
      .fromTo('.credits > *', { y: 90, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.3 }, 0.55)

    // The menu switches between ink and cream to suit what is behind it
    const tint = (dark: boolean) => root.classList.toggle('ui-cream', dark)
    const uiAt = () => {
      const y = window.innerHeight * 0.04
      let cream = false
      for (const s of root.querySelectorAll<HTMLElement>('[data-ui]')) {
        const b = s.getBoundingClientRect()
        if (b.top > y || b.bottom <= y) continue
        const p = -b.top / Math.max(1, b.height - window.innerHeight)
        if (s.id === 'top') cream = p > 0.66
        else if (s.id === 'story') cream = p < 0.93
        else if (s.id === 'experience') cream = p > 0.97
        else if (s.id === 'contact') cream = p < 0.42
        else if (s.id === 'projects') {
          const n = eps.findLastIndex((_, i) => i === 0 || reel.scrollTrigger!.animation!.time() > i * 1.6 - 0.25)
          cream = /on-(red|ink)/.test(eps[n].className)
        } else cream = s.dataset.ui === 'cream'
      }
      tint(cream)
    }
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onRefresh: uiAt,
      onUpdate: self => {
        uiAt()
        // The menu steps aside on the way down and returns on the way up
        root.classList.toggle('nav-away', self.direction > 0 && self.scroll() > 200)
      },
    })

    // Tabbing to a link inside a closed project scrolls to that project
    eps.forEach((ep, i) => ep.addEventListener('focusin', () => {
      if (!ep.querySelector(':focus-visible')) return
      const st = reel.scrollTrigger!
      window.scrollTo({ top: st.start + ((i * 1.6 + 0.2) / reel.duration()) * (st.end - st.start), behavior: 'instant' })
    }))
  }, root)

  const refresh = () => ScrollTrigger.refresh()
  document.fonts.ready.then(refresh)
  window.addEventListener('load', refresh)
  return () => {
    window.removeEventListener('load', refresh)
    ctx.revert()
  }
}
