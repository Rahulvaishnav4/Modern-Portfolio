import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { pointerState } from '../hooks/usePointer'
import { scrollSceneState } from '../hooks/useScrollMetrics'

const PARTICLE_COUNT = 260

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uPointer;
  attribute float aScale;
  attribute vec3 aColor;
  attribute float aPhase;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vec3 pos = position;

    // Gentle orbital float & scroll-linked vertical parallax
    pos.y += sin(uTime * 0.45 + aPhase) * 0.35 + (uScroll * 4.5 - 2.0) * (0.35 + aScale * 0.25);
    pos.x += cos(uTime * 0.32 + aPhase * 1.3) * 0.25 + uPointer.x * (0.28 * aScale);
    pos.z += sin(uTime * 0.28 + aPhase * 0.7) * 0.25 + uPointer.y * 0.15;

    // Wrap vertically so particles remain dense throughout the scroll journey
    pos.y = mod(pos.y + 7.0, 14.0) - 7.0;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aScale * (120.0 / -mvPosition.z);
    vAlpha = smoothstep(-14.0, -3.5, mvPosition.z) * (0.42 + 0.35 * sin(uTime * 1.2 + aPhase));
    gl_Position = projectionMatrix * mvPosition;
  }
`

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float glow = pow(1.0 - dist * 2.0, 2.2);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`

export function AmbientParticles() {
  const materialRef = useRef<THREE.ShaderMaterial | null>(null)

  const { geometry, uniforms } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3)
    const scales = new Float32Array(PARTICLE_COUNT)
    const colors = new Float32Array(PARTICLE_COUNT * 3)
    const phases = new Float32Array(PARTICLE_COUNT)

    const palette = [
      new THREE.Color('#7d9dbd'),
      new THREE.Color('#8a7f72'),
      new THREE.Color('#b07a5f'),
      new THREE.Color('#93c5fd'),
    ]

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3
      // Deterministic pseudo-random spread for crisp repeatable layout
      const rx = Math.sin(i * 12.9898) * 43758.5453
      const ry = Math.sin(i * 78.233) * 28471.132
      const rz = Math.sin(i * 39.425) * 19283.741
      const fx = rx - Math.floor(rx)
      const fy = ry - Math.floor(ry)
      const fz = rz - Math.floor(rz)

      positions[i3] = (fx - 0.5) * 15
      positions[i3 + 1] = (fy - 0.5) * 14
      positions[i3 + 2] = -1.2 - fz * 9.5

      scales[i] = 0.45 + ((i * 17) % 100) / 85
      phases[i] = (i * 0.618) % (Math.PI * 2)

      const c = palette[i % palette.length]
      colors[i3] = c.r
      colors[i3 + 1] = c.g
      colors[i3 + 2] = c.b
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1))
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))

    const u = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }

    return { geometry: geo, uniforms: u }
  }, [])

  useFrame((state) => {
    if (!materialRef.current) return
    materialRef.current.uniforms.uTime.value = state.clock.elapsedTime
    materialRef.current.uniforms.uScroll.value = scrollSceneState.globalProgress
    materialRef.current.uniforms.uPointer.value.set(pointerState.smoothX, pointerState.smoothY)
  })

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
