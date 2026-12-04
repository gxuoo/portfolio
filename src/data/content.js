// 포트폴리오 문구는 모두 여기서 관리해요. 비어 있는 값(0000.00 등)은 아직 확인되지 않은 사실이에요.
export const EMAIL = 'rbdud189@naver.com'
export const GITHUB = 'https://github.com/gxuoo'
export const LINKEDIN = 'https://www.linkedin.com/in/gxuoo'

export const nav = [
  ['about', '소개'], ['skills', '기술'], ['projects', '프로젝트'],
  ['experience', '경험'], ['records', '수상·자격증'], ['contact', '연락처'],
]

export const hero = {
  lines: ['데이터까지 이해하는', '프론트엔드 개발자,', '임규영입니다.'],
  lede: '화면 구현에서 멈추지 않고, 서비스의 품질을 결정하는 데이터까지 살피며 한 도메인을 끝까지 책임지는 개발자가 되고자 합니다.',
}

// **…** 로 감싼 부분은 화면에서 강조돼요
export const about = {
  title: ['AI 서비스의 품질은', '결국 **데이터**에서 결정됩니다.'],
  body: 'React로 웹 서비스를 만들며 **AI 기능**을 붙이다 보니, 화면이 아무리 좋아도 **데이터가 부정확하면 서비스가 신뢰를 잃는다**는 걸 배웠습니다. 그래서 프론트엔드에 데이터 엔지니어링과 머신러닝 역량을 더해, **웹과 데이터를 잇는** 실용적인 서비스를 만들고 있습니다.',
  role: ['프론트엔드 개발자', '데이터 엔지니어링 학습 중'],
  facts: [['학력', '세종대 소프트웨어학과'], ['학점', '3.83 / 4.5'], ['교육', 'SSAFY 데이터 트랙', '~ 현재']],
  ways: [
    ['끝까지 책임지기', '화면에서 멈추지 않고 배포와 운영까지 한 도메인을 끝까지 맡아요.'],
    ['근거로 검증하기', '결과를 데이터와 테스트로 확인하고, 믿을 수 있는 서비스를 만들어요.'],
    ['함께 성장하기', '동아리 Greedy에서 스터디 리드와 코드 리뷰어로 함께 배우는 문화를 만들었어요.'],
  ],
}

// 사용자 화면 → 서버 통신 → 데이터로 이어지는 순서. step은 흐름 위의 단계 이름
export const skills = [
  { step: '화면', title: '프론트엔드', desc: 'React와 Vite로 화면을 만들고, 재사용할 수 있는 컴포넌트와 커스텀 Hook으로 구조를 나눠요.', items: ['React', 'JavaScript', 'TypeScript', 'Vite', 'HTML & CSS', 'Figma'] },
  { step: '통신', title: '서버 통신 · 상태 관리', desc: 'TanStack Query와 Axios로 서버 상태를 관리하고, 로딩·에러·폴링 같은 비동기 흐름을 다뤄요.', items: ['TanStack Query', 'Axios', 'REST API', 'Git & GitHub'] },
  { step: '데이터', title: '데이터 · 인프라', desc: '데이터 분석과 배포 환경까지 다루며 서비스 전체 흐름을 이해하려고 해요.', items: ['Python', 'SQL', 'AWS S3', 'Docker'] },
]

export const projects = [
  {
    id: 'itsmine', lead: true, kicker: '대표 프로젝트 / 세종대 캡스톤디자인', name: '이츠마인',
    desc: '분실물 사진과 설명을 넣으면 AI가 습득물 후보를 찾아 근거와 함께 보여 주는 멀티모달 분실물 매칭 서비스.',
    meta: [['기간', '2026.03 ~ 2026.06'], ['팀 구성', '4명'], ['역할', '팀장 · 프론트엔드 전체']],
    stack: ['React', 'Axios', 'AWS S3', 'Docker'],
    contrib: [
      '9개 라우트를 페이지 · 컴포넌트 · 서비스 훅 · 전역 상태 4계층으로 분리',
      'useSearchTask · useCandidates · useMatches 커스텀 훅으로 통신과 폴링을 캡슐화',
      '결과 화면에 입력 이미지와 후보 이미지 비교, AI가 고른 이유 · 가중치 · 발견 날짜와 장소 표시',
      '백엔드가 발급한 S3 Presigned URL로 이미지를 클라이언트에서 직접 업로드',
      '교수 평가 시연용 OAuth 우회 데모 모드와 Docker 기반 로컬 개발 환경 구성',
    ],
    trouble: 'AI 매칭은 시간이 걸려 결과를 기다리는 동안 화면이 멈춘 것처럼 보였어요. 검색 태스크 상태를 폴링해 지금 어느 단계인지 보여 주고, 끝나거나 실패하면 폴링을 멈추며 사용자 확인을 기다릴 때와 백그라운드 탭에서는 요청하지 않도록 했어요.',
    outcome: '개발 · 배포 완료 · 팀 실험 기준 R@1 0.835',
  },
  {
    id: 'zupzup', kicker: '동아리 팀 프로젝트 / 캠퍼스 분실물', name: '세종 줍줍',
    desc: '개발 동아리 Greedy에서 만든 교내 분실물 등록 · 조회 플랫폼.',
    meta: [['기간', '2025.07 ~ 2026.04'], ['팀 구성', '6명 · 프론트엔드 3 · 백엔드 3'], ['역할', '프론트엔드 · 분실물 등록 화면']],
    stack: ['React', 'TypeScript', 'Kakao Map API', 'MSW'],
    contrib: [
      'Kakao Map API로 교내 건물 구역을 지정하고, 구역을 골라 위치를 입력하도록 구현 (선택 구역 색 변경 · 팝업)',
      '이미지와 등록 정보를 하나의 FormData로 전송',
      'MSW로 API 모킹 적용',
    ],
    trouble: '분실 위치를 글로 적기 애매하다는 점에서 출발했어요. 지도 위에 교내 건물 구역을 나눠 두고 구역을 누르는 것으로 위치를 입력하게 바꿔, 선택한 구역은 색과 팝업으로 바로 확인할 수 있게 했어요.',
    outcome: '배포 · 운영 여부 입력 필요',
  },
]

