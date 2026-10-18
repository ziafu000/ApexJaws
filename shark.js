import * as THREE from 'three';

export const WATER_SURFACE_Y = 25.0;
export const OCEAN_FLOOR_Y = -32.0;

export const EVOLUTION_STAGES = [
  {
    level: 1,
    name: 'Ấu Trùng Rạn Đá',
    subtitle: 'Reef Juvenile',
    scale: 1.0,
    maxHp: 100,
    xpNeeded: 140,
    baseMass: 120,
    speedMult: 1.0,
    biteDamage: 26,
    unlockText: 'Săn cá trích, cá nhiệt đới, rùa biển và thợ lặn'
  },
  {
    level: 2,
    name: 'Thợ Săn Vùng Vịnh',
    subtitle: 'Coastal Stalker',
    scale: 1.35,
    maxHp: 155,
    xpNeeded: 340,
    baseMass: 480,
    speedMult: 1.10,
    biteDamage: 38,
    unlockText: 'Vây lưng phát triển • Đủ sức phá Tàu Tuần Tra Biển'
  },
  {
    level: 3,
    name: 'Bạo Chúa Đại Dương',
    subtitle: 'Pelagic Predator',
    scale: 1.75,
    maxHp: 225,
    xpNeeded: 680,
    baseMass: 1580,
    speedMult: 1.20,
    biteDamage: 54,
    unlockText: 'Mọc gai sống lưng & hàm kép • Săn Tàu Ngầm Hoàng Kim'
  },
  {
    level: 4,
    name: 'Hung Thần Đáy Vực',
    subtitle: 'Abyssal Behemoth',
    scale: 2.20,
    maxHp: 320,
    xpNeeded: 1200,
    baseMass: 4200,
    speedMult: 1.30,
    biteDamage: 75,
    unlockText: 'Giáp vảy phát quang • Nghiền nát Thủy Lôi lấy điểm'
  },
  {
    level: 5,
    name: 'Chúa Tể Tuyệt Đối',
    subtitle: 'Apex Leviathan',
    scale: 2.70,
    maxHp: 450,
    xpNeeded: 99999,
    baseMass: 9600,
    speedMult: 1.40,
    biteDamage: 105,
    unlockText: 'Vương miện gai cổ đại • Giảm 30% hồi chiêu Tuyệt kỹ'
  }
];

export const SHARK_SKINS = {
  greatwhite: {
    id: 'greatwhite',
    name: 'Cá Mập Trắng',
    speciesTitle: 'Carcharodon Carcharias',
    role: 'Sát Thủ Toàn Diện',
    skillName: 'Cú Đớp Tử Thần',
    skillDesc: 'Lao vọt cắn xuyên giáp với sát thương x2.0 và hút máu tức thì.',
    skillCooldown: 7.5,
    dorsal: 0x264156,
    belly: 0xeaf4f8,
    finEmissive: 0x00a8cc,
    emissiveIntensity: 0.22,
    metalness: 0.22,
    roughness: 0.36,
    eyeColor: 0x081018,
    auraColor: 0x00d4ff,
    speedMod: 1.04,
    turnMod: 1.02,
    biteMod: 1.15,
    hpMod: 1.05,
    reachMod: 1.05,
    staminaMod: 1.0,
    stats: { speed: 78, bite: 84, armor: 76, boost: 75 }
  },
  hammerhead: {
    id: 'hammerhead',
    name: 'Cá Nhám Búa',
    speciesTitle: 'Sphyrna Mokarran',
    role: 'Thợ Săn Điện Từ',
    skillName: 'Xung Điện Sinh Học',
    skillDesc: 'Phát xung điện 360 độ làm choáng và hút đàn cá quanh vùng miệng.',
    skillCooldown: 8.0,
    dorsal: 0x224a4f,
    belly: 0xd9f0ec,
    finEmissive: 0x00f5d4,
    emissiveIntensity: 0.48,
    metalness: 0.28,
    roughness: 0.34,
    eyeColor: 0x00f5d4,
    auraColor: 0x00f5d4,
    speedMod: 1.07,
    turnMod: 1.32,
    biteMod: 1.02,
    hpMod: 1.0,
    reachMod: 1.14,
    staminaMod: 1.12,
    stats: { speed: 84, bite: 74, armor: 72, boost: 88 }
  },
  goblin: {
    id: 'goblin',
    name: 'Cá Mập Yêu Tinh',
    speciesTitle: 'Mitsukurina Owstoni',
    role: 'Ác Quỷ Phóng Hàm',
    skillName: 'Hàm Phóng Xuyên Thấu',
    skillDesc: 'Bắn khớp hàm vươn xa gấp 2.4 lần để đớp gọn con mồi từ xa.',
    skillCooldown: 6.5,
    dorsal: 0x4a162b,
    belly: 0x8f2d4f,
    finEmissive: 0xff2e63,
    emissiveIntensity: 0.65,
    metalness: 0.32,
    roughness: 0.38,
    eyeColor: 0x72efdd,
    auraColor: 0xff2e63,
    speedMod: 1.03,
    turnMod: 1.10,
    biteMod: 1.24,
    hpMod: 0.96,
    reachMod: 1.42,
    staminaMod: 1.10,
    stats: { speed: 76, bite: 92, armor: 65, boost: 82 }
  },
  megalodon: {
    id: 'megalodon',
    name: 'Megalodon Cổ Đại',
    speciesTitle: 'Otodus Megalodon',
    role: 'Pháo Đài Tiền Sử',
    skillName: 'Tiếng Gầm Cổ Đại',
    skillDesc: 'Sóng âm chấn động kích nổ thủy lôi, nghiền nát tàu và tăng Cuồng Sát.',
    skillCooldown: 9.5,
    dorsal: 0x382b22,
    belly: 0x9c826b,
    finEmissive: 0xff9f1c,
    emissiveIntensity: 0.55,
    metalness: 0.42,
    roughness: 0.46,
    eyeColor: 0xffbe0b,
    auraColor: 0xff9f1c,
    speedMod: 0.96,
    turnMod: 0.92,
    biteMod: 1.40,
    hpMod: 1.32,
    reachMod: 1.20,
    staminaMod: 0.96,
    stats: { speed: 68, bite: 98, armor: 98, boost: 70 }
  },
  mecha: {
    id: 'mecha',
    name: 'Cá Mập Cơ Giới',
    speciesTitle: 'Mecha-Jaws Mk.VII',
    role: 'Tiêm Kích Phản Lực',
    skillName: 'Động Cơ Phản Lực',
    skillDesc: 'Kích hoạt 2 lò phản ứng Hydro-Jet bơi siêu thanh không tốn thể lực.',
    skillCooldown: 8.5,
    dorsal: 0x112233,
    belly: 0x29435c,
    finEmissive: 0x00e5ff,
    emissiveIntensity: 0.92,
    metalness: 0.82,
    roughness: 0.18,
    eyeColor: 0x00f5d4,
    auraColor: 0x00e5ff,
    speedMod: 1.16,
    turnMod: 1.14,
    biteMod: 1.12,
    hpMod: 1.12,
    reachMod: 1.08,
    staminaMod: 1.30,
    stats: { speed: 96, bite: 82, armor: 86, boost: 98 }
  },
  magma: {
    id: 'magma',
    name: 'Hỏa Ngục Magma',
    speciesTitle: 'Pyro-Carcharodon',
    role: 'Cuồng Nộ Nhiệt Dịch',
    skillName: 'Vụ Nổ Nhiệt Dịch',
    skillDesc: 'Phóng thích luồng nhiệt dịch núi lửa thiêu rụi mồi xung quanh.',
    skillCooldown: 8.0,
    dorsal: 0x241012,
    belly: 0x591f1a,
    finEmissive: 0xff5400,
    emissiveIntensity: 0.9,
    metalness: 0.4,
    roughness: 0.42,
    eyeColor: 0xffbe0b,
    auraColor: 0xff5400,
    speedMod: 1.05,
    turnMod: 1.04,
    biteMod: 1.28,
    hpMod: 1.10,
    reachMod: 1.10,
    staminaMod: 1.05,
    stats: { speed: 80, bite: 94, armor: 84, boost: 80 }
  },
  abyss: {
    id: 'abyss',
    name: 'Bóng Ma Đáy Vực',
    speciesTitle: 'Hadal Chimera',
    role: 'Bóng Ma Dạ Quang',
    skillName: 'Bộ Pháp Bóng Ma',
    skillDesc: 'Hóa hư ảnh dạ quang trong 3 giây: miễn nhiễm thủy lôi và tăng tốc.',
    skillCooldown: 8.0,
    dorsal: 0x091d2e,
    belly: 0x12384f,
    finEmissive: 0x38ef7d,
    emissiveIntensity: 0.85,
    metalness: 0.48,
    roughness: 0.22,
    eyeColor: 0x38ef7d,
    auraColor: 0x38ef7d,
    speedMod: 1.12,
    turnMod: 1.22,
    biteMod: 1.06,
    hpMod: 0.98,
    reachMod: 1.15,
    staminaMod: 1.24,
    stats: { speed: 92, bite: 76, armor: 70, boost: 94 }
  }
};

