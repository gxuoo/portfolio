import { useEffect, useRef, useState } from 'react'
import ToTop from './ToTop'
// 사이트 내비게이션. 두 가지 모습을 오간다.
// - 첫 화면(히어로): 왼쪽은 데이터가 흐르는 자리라 비워 두고, 브랜드·메뉴는 오른쪽 위 가로 헤더,
//   푸터 문구는 오른쪽 아래에 둔다.
// - 스크롤해 내려가면: 헤더는 위로, 푸터는 아래로 스르륵 빠지고, 이어서 왼쪽 세로 사이드 메뉴가 한꺼번에 나타난다(CSS 전환).
//   지금 읽는 섹션의 메뉴만 커지며 그 아래 얇은 선이 섹션 안 진행만큼 찬다.
// 901–1279px(작은 노트북)에선 왼쪽 메뉴가 숫자만 보이는 좁은 레일이 되고, 이름은 hover 때 말풍선으로 나온다.
// 모바일(900px 이하)은 늘 상단 바 하나. 바의 '02 / 06 기술'을 누르면 섹션 목록이 아래로 펼쳐진다.
export default function ProgressRail({ items }) {
  const root = useRef(null)
  const [active, setActive] = useState(-1)
  const [atHero, setAtHero] = useState(true)
  const [open, setOpen] = useState(false)

  // 모바일 메뉴: 바깥을 누르거나 Esc를 누르면 닫힌다
  useEffect(() => {
    if (!open) return
    const onDown = (e) => { if (!root.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const y = window.scrollY
      setAtHero(y < window.innerHeight * 0.45)
      const els = items.map(([id]) => document.getElementById(id))
      if (els.some((el) => !el)) return
      const tops = els.map((el) => el.getBoundingClientRect().top + y)
      const ref = y + window.innerHeight * 0.4
      const docEnd = document.documentElement.scrollHeight
      const atEnd = y + window.innerHeight >= docEnd - 2
      const n = tops.length
      let i = -1
      for (let k = 0; k < n; k++) if (tops[k] <= ref) i = k
      if (atEnd) i = n - 1
      let f = 0
      if (atEnd) f = 1
      else if (i >= 0) {
        const end = i < n - 1 ? tops[i + 1] : docEnd - window.innerHeight * 0.6
        f = Math.max(0, Math.min(1, (ref - tops[i]) / (end - tops[i])))
      }
      const total = i < 0 ? 0 : (i + f) / n
      root.current?.style.setProperty('--f', f.toFixed(4))
      root.current?.style.setProperty('--p', total.toFixed(4))
      setActive(i)
    }
    const queue = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    const ro = new ResizeObserver(queue)
    ro.observe(document.body)
    return () => {
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      ro.disconnect()
      if (raf) cancelAnimationFrame(raf)
    }
  }, [items])

  const pad = (k) => String(k + 1).padStart(2, '0')
  const current = active >= 0 ? items[active] : null
  return (
    <>
    {/* 첫 화면 전용 헤더·푸터. 숨었을 땐 inert로 포커스·스크린리더에서도 빠진다 */}
    <div className={`herohead${atHero ? '' : ' is-gone'}`} inert={!atHero}>
      <a className="brand" href="#top">임규영<span>.</span></a>
      <nav aria-label="섹션">
        <ol>
          {items.map(([id, label], k) => (
            <li key={id}><a href={`#${id}`}><b className="tnum">{pad(k)}</b>{label}</a></li>
          ))}
        </ol>
      </nav>
    </div>
    <div className={`herofoot${atHero ? '' : ' is-gone'}`} inert={!atHero}>
      <span>정성껏 디자인하고,<br />목적 있게 만들었습니다.</span>
      <span>© 2026 임규영</span>
    </div>
    <header className={`sidenav${atHero ? ' is-hero' : ''}${open ? ' is-open' : ''}`} ref={root}>
      <a className="brand" href="#top">임규영<span>.</span></a>
      <nav className="sidenav__menu" id="section-menu" aria-label="섹션" onClick={(e) => { if (e.target.closest('a')) setOpen(false) }}>
        <ol>
          {items.map(([id, label], k) => (
            <li key={id} className={k < active ? 'is-past' : k === active ? 'is-active' : undefined}>
              <a href={`#${id}`} aria-current={k === active ? 'location' : undefined}>
                <b className="tnum">{pad(k)}</b>
                <span className="sidenav__label">{label}</span>
              </a>
              <span className="sidenav__bar" aria-hidden="true" />
            </li>
          ))}
        </ol>
      </nav>
      <button className="sidenav__now tnum" type="button" aria-expanded={open} aria-controls="section-menu"
        aria-label={`섹션 메뉴 ${open ? '닫기' : '열기'}, 지금 ${current ? current[1] : '인트로'}`} onClick={() => setOpen((v) => !v)}>
        <b>{current ? pad(active) : '00'}</b> / {pad(items.length - 1)}<em>{current ? current[1] : '인트로'}</em>
        <svg className="sidenav__chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <div className="sidenav__foot">
        <span>정성껏 디자인하고,<br />목적 있게 만들었습니다.</span>
        <span>© 2026 임규영</span>
      </div>
      <span className="sidenav__meter" aria-hidden="true" />
    </header>
    <ToTop active={active} total={items.length} shown={!atHero} />
    </>
  )
}
