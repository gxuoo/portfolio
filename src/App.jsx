import { lazy, Suspense, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { GITHUB, nav, hero, about, skills, projects, experience, award, certs, projectsBySkill } from './data/content'
import FlipCard from './components/FlipCard'
import Experience from './components/Experience'
import Records from './components/Records'
import SkillIcon from './components/SkillIcon'
import StaticField from './components/StaticField'
import ProgressRail from './components/ProgressRail'
import HeroLinks from './components/HeroLinks'
import photo from './assets/profile.jpg'

// Three.js는 첫 화면이 뜬 뒤 따로 불러온다(별도 청크)
const HeroField = lazy(() => import('./components/HeroField'))
const EASE = [0.16, 1, 0.3, 1]
// 다크 모드만 지원한다. 3D 장면에 넘길 색은 CSS 토큰(--primary, --muted)과 같은 값
const color = '#91ABFF'
const muted = '#AAB4C3'
// 모바일(900px 이하)에선 3D 대신 2D 정지 화면을 쓴다. Three.js 청크를 받지 않고, GPU로 계속 그리지도 않는다
const MOBILE = '(max-width: 900px)'
const subscribeMobile = (cb) => { const m = matchMedia(MOBILE); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb) }
const useMobile = () => useSyncExternalStore(subscribeMobile, () => matchMedia(MOBILE).matches)
const hasWebGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false } })()

function Headline() {
  const reduce = useReducedMotion()
  let i = 0
  return (
    <h1 id="hero-title" aria-label={hero.lines.join(' ')}>
      {hero.lines.map((line) => (
        <span className="line" aria-hidden="true" key={line}>
          {[...line].map((c) => {
            const k = i++
            return (
              <motion.span className="ch" key={k} initial={reduce ? false : { y: '105%' }} animate={{ y: 0 }}
                transition={{ delay: 0.12 + k * 0.028, duration: 0.9, ease: EASE }}>{c}</motion.span>
            )
          })}
        </span>
      ))}
    </h1>
  )
}

// '**강조**' 표기를 <strong>으로 바꾼다
const Rich = ({ text }) => text.split(/\*\*(.+?)\*\*/).map((t, i) => (i % 2 ? <strong key={i} className="hl">{t}</strong> : t))

// 소개의 세 가지 일하는 방식 아이콘 (깃발 · 체크 차트 · 사람들)
const WAY_ICONS = [
  <path key="0" d="M5 21V4m0 0h11l-2 4 2 4H5" />,
  <path key="1" d="M4 20V10m6 10V4m6 16v-7m4-5-3 3-2-2" />,
  <path key="2" d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 9a6 6 0 0 1 12 0m1.5-9a3 3 0 1 0-1-5.8M21 20a5 5 0 0 0-4-4.9" />,
]

