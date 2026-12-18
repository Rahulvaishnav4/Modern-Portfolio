import { Component, Suspense, useEffect, useState, type ReactNode, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import type { TechItem } from '../data/portfolio'
import { pointerState } from '../hooks/usePointer'
import { scrollSceneState } from '../hooks/useScrollMetrics'
import { AmbientParticles } from './AmbientParticles'
import { CharacterStage } from './CharacterStage'
import { TechStackSpheres } from './TechStackSpheres'
import { ContactArtifact } from './ContactArtifact'

interface SceneCanvasProps {
  onSceneReady: () => void
  onHoverTech: (tech: TechItem | null) => void
}

interface ErrorBoundaryState {
  hasError: boolean
}

class CanvasErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 pointer-events-none bg-[radial-gradient(circle_at_50%_35%,rgba(168,85,247,0.18),transparent_55%),radial-gradient(circle_at_80%_20%,rgba(34,211,238,0.12),transparent_45%)]"
        />
      )
    }
    return this.props.children
  }
}

function CameraRig() {
  const { camera, size } = useThree()
  const isCompact = size.width < 900

  const scratch = useMemo(
    () => ({
      targetPos: new THREE.Vector3(0, 1.56, 2.55),
      targetLook: new THREE.Vector3(0, 1.48, 0),
      currentLook: new THREE.Vector3(0, 1.48, 0),
    }),
    [],
  )

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)

    // Smooth global pointer coordinates once per frame for all 3D components
    pointerState.smoothX = THREE.MathUtils.lerp(pointerState.smoothX, pointerState.x, dt * 8)
    pointerState.smoothY = THREE.MathUtils.lerp(pointerState.smoothY, pointerState.y, dt * 8)

    const hToA = scrollSceneState.heroToAbout
    const aToD = scrollSceneState.aboutToWorkstation
    const exit = scrollSceneState.workstationExit

    // Camera waypoints across sections
    const heroZ = isCompact ? 3.55 : 2.65
    const aboutZ = isCompact ? 3.85 : 2.95
    const deskX = isCompact ? 0.08 : 0.18
    const deskY = isCompact ? 1.65 : 1.64
    const deskZ = isCompact ? 5.25 : 4.25

    // Stage 1 -> Stage 2
    let cx = THREE.MathUtils.lerp(0, 0.05, hToA)
    let cy = THREE.MathUtils.lerp(1.56, 1.5, hToA)
    let cz = THREE.MathUtils.lerp(heroZ, aboutZ, hToA)

    let lx = THREE.MathUtils.lerp(0, isCompact ? 0 : 0.1, hToA)
    let ly = THREE.MathUtils.lerp(isCompact ? 1.44 : 1.48, isCompact ? 1.68 : 1.42, hToA)
    let lz = 0

    // Stage 2 -> Stage 3 (What I Do Workstation)
    cx = THREE.MathUtils.lerp(cx, deskX, aToD)
    cy = THREE.MathUtils.lerp(cy, deskY, aToD)
    cz = THREE.MathUtils.lerp(cz, deskZ, aToD)

    lx = THREE.MathUtils.lerp(lx, isCompact ? -0.04 : -0.1, aToD)
    ly = THREE.MathUtils.lerp(ly, isCompact ? 1.05 : 1.02, aToD)
    lz = THREE.MathUtils.lerp(lz, 0.18, aToD)

    // Stage 3 -> Lower Sections (Timeline, Work, Tech Stack, Contact)
    cx = THREE.MathUtils.lerp(cx, 0, exit)
    cy = THREE.MathUtils.lerp(cy, 0, exit)
    cz = THREE.MathUtils.lerp(cz, 5.2, exit)

    lx = THREE.MathUtils.lerp(lx, 0, exit)
    ly = THREE.MathUtils.lerp(ly, 0, exit)
    lz = THREE.MathUtils.lerp(lz, 0, exit)

    // Subtle pointer camera parallax (disabled when near Tech Stack so raycasting remains crisp)
    const parallaxWeight = (1 - scrollSceneState.techStackVisibility) * 0.08
    cx += pointerState.smoothX * parallaxWeight
    cy += pointerState.smoothY * parallaxWeight * 0.6

    scratch.targetPos.set(cx, cy, cz)
    scratch.targetLook.set(lx, ly, lz)

    camera.position.lerp(scratch.targetPos, dt * 6.5)
    scratch.currentLook.lerp(scratch.targetLook, dt * 6.5)
    camera.lookAt(scratch.currentLook)
  })

  return null
}

