import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { TECH_STACK, type TechItem } from '../data/portfolio'
import { pointerState } from '../hooks/usePointer'
import { scrollSceneState } from '../hooks/useScrollMetrics'
import { createTechSphereTexture } from './textures'

interface TechStackSpheresProps {
  onHoverTech: (tech: TechItem | null) => void
}

interface SphereBody {
  pos: THREE.Vector3
  vel: THREE.Vector3
  rotVel: THREE.Vector3
  radius: number
  baseScale: number
  phase: number
}

const RADIUS_MAP: Record<TechItem['radiusTier'], number> = {
  lg: 0.41,
  md: 0.33,
  sm: 0.25,
}

export function TechStackSpheres({ onHoverTech }: TechStackSpheresProps) {
  const groupRef = useRef<THREE.Group>(null)
  const meshRefs = useRef<(THREE.Mesh | null)[]>([])
  const lastScatterRef = useRef(0)
  const lastHoveredIdRef = useRef<string | null>(null)

  const { size, camera } = useThree()

  // Reusable scratch vectors (zero per-frame allocations)
  const scratch = useMemo(
    () => ({
      delta: new THREE.Vector3(),
      pointerWorld: new THREE.Vector3(),
      raycaster: new THREE.Raycaster(),
      ndc: new THREE.Vector2(),
      lookQuat: new THREE.Quaternion(),
      euler: new THREE.Euler(),
      center: new THREE.Vector3(),
      oc: new THREE.Vector3(),
    }),
    [],
  )

  const textures = useMemo(() => {
    return TECH_STACK.map((tech) => createTechSphereTexture(tech))
  }, [])

  useEffect(() => {
    return () => {
      textures.forEach((tex) => tex.dispose())
    }
  }, [textures])

  // Initial Fibonacci-style 3D cluster positions & physics bodies
  const bodies = useMemo<SphereBody[]>(() => {
    return TECH_STACK.map((tech, idx) => {
      const goldenAngle = idx * 2.39996
      const ringRadius = 0.45 + Math.sqrt(idx + 1) * 0.46
      const x = Math.cos(goldenAngle) * ringRadius * 1.15
      const y = Math.sin(goldenAngle) * ringRadius * 0.56
      const z = ((idx % 5) - 2) * 0.28
      const baseR = RADIUS_MAP[tech.radiusTier]
      return {
        pos: new THREE.Vector3(x, y, z),
        vel: new THREE.Vector3(0, 0, 0),
        rotVel: new THREE.Vector3(
          ((idx % 3) - 1) * 0.25,
          ((idx % 5) - 2) * 0.22,
          ((idx % 4) - 1.5) * 0.18,
        ),
        radius: baseR,
        baseScale: 1,
        phase: idx * 0.7,
      }
    })
  }, [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.04)
    const t = state.clock.elapsedTime
    const vis = scrollSceneState.techStackVisibility

    if (!groupRef.current) return

    const active = vis > 0.01 && scrollSceneState.workstationExit > 0.35
    groupRef.current.visible = active
    if (!active) {
      if (lastHoveredIdRef.current !== null) {
        lastHoveredIdRef.current = null
        onHoverTech(null)
      }
      return
    }

    // Align 3D cluster seamlessly with #tech-stack section vertical scroll position
    const worldHalfHeight = 2.0
    groupRef.current.position.y = scrollSceneState.techStackViewportY * worldHalfHeight
    // Fit the cluster to the visible width: at distance ~5.2 with fov 42 the
    // half-width on screen is worldHalfHeight * aspect, so portrait phones
    // (aspect ~0.5) need a much smaller cluster or most spheres sit
    // off-screen left/right. Landscape/desktop clamps back to 1.
    const aspect = size.width / Math.max(size.height, 1)
    const clusterScale = THREE.MathUtils.clamp(aspect * 0.72, 0.38, 1)
    groupRef.current.scale.setScalar(clusterScale * (0.85 + vis * 0.15))

    // Handle scatter impulse button / click
    if (scrollSceneState.scatterPulse !== lastScatterRef.current) {
      lastScatterRef.current = scrollSceneState.scatterPulse
      bodies.forEach((b, idx) => {
        const dirX = b.pos.x === 0 ? Math.cos(idx) : b.pos.x
        const dirY = b.pos.y === 0 ? Math.sin(idx) : b.pos.y
        const len = Math.hypot(dirX, dirY) || 1
        b.vel.x += (dirX / len) * 5.2
        b.vel.y += (dirY / len) * 4.4
        b.vel.z += ((idx % 2 === 0 ? 1 : -1) * 2.2)
      })
    }

    // Project pointer into local sphere cluster plane (z=0)
    const pointerLocalX = (pointerState.smoothX * (size.width / Math.max(size.height, 1)) * worldHalfHeight) / clusterScale
    const pointerLocalY =
      (pointerState.smoothY * worldHalfHeight - groupRef.current.position.y) / clusterScale
    scratch.pointerWorld.set(pointerLocalX, pointerLocalY, 0.35)

    // Hovered tech sphere for the HUD tooltip. Analytic ray-sphere test
    // instead of Raycaster.intersectObjects against the 36x36-segment
    // meshes every frame: same nearest-hit result (the group only
    // translates/ uniformly scales, spheres are spheres) at ~zero cost.
    let hoveredIndex = -1
    if (pointerState.active && vis > 0.35) {
      scratch.ndc.set(pointerState.x, pointerState.y)
      scratch.raycaster.setFromCamera(scratch.ndc, camera)
      const { origin, direction } = scratch.raycaster.ray
      const groupScale = groupRef.current.scale.x
      const groupY = groupRef.current.position.y
      let closestT = Infinity
      for (let i = 0; i < bodies.length; i++) {
        const mesh = meshRefs.current[i]
        if (!mesh) continue
        const b = bodies[i]
        scratch.center.set(
          b.pos.x * groupScale,
          groupY + b.pos.y * groupScale,
          b.pos.z * groupScale,
        )
        scratch.oc.subVectors(scratch.center, origin)
        const tca = scratch.oc.dot(direction)
        if (tca <= 0) continue
        const r = b.radius * groupScale * mesh.scale.x
        const d2 = scratch.oc.lengthSq() - tca * tca
        if (d2 > r * r) continue
        const tHit = tca - Math.sqrt(r * r - d2)
        if (tHit > 0 && tHit < closestT) {
          closestT = tHit
          hoveredIndex = i
        }
      }
    }

    const hoveredTech = hoveredIndex >= 0 ? TECH_STACK[hoveredIndex] : null
    const nextHoveredId = hoveredTech ? hoveredTech.id : null
    if (nextHoveredId !== lastHoveredIdRef.current) {
      lastHoveredIdRef.current = nextHoveredId
      onHoverTech(hoveredTech)
    }

    // Physics integration: harmonic cluster gravity + buoyancy + cursor force + elastic collision
    const count = bodies.length
    for (let i = 0; i < count; i++) {
      const b = bodies[i]

      // Central spring gravity (ellipsoid basin so cluster stays wide & balanced)
      b.vel.x += -b.pos.x * 2.35 * dt
      b.vel.y += -b.pos.y * 3.15 * dt
      b.vel.z += -b.pos.z * 2.8 * dt

      // Subtle organic floating drift
      b.vel.x += Math.sin(t * 0.9 + b.phase) * 0.32 * dt
      b.vel.y += Math.cos(t * 1.15 + b.phase * 1.3) * 0.38 * dt

      // Cursor interaction force field
      if (pointerState.active) {
        scratch.delta.subVectors(b.pos, scratch.pointerWorld)
        const distSq = scratch.delta.lengthSq()
        if (distSq < 1.85 && distSq > 0.0001) {
          const dist = Math.sqrt(distSq)
          const strength = (1 - dist / 1.36) * 14.5
          b.vel.x += (scratch.delta.x / dist) * strength * dt
          b.vel.y += (scratch.delta.y / dist) * strength * dt
          b.vel.z += (scratch.delta.z / dist) * strength * 0.45 * dt
        }
      }

      // Damping
      b.vel.multiplyScalar(Math.pow(0.28, dt))

      // Integrate position
      b.pos.addScaledVector(b.vel, dt)

      // Soft bounding limits so spheres stay inside aesthetic showcase frame
      b.pos.x = THREE.MathUtils.clamp(b.pos.x, -2.9, 2.9)
      b.pos.y = THREE.MathUtils.clamp(b.pos.y, -1.55, 1.55)
      b.pos.z = THREE.MathUtils.clamp(b.pos.z, -1.15, 1.15)
    }

    // Pairwise elastic sphere collisions
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const a = bodies[i]
        const b = bodies[j]
        scratch.delta.subVectors(b.pos, a.pos)
        const minDist = a.radius + b.radius + 0.045
        const distSq = scratch.delta.lengthSq()

        if (distSq < minDist * minDist && distSq > 0.00001) {
          const dist = Math.sqrt(distSq)
          const overlap = (minDist - dist) * 0.5
          const nx = scratch.delta.x / dist
          const ny = scratch.delta.y / dist
          const nz = scratch.delta.z / dist

          a.pos.x -= nx * overlap
          a.pos.y -= ny * overlap
          a.pos.z -= nz * overlap
          b.pos.x += nx * overlap
          b.pos.y += ny * overlap
          b.pos.z += nz * overlap

          // Subtle momentum transfer
          const relVx = b.vel.x - a.vel.x
          const relVy = b.vel.y - a.vel.y
          const relVz = b.vel.z - a.vel.z
          const sepVel = relVx * nx + relVy * ny + relVz * nz
          if (sepVel < 0) {
            const impulse = -sepVel * 0.65
            a.vel.x -= nx * impulse
            a.vel.y -= ny * impulse
            a.vel.z -= nz * impulse
            b.vel.x += nx * impulse
            b.vel.y += ny * impulse
            b.vel.z += nz * impulse
          }
        }
      }
    }

    // Apply transforms & expressive rotation to sphere meshes
    for (let i = 0; i < count; i++) {
      const mesh = meshRefs.current[i]
      const b = bodies[i]
      if (!mesh) continue

      mesh.position.copy(b.pos)

      const isHovered = i === hoveredIndex
      const targetScale = isHovered ? 1.18 : 1.0
      b.baseScale = THREE.MathUtils.lerp(b.baseScale, targetScale, dt * 10)
      mesh.scale.setScalar(b.baseScale)

      if (isHovered) {
        // Gently orient front logo face (+Z) smoothly toward viewer on hover
        scratch.euler.set(pointerState.smoothY * 0.15, pointerState.smoothX * 0.2, 0)
        scratch.lookQuat.setFromEuler(scratch.euler)
        mesh.quaternion.slerp(scratch.lookQuat, dt * 6)
      } else {
        mesh.rotation.x += (b.rotVel.x * 0.35 + b.vel.y * 0.35) * dt
        mesh.rotation.y += (b.rotVel.y * 0.45 - b.vel.x * 0.35) * dt
        mesh.rotation.z += b.rotVel.z * 0.2 * dt
      }
    }
  })

  return (
    <group ref={groupRef}>
      {/* Dedicated crisp shadow-casting light for spheres */}
      <directionalLight
        position={[2.5, 4.5, 4]}
        intensity={1.5}
        color="#f8fafc"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {TECH_STACK.map((tech, idx) => (
        <mesh
          key={tech.id}
          ref={(el) => {
            meshRefs.current[idx] = el
          }}
          castShadow
          receiveShadow
          position={[bodies[idx].pos.x, bodies[idx].pos.y, bodies[idx].pos.z]}
        >
          <sphereGeometry args={[bodies[idx].radius, 36, 36]} />
          <meshPhysicalMaterial
            map={textures[idx]}
            roughness={0.14}
            metalness={0.06}
            clearcoat={1}
            clearcoatRoughness={0.08}
            envMapIntensity={1.25}
          />
        </mesh>
      ))}

      {/* Soft dark shadow catcher plane behind cluster for realistic depth */}
      <mesh position={[0, -1.65, -0.3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8, 4]} />
        <shadowMaterial transparent opacity={0.35} />
      </mesh>
    </group>
  )
}
