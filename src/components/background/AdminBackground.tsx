

"use client";

import React, { useState, useEffect, useRef } from 'react';
import { AmbientAudioPlayer } from '../ambient-audio-player';


declare const THREE: any;

// --- Sub-components defined within this file for encapsulation ---

const Vignette = () => {
  return (
    <div
      className="absolute inset-0 z-30 pointer-events-none"
      style={{
        boxShadow: 'inset 0 0 15vw 5vw rgba(0,0,0,0.9)',
      }}
      aria-hidden="true"
    />
  );
};

const BackgroundVideo = () => {
  const videoUrl = "https://stream.media.jmp-view.com/645161/oog3qvNxCnoJU3s1CR3Y.mp4";
  return (
     <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        style={{ opacity: 0.15, filter: 'blur(1px)' }}
      >
        <source src={videoUrl} type="video/mp4" />
      </video>
  );
};

const Soldier = () => {
  return (
    <div className="soldier-container absolute inset-0 flex justify-center items-end pointer-events-none z-10">
      <img
        src="https://iili.io/FXEJQj9.png"
        alt="Soldier emerging from fog"
        className="h-full w-auto soldier-image"
      />
    </div>
  );
};

const Particles = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!mountRef.current || typeof THREE === 'undefined') return;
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
    const velocities: {x: number; y: number}[] = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        const i3 = i * 3;
        posArray[i3] = (Math.random() - 0.5) * currentMount.clientWidth * 2;
        posArray[i3 + 1] = (Math.random() - 0.5) * currentMount.clientHeight * 2;
        posArray[i3 + 2] = (Math.random() - 0.5) * 800;
        velocities.push({
            y: -Math.random() * 0.1 - 0.05,
            x: (Math.random() - 0.5) * 0.05
        });
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.7,
        color: 0xff3333,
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

const Laser = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [topPosition, setTopPosition] = useState('50%');

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    const scheduleLaser = () => {
      const randomDelay = Math.random() * 2000 + 3000;
      timeoutId = setTimeout(() => {
        const randomTop = Math.floor(Math.random() * 30) + 40;
        setTopPosition(`${randomTop}%`);
        setIsVisible(true);
        setTimeout(() => setIsVisible(false), 400);
        scheduleLaser();
      }, randomDelay);
    };
    scheduleLaser();
    return () => clearTimeout(timeoutId);
  }, []);

  if (!isVisible) return null;

  return (
    <div
      className="laser-beam-animated absolute h-[2px] w-[200%]"
      style={{
        top: topPosition,
        left: '-50%',
        background: 'linear-gradient(90deg, rgba(255,0,0,0) 0%, rgba(255,0,0,1) 50%, rgba(255,0,0,0) 100%)',
        filter: 'drop-shadow(0 0 5px #ff0000) drop-shadow(0 0 15px #ff0000)',
      }}
    />
  );
};

const BackgroundLasers = () => {
  const [lasers, setLasers] = useState<{id: number; top: string; left: string; rotation: number; width: string; animationDuration: number;}[]>([]);
  useEffect(() => {
    const intervalId = setInterval(() => {
      if (lasers.length > 8) return;
      const animationDuration = Math.random() * 500 + 500;
      const newLaser = {
        id: Date.now() * Math.random(),
        top: `${Math.random() * 80 + 10}%`,
        left: `${Math.random() * 80 + 10}%`,
        rotation: Math.random() * 180 - 90,
        width: `${Math.random() * 20 + 20}%`,
        animationDuration: animationDuration,
      };
      setLasers(prev => [...prev, newLaser]);
      setTimeout(() => {
        setLasers(prev => prev.filter(l => l.id !== newLaser.id));
      }, animationDuration);
    }, 400);
    return () => clearInterval(intervalId);
  }, [lasers.length]);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden">
      {lasers.map((laser) => (
        <div
          key={laser.id}
          className={`bg-laser-animated absolute h-[1px] laser-red`}
          style={{
            top: laser.top,
            left: laser.left,
            width: laser.width,
            transform: `rotate(${laser.rotation}deg) translate(-50%, -50%)`,
            transformOrigin: 'center',
            animationDuration: `${laser.animationDuration}ms`,
          }}
        />
      ))}
    </div>
  );
};

