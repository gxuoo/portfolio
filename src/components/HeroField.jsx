// 히어로 전체 배경: 데이터 파이프라인 DAG (비정형 → 정형).
// 왼쪽(소개글 뒤)에서 흩어진 원천 데이터(문자·숫자·기호)가 깔때기처럼 모여
// ● 검증 노드로 수렴한다. 깨진 값(NaN, null, #ERR…)은 노드 앞에서 떨어지고,
// 통과한 값은 패킷(•)이 되어 엣지를 따라 ● 파싱 노드로 간다. 거기서 컬럼 수만큼 갈라져
// 타입이 맞춰진 값(id, ts, user, event, value, flag)이 한 행씩 나란히 흐르는 테이블이 된다.
// - 위치·글자는 전부 셰이더에서 시간으로 계산한다(GPU). 글자는 빌보드 사각형에 아틀라스를 입혀 그린다.
// - 라이트/다크마다 농도를 따로 둔다. 흰 바탕에선 진한 파랑이 무거워 보이므로 더 옅게.
// - 화면 밖이거나 움직임 줄이기 설정이면 렌더링을 멈춘다(frameloop "demand").
import { useMemo, useRef, useState } from 'react'
import { Canvas, extend, useFrame, useThree } from '@react-three/fiber'
import { shaderMaterial, PerformanceMonitor } from '@react-three/drei'
import { useInView, useReducedMotion } from 'motion/react'
import * as THREE from 'three'
import {
  COUNT, LANES, SLOTS, NODES, FAN_END, BAD_RATE, RAW, BAD, PER_COL, BAD0, COL0, DOT, ENTRIES, makeAtlas,
} from './pipeline'

const f = (n) => n.toFixed(3)
const LANE_GAP = 2.6 / (LANES - 1)
const ROW_SPEED = 0.5 // 테이블 행이 흐르는 속도(초당 슬롯 수)

