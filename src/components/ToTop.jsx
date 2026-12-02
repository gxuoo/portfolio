// '맨 위로' 버튼. 원형 아이콘 둘레의 링이 페이지를 읽은 만큼(--p, 왼쪽 메뉴가 계산) 차 있고,
// 누르면 거리와 상관없이 짧은 시간 안에 빠르게 가속했다가 부드럽게 멈추며 맨 위로 올라간다.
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

export default function ToTop({ className = '' }) {
  return (
    <a className={`totop ${className}`} href="#top" onClick={(e) => { e.preventDefault(); scrollToTop() }}>
      <span className="totop__ring" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 18V6m0 0-5 5m5-5 5 5" /></svg>
      </span>
      맨 위로
    </a>
  )
}