const Plexus = ({ mousePosition }: { mousePosition: {x: number, y: number} }) => {
    const mountRef = useRef<HTMLDivElement>(null);
    const mousePosRef = useRef(mousePosition);
    useEffect(() => { mousePosRef.current = mousePosition; }, [mousePosition]);

    useEffect(() => {
        if (!mountRef.current || typeof THREE === 'undefined') return;
        const currentMount = mountRef.current;
        let camera: any, scene: any, renderer: any, particles: any[] = [], lines: any, mouse = new THREE.Vector2(-2, -2);
        const PARTICLE_COUNT = 100, CONNECTION_DISTANCE = 100, REPULSION_DISTANCE = 80, INTERACTION_DISTANCE = 120;
        let animationFrameId: number;

        const init = () => {
            scene = new THREE.Scene();
            camera = new THREE.PerspectiveCamera(75, currentMount.clientWidth / currentMount.clientHeight, 1, 1000);
            camera.position.z = 250;
            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
            renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
            currentMount.appendChild(renderer.domElement);

            const particleGeometry = new THREE.BufferGeometry();
            const positions = new Float32Array(PARTICLE_COUNT * 3);

            for (let i = 0; i < PARTICLE_COUNT; i++) {
                const x = Math.random() * currentMount.clientWidth - currentMount.clientWidth / 2;
                const y = Math.random() * currentMount.clientHeight - currentMount.clientHeight / 2;
                const z = Math.random() * 200 - 100;
                particles.push({
                    position: new THREE.Vector3(x, y, z),
                    velocity: new THREE.Vector3((Math.random() - 0.5) * 0.2, (Math.random() - 0.5) * 0.2, (Math.random() - 0.5) * 0.2),
                });
                positions[i * 3] = x;
                positions[i * 3 + 1] = y;
                positions[i * 3 + 2] = z;
            }

            particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            scene.add(new THREE.Points(particleGeometry, new THREE.PointsMaterial({ color: 0x992222, size: 0.8, sizeAttenuation: true })));

            const lineGeometry = new THREE.BufferGeometry();
            lineGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PARTICLE_COUNT * PARTICLE_COUNT * 6), 3).setUsage(THREE.DynamicDrawUsage));
            lineGeometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(PARTICLE_COUNT * PARTICLE_COUNT * 6), 3).setUsage(THREE.DynamicDrawUsage));
            lines = new THREE.LineSegments(lineGeometry, new THREE.LineBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.25 }));
            scene.add(lines);

            window.addEventListener('resize', onWindowResize, false);
        };

        const onWindowResize = () => {
            if (!currentMount) return;
            camera.aspect = currentMount.clientWidth / currentMount.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
        };

        const animate = () => {
            animationFrameId = requestAnimationFrame(animate);
            if (!currentMount) return;

            mouse.x = (mousePosRef.current.x >= 0) ? mousePosRef.current.x * 2 - 1 : -2;
            mouse.y = (mousePosRef.current.y >= 0) ? -(mousePosRef.current.y * 2 - 1) : -2;

            const particlePositions = scene.children[0].geometry.attributes.position.array;
            const linePositions = lines.geometry.attributes.position.array;
            const lineColors = lines.geometry.attributes.color.array;
            let lineVertexIndex = 0;
            const mouseVector = new THREE.Vector3((mouse.x * currentMount.clientWidth) / 2, (mouse.y * currentMount.clientHeight) / 2, 0);
            const baseColor = new THREE.Color(0x992222), hoverColor = new THREE.Color(0xff0000);

            for (let i = 0; i < PARTICLE_COUNT; i++) {
                const p = particles[i];
                const distToMouse = p.position.distanceTo(mouseVector);
                if (distToMouse < REPULSION_DISTANCE) {
                    p.velocity.add(new THREE.Vector3().subVectors(p.position, mouseVector).normalize().multiplyScalar((REPULSION_DISTANCE - distToMouse) * 0.05));
                }
                p.velocity.multiplyScalar(0.99);
                p.position.add(p.velocity);
                if (Math.abs(p.position.x) > currentMount.clientWidth / 2) p.velocity.x *= -1;
                if (Math.abs(p.position.y) > currentMount.clientHeight / 2) p.velocity.y *= -1;
                particlePositions[i * 3] = p.position.x;
                particlePositions[i * 3 + 1] = p.position.y;
                particlePositions[i * 3 + 2] = p.position.z;

                for (let j = i + 1; j < PARTICLE_COUNT; j++) {
                    const p2 = particles[j], dist = p.position.distanceTo(p2.position);
                    if (dist < CONNECTION_DISTANCE) {
                        const opacity = Math.max(0, 1.0 - (dist / CONNECTION_DISTANCE));
                        const min_dist_mouse = Math.min(p.position.distanceTo(mouseVector), p2.position.distanceTo(mouseVector));
                        let finalColor = new THREE.Color().copy(baseColor);
                        if (min_dist_mouse < INTERACTION_DISTANCE) finalColor.lerp(hoverColor, Math.pow(1.0 - (min_dist_mouse / INTERACTION_DISTANCE), 1.5));
                        finalColor.multiplyScalar(opacity);
                        linePositions.set([p.position.x, p.position.y, p.position.z], lineVertexIndex * 3);
                        lineColors.set([finalColor.r, finalColor.g, finalColor.b], lineVertexIndex * 3);
                        lineVertexIndex++;
                        linePositions.set([p2.position.x, p2.position.y, p2.position.z], lineVertexIndex * 3);
                        lineColors.set([finalColor.r, finalColor.g, finalColor.b], lineVertexIndex * 3);
                        lineVertexIndex++;
                    }
                }
            }

            scene.children[0].geometry.attributes.position.needsUpdate = true;
            lines.geometry.attributes.position.needsUpdate = true;
            lines.geometry.attributes.color.needsUpdate = true;
            lines.geometry.setDrawRange(0, lineVertexIndex);
            renderer.render(scene, camera);
        };
        init(); animate();

        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener('resize', onWindowResize);
            if (currentMount && renderer.domElement) currentMount.removeChild(renderer.domElement);
            scene.traverse((o: any) => {
                if (o.geometry) o.geometry.dispose();
                if (o.material) Array.isArray(o.material) ? o.material.forEach(m => m.dispose()) : o.material.dispose();
            });
            renderer.dispose();
        };
    }, []);
    return <div ref={mountRef} className="w-full h-full" />;
};

