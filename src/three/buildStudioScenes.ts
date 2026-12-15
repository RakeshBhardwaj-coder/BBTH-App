import * as THREE from 'three';

export type StudioSceneVariant = 'hero' | 'gamezone' | 'custom_pc';

export interface ExplodeTarget {
  object: THREE.Object3D;
  basePos: THREE.Vector3;
  offset: THREE.Vector3;
}

export interface BuiltStudioScene {
  root: THREE.Group;
  fans: THREE.Object3D[];
  floaters: { object: THREE.Object3D; baseY: number; speed: number; amp: number }[];
  explodeTargets: ExplodeTarget[];
  defaultCameraPos: THREE.Vector3;
  defaultTarget: THREE.Vector3;
  disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  };
}

function createScreenCanvasTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Dark IDE background
    ctx.fillStyle = '#0B1120';
    ctx.fillRect(0, 0, 1024, 512);

    // Top bar
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, 0, 1024, 34);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 15px monospace';
    ctx.fillText('bbthdabhra.web.app  —  GameZone & Studio Engine', 24, 22);

    // Left Code Pane
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(16, 48, 460, 444);
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 48, 460, 444);

    const codeLines = [
      { color: '#60A5FA', text: 'import { Engine3D, ShaderRig } from "@bbth/core";' },
      { color: '#94A3B8', text: 'const studio = new Engine3D({ site: "Dabhra" });' },
      { color: '#38BDF8', text: '' },
      { color: '#34D399', text: 'export function buildArenaScene(seed: number) {' },
      { color: '#E2E8F0', text: '  const terrain = studio.terrainMesh(64, 64);' },
      { color: '#E2E8F0', text: '  const lighting = studio.threePointRig("cobalt");' },
      { color: '#FBBF24', text: '  studio.bindTarget("gamezonedabhara.web.app");' },
      { color: '#E2E8F0', text: '  return studio.compile({ shadowMap: true });' },
      { color: '#34D399', text: '}' },
      { color: '#94A3B8', text: '' },
      { color: '#60A5FA', text: '// Security & Hardware Bench Ready' },
      { color: '#E2E8F0', text: 'await studio.deploy("bbthdabhra.web.app");' },
    ];
    ctx.font = '500 15px monospace';
    codeLines.forEach((line, idx) => {
      ctx.fillStyle = '#475569';
      ctx.fillText(String(idx + 1).padStart(2, '0'), 28, 84 + idx * 30);
      ctx.fillStyle = line.color;
      ctx.fillText(line.text, 62, 84 + idx * 30);
    });

    // Right 3D Game Viewport Pane
    ctx.fillStyle = '#090D16';
    ctx.fillRect(496, 48, 512, 444);
    ctx.strokeStyle = '#1D4ED8';
    ctx.lineWidth = 2;
    ctx.strokeRect(496, 48, 512, 444);

    // Perspective Grid in Viewport
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.28)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i <= 10; i++) {
      const x = 520 + i * 46;
      ctx.beginPath();
      ctx.moveTo(x, 460);
      ctx.lineTo(752 + (x - 752) * 0.35, 240);
      ctx.stroke();
    }
    for (let j = 0; j <= 6; j++) {
      const y = 240 + j * 36;
      ctx.beginPath();
      ctx.moveTo(520, y);
      ctx.lineTo(984, y);
      ctx.stroke();
    }

    // Isometric wireframe cube in viewport
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(752, 130);
    ctx.lineTo(842, 180);
    ctx.lineTo(842, 285);
    ctx.lineTo(752, 335);
    ctx.lineTo(662, 285);
    ctx.lineTo(662, 180);
    ctx.closePath();
    ctx.moveTo(662, 180);
    ctx.lineTo(752, 230);
    ctx.lineTo(842, 180);
    ctx.moveTo(752, 230);
    ctx.lineTo(752, 335);
    ctx.stroke();

    ctx.fillStyle = '#93C5FD';
    ctx.font = '600 14px sans-serif';
    ctx.fillText('LIVE 3D VIEWPORT  ·  60 FPS', 516, 76);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createMotherboardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle PCB copper trace grid
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.25)';
    ctx.lineWidth = 2;
    for (let i = 24; i < 488; i += 24) {
      ctx.beginPath();
      ctx.moveTo(i, 16);
      ctx.lineTo(i, 496);
      ctx.stroke();
    }
    for (let j = 40; j < 480; j += 32) {
      ctx.beginPath();
      ctx.moveTo(24, j);
      ctx.lineTo(488, j);
      ctx.stroke();
    }

    // Gold RAM / PCIe pin pads
    ctx.fillStyle = '#D97706';
    for (let r = 0; r < 4; r++) {
      ctx.fillRect(310 + r * 20, 70, 8, 160);
    }
    ctx.fillRect(70, 340, 250, 10);
    ctx.fillRect(70, 395, 250, 10);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 126);
    grad.addColorStop(0, 'rgba(2, 6, 23, 0.55)');
    grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.22)');
    grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFanAssembly(
  radius: number,
  frameMat: THREE.Material,
  bladeMat: THREE.Material,
  geometries: THREE.BufferGeometry[]
): { group: THREE.Group; rotor: THREE.Group } {
  const group = new THREE.Group();
  const housingGeo = new THREE.TorusGeometry(radius, radius * 0.11, 10, 28);
  geometries.push(housingGeo);
  const housing = new THREE.Mesh(housingGeo, frameMat);
  group.add(housing);

  const rotor = new THREE.Group();
  const hubGeo = new THREE.CylinderGeometry(radius * 0.26, radius * 0.26, radius * 0.14, 16);
  hubGeo.rotateX(Math.PI / 2);
  geometries.push(hubGeo);
  rotor.add(new THREE.Mesh(hubGeo, frameMat));

  const bladeGeo = new THREE.BoxGeometry(radius * 0.62, radius * 0.18, radius * 0.04);
  geometries.push(bladeGeo);
  const bladeCount = 7;
  for (let i = 0; i < bladeCount; i++) {
    const angle = (i / bladeCount) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.z = angle;
    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    blade.position.x = radius * 0.52;
    blade.rotation.x = 0.45;
    pivot.add(blade);
    rotor.add(pivot);
  }
  group.add(rotor);
  return { group, rotor };
}

