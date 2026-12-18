import { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

function createLaptopScreenTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 512, 320);
  grad.addColorStop(0, '#291052');
  grad.addColorStop(0.55, '#6735D8');
  grad.addColorStop(1, '#F5A4D4');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 320);

  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(28, 28, 456, 264);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText('JOLT', 52, 106);

  ctx.fillStyle = '#FFE0E9';
  ctx.font = '20px sans-serif';
  ctx.fillText('Work Smarter. Live Better.', 52, 142);

  // Mini progress bars
  ctx.fillStyle = '#D9B8FF';
  ctx.fillRect(52, 185, 340, 14);
  ctx.fillStyle = '#FFB7A3';
  ctx.fillRect(52, 215, 270, 14);
  ctx.fillStyle = '#F5A4D4';
  ctx.fillRect(52, 245, 380, 14);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Cute 3D Sleeping Cat curled on a blush-pink cushion beside the dashboard.
 */
function SleepingCat3D({ position = [-2.05, -1.35, 0.85], reducedMotion }) {
  const catGroup = useRef();
  const bodyRef = useRef();
  const tailRef = useRef();

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (bodyRef.current) {
      const breath = Math.sin(t * 1.9);
      bodyRef.current.scale.set(1 + breath * 0.035, 0.72 + breath * 0.045, 0.88 + breath * 0.03);
    }
    if (tailRef.current) {
      tailRef.current.rotation.z = Math.sin(t * 1.2) * 0.08;
    }
  });

  return (
    <group ref={catGroup} position={position} rotation={[0.1, 0.45, 0]}>
      {/* Blush pink cushion */}
      <mesh position={[0, -0.22, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.78, 0.84, 0.22, 32]} />
        <meshStandardMaterial color="#F5A4D4" roughness={0.55} />
      </mesh>
      <mesh position={[0, -0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.78, 0.055, 16, 40]} />
        <meshStandardMaterial color="#D9B8FF" roughness={0.45} />
      </mesh>

      {/* Curled sleeping body */}
      <mesh ref={bodyRef} position={[-0.06, 0.06, 0]} scale={[1, 0.72, 0.88]} castShadow>
        <sphereGeometry args={[0.46, 28, 28]} />
        <meshStandardMaterial color="#FFE0E9" roughness={0.5} />
      </mesh>

      {/* Tucked head */}
      <group position={[0.34, 0.14, 0.18]}>
        <mesh castShadow>
          <sphereGeometry args={[0.27, 24, 24]} />
          <meshStandardMaterial color="#FFE0E9" roughness={0.5} />
        </mesh>
        {/* Left & right pointed ears */}
        <mesh position={[-0.12, 0.23, -0.05]} rotation={[0.1, 0, 0.35]}>
          <coneGeometry args={[0.09, 0.18, 16]} />
          <meshStandardMaterial color="#FFE0E9" roughness={0.5} />
        </mesh>
        <mesh position={[0.1, 0.23, 0.06]} rotation={[0.1, 0, -0.35]}>
          <coneGeometry args={[0.09, 0.18, 16]} />
          <meshStandardMaterial color="#FFE0E9" roughness={0.5} />
        </mesh>
        {/* Inner pink ears */}
        <mesh position={[-0.11, 0.21, -0.02]} rotation={[0.1, 0, 0.35]}>
          <coneGeometry args={[0.05, 0.11, 12]} />
          <meshStandardMaterial color="#F5A4D4" roughness={0.4} />
        </mesh>
        <mesh position={[0.1, 0.21, 0.09]} rotation={[0.1, 0, -0.35]}>
          <coneGeometry args={[0.05, 0.11, 12]} />
          <meshStandardMaterial color="#F5A4D4" roughness={0.4} />
        </mesh>
        {/* Cute tiny nose */}
        <mesh position={[0.16, -0.01, 0.2]}>
          <sphereGeometry args={[0.032, 12, 12]} />
          <meshStandardMaterial color="#F5A4D4" roughness={0.3} />
        </mesh>
        {/* Closed sleeping eye arcs */}
        <mesh position={[0.04, 0.04, 0.24]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.045, 0.01, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#291052" />
        </mesh>
        <mesh position={[0.18, 0.03, 0.18]} rotation={[0, 0.4, Math.PI]}>
          <torusGeometry args={[0.045, 0.01, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#291052" />
        </mesh>
      </group>

      {/* Curled tail */}
      <group ref={tailRef} position={[-0.15, -0.02, 0.42]}>
        <mesh rotation={[Math.PI / 2, 0, 0.4]}>
          <torusGeometry args={[0.24, 0.065, 14, 28, Math.PI * 1.15]} />
          <meshStandardMaterial color="#D9B8FF" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Floating 3D Laptop with glowing JOLT screen.
 */
function FloatingLaptop3D({ position = [2.05, -1.05, 0.9], reducedMotion }) {
  const laptopRef = useRef();
  const screenTex = useMemo(() => createLaptopScreenTexture(), []);

  useEffect(() => () => screenTex.dispose(), [screenTex]);

  useFrame(({ clock }) => {
    if (reducedMotion || !laptopRef.current) return;
    const t = clock.getElapsedTime();
    laptopRef.current.position.y = position[1] + Math.sin(t * 1.3 + 1.2) * 0.12;
    laptopRef.current.rotation.y = -0.5 + Math.sin(t * 0.7) * 0.08;
  });

  return (
    <group ref={laptopRef} position={position} rotation={[0.12, -0.5, -0.05]}>
      {/* Base deck */}
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[1.3, 0.07, 0.9]} />
        <meshStandardMaterial color="#D9B8FF" roughness={0.25} metalness={0.35} />
      </mesh>
      {/* Keyboard inset */}
      <mesh position={[0, 0.04, 0.04]}>
        <boxGeometry args={[1.08, 0.015, 0.56]} />
        <meshStandardMaterial color="#291052" roughness={0.6} />
      </mesh>
      {/* Screen lid */}
      <group position={[0, 0.42, -0.43]} rotation={[-0.22, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.3, 0.85, 0.05]} />
          <meshStandardMaterial color="#6735D8" roughness={0.25} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[1.18, 0.74]} />
          <meshBasicMaterial map={screenTex} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Procedural indoor plant with swaying leaves in a lavender/peach pot.
 */
function IndoorPlant3D({ position = [-2.55, -0.95, -0.5], scale = 1, reducedMotion }) {
  const leavesRef = useRef();

  useFrame(({ clock }) => {
    if (reducedMotion || !leavesRef.current) return;
    const t = clock.getElapsedTime();
    leavesRef.current.rotation.z = Math.sin(t * 1.1 + position[0]) * 0.05;
    leavesRef.current.rotation.x = Math.cos(t * 0.9) * 0.03;
  });

  const leafAngles = [0, 1.05, 2.1, 3.15, 4.2, 5.25];

  return (
    <group position={position} scale={scale}>
      {/* Sculpted planter */}
      <mesh position={[0, -0.35, 0]} castShadow>
        <cylinderGeometry args={[0.38, 0.28, 0.52, 24]} />
        <meshStandardMaterial color="#FFB7A3" roughness={0.45} />
      </mesh>
      {/* Soil */}
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 0.04, 20]} />
        <meshStandardMaterial color="#291052" roughness={0.9} />
      </mesh>
      {/* Swaying leaves */}
      <group ref={leavesRef} position={[0, -0.05, 0]}>
        {leafAngles.map((angle, i) => (
          <group key={angle} rotation={[0.35 + (i % 2) * 0.15, angle, 0]}>
            <mesh position={[0, 0.42 + (i % 3) * 0.08, 0.22]} rotation={[0.5, 0, 0]} scale={[0.45, 1.15, 0.08]}>
              <sphereGeometry args={[0.34, 16, 16]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? '#5B4B9E' : '#7C5CE6'}
                roughness={0.38}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/**
 * Floating translucent glass panels, productivity shapes, and geometric orbs.
 */
function FloatingProductivityObjects({ reducedMotion }) {
  const groupRef = useRef();
  const ringRef = useRef();
  const crystalRef = useRef();

  useFrame(({ clock, pointer }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y += (pointer.x * 0.15 - groupRef.current.rotation.y) * 0.04;
      groupRef.current.rotation.x += (-pointer.y * 0.1 - groupRef.current.rotation.x) * 0.04;
    }
    if (ringRef.current) {
      ringRef.current.rotation.x = t * 0.35;
      ringRef.current.rotation.y = t * 0.45;
      ringRef.current.position.y = 1.65 + Math.sin(t * 1.2) * 0.15;
    }
    if (crystalRef.current) {
      crystalRef.current.rotation.y = t * 0.7;
      crystalRef.current.position.y = 1.35 + Math.cos(t * 1.4) * 0.14;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Floating translucent lavender glass panel behind right */}
      <mesh position={[1.8, 1.25, -0.8]} rotation={[0.08, -0.35, 0.06]}>
        <boxGeometry args={[1.4, 0.95, 0.05]} />
        <meshStandardMaterial
          color="#D9B8FF"
          transparent
          opacity={0.32}
          roughness={0.15}
          metalness={0.1}
        />
      </mesh>

      {/* Floating translucent pink glass panel top-left */}
      <mesh position={[-1.9, 1.45, -0.7]} rotation={[-0.08, 0.3, -0.05]}>
        <boxGeometry args={[1.1, 0.75, 0.05]} />
        <meshStandardMaterial
          color="#F5A4D4"
          transparent
          opacity={0.28}
          roughness={0.15}
          metalness={0.1}
        />
      </mesh>

      {/* Soft geometric torus ring */}
      <mesh ref={ringRef} position={[2.25, 1.65, 0.2]}>
        <torusGeometry args={[0.36, 0.11, 20, 48]} />
        <meshStandardMaterial color="#FFB7A3" roughness={0.25} metalness={0.2} />
      </mesh>

      {/* Floating crystal octahedron */}
      <mesh ref={crystalRef} position={[-2.15, 1.35, 0.3]}>
        <octahedronGeometry args={[0.3, 0]} />
        <meshStandardMaterial color="#D9B8FF" roughness={0.2} metalness={0.3} />
      </mesh>

      {/* Soft matte spheres */}
      <mesh position={[-1.15, 1.95, -0.4]}>
        <sphereGeometry args={[0.2, 24, 24]} />
        <meshStandardMaterial color="#FFE0E9" roughness={0.35} />
      </mesh>
      <mesh position={[1.25, -1.55, 0.4]}>
        <sphereGeometry args={[0.16, 20, 20]} />
        <meshStandardMaterial color="#F5A4D4" roughness={0.35} />
      </mesh>
    </group>
  );
}

function StudioLights({ reducedMotion }) {
  const sunsetLight = useRef();

  useFrame(({ clock }) => {
    if (reducedMotion || !sunsetLight.current) return;
    const t = clock.getElapsedTime();
    sunsetLight.current.intensity = 2.4 + Math.sin(t * 0.6) * 0.25;
  });

  return (
    <>
      <ambientLight color="#D9B8FF" intensity={1.15} />
      <directionalLight
        ref={sunsetLight}
        position={[5, 4, 4]}
        color="#FFB7A3"
        intensity={2.4}
        castShadow
      />
      <pointLight position={[-4, 2, 3]} color="#9748F5" intensity={2.6} distance={16} />
      <pointLight position={[0, -3, 3]} color="#F5A4D4" intensity={1.5} distance={14} />
    </>
  );
}

export default function JoltStudioScene3D() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  return (
    <WebGLErrorBoundary fallback={null}>
      <div className="w-full h-full pointer-events-none select-none" aria-hidden="true">
        <Canvas
          camera={{ position: [0, 0.1, 6.2], fov: 44 }}
          dpr={[1, 1.75]}
          gl={{ alpha: true, antialias: true }}
        >
          <StudioLights reducedMotion={reducedMotion} />
          <FloatingProductivityObjects reducedMotion={reducedMotion} />
          <SleepingCat3D reducedMotion={reducedMotion} />
          <FloatingLaptop3D reducedMotion={reducedMotion} />
          <IndoorPlant3D position={[-2.65, -0.95, -0.45]} scale={1.05} reducedMotion={reducedMotion} />
          <IndoorPlant3D position={[2.65, -1.05, -0.65]} scale={0.85} reducedMotion={reducedMotion} />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
