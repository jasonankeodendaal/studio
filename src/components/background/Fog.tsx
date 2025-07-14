
"use client";

import React, { useEffect, useRef } from 'react';

declare const THREE: any;

interface FogProps {
  color: number;
  speed: number;
  opacity: number;
}

export const Fog: React.FC<FogProps> = ({ color, speed, opacity }) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current || typeof THREE === 'undefined') {
      return;
    }

    const currentMount = mountRef.current;

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(75, currentMount.clientWidth / currentMount.clientHeight, 0.1, 1000);
    camera.position.z = 1;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    currentMount.appendChild(renderer.domElement);

    // Fog Shader
    const vertexShader = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;

    const fragmentShader = `
      varying vec2 vUv;
      uniform float u_time;
      uniform vec3 u_color;
      uniform float u_opacity;

      mat2 m = mat2( 0.80,  0.60, -0.60,  0.80 );

      // 2D Random
      float random (vec2 st) {
          return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
      }

      // 2D Noise
      float noise (vec2 st) {
          vec2 i = floor(st);
          vec2 f = fract(st);

          float a = random(i);
          float b = random(i + vec2(1.0, 0.0));
          float c = random(i + vec2(0.0, 1.0));
          float d = random(i + vec2(1.0, 1.0));

          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(a, b, u.x) + (c - a)* u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
      }

      // FBM
      float fbm(vec2 st) {
        float value = 0.0;
        float amplitude = 0.5;
        for (int i = 0; i < 6; i++) {
            value += amplitude * noise(st);
            st = m * st * 2.0;
            amplitude *= 0.5;
        }
        return value;
      }
      
      void main() {
          vec2 st = vUv * 4.0; // Scale for more detail
          
          // Add a swirling motion
          float sin_time = sin(u_time * 0.1);
          float cos_time = cos(u_time * 0.1);
          mat2 rotationMatrix = mat2(cos_time, -sin_time, sin_time, cos_time);
          st = rotationMatrix * st;
          
          st.x += u_time * 0.03; // Slow horizontal drift

          vec2 q = vec2( fbm( st + u_time * 0.01 ),
                         fbm( st + vec2(5.2,1.3) + u_time * 0.015) );

          vec2 r = vec2( fbm( st + q*3.0 + u_time*0.04 ),
                         fbm( st + q*3.0 + vec2(1.7,9.2) + u_time * 0.025) );

          float f = fbm(st + r*1.5);
          
          // Make fog dense at the bottom, filling halfway and thinning out towards the top
          float verticalGradient = smoothstep(0.65, 0.35, vUv.y);
          
          float fogIntensity = smoothstep(0.2, 0.7, f) * verticalGradient;
          
          gl_FragColor = vec4(u_color, fogIntensity * u_opacity);
      }
    `;

    // Uniforms
    const uniforms = {
      u_time: { value: 0.0 },
      u_color: { value: new THREE.Color(color) },
      u_opacity: { value: opacity }
    };

    // Material
    const material = new THREE.ShaderMaterial({
      uniforms: uniforms,
      vertexShader: vertexShader,
      fragmentShader: fragmentShader,
      transparent: true,
      blending: THREE.NormalBlending,
      depthTest: false
    });

    // Geometry & Mesh
    const geometry = new THREE.PlaneGeometry(5, 5); // Use a larger plane to ensure it covers the view
    const fogPlane = new THREE.Mesh(geometry, material);
    scene.add(fogPlane);

    // Animation
    const clock = new THREE.Clock();
    let animationFrameId: number;
    
    const animate = () => {
      uniforms.u_time.value += clock.getDelta() + speed;
      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    // Handle Resize
    const handleResize = () => {
      if (!currentMount) return;
      camera.aspect = currentMount.clientWidth / currentMount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (currentMount && renderer.domElement) {
        currentMount.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [color, speed, opacity]); // Rerun effect if props change

  return <div ref={mountRef} className="w-full h-full" />;
};
