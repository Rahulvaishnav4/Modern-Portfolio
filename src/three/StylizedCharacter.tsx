import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { pointerState } from '../hooks/usePointer'
import { scrollSceneState } from '../hooks/useScrollMetrics'
import {
  createHoodieFabricTexture,
  createIrisTexture,
  createSkinTexture,
} from './textures'

interface StylizedCharacterProps {
  /** 0 = Hero/About relaxed bust, 1 = seated typing pose at workstation */
  deskModeRef: { current: number }
}

export function StylizedCharacter({ deskModeRef }: StylizedCharacterProps) {
  const rootRef = useRef<THREE.Group>(null)
  const torsoRef = useRef<THREE.Group>(null)
  const headRef = useRef<THREE.Group>(null)
  const leftEyeRef = useRef<THREE.Group>(null)
  const rightEyeRef = useRef<THREE.Group>(null)
  const leftUpperLidRef = useRef<THREE.Mesh>(null)
  const rightUpperLidRef = useRef<THREE.Mesh>(null)
  const leftBrowRef = useRef<THREE.Mesh>(null)
  const rightBrowRef = useRef<THREE.Mesh>(null)
  const mouthRef = useRef<THREE.Mesh>(null)
  const leftArmRef = useRef<THREE.Group>(null)
  const leftForearmRef = useRef<THREE.Group>(null)
  const rightArmRef = useRef<THREE.Group>(null)
  const rightForearmRef = useRef<THREE.Group>(null)
  const legsGroupRef = useRef<THREE.Group>(null)

  const blinkTimerRef = useRef({ nextBlink: 2.2, progress: -1, doubleBlink: false })

  const textures = useMemo(() => {
    return {
      iris: createIrisTexture(),
      skin: createSkinTexture(),
      hoodie: createHoodieFabricTexture(),
    }
  }, [])

  useEffect(() => {
    return () => {
      textures.iris.dispose()
      textures.skin.dispose()
      textures.hoodie.dispose()
    }
  }, [textures])

  // Custom curved geometries for eyebrows, smile, and cap visor
  const geometries = useMemo(() => {
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.085, -0.008, 0.015),
      new THREE.Vector3(0, 0.024, 0.028),
      new THREE.Vector3(0.085, 0.004, 0.005),
    ])
    const browGeo = new THREE.TubeGeometry(browCurve, 20, 0.019, 10, false)

    const smileCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.075, 0.014, 0.0),
      new THREE.Vector3(0, -0.008, 0.022),
      new THREE.Vector3(0.075, 0.014, 0.0),
    ])
    const smileGeo = new THREE.TubeGeometry(smileCurve, 20, 0.013, 10, false)

    // Sleek curved baseball cap visor
    const visorShape = new THREE.Shape()
    visorShape.moveTo(-0.33, 0)
    visorShape.quadraticCurveTo(0, 0.42, 0.33, 0)
    visorShape.quadraticCurveTo(0, 0.1, -0.33, 0)

    const visorGeo = new THREE.ExtrudeGeometry(visorShape, {
      depth: 0.018,
      curveSegments: 36,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.006,
      bevelThickness: 0.006,
    })
    // Gently arch visor brim downward at sides for smooth cap profile
    const pos = visorGeo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i)
      const vy = pos.getY(i)
      const vz = pos.getZ(i)
      const arch = -0.24 * (vx * vx) - 0.1 * (vy * vy)
      pos.setZ(i, vz + arch)
    }
    visorGeo.computeVertexNormals()

    // Sculpted hoodie collar/hood drape
    const collarGeo = new THREE.TorusGeometry(0.28, 0.095, 18, 42)

    return { browGeo, smileGeo, visorGeo, collarGeo }
  }, [])

  useEffect(() => {
    return () => {
      geometries.browGeo.dispose()
      geometries.smileGeo.dispose()
      geometries.visorGeo.dispose()
      geometries.collarGeo.dispose()
    }
  }, [geometries])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const desk = deskModeRef.current
    const px = pointerState.smoothX
    const py = pointerState.smoothY

    // 1. Subtle breathing & posture lean when seated at workstation
    if (torsoRef.current) {
      const breath = Math.sin(t * 2.1) * 0.012
      torsoRef.current.position.y = THREE.MathUtils.lerp(torsoRef.current.position.y, 1.0 + breath - desk * 0.05, dt * 6)
      torsoRef.current.rotation.x = THREE.MathUtils.lerp(torsoRef.current.rotation.x, desk * 0.16, dt * 5)
    }

    // 2. Head movement: tracks cursor in Hero/About; glances between monitor & viewer in Desk mode
    if (headRef.current) {
      const codingLookY = Math.sin(t * 0.7) * 0.12 + 0.18
      const codingLookX = 0.11 + Math.sin(t * 1.4) * 0.03
      const targetRotY = THREE.MathUtils.lerp(px * 0.34, codingLookY + px * 0.14, desk)
      const targetRotX = THREE.MathUtils.lerp(-py * 0.2, codingLookX - py * 0.08, desk)
      const targetRotZ = THREE.MathUtils.lerp(-px * 0.08 + Math.sin(t * 1.1) * 0.02, -0.04, desk)

      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetRotY, dt * 5.5)
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, targetRotX, dt * 5.5)
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, targetRotZ, dt * 4.5)
    }

    // 3. Natural eye tracking with micro-saccades
    const saccadeX = Math.sin(t * 3.7) * 0.012
    const saccadeY = Math.cos(t * 2.9) * 0.01
    const eyeTargetY = THREE.MathUtils.clamp(
      THREE.MathUtils.lerp(px * 0.28, 0.14 + px * 0.12, desk) + saccadeX,
      -0.34,
      0.34,
    )
    const eyeTargetX = THREE.MathUtils.clamp(
      THREE.MathUtils.lerp(-py * 0.18, 0.08 - py * 0.08, desk) + saccadeY,
      -0.24,
      0.24,
    )

    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.rotation.y = THREE.MathUtils.lerp(leftEyeRef.current.rotation.y, eyeTargetY, dt * 12)
      leftEyeRef.current.rotation.x = THREE.MathUtils.lerp(leftEyeRef.current.rotation.x, eyeTargetX, dt * 12)
      rightEyeRef.current.rotation.y = THREE.MathUtils.lerp(rightEyeRef.current.rotation.y, eyeTargetY, dt * 12)
      rightEyeRef.current.rotation.x = THREE.MathUtils.lerp(rightEyeRef.current.rotation.x, eyeTargetX, dt * 12)
    }

    // 4. Organic randomized blinking eyelids
    const blink = blinkTimerRef.current
    if (blink.progress < 0) {
      if (t >= blink.nextBlink) {
        blink.progress = 0
        blink.doubleBlink = Math.sin(t * 17.3) > 0.65
      }
    } else {
      blink.progress += dt * 7.2
      if (blink.progress >= 1) {
        if (blink.doubleBlink) {
          blink.doubleBlink = false
          blink.progress = 0
        } else {
          blink.progress = -1
          blink.nextBlink = t + 2.4 + Math.abs(Math.sin(t * 9.1)) * 2.8
        }
      }
    }

    // Eyelid rotation: open = -0.75 rad, closed = +0.25 rad
    const blinkAmount = blink.progress >= 0 ? Math.sin(blink.progress * Math.PI) : 0
    const focusSquint = desk * 0.12
    const lidAngle = THREE.MathUtils.lerp(-0.78 + focusSquint, 0.24, blinkAmount)
    if (leftUpperLidRef.current && rightUpperLidRef.current) {
      leftUpperLidRef.current.rotation.x = lidAngle
      rightUpperLidRef.current.rotation.x = lidAngle
    }

    // 5. Expressive eyebrows & smile micro-expressions
    if (leftBrowRef.current && rightBrowRef.current) {
      const browLift = Math.max(0, py) * 0.014 - desk * 0.008
      leftBrowRef.current.position.y = THREE.MathUtils.lerp(leftBrowRef.current.position.y, 0.118 + browLift, dt * 6)
      rightBrowRef.current.position.y = THREE.MathUtils.lerp(rightBrowRef.current.position.y, 0.118 + browLift, dt * 6)
      leftBrowRef.current.rotation.z = THREE.MathUtils.lerp(leftBrowRef.current.rotation.z, 0.04 - desk * 0.1, dt * 6)
      rightBrowRef.current.rotation.z = THREE.MathUtils.lerp(rightBrowRef.current.rotation.z, -0.04 + desk * 0.1, dt * 6)
    }

    if (mouthRef.current) {
      const smileScale = 1 + Math.max(0, 1 - desk) * 0.12 + (scrollSceneState.monitorTheme !== 'default' ? 0.08 : 0)
      mouthRef.current.scale.set(smileScale, smileScale, 1)
    }

    // 6. Articulated Arms & Typing Animation when at workstation
    const typePulseL = Math.sin(t * 14.5) * 0.09 * desk
    const typePulseR = Math.cos(t * 16.2) * 0.09 * desk

    if (leftArmRef.current && rightArmRef.current && leftForearmRef.current && rightForearmRef.current) {
      // Upper arms swing forward from resting sides (-0.08) to desk typing (-0.65)
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, -0.06 - desk * 0.62 + typePulseL * 0.35, dt * 6)
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, 0.14 - desk * 0.16, dt * 6)

      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, -0.06 - desk * 0.62 + typePulseR * 0.35, dt * 6)
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, -0.14 + desk * 0.16, dt * 6)

      // Forearms bend up toward keyboard + lively rhythmic typing motion
      leftForearmRef.current.rotation.x = THREE.MathUtils.lerp(leftForearmRef.current.rotation.x, -0.22 - desk * 0.92 + typePulseL, dt * 10)
      leftForearmRef.current.rotation.y = THREE.MathUtils.lerp(leftForearmRef.current.rotation.y, -desk * 0.25, dt * 6)

      rightForearmRef.current.rotation.x = THREE.MathUtils.lerp(rightForearmRef.current.rotation.x, -0.22 - desk * 0.92 + typePulseR, dt * 10)
      rightForearmRef.current.rotation.y = THREE.MathUtils.lerp(rightForearmRef.current.rotation.y, desk * 0.25, dt * 6)
    }

    // 7. Seated legs smoothly scale in during desk transition
    if (legsGroupRef.current) {
      const legScale = THREE.MathUtils.smoothstep(desk, 0.08, 0.6)
      legsGroupRef.current.visible = legScale > 0.01
      legsGroupRef.current.scale.setScalar(0.35 + legScale * 0.65)
    }
  })

  return (
    <group ref={rootRef}>
      {/* TORSO / HOODIE */}
      <group ref={torsoRef} position={[0, 1.0, 0]}>
        {/* Main rounded upper torso */}
        <mesh castShadow receiveShadow position={[0, -0.08, 0]} scale={[1.08, 1.24, 0.78]}>
          <capsuleGeometry args={[0.32, 0.26, 16, 28]} />
          <meshStandardMaterial
            map={textures.hoodie}
            color="#191a2a"
            roughness={0.82}
            metalness={0.08}
          />
        </mesh>

        {/* Sculpted hoodie collar / hood fold */}
        <mesh
          geometry={geometries.collarGeo}
          position={[0, 0.26, -0.02]}
          rotation={[Math.PI * 0.48, 0, 0]}
          castShadow
        >
          <meshStandardMaterial
            map={textures.hoodie}
            color="#202236"
            roughness={0.78}
            metalness={0.1}
          />
        </mesh>

        {/* Subtle glowing neon chest emblem */}
        <mesh position={[0.14, 0.06, 0.245]}>
          <octahedronGeometry args={[0.026, 0]} />
          <meshStandardMaterial
            color="#7d9dbd"
            emissive="#7d9dbd"
            emissiveIntensity={1.6}
            roughness={0.2}
          />
        </mesh>

        {/* Hoodie drawstrings */}
        <mesh position={[-0.07, 0.06, 0.25]} rotation={[0.1, 0, 0.05]}>
          <capsuleGeometry args={[0.008, 0.16, 6, 8]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
        </mesh>
        <mesh position={[0.07, 0.06, 0.25]} rotation={[0.1, 0, -0.05]}>
          <capsuleGeometry args={[0.008, 0.16, 6, 8]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
        </mesh>

        {/* Neck */}
        <mesh position={[0, 0.34, 0]} castShadow>
          <cylinderGeometry args={[0.115, 0.135, 0.18, 24]} />
          <meshPhysicalMaterial
            color="#c98d6c"
            roughness={0.5}
            sheen={0.3}
            sheenColor="#fca5a5"
          />
        </mesh>

        {/* LEFT & RIGHT ARTICULATED ARMS */}
        <group ref={leftArmRef} position={[-0.39, 0.18, 0]}>
          <mesh position={[0, -0.15, 0]} castShadow>
            <capsuleGeometry args={[0.095, 0.24, 12, 18]} />
            <meshStandardMaterial map={textures.hoodie} color="#171828" roughness={0.82} />
          </mesh>
          <group ref={leftForearmRef} position={[0, -0.32, 0]}>
            <mesh position={[0, -0.14, 0]} castShadow>
              <capsuleGeometry args={[0.082, 0.22, 12, 18]} />
              <meshStandardMaterial map={textures.hoodie} color="#1d1e32" roughness={0.8} />
            </mesh>
            {/* Cyan cuff accent */}
            <mesh position={[0, -0.25, 0]}>
              <cylinderGeometry args={[0.074, 0.07, 0.03, 18]} />
              <meshStandardMaterial color="#7d9dbd" emissive="#7d9dbd" emissiveIntensity={0.45} roughness={0.5} />
            </mesh>
            {/* Stylized Hand */}
            <mesh position={[0, -0.33, 0.02]} scale={[0.9, 1.05, 0.68]} castShadow>
              <sphereGeometry args={[0.068, 18, 18]} />
              <meshPhysicalMaterial color="#d49a79" roughness={0.48} sheen={0.3} sheenColor="#fca5a5" />
            </mesh>
          </group>
        </group>

        <group ref={rightArmRef} position={[0.39, 0.18, 0]}>
          <mesh position={[0, -0.15, 0]} castShadow>
            <capsuleGeometry args={[0.095, 0.24, 12, 18]} />
            <meshStandardMaterial map={textures.hoodie} color="#171828" roughness={0.82} />
          </mesh>
          <group ref={rightForearmRef} position={[0, -0.32, 0]}>
            <mesh position={[0, -0.14, 0]} castShadow>
              <capsuleGeometry args={[0.082, 0.22, 12, 18]} />
              <meshStandardMaterial map={textures.hoodie} color="#1d1e32" roughness={0.8} />
            </mesh>
            <mesh position={[0, -0.25, 0]}>
              <cylinderGeometry args={[0.074, 0.07, 0.03, 18]} />
              <meshStandardMaterial color="#b07a5f" emissive="#b07a5f" emissiveIntensity={0.45} roughness={0.5} />
            </mesh>
            <mesh position={[0, -0.33, 0.02]} scale={[0.9, 1.05, 0.68]} castShadow>
              <sphereGeometry args={[0.068, 18, 18]} />
              <meshPhysicalMaterial color="#d49a79" roughness={0.48} sheen={0.3} sheenColor="#fca5a5" />
            </mesh>
          </group>
        </group>

        {/* HEAD GROUP */}
        <group ref={headRef} position={[0, 0.59, 0.02]}>
          {/* Head Base */}
          <mesh castShadow receiveShadow scale={[0.95, 1.04, 0.96]}>
            <sphereGeometry args={[0.36, 42, 42]} />
            <meshPhysicalMaterial
              map={textures.skin}
              roughness={0.45}
              metalness={0.02}
              sheen={0.35}
              sheenColor="#fda4af"
              clearcoat={0.08}
              clearcoatRoughness={0.65}
            />
          </mesh>

          {/* Sculpted rounded nose */}
          <mesh position={[0, -0.015, 0.345]} rotation={[0.25, 0, 0]} castShadow>
            <capsuleGeometry args={[0.036, 0.045, 10, 14]} />
            <meshPhysicalMaterial color="#cc8c6c" roughness={0.46} sheen={0.3} sheenColor="#fda4af" />
          </mesh>

          {/* Ears */}
          <mesh position={[-0.345, -0.01, -0.01]} scale={[0.45, 0.95, 0.72]} castShadow>
            <sphereGeometry args={[0.085, 18, 18]} />
            <meshPhysicalMaterial color="#c98969" roughness={0.5} />
          </mesh>
          <mesh position={[0.345, -0.01, -0.01]} scale={[0.45, 0.95, 0.72]} castShadow>
            <sphereGeometry args={[0.085, 18, 18]} />
            <meshPhysicalMaterial color="#c98969" roughness={0.5} />
          </mesh>

          {/* Expressive Eyebrows */}
          <mesh
            ref={leftBrowRef}
            geometry={geometries.browGeo}
            position={[-0.125, 0.118, 0.312]}
            rotation={[0, -0.18, 0.04]}
          >
            <meshStandardMaterial color="#1e1b2e" roughness={0.75} />
          </mesh>
          <mesh
            ref={rightBrowRef}
            geometry={geometries.browGeo}
            position={[0.125, 0.118, 0.312]}
            rotation={[0, 0.18, -0.04]}
          >
            <meshStandardMaterial color="#1e1b2e" roughness={0.75} />
          </mesh>

          {/* Subtle Expressive Smile */}
          <mesh
            ref={mouthRef}
            geometry={geometries.smileGeo}
            position={[0, -0.135, 0.31]}
          >
            <meshStandardMaterial color="#8f4940" roughness={0.45} />
          </mesh>

          {/* LEFT EYE + BLINKING EYELID */}
          <group position={[-0.12, 0.04, 0.278]}>
            <group ref={leftEyeRef}>
              {/* Eyeball rotated -90° Y so texture center (u=0.5) points +Z */}
              <mesh rotation={[0, -Math.PI / 2, 0]}>
                <sphereGeometry args={[0.068, 28, 28]} />
                <meshPhysicalMaterial
                  map={textures.iris}
                  roughness={0.08}
                  clearcoat={1}
                  clearcoatRoughness={0.05}
                />
              </mesh>
            </group>
            {/* Upper Eyelid Shell */}
            <mesh ref={leftUpperLidRef} rotation={[-0.78, 0, 0]}>
              <sphereGeometry args={[0.0725, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
              <meshPhysicalMaterial color="#c98c6b" roughness={0.48} side={THREE.DoubleSide} />
            </mesh>
          </group>

          {/* RIGHT EYE + BLINKING EYELID */}
          <group position={[0.12, 0.04, 0.278]}>
            <group ref={rightEyeRef}>
              <mesh rotation={[0, -Math.PI / 2, 0]}>
                <sphereGeometry args={[0.068, 28, 28]} />
                <meshPhysicalMaterial
                  map={textures.iris}
                  roughness={0.08}
                  clearcoat={1}
                  clearcoatRoughness={0.05}
                />
              </mesh>
            </group>
            <mesh ref={rightUpperLidRef} rotation={[-0.78, 0, 0]}>
              <sphereGeometry args={[0.0725, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
              <meshPhysicalMaterial color="#c98c6b" roughness={0.48} side={THREE.DoubleSide} />
            </mesh>
          </group>

          {/* FUTURISTIC TITANIUM GLASSES */}
          <group position={[0, 0.042, 0.36]}>
            {/* Left Lens Ring */}
            <mesh position={[-0.125, 0, 0]}>
              <torusGeometry args={[0.088, 0.0085, 12, 36]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.18} />
            </mesh>
            <mesh position={[-0.125, 0, -0.002]}>
              <circleGeometry args={[0.084, 32]} />
              <meshPhysicalMaterial
                color="#c3d2dd"
                transparent
                opacity={0.16}
                roughness={0.05}
                metalness={0.1}
                clearcoat={1}
              />
            </mesh>

            {/* Right Lens Ring */}
            <mesh position={[0.125, 0, 0]}>
              <torusGeometry args={[0.088, 0.0085, 12, 36]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.18} />
            </mesh>
            <mesh position={[0.125, 0, -0.002]}>
              <circleGeometry args={[0.084, 32]} />
              <meshPhysicalMaterial
                color="#ddd3c2"
                transparent
                opacity={0.16}
                roughness={0.05}
                metalness={0.1}
                clearcoat={1}
              />
            </mesh>

            {/* Nose Bridge */}
            <mesh position={[0, 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.007, 0.007, 0.075, 10]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
            </mesh>
          </group>

          {/* STYLISH DEVELOPER CAP (Silver/Metallic Rim + Charcoal Crown) */}
          <group position={[0, 0.14, -0.015]} rotation={[-0.18, 0, 0]}>
            {/* Cap Crown Hemisphere */}
            <mesh castShadow scale={[0.98, 0.88, 1.0]}>
              <sphereGeometry args={[0.372, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.54]} />
              <meshPhysicalMaterial
                color="#cbd5e1"
                metalness={0.35}
                roughness={0.28}
                clearcoat={0.5}
                clearcoatRoughness={0.22}
              />
            </mesh>
            {/* Top Button */}
            <mesh position={[0, 0.33, 0]}>
              <sphereGeometry args={[0.024, 14, 14]} />
              <meshStandardMaterial color="#7d9dbd" emissive="#7d9dbd" emissiveIntensity={0.8} roughness={0.3} />
            </mesh>
            {/* Curved Visor Brim */}
            <mesh
              geometry={geometries.visorGeo}
              position={[0, 0.01, 0.25]}
              rotation={[Math.PI * 0.52, 0, 0]}
              castShadow
            >
              <meshPhysicalMaterial
                color="#1e293b"
                metalness={0.45}
                roughness={0.24}
                clearcoat={0.65}
              />
            </mesh>
            {/* Subtle neon piping trim */}
            <mesh position={[0, 0.09, 0.35]} rotation={[0.15, 0, 0]}>
              <boxGeometry args={[0.07, 0.045, 0.015]} />
              <meshStandardMaterial color="#8a7f72" emissive="#8a7f72" emissiveIntensity={1.1} />
            </mesh>
          </group>
        </group>

        {/* SEATED LOWER BODY (revealed during Workstation zoom-out) */}
        <group ref={legsGroupRef} position={[0, -0.38, 0.04]}>
          {/* Pelvis / Hip block */}
          <mesh position={[0, -0.02, 0.02]} castShadow>
            <boxGeometry args={[0.48, 0.16, 0.3]} />
            <meshStandardMaterial color="#111827" roughness={0.85} />
          </mesh>
          {/* Left Thigh & Shin */}
          <mesh position={[-0.16, -0.04, 0.26]} rotation={[Math.PI * 0.48, 0, 0.08]} castShadow>
            <capsuleGeometry args={[0.095, 0.34, 10, 14]} />
            <meshStandardMaterial color="#0f172a" roughness={0.82} />
          </mesh>
          <mesh position={[-0.18, -0.31, 0.46]} rotation={[-0.08, 0, 0]} castShadow>
            <capsuleGeometry args={[0.08, 0.34, 10, 14]} />
            <meshStandardMaterial color="#0f172a" roughness={0.82} />
          </mesh>
          {/* Left Sneaker */}
          <mesh position={[-0.18, -0.52, 0.52]} castShadow>
            <boxGeometry args={[0.14, 0.09, 0.25]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.35} />
          </mesh>
          <mesh position={[-0.18, -0.56, 0.52]}>
            <boxGeometry args={[0.145, 0.025, 0.256]} />
            <meshStandardMaterial color="#7d9dbd" emissive="#7d9dbd" emissiveIntensity={0.6} />
          </mesh>

          {/* Right Thigh & Shin */}
          <mesh position={[0.16, -0.04, 0.26]} rotation={[Math.PI * 0.48, 0, -0.08]} castShadow>
            <capsuleGeometry args={[0.095, 0.34, 10, 14]} />
            <meshStandardMaterial color="#0f172a" roughness={0.82} />
          </mesh>
          <mesh position={[0.18, -0.31, 0.46]} rotation={[-0.08, 0, 0]} castShadow>
            <capsuleGeometry args={[0.08, 0.34, 10, 14]} />
            <meshStandardMaterial color="#0f172a" roughness={0.82} />
          </mesh>
          {/* Right Sneaker */}
          <mesh position={[0.18, -0.52, 0.52]} castShadow>
            <boxGeometry args={[0.14, 0.09, 0.25]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.35} />
          </mesh>
          <mesh position={[0.18, -0.56, 0.52]}>
            <boxGeometry args={[0.145, 0.025, 0.256]} />
            <meshStandardMaterial color="#b07a5f" emissive="#b07a5f" emissiveIntensity={0.6} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
