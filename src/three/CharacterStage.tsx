import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { scrollSceneState } from '../hooks/useScrollMetrics'
import { StylizedCharacter } from './StylizedCharacter'
import { Workstation } from './Workstation'

// Glowing volumetric-style halo shader behind the character
const auraVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const auraFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uDesk;
  varying vec2 vUv;

  void main() {
    vec2 centered = vUv - vec2(0.5);
    float d = length(centered);
    float pulse = 0.94 + 0.06 * sin(uTime * 1.4);
    float glow = smoothstep(0.5, 0.05, d / pulse);
    vec3 c1 = vec3(0.54, 0.36, 0.96); // neon purple
    vec3 c2 = vec3(0.13, 0.83, 0.93); // electric cyan
    vec3 c3 = vec3(0.92, 0.28, 0.60); // vibrant pink
    vec3 col = mix(c1, c2, smoothstep(-0.3, 0.3, centered.x + sin(uTime * 0.4) * 0.12));
    col = mix(col, c3, uDesk * 0.45);
    float alpha = pow(glow, 2.2) * (0.42 - uDesk * 0.12);
    gl_FragColor = vec4(col, alpha);
  }
`

export function CharacterStage() {
  const stageGroupRef = useRef<THREE.Group>(null)
  const auraMatRef = useRef<THREE.ShaderMaterial | null>(null)
  const deskModeRef = useRef(0)

  const { size } = useThree()
  const isCompact = size.width < 900

  const auraUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDesk: { value: 0 },
    }),
    [],
  )

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const heroToAbout = scrollSceneState.heroToAbout
    const aboutToDesk = scrollSceneState.aboutToWorkstation
    const exitProgress = scrollSceneState.workstationExit

    deskModeRef.current = THREE.MathUtils.lerp(deskModeRef.current, aboutToDesk, dt * 8)

    if (auraMatRef.current) {
      auraMatRef.current.uniforms.uTime.value = state.clock.elapsedTime
      auraMatRef.current.uniforms.uDesk.value = deskModeRef.current
    }

    if (!stageGroupRef.current) return

    // Hide cleanly when completely scrolled far below What I Do for max FPS in Tech Stack
    stageGroupRef.current.visible = exitProgress < 0.99

    // Stage 1: Hero (centered) -> Stage 2: About Me (left on desktop, top-center on mobile)
    const aboutX = isCompact ? 0 : -1.02
    const aboutY = isCompact ? 0.35 : 0.04
    const aboutRotY = isCompact ? 0.22 : 0.48

    // Stage 3: What I Do workstation framing (character sits left facing right toward glowing monitor)
    const deskX = isCompact ? -0.34 : -1.04
    const deskY = isCompact ? 0.84 : 0.04
    const deskRotY = isCompact ? 1.24 : 1.36
    const deskScale = isCompact ? 0.58 : 0.96

    // Blend Hero -> About -> Workstation -> Exit
    let targetX = THREE.MathUtils.lerp(0, aboutX, heroToAbout)
    let targetY = THREE.MathUtils.lerp(isCompact ? 0.14 : 0, aboutY, heroToAbout)
    let targetRotY = THREE.MathUtils.lerp(0, aboutRotY, heroToAbout)
    let targetScale = THREE.MathUtils.lerp(isCompact ? 0.78 : 1.05, isCompact ? 0.76 : 1.0, heroToAbout)

    targetX = THREE.MathUtils.lerp(targetX, deskX, aboutToDesk)
    targetY = THREE.MathUtils.lerp(targetY, deskY, aboutToDesk)
    targetRotY = THREE.MathUtils.lerp(targetRotY, deskRotY, aboutToDesk)
    targetScale = THREE.MathUtils.lerp(targetScale, deskScale, aboutToDesk)

    // Scroll exit upward smoothly into Experience Timeline
    targetY += exitProgress * 5.2

    stageGroupRef.current.position.x = THREE.MathUtils.lerp(stageGroupRef.current.position.x, targetX, dt * 8)
    stageGroupRef.current.position.y = THREE.MathUtils.lerp(stageGroupRef.current.position.y, targetY, dt * 8)
    stageGroupRef.current.rotation.y = THREE.MathUtils.lerp(stageGroupRef.current.rotation.y, targetRotY, dt * 7)
    const s = THREE.MathUtils.lerp(stageGroupRef.current.scale.x, targetScale, dt * 7)
    stageGroupRef.current.scale.setScalar(s)
  })

  return (
    <group ref={stageGroupRef}>
      {/* Glowing radial aura disc behind character */}
      <mesh position={[0, 1.38, -1.1]}>
        <planeGeometry args={[4.4, 4.4]} />
        <shaderMaterial
          ref={auraMatRef}
          vertexShader={auraVertexShader}
          fragmentShader={auraFragmentShader}
          uniforms={auraUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <StylizedCharacter deskModeRef={deskModeRef} />
      <Workstation deskModeRef={deskModeRef} />
    </group>
  )
}