export function buildStudioScene(
  variant: StudioSceneVariant,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): BuiltStudioScene {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const fans: THREE.Object3D[] = [];
  const floaters: { object: THREE.Object3D; baseY: number; speed: number; amp: number }[] = [];
  const explodeTargets: ExplodeTarget[] = [];

  const root = new THREE.Group();

  // Shared grounding contact shadow plane
  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const shadowGeo = new THREE.PlaneGeometry(8.5, 8.5);
  shadowGeo.rotateX(-Math.PI / 2);
  geometries.push(shadowGeo);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });
  materials.push(shadowMat);
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.position.y = -0.02;
  root.add(shadowPlane);

  if (variant === 'hero') {
    // 1. Oak Studio Desk Surface + Steel Legs
    const oakMat = new THREE.MeshStandardMaterial({
      color: 0xc29362,
      roughness: 0.58,
      metalness: 0.04,
    });
    const darkSteelMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.35,
      metalness: 0.85,
    });
    const aluminumMat = new THREE.MeshPhysicalMaterial({
      color: 0xcbd5e1,
      roughness: 0.22,
      metalness: 0.92,
      clearcoat: 0.4,
    });
    const matteBlackMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.55,
      metalness: 0.4,
    });
    const accentCobaltMat = new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.85,
      roughness: 0.3,
      metalness: 0.2,
    });
    const screenTex = createScreenCanvasTexture(maxAnisotropy);
    textures.push(screenTex);
    const screenMat = new THREE.MeshStandardMaterial({
      map: screenTex,
      emissiveMap: screenTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.78,
      roughness: 0.18,
      metalness: 0.05,
    });
    materials.push(oakMat, darkSteelMat, aluminumMat, matteBlackMat, accentCobaltMat, screenMat);

    // Desk slab
    const deskGeo = new THREE.BoxGeometry(5.6, 0.18, 2.7);
    geometries.push(deskGeo);
    const desk = new THREE.Mesh(deskGeo, oakMat);
    desk.position.set(0, 0.09, 0);
    desk.castShadow = true;
    desk.receiveShadow = true;
    root.add(desk);

    // Desk legs
    const legGeo = new THREE.BoxGeometry(0.14, 1.35, 2.1);
    geometries.push(legGeo);
    [-2.45, 2.45].forEach((lx) => {
      const leg = new THREE.Mesh(legGeo, darkSteelMat);
      leg.position.set(lx, -0.68, 0);
      leg.castShadow = true;
      root.add(leg);
    });

    // Desk Mat
    const matGeo = new THREE.BoxGeometry(2.6, 0.02, 1.15);
    geometries.push(matGeo);
    const deskMatMesh = new THREE.Mesh(matGeo, matteBlackMat);
    deskMatMesh.position.set(-0.55, 0.19, 0.45);
    deskMatMesh.receiveShadow = true;
    root.add(deskMatMesh);

    // Monitor Group (Explodable)
    const monitorGroup = new THREE.Group();
    monitorGroup.position.set(-0.55, 0.18, -0.55);

    const basePlateGeo = new THREE.BoxGeometry(0.95, 0.04, 0.55);
    const neckGeo = new THREE.BoxGeometry(0.14, 0.85, 0.1);
    const bezelGeo = new THREE.BoxGeometry(2.85, 1.32, 0.09);
    const displayGeo = new THREE.PlaneGeometry(2.74, 1.21);
    geometries.push(basePlateGeo, neckGeo, bezelGeo, displayGeo);

    const basePlate = new THREE.Mesh(basePlateGeo, aluminumMat);
    basePlate.position.set(0, 0.02, 0);
    basePlate.castShadow = true;
    monitorGroup.add(basePlate);

    const neck = new THREE.Mesh(neckGeo, aluminumMat);
    neck.position.set(0, 0.45, -0.14);
    neck.rotation.x = -0.08;
    neck.castShadow = true;
    monitorGroup.add(neck);

    const panelWrap = new THREE.Group();
    panelWrap.position.set(0, 0.98, 0);
    const bezel = new THREE.Mesh(bezelGeo, matteBlackMat);
    bezel.castShadow = true;
    panelWrap.add(bezel);

    const screenMesh = new THREE.Mesh(displayGeo, screenMat);
    screenMesh.position.z = 0.048;
    panelWrap.add(screenMesh);

    monitorGroup.add(panelWrap);
    root.add(monitorGroup);
    explodeTargets.push({
      object: panelWrap,
      basePos: panelWrap.position.clone(),
      offset: new THREE.Vector3(0, 0.45, 0.2),
    });

    // Mechanical Keyboard (InstancedMesh keycaps)
    const kbGroup = new THREE.Group();
    kbGroup.position.set(-0.68, 0.22, 0.46);
    const kbChassisGeo = new THREE.BoxGeometry(1.18, 0.06, 0.44);
    const keyGeo = new THREE.BoxGeometry(0.065, 0.035, 0.065);
    geometries.push(kbChassisGeo, keyGeo);
    const kbChassis = new THREE.Mesh(kbChassisGeo, aluminumMat);
    kbChassis.castShadow = true;
    kbGroup.add(kbChassis);

    const cols = 14;
    const rows = 5;
    const keysInst = new THREE.InstancedMesh(keyGeo, matteBlackMat, cols * rows);
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        dummy.position.set(-0.52 + c * 0.08, 0.04, -0.16 + r * 0.08);
        dummy.updateMatrix();
        keysInst.setMatrixAt(idx++, dummy.matrix);
      }
    }
    keysInst.computeBoundingSphere();
    kbGroup.add(keysInst);
    root.add(kbGroup);

    // Ergonomic Mouse
    const mouseGeo = new THREE.CapsuleGeometry(0.085, 0.12, 8, 14);
    mouseGeo.rotateX(Math.PI / 2);
    mouseGeo.scale(1, 0.62, 1.15);
    geometries.push(mouseGeo);
    const mouseMesh = new THREE.Mesh(mouseGeo, matteBlackMat);
    mouseMesh.position.set(0.32, 0.24, 0.46);
    mouseMesh.castShadow = true;
    root.add(mouseMesh);

    // Custom Workstation ATX Tower on Right Side of Desk
    const towerGroup = new THREE.Group();
    towerGroup.position.set(1.75, 0.18, -0.1);

    const towerShellGeo = new THREE.BoxGeometry(0.95, 1.65, 1.55);
    const frontGrillGeo = new THREE.BoxGeometry(0.88, 1.5, 0.04);
    const gpuBlockGeo = new THREE.BoxGeometry(0.55, 0.14, 0.92);
    const coolerBlockGeo = new THREE.BoxGeometry(0.38, 0.42, 0.36);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      roughness: 0.08,
      metalness: 0.1,
      transmission: isSoftwareGl ? 0 : 0.72,
      transparent: true,
      opacity: isSoftwareGl ? 0.25 : 0.92,
      depthWrite: false,
    });
    materials.push(glassMat);
    geometries.push(towerShellGeo, frontGrillGeo, gpuBlockGeo, coolerBlockGeo);

    const towerShell = new THREE.Mesh(towerShellGeo, matteBlackMat);
    towerShell.position.y = 0.825;
    towerShell.castShadow = true;
    towerShell.receiveShadow = true;
    towerGroup.add(towerShell);

    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.46, 1.38), glassMat);
    geometries.push(sideGlass.geometry);
    sideGlass.position.set(-0.48, 0.83, 0);
    sideGlass.renderOrder = 2;
    towerGroup.add(sideGlass);

    const gpuBlock = new THREE.Mesh(gpuBlockGeo, aluminumMat);
    gpuBlock.position.set(-0.08, 0.62, 0.1);
    towerGroup.add(gpuBlock);

    const coolerBlock = new THREE.Mesh(coolerBlockGeo, aluminumMat);
    coolerBlock.position.set(-0.05, 1.05, -0.15);
    towerGroup.add(coolerBlock);

    const ledBarGeo = new THREE.BoxGeometry(0.04, 1.42, 0.04);
    geometries.push(ledBarGeo);
    const ledBar = new THREE.Mesh(ledBarGeo, accentCobaltMat);
    ledBar.position.set(-0.46, 0.83, 0.68);
    towerGroup.add(ledBar);

    // Front dual fans on tower
    [0.52, 1.12].forEach((fy) => {
      const { group: fanGrp, rotor } = createFanAssembly(
        0.24,
        darkSteelMat,
        accentCobaltMat,
        geometries
      );
      fanGrp.position.set(0, fy, 0.79);
      towerGroup.add(fanGrp);
      fans.push(rotor);
    });

    root.add(towerGroup);
    explodeTargets.push({
      object: sideGlass,
      basePos: sideGlass.position.clone(),
      offset: new THREE.Vector3(-0.6, 0.15, 0),
    });
    explodeTargets.push({
      object: towerGroup,
      basePos: towerGroup.position.clone(),
      offset: new THREE.Vector3(0.45, 0.15, 0),
    });

    return {
      root,
      fans,
      floaters,
      explodeTargets,
      defaultCameraPos: new THREE.Vector3(3.4, 2.55, 4.6),
      defaultTarget: new THREE.Vector3(0.15, 0.75, 0),
      disposables: { geometries, materials, textures },
    };
  }

  if (variant === 'gamezone') {
    // Floating Isometric Game Island Diorama for GameZone (gamezonedabhara.web.app)
    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.45,
      metalness: 0.6,
    });
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.82,
      metalness: 0.08,
    });
    const grassMat = new THREE.MeshStandardMaterial({
      color: 0x16a34a,
      roughness: 0.78,
      metalness: 0.02,
    });
    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x78350f,
      roughness: 0.88,
      metalness: 0.02,
    });
    const pineMat = new THREE.MeshStandardMaterial({
      color: 0x15803d,
      roughness: 0.76,
      metalness: 0.04,
    });
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x1d4ed8,
      emissiveIntensity: 1.15,
      roughness: 0.12,
      metalness: 0.15,
      clearcoat: 1.0,
    });
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      roughness: 0.22,
      metalness: 0.9,
      clearcoat: 0.6,
    });
    materials.push(
      obsidianMat,
      stoneMat,
      grassMat,
      woodMat,
      pineMat,
      crystalMat,
      goldMat
    );

    // Base plinth
    const plinthGeo = new THREE.CylinderGeometry(2.6, 2.8, 0.28, 8);
    geometries.push(plinthGeo);
    const plinth = new THREE.Mesh(plinthGeo, obsidianMat);
    plinth.position.y = 0.14;
    plinth.receiveShadow = true;
    root.add(plinth);

    // Island Group (gently floating above plinth)
    const islandGroup = new THREE.Group();
    islandGroup.position.y = 0.55;

    // Terrain Rock Underside + Top Grass Platform
    const rockBaseGeo = new THREE.CylinderGeometry(2.15, 1.1, 0.95, 7);
    const grassTopGeo = new THREE.CylinderGeometry(2.22, 2.18, 0.22, 7);
    geometries.push(rockBaseGeo, grassTopGeo);

    const rockBase = new THREE.Mesh(rockBaseGeo, stoneMat);
    rockBase.position.y = 0.45;
    rockBase.castShadow = true;
    islandGroup.add(rockBase);

    const grassTop = new THREE.Mesh(grassTopGeo, grassMat);
    grassTop.position.y = 1.02;
    grassTop.receiveShadow = true;
    grassTop.castShadow = true;
    islandGroup.add(grassTop);

    // Fortress Keep on Island
    const keepGroup = new THREE.Group();
    keepGroup.position.set(-0.55, 1.13, -0.35);
    const keepBodyGeo = new THREE.BoxGeometry(0.95, 0.95, 0.95);
    const turretGeo = new THREE.CylinderGeometry(0.22, 0.24, 1.25, 10);
    const roofGeo = new THREE.ConeGeometry(0.28, 0.42, 10);
    geometries.push(keepBodyGeo, turretGeo, roofGeo);

    const keepBody = new THREE.Mesh(keepBodyGeo, stoneMat);
    keepBody.position.y = 0.47;
    keepBody.castShadow = true;
    keepGroup.add(keepBody);

    [
      [-0.45, -0.45],
      [0.45, -0.45],
      [-0.45, 0.45],
      [0.45, 0.45],
    ].forEach(([tx, tz]) => {
      const turret = new THREE.Mesh(turretGeo, stoneMat);
      turret.position.set(tx, 0.62, tz);
      turret.castShadow = true;
      keepGroup.add(turret);

      const roof = new THREE.Mesh(roofGeo, goldMat);
      roof.position.set(tx, 1.44, tz);
      roof.castShadow = true;
      keepGroup.add(roof);
    });
    islandGroup.add(keepGroup);
    explodeTargets.push({
      object: keepGroup,
      basePos: keepGroup.position.clone(),
      offset: new THREE.Vector3(0, 0.65, 0),
    });

    // Instanced Pine Trees around the Fortress
    const treePositions = [
      [0.85, 1.13, -0.75],
      [1.22, 1.13, -0.25],
      [0.95, 1.13, 0.55],
      [0.45, 1.13, 1.05],
      [-1.15, 1.13, 0.65],
      [-1.35, 1.13, -0.15],
    ];
    const trunkGeo = new THREE.CylinderGeometry(0.06, 0.08, 0.28, 7);
    const foliageGeo = new THREE.ConeGeometry(0.24, 0.58, 7);
    geometries.push(trunkGeo, foliageGeo);

    const trunks = new THREE.InstancedMesh(trunkGeo, woodMat, treePositions.length);
    const canopies = new THREE.InstancedMesh(foliageGeo, pineMat, treePositions.length);
    const dummy = new THREE.Object3D();
    treePositions.forEach(([x, y, z], i) => {
      const scale = 0.85 + (i % 3) * 0.16;
      dummy.position.set(x, y + 0.14 * scale, z);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, y + 0.48 * scale, z);
      dummy.updateMatrix();
      canopies.setMatrixAt(i, dummy.matrix);
    });
    trunks.computeBoundingSphere();
    canopies.computeBoundingSphere();
    islandGroup.add(trunks, canopies);

    // Energy Beacon Crystal + Orbiting Ring
    const crystalGeo = new THREE.OctahedronGeometry(0.32, 0);
    const ringGeo = new THREE.TorusGeometry(0.62, 0.035, 10, 36);
    geometries.push(crystalGeo, ringGeo);

    const crystal = new THREE.Mesh(crystalGeo, crystalMat);
    crystal.position.set(0.62, 1.85, 0.22);
    islandGroup.add(crystal);

    const energyRing = new THREE.Mesh(ringGeo, goldMat);
    energyRing.position.set(0.62, 1.85, 0.22);
    energyRing.rotation.x = Math.PI / 3;
    islandGroup.add(energyRing);

    floaters.push({ object: crystal, baseY: 1.85, speed: 2.1, amp: 0.12 });
    floaters.push({ object: islandGroup, baseY: 0.55, speed: 1.1, amp: 0.08 });
    fans.push(energyRing);

    root.add(islandGroup);

    return {
      root,
      fans,
      floaters,
      explodeTargets,
      defaultCameraPos: new THREE.Vector3(3.8, 3.0, 4.1),
      defaultTarget: new THREE.Vector3(0, 1.6, 0),
      disposables: { geometries, materials, textures },
    };
  }

  // 'custom_pc': Inspectable & Explodable Custom Workstation Rig
  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.45,
    metalness: 0.75,
  });
  const brushedAlumMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    roughness: 0.22,
    metalness: 0.9,
    clearcoat: 0.35,
  });
  const copperMat = new THREE.MeshPhysicalMaterial({
    color: 0xd97706,
    roughness: 0.24,
    metalness: 0.94,
  });
  const pcbTex = createMotherboardTexture(maxAnisotropy);
  textures.push(pcbTex);
  const pcbMat = new THREE.MeshStandardMaterial({
    map: pcbTex,
    roughness: 0.52,
    metalness: 0.25,
  });
  const accentBlueMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 1.5,
    roughness: 0.2,
    metalness: 0.4,
  });
  const rgbGlowMat = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    emissive: 0xd946ef,
    emissiveIntensity: 2.2,
    roughness: 0.1,
    metalness: 0.5,
  });
  const glassSideMat = new THREE.MeshPhysicalMaterial({
    color: 0xbfdbfe,
    roughness: 0.06,
    metalness: 0.08,
    transmission: isSoftwareGl ? 0 : 0.78,
    transparent: true,
    opacity: isSoftwareGl ? 0.22 : 0.9,
    depthWrite: false,
  });
  materials.push(
    chassisMat,
    brushedAlumMat,
    copperMat,
    pcbMat,
    accentBlueMat,
    rgbGlowMat,
    glassSideMat
  );

  const pcRig = new THREE.Group();
  pcRig.position.set(0, 0.04, 0);

  // Chassis Base, Backplane, Top, PSU Shroud
  const baseGeo = new THREE.BoxGeometry(1.3, 0.1, 2.35);
  const topGeo = new THREE.BoxGeometry(1.3, 0.08, 2.35);
  const backGeo = new THREE.BoxGeometry(1.3, 2.45, 0.08);
  const spineGeo = new THREE.BoxGeometry(0.08, 2.45, 2.35);
  const psuShroudGeo = new THREE.BoxGeometry(1.18, 0.56, 2.25);
  geometries.push(baseGeo, topGeo, backGeo, spineGeo, psuShroudGeo);

  const baseMesh = new THREE.Mesh(baseGeo, chassisMat);
  baseMesh.position.y = 0.05;
  baseMesh.castShadow = true;
  pcRig.add(baseMesh);

  const topMesh = new THREE.Mesh(topGeo, chassisMat);
  topMesh.position.y = 2.46;
  topMesh.castShadow = true;
  pcRig.add(topMesh);

  const backMesh = new THREE.Mesh(backGeo, chassisMat);
  backMesh.position.set(0, 1.25, -1.14);
  pcRig.add(backMesh);

  const spineMesh = new THREE.Mesh(spineGeo, chassisMat);
  spineMesh.position.set(0.61, 1.25, 0);
  pcRig.add(spineMesh);

  const psuShroud = new THREE.Mesh(psuShroudGeo, chassisMat);
  psuShroud.position.set(0, 0.36, 0);
  pcRig.add(psuShroud);

  // Motherboard PCB
  const moboGeo = new THREE.BoxGeometry(0.06, 1.65, 1.48);
  geometries.push(moboGeo);
  const mobo = new THREE.Mesh(moboGeo, pcbMat);
  mobo.position.set(0.52, 1.52, -0.22);
  pcRig.add(mobo);
  explodeTargets.push({
    object: mobo,
    basePos: mobo.position.clone(),
    offset: new THREE.Vector3(-0.35, 0, 0),
  });

  // Dual-Tower CPU Cooler with Instanced Aluminum Fin Stack
  const coolerGroup = new THREE.Group();
  coolerGroup.position.set(0.22, 1.72, -0.35);

  const finGeo = new THREE.BoxGeometry(0.32, 0.015, 0.46);
  geometries.push(finGeo);
  const finCount = 18;
  const finInst = new THREE.InstancedMesh(finGeo, brushedAlumMat, finCount);
  const finDummy = new THREE.Object3D();
  for (let i = 0; i < finCount; i++) {
    finDummy.position.set(0, -0.22 + i * 0.026, 0);
    finDummy.updateMatrix();
    finInst.setMatrixAt(i, finDummy.matrix);
  }
  finInst.computeBoundingSphere();
  coolerGroup.add(finInst);

  // Copper heatpipes
  const pipeGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.56, 10);
  geometries.push(pipeGeo);
  [-0.12, 0, 0.12].forEach((pz) => {
    const pipe = new THREE.Mesh(pipeGeo, copperMat);
    pipe.position.set(0, 0, pz);
    coolerGroup.add(pipe);
  });

  const { group: cpuFan, rotor: cpuRotor } = createFanAssembly(
    0.2,
    chassisMat,
    accentBlueMat,
    geometries
  );
  cpuFan.rotation.y = Math.PI / 2;
  cpuFan.position.set(-0.22, 0, 0);
  coolerGroup.add(cpuFan);
  fans.push(cpuRotor);

  pcRig.add(coolerGroup);
  explodeTargets.push({
    object: coolerGroup,
    basePos: coolerGroup.position.clone(),
    offset: new THREE.Vector3(-0.9, 0.12, 0),
  });

  // Triple-Fan ProArt Workstation GPU
  const gpuGroup = new THREE.Group();
  gpuGroup.position.set(0.14, 1.06, -0.1);
  const gpuShroudGeo = new THREE.BoxGeometry(0.68, 0.24, 1.48);
  const gpuAccentGeo = new THREE.BoxGeometry(0.03, 0.04, 1.42);
  geometries.push(gpuShroudGeo, gpuAccentGeo);

  const gpuShroud = new THREE.Mesh(gpuShroudGeo, brushedAlumMat);
  gpuShroud.castShadow = true;
  gpuGroup.add(gpuShroud);

  const gpuTrim = new THREE.Mesh(gpuAccentGeo, copperMat);
  gpuTrim.position.set(-0.35, 0.04, 0);
  gpuGroup.add(gpuTrim);

  // 3 downward GPU fans
  [-0.45, 0, 0.45].forEach((fz) => {
    const { group: gFan, rotor: gRotor } = createFanAssembly(
      0.18,
      chassisMat,
      accentBlueMat,
      geometries
    );
    gFan.rotation.x = Math.PI / 2;
    gFan.position.set(0, -0.13, fz);
    gpuGroup.add(gFan);
    fans.push(gRotor);
  });

  pcRig.add(gpuGroup);
  explodeTargets.push({
    object: gpuGroup,
    basePos: gpuGroup.position.clone(),
    offset: new THREE.Vector3(-1.25, -0.05, 0.15),
  });

  // Braided Power Cable Curve (TubeGeometry)
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.42, 0.64, 0.35),
    new THREE.Vector3(0.15, 0.78, 0.48),
    new THREE.Vector3(0.18, 0.98, 0.42),
  ]);
  const cableGeo = new THREE.TubeGeometry(cableCurve, 20, 0.035, 8, false);
  geometries.push(cableGeo);
  pcRig.add(new THREE.Mesh(cableGeo, accentBlueMat));

  // Front Dual 140mm Intake Fans with RGB Glow
  [0.98, 1.82].forEach((fy) => {
    const { group: fFan, rotor: fRotor } = createFanAssembly(
      0.34,
      chassisMat,
      rgbGlowMat,
      geometries
    );
    fFan.position.set(0, fy, 1.12);
    pcRig.add(fFan);
    fans.push(fRotor);
  });

  // Satisfying RGB Neon Lighting Strips inside Case
  const neonStripGeo = new THREE.BoxGeometry(0.03, 2.1, 0.03);
  geometries.push(neonStripGeo);
  const neon1 = new THREE.Mesh(neonStripGeo, rgbGlowMat);
  neon1.position.set(-0.55, 1.25, -1.05);
  pcRig.add(neon1);

  const neon2 = new THREE.Mesh(neonStripGeo, accentBlueMat);
  neon2.position.set(-0.55, 1.25, 1.05);
  pcRig.add(neon2);

  // Tempered Glass Side Panel
  const sideGlassGeo = new THREE.BoxGeometry(0.04, 2.28, 2.22);
  geometries.push(sideGlassGeo);
  const sideGlass = new THREE.Mesh(sideGlassGeo, glassSideMat);
  sideGlass.position.set(-0.66, 1.25, 0);
  sideGlass.renderOrder = 3;
  pcRig.add(sideGlass);
  explodeTargets.push({
    object: sideGlass,
    basePos: sideGlass.position.clone(),
    offset: new THREE.Vector3(-1.6, 0, 0),
  });

  root.add(pcRig);

  return {
    root,
    fans,
    floaters,
    explodeTargets,
    defaultCameraPos: new THREE.Vector3(-3.3, 2.15, 3.3),
    defaultTarget: new THREE.Vector3(0, 1.25, 0),
    disposables: { geometries, materials, textures },
  };
}
