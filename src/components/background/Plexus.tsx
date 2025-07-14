
"use client";

import React, { useEffect, useRef } from 'react';

declare const THREE: any;

export const Plexus: React.FC = () => {
    const mountRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!mountRef.current || typeof THREE === 'undefined') return;
        const currentMount = mountRef.current;

        let camera: any, scene: any, renderer: any;
        let particles: { position: any; velocity: any; }[] = [];
        let lines: any;
        let mouse = new THREE.Vector2(-2, -2); // Start off-screen
        const PARTICLE_COUNT = 100;
        const CONNECTION_DISTANCE = 100;
        const REPULSION_DISTANCE = 80;
        const INTERACTION_DISTANCE = 120;

        let animationFrameId: number;

        const init = () => {
            scene = new THREE.Scene();
            camera = new THREE.PerspectiveCamera(75, currentMount.clientWidth / currentMount.clientHeight, 1, 1000);
            camera.position.z = 250;
            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
            renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
            renderer.setClearColor(0x000000, 1);
            currentMount.appendChild(renderer.domElement);
            
            const particleGeometry = new THREE.BufferGeometry();
            const positions = new Float32Array(PARTICLE_COUNT * 3);

            for (let i = 0; i < PARTICLE_COUNT; i++) {
                const x = Math.random() * currentMount.clientWidth - currentMount.clientWidth / 2;
                const y = Math.random() * currentMount.clientHeight - currentMount.clientHeight / 2;
                const z = Math.random() * 200 - 100;
                const particle = {
                    position: new THREE.Vector3(x, y, z),
                    velocity: new THREE.Vector3((Math.random() - 0.5) * 0.2, (Math.random() - 0.5) * 0.2, (Math.random() - 0.5) * 0.2),
                };
                particles.push(particle);
                positions[i * 3] = x;
                positions[i * 3 + 1] = y;
                positions[i * 3 + 2] = z;
            }

            particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            const particleMaterial = new THREE.PointsMaterial({ color: 0x0a2a1a, size: 0.8, sizeAttenuation: true });
            const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
            scene.add(particleSystem);
            
            const lineGeometry = new THREE.BufferGeometry();
            const linePositions = new Float32Array(PARTICLE_COUNT * PARTICLE_COUNT * 3 * 2);
            const lineColors = new Float32Array(PARTICLE_COUNT * PARTICLE_COUNT * 3 * 2);
            lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3).setUsage(THREE.DynamicDrawUsage));
            lineGeometry.setAttribute('color', new THREE.BufferAttribute(lineColors, 3).setUsage(THREE.DynamicDrawUsage));
            const lineMaterial = new THREE.LineBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.25 });
            lines = new THREE.LineSegments(lineGeometry, lineMaterial);
            scene.add(lines);

            currentMount.addEventListener('mousemove', onMouseMove, false);
            currentMount.addEventListener('mouseleave', onMouseLeave, false);
            window.addEventListener('resize', onWindowResize, false);
        };

        const onMouseMove = (event: MouseEvent) => {
            if (!currentMount) return;
            const rect = currentMount.getBoundingClientRect();
            mouse.x = ((event.clientX - rect.left) / currentMount.clientWidth) * 2 - 1;
            mouse.y = -((event.clientY - rect.top) / currentMount.clientHeight) * 2 + 1;
        };
        
        const onMouseLeave = () => {
            mouse.x = -2;
            mouse.y = -2;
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

            const particlePositions = (scene.children[0] as any).geometry.attributes.position.array as Float32Array;
            const linePositions = (lines.geometry.attributes.position.array as Float32Array);
            const lineColors = (lines.geometry.attributes.color.array as Float32Array);
            let lineVertexIndex = 0;
            const mouseVector = new THREE.Vector3((mouse.x * currentMount.clientWidth) / 2, (mouse.y * currentMount.clientHeight) / 2, 0);
            const baseColor = new THREE.Color(0x0a2a1a);
            const hoverColor = new THREE.Color(0x00ff44);

            for (let i = 0; i < PARTICLE_COUNT; i++) {
                const p = particles[i];
                const distToMouse = p.position.distanceTo(mouseVector);
                
                if (distToMouse < REPULSION_DISTANCE) {
                    const repulsion = new THREE.Vector3().subVectors(p.position, mouseVector).normalize();
                    repulsion.multiplyScalar((REPULSION_DISTANCE - distToMouse) * 0.05);
                    p.velocity.add(repulsion);
                }

                p.velocity.multiplyScalar(0.99);
                p.position.add(p.velocity);

                const halfWidth = currentMount.clientWidth / 2;
                const halfHeight = currentMount.clientHeight / 2;
                if (p.position.x < -halfWidth || p.position.x > halfWidth) p.velocity.x *= -1;
                if (p.position.y < -halfHeight || p.position.y > halfHeight) p.velocity.y *= -1;
                
                particlePositions[i * 3] = p.position.x;
                particlePositions[i * 3 + 1] = p.position.y;
                particlePositions[i * 3 + 2] = p.position.z;

                for (let j = i + 1; j < PARTICLE_COUNT; j++) {
                    const p2 = particles[j];
                    const dist = p.position.distanceTo(p2.position);

                    if (dist < CONNECTION_DISTANCE) {
                        const opacity = Math.max(0, 1.0 - (dist / CONNECTION_DISTANCE));
                        const p1_dist_mouse = p.position.distanceTo(mouseVector);
                        const p2_dist_mouse = p2.position.distanceTo(mouseVector);
                        const min_dist_mouse = Math.min(p1_dist_mouse, p2_dist_mouse);
                        let finalColor = new THREE.Color().copy(baseColor);
                        if (min_dist_mouse < INTERACTION_DISTANCE) {
                            const intensity = Math.pow(1.0 - (min_dist_mouse / INTERACTION_DISTANCE), 1.5);
                            finalColor.lerp(hoverColor, intensity);
                        }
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
            
            (scene.children[0] as any).geometry.attributes.position.needsUpdate = true;
            lines.geometry.attributes.position.needsUpdate = true;
            lines.geometry.attributes.color.needsUpdate = true;
            lines.geometry.setDrawRange(0, lineVertexIndex);
            renderer.render(scene, camera);
        };

        const cleanMaterial = (material: any) => {
            material.dispose();
            for (const key of Object.keys(material)) {
                const value = material[key];
                if (value && typeof value === 'object' && 'isTexture' in value) value.dispose();
            }
        };

        init();
        animate();

        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener('resize', onWindowResize);
            if (currentMount) {
              currentMount.removeEventListener('mousemove', onMouseMove);
              currentMount.removeEventListener('mouseleave', onMouseLeave);
              if (renderer.domElement) {
                currentMount.removeChild(renderer.domElement);
              }
            }
            scene.traverse((object: any) => {
                if (object.geometry) object.geometry.dispose();
                if (object.material) Array.isArray(object.material) ? object.material.forEach(cleanMaterial) : cleanMaterial(object.material);
            });
            renderer.dispose();
        };
    }, []);

    return <div ref={mountRef} className="w-full h-full cursor-pointer" />;
};
