import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Petals } from './components/Art'
import { PullCord } from './components/PullCord'
import { Contact, Experience, Hero, Projects, Shorts, Skills, Story, Wins } from './components/Scenes'
import { direct } from './direct'
import { profile } from './data'

gsap.registerPlugin(ScrollTrigger)

const CALM = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const stored = () => {
  try { return localStorage.getItem('night') === '1' } catch { return false }
}

const links = [['story', 'Story'], ['projects', 'Projects'], ['skills', 'Skills'], ['experience', 'Experience'], ['wins', 'Wins'], ['contact', 'Contact']]

export default function App() {
  const root = useRef<HTMLDivElement>(null)
  const [night, setNight] = useState(stored)

  useEffect(() => {
    if (CALM) return
    return direct(root.current!)
  }, [])

  const pull = () => {
    const next = !night
    setNight(next)
    try { localStorage.setItem('night', next ? '1' : '0') } catch { /* storage may be blocked */ }
  }

  return (
    <div ref={root} className={`film ${CALM ? 'calm' : ''} ${night ? 'is-night' : ''}`}>
      <a href="#story" className="skip">Skip to content</a>
      <nav className="nav" aria-label="Sections">
        <a href="#top" className="nav-name">{profile.name}</a>
        <div className="nav-links">{links.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}</div>
        <a href={profile.resume} target="_blank" rel="noreferrer">Resume</a>
      </nav>
      <PullCord night={night} onPull={pull} />
      <main>
        <Hero />
        <Story />
        <Projects />
        <Shorts />
        <Skills />
        <Experience />
        <Wins />
        <Contact />
      </main>
      {!CALM && <Petals />}
    </div>
  )
}
