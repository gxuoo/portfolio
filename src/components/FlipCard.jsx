// 프로젝트 카드 3D 플립 (장면 03 변형). Motion으로 뒤집고, 마우스 쪽으로 살짝 기운다.
import { useRef, useState } from 'react'
import { motion, useAnimate, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { GITHUB } from '../data/content'

const EASE = [0.16, 1, 0.3, 1]

export default function FlipCard({ p, lit }) {
  const [flipped, setFlipped] = useState(false)
  const [scope, animate] = useAnimate()
  const reduce = useReducedMotion()
  const frontBtn = useRef(null)
  const backBtn = useRef(null)

  // 기울기: 마우스 위치 → 스프링
  const rx = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 })
  const ry = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 })
  const onMove = (e) => {
    if (reduce || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 4)
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 4)
  }
  const onLeave = () => { rx.set(0); ry.set(0) }

  const toggle = async () => {
    const next = !flipped
    setFlipped(next)
    const from = next ? 0 : 180, to = next ? 180 : 0
    if (reduce) {
      animate(scope.current, { rotateY: to }, { duration: 0 })
    } else {
      // 뒤집히는 중간에 앞으로 80px 들렸다가 내려앉는다
      animate(scope.current, { rotateY: [from, to], z: [0, 80, 0] }, { duration: 0.9, ease: EASE })
    }
    setTimeout(() => (next ? backBtn : frontBtn).current?.focus({ preventScroll: true }), reduce ? 0 : 450)
  }

  const chips = <ul className="chips">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>

  return (
    <article className={`flip${p.lead ? ' lead' : ''}${lit ? ' is-lit' : ''}`} id={`p-${p.id}`} aria-labelledby={`t-${p.id}`}
      onPointerMove={onMove} onPointerLeave={onLeave}>
      <motion.div className="tilt" style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}>
        <div className="flip__inner" ref={scope}>
          <div className="face face--front" aria-hidden={flipped} inert={flipped ? true : undefined}>
            <div className="shot">{p.name} 서비스 스크린샷 자리</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <span className="kicker">{p.kicker}</span>
              <h3 id={`t-${p.id}`}>{p.name}</h3>
              <p className="desc">{p.desc}</p>
              <dl className="meta">{p.meta.map(([k, v]) => [<dt key={k}>{k}</dt>, <dd key={k + 'v'} className="tnum">{v}</dd>])}</dl>
              <div className="row">{chips}<button ref={frontBtn} className="btn more" type="button" onClick={toggle} aria-pressed="false">기여 보기</button></div>
            </div>
          </div>
          <div className="face face--back" aria-hidden={!flipped} inert={!flipped ? true : undefined}>
            <span className="kicker">{p.name} · 뒷면</span>
            <div className="back-block"><h4>주요 기여</h4><ul>{p.contrib.map((c) => <li key={c}>{c}</li>)}</ul></div>
            <div className="back-block"><h4>트러블슈팅</h4><p className="trouble">{p.trouble}</p></div>
            <span className="badge" style={{ alignSelf: 'flex-start' }}>{p.outcome}</span>
            <div className="row">
              <div className="links"><a href={GITHUB}>GitHub</a><a href={`#p-${p.id}`}>데모 보기</a></div>
              <button ref={backBtn} className="btn more" type="button" onClick={toggle} aria-pressed="true">앞면으로</button>
            </div>
          </div>
        </div>
      </motion.div>
    </article>
  )
}
