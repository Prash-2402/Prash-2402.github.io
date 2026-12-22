import { about, achievements, certifications, experience, profile, projects, skillGroups, type Link, type Project } from '../data'
import { Bough, Hills, Pagoda, Torii } from './Art'
import { Icon } from './Icon'

const Ext = ({ l }: { l: Link }) => (
  <a href={l.href} target="_blank" rel="noreferrer">
    {l.icon && <Icon name={l.icon} />}{l.label}
  </a>
)

// Letters are split for the title animation, so give readers the whole word
const Letters = ({ text }: { text: string }) => (
  <span className="word">
    <span className="sr-only">{text}</span>
    <span aria-hidden="true">{[...text].map((c, i) => <span key={i} className="letter">{c}</span>)}</span>
  </span>
)

export function Hero() {
  return (
    <section id="top" className="scene hero" data-ui="ink">
      <div className="stick">
        <div className="flood" aria-hidden="true" />
        <Hills seed={12} village className="h-hills" />
        <Pagoda className="h-pagoda" />
        <Bough seed={22} className="h-bough" />
        <div className="title">
          <h1><Letters text={profile.first} /> <Letters text={profile.last} /></h1>
          <p className="hero-text"><strong>{profile.role} in Bengaluru.</strong> {profile.tagline}</p>
          <a className="btn" href="#projects">See projects</a>
        </div>
        <p className="kana" lang="ja" aria-hidden="true">プラジュワル</p>
      </div>
    </section>
  )
}

export function Story() {
  return (
    <section id="story" className="scene story" aria-label="Story" data-ui="cream">
      <div className="stick">
        <Bough seed={5} className="s-bough" />
        <Hills seed={33} w={3200} village className="s-hills" />
        <Pagoda className="s-pagoda s-pagoda-1" />
        <Pagoda className="s-pagoda s-pagoda-2" />
        <p className="statement">{about.statement.split(' ').map((w, i) => <span key={i}>{w} </span>)}</p>
        <Torii through="var(--paper)" className="s-torii" />
      </div>
    </section>
  )
}

const inks = ['paper', 'red', 'ink', 'blush', 'cream', 'red']

function Feature({ p, i }: { p: Project; i: number }) {
  return (
    <article className={`ep on-${inks[i]}`}>
      <div className="ep-text">
        <h3 className={p.title.length > 11 ? 'long' : undefined}>{p.title}</h3>
        <p className="ep-kicker">{p.kicker}</p>
        <p>{p.desc}</p>
        {p.points && <ul>{p.points.slice(0, 4).map(x => <li key={x}>{x}</li>)}</ul>}
        <p className="ep-tags">{p.tags.join(', ')}</p>
        <p className="links">
          {p.links.map(l => <Ext key={l.href} l={l} />)}
          {p.note && <span><Icon name="fa-lock" />{p.note}</span>}
        </p>
      </div>
      <div className="ep-print"><img src={p.image} alt={`${p.title} screenshot`} /></div>
    </article>
  )
}

export function Projects() {
  return (
    <section id="projects" className="scene projects" aria-label="Projects" data-ui="reel">
      <div className="stick">
        <div className="ep opener on-paper"><h2>Projects</h2></div>
        {projects.slice(0, 6).map((p, i) => <Feature key={p.title} p={p} i={(i % 5) + 1} />)}
      </div>
    </section>
  )
}

export function Shorts() {
  return (
    <section className="shorts" aria-label="More projects" data-ui="ink">
      <h2>More projects</h2>
      <div>
        {projects.slice(6).map(p => (
          <article key={p.title} className="short">
            <img src={p.image} alt={`${p.title} screenshot`} loading="lazy" />
            <h3>{p.title}</h3>
            <p>{p.desc}</p>
            <p className="links">{p.links.map(l => <Ext key={l.href} l={l} />)}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export function Skills() {
  return (
    <section id="skills" className="skills" data-ui="ink">
      <Bough seed={24} className="k-bough" />
      <h2>Skills</h2>
      <div className="strips">
        {skillGroups.map((g, i) => (
          <div key={g.title} className={`strip on-${['cream', 'red', 'cream', 'ink', 'cream', 'red'][i]}`}>
            <h3>{g.title}</h3>
            <ul>{g.skills.map(s => <li key={s}>{s}</li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  )
}

export function Experience() {
  return (
    <section id="experience" className="scene experience" data-ui="ink">
      <div className="stick">
        <div className="x-sun" />
        <Hills seed={41} w={2400} h={420} className="x-far" />
        <h2>Experience</h2>
        <div className="track">
          <Hills seed={64} w={4200} h={300} village className="x-near" />
          <Pagoda className="x-p1" />
          <Torii className="x-t1" />
          <Pagoda className="x-p2" />
          <Torii className="x-t2" />
          <Pagoda className="x-p3" />
          <ol>
            {experience.map(r => (
              <li key={r.org}>
                <h3>{r.role}</h3>
                <p className="org">{r.org}</p>
                <p className="when">{r.when}, {r.where}</p>
                <ul>{r.points.map(p => <li key={p}>{p}</li>)}</ul>
                <p className="links">{r.links.map(l => <Ext key={l.href + l.label} l={l} />)}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="x-rise" aria-hidden="true"><Hills seed={5} h={300} /></div>
      </div>
    </section>
  )
}

// Champion, runner up and third place
const seal = (result: string) => (result.includes('Winner') ? '優勝' : result.startsWith('3rd') ? '三位' : '準優勝')

export function Wins() {
  const podium = achievements.filter(a => !a.result.startsWith('17'))
  const all = achievements.find(a => a.result.startsWith('17'))!
  return (
    <section id="wins" className="wins" data-ui="cream">
      <div className="w-sky" aria-hidden="true">
        <div className="moon" />
        <Bough seed={29} className="w-bough" />
      </div>
      <header><h2>Wins</h2><p>{all.detail}</p></header>
      <ul className="podium">
        {podium.map(a => (
          <li key={a.event}>
            <span className={`seal ${seal(a.result).length > 2 ? 'three' : ''}`} lang="ja" aria-hidden="true">{seal(a.result)}</span>
            <div>
              <h3>{a.result}</h3>
              <p className="org">{a.event}</p>
              <p>{a.detail}</p>
              <p className="links"><Ext l={{ label: a.cta, href: a.href }} /></p>
            </div>
          </li>
        ))}
      </ul>
      <div className="certs">
        <h3>Certifications</h3>
        <ul>
          {certifications.map(c => (
            <li key={c.name}><Ext l={{ label: c.name, href: c.href }} /><span>{c.issuer}, {c.date}</span></li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function Contact() {
  return (
    <section id="contact" className="scene contact" data-ui="ink">
      <div className="stick">
        <div className="sunrise">
          <div className="c-sun" aria-hidden="true" />
          <Hills seed={27} village className="c-hills" />
          <Pagoda className="c-pagoda" />
          <Bough seed={2} className="c-bough" />
          <div className="credits">
            <h2>Let us build something together.</h2>
            <a className="mail" href={`mailto:${profile.email}`}>{profile.email}</a>
            <p className="links">
              <Ext l={{ label: 'LinkedIn', href: profile.linkedin }} />
              <Ext l={{ label: 'GitHub', href: profile.github }} />
              <Ext l={{ label: 'Resume', href: profile.resume }} />
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