const PipeMaterial = shaderMaterial(
  {
    uTime: 40, uSpan: 7, uTableX: 3, uColor: new THREE.Color('#2855D9'), uMuted: new THREE.Color('#626A77'),
    uRawA: 0.68, uOrdA: 0.98, uTint: 0.45, uAtlas: null,
    uRects: Array.from({ length: ENTRIES.length }, () => new THREE.Vector4()),
  },
  /* glsl */ `
    uniform float uTime; uniform float uSpan; uniform float uTableX;
    uniform vec4 uRects[${ENTRIES.length}];
    attribute vec2 aCorner; attribute vec4 aSeed; attribute float aLane; attribute float aKind;
    varying vec2 vUv; varying float vOrder; varying float vAlpha; varying float vGlow; varying float vBad;
    float hash(float n) { return fract(sin(n) * 43758.5453123); }
    void main() {
      float laneY = (aLane / ${f(LANES - 1)} - 0.5) * 2.6;
      vec3 p; float idx; float h; float alpha; float order; float glow = 0.0; float bad = 0.0;

      if (aKind < 0.5) {
        // ── 원천 스트림 ──
        float t = fract(aSeed.x + uTime * (0.018 + 0.012 * aSeed.y));
        float x = mix(-uSpan, uSpan, t);
        float rawY = (aSeed.z - 0.5) * 5.2 + sin(uTime * 0.5 + aSeed.w * 6.2831 + x * 0.6) * 0.35;
        float rawZ = (aSeed.w - 0.5) * 3.2 + cos(uTime * 0.4 + aSeed.z * 6.2831) * 0.25;
        // 깔때기: 검증 노드 한 점으로 수렴
        // 넓게 퍼져 있다가 노드 가까이에서 급히 좁아진다
        float conv = smoothstep(0.2, ${f(NODES[0])}, t);
        conv *= conv;
        rawY *= 1.0 - conv;
        rawZ *= 1.0 - conv;
        bad = step(hash(aSeed.x * 97.31 + aSeed.z * 13.7), ${f(BAD_RATE)});
        // 파싱 노드 뒤: 컬럼 수만큼 갈라진다 (갈래선과 같은 곡선)
        float fan = smoothstep(${f(NODES[1])}, ${f(FAN_END)}, t);
        float onEdge = step(${f(NODES[0])}, t) * (1.0 - bad);
        float y = mix(rawY, laneY * fan + sin(uTime * 3.0 + aSeed.w * 40.0) * 0.02 * (1.0 - fan), onEdge);
        p = vec3(x, y, mix(rawZ, 0.0, onEdge));
        // 깨진 값: 노드 앞에서 멈칫하다 아래로 떨어진다
        float fall = max(0.0, t - ${f(NODES[0])}) * bad;
        p.x = mix(p.x, mix(-uSpan, uSpan, min(t, ${f(NODES[0])}) + fall * 0.15), bad);
        p.y -= fall * fall * 600.0;
        order = smoothstep(${f(NODES[0] - 0.05)}, ${f(NODES[0])}, t) * (1.0 - bad);
        glow = (exp(-pow((t - ${f(NODES[0])}) * 60.0, 2.0)) + exp(-pow((t - ${f(NODES[1])}) * 60.0, 2.0))) * (1.0 - bad);
        alpha = smoothstep(0.0, 0.04, t)
          * (1.0 - smoothstep(${f(FAN_END - 0.006)}, ${f(FAN_END + 0.002)}, t))   // 컬럼 포트 안으로 들어간다
          * (1.0 - bad * smoothstep(${f(NODES[0] + 0.005)}, ${f(NODES[0] + 0.05)}, t));
        float raw = floor(hash(aSeed.z * 731.0 + floor(uTime * 0.6 + aSeed.w * 13.0)) * ${f(RAW.length)});
        float badIdx = ${f(BAD0)} + floor(hash(aSeed.z * 55.1) * ${f(BAD.length)});
        float packet = step(${f(NODES[0] - 0.012)}, t) * (1.0 - bad);
        idx = mix(mix(raw, badIdx, bad), ${f(DOT)}, packet);
        // 노드에 가까울수록 글자가 작아지고, 엣지 위에서는 작은 패킷이 된다
        h = mix(mix(0.105, 0.075, smoothstep(${f(NODES[0] - 0.12)}, ${f(NODES[0])}, t)), 0.095, bad);
        h = mix(h, 0.08, packet);
      } else {
        // ── 정형 테이블: 컬럼(레인)마다 같은 타입의 값이 행 단위로 맞춰 흐른다 ──
        float u = (aSeed.x + uTime * ${f(ROW_SPEED)}) / ${f(SLOTS)};
        float fr = fract(u);
        float cycle = floor(u);
        // 포트에서 작게 밝게 튀어나와 제 크기로 자리 잡는다
        float em = smoothstep(0.0, 0.08, fr);
        p = vec3(mix(uTableX, uSpan, fr), laneY, 0.0);
        float col = ${f(LANES - 1)} - aLane;
        idx = ${f(COL0)} + col * ${f(PER_COL)} + floor(hash(aLane * 17.0 + aSeed.x * 3.1 + cycle * 7.7) * ${f(PER_COL)});
        alpha = em * (1.0 - smoothstep(0.82, 1.0, fr));
        order = 1.0;
        glow = (1.0 - em) * 0.8;
        h = 0.105 * mix(0.5, 1.0, em);
      }

      vec4 r = uRects[int(idx + 0.5)];
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      mv.xy += aCorner * vec2(h * r.z / r.w, h);    // 화면을 향한 사각형(빌보드), 가로는 글자 폭만큼
      gl_Position = projectionMatrix * mv;
      vUv = r.xy + (aCorner + 0.5) * r.zw;
      vOrder = order; vAlpha = alpha; vGlow = glow; vBad = bad;
    }`,
  /* glsl */ `
    uniform vec3 uColor; uniform vec3 uMuted; uniform float uRawA; uniform float uOrdA; uniform float uTint;
    uniform sampler2D uAtlas;
    varying vec2 vUv; varying float vOrder; varying float vAlpha; varying float vGlow; varying float vBad;
    void main() {
      if (vAlpha < 0.01) discard;
      float ink = texture2D(uAtlas, vUv).a;
      if (ink < 0.04) discard;
      vec3 col = mix(mix(uMuted, uColor, clamp(uTint + vOrder + vGlow, 0.0, 1.0)), uMuted, vBad);
      float a = vAlpha * ink * min(1.0, mix(uRawA, uOrdA, vOrder) + 0.4 * vGlow);
      gl_FragColor = vec4(col, a);
      // three는 색을 선형 공간으로 넘기므로, 화면(sRGB)으로 되돌려야 브랜드 색 그대로 보인다
      #include <colorspace_fragment>
    }`
)
extend({ PipeMaterial })

