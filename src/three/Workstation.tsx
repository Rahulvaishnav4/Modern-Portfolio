import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { scrollSceneState } from '../hooks/useScrollMetrics'
import { MonitorScreenController } from './textures'

interface WorkstationProps {
  deskModeRef: { current: number }
}

// Hoisted so the per-frame lerps below don't allocate Color objects
const TARGET_COLORS = {
  frontend: new THREE.Color('#7d9dbd'),
  backend: new THREE.Color('#b07a5f'),
  default: new THREE.Color('#a89a86'),
} as const

export function Workstation({ deskModeRef }: WorkstationProps) {
  const groupRef = useRef<THREE.Group>(null)
  const holoCubeRef = useRef<THREE.Mesh>(null)
  const screenLightRef = useRef<THREE.PointLight>(null)
  const ledStripMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const steamRefs = useRef<(THREE.Mesh | null)[]>([])

  const monitorController = useMemo(() => new MonitorScreenController(), [])

  // Curved ultrawide screen geometry with distortion-free UVs
  const curvedScreenGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1.56, 0.64, 32, 6)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = 0.19 * (x * x)
      pos.setZ(i, z)
    }
    geo.computeVertexNormals()
    return geo
  }, [])

  useEffect(() => {
    return () => {
      monitorController.dispose()
      curvedScreenGeo.dispose()
    }
  }, [monitorController, curvedScreenGeo])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const desk = deskModeRef.current

    let isVisible = false
    if (groupRef.current) {
      const vis = THREE.MathUtils.smoothstep(desk, 0.04, 0.55)
      isVisible = vis > 0.01
      groupRef.current.visible = isVisible
      // Rise smoothly into place as camera pulls out into What I Do
      groupRef.current.position.y = THREE.MathUtils.lerp(-1.5, 0, vis)
      groupRef.current.scale.setScalar(0.75 + vis * 0.25)
    }

    // Update live curved monitor canvas texture — only when on screen
    // (incl. the parent stage being hidden after workstation exit);
    // redrawing/uploading the 1024x480 canvas while hidden is pure waste
    if (isVisible && scrollSceneState.workstationExit < 0.99) {
      monitorController.update(t, scrollSceneState.monitorTheme)
    }

    // Dynamic monitor glow & LED strip tint matching hovered Frontend / Backend card
    const targetColor = TARGET_COLORS[scrollSceneState.monitorTheme]

    if (screenLightRef.current) {
      screenLightRef.current.color.lerp(targetColor, 0.1)
      screenLightRef.current.intensity = (1.6 + Math.sin(t * 2.5) * 0.2) * desk
    }
    if (ledStripMatRef.current) {
      ledStripMatRef.current.color.lerp(targetColor, 0.1)
      ledStripMatRef.current.emissive.lerp(targetColor, 0.1)
    }

    // Floating holographic desk cube
    if (holoCubeRef.current) {
      holoCubeRef.current.rotation.x = t * 0.8
      holoCubeRef.current.rotation.y = t * 1.1
      holoCubeRef.current.position.y = 0.91 + Math.sin(t * 2.1) * 0.03
    }

    // Coffee mug steam wisps
    steamRefs.current.forEach((mesh, idx) => {
      if (!mesh) return
      const cycle = (t * 0.55 + idx * 0.33) % 1
      mesh.position.y = 0.88 + cycle * 0.26
      mesh.position.x = -0.78 + Math.sin(t * 2 + idx) * 0.025
      const s = 0.5 + cycle * 0.8
      mesh.scale.setScalar(s)
      const mat = mesh.material as THREE.MeshBasicMaterial
      mat.opacity = Math.sin(cycle * Math.PI) * 0.32
    })
  })

  return (
    <group ref={groupRef}>
      {/* ERGONOMIC STUDIO CHAIR (placed right behind character at z = -0.18) */}
      <group position={[0, 0, -0.05]}>
        {/* Seat Cushion */}
        <mesh position={[0, 0.44, 0.04]} castShadow receiveShadow>
          <boxGeometry args={[0.64, 0.09, 0.58]} />
          <meshStandardMaterial color="#181826" roughness={0.65} metalness={0.15} />
        </mesh>
        {/* Sculpted Backrest */}
        <mesh position={[0, 0.96, -0.26]} rotation={[-0.08, 0, 0]} castShadow>
          <boxGeometry args={[0.56, 0.86, 0.09]} />
          <meshStandardMaterial color="#151523" roughness={0.65} metalness={0.15} />
        </mesh>
        {/* Backrest Neon Spine Accent */}
        <mesh position={[0, 0.98, -0.312]} rotation={[-0.08, 0, 0]}>
          <boxGeometry args={[0.04, 0.64, 0.02]} />
          <meshStandardMaterial color="#8a7f72" emissive="#8a7f72" emissiveIntensity={1.1} />
        </mesh>
        {/* Hydraulic Stem */}
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.045, 0.38, 16]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.25} />
        </mesh>
        {/* Chair Base Star Legs */}
        {[0, 1, 2, 3, 4].map((i) => (
          <group key={i} rotation={[0, (i * Math.PI * 2) / 5, 0]} position={[0, 0.05, 0]}>
            <mesh position={[0, 0, 0.22]} rotation={[0.1, 0, 0]}>
              <boxGeometry args={[0.05, 0.035, 0.4]} />
              <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, -0.04, 0.38]}>
              <cylinderGeometry args={[0.032, 0.032, 0.025, 12]} />
              <meshStandardMaterial color="#475569" roughness={0.4} />
            </mesh>
          </group>
        ))}
      </group>

      {/* FUTURISTIC DEVELOPER DESK (placed in front at z = 0.82) */}
      <group position={[0, 0, 0.84]}>
        {/* Main Tabletop */}
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.35, 0.065, 1.05]} />
          <meshPhysicalMaterial
            color="#10111c"
            roughness={0.32}
            metalness={0.35}
            clearcoat={0.45}
            clearcoatRoughness={0.28}
          />
        </mesh>

        {/* Reactive Neon Edge Strip under desk */}
        <mesh position={[0, 0.682, 0]}>
          <boxGeometry args={[2.32, 0.018, 1.02]} />
          <meshStandardMaterial
            ref={ledStripMatRef}
            color="#7d9dbd"
            emissive="#7d9dbd"
            emissiveIntensity={1.5}
          />
        </mesh>

        {/* Desk Legs */}
        <mesh position={[-1.02, 0.34, 0]} castShadow>
          <boxGeometry args={[0.075, 0.7, 0.78]} />
          <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.28} />
        </mesh>
        <mesh position={[1.02, 0.34, 0]} castShadow>
          <boxGeometry args={[0.075, 0.7, 0.78]} />
          <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.28} />
        </mesh>

        {/* Extended Dark Desk Mat */}
        <mesh position={[0, 0.756, -0.08]} receiveShadow>
          <boxGeometry args={[1.38, 0.008, 0.52]} />
          <meshStandardMaterial color="#090a12" roughness={0.92} />
        </mesh>

        {/* Mechanical Keyboard + RGB Underglow */}
        <group position={[-0.08, 0.77, -0.14]}>
          <mesh castShadow>
            <boxGeometry args={[0.52, 0.024, 0.19]} />
            <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.006, 0]}>
            <boxGeometry args={[0.535, 0.01, 0.2]} />
            <meshStandardMaterial color="#7d9dbd" emissive="#7d9dbd" emissiveIntensity={1.3} />
          </mesh>
          {/* Keycap rows */}
          {[-0.055, -0.018, 0.018, 0.055].map((kz, rowIdx) => (
            <mesh key={rowIdx} position={[0, 0.018, kz]}>
              <boxGeometry args={[0.47, 0.014, 0.028]} />
              <meshStandardMaterial color={rowIdx === 0 ? '#8a7f72' : '#334155'} roughness={0.45} />
            </mesh>
          ))}
        </group>

        {/* Wireless Ergonomic Mouse */}
        <mesh position={[0.38, 0.775, -0.12]} scale={[0.85, 0.65, 1.35]} castShadow>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.3} />
        </mesh>

        {/* CURVED ULTRAWIDE MONITOR (angled cleanly toward character & viewer) */}
        <group position={[0.2, 0.72, 0.25]} rotation={[0, Math.PI + 0.62, 0]}>
          {/* Monitor Stand Base & Arm */}
          <mesh position={[0, 0.01, 0.02]}>
            <boxGeometry args={[0.32, 0.02, 0.22]} />
            <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.2, -0.04]}>
            <cylinderGeometry args={[0.026, 0.034, 0.38, 16]} />
            <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.22} />
          </mesh>

          {/* Curved Screen Bezel Backing */}
          <mesh geometry={curvedScreenGeo} position={[0, 0.41, 0.02]} scale={[0.92, 0.92, 1]}>
            <meshStandardMaterial color="#0b0c14" roughness={0.4} metalness={0.5} side={THREE.DoubleSide} />
          </mesh>

          {/* Live Illuminated Screen Surface */}
          <mesh geometry={curvedScreenGeo} position={[0, 0.41, 0.032]} scale={[0.89, 0.89, 1]}>
            <meshStandardMaterial
              map={monitorController.texture}
              emissiveMap={monitorController.texture}
              emissive="#ffffff"
              emissiveIntensity={1.4}
              roughness={0.18}
              metalness={0.05}
            />
          </mesh>

          {/* Point light projecting real screen glow onto character face */}
          <pointLight
            ref={screenLightRef}
            position={[0, 0.41, 0.45]}
            color="#a89a86"
            intensity={1.75}
            distance={2.8}
            decay={2}
          />
        </group>

        {/* Coffee Mug + Animated Steam */}
        <group position={[-0.78, 0.76, -0.08]}>
          <mesh position={[0, 0.055, 0]} castShadow>
            <cylinderGeometry args={[0.048, 0.042, 0.11, 20]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.25} />
          </mesh>
          <mesh position={[0.052, 0.055, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.026, 0.007, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.25} />
          </mesh>
        </group>
        {[0, 1, 2].map((idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              steamRefs.current[idx] = el
            }}
            position={[-0.78, 0.9, -0.08]}
          >
            <sphereGeometry args={[0.018, 10, 10]} />
            <meshBasicMaterial color="#e2e8f0" transparent opacity={0.22} depthWrite={false} />
          </mesh>
        ))}

        {/* Holographic Floating Desk Artifact */}
        <group position={[0.82, 0.76, 0.06]}>
          <mesh position={[0, 0.015, 0]}>
            <cylinderGeometry args={[0.08, 0.095, 0.03, 24]} />
            <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.05, 0.072, 24]} />
            <meshBasicMaterial color="#7d9dbd" transparent opacity={0.75} />
          </mesh>
          <mesh ref={holoCubeRef} position={[0, 0.91 - 0.76, 0]}>
            <octahedronGeometry args={[0.072, 0]} />
            <meshStandardMaterial
              color="#7d9dbd"
              emissive="#8a7f72"
              emissiveIntensity={1.2}
              wireframe
            />
          </mesh>
        </group>
      </group>

      {/* Subtle Ground Reflection Ring under Chair & Desk */}
      <mesh position={[0, 0.005, 0.35]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.95, 48]} />
        <meshStandardMaterial
          color="#0a0a14"
          roughness={0.55}
          metalness={0.25}
          transparent
          opacity={0.75}
        />
      </mesh>
    </group>
  )
}
