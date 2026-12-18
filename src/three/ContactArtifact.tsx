import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { pointerState } from '../hooks/usePointer'
import { scrollSceneState } from '../hooks/useScrollMetrics'

export function ContactArtifact() {
  const groupRef = useRef<THREE.Group>(null)
  const coreRef = useRef<THREE.Mesh>(null)
  const outerRingRef = useRef<THREE.Mesh>(null)
  const innerRingRef = useRef<THREE.Mesh>(null)
  const satRefs = useRef<(THREE.Mesh | null)[]>([])

  const { size } = useThree()
  const isCompact = size.width < 900

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const vis = scrollSceneState.contactVisibility

    if (!groupRef.current) return
    const active = vis > 0.01 && scrollSceneState.workstationExit > 0.5
    groupRef.current.visible = active
    if (!active) return

    const worldHalfHeight = 2.0
    groupRef.current.position.y = scrollSceneState.contactViewportY * worldHalfHeight
    groupRef.current.position.x = isCompact ? 0 : 0.04
    groupRef.current.position.z = -1.1

    const targetScale = (isCompact ? 0.58 : 0.84) * (0.6 + vis * 0.4)
    groupRef.current.scale.setScalar(targetScale)

    // Pointer-reactive gentle tilt
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      pointerState.smoothX * 0.35,
      dt * 4,
    )
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      -pointerState.smoothY * 0.25,
      dt * 4,
    )

    if (coreRef.current) {
      coreRef.current.rotation.x = t * 0.35
      coreRef.current.rotation.y = t * 0.55
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = t * 0.42
      outerRingRef.current.rotation.x = Math.PI * 0.32 + Math.sin(t * 0.6) * 0.15
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z = -t * 0.6
      innerRingRef.current.rotation.y = Math.PI * 0.25 + Math.cos(t * 0.7) * 0.2
    }

    satRefs.current.forEach((mesh, idx) => {
      if (!mesh) return
      const angle = t * (0.65 + idx * 0.15) + idx * 2.1
      const r = 1.08 + idx * 0.16
      mesh.position.set(
        Math.cos(angle) * r,
        Math.sin(angle * 1.2) * 0.42,
        Math.sin(angle) * r * 0.65,
      )
      mesh.rotation.x += dt * 1.2
      mesh.rotation.y += dt * 0.9
    })
  })

  return (
    <group ref={groupRef}>
      {/* Central iridescent glowing energy crystal */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.42, 1]} />
        <meshPhysicalMaterial
          color="#8a7f72"
          emissive="#4c1d95"
          emissiveIntensity={0.65}
          roughness={0.08}
          metalness={0.25}
          clearcoat={1}
          transmission={0.35}
          thickness={0.6}
          wireframe={false}
        />
      </mesh>

      {/* Outer neon torus halo */}
      <mesh ref={outerRingRef}>
        <torusGeometry args={[0.82, 0.016, 16, 64]} />
        <meshStandardMaterial color="#7d9dbd" emissive="#7d9dbd" emissiveIntensity={1.6} />
      </mesh>

      {/* Inner pink torus halo */}
      <mesh ref={innerRingRef}>
        <torusGeometry args={[0.64, 0.014, 16, 64]} />
        <meshStandardMaterial color="#b07a5f" emissive="#b07a5f" emissiveIntensity={1.4} />
      </mesh>

      {/* Orbiting floating geometric satellites */}
      {[0, 1, 2].map((idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            satRefs.current[idx] = el
          }}
        >
          <octahedronGeometry args={[0.075, 0]} />
          <meshStandardMaterial
            color={idx === 0 ? '#7d9dbd' : idx === 1 ? '#b07a5f' : '#a89a86'}
            emissive={idx === 0 ? '#7d9dbd' : idx === 1 ? '#b07a5f' : '#a89a86'}
            emissiveIntensity={1.2}
            roughness={0.2}
          />
        </mesh>
      ))}

      <pointLight position={[0, 0, 0.5]} color="#8a7f72" intensity={2.2} distance={4.5} />
    </group>
  )
}
