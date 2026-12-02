// 기술 버튼 앞의 작은 아이콘. 로고는 Simple Icons(CC0)에서 필요한 것만 가져와 단색(currentColor)으로 그린다.
// 로고가 없는 항목(REST API, SQL, AWS S3)은 선 아이콘으로 대신한다.
import { siReact, siJavascript, siTypescript, siVite, siHtml5, siFigma, siReactquery, siAxios, siGit, siPython, siDocker } from 'simple-icons'

const LOGOS = {
  React: siReact, JavaScript: siJavascript, TypeScript: siTypescript, Vite: siVite, 'HTML & CSS': siHtml5,
  Figma: siFigma, 'TanStack Query': siReactquery, Axios: siAxios, 'Git & GitHub': siGit, Python: siPython, Docker: siDocker,
}
const LINES = {
  'REST API': 'M7 7h11m0 0-3-3m3 3-3 3M17 17H6m0 0 3-3m-3 3 3 3',
  SQL: 'M5 6c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5-3.1-2.5-7-2.5S5 4.6 5 6Zm0 0v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5',
  'AWS S3': 'M4 6c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5M4 6c0-1.4 3.6-2.5 8-2.5s8 1.1 8 2.5M4 6l2 12.5c.3 1.2 2.8 2 6 2s5.7-.8 6-2L20 6',
}

export default function SkillIcon({ name }) {
  const logo = LOGOS[name]
  if (logo) return <svg className="sk-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={logo.path} /></svg>
  return (
    <svg className="sk-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={LINES[name] ?? 'M12 4v16M4 12h16'} />
    </svg>
  )
}