// DAG: 노드(●)와 엣지(선). 데이터 흐름이 그 위를 지나가므로 도형은 최소한으로 둔다.
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

// 노드: 링 + 가운데 점. 데이터를 처리하는 듯 잔잔한 펄스 링이 퍼진다
function Node({ x, color, dark, filled, phase, reduce }) {
  const geo = useMemo(() => ({
    ring: new THREE.RingGeometry(0.15, 0.172, 48),
    core: new THREE.CircleGeometry(filled ? 0.075 : 0.05, 32),
    halo: new THREE.CircleGeometry(0.15, 48),
    pulse: new THREE.RingGeometry(0.16, 0.168, 48),
  }), [filled])
  const pulse = useRef(), pulseMat = useRef()
  useFrame((state) => {
    const p = reduce ? 0.5 : (state.clock.elapsedTime * 0.6 + phase) % 1
    if (pulse.current) pulse.current.scale.setScalar(1 + p * 1.4)
    if (pulseMat.current) pulseMat.current.opacity = (1 - p) * (dark ? 0.5 : 0.4)
  })
  return (
    <group position={[x, 0, 0]} renderOrder={2}>
      <mesh geometry={geo.halo}><meshBasicMaterial color={dark ? '#11151B' : '#FFFFFF'} transparent opacity={0.9} depthWrite={false} /></mesh>
      <mesh geometry={geo.ring}><meshBasicMaterial color={color} transparent opacity={dark ? 0.95 : 0.85} depthWrite={false} /></mesh>
      <mesh geometry={geo.core}><meshBasicMaterial color={color} transparent opacity={dark ? 0.95 : 0.85} depthWrite={false} /></mesh>
      <mesh geometry={geo.pulse} ref={pulse}><meshBasicMaterial ref={pulseMat} color={color} transparent depthWrite={false} /></mesh>
    </group>
  )
}

