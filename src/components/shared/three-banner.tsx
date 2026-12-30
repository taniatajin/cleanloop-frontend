"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export function ThreeBanner() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0.4, 8.5);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";

    const group = new THREE.Group();
    scene.add(group);

    const colors = [0x52b788, 0x95d5b2, 0x2d6a4f, 0xd8f3dc];
    const shapes: THREE.Mesh[] = [];
    const geometries = [
      new THREE.TorusGeometry(1.05, 0.36, 48, 120),
      new THREE.IcosahedronGeometry(1, 1),
      new THREE.TorusKnotGeometry(0.75, 0.24, 120, 20),
      new THREE.SphereGeometry(0.7, 48, 48),
    ];

    const positions: Array<[number, number, number]> = [
      [-2.6, 0.9, 0],
      [2.5, -0.4, -0.6],
      [-0.2, -1.3, 0.4],
      [0.6, 1.4, -0.8],
    ];

    positions.forEach((position, index) => {
      const material = new THREE.MeshStandardMaterial({
        color: colors[index % colors.length],
        roughness: 0.3,
        metalness: 0.25,
        emissive: colors[index % colors.length],
        emissiveIntensity: 0.08,
      });
      const mesh = new THREE.Mesh(geometries[index % geometries.length], material);
      mesh.position.set(...position);
      mesh.userData.baseY = position[1];
      mesh.userData.phase = index * 1.3;
      group.add(mesh);
      shapes.push(mesh);
    });

    const particlesGeometry = new THREE.BufferGeometry();
    const count = 220;
    const positionsArray = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      positionsArray[i * 3] = (Math.random() - 0.5) * 16;
      positionsArray[i * 3 + 1] = (Math.random() - 0.5) * 9;
      positionsArray[i * 3 + 2] = (Math.random() - 0.5) * 6 - 2;
    }
    particlesGeometry.setAttribute("position", new THREE.BufferAttribute(positionsArray, 3));
    const particlesMaterial = new THREE.PointsMaterial({
      color: 0xb7e4c7,
      size: 0.045,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    });
    const particles = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particles);

    const ambient = new THREE.AmbientLight(0xffffff, 0.75);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x52b788, 30, 30);
    rimLight.position.set(-5, -2, 4);
    scene.add(rimLight);

    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const onPointerMove = (event: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      target.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      target.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    mount.addEventListener("pointermove", onPointerMove);

    const resize = () => {
      const width = mount.clientWidth || 1;
      const height = mount.clientHeight || 1;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(mount);

    const clock = new THREE.Clock();
    let frameId = 0;

    const render = () => {
      const elapsed = clock.getElapsedTime();
      pointer.x += (target.x - pointer.x) * 0.05;
      pointer.y += (target.y - pointer.y) * 0.05;

      const speed = reducedMotion ? 0 : 1;

      group.rotation.y = pointer.x * 0.25 + elapsed * 0.06 * speed;
      group.rotation.x = -pointer.y * 0.15;

      shapes.forEach((mesh, index) => {
        mesh.rotation.x += (0.0015 + index * 0.0004) * (speed || 0.2);
        mesh.rotation.y += (0.002 + index * 0.0005) * (speed || 0.2);
        const baseY = mesh.userData.baseY as number;
        const phase = mesh.userData.phase as number;
        mesh.position.y = baseY + Math.sin(elapsed * 0.8 + phase) * 0.18 * (speed || 0.3);
      });

      particles.rotation.y = elapsed * 0.02 * speed;

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      mount.removeEventListener("pointermove", onPointerMove);
      geometries.forEach((geometry) => geometry.dispose());
      shapes.forEach((mesh) => (mesh.material as THREE.Material).dispose());
      particlesGeometry.dispose();
      particlesMaterial.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}
