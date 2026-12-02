# 임규영 포트폴리오 (React + R3F + Motion)

데이터까지 이해하는 프론트엔드 개발자 임규영의 포트폴리오 사이트입니다. (초안)

```bash
npm install
npm run dev      # 개발 서버
npm run build    # dist/에 배포용 파일
npm run lint     # oxlint
```

## 구조
- `src/data/content.js`: 모든 문구와 프로젝트·경험·수상 데이터. 아직 확인되지 않은 값은 `0000.00`으로 남겨 둡니다.
- `src/components/HeroField.jsx`: 히어로의 데이터 흐름 그래픽. React Three Fiber 셰이더, 별도 청크로 지연 로딩.
- `src/components/StaticField.jsx`: WebGL이 없거나 모바일일 때, Three.js를 불러오는 동안 보이는 정지 화면(Canvas 2D).
- `src/components/ProgressRail.jsx`: 첫 화면 헤더·푸터와 스크롤 후 왼쪽 섹션 메뉴(모바일은 상단 바 드롭다운).
- `src/components/HeroLinks.jsx`: GitHub · LinkedIn · Email(누르면 주소 복사) 버튼.
- `src/components/SkillIcon.jsx`: 기술 버튼 아이콘([Simple Icons](https://simpleicons.org), CC0).
- `src/components/FlipCard.jsx`: 프로젝트 카드 3D 플립.
- `src/components/Experience.jsx`: 경험 기간 막대 차트와 연결된 상세 카드.
- `src/components/Records.jsx`: 수상 카드와 자격증·어학 카드.

## 접근성
- 움직임 줄이기 설정이면 Motion 애니메이션과 스크롤 등장 효과를 끕니다.
- 히어로 그래픽은 화면 밖이거나 움직임 줄이기 설정이면 렌더링을 멈춥니다.
