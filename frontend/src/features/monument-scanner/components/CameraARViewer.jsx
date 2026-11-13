import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export default function CameraARViewer({
  monument,
  onARReady,
  onCameraError,
  scale = 1,
  rotationY = 0,
  positionOffset = { x: 0, y: 0 }
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const modelGroupRef = useRef(null);
  const streamRef = useRef(null);
  const fitScaleRef = useRef(1);

  const [isLoadingModel, setIsLoadingModel] = useState(true);
  const [loadPercentage, setLoadPercentage] = useState(0);
  const [modelError, setModelError] = useState(null);

  // 1. Initialize Camera Background
  useEffect(() => {
    let isMounted = true;

    const startCamera = async () => {
      try {
        const isLocalhost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
        if (!window.isSecureContext && !isLocalhost) throw new Error('SECURE_CONTEXT_REQUIRED');
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('CAMERA_API_UNAVAILABLE');
        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: false
          });
        } catch {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        }

        if (!isMounted) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            if (isMounted && onARReady) onARReady();
          };
        }
      } catch (err) {
        console.error('[YATREE CAMERA AR] Camera access error:', err);
        if (isMounted && onCameraError) {
          onCameraError(err?.message === 'SECURE_CONTEXT_REQUIRED' ? err : new Error('CAMERA ERROR: Camera permission was denied or camera is unavailable.')); 
        }
      }
    };

    startCamera();

    return () => {
      isMounted = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [onARReady, onCameraError]);

  // 2. Three.js Setup & GLB Loading
  useEffect(() => {
    let isMounted = true;

    if (!canvasRef.current) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.set(0, 0, 4);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      alpha: true,
      antialias: true
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    rendererRef.current = renderer;

    // Lighting setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 1.0);
    hemiLight.position.set(0, 20, 0);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xfffaed, 2.2);
    dirLight.position.set(5, 10, 7);
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0x90b0ff, 0.8);
    fillLight.position.set(-5, -5, -5);
    scene.add(fillLight);

    // Root Group
    const modelGroup = new THREE.Group();
    scene.add(modelGroup);
    modelGroupRef.current = modelGroup;

    setIsLoadingModel(true);
    setLoadPercentage(0);
    setModelError(null);

    const loader = new GLTFLoader();
    const rawUrl = monument?.modelSrc || '/assets/models/konark-sun-temple.glb';
    const modelUrl = `${rawUrl}?v=${Date.now()}`;

    loader.load(
      modelUrl,
      (gltf) => {
        if (!isMounted) return;
        const model = gltf.scene;

        // Calculate bounding box and center
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());

        // Center model
        model.position.sub(center);

        // Scale model to desired size 2.5
        const maxDimension = Math.max(size.x, size.y, size.z);
        const desiredSize = 2.5;
        if (maxDimension > 0) {
          const fitScale = desiredSize / maxDimension;
          fitScaleRef.current = fitScale;
          modelGroup.scale.setScalar(fitScale * scale);
        }

        modelGroup.add(model);
        setIsLoadingModel(false);
      },
      (progress) => {
        if (!isMounted) return;
        if (progress.lengthComputable && progress.total > 0) {
          const pct = Math.round((progress.loaded / progress.total) * 100);
          setLoadPercentage(pct);
        }
      },
      (error) => {
        console.warn('[YATREE AR] Primary GLB load failed, falling back...', error);
        if (!isMounted) return;

        loader.load(
          '/assets/models/konark-sun-temple.glb',
          (fallbackGltf) => {
            if (!isMounted) return;
            const model = fallbackGltf.scene;
            const box = new THREE.Box3().setFromObject(model);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());
            model.position.sub(center);

            const maxDimension = Math.max(size.x, size.y, size.z);
            if (maxDimension > 0) {
              const fitScale = 2.5 / maxDimension;
              fitScaleRef.current = fitScale;
          modelGroup.scale.setScalar(fitScale * scale);
            }

            modelGroup.add(model);
            setIsLoadingModel(false);
          },
          null,
          (fallbackErr) => {
            if (!isMounted) return;
            setModelError('3D MODEL UNAVAILABLE');
            setIsLoadingModel(false);
          }
        );
      }
    );

    // Animation Loop
    let animationFrameId;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    animate();

    // Handle Window Resize
    const handleResize = () => {
      if (!cameraRef.current || !rendererRef.current) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      isMounted = false;
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      if (rendererRef.current) { rendererRef.current.dispose(); rendererRef.current = null; }
      sceneRef.current?.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose?.();
          (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((mat) => mat?.dispose?.());
        }
      });
    };
  }, [monument]);

  // Update Model Group Transform Props dynamically
  useEffect(() => {
    if (!modelGroupRef.current) return;
    modelGroupRef.current.rotation.y = rotationY;
    modelGroupRef.current.scale.setScalar(fitScaleRef.current * scale);
    modelGroupRef.current.position.x = positionOffset.x;
    modelGroupRef.current.position.y = positionOffset.y;
  }, [scale, rotationY, positionOffset]);

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden', background: '#000' }}>
      {/* Video Feed Background */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 1
        }}
      />

      {/* Three.js 3D WebAR Canvas Overlay */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          zIndex: 2,
          pointerEvents: 'auto'
        }}
      />

      {/* Loading Overlay */}
      {isLoadingModel && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)', color: '#FFF' }}>
          <div className="animate-spin" style={{ width: 36, height: 36, border: '3px solid var(--color-gold)', borderTopColor: 'transparent', borderRadius: '50%', marginBottom: 12 }} />
          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Loading 3D AR Model ({loadPercentage}%)...</span>
        </div>
      )}
    </div>
  );
}