const Fog = ({ color, speed, opacity, mousePosition }: {color: number, speed: number, opacity: number, mousePosition: {x:number, y:number}}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const mousePosRef = useRef(mousePosition);
  useEffect(() => { mousePosRef.current = mousePosition; }, [mousePosition]);
  useEffect(() => {
    if (!mountRef.current || typeof THREE === 'undefined') return;
    const currentMount = mountRef.current;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, currentMount.clientWidth / currentMount.clientHeight, 0.1, 1000);
    camera.position.z = 1;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    currentMount.appendChild(renderer.domElement);

    const uniforms = {
      u_time: { value: 0.0 },
      u_color: { value: new THREE.Color(color) },
      u_opacity: { value: opacity },
      u_mouse: { value: new THREE.Vector2(-1.0, -1.0) }
    };
    const material = new THREE.ShaderMaterial({
      uniforms: uniforms,
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        varying vec2 vUv;
        uniform float u_time;
        uniform vec3 u_color;
        uniform float u_opacity;
        uniform vec2 u_mouse;
        mat2 m = mat2( 0.80,  0.60, -0.60,  0.80 );
        float random (vec2 st) { return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123); }
        float noise (vec2 st) {
            vec2 i = floor(st), f = fract(st);
            vec2 u = f*f*(3.0-2.0*f);
            return mix(mix(random(i), random(i+vec2(1.,0.)), u.x), mix(random(i+vec2(0.,1.)), random(i+vec2(1.,1.)), u.x), u.y);
        }
        float fbm(vec2 st) {
          float v = 0.0, a = 0.5;
          for (int i = 0; i < 6; i++) { v += a * noise(st); st = m*st*2.0; a *= 0.5; }
          return v;
        }
        void main() {
            vec2 st = vUv * 4.0;
            mat2 rM = mat2(cos(u_time*0.1), -sin(u_time*0.1), sin(u_time*0.1), cos(u_time*0.1));
            st = rM * st;
            st.x += u_time * 0.03;
            vec2 q = vec2(fbm(st+u_time*0.01), fbm(st+vec2(5.2,1.3)+u_time*0.015));
            vec2 r = vec2(fbm(st+q*3.0+u_time*0.04), fbm(st+q*3.0+vec2(1.7,9.2)+u_time*0.025));
            float f = fbm(st + r*1.5);
            float fogIntensity = smoothstep(0.2, 0.7, f) * smoothstep(0.65, 0.35, vUv.y);
            if (u_mouse.x > 0.0) {
                float dist = distance(vUv, u_mouse);
                float radius = 0.2;
                float softness = 0.15;
                float mouse_effect = smoothstep(radius, radius - softness, dist);
                fogIntensity *= (1.0 - mouse_effect * 0.95);
            }
            gl_FragColor = vec4(u_color, fogIntensity * u_opacity);
        }`,
      transparent: true,
      depthTest: false
    });
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(5, 5), material));

    const clock = new THREE.Clock();
    let animationFrameId: number;
    const animate = () => {
      uniforms.u_time.value += clock.getDelta() + speed;
      if (mousePosRef.current.x >= 0) {
        uniforms.u_mouse.value.x = mousePosRef.current.x;
        uniforms.u_mouse.value.y = 1.0 - mousePosRef.current.y;
      } else {
        uniforms.u_mouse.value.x = -1.0;
        uniforms.u_mouse.value.y = -1.0;
      }
      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };
    const handleResize = () => {
      if (!currentMount) return;
      camera.aspect = currentMount.clientWidth / currentMount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    };
    window.addEventListener('resize', handleResize);
    animate();
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (currentMount && renderer.domElement) currentMount.removeChild(renderer.domElement);
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (o as any).material.dispose(); });
      renderer.dispose();
    };
  }, [color, speed, opacity]);
  return <div ref={mountRef} className="w-full h-full" />;
};


// --- Main Component ---
export const AdminBackground = () => {
    const [mousePosition, setMousePosition] = useState({ x: -1, y: -1 });
    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setMousePosition({
            x: (e.clientX - rect.left) / rect.width,
            y: (e.clientY - rect.top) / rect.height,
        });
    };
    const handleMouseLeave = () => setMousePosition({ x: -1, y: -1 });

    return (
        <div
            className="absolute inset-0 w-full h-full overflow-hidden bg-black"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
        >
            <AmbientAudioPlayer />
            <div className="absolute inset-0 z-0 pointer-events-none"><BackgroundVideo /></div>
            <div className="absolute inset-0 z-1 pointer-events-none"><Plexus mousePosition={mousePosition} /></div>
            <div className="absolute inset-0 z-5 pointer-events-none"><Particles /></div>
            <div className="absolute inset-0 z-8 pointer-events-none"><BackgroundLasers /></div>
            <Soldier />
            <div className="absolute inset-0 z-15 pointer-events-none"><Fog color={0xbb0000} speed={0.015} opacity={1.0} mousePosition={mousePosition} /></div>
            <div className="absolute inset-0 z-20 pointer-events-none"><Laser /></div>
            <Vignette />
        </div>
    );
};
