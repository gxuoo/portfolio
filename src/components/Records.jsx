// 수상 · 자격증: 위에는 수상 한 건을 넓은 카드로 자세히, 아래에는 자격증 · 어학을 작은 카드 세 장으로.
const ICONS = {
  trophy: <path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4m-4 3h8m-6-3h4" />,
  cert: <path d="M5 4h14v11H5zM9 8h6m-6 3h4M10 15v5l2-1.5 2 1.5v-5" />,
  db: <path d="M5 6c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5-3.1-2.5-7-2.5S5 4.6 5 6Zm0 0v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5" />,
  talk: <path d="M4 5h16v10H10l-4 4v-4H4zM8 9h8m-8 3h5" />,
}
const Icon = ({ name }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{ICONS[name]}</svg>
)

export default function Records({ award, certs }) {
  return (
    <div className="recs">
      <article className="card award">
        <div className="award__main">
          <p className="award__top">
            <span className="award__icon"><Icon name="trophy" /></span>
            <span className="badge">수상</span>
            <time className="tnum">{award.when}</time>
          </p>
          <h3>{award.title} <em>{award.prize}</em></h3>
          <p className="award__host">{award.host}</p>
          <p className="award__sum">{award.summary}</p>
          <dl className="award__facts">
            {award.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </div>
        <div className="award__side">
          <h4>내 담당</h4>
          <ul className="award__did">{award.did.map((d) => <li key={d}>{d}</li>)}</ul>
          <ul className="chips">{award.stack.map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
      </article>
      <ul className="certs">
        {certs.map((c) => (
          <li key={c.title} className="card cert">
            <span className="cert__icon"><Icon name={c.icon} /></span>
            <div className="cert__meta"><span className="badge">{c.tag}</span><time className="tnum">{c.when}</time></div>
            <h3>{c.title}</h3>
            <p>{c.sub}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