// 경험: 위쪽 기간 막대 차트와 아래 상세 카드가 같은 데이터를 쓴다. 시간순(오래된 것부터).
// start/end는 'YYYY.MM' 또는 'YYYY'. end가 null이면 '현재'까지, start가 null이면 기간 미정(막대 대신 점선 안내)
export const experience = [
  { id: 'univ', kind: '교육', title: '세종대학교 소프트웨어학과', short: '세종대 소프트웨어학과', start: '2020.03', end: '2026.08', who: '학사 졸업 · 학점 3.83 / 4.5 · 전공 3.72', body: '캡스톤디자인에서 이츠마인 팀장을 맡아 기획부터 배포까지 이끌었어요.' },
  { id: 'badminton', kind: '활동', title: '배드민턴 동아리 세콕세콕', short: '배드민턴 동아리 세콕세콕', start: '2024.03', end: '2026.08', who: '세종대학교 · 사무부 운영진(재정) · 2024.07부터 1년 6개월', body: '회비와 정기운동 입장료, 기수별 예산을 관리했어요. 카톡 공지와 흩어진 페이지로 남던 운영 기록을 노션 워크스페이스로 다시 짜고, 정리한 역할 기준으로 후임 운영진에게 인수인계했어요.' },
  { id: 'greedy', kind: '활동', title: '개발 동아리 Greedy', short: '개발 동아리 Greedy', start: '2025.03', end: '2026.08', who: '세종대학교 · 프론트엔드 스터디 멘티 → 스터디 리드 → 코드 리뷰어', body: 'JavaScript · React 미션을 GitHub PR로 주고받는 스터디에서 멘티로 시작해 스터디 리드(2025.09~12), 코드 리뷰어(2026.03~08)를 맡았어요. 네이밍 · 컴포넌트 책임 분리 · 상태 관리 구조를 기준으로 리뷰했어요.' },
  { id: 'ssafy', kind: '교육', title: 'SSAFY 16기 데이터 트랙', short: 'SSAFY 데이터 트랙', start: '2026.07', end: null, who: '삼성청년SW·AI아카데미 · 대전 · 2027.06 수료 예정', body: 'Vue.js · Django 웹 개발, DB 설계와 SQL, 데이터 수집 · 분석, 머신러닝, Kafka · Spark · Airflow 데이터 파이프라인을 배우고 있어요. AI 챌린지(VQA)에 두 번 참여했어요.' },
]

// 수상: 넓은 카드 한 장으로 자세히. 노션 주의: 'AI 매칭 구현'으로 쓰지 않기(매칭 연산 연동은 24시간 안에 못 함)
export const award = {
  when: '2025.06', title: '제12회 세종대학교 SW·AI 해커톤', prize: '장려상', host: '세종대학교 소프트웨어융합대학',
  summary: '학습 성향 진단 결과로 성향이 맞는 학습자끼리 스터디를 이어 주는 서비스 \'브루디\'를 24시간 동안 만들었어요.',
  facts: [['기간', '24시간'], ['팀', '5명 · 백엔드 2 · 프론트엔드 2 · 디자이너 1'], ['역할', '프론트엔드']],
  did: [
    '디자이너의 피그마 와이어프레임을 바탕으로 공통 컴포넌트와 레이아웃 구성',
    '학습 성향 테스트 흐름 전체 구현 (시작 · 질문 · 결과 화면)',
    '스터디 매칭 · 랭킹 화면 구현',
  ],
  stack: ['React', 'TypeScript', 'Zustand'],
}

// 자격증 · 어학: 작은 카드. 최신순
export const certs = [
  { icon: 'cert', when: '2026.09', title: '정보처리기사', sub: '한국산업인력공단', tag: '자격증' },
  { icon: 'db', when: '2026.06', title: 'SQLD', sub: 'SQL 개발자 · 한국데이터산업진흥원', tag: '자격증' },
  { icon: 'talk', when: '2026.09', title: 'TOEIC Speaking', sub: 'Intermediate Mid 2 · 120 / 200', tag: '어학' },
]

// 칩 숫자를 프로젝트 기술 목록에서 계산해요. 칩 이름과 프로젝트 기술 이름이 같아야 연결돼요.
export const projectsBySkill = projects.reduce((acc, p) => {
  p.stack.forEach((s) => { (acc[s] ||= []).push(p) })
  return acc
}, {})