// 엣지(노드 ① → ②)와 갈래선(노드 ② → 각 컬럼). 패킷이 지나는 길과 같은 곡선이다
function Edges({ gx, portX, color, dark }) {
  const geo = useMemo(() => {
    const pts = [gx(NODES[0]) + 0.17, 0, 0, gx(NODES[1]) - 0.17, 0, 0]
    const steps = 28
    for (let i = 0; i < LANES; i++) {
      const laneY = (i / (LANES - 1) - 0.5) * 2.6
      let px = gx(NODES[1]), py = 0
      for (let k = 1; k <= steps; k++) {
        const t = NODES[1] + (FAN_END - NODES[1]) * (k / steps)
        const nx = gx(t), ny = laneY * smooth(NODES[1], FAN_END, t)
        pts.push(px, py, 0, nx, ny, 0)
        px = nx; py = ny
      }
      pts.push(px, py, 0, portX, laneY, 0)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return g
  }, [gx, portX])
  return (
    <lineSegments geometry={geo}>
      <lineBasicMaterial color={color} transparent opacity={dark ? 0.35 : 0.25} />
    </lineSegments>
  )
}

// 컬럼 포트: 갈래선 끝마다 작은 링. 패킷이 여기로 들어가고 타입이 맞춰진 값이 여기서 나온다
function Ports({ x, color, dark }) {
  const geo = useMemo(() => ({
    halo: new THREE.CircleGeometry(0.075, 32),
    ring: new THREE.RingGeometry(0.055, 0.07, 32),
    core: new THREE.CircleGeometry(0.026, 24),
  }), [])
  const ys = useMemo(() => Array.from({ length: LANES }, (_, i) => (i / (LANES - 1) - 0.5) * 2.6), [])
  return (
    <group renderOrder={2}>
      {ys.map((y) => (
        <group key={y} position={[x, y, 0]}>
          <mesh geometry={geo.halo}><meshBasicMaterial color={dark ? '#11151B' : '#FFFFFF'} transparent opacity={0.9} depthWrite={false} /></mesh>
          <mesh geometry={geo.ring}><meshBasicMaterial color={color} transparent opacity={dark ? 0.85 : 0.7} depthWrite={false} /></mesh>
          <mesh geometry={geo.core}><meshBasicMaterial color={color} transparent opacity={dark ? 0.85 : 0.7} depthWrite={false} /></mesh>
        </group>
      ))}
    </group>
  )
}

function Pipeline({ color, muted, dark, reduce }) {
  const mat = useRef()
  const { viewport } = useThree()
  const span = viewport.width / 2 + 0.6
  const gx = useMemo(() => (t) => -span + t * 2 * span, [span])
  const portX = gx(FAN_END) + 0.04 // 갈래선이 끝나는 컬럼 포트
  const tableX = portX + 0.2 // 값이 처음 나타나는 자리
  const atlas = useMemo(() => {
    const { canvas, rects } = makeAtlas()
    const tex = new THREE.CanvasTexture(canvas)
    tex.anisotropy = 4
    const vecs = []
    for (let i = 0; i < rects.length; i += 4) vecs.push(new THREE.Vector4(rects[i], rects[i + 1], rects[i + 2], rects[i + 3]))
    return { tex, vecs }
  }, [])
  // 글자 하나 = 사각형 하나(정점 4개). 원천 스트림 COUNT개 + 테이블 칸 LANES × SLOTS개
  const geo = useMemo(() => {
    const total = COUNT + LANES * SLOTS
    const corner = new Float32Array(total * 8), seed = new Float32Array(total * 16)
    const lane = new Float32Array(total * 4), kind = new Float32Array(total * 4)
    const index = new Uint32Array(total * 6)
    const C = [-0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5]
    let s = 7
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
    for (let i = 0; i < total; i++) {
      const table = i >= COUNT
      const j = i - COUNT
      const sd = table ? [j % SLOTS, 0, 0, 0] : [rnd(), rnd(), rnd(), rnd()]
      const ln = table ? Math.floor(j / SLOTS) : Math.floor(rnd() * LANES)
      for (let v = 0; v < 4; v++) {
        const k = i * 4 + v
        corner.set(C.slice(v * 2, v * 2 + 2), k * 2)
        seed.set(sd, k * 4)
        lane[k] = ln
        kind[k] = table ? 1 : 0
      }
      index.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(total * 12), 3))
    g.setAttribute('aCorner', new THREE.BufferAttribute(corner, 2))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4))
    g.setAttribute('aLane', new THREE.BufferAttribute(lane, 1))
    g.setAttribute('aKind', new THREE.BufferAttribute(kind, 1))
    g.setIndex(new THREE.BufferAttribute(index, 1))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 100)
    return g
  }, [])
  // 컬럼 가이드 선
  const lanes = useMemo(() => {
    const g = new THREE.BufferGeometry(), pts = []
    for (let i = 0; i < LANES; i++) {
      const y = (i / (LANES - 1) - 0.5) * 2.6
      pts.push(portX + 0.12, y - LANE_GAP * 0.32, 0, span, y - LANE_GAP * 0.32, 0)
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return g
  }, [span, portX])

  useFrame((state, delta) => {
    const m = mat.current
    if (!m) return
    m.uTime = reduce ? 40 : m.uTime + delta
    m.uSpan = span
    m.uTableX = tableX
    m.uColor.set(color)
    m.uMuted.set(muted)
    m.uRawA = dark ? 0.55 : 0.38
    m.uOrdA = dark ? 0.95 : 0.85
    m.uTint = dark ? 0.45 : 1
  })

  return (
    <group>
      <mesh geometry={geo} frustumCulled={false}>
        <pipeMaterial ref={mat} transparent depthWrite={false} uAtlas={atlas.tex} uRects={atlas.vecs} />
      </mesh>
      <Edges gx={gx} portX={portX} color={color} dark={dark} />
      <Ports x={portX} color={color} dark={dark} />
      <Node x={gx(NODES[0])} color={color} dark={dark} phase={0} reduce={reduce} />
      <Node x={gx(NODES[1])} color={color} dark={dark} filled phase={0.5} reduce={reduce} />
      <lineSegments geometry={lanes}>
        <lineBasicMaterial color={color} transparent opacity={dark ? 0.16 : 0.12} />
      </lineSegments>
    </group>
  )
}

export default function HeroField({ color, muted, dark }) {
  const wrap = useRef(null)
  const inView = useInView(wrap)
  const reduce = useReducedMotion()
  const [dpr, setDpr] = useState(1.5)
  const live = inView && !reduce

  return (
    <div className="field" ref={wrap} aria-hidden="true">
      <Canvas
        dpr={dpr}
        frameloop={live ? 'always' : 'demand'}
        camera={{ position: [-1.0, 0.7, 9], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        onCreated={({ camera }) => camera.lookAt(0.4, 0, 0)}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        <Pipeline color={color} muted={muted} dark={dark} reduce={reduce} />
      </Canvas>
    </div>
  )
}
