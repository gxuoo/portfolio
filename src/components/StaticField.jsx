// WebGL을 못 쓰거나 Three.js를 불러오는 동안 보여 줄 정지 화면 (Canvas 2D, 한 번만 그림).
// HeroField와 같은 흐름의 한 순간: 흩어진 원천 글자 → 노드 ● ── ● → 갈래선 → 컬럼별 테이블 값.
import { useEffect, useRef } from 'react'
import { COUNT, LANES, SLOTS, NODES, FAN_END, BAD_RATE, RAW, COLUMNS, monoFont } from './pipeline'

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

export default function StaticField({ color, muted, dark }) {
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current
    const draw = () => {
      const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2)
      cv.width = r.width * dpr; cv.height = r.height * dpr
      const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // 좁은 화면(모바일): 제목 위 커버 띠에 그리는 한 줄짜리 도식. 흩어진 글자 대신
      // 원천 글자 몇 개가 깔때기 모양으로 줄지어 노드에 모이고 → ● ── ● → 갈래선 → 테이블
      const W = r.width, H = r.height, narrow = W <= 900, unit = narrow ? H / 4.4 : H / 6.6, T = 40
      const [n0, n1, fe] = narrow ? [0.34, 0.42, 0.5] : [NODES[0], NODES[1], FAN_END]
      const cy = H / 2
      const laneY = (lane) => cy - (lane / (LANES - 1) - 0.5) * 2.6 * unit
      ctx.clearRect(0, 0, W, H)
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      ctx.font = monoFont(narrow ? 10 : 11)
      let s = 7
      const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
      const nx = [n0 * W, n1 * W]
      if (narrow) {
        // 깔때기: 왼쪽 열일수록 글자가 많고 넓게, 노드에 가까울수록 적고 좁게. 가까울수록 진하게
        const cols = 7, x0 = 12, x1 = nx[0] - 22
        for (let j = 0; j < cols; j++) {
          const f = j / (cols - 1)
          const rows = cols - j, half = (H / 2 - 14) * (1 - f * 0.82)
          for (let k = 0; k < rows; k++) {
            const y = rows === 1 ? cy : cy - half + (2 * half * k) / (rows - 1)
            const bad = rnd() < BAD_RATE
            ctx.fillStyle = bad ? muted : color
            ctx.globalAlpha = 0.28 + 0.5 * f
            ctx.fillText(RAW[Math.floor(rnd() * RAW.length)], x0 + (x1 - x0) * f, y + (rnd() - 0.5) * 4)
          }
        }
      } else {
        // 원천 스트림: 검증 노드로 수렴 (노드 뒤 패킷은 정지 화면에선 생략)
        for (let i = 0; i < COUNT; i++) {
          const a = rnd(), b = rnd(), c = rnd(), d = rnd()
          rnd()
          const t = (a + T * (0.018 + 0.012 * b)) % 1
          if (t > NODES[0] - 0.01) continue
          const bad = (i * 7919 % 100) / 100 < BAD_RATE
          const conv = smooth(0.2, NODES[0], t)
          const y = ((c - 0.5) * 5.2 + Math.sin(T * 0.5 + d * 6.2831) * 0.35) * (1 - conv * conv)
          ctx.fillStyle = bad || (dark && i % 2) ? muted : color
          ctx.globalAlpha = (dark ? 0.55 : 0.38) * smooth(0, 0.04, t)
          ctx.fillText(RAW[Math.floor(c * 997) % RAW.length], t * W, cy - y * unit)
        }
      }
      // 엣지와 갈래선
      const fanEnd = fe * W, x0 = fanEnd + (narrow ? 0.05 : 0.04) * W
      ctx.globalAlpha = dark ? 0.35 : 0.25
      ctx.strokeStyle = color; ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(nx[0], cy); ctx.lineTo(nx[1], cy)
      for (let l = 0; l < LANES; l++) {
        ctx.moveTo(nx[1], cy)
        ctx.bezierCurveTo((nx[1] + fanEnd) / 2, cy, (nx[1] + fanEnd) / 2, laneY(l), fanEnd, laneY(l))
        ctx.lineTo(x0, laneY(l))
      }
      ctx.stroke()
      // 노드
      ctx.globalAlpha = dark ? 0.95 : 0.85
      ctx.fillStyle = color; ctx.lineWidth = 2
      nx.forEach((x, k) => {
        ctx.beginPath(); ctx.arc(x, cy, 0.16 * unit, 0, Math.PI * 2); ctx.stroke()
        ctx.beginPath(); ctx.arc(x, cy, (k ? 0.075 : 0.05) * unit, 0, Math.PI * 2); ctx.fill()
      })
      // 컬럼 포트
      for (let l = 0; l < LANES; l++) {
        ctx.beginPath(); ctx.arc(fanEnd, laneY(l), 0.062 * unit, 0, Math.PI * 2); ctx.stroke()
        ctx.beginPath(); ctx.arc(fanEnd, laneY(l), 0.026 * unit, 0, Math.PI * 2); ctx.fill()
      }
      // 정형 테이블
      // 값끼리 겹치지 않게, 테이블 폭에 들어가는 만큼만 행을 그린다
      const x1 = W, slots = Math.max(1, Math.min(SLOTS, Math.floor((x1 - x0) / 66)))
      ctx.fillStyle = color
      COLUMNS.forEach(([, values], col) => {
        const lane = LANES - 1 - col
        for (let k = 0; k < slots; k++) {
          const fr = (k + 0.5) / slots
          ctx.globalAlpha = (dark ? 0.95 : 0.85) * (1 - smooth(0.82, 1, fr))
          ctx.fillText(values[(k * 3 + col) % values.length], x0 + (x1 - x0) * fr, laneY(lane))
        }
      })
    }
    draw()
    // 히어로 높이는 글꼴 로딩·화면 회전 등으로도 바뀌므로 크기 변화를 직접 본다
    const ro = new ResizeObserver(draw)
    ro.observe(cv)
    return () => ro.disconnect()
  }, [color, muted, dark])
  return <div className="field" aria-hidden="true"><canvas ref={ref} style={{ width: '100%', height: '100%' }} /></div>
}
