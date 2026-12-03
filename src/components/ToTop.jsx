// '맨 위로' 버튼 = 엘리베이터 층 표시. 섹션 수만큼 쌓인 눈금 중 지금 섹션(층)이 켜져 있고,
// hover하면 지금 층에서 맨 위층까지 불빛이 타고 올라간다. 누르면 거리와 상관없이 짧은 시간 안에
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

const pad = (n) => String(n).padStart(2, '0')

// active: 지금 섹션 번호(-1 = 첫 화면), total: 섹션 수. 0층이 첫 화면(맨 위)
export default function ToTop({ active = -1, total = 6 }) {
  const here = active + 1
  return (
    <a className="totop" href="#top" onClick={(e) => { e.preventDefault(); scrollToTop() }}>
      <span className="totop__lift" aria-hidden="true">
        {Array.from({ length: total + 1 }, (_, i) => (
          <i key={i} className={i === here ? 'is-here' : i < here ? 'is-up' : undefined} style={{ '--d': here - i }} />
        ))}
      </span>
      <span className="totop__txt">
        <b>맨 위로</b>
        <span className="tnum" aria-hidden="true">{pad(here)} → 00</span>
      </span>
    </a>
  )
}
