// 히어로 데이터 파이프라인 공통 설정 (HeroField, StaticField가 같이 쓴다)
// 흐름(DAG): 흩어진 원천 데이터 → ● 검증 노드(깨진 값은 떨어짐) ── 엣지 ── ● 파싱 노드 → 컬럼별로 갈라져 정형 테이블
export const COUNT = 1100 // 원천 스트림 입자 수
export const LANES = 6
export const SLOTS = 5 // 테이블 한 컬럼에 동시에 보이는 행 수
// 흐름 위 위치(0 = 왼쪽 끝, 1 = 오른쪽 끝): 검증 노드, 파싱 노드, 갈래가 레인에 닿는 곳
export const NODES = [0.6, 0.68]
export const FAN_END = 0.75
export const BAD_RATE = 0.14 // 검증에서 걸러지는 비율

// 원천 데이터 조각: 의미 없이 흩어진 문자·숫자·기호
export const RAW = [...'ABCDEFGHKMNPRSTWXYZaehkmnrstxz0123456789{}[]:"#@$&*<>=']
// 깨진 값: 수집 게이트에서 걸러진다
export const BAD = ['??', 'NaN', 'null', '#ERR', 'N/A', '�']
// 정제 후 컬럼(위 레인부터). 같은 컬럼엔 같은 타입의 값만 흐른다
export const COLUMNS = [
  ['id', ['id:42', 'id:107', 'id:9', 'id:381', 'id:56', 'id:1204', 'id:77', 'id:613']],
  ['ts', ['09:41:07', '14:03:22', '23:59:01', '07:12:45', '11:20:58', '18:06:33', '02:47:19', '16:30:00']],
  ['user', ['u_kyu', 'u_ann', 'u_dev', 'u_min', 'u_joy', 'u_lee', 'u_park', 'u_sol']],
  ['event', ['click', 'view', 'order', 'login', 'scroll', 'signup', 'pay', 'share']],
  ['value', ['12,000', '3.14', '980', '42.5', '7,200', '0.82', '1,530', '64']],
  ['flag', ['true', 'false', 'true', 'false', 'true', 'true', 'false', 'true']],
]
export const PER_COL = 8

export const RAW0 = 0
export const BAD0 = RAW.length
export const COL0 = BAD0 + BAD.length
export const DOT = COL0 + COLUMNS.length * 8 // 엣지 위를 흐르는 패킷(•)
export const ENTRIES = [...RAW, ...BAD, ...COLUMNS.flatMap(([, v]) => v), '\u2022']

const FONT = 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace'
export const monoFont = (px, weight = 600) => `${weight} ${px}px ${FONT}`

// 모든 토큰을 한 장의 캔버스에 줄지어 그리고, 각 토큰의 uv 사각형(x, y, w, h)을 돌려준다
export function makeAtlas(size = 1024) {
  const cv = document.createElement('canvas')
  cv.width = cv.height = size
  const ctx = cv.getContext('2d')
  const rowH = 56, pad = 6
  ctx.font = monoFont(40)
  ctx.fillStyle = '#fff'
  ctx.textBaseline = 'middle'
  const rects = new Float32Array(ENTRIES.length * 4)
  let x = 0, y = 0
  ENTRIES.forEach((text, i) => {
    const w = Math.ceil(ctx.measureText(text).width) + pad * 2
    if (x + w > size) { x = 0; y += rowH }
    ctx.fillText(text, x + pad, y + rowH / 2 + 2)
    // CanvasTexture는 위아래가 뒤집혀 올라가므로 v는 아래에서부터 센다
    rects.set([x / size, 1 - (y + rowH) / size, w / size, rowH / size], i * 4)
    x += w
  })
  return { canvas: cv, rects }
}
