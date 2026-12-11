import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Interactive 3D WebGL Neural Brain Constellation
 * Lightweight, 60fps, responsive, interactively responds to pointer/touch
 */
export default function ThreeDNeuralCanvas({ className = "w-48 h-48 sm:w-56 sm:h-56" }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 220;
    const height = container.clientHeight || 220;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 180;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 2. Neural Nodes Geometry & Points
    const nodeCount = 55;
    const radius = 55;
    const positions = new Float32Array(nodeCount * 3);
    const nodeCoords = [];

    for (let i = 0; i < nodeCount; i++) {
      // Golden spiral distribution on sphere surface
      const phi = Math.acos(-1 + (2 * i) / nodeCount);
      const theta = Math.sqrt(nodeCount * Math.PI) * phi;

      const x = radius * Math.cos(theta) * Math.sin(phi);
      const y = radius * Math.sin(theta) * Math.sin(phi);
      const z = radius * Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      nodeCoords.push(new THREE.Vector3(x, y, z));
    }

    const nodeGeometry = new THREE.BufferGeometry();
    nodeGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Shimmering Particle Nodes Material
    const nodeMaterial = new THREE.PointsMaterial({
      color: 0x818cf8,
      size: 4.5,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    });

    const pointCloud = new THREE.Points(nodeGeometry, nodeMaterial);
    scene.add(pointCloud);

    // 3. Connecting Synapse Lines
    const linePositions = [];
    const maxDistance = 38;

    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        const dist = nodeCoords[i].distanceTo(nodeCoords[j]);
        if (dist < maxDistance) {
          linePositions.push(
            nodeCoords[i].x, nodeCoords[i].y, nodeCoords[i].z,
            nodeCoords[j].x, nodeCoords[j].y, nodeCoords[j].z
          );
        }
      }
    }

    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));

    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0x6366f1,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending
    });

    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lines);

    // 4. Inner Glowing Pulsing Core
    const coreGeometry = new THREE.SphereGeometry(18, 24, 24);
    const coreMaterial = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.25,
      wireframe: true
    });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    scene.add(core);

    // 5. Interactive Tilt on Mouse / Pointer
    let mouseX = 0;
    let mouseY = 0;
    let targetRotationX = 0;
    let targetRotationY = 0;

    const handlePointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
      const clientY = e.clientY || (e.touches && e.touches[0].clientY) || 0;
      
      mouseX = (clientX - (rect.left + rect.width / 2)) * 0.003;
      mouseY = (clientY - (rect.top + rect.height / 2)) * 0.003;
    };

    window.addEventListener('pointermove', handlePointerMove);

    // 6. Animation Loop (60 FPS smooth rotation)
    let animationFrameId;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Continuous gentle 3D rotation
      targetRotationY += 0.005;
      
      pointCloud.rotation.y += (targetRotationY + mouseX - pointCloud.rotation.y) * 0.05;
      pointCloud.rotation.x += (mouseY - pointCloud.rotation.x) * 0.05;

      lines.rotation.y = pointCloud.rotation.y;
      lines.rotation.x = pointCloud.rotation.x;

      core.rotation.y = -pointCloud.rotation.y * 1.5;
      core.rotation.z = Math.sin(elapsedTime) * 0.2;
      core.scale.setScalar(1 + Math.sin(elapsedTime * 2) * 0.08);

      renderer.render(scene, camera);
    };

    animate();

    // 7. Resize Observer
    const handleResize = () => {
      if (!container) return;
      const newW = container.clientWidth;
      const newH = container.clientHeight;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      nodeGeometry.dispose();
      nodeMaterial.dispose();
      lineGeometry.dispose();
      lineMaterial.dispose();
      coreGeometry.dispose();
      coreMaterial.dispose();
    };
  }, []);

  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      {/* Ambient background blur behind the 3D canvas */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-indigo-500/20 via-violet-500/20 to-cyan-400/20 blur-xl pointer-events-none"></div>
      <div ref={mountRef} className="w-full h-full relative z-10 cursor-grab active:cursor-grabbing" />
    </div>
  );
}