export function createArticulatedSharkMesh(skinKey = 'greatwhite') {
  const skin = SHARK_SKINS[skinKey] || SHARK_SKINS.greatwhite;
  const root = new THREE.Group();

  const isFlatShaded = skinKey === 'mecha' || skinKey === 'megalodon' || skinKey === 'magma';

  const dorsalMat = new THREE.MeshStandardMaterial({
    color: skin.dorsal,
    emissive: skin.finEmissive,
    emissiveIntensity: skin.emissiveIntensity * 0.35,
    roughness: skin.roughness,
    metalness: skin.metalness,
    flatShading: isFlatShaded
  });
  const finMat = new THREE.MeshStandardMaterial({
    color: skin.dorsal,
    emissive: skin.finEmissive,
    emissiveIntensity: skin.emissiveIntensity,
    roughness: skin.roughness * 0.78,
    metalness: skin.metalness,
    flatShading: isFlatShaded
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: skin.belly,
    roughness: 0.42,
    metalness: skin.metalness * 0.5
  });
  const glowAccentMat = new THREE.MeshBasicMaterial({
    color: skin.auraColor,
    transparent: true,
    opacity: 0.85
  });
  const mouthMat = new THREE.MeshStandardMaterial({
    color: 0x8f1529,
    roughness: 0.55
  });
  const toothMat = new THREE.MeshStandardMaterial({
    color: skinKey === 'mecha' ? 0xd8f8ff : 0xffffff,
    metalness: skinKey === 'mecha' ? 0.8 : 0.1,
    roughness: 0.18
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: skin.eyeColor,
    emissive: skin.eyeColor,
    emissiveIntensity: skinKey === 'greatwhite' ? 0.15 : 1.35,
    roughness: 0.1,
    metalness: 0.8
  });

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // 1. Torso (streamlined hydrodynamic fusiform)
  const torsoRadius = skinKey === 'megalodon' ? 1.12 : 1.0;
  const centralGeo = new THREE.SphereGeometry(torsoRadius, 20, 16);
  centralGeo.scale(0.92, 0.84, 2.28);
  const torsoMesh = new THREE.Mesh(centralGeo, dorsalMat);
  bodyGroup.add(torsoMesh);

  // Counter-shaded Ventral Belly
  const bellyGeo = new THREE.SphereGeometry(0.95 * torsoRadius, 16, 12);
  bellyGeo.scale(0.86, 0.65, 2.15);
  const bellyMesh = new THREE.Mesh(bellyGeo, bellyMat);
  bellyMesh.position.set(0, -0.22, -0.05);
  bodyGroup.add(bellyMesh);

  // Bioluminescent Lateral Line Photophores (scale up with evolution!)
  const photophoreGroup = new THREE.Group();
  const stripGeo = new THREE.BoxGeometry(0.05, 0.08, 2.4);
  const stripL = new THREE.Mesh(stripGeo, glowAccentMat);
  stripL.position.set(-0.88 * torsoRadius, 0.06, 0.1);
  const stripR = new THREE.Mesh(stripGeo, glowAccentMat);
  stripR.position.set(0.88 * torsoRadius, 0.06, 0.1);
  photophoreGroup.add(stripL, stripR);
  bodyGroup.add(photophoreGroup);

  // 2. Head & Species-Specific Snout (Front = -Z)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.05, -1.45);
  bodyGroup.add(headGroup);

  const snoutGeo = new THREE.ConeGeometry(0.85 * torsoRadius, 1.98, 16);
  snoutGeo.rotateX(-Math.PI / 2);
  snoutGeo.scale(1.06, 0.72, 1.0);
  const snoutMesh = new THREE.Mesh(snoutGeo, dorsalMat);
  snoutMesh.position.set(0, 0.08, -0.65);
  headGroup.add(snoutMesh);

  // Species-specific cranial anatomy
  const eyeGeo = new THREE.SphereGeometry(0.115, 10, 10);

  if (skinKey === 'hammerhead') {
    // Great Hammerhead T-shaped Cephalofoil
    const hammerBarGeo = new THREE.BoxGeometry(2.65, 0.24, 0.68);
    const hammerBar = new THREE.Mesh(hammerBarGeo, dorsalMat);
    hammerBar.position.set(0, 0.14, -0.78);
    headGroup.add(hammerBar);

    const lobeGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 10);
    const lobeL = new THREE.Mesh(lobeGeo, finMat);
    lobeL.position.set(-1.32, 0.14, -0.78);
    const lobeR = new THREE.Mesh(lobeGeo, finMat);
    lobeR.position.set(1.32, 0.14, -0.78);
    headGroup.add(lobeL, lobeR);

    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-1.46, 0.16, -0.78);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(1.46, 0.16, -0.78);
    headGroup.add(leftEye, rightEye);
  } else if (skinKey === 'goblin') {
    // Goblin Shark elongated blade-like rostrum
    const rostrumGeo = new THREE.ConeGeometry(0.38, 2.35, 8);
    rostrumGeo.rotateX(-Math.PI / 2);
    rostrumGeo.scale(1.15, 0.34, 1.0);
    const rostrum = new THREE.Mesh(rostrumGeo, finMat);
    rostrum.position.set(0, 0.32, -1.65);
    headGroup.add(rostrum);

    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.56, 0.18, -0.48);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.56, 0.18, -0.48);
    headGroup.add(leftEye, rightEye);
  } else if (skinKey === 'mecha') {
    // Cybernetic Tactical Visor & Nose Cone
    const visorGeo = new THREE.BoxGeometry(1.26, 0.16, 0.55);
    const visor = new THREE.Mesh(visorGeo, eyeMat);
    visor.position.set(0, 0.2, -0.58);
    headGroup.add(visor);

    // Flank Hydro-Jet Thruster Pods
    const podGeo = new THREE.CylinderGeometry(0.24, 0.3, 1.55, 8);
    podGeo.rotateX(Math.PI / 2);
    const podL = new THREE.Mesh(podGeo, finMat);
    podL.position.set(-0.98, -0.05, 0.25);
    const podR = new THREE.Mesh(podGeo, finMat);
    podR.position.set(0.98, -0.05, 0.25);
    bodyGroup.add(podL, podR);

    const thrusterGlowGeo = new THREE.ConeGeometry(0.22, 0.7, 8);
    thrusterGlowGeo.rotateX(Math.PI / 2);
    const jetL = new THREE.Mesh(thrusterGlowGeo, glowAccentMat);
    jetL.position.set(-0.98, -0.05, 1.15);
    const jetR = new THREE.Mesh(thrusterGlowGeo, glowAccentMat);
    jetR.position.set(0.98, -0.05, 1.15);
    bodyGroup.add(jetL, jetR);
  } else {
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.62 * torsoRadius, 0.18, -0.55);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.62 * torsoRadius, 0.18, -0.55);
    headGroup.add(leftEye, rightEye);

    if (skinKey === 'abyss') {
      // Secondary spectral eyes for Hadal Phantom
      const subEyeL = new THREE.Mesh(eyeGeo, eyeMat);
      subEyeL.scale.setScalar(0.7);
      subEyeL.position.set(-0.54, 0.28, -0.82);
      const subEyeR = new THREE.Mesh(eyeGeo, eyeMat);
      subEyeR.scale.setScalar(0.7);
      subEyeR.position.set(0.54, 0.28, -0.82);
      headGroup.add(subEyeL, subEyeR);
    } else if (skinKey === 'magma' || skinKey === 'megalodon') {
      // Armored brow crests
      const browGeo = new THREE.ConeGeometry(0.18, 0.75, 5);
      browGeo.rotateX(Math.PI * 0.38);
      const browL = new THREE.Mesh(browGeo, finMat);
      browL.position.set(-0.52, 0.38, -0.45);
      const browR = new THREE.Mesh(browGeo, finMat);
      browR.position.set(0.52, 0.38, -0.45);
      headGroup.add(browL, browR);
    }
  }

  // Upper Jaw Roof & Primary Teeth
  const upperGum = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.9), mouthMat);
  upperGum.position.set(0, -0.15, -0.55);
  headGroup.add(upperGum);

  const toothLen = skinKey === 'goblin' ? 0.26 : skinKey === 'megalodon' ? 0.24 : 0.19;
  const toothGeo = new THREE.ConeGeometry(0.055, toothLen, 5);
  toothGeo.rotateX(Math.PI);
  for (let i = -3; i <= 3; i++) {
    const tooth = new THREE.Mesh(toothGeo, toothMat);
    tooth.position.set(i * 0.12, -0.24, -0.78 + Math.abs(i) * 0.08);
    headGroup.add(tooth);
  }

  // Hinged Lower Jaw (supports Goblin shark forward jaw protrusion!)
  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, -0.22, -0.05);
  headGroup.add(jawPivot);

  const lowerJawGeo = new THREE.ConeGeometry(0.68, 1.38, 12);
  lowerJawGeo.rotateX(-Math.PI / 2);
  lowerJawGeo.scale(1.0, 0.5, 1.0);
  const lowerJawMesh = new THREE.Mesh(lowerJawGeo, bellyMat);
  lowerJawMesh.position.set(0, -0.08, -0.55);
  jawPivot.add(lowerJawMesh);

  const innerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.1, 0.85), mouthMat);
  innerJaw.position.set(0, 0.02, -0.48);
  jawPivot.add(innerJaw);

  const lowerToothGeo = new THREE.ConeGeometry(0.05, toothLen * 0.92, 5);
  for (let i = -3; i <= 3; i++) {
    const tooth = new THREE.Mesh(lowerToothGeo, toothMat);
    tooth.position.set(i * 0.1, 0.1, -0.75 + Math.abs(i) * 0.07);
    jawPivot.add(tooth);
  }

  // Evolution Secondary Fang Row & Jaw Tusks (unlocked at Stage 3+)
  const evolutionJawExtras = new THREE.Group();
  const tuskGeo = new THREE.ConeGeometry(0.075, 0.32, 5);
  const tuskL = new THREE.Mesh(tuskGeo, toothMat);
  tuskL.position.set(-0.38, 0.14, -0.62);
  tuskL.rotation.z = 0.22;
  const tuskR = new THREE.Mesh(tuskGeo, toothMat);
  tuskR.position.set(0.38, 0.14, -0.62);
  tuskR.rotation.z = -0.22;
  evolutionJawExtras.add(tuskL, tuskR);
  evolutionJawExtras.visible = false;
  jawPivot.add(evolutionJawExtras);

  // Gill Slits (glowing on Mecha/Magma/Abyss)
  const gillMat =
    skinKey === 'mecha' || skinKey === 'magma' || skinKey === 'abyss'
      ? glowAccentMat
      : new THREE.MeshBasicMaterial({ color: 0x09131c });
  const gillGeo = new THREE.BoxGeometry(0.045, 0.38, 0.045);
  for (let g = 0; g < 5; g++) {
    const gl = new THREE.Mesh(gillGeo, gillMat);
    gl.position.set(-0.84 * torsoRadius, 0.02, -0.98 + g * 0.14);
    gl.rotation.z = 0.15;
    const gr = new THREE.Mesh(gillGeo, gillMat);
    gr.position.set(0.84 * torsoRadius, 0.02, -0.98 + g * 0.14);
    gr.rotation.z = -0.15;
    bodyGroup.add(gl, gr);
  }

  // 3. Tall Dorsal Fin
  const dorsalShape = new THREE.Shape();
  dorsalShape.moveTo(0, 0);
  dorsalShape.lineTo(0.95, 0);
  const finHeight = skinKey === 'hammerhead' ? 1.78 : skinKey === 'megalodon' ? 1.65 : 1.5;
  dorsalShape.quadraticCurveTo(0.65, 0.92, 1.02, finHeight);
  dorsalShape.quadraticCurveTo(0.35, 1.18, 0, 0);

  const extrudeSettings = {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2
  };
  const dorsalFinGeo = new THREE.ExtrudeGeometry(dorsalShape, extrudeSettings);
  dorsalFinGeo.center();
  dorsalFinGeo.rotateY(Math.PI / 2);
  const dorsalFin = new THREE.Mesh(dorsalFinGeo, finMat);
  dorsalFin.position.set(0, 1.15, 0.15);
  bodyGroup.add(dorsalFin);

  // Evolution Dorsal Spine Crest (grows as shark evolves from Stage 2 -> Stage 5!)
  const evolutionSpines = new THREE.Group();
  const spineGeo = new THREE.ConeGeometry(0.14, 0.65, 5);
  spineGeo.rotateX(-0.48);
  for (let s = 0; s < 4; s++) {
    const spine = new THREE.Mesh(spineGeo, finMat);
    spine.position.set(0, 0.78 - s * 0.1, 0.85 + s * 0.36);
    spine.scale.setScalar(1 - s * 0.15);
    evolutionSpines.add(spine);
  }
  evolutionSpines.visible = false;
  bodyGroup.add(evolutionSpines);

  // 4. Pectoral Fins
  const pecLen = skinKey === 'abyss' ? 2.25 : 1.92;
  const pecGeo = new THREE.ConeGeometry(0.46, pecLen, 4);
  pecGeo.scale(0.22, 1.0, 1.0);

  const pectoralLeft = new THREE.Group();
  pectoralLeft.position.set(-0.75 * torsoRadius, -0.35, -0.55);
  const pecMeshL = new THREE.Mesh(pecGeo, finMat);
  pecMeshL.rotation.z = Math.PI * 0.62;
  pecMeshL.rotation.x = 0.35;
  pecMeshL.position.set(-0.65, -0.18, 0.25);
  pectoralLeft.add(pecMeshL);
  bodyGroup.add(pectoralLeft);

  const pectoralRight = new THREE.Group();
  pectoralRight.position.set(0.75 * torsoRadius, -0.35, -0.55);
  const pecMeshR = new THREE.Mesh(pecGeo, finMat);
  pecMeshR.rotation.z = -Math.PI * 0.62;
  pecMeshR.rotation.x = 0.35;
  pecMeshR.position.set(0.65, -0.18, 0.25);
  pectoralRight.add(pecMeshR);
  bodyGroup.add(pectoralRight);

  // 5. Articulated Multi-Joint Tail
  const tailSegments = [];
  let parentPivot = bodyGroup;
  const segConfigs = [
    { z: 1.55, radius: 0.72 * torsoRadius, length: 1.15 },
    { z: 0.95, radius: 0.50 * torsoRadius, length: 1.05 },
    { z: 0.85, radius: 0.30 * torsoRadius, length: 0.95 }
  ];

  segConfigs.forEach((cfg, idx) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 0, cfg.z);
    parentPivot.add(pivot);

    const segGeo = new THREE.ConeGeometry(cfg.radius, cfg.length, 12);
    segGeo.rotateX(Math.PI / 2);
    segGeo.scale(0.88, 0.95, 1.0);
    const segMesh = new THREE.Mesh(segGeo, dorsalMat);
    segMesh.position.set(0, 0, cfg.length * 0.45);
    pivot.add(segMesh);

    if (idx === 1) {
      const miniFin = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.48, 4), finMat);
      miniFin.position.set(0, 0.42, 0.3);
      miniFin.rotation.x = -0.4;
      pivot.add(miniFin);
    }

    tailSegments.push(pivot);
    parentPivot = pivot;
  });

  // Crescent Caudal Fin
  const caudalPivot = new THREE.Group();
  caudalPivot.position.set(0, 0, 0.75);
  parentPivot.add(caudalPivot);

  const upperLobeGeo = new THREE.ConeGeometry(0.4, 1.9, 4);
  upperLobeGeo.scale(0.22, 1.0, 1.0);
  const upperLobe = new THREE.Mesh(upperLobeGeo, finMat);
  upperLobe.position.set(0, 0.65, 0.45);
  upperLobe.rotation.x = -0.58;
  caudalPivot.add(upperLobe);

  const lowerLobeGeo = new THREE.ConeGeometry(0.34, 1.32, 4);
  lowerLobeGeo.scale(0.22, 1.0, 1.0);
  const lowerLobe = new THREE.Mesh(lowerLobeGeo, finMat);
  lowerLobe.position.set(0, -0.48, 0.35);
  lowerLobe.rotation.x = -2.45;
  caudalPivot.add(lowerLobe);

  tailSegments.push(caudalPivot);

  // Hydro-Slipstream Vortex Ring (visible during Boost Dash / Active Skill)
  const slipstreamGeo = new THREE.RingGeometry(1.15, 1.38, 24);
  const slipstreamMat = new THREE.MeshBasicMaterial({
    color: skin.auraColor,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const slipstreamRing = new THREE.Mesh(slipstreamGeo, slipstreamMat);
  slipstreamRing.position.set(0, 0, -0.8);
  bodyGroup.add(slipstreamRing);

  const mouthMarker = new THREE.Object3D();
  mouthMarker.position.set(0, -0.1, -1.42);
  headGroup.add(mouthMarker);

  return {
    root,
    bodyGroup,
    headGroup,
    jawPivot,
    dorsalFin,
    evolutionSpines,
    evolutionJawExtras,
    photophoreGroup,
    slipstreamRing,
    slipstreamMat,
    pectoralLeft,
    pectoralRight,
    tailSegments,
    mouthMarker,
    dorsalMat,
    finMat,
    bellyMat,
    eyeMat,
    glowAccentMat
  };
}

export function applySharkEvolutionVisuals(parts, stageIndex, skinKey = 'greatwhite') {
  const skin = SHARK_SKINS[skinKey] || SHARK_SKINS.greatwhite;
  const clampedIdx = THREE.MathUtils.clamp(stageIndex, 0, EVOLUTION_STAGES.length - 1);

  // 1. Dorsal fin grows taller and broader with each evolution stage
  if (parts.dorsalFin) {
    const finScaleY = 1.0 + clampedIdx * 0.14;
    const finScaleZ = 1.0 + clampedIdx * 0.08;
    parts.dorsalFin.scale.set(1.0, finScaleY, finScaleZ);
  }

  // 2. Dorsal ridge spines unlock at Stage 2 and grow through Stage 5
  if (parts.evolutionSpines) {
    parts.evolutionSpines.visible = clampedIdx >= 1;
    const spineScale = 0.55 + clampedIdx * 0.22;
    parts.evolutionSpines.scale.set(1.0, spineScale, 1.0 + clampedIdx * 0.1);
  }

  // 3. Secondary jaw tusks unlock at Stage 3+
  if (parts.evolutionJawExtras) {
    parts.evolutionJawExtras.visible = clampedIdx >= 2;
    const jawScale = 0.8 + (clampedIdx - 1) * 0.2;
    parts.evolutionJawExtras.scale.setScalar(jawScale);
  }

  // 4. Bioluminescent photophores & fin emissive intensity scale up
  if (parts.photophoreGroup) {
    parts.photophoreGroup.visible = clampedIdx >= 1 || skinKey !== 'greatwhite';
    parts.photophoreGroup.scale.set(1.0, 1.0 + clampedIdx * 0.35, 1.0);
  }
  if (parts.finMat) {
    parts.finMat.emissiveIntensity = skin.emissiveIntensity + clampedIdx * 0.14;
  }
}

export class PlayerShark {
  constructor(scene) {
    this.scene = scene;
    this.skinKey = 'greatwhite';

    // Transform & Physics state
    this.position = new THREE.Vector3(0, 8, 0);
    this.velocity = new THREE.Vector3(0, 0, -1);
    this.yaw = 0;
    this.pitch = 0;
    this.roll = 0;
    this.targetYaw = 0;
    this.targetPitch = 0;

    this.baseSpeed = 20.5;
    this.currentSpeed = 16.0;
    this.swimCycle = 0;
    this.pursuitBonus = 1.0;

    // Gameplay stats
    this.stageIndex = 0;
    this.scale = 1.0;
    this.targetScale = 1.0;
    this.maxHp = 100;
    this.hp = 100;
    this.stamina = 100;
    this.xp = 0;
    this.mass = 120;

    // Action & Skill states
    this.isBoosting = false;
    this.isAirborne = false;
    this.airTime = 0;
    this.lungeTimer = 0;
    this.lungeCooldown = 0;
    this.jawOpenAmount = 0;
    this.jawProtrudeAmount = 0;

    // Active Species Skill (`[R]`)
    this.skillCooldown = 0;
    this.skillMaxCooldown = 8.0;
    this.skillActiveTimer = 0;

    // Blood Frenzy
    this.frenzyMeter = 0;
    this.isFrenzy = false;
    this.frenzyTimer = 0;

    this.mouthWorldPos = new THREE.Vector3();
    this._rebuildMesh('greatwhite');
  }

  getSkinConfig() {
    return SHARK_SKINS[this.skinKey] || SHARK_SKINS.greatwhite;
  }

  _rebuildMesh(skinKey) {
    this.skinKey = skinKey;
    if (this.root) {
      this.scene.remove(this.root);
    }
    const parts = createArticulatedSharkMesh(skinKey);
    this.parts = parts;
    this.root = parts.root;
    this.bodyGroup = parts.bodyGroup;
    this.headGroup = parts.headGroup;
    this.jawPivot = parts.jawPivot;
    this.pectoralLeft = parts.pectoralLeft;
    this.pectoralRight = parts.pectoralRight;
    this.tailSegments = parts.tailSegments;
    this.mouthMarker = parts.mouthMarker;
    this.dorsalMat = parts.dorsalMat;
    this.finMat = parts.finMat;
    this.eyeMat = parts.eyeMat;
    this.slipstreamRing = parts.slipstreamRing;
    this.slipstreamMat = parts.slipstreamMat;

    const skin = this.getSkinConfig();
    this.skillMaxCooldown = skin.skillCooldown || 8.0;

    // Predator bioluminescent point light
    this.auraLight = new THREE.PointLight(skin.auraColor, 1.35, 22);
    this.auraLight.position.set(0, 1.2, -0.5);
    this.root.add(this.auraLight);

    applySharkEvolutionVisuals(this.parts, this.stageIndex, this.skinKey);
    this._recalcMaxHp(false);

    this.root.position.copy(this.position);
    this.root.scale.setScalar(this.scale);
    this.scene.add(this.root);
  }

  _recalcMaxHp(healFull = false) {
    const stage = EVOLUTION_STAGES[this.stageIndex];
    const skin = this.getSkinConfig();
    const newMax = Math.round(stage.maxHp * (skin.hpMod || 1.0));
    const ratio = this.maxHp > 0 ? this.hp / this.maxHp : 1;
    this.maxHp = newMax;
    this.hp = healFull ? this.maxHp : Math.min(this.maxHp, Math.max(1, Math.round(newMax * ratio)));
  }

  setSkin(skinKey) {
    if (!SHARK_SKINS[skinKey]) return;
    this._rebuildMesh(skinKey);
  }

  setPreviewStage(stageIndex) {
    this.stageIndex = THREE.MathUtils.clamp(stageIndex, 0, EVOLUTION_STAGES.length - 1);
    const stage = EVOLUTION_STAGES[this.stageIndex];
    this.targetScale = stage.scale;
    this.scale = stage.scale;
    this.root.scale.setScalar(this.scale);
    applySharkEvolutionVisuals(this.parts, this.stageIndex, this.skinKey);
    this._recalcMaxHp(true);
  }

  triggerLunge() {
    if (this.lungeCooldown > 0) return false;
    this.lungeTimer = 0.38;
    this.lungeCooldown = this.isFrenzy ? 0.20 : 0.38;
    return true;
  }

  triggerActiveSkill() {
    if (this.skillCooldown > 0) return false;
    const skin = this.getSkinConfig();
    const cdMult = this.stageIndex >= 4 ? 0.7 : 1.0 - this.stageIndex * 0.05;
    this.skillMaxCooldown = +(skin.skillCooldown * cdMult).toFixed(1);
    this.skillCooldown = this.skillMaxCooldown;
    this.skillActiveTimer = this.skinKey === 'mecha' ? 3.2 : this.skinKey === 'abyss' ? 3.0 : 1.4;
    this.lungeTimer = 0.45;
    this.stamina = Math.min(100, this.stamina + 35);
    return true;
  }

  isPhaseImmune() {
    return (this.skinKey === 'abyss' || this.skinKey === 'mecha') && this.skillActiveTimer > 0;
  }

  getBiteDamage() {
    const stage = EVOLUTION_STAGES[this.stageIndex];
    const skin = this.getSkinConfig();
    const skillMult = this.skillActiveTimer > 0 ? 1.65 : 1.0;
    const frenzyMult = this.isFrenzy ? 1.35 : 1.0;
    return Math.round(stage.biteDamage * (skin.biteMod || 1.0) * skillMult * frenzyMult);
  }

  addXp(amount) {
    this.xp += amount;
    this.mass += Math.round(amount * 0.92);
    let leveledUp = false;

    while (
      this.stageIndex < EVOLUTION_STAGES.length - 1 &&
      this.xp >= EVOLUTION_STAGES[this.stageIndex].xpNeeded
    ) {
      this.stageIndex++;
      const stage = EVOLUTION_STAGES[this.stageIndex];
      this.targetScale = stage.scale;
      this._recalcMaxHp(true);
      this.stamina = 100;
      applySharkEvolutionVisuals(this.parts, this.stageIndex, this.skinKey);
      leveledUp = true;
    }
    return leveledUp;
  }

  addFrenzy(amount) {
    const skin = this.getSkinConfig();
    const modAmount = this.skinKey === 'magma' ? amount * 1.25 : amount;
    if (this.isFrenzy) {
      this.frenzyTimer = Math.min(10.5, this.frenzyTimer + 1.3);
      return false;
    }
    this.frenzyMeter = Math.min(100, this.frenzyMeter + modAmount);
    if (this.frenzyMeter >= 100) {
      this.isFrenzy = true;
      this.frenzyTimer = 9.5;
      this.eyeMat.color.setHex(0xff1e42);
      this.eyeMat.emissive.setHex(0xff1e42);
      this.eyeMat.emissiveIntensity = 2.2;
      this.auraLight.color.setHex(0xff1e42);
      this.auraLight.intensity = 3.2;
      return true;
    }
    return false;
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
  }

  takeDamage(amount) {
    if (this.isPhaseImmune()) return;
    const skin = this.getSkinConfig();
    const reduced = amount / (skin.hpMod || 1.0);
    this.hp = Math.max(0, this.hp - reduced);
  }

  getMouthPosition() {
    this.mouthMarker.getWorldPosition(this.mouthWorldPos);
    return this.mouthWorldPos;
  }

  update(dt, input, sound) {
    const stage = EVOLUTION_STAGES[this.stageIndex];
    const skin = this.getSkinConfig();

    this.scale = THREE.MathUtils.lerp(this.scale, this.targetScale, dt * 3.5);
    this.root.scale.setScalar(this.scale);

    if (this.skillCooldown > 0) this.skillCooldown = Math.max(0, this.skillCooldown - dt);
    if (this.skillActiveTimer > 0) this.skillActiveTimer = Math.max(0, this.skillActiveTimer - dt);

    // Blood Frenzy countdown
    if (this.isFrenzy) {
      this.frenzyTimer -= dt;
      this.frenzyMeter = (this.frenzyTimer / 9.5) * 100;
      if (this.frenzyTimer <= 0) {
        this.isFrenzy = false;
        this.frenzyMeter = 0;
        this.eyeMat.color.setHex(skin.eyeColor);
        this.eyeMat.emissive.setHex(skin.eyeColor);
        this.eyeMat.emissiveIntensity = this.skinKey === 'greatwhite' ? 0.15 : 1.35;
        this.auraLight.color.setHex(skin.auraColor);
        this.auraLight.intensity = 1.35;
      }
    } else {
      this.frenzyMeter = Math.max(0, this.frenzyMeter - dt * 2.4);
    }

    // Balanced hunger drain (gentler at early levels so players enjoy hunting)
    const drainRate = (0.88 + this.stageIndex * 0.16) * (this.skinKey === 'abyss' ? 0.72 : 1.0);
    this.hp = Math.max(0, this.hp - dt * drainRate);

    if (this.lungeCooldown > 0) this.lungeCooldown -= dt;
    if (this.lungeTimer > 0) this.lungeTimer -= dt;

    // Steering Input with species agility modifier
    const turnSpeed = 2.55 * (skin.turnMod || 1.0);
    if (input.steerMode === 'mouse') {
      this.targetYaw -= input.mouseX * 2.0 * (skin.turnMod || 1.0) * dt;
      this.targetYaw += (input.turnLeft - input.turnRight) * turnSpeed * dt;
      if (!this.isAirborne) {
        const desiredPitch = THREE.MathUtils.clamp(-input.mouseY * 1.05, -1.12, 1.12);
        this.targetPitch = THREE.MathUtils.lerp(this.targetPitch, desiredPitch, dt * 6.2);
        this.targetPitch += (input.ascend - input.descend) * 1.65 * dt;
      }
    } else {
      this.targetYaw += (input.turnLeft - input.turnRight) * turnSpeed * dt;
      if (!this.isAirborne) {
        this.targetPitch += (input.ascend - input.descend) * 1.7 * dt;
        if (input.ascend === 0 && input.descend === 0) {
          this.targetPitch = THREE.MathUtils.lerp(this.targetPitch, 0, dt * 1.9);
        }
      }
    }

    // Touch Joystick support
    if (input.joyActive) {
      this.targetYaw -= input.joyX * 2.5 * (skin.turnMod || 1.0) * dt;
      if (!this.isAirborne) {
        this.targetPitch = THREE.MathUtils.lerp(this.targetPitch, -input.joyY * 0.92, dt * 5.2);
      }
    }

    this.targetPitch = THREE.MathUtils.clamp(this.targetPitch, -1.18, 1.18);

    const prevYaw = this.yaw;
    this.yaw = THREE.MathUtils.lerp(this.yaw, this.targetYaw, dt * 9.0);
    const yawDelta = (this.yaw - prevYaw) / Math.max(dt, 0.001);

    const targetRoll = THREE.MathUtils.clamp(-yawDelta * 0.19, -0.58, 0.58);
    this.roll = THREE.MathUtils.lerp(this.roll, targetRoll, dt * 7.5);

    // Boost & Stamina
    const freeBoost = this.isFrenzy || (this.skinKey === 'mecha' && this.skillActiveTimer > 0);
    const wantsBoost = (input.boost || this.skillActiveTimer > 0.6) && (this.stamina > 4 || freeBoost);
    if (wantsBoost && !this.isBoosting && sound) {
      sound.playBoostDash();
    }
    this.isBoosting = wantsBoost;

    if (this.isBoosting && !freeBoost) {
      const drain = 23.0 / (skin.staminaMod || 1.0);
      this.stamina = Math.max(0, this.stamina - dt * drain);
    } else {
      const regen = 21.5 * (skin.staminaMod || 1.0);
      this.stamina = Math.min(100, this.stamina + dt * regen);
    }

    let throttle = 0.85;
    if (input.forward > 0) throttle = 1.0;
    else if (input.backward > 0) throttle = 0.38;

    let targetSpeed = this.baseSpeed * stage.speedMult * (skin.speedMod || 1.0) * this.pursuitBonus * throttle;
    if (this.isBoosting) targetSpeed *= 1.74;
    if (this.isFrenzy) targetSpeed *= 1.24;
    if (this.skillActiveTimer > 0) targetSpeed *= 1.32;
    if (this.lungeTimer > 0) targetSpeed += 25.0;

    this.currentSpeed = THREE.MathUtils.lerp(this.currentSpeed, targetSpeed, dt * 6.8);

    // Slipstream ring visual feedback when boosting or using active skill
    if (this.slipstreamMat && this.slipstreamRing) {
      const showRing = this.isBoosting || this.lungeTimer > 0 || this.skillActiveTimer > 0;
      const targetOp = showRing && !this.isAirborne ? 0.52 : 0.0;
      this.slipstreamMat.opacity = THREE.MathUtils.lerp(this.slipstreamMat.opacity, targetOp, dt * 10.0);
      const pulseScale = 1.0 + Math.sin(this.swimCycle * 1.5) * 0.12;
      this.slipstreamRing.scale.setScalar(pulseScale);
    }

    // Water Surface Breach
    const wasAirborne = this.isAirborne;
    this.isAirborne = this.position.y > WATER_SURFACE_Y;

    if (this.isAirborne && !wasAirborne) {
      this.airTime = 0;
      if (sound) sound.playSplash(1.25, true);
    } else if (!this.isAirborne && wasAirborne) {
      if (sound) sound.playSplash(1.4, false);
      this.targetPitch = Math.max(-0.45, this.targetPitch * 0.35);
    }

    if (this.isAirborne) {
      this.airTime += dt;
      this.velocity.y -= 27.5 * dt;
      this.position.addScaledVector(this.velocity, dt);
      const horizSpeed = Math.hypot(this.velocity.x, this.velocity.z) || 1;
      this.pitch = THREE.MathUtils.lerp(this.pitch, Math.atan2(this.velocity.y, horizSpeed), dt * 6.2);
      this.targetPitch = this.pitch;
    } else {
      this.pitch = THREE.MathUtils.lerp(this.pitch, this.targetPitch, dt * 8.2);

      const cosPitch = Math.cos(this.pitch);
      const forwardX = -Math.sin(this.yaw) * cosPitch;
      const forwardY = Math.sin(this.pitch);
      const forwardZ = -Math.cos(this.yaw) * cosPitch;

      this.velocity.set(forwardX, forwardY, forwardZ).multiplyScalar(this.currentSpeed);
      this.position.addScaledVector(this.velocity, dt);

      const minFloor = OCEAN_FLOOR_Y + 2.2 * this.scale;
      if (this.position.y < minFloor) {
        this.position.y = minFloor;
        if (this.targetPitch < 0) this.targetPitch = 0;
      }

      const maxRadius = 210;
      const distSq = this.position.x * this.position.x + this.position.z * this.position.z;
      if (distSq > maxRadius * maxRadius) {
        const dist = Math.sqrt(distSq);
        this.position.x = (this.position.x / dist) * maxRadius;
        this.position.z = (this.position.z / dist) * maxRadius;
      }
    }

    this.root.position.copy(this.position);
    this.root.rotation.order = 'YXZ';
    this.root.rotation.y = this.yaw;
    this.root.rotation.x = this.pitch;
    this.root.rotation.z = this.roll;

    // Lifelike S-curve Articulated Swimming Kinematics
    const swimFreq = 4.8 + (this.currentSpeed / this.baseSpeed) * 5.6;
    this.swimCycle += dt * swimFreq;

    const swayAmp = this.isBoosting ? 0.36 : 0.24;
    this.bodyGroup.rotation.y = Math.sin(this.swimCycle) * 0.065;
    if (this.headGroup) {
      this.headGroup.rotation.y = -Math.sin(this.swimCycle) * 0.045;
    }

    for (let i = 0; i < this.tailSegments.length; i++) {
      const phase = this.swimCycle - (i + 1) * 0.82;
      this.tailSegments[i].rotation.y = Math.sin(phase) * swayAmp * (1 + i * 0.2);
    }

    if (this.pectoralLeft && this.pectoralRight) {
      const finTilt = Math.sin(this.swimCycle * 0.5) * 0.08 - this.pitch * 0.28;
      this.pectoralLeft.rotation.z = finTilt;
      this.pectoralRight.rotation.z = -finTilt;
    }

    // Jaw snap + Goblin shark jaw protrusion mechanics
    const isBiting = this.lungeTimer > 0.1;
    const targetJawOpen = isBiting ? 0.76 : this.isFrenzy ? 0.28 : 0.06;
    this.jawOpenAmount = THREE.MathUtils.lerp(this.jawOpenAmount, targetJawOpen, dt * 18.0);

    const targetProtrude =
      isBiting && (this.skinKey === 'goblin' || this.skillActiveTimer > 0) ? -0.48 : -0.05;
    this.jawProtrudeAmount = THREE.MathUtils.lerp(this.jawProtrudeAmount, targetProtrude, dt * 16.0);

    if (this.jawPivot) {
      this.jawPivot.rotation.x = -this.jawOpenAmount;
      this.jawPivot.position.z = this.jawProtrudeAmount;
    }
  }
}

// ============================================================================
// REMOTE ONLINE PLAYER / SMART ARENA SHARK
// ============================================================================
export class RemoteShark {
  constructor(scene, state) {
    this.scene = scene;
    this.id = state.id;
    this.name = state.name || 'Sát Thủ';
    this.skinKey = state.skin || 'greatwhite';
    this.isBot = Boolean(state.isBot);

    this.position = new THREE.Vector3(state.x || 0, state.y || 8, state.z || 0);
    this.targetPos = this.position.clone();
    this.yaw = state.yaw || 0;
    this.targetYaw = this.yaw;
    this.pitch = state.pitch || 0;
    this.targetPitch = this.pitch;
    this.scale = state.scale || 1.0;
    this.targetScale = this.scale;
    this.level = state.level || 1;
    this.score = state.score || 0;
    this.hp = state.hp || 120;
    this.maxHp = state.maxHp || 120;
    this.isBoosting = Boolean(state.isBoosting);
    this.isFrenzy = Boolean(state.isFrenzy);
    this.isLunging = Boolean(state.isLunging);
    this.swimCycle = Math.random() * 10;

    this._build(this.skinKey);
  }

  _build(skinKey) {
    this.skinKey = SHARK_SKINS[skinKey] ? skinKey : 'greatwhite';
    if (this.root) this.scene.remove(this.root);
    const parts = createArticulatedSharkMesh(this.skinKey);
    this.parts = parts;
    this.root = parts.root;
    this.bodyGroup = parts.bodyGroup;
    this.headGroup = parts.headGroup;
    this.jawPivot = parts.jawPivot;
    this.tailSegments = parts.tailSegments;
    applySharkEvolutionVisuals(this.parts, (this.level || 1) - 1, this.skinKey);
    this.root.position.copy(this.position);
    this.root.scale.setScalar(this.scale);
    this.scene.add(this.root);
  }

  syncState(state) {
    this.name = state.name || this.name;
    if (state.skin && state.skin !== this.skinKey) {
      this._build(state.skin);
    }
    const newLevel = state.level || 1;
    if (newLevel !== this.level) {
      this.level = newLevel;
      applySharkEvolutionVisuals(this.parts, this.level - 1, this.skinKey);
    }
    this.targetPos.set(state.x, state.y, state.z);
    this.targetYaw = state.yaw;
    this.targetPitch = state.pitch;
    this.targetScale = state.scale || 1.0;
    this.score = state.score || 0;
    this.hp = state.hp || 100;
    this.maxHp = state.maxHp || 100;
    this.isBoosting = Boolean(state.isBoosting);
    this.isFrenzy = Boolean(state.isFrenzy);
    this.isLunging = Boolean(state.isLunging);
  }

  update(dt) {
    this.position.lerp(this.targetPos, Math.min(1, dt * 10.0));

    let diffYaw = this.targetYaw - this.yaw;
    diffYaw = Math.atan2(Math.sin(diffYaw), Math.cos(diffYaw));
    this.yaw += diffYaw * Math.min(1, dt * 10.0);

    this.pitch = THREE.MathUtils.lerp(this.pitch, this.targetPitch, dt * 10.0);
    this.scale = THREE.MathUtils.lerp(this.scale, this.targetScale, dt * 5.0);

    this.root.position.copy(this.position);
    this.root.rotation.order = 'YXZ';
    this.root.rotation.y = this.yaw;
    this.root.rotation.x = this.pitch;
    this.root.scale.setScalar(this.scale);

    // Tail swim animation
    this.swimCycle += dt * (this.isBoosting ? 11.5 : 7.4);
    const sway = this.isBoosting ? 0.35 : 0.24;
    this.bodyGroup.rotation.y = Math.sin(this.swimCycle) * 0.06;
    if (this.headGroup) {
      this.headGroup.rotation.y = -Math.sin(this.swimCycle) * 0.04;
    }
    for (let i = 0; i < this.tailSegments.length; i++) {
      this.tailSegments[i].rotation.y =
        Math.sin(this.swimCycle - (i + 1) * 0.82) * sway * (1 + i * 0.2);
    }

    if (this.jawPivot) {
      this.jawPivot.rotation.x = this.isLunging ? -0.68 : -0.08;
    }
  }

  dispose() {
    if (this.root) this.scene.remove(this.root);
  }
}
