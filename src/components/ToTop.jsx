// 오른쪽 아래에 떠 있는 '맨 위로' 아이콘 버튼(첫 화면에선 숨김). 위 화살표 아래 엘리베이터 층 표시가 있어
// 섹션 수만큼 쌓인 눈금 중 지금 섹션(층)이 켜져 있고, hover하면 지금 층에서 맨 위층까지 불빛이 타고 올라간다. 누르면 거리와 상관없이 짧은 시간 안에
// 빠르게 가속했다가 부드럽게 멈추며 올라가고, 그동안 켜진 눈금도 실제로 한 층씩 위로 옮겨 간다.
// 움직임 줄이기 설정이면 바로 이동한다. 올라가는 중 휠·터치·키 입력이 있으면 멈춘다.
const ease = (t) => (t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2) // easeInOutQuint

function scrollToTop() {
  const from = window.scrollY
  const done = () => document.querySelector('.brand')?.focus({ preventScroll: true })
  if (from <= 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { window.scrollTo(0, 0); done(); return }
  const html = document.documentElement
  const prev = html.style.scrollBehavior
  html.style.scrollBehavior = 'auto' // CSS 부드러운 스크롤과 겹치지 않게
  const duration = Math.min(900, 420 + from * 0.04)
  const start = performance.now()
  let raf = 0
  const stop = () => {
    cancelAnimationFrame(raf)
    html.style.scrollBehavior = prev
    ;['wheel', 'touchstart', 'keydown'].forEach((t) => window.removeEventListener(t, stop))
  }
  ;['wheel', 'touchstart', 'keydown'].forEach((t) => window.addEventListener(t, stop, { passive: true }))
  const step = (now) => {
    const t = Math.min(1, (now - start) / duration)
    window.scrollTo(0, from * (1 - ease(t)))
    if (t < 1) raf = requestAnimationFrame(step)
    else { stop(); done() }
  }
  raf = requestAnimationFrame(step)
}

// active: 지금 섹션 번호(-1 = 첫 화면), total: 섹션 수, shown: 보일지. 0층이 첫 화면(맨 위)
export default function ToTop({ active = -1, total = 6, shown = true }) {
  const here = active + 1
  return (
    <a className={`totop${shown ? '' : ' is-hidden'}`} href="#top" aria-label="맨 위로" inert={!shown}
      onClick={(e) => { e.preventDefault(); scrollToTop() }}>
      <span className="totop__tip" aria-hidden="true">맨 위로</span>
      <svg className="totop__arrow" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 14l5-5 5 5" /></svg>
      <span className="totop__lift" aria-hidden="true">
        {Array.from({ length: total + 1 }, (_, i) => (
          <i key={i} className={i === here ? 'is-here' : i < here ? 'is-up' : undefined} style={{ '--d': here - i }} />
        ))}
      </span>
    </a>
  )
}
