import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';

function FloatingCore() {
  const meshRef = useRef();
  const ringRef1 = useRef();
  const ringRef2 = useRef();
  
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    // Stellar slow floating effect
    if (meshRef.current) {
      meshRef.current.position.y = Math.sin(time * 0.8) * 0.4;
      meshRef.current.rotation.x = time * 0.15;
      meshRef.current.rotation.y = time * 0.2;
    }
    
    // Orbital rings rotation
    if (ringRef1.current) {
      ringRef1.current.position.y = Math.sin(time * 0.8) * 0.4;
      ringRef1.current.rotation.x = time * 0.25;
      ringRef1.current.rotation.y = time * 0.1;
    }

    if (ringRef2.current) {
      ringRef2.current.position.y = Math.sin(time * 0.8) * 0.4;
      ringRef2.current.rotation.x = -time * 0.15;
      ringRef2.current.rotation.z = time * 0.25;
    }
  });

  return (
    <group>
      {/* Central Star Core */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[1.4, 32, 32]} />
        <meshBasicMaterial 
          color="#00f0ff" 
          wireframe 
          transparent 
          opacity={0.15} 
        />
      </mesh>

      <mesh ref={meshRef}>
        <sphereGeometry args={[0.7, 16, 16]} />
        <meshBasicMaterial 
          color="#d946ef" 
          wireframe 
          transparent 
          opacity={0.3} 
        />
      </mesh>

      {/* Orbital Ring 1 */}
      <mesh ref={ringRef1} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[2.2, 0.015, 8, 100]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.4} />
      </mesh>

      {/* Orbital Ring 2 */}
      <mesh ref={ringRef2} rotation={[Math.PI / -4, Math.PI / 4, 0]}>
        <torusGeometry args={[2.5, 0.01, 8, 100]} />
        <meshBasicMaterial color="#d946ef" transparent opacity={0.3} />
      </mesh>
    </group>
  );
}

function StarField() {
  const ref = useRef();
  
  // Create static positions for particles
  const [positions] = useState(() => {
    const arr = new Float32Array(300 * 3);
    for (let i = 0; i < 300; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 15;     // X
      arr[i * 3 + 1] = (Math.random() - 0.5) * 15; // Y
      arr[i * 3 + 2] = (Math.random() - 0.5) * 15; // Z
    }
    return arr;
  });

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.getElapsedTime() * 0.015;
      ref.current.rotation.x = state.clock.getElapsedTime() * 0.008;
    }
  });

  return (
    <group rotation={[0, 0, Math.PI / 4]}>
      <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
        <PointMaterial
          transparent
          color="#ffffff"
          size={0.05}
          sizeAttenuation={true}
          depthWrite={false}
          opacity={0.6}
        />
      </Points>
    </group>
  );
}

export default function ThreeBackground() {
  const [hasWebGL, setHasWebGL] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setHasWebGL(false);
      }
    } catch (e) {
      setHasWebGL(false);
    }
  }, []);

  if (!hasWebGL) {
    // Elegant radial css fallback
    return (
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-cyber-dark grid-bg">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-gradient-to-tr from-cyber-blue to-transparent rounded-full opacity-10 filter blur-[100px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-gradient-to-tr from-cyber-purple to-transparent rounded-full opacity-10 filter blur-[120px] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-cyber-dark grid-bg">
      {/* Radial ambient lighting behind WebGL Canvas */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-radial-glow opacity-20 pointer-events-none" 
        style={{
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, rgba(3, 7, 18, 0) 70%)',
          filter: 'blur(60px)'
        }}
      />
      
      <Canvas camera={{ position: [0, 0, 5], fov: 60 }}>
        <ambientLight intensity={0.5} />
        <StarField />
        <FloatingCore />
      </Canvas>
    </div>
  );
}
