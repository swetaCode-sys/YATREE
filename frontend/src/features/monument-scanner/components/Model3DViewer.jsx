import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createProceduralKonarkWheel } from '../utils/proceduralKonarkWheel';
import { ZoomIn, ZoomOut, RotateCw, Play, Pause, RefreshCw, Sun, Box } from 'lucide-react';

export default function Model3DViewer({ monument = null, modelSrc = null }) {
  const mountRef = useRef(null);
  const controlsRef = useRef(null);
  const modelRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);

  const [isAutoRotate, setIsAutoRotate] = useState(true);
  const [isWireframe, setIsWireframe] = useState(false);
  const [modelInfo, setModelInfo] = useState({ polyCount: 0, dimensions: '' });

  useEffect(() => {
    if (!mountRef.current) return;
    let fitCameraPosition = new THREE.Vector3(0, 1.8, 3.5);
    let fitCameraTarget = new THREE.Vector3(0, 0.6, 0);

    // 1. Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x12100E);
    scene.fog = new THREE.FogExp2(0x12100E, 0.08);

    // 2. Camera setup
    const width = mountRef.current.clientWidth || window.innerWidth;
    const height = mountRef.current.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    cameraRef.current = camera;
    camera.position.copy(fitCameraPosition);

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    mountRef.current.innerHTML = '';
    mountRef.current.appendChild(renderer.domElement);

    // 4. Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controlsRef.current = controls;
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 2.0;
    controls.minDistance = 0.5;
    controls.maxDistance = 20;
    controls.maxPolarAngle = Math.PI / 2 + 0.05; // Don't go below floor

    // 5. Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
    scene.add(ambientLight);

    // Key Light (Sunlight gold)
    const keyLight = new THREE.DirectionalLight(0xfffaed, 3.0);
    keyLight.position.set(4, 8, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    scene.add(keyLight);

    // Fill Light (Cool sky shadow fill)
    const fillLight = new THREE.DirectionalLight(0x80a0ff, 1.2);
    fillLight.position.set(-4, 3, -4);
    scene.add(fillLight);

    // Rim Light (Gold highlight on edges)
    const rimLight = new THREE.DirectionalLight(0xd4af37, 2.0);
    rimLight.position.set(0, 5, -6);
    scene.add(rimLight);

    // Ground Shadow Plane
    const floorGeo = new THREE.PlaneGeometry(20, 20);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.45 });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Circular Studio Base Ring
    const ringGeo = new THREE.RingGeometry(1.49, 1.51, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xd4af37, side: THREE.DoubleSide });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.001;
    scene.add(ringMesh);

    // Grid Floor
    const gridHelper = new THREE.GridHelper(10, 20, 0xd4af37, 0x2e2720);
    gridHelper.position.y = 0;
    scene.add(gridHelper);

    // 6. Model Loading & Bounding Box Centering
    const modelGroup = new THREE.Group();
    modelGroup.name = "CenteredModelGroup";
    scene.add(modelGroup);
    modelRef.current = modelGroup;

    const loader = new GLTFLoader();
    let isMounted = true;

    const processLoadedMesh = (targetMesh) => {
      // Enable shadows & compute geometry bounds
      let triangleCount = 0;
      targetMesh.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          if (child.geometry) {
            triangleCount += child.geometry.index
              ? child.geometry.index.count / 3
              : child.geometry.attributes.position.count / 3;
          }
        }
      });

      // EXACT BOUNDING BOX CENTERING (Solves displacement!)
      const box = new THREE.Box3().setFromObject(targetMesh);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());

      // Translate mesh origin so its center is strictly at (0, 0, 0)
      targetMesh.position.x = -center.x;
      targetMesh.position.y = -center.y + (size.y / 2);
      targetMesh.position.z = -center.z;

      // Scale model so largest dimension is 2.5 units
      const maxDim = Math.max(size.x, size.y, size.z);
      if (maxDim > 0) {
        const targetScale = 2.2 / maxDim;
        modelGroup.scale.set(targetScale, targetScale, targetScale);
      }

      modelGroup.add(targetMesh);

      // Adjust camera distance according to model bounding box
      const normalizedHeight = Math.max(size.y * (2.2 / (maxDim || 1)), 1.5);
      fitCameraPosition.set(0, normalizedHeight * 0.8, normalizedHeight * 2.2);
      fitCameraTarget.set(0, normalizedHeight * 0.4, 0);
      camera.position.copy(fitCameraPosition);
      controls.target.copy(fitCameraTarget);
      controls.update();

      if (isMounted) {
        setModelInfo({
          polyCount: Math.round(triangleCount),
          dimensions: `${size.x.toFixed(1)}m × ${size.y.toFixed(1)}m × ${size.z.toFixed(1)}m`
        });
      }
    };

    const resolvedModelSrc = monument?.modelSrc || modelSrc;
    if (resolvedModelSrc) {
      loader.load(
        resolvedModelSrc,
        (gltf) => {
          if (!isMounted) return;
          processLoadedMesh(gltf.scene);
        },
        undefined,
        (err) => {
          console.warn('[YATREE 3D] GLB load failed:', err);
          if (!isMounted) return;
          if (monument?.id === 'konark_sun_temple') {
            processLoadedMesh(createProceduralKonarkWheel());
          } else {
            setModelInfo({ polyCount: 0, dimensions: '3D asset not installed' });
          }
        }
      );
    } else {
      setModelInfo({ polyCount: 0, dimensions: '3D asset not installed' });
    }

    // Animation Loop
    let animationFrameId;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      isMounted = false;
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      renderer.dispose();
      scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose?.();
          (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((mat) => mat?.dispose?.());
        }
      });
    };
  }, [monument]);

  // Controls Handlers
  const handleZoomIn = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.multiplyScalar(0.8);
      controlsRef.current.update();
    }
  };

  const handleZoomOut = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.multiplyScalar(1.25);
      controlsRef.current.update();
    }
  };

  const handleResetView = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.copy(fitCameraPosition);
      controlsRef.current.target.copy(fitCameraTarget);
      controlsRef.current.update();
    }
  };

  const handleToggleAutoRotate = () => {
    if (controlsRef.current) {
      const next = !isAutoRotate;
      controlsRef.current.autoRotate = next;
      setIsAutoRotate(next);
    }
  };

  const handleToggleWireframe = () => {
    if (modelRef.current) {
      const next = !isWireframe;
      modelRef.current.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material.wireframe = next;
        }
      });
      setIsWireframe(next);
    }
  };

  return (
    <div className="studio-3d-wrapper" style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* 3D WebGL Canvas */}
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />

      {/* Professional Studio Toolbar */}
      <div className="studio-toolbar animate-slide-up">
        <button className="toolbar-btn" onClick={handleZoomIn} title="Zoom In (+)">
          <ZoomIn size={18} />
          <span className="btn-label">Zoom +</span>
        </button>

        <button className="toolbar-btn" onClick={handleZoomOut} title="Zoom Out (-)">
          <ZoomOut size={18} />
          <span className="btn-label">Zoom -</span>
        </button>

        <button
          className={`toolbar-btn ${isAutoRotate ? 'active' : ''}`}
          onClick={handleToggleAutoRotate}
          title="Auto Rotate"
        >
          {isAutoRotate ? <Pause size={18} /> : <Play size={18} />}
          <span className="btn-label">{isAutoRotate ? 'Pause' : 'Spin'}</span>
        </button>

        <button className="toolbar-btn" onClick={handleResetView} title="Reset Camera">
          <RefreshCw size={18} />
          <span className="btn-label">Reset</span>
        </button>

        <button
          className={`toolbar-btn ${isWireframe ? 'active' : ''}`}
          onClick={handleToggleWireframe}
          title="Toggle Wireframe"
        >
          <Box size={18} />
          <span className="btn-label">Wire</span>
        </button>
      </div>

      {/* Model Tech Specs Badge */}
      {modelInfo.polyCount > 0 && (
        <div className="studio-tech-badge">
          <span>{modelInfo.dimensions}</span>
          <span>&bull;</span>
          <span>{modelInfo.polyCount.toLocaleString()} Polygons</span>
        </div>
      )}
    </div>
  );
}
