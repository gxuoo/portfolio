// 첫 화면 아래 연락 버튼 3개: GitHub·LinkedIn은 새 탭으로 열고, 이메일은 누르면 주소를 복사한다.
import { useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { EMAIL, GITHUB, LINKEDIN } from '../data/content'

const GithubIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.82-.26.82-.57v-2.04c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.62-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.69.83.57A12 12 0 0 0 12 .3" /></svg>
)
const LinkedinIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zm1.78 13.02H3.56V9h3.56v11.45zM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" /></svg>
)
const MailIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2.5" y="4.5" width="19" height="15" rx="2.5" /><path d="m3 6.5 9 6.5 9-6.5" /></svg>
)
const CheckIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
)

export default function HeroLinks() {
  const [copied, setCopied] = useState(false)
  const reduce = useReducedMotion()
  const timer = useRef(0)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      clearTimeout(timer.current)
      setCopied(true)
      timer.current = setTimeout(() => setCopied(false), 2000)
    } catch {
      // 클립보드를 못 쓰는 환경이면 메일 앱으로 연다
      location.href = `mailto:${EMAIL}`
    }
  }

  const swap = reduce ? {} : { initial: { y: 8, opacity: 0 }, animate: { y: 0, opacity: 1 }, exit: { y: -8, opacity: 0 }, transition: { duration: 0.2 } }

  return (
    <div className="links">
      <a className="link" href={GITHUB} target="_blank" rel="noreferrer"><GithubIcon />GitHub</a>
      <a className="link" href={LINKEDIN} target="_blank" rel="noreferrer"><LinkedinIcon />LinkedIn</a>
      <button className={`link${copied ? ' is-done' : ''}`} type="button" onClick={copy} title={`${EMAIL} 복사`}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={copied ? 'done' : 'idle'} className="link__in" {...swap}>
            {copied ? <><CheckIcon />복사됨</> : <><MailIcon />Email</>}
          </motion.span>
        </AnimatePresence>
      </button>
      <span className="sr-only" aria-live="polite">{copied ? `${EMAIL} 를 클립보드에 복사했어요.` : ''}</span>
    </div>
  )
}