function About() {
  return (
    <div className="about">
      <figure className="profile">
        <div className="profile__photo"><img src={photo} alt="임규영 프로필 사진" width="413" height="530" loading="lazy" decoding="async" /></div>
        <figcaption>
          <b>임규영</b>
          <p className="profile__role">{about.role.map((r) => <span key={r}>{r}</span>)}</p>
          <dl className="facts">{about.facts.map(([k, v, note]) => <div key={k}><dt>{k}</dt><dd>{v}{note && <small>{note}</small>}</dd></div>)}</dl>
        </figcaption>
      </figure>
      <div className="about__text">
        <h3>{about.title.map((l) => <span key={l}><Rich text={l} /></span>)}</h3>
        <p><Rich text={about.body} /></p>
      </div>
      <ol className="ways">
        {about.ways.map(([t, d], k) => (
          <li className="card way" key={t}>
            <span className="way__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{WAY_ICONS[k]}</svg>
            </span>
            <b className="tnum">0{k + 1}</b>
            <h4>{t}</h4>
            <p>{d}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}

// 섹션 요소의 등장·사라짐. 화면 안(위 6%·아래 8%를 뺀 띠)에 들어오면 아래에서 떠오르며 나타나고,
// 벗어나면 벗어난 방향(위·아래)으로 흐려지며 사라진다. 같이 들어온 요소들은 위→아래, 왼→오른 순서로 시차를 둔다
const REVEAL = 'section.block .head, .profile, .about__text, .way, .layer, .flip, .hint, .gantt, .exp__card, .award, .cert, .closing .wrap > *'
function useReveal() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const els = [...document.querySelectorAll(REVEAL)]
    const timers = new Map()
    els.forEach((el) => el.classList.add('rv'))
    const io = new IntersectionObserver((entries) => {
      const pos = (e) => e.boundingClientRect.top * 10000 + e.boundingClientRect.left
      entries.filter((e) => e.isIntersecting).sort((a, b) => pos(a) - pos(b)).forEach((e, k) => {
        const el = e.target, delay = Math.min(k, 6) * 80
        el.style.transitionDelay = `${delay}ms`
        el.classList.add('is-in')
        // 시차는 등장 때만 쓰고, 끝나면 지워서 hover 등 다른 전환이 늦게 반응하지 않게 한다
        clearTimeout(timers.get(el))
        timers.set(el, setTimeout(() => { el.style.transitionDelay = '' }, delay + 800))
      })
      entries.filter((e) => !e.isIntersecting).forEach((e) => {
        const el = e.target
        clearTimeout(timers.get(el))
        el.style.transitionDelay = ''
        el.classList.toggle('is-above', e.boundingClientRect.top < 0)
        el.classList.remove('is-in')
      })
    }, { rootMargin: '-6% 0px -8% 0px' })
    els.forEach((el) => io.observe(el))
    return () => {
      io.disconnect()
      timers.forEach(clearTimeout)
      els.forEach((el) => el.classList.remove('rv', 'is-in', 'is-above'))
    }
  }, [])
}

// 기술: 화면 → 통신 → 데이터로 이어진 세 장의 카드(첫 화면 파이프라인처럼 선과 노드로 연결).
const SKILL_ICONS = [
  <path key="0" d="M3 5.5A1.5 1.5 0 0 1 4.5 4h15A1.5 1.5 0 0 1 21 5.5v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 15.5zM8 21h8m-4-4v4" />,
  <path key="1" d="M7 7h11m0 0-3-3m3 3-3 3M17 17H6m0 0 3-3m-3 3 3 3" />,
  <path key="2" d="M4 6c0 1.7 3.6 3 8 3s8-1.3 8-3-3.6-3-8-3-8 1.3-8 3Zm0 0v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />,
]

// 숫자가 붙은 기술 칩. 그 기술을 쓴 프로젝트를 칩 바로 아래 말풍선으로 보여준다.
// - 마우스: 칩에 올리면 열리고, 칩·말풍선 밖으로 나가면 닫힌다(말풍선으로 옮겨 가는 사이엔 닫히지 않게 잠깐 기다림)
// - 키보드: 칩에 포커스가 오면 열리고, 포커스가 칩·말풍선 밖으로 나가면 닫힌다
// - 터치: 누를 때마다 열고 닫는다. 바깥을 누르거나 Esc를 누르면 닫힌다
function SkillChip({ name, used, open, setOpen, onLight }) {
  const li = useRef(null)
  const timer = useRef(0)
  const [right, setRight] = useState(false)
  const pointer = useRef('')
  const reduce = useReducedMotion()
  const isOpen = open === name

  const show = () => {
    clearTimeout(timer.current)
    // 말풍선이 화면 오른쪽 밖으로 나가면 오른쪽 끝에 맞춘다
    const r = li.current.getBoundingClientRect()
    setRight(r.left + 260 > window.innerWidth - 16)
    setOpen(name)
  }
  const hide = () => { timer.current = setTimeout(() => setOpen((v) => (v === name ? null : v)), 140) }

  useEffect(() => {
    if (!isOpen) return
    const onDown = (e) => { if (!li.current.contains(e.target)) setOpen(null) }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(null) }
    // 스크롤·등장 애니메이션으로 칩이 커서 밑에서 움직이면 pointerleave가 안 올 때가 있어, 마우스 이동마다 직접 확인한다
    const onMove = (e) => { if (e.pointerType === 'mouse' && !li.current.contains(e.target)) {
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setOpen((v) => (v === name ? null : v)), 140)
    } }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointermove', onMove)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointermove', onMove)
    }
  }, [isOpen, setOpen, name])
  useEffect(() => () => clearTimeout(timer.current), [])

  const id = `uses-${name.replace(/\W+/g, '-')}`
  return (
    <li ref={li} className="chip-pop"
      onPointerEnter={(e) => e.pointerType === 'mouse' && show()} onPointerMove={(e) => e.pointerType === 'mouse' && clearTimeout(timer.current)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && hide()}
      onBlur={(e) => { if (!li.current.contains(e.relatedTarget)) setOpen((v) => (v === name ? null : v)) }}>
      <button type="button" aria-expanded={isOpen} aria-controls={id} aria-label={`${name}, 사용한 프로젝트 ${used.length}개`}
        onFocus={(e) => { if (e.target.matches(':focus-visible')) show() }}
        onPointerDown={(e) => { pointer.current = e.pointerType }}
        // 마우스는 이미 hover로 열려 있으니 클릭은 열린 채로 두고, 터치·키보드(Enter)는 누를 때마다 열고 닫는다
        onClick={() => { if (pointer.current === 'mouse' || !isOpen) show(); else setOpen(null); pointer.current = '' }}>
        <SkillIcon name={name} /><span className="sk__name">{name}</span><sup>{used.length}</sup>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div id={id} className={`pop${right ? ' pop--right' : ''}`} role="region" aria-label={`${name}을(를) 쓴 프로젝트`}
            initial={reduce ? false : { opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -4 }} transition={{ duration: 0.18 }}>
            <p className="pop__title"><b>{name}</b>을(를) 쓴 프로젝트</p>
            <ul>
              {used.map((p) => (
                <li key={p.id}>
                  <a href={`#p-${p.id}`} onClick={() => { setOpen(null); onLight(p.id) }}>
                    <b>{p.name}</b><span>{p.meta.find(([key]) => key === '역할')?.[1]}</span>
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  )
}

function Skills({ onLight }) {
  const [open, setOpen] = useState(null)
  return (
    <ol className="flow">
      {skills.map((g, k) => (
        <li key={g.title} className="card layer">
          <div className="layer__top">
            <span className="layer__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{SKILL_ICONS[k]}</svg>
            </span>
            <span className="layer__step tnum">0{k + 1} · {g.step}</span>
          </div>
          <h3>{g.title}</h3>
          <p>{g.desc}</p>
          <ul className="chips chips--grid">
            {g.items.map((s) => {
              const used = projectsBySkill[s]
              return used
                ? <SkillChip key={s} name={s} used={used} open={open} setOpen={setOpen} onLight={onLight} />
                : <li key={s} className="is-off"><SkillIcon name={s} /><span className="sk__name">{s}</span></li>
            })}
          </ul>
        </li>
      ))}
    </ol>
  )
}

export default function App() {
  const [lit, setLit] = useState(null)
  const light = (id) => { setLit(null); requestAnimationFrame(() => setLit(id)); setTimeout(() => setLit(null), 1800) }
  const field = useMemo(() => <StaticField color={color} muted={muted} dark />, [])
  const mobile = useMobile()
  useReveal()

  return (
    <>
      <ProgressRail items={nav} />

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          {hasWebGL && !mobile ? <Suspense fallback={field}><HeroField color={color} muted={muted} dark /></Suspense> : field}
          <div className="wrap">
            <div className="hero__copy">
              <Headline />
              <p className="lede">{hero.lede}</p>
              <div className="actions">
                <a className="btn btn--primary" href="#projects">프로젝트 보기</a>
                <a className="btn" href="#contact">이력서 다운로드</a>
              </div>
              <HeroLinks />
            </div>
          </div>
        </section>

        <section className="block alt" id="about" aria-labelledby="about-title">
          <div className="wrap">
            <div className="head"><span className="num">01</span><h2 id="about-title">저를 소개합니다.</h2><p>타고난 호기심, 의도가 담긴 설계.</p></div>
            <About />
          </div>
        </section>

        <section className="block" id="skills" aria-labelledby="skills-title">
          <div className="wrap">
            <div className="head"><span className="num">02</span><h2 id="skills-title">매일 쓰는 도구들.</h2><p>기술 옆 숫자는 그 기술을 쓴 프로젝트 수예요. 마우스를 올리거나 누르면 프로젝트가 보여요.</p></div>
            <Skills onLight={light} />
          </div>
        </section>

        <section className="block alt" id="projects" aria-labelledby="projects-title">
          <div className="wrap">
            <div className="head"><span className="num">03</span><h2 id="projects-title">주요 프로젝트.</h2><p>카드를 뒤집으면 주요 기여와 트러블슈팅이 나와요.</p></div>
            <div className="projects">{projects.map((p) => <FlipCard key={p.id} p={p} lit={lit === p.id} />)}</div>
            <p className="hint">GitHub에서 더 많은 작업 보기: <a href={GITHUB}>github.com/gxuoo</a></p>
          </div>
        </section>

        <section className="block" id="experience" aria-labelledby="exp-title">
          <div className="wrap">
            <div className="head"><span className="num">04</span><h2 id="exp-title">경험과 교육.</h2><p>배우고, 함께 만들며 성장해 온 과정이에요.</p></div>
            <Experience items={experience} />
          </div>
        </section>

        <section className="block alt" id="records" aria-labelledby="rec-title">
          <div className="wrap">
            <div className="head"><span className="num">05</span><h2 id="rec-title">수상 · 자격증.</h2><p>결과로 증명한 기록이에요.</p></div>
            <Records award={award} certs={certs} />
          </div>
        </section>

        {/* 마지막 마무리 띠: 한 화면을 다 쓰지 않고 내용만큼만. 연락 버튼은 첫 화면과 같은 것을 다시 쓰고, 푸터도 여기 합쳤다 */}
        <section className="block closing" id="contact" aria-labelledby="contact-title">
          <div className="wrap">
            <p className="closing__kicker"><span className="num">06</span>연락처</p>
            <h2 id="contact-title">데이터까지 책임지는 프론트엔드 개발자를 찾고 있다면,<br />편하게 연락 주세요.</h2>
            <p className="closing__lede">Email 버튼을 누르면 메일 주소가 복사돼요.</p>
            <HeroLinks />
            <div className="closing__foot"><span>© 2026 임규영</span><span>정성껏 디자인하고, 목적 있게 만들었습니다.</span></div>
          </div>
        </section>
      </main>
    </>
  )
}