function StudioLighting({ light }: { light: boolean }) {
  return (
    <>
      <ambientLight intensity={light ? 0.95 : 0.45} color={light ? '#fff7ea' : '#d8d4f2'} />
      {/* Soft frontal studio key light with normalBias to prevent shadow acne on smooth curved face */}
      <directionalLight
        position={[1.4, 3.2, 3.5]}
        intensity={1.45}
        color="#f8fafc"
        castShadow
        shadow-bias={-0.0005}
        shadow-normalBias={0.035}
      />

      {/* Signature Pink, Purple & Cyan Rim Lighting */}
      <spotLight
        position={[-3.2, 2.6, -1.6]}
        intensity={48}
        distance={12}
        angle={0.75}
        penumbra={0.85}
        color="#b07a5f"
      />
      <spotLight
        position={[3.4, 2.5, -1.4]}
        intensity={46}
        distance={12}
        angle={0.75}
        penumbra={0.85}
        color="#7d9dbd"
      />
      <pointLight position={[0, 3.5, -2.2]} intensity={18} distance={10} color="#8a7f72" />

      {/* Procedural studio HDRI reflection Lightformers (zero external HDR file requests) */}
      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#f8fafc"
          scale={[6, 2, 1]}
          position={[0, 4, 3]}
          rotation={[Math.PI / 3, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={3.5}
          color="#b07a5f"
          scale={[3, 6, 1]}
          position={[-5, 1, -1]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={3.5}
          color="#7d9dbd"
          scale={[3, 6, 1]}
          position={[5, 1, -1]}
          rotation={[0, -Math.PI / 2, 0]}
        />
        <Lightformer
          form="ring"
          intensity={2}
          color="#8a7f72"
          scale={[4, 4, 1]}
          position={[0, 2, -5]}
        />
      </Environment>
    </>
  )
}

function useIsLightTheme() {
  const [light, setLight] = useState(
    () =>
      typeof document !== 'undefined' &&
      document.documentElement.classList.contains('light'),
  )
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setLight(document.documentElement.classList.contains('light'))
    })
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })
    return () => observer.disconnect()
  }, [])
  return light
}

/** Switches the 3D backdrop + fog colour with the UI theme so the
 *  character stays clearly visible on both dark and light pages. */
function SceneTheme({ light }: { light: boolean }) {
  const scene = useThree((state) => state.scene)
  useEffect(() => {
    if (light) {
      // Transparent backdrop: the warm CSS gradient behind the page shows through
      scene.background = null
      if (scene.fog) scene.fog.color.set('#f6f5f2')
    } else {
      const color = new THREE.Color('#06060b')
      scene.background = color
      if (scene.fog) scene.fog.color.copy(color)
    }
  }, [light, scene])
  return null
}

export function SceneCanvas({ onSceneReady, onHoverTech }: SceneCanvasProps) {
  const light = useIsLightTheme()
  return (
    <CanvasErrorBoundary>
      <div className="scene-canvas fixed inset-0 z-0 pointer-events-none transition-opacity duration-700">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 1.56, 2.55], fov: 42, near: 0.1, far: 45 }}
          gl={{ antialias: true, powerPreference: 'high-performance', alpha: true }}
          onCreated={() => {
            // Wait one animation frame so shaders compile cleanly before curtain lift
            requestAnimationFrame(() => onSceneReady())
          }}
        >
          <color attach="background" args={['#06060b']} />
          <SceneTheme light={light} />
          <fogExp2 attach="fog" args={['#06060b', 0.045]} />

          <Suspense fallback={null}>
            <StudioLighting light={light} />
            <CameraRig />
            <AmbientParticles />
            <CharacterStage />
            <TechStackSpheres onHoverTech={onHoverTech} />
            <ContactArtifact />
          </Suspense>
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  )
}
