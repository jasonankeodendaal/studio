
"use client";

import React, { useEffect, useRef } from 'react';

declare const THREE: any;

export const Particles: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current || typeof THREE === 'undefined') {
      return;
    }

    const currentMount = mountRef.current;
    let animationFrameId: number;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, currentMount.clientWidth / currentMount.clientHeight, 0.1, 1000);
    camera.position.z = 400;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    currentMount.appendChild(renderer.domElement);

    const PARTICLE_COUNT = 500;
    const particlesGeometry = new THREE.BufferGeometry();
    const posArray = new Float32Array(PARTICLE_COUNT * 3);
    const velocities: {y: number, x: number}[] = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        const i3 = i * 3;
        posArray[i3] = (Math.random() - 0.5) * currentMount.clientWidth * 2;
        posArray[i3 + 1] = (Math.random() - 0.5) * currentMount.clientHeight * 2;
        posArray[i3 + 2] = (Math.random() - 0.5) * 800;

        velocities.push({
            y: -Math.random() * 0.1 - 0.05, // fall speed
            x: (Math.random() - 0.5) * 0.05  // drift speed
        });
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    
    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.7,
        color: 0x0a4a2a,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: 0.6,
        sizeAttenuation: true,
    });

    const particleMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particleMesh);

    const handleResize = () => {
        if (!currentMount) return;
        camera.aspect = currentMount.clientWidth / currentMount.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    const animate = () => {
        animationFrameId = requestAnimationFrame(animate);
        if (!currentMount) return;

        const positions = particleMesh.geometry.attributes.position.array as Float32Array;
        const height = currentMount.clientHeight;
        const width = currentMount.clientWidth;

        for (let i = 0; i < PARTICLE_COUNT; i++) {
            const i3 = i * 3;
            positions[i3 + 1] += velocities[i].y;
            positions[i3] += velocities[i].x;
            
            if (positions[i3 + 1] < -height / 2) {
                positions[i3 + 1] = height / 2;
                positions[i3] = (Math.random() - 0.5) * width;
            }
             if (positions[i3] < -width / 2 || positions[i3] > width / 2) {
                velocities[i].x *= -1;
            }
        }

        particleMesh.geometry.attributes.position.needsUpdate = true;
        renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
       if (currentMount && renderer.domElement) {
        currentMount.removeChild(renderer.domElement);
      }
      particlesGeometry.dispose();
      particlesMaterial.dispose();
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className="w-full h-full" />;
};
