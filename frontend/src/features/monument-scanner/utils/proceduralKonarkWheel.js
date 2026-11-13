import * as THREE from 'three';

/**
 * Generates a detailed procedural 3D Konark Sun Temple Wheel model using Three.js primitives.
 * Serves as an automatic fallback when an external .glb file is not present or pending download.
 */
export function createProceduralKonarkWheel() {
  const wheelGroup = new THREE.Group();
  wheelGroup.name = "ProceduralKonarkWheel";

  // Materials
  const sandstoneMaterial = new THREE.MeshStandardMaterial({
    color: 0xC88E4B, // Warm sandstone gold
    roughness: 0.65,
    metalness: 0.25,
    bumpScale: 0.05
  });

  const darkCarvingMaterial = new THREE.MeshStandardMaterial({
    color: 0x5C3A21, // Deep carved wood/stone
    roughness: 0.8,
    metalness: 0.1
  });

  const goldAccentMaterial = new THREE.MeshStandardMaterial({
    color: 0xD4AF37, // Heritage gold accent
    roughness: 0.3,
    metalness: 0.8
  });

  // 1. Outer Rim
  const outerRimGeo = new THREE.TorusGeometry(1.2, 0.12, 24, 64);
  const outerRim = new THREE.Mesh(outerRimGeo, sandstoneMaterial);
  wheelGroup.add(outerRim);

  // Decorative Outer Bead Ring
  const outerBeadGeo = new THREE.TorusGeometry(1.3, 0.03, 16, 64);
  const outerBead = new THREE.Mesh(outerBeadGeo, goldAccentMaterial);
  wheelGroup.add(outerBead);

  // 2. Inner Hub
  const hubGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.2, 32);
  hubGeo.rotateX(Math.PI / 2);
  const hub = new THREE.Mesh(hubGeo, sandstoneMaterial);
  wheelGroup.add(hub);

  const hubCenterGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.26, 32);
  hubCenterGeo.rotateX(Math.PI / 2);
  const hubCenter = new THREE.Mesh(hubCenterGeo, goldAccentMaterial);
  wheelGroup.add(hubCenter);

  // Central Lotus Motif Cap
  const capGeo = new THREE.ConeGeometry(0.15, 0.15, 16);
  capGeo.rotateX(Math.PI / 2);
  const capFront = new THREE.Mesh(capGeo, darkCarvingMaterial);
  capFront.position.z = 0.12;
  wheelGroup.add(capFront);

  const capBack = capFront.clone();
  capBack.position.z = -0.12;
  capBack.rotation.y = Math.PI;
  wheelGroup.add(capBack);

  // 3. 8 Major Spokes (Sundial indicators)
  const numMajorSpokes = 8;
  for (let i = 0; i < numMajorSpokes; i++) {
    const angle = (i * Math.PI * 2) / numMajorSpokes;
    const spokeGroup = new THREE.Group();

    // Spoke Shaft
    const spokeGeo = new THREE.CylinderGeometry(0.04, 0.07, 0.9, 16);
    const spoke = new THREE.Mesh(spokeGeo, sandstoneMaterial);
    spoke.position.y = 0.7;
    spokeGroup.add(spoke);

    // Carved Medallion on Spoke (Sundial Motif)
    const medallionGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.08, 16);
    medallionGeo.rotateX(Math.PI / 2);
    const medallion = new THREE.Mesh(medallionGeo, goldAccentMaterial);
    medallion.position.y = 0.65;
    spokeGroup.add(medallion);

    const innerBeadGeo = new THREE.SphereGeometry(0.04, 12, 12);
    const innerBead = new THREE.Mesh(innerBeadGeo, darkCarvingMaterial);
    innerBead.position.y = 0.65;
    innerBead.position.z = 0.05;
    spokeGroup.add(innerBead);

    spokeGroup.rotation.z = angle;
    wheelGroup.add(spokeGroup);
  }

  // 4. 8 Minor Spokes (Secondary spokes)
  const numMinorSpokes = 8;
  for (let i = 0; i < numMinorSpokes; i++) {
    const angle = (i * Math.PI * 2) / numMinorSpokes + (Math.PI / numMinorSpokes);
    const minorSpokeGroup = new THREE.Group();

    const minorSpokeGeo = new THREE.CylinderGeometry(0.025, 0.035, 0.88, 12);
    const minorSpoke = new THREE.Mesh(minorSpokeGeo, darkCarvingMaterial);
    minorSpoke.position.y = 0.7;
    minorSpokeGroup.add(minorSpoke);

    minorSpokeGroup.rotation.z = angle;
    wheelGroup.add(minorSpokeGroup);
  }

  // Set default scale
  wheelGroup.scale.set(0.7, 0.7, 0.7);

  return wheelGroup;
}
