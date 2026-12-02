// 경험: 위쪽은 2020 → 지금 가로 시간축 위의 기간 막대(교육은 채운 막대, 활동은 테두리 막대),
// 아래는 같은 순서의 상세 카드. 막대나 카드에 마우스를 올리면(키보드 포커스도) 짝이 함께 켜지고 나머지는 흐려진다.
// 강조 상태는 className 대신 data-on으로 둔다(스크롤 등장 효과가 붙인 클래스를 리렌더가 지우지 않도록).
// 기간 미정(start가 null)인 항목은 막대 대신 점선 트랙에 '기간 입력 필요'를 표시한다.
import { useState } from 'react'

const toMonths = (v) => {
  const [y, m = '1'] = String(v).split('.')
  return Number(y) * 12 + Number(m) - 1
}
const now = new Date()
const NOW = now.getFullYear() * 12 + now.getMonth()

// 종류별 막대 · 태그 모양: 교육은 채운 막대, 활동은 테두리 막대
const KIND = { 교육: '', 활동: ' is-act' }

const label = (it) => {
  if (!it.start) return '기간 입력 필요'
  return `${it.start} ~ ${it.end ?? '현재'}`
}

export default function Experience({ items }) {
  const [on, setOn] = useState(null)
  const dated = items.filter((it) => it.start)
  const from = Math.floor(Math.min(...dated.map((it) => toMonths(it.start))) / 12) * 12
  const to = Math.max(NOW + 1, ...dated.map((it) => (it.end ? toMonths(it.end) + 1 : NOW + 1)))
  const span = to - from
  const pct = (m) => `${((m - from) / span) * 100}%`
  const years = []
  for (let y = from / 12; y * 12 < to; y++) years.push(y)

  const bind = (id) => ({
    onPointerEnter: () => setOn(id), onPointerLeave: () => setOn(null),
    onFocus: () => setOn(id), onBlur: () => setOn(null),
  })

  return (
    <div className="exp" data-on={on ?? undefined}>
      <div className="gantt" aria-hidden="true">
        <div className="gantt__axis">
          {/* '지금' 표시와 겹치는 연도 글자는 생략 */}
          {years.filter((y) => Math.abs(y * 12 - NOW) > 4).map((y) => <span key={y} className="tnum" style={{ left: pct(y * 12) }}>{y}</span>)}
          <span className="gantt__now" style={{ left: pct(NOW) }}>지금</span>
        </div>
        <ol className="gantt__rows">
          {items.map((it, k) => {
            const s = it.start ? toMonths(it.start) : null
            const e = it.end ? toMonths(it.end) + 1 : NOW + 1
            return (
              <li key={it.id} className="gantt__row" data-on={on === it.id || undefined} {...bind(it.id)}>
                <span className="gantt__label">{it.short}</span>
                <span className="gantt__track">
                  {years.map((y) => <i key={y} className="gantt__tick" style={{ left: pct(y * 12) }} />)}
                  <i className="gantt__nowline" style={{ left: pct(NOW) }} />
                  {s === null
                    ? <span className="gantt__tbd">기간 입력 필요</span>
                    : <span className={`gantt__bar${KIND[it.kind] ?? ''}${it.end ? '' : ' is-open'}`}
                        style={{ left: pct(s), width: `${((e - s) / span) * 100}%`, '--i': k }} />}
                </span>
              </li>
            )
          })}
        </ol>
        <p className="gantt__legend"><i /> 교육 <i className="is-act" /> 활동</p>
      </div>
      <ol className="exp__cards">
        {items.map((it) => (
          <li key={it.id} className="card exp__card" data-on={on === it.id || undefined} tabIndex={0} {...bind(it.id)}>
            <div className="exp__meta">
              <span className={`exp__kind${KIND[it.kind] ?? ''}`}>{it.kind}</span>
              <time className={`tnum${it.start ? '' : ' is-tbd'}`}>{label(it)}</time>
            </div>
            <h3>{it.title}</h3>
            <p className="exp__who">{it.who}</p>
            <p>{it.body}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
