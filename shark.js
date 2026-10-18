import * as THREE from 'three';

export const WATER_SURFACE_Y = 25.0;
export const OCEAN_FLOOR_Y = -32.0;

export const EVOLUTION_STAGES = [
  { level: 1, name: 'Cá Mập Rạn San Hô (Reef Pup)', scale: 1.0, maxHp: 100, xpNeeded: 140, baseMass: 120, speedMult: 1.0 },
  { level: 2, name: 'Sát Thủ Vùng Vịnh (Mako Stalker)', scale: 1.4, maxHp: 150, xpNeeded: 360, baseMass: 480, speedMult: 1.14 },
  { level: 3, name: 'Cá Mập Trắng Đại Dương (Great White)', scale: 1.88, maxHp: 220, xpNeeded: 780, baseMass: 1650, speedMult: 1.26 },
  { level: 4, name: 'Huyền Thoại Cổ Đại (MEGALODON)', scale: 2.65, maxHp: 350, xpNeeded: 99999, baseMass: 7200, speedMult: 1.42 }
];

export const SHARK_SKINS = {
  greatwhite: {
    id: 'greatwhite',
    name: 'Cá Mập Trắng',
    dorsal: 0x2b455c,
    belly: 0xeef6fa,
    finEmissive: 0x001829,
    emissiveIntensity: 0.15,
    metalness: 0.2,
    roughness: 0.38,
    eyeColor: 0x05070a,
    auraColor: 0x00d2ff
  },
  cyber: {
    id: 'cyber',
    name: 'Cyber Neon',
    dorsal: 0x0b132b,
    belly: 0x1c2541,
    finEmissive: 0x00f5d4,
    emissiveIntensity: 0.85,
    metalness: 0.65,
    roughness: 0.2,
    eyeColor: 0x00f5d4,
    auraColor: 0x00f5d4
  },
  magma: {
    id: 'magma',
    name: 'Hỏa Ngục Magma',
    dorsal: 0x241114,
    belly: 0x4a1c1c,
    finEmissive: 0xff5400,
    emissiveIntensity: 0.9,
    metalness: 0.35,
    roughness: 0.45,
    eyeColor: 0xffbe0b,
    auraColor: 0xff5400
  },
  golden: {
    id: 'golden',
    name: 'Hoàng Kim Đế Vương',
    dorsal: 0xffbe0b,
    belly: 0xfff3b0,
    finEmissive: 0xff9f1c,
    emissiveIntensity: 0.45,
    metalness: 0.88,
    roughness: 0.18,
    eyeColor: 0x00f5d4,
    auraColor: 0xffd700
  },
  abyss: {
    id: 'abyss',
    name: 'Bóng Ma Đáy Vực',
    dorsal: 0x240046,
    belly: 0x3c096c,
    finEmissive: 0xe0aaff,
    emissiveIntensity: 0.8,
    metalness: 0.5,
    roughness: 0.25,
    eyeColor: 0xff007f,
    auraColor: 0xc77dff
  }
};

export function createArticulatedSharkMesh(skinKey = 'greatwhite') {
  const skin = SHARK_SKINS[skinKey] || SHARK_SKINS.greatwhite;
  const root = new THREE.Group();

  const dorsalMat = new THREE.MeshStandardMaterial({
    color: skin.dorsal,
    emissive: skin.finEmissive,
    emissiveIntensity: skin.emissiveIntensity * 0.4,
    roughness: skin.roughness,
    metalness: skin.metalness
  });
  const finMat = new THREE.MeshStandardMaterial({
    color: skin.dorsal,
    emissive: skin.finEmissive,
    emissiveIntensity: skin.emissiveIntensity,
    roughness: skin.roughness * 0.8,
    metalness: skin.metalness
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: skin.belly,
    roughness: 0.45,
    metalness: skin.metalness * 0.5
  });
  const mouthMat = new THREE.MeshStandardMaterial({
    color: 0x9e1b32,
    roughness: 0.55
  });
  const toothMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.2
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: skin.eyeColor,
    emissive: skin.eyeColor,
    emissiveIntensity: skinKey === 'greatwhite' ? 0.0 : 1.2,
    roughness: 0.1,
    metalness: 0.8
  });

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // 1. Torso
  const centralGeo = new THREE.SphereGeometry(1.0, 20, 16);
  centralGeo.scale(0.92, 0.85, 2.25);
  const torsoMesh = new THREE.Mesh(centralGeo, dorsalMat);
  bodyGroup.add(torsoMesh);

  // White/Contrast Ventral Belly
  const bellyGeo = new THREE.SphereGeometry(0.95, 16, 12);
  bellyGeo.scale(0.86, 0.65, 2.15);
  const bellyMesh = new THREE.Mesh(bellyGeo, bellyMat);
  bellyMesh.position.set(0, -0.22, -0.05);
  bodyGroup.add(bellyMesh);

  // 2. Head & Snout (Front = -Z)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.05, -1.45);
  bodyGroup.add(headGroup);

  const snoutGeo = new THREE.ConeGeometry(0.85, 1.95, 16);
  snoutGeo.rotateX(-Math.PI / 2);
  snoutGeo.scale(1.05, 0.72, 1.0);
  const snoutMesh = new THREE.Mesh(snoutGeo, dorsalMat);
  snoutMesh.position.set(0, 0.08, -0.65);
  headGroup.add(snoutMesh);

  // Upper Jaw Roof & Teeth
  const upperGum = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.9), mouthMat);
  upperGum.position.set(0, -0.15, -0.55);
  headGroup.add(upperGum);

  const toothGeo = new THREE.ConeGeometry(0.055, 0.19, 5);
  toothGeo.rotateX(Math.PI);
  for (let i = -3; i <= 3; i++) {
    const tooth = new THREE.Mesh(toothGeo, toothMat);
    tooth.position.set(i * 0.12, -0.24, -0.78 + Math.abs(i) * 0.08);
    headGroup.add(tooth);
  }

  // Hinged Lower Jaw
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

  const lowerToothGeo = new THREE.ConeGeometry(0.05, 0.17, 5);
  for (let i = -3; i <= 3; i++) {
    const tooth = new THREE.Mesh(lowerToothGeo, toothMat);
    tooth.position.set(i * 0.1, 0.1, -0.75 + Math.abs(i) * 0.07);
    jawPivot.add(tooth);
  }

  // Eyes
  const eyeGeo = new THREE.SphereGeometry(0.115, 10, 10);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.62, 0.18, -0.55);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.62, 0.18, -0.55);
  headGroup.add(leftEye, rightEye);

  // Gill Slits
  const gillMat = new THREE.MeshBasicMaterial({ color: 0x0c141c });
  const gillGeo = new THREE.BoxGeometry(0.04, 0.38, 0.04);
  for (let g = 0; g < 4; g++) {
    const gl = new THREE.Mesh(gillGeo, gillMat);
    gl.position.set(-0.84, 0.02, -0.95 + g * 0.15);
    gl.rotation.z = 0.15;
    const gr = new THREE.Mesh(gillGeo, gillMat);
    gr.position.set(0.84, 0.02, -0.95 + g * 0.15);
    gr.rotation.z = -0.15;
    bodyGroup.add(gl, gr);
  }

  // 3. Tall Dorsal Fin
  const dorsalShape = new THREE.Shape();
  dorsalShape.moveTo(0, 0);
  dorsalShape.lineTo(0.92, 0);
  dorsalShape.quadraticCurveTo(0.65, 0.92, 0.98, 1.5);
  dorsalShape.quadraticCurveTo(0.35, 1.18, 0, 0);

  const extrudeSettings = { depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 };
  const dorsalFinGeo = new THREE.ExtrudeGeometry(dorsalShape, extrudeSettings);
  dorsalFinGeo.center();
  dorsalFinGeo.rotateY(Math.PI / 2);
  const dorsalFin = new THREE.Mesh(dorsalFinGeo, finMat);
  dorsalFin.position.set(0, 1.15, 0.15);
  bodyGroup.add(dorsalFin);

  // 4. Pectoral Fins
  const pecGeo = new THREE.ConeGeometry(0.46, 1.9, 4);
  pecGeo.scale(0.22, 1.0, 1.0);

  const pectoralLeft = new THREE.Group();
  pectoralLeft.position.set(-0.75, -0.35, -0.55);
  const pecMeshL = new THREE.Mesh(pecGeo, finMat);
  pecMeshL.rotation.z = Math.PI * 0.62;
  pecMeshL.rotation.x = 0.35;
  pecMeshL.position.set(-0.65, -0.18, 0.25);
  pectoralLeft.add(pecMeshL);
  bodyGroup.add(pectoralLeft);

  const pectoralRight = new THREE.Group();
  pectoralRight.position.set(0.75, -0.35, -0.55);
  const pecMeshR = new THREE.Mesh(pecGeo, finMat);
  pecMeshR.rotation.z = -Math.PI * 0.62;
  pecMeshR.rotation.x = 0.35;
  pecMeshR.position.set(0.65, -0.18, 0.25);
  pectoralRight.add(pecMeshR);
  bodyGroup.add(pectoralRight);

  // 5. Articulated Tail
  const tailSegments = [];
  let parentPivot = bodyGroup;
  const segConfigs = [
    { z: 1.55, radius: 0.72, length: 1.15 },
    { z: 0.95, radius: 0.50, length: 1.05 },
    { z: 0.85, radius: 0.30, length: 0.95 }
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
      const miniFin = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.45, 4), finMat);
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

  const upperLobeGeo = new THREE.ConeGeometry(0.38, 1.8, 4);
  upperLobeGeo.scale(0.22, 1.0, 1.0);
  const upperLobe = new THREE.Mesh(upperLobeGeo, finMat);
  upperLobe.position.set(0, 0.62, 0.45);
  upperLobe.rotation.x = -0.58;
  caudalPivot.add(upperLobe);

  const lowerLobeGeo = new THREE.ConeGeometry(0.32, 1.28, 4);
  lowerLobeGeo.scale(0.22, 1.0, 1.0);
  const lowerLobe = new THREE.Mesh(lowerLobeGeo, finMat);
  lowerLobe.position.set(0, -0.48, 0.35);
  lowerLobe.rotation.x = -2.45;
  caudalPivot.add(lowerLobe);

  tailSegments.push(caudalPivot);

  const mouthMarker = new THREE.Object3D();
  mouthMarker.position.set(0, -0.1, -1.35);
  headGroup.add(mouthMarker);

  return {
    root,
    bodyGroup,
    headGroup,
    jawPivot,
    pectoralLeft,
    pectoralRight,
    tailSegments,
    mouthMarker,
    dorsalMat,
    finMat,
    bellyMat,
    eyeMat
  };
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

    this.baseSpeed = 19.0;
    this.currentSpeed = 15.0;
    this.swimCycle = 0;

    // Gameplay stats
    this.stageIndex = 0;
    this.scale = 1.0;
    this.targetScale = 1.0;
    this.maxHp = 100;
    this.hp = 100;
    this.stamina = 100;
    this.xp = 0;
    this.mass = 120;

    // Action states
    this.isBoosting = false;
    this.isAirborne = false;
    this.airTime = 0;
    this.lungeTimer = 0;
    this.lungeCooldown = 0;
    this.jawOpenAmount = 0;

    // Blood Frenzy
    this.frenzyMeter = 0;
    this.isFrenzy = false;
    this.frenzyTimer = 0;

    this.mouthWorldPos = new THREE.Vector3();
    this._rebuildMesh('greatwhite');
  }

  _rebuildMesh(skinKey) {
    this.skinKey = skinKey;
    if (this.root) {
      this.scene.remove(this.root);
    }
    const parts = createArticulatedSharkMesh(skinKey);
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

    // Add predator point light for glowing skins
    const skin = SHARK_SKINS[skinKey] || SHARK_SKINS.greatwhite;
    this.auraLight = new THREE.PointLight(skin.auraColor, 1.2, 18);
    this.auraLight.position.set(0, 1.2, -0.5);
    this.root.add(this.auraLight);

    this.root.position.copy(this.position);
    this.root.scale.setScalar(this.scale);
    this.scene.add(this.root);
  }

  setSkin(skinKey) {
    if (this.skinKey === skinKey) return;
    this._rebuildMesh(skinKey);
  }

  triggerLunge() {
    if (this.lungeCooldown > 0) return false;
    this.lungeTimer = 0.36;
    this.lungeCooldown = this.isFrenzy ? 0.24 : 0.42;
    return true;
  }

  addXp(amount) {
    this.xp += amount;
    this.mass += Math.round(amount * 0.85);
    let leveledUp = false;

    while (
      this.stageIndex < EVOLUTION_STAGES.length - 1 &&
      this.xp >= EVOLUTION_STAGES[this.stageIndex].xpNeeded
    ) {
      this.stageIndex++;
      const stage = EVOLUTION_STAGES[this.stageIndex];
      this.targetScale = stage.scale;
      this.maxHp = stage.maxHp;
      this.hp = this.maxHp;
      this.stamina = 100;
      leveledUp = true;
    }
    return leveledUp;
  }

  addFrenzy(amount) {
    if (this.isFrenzy) {
      this.frenzyTimer = Math.min(10.0, this.frenzyTimer + 1.2);
      return false;
    }
    this.frenzyMeter = Math.min(100, this.frenzyMeter + amount);
    if (this.frenzyMeter >= 100) {
      this.isFrenzy = true;
      this.frenzyTimer = 9.5;
      this.eyeMat.color.setHex(0xff0033);
      this.eyeMat.emissive.setHex(0xff0033);
      this.eyeMat.emissiveIntensity = 2.0;
      this.auraLight.color.setHex(0xff0033);
      this.auraLight.intensity = 3.0;
      return true;
    }
    return false;
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
  }

  takeDamage(amount) {
    this.hp = Math.max(0, this.hp - amount);
  }

  getMouthPosition() {
    this.mouthMarker.getWorldPosition(this.mouthWorldPos);
    return this.mouthWorldPos;
  }

  update(dt, input, sound) {
    const stage = EVOLUTION_STAGES[this.stageIndex];

    this.scale = THREE.MathUtils.lerp(this.scale, this.targetScale, dt * 3.5);
    this.root.scale.setScalar(this.scale);

    // Blood Frenzy countdown
    if (this.isFrenzy) {
      this.frenzyTimer -= dt;
      this.frenzyMeter = (this.frenzyTimer / 9.5) * 100;
      if (this.frenzyTimer <= 0) {
        this.isFrenzy = false;
        this.frenzyMeter = 0;
        const skin = SHARK_SKINS[this.skinKey] || SHARK_SKINS.greatwhite;
        this.eyeMat.color.setHex(skin.eyeColor);
        this.eyeMat.emissiveIntensity = this.skinKey === 'greatwhite' ? 0 : 1.2;
        this.auraLight.color.setHex(skin.auraColor);
        this.auraLight.intensity = 1.2;
      }
    } else {
      this.frenzyMeter = Math.max(0, this.frenzyMeter - dt * 2.8);
    }

    // Gentle hunger drain
    this.hp = Math.max(0, this.hp - dt * 1.2);

    if (this.lungeCooldown > 0) this.lungeCooldown -= dt;
    if (this.lungeTimer > 0) this.lungeTimer -= dt;

    // Steering Input
    const turnSpeed = 2.45;
    if (input.steerMode === 'mouse') {
      this.targetYaw -= input.mouseX * 1.9 * dt;
      this.targetYaw += (input.turnLeft - input.turnRight) * turnSpeed * dt;
      if (!this.isAirborne) {
        const desiredPitch = THREE.MathUtils.clamp(-input.mouseY * 1.0, -1.1, 1.1);
        this.targetPitch = THREE.MathUtils.lerp(this.targetPitch, desiredPitch, dt * 6.0);
        this.targetPitch += (input.ascend - input.descend) * 1.6 * dt;
      }
    } else {
      this.targetYaw += (input.turnLeft - input.turnRight) * turnSpeed * dt;
      if (!this.isAirborne) {
        this.targetPitch += (input.ascend - input.descend) * 1.65 * dt;
        // Gently level out pitch when neither ascend nor descend is pressed
        if (input.ascend === 0 && input.descend === 0) {
          this.targetPitch = THREE.MathUtils.lerp(this.targetPitch, 0, dt * 1.8);
        }
      }
    }

    // Touch Joystick support
    if (input.joyActive) {
      this.targetYaw -= input.joyX * 2.4 * dt;
      if (!this.isAirborne) {
        this.targetPitch = THREE.MathUtils.lerp(this.targetPitch, -input.joyY * 0.9, dt * 5.0);
      }
    }

    this.targetPitch = THREE.MathUtils.clamp(this.targetPitch, -1.18, 1.18);

    const prevYaw = this.yaw;
    this.yaw = THREE.MathUtils.lerp(this.yaw, this.targetYaw, dt * 8.5);
    const yawDelta = (this.yaw - prevYaw) / Math.max(dt, 0.001);

    const targetRoll = THREE.MathUtils.clamp(-yawDelta * 0.18, -0.55, 0.55);
    this.roll = THREE.MathUtils.lerp(this.roll, targetRoll, dt * 7.0);

    // Boost & Stamina
    const wantsBoost = input.boost && (this.stamina > 5 || this.isFrenzy);
    this.isBoosting = wantsBoost;
    if (this.isBoosting && !this.isFrenzy) {
      this.stamina = Math.max(0, this.stamina - dt * 26.0);
    } else {
      this.stamina = Math.min(100, this.stamina + dt * 20.0);
    }

    let throttle = 0.82;
    if (input.forward > 0) throttle = 1.0;
    else if (input.backward > 0) throttle = 0.35;

    let targetSpeed = this.baseSpeed * stage.speedMult * throttle;
    if (this.isBoosting) targetSpeed *= 1.72;
    if (this.isFrenzy) targetSpeed *= 1.24;
    if (this.lungeTimer > 0) targetSpeed += 24.0;

    this.currentSpeed = THREE.MathUtils.lerp(this.currentSpeed, targetSpeed, dt * 6.5);

    // Water Surface Breach
    const wasAirborne = this.isAirborne;
    this.isAirborne = this.position.y > WATER_SURFACE_Y;

    if (this.isAirborne && !wasAirborne) {
      this.airTime = 0;
      if (sound) sound.playSplash(1.2);
    } else if (!this.isAirborne && wasAirborne) {
      if (sound) sound.playSplash(1.35);
      this.targetPitch = Math.max(-0.45, this.targetPitch * 0.35);
    }

    if (this.isAirborne) {
      this.airTime += dt;
      this.velocity.y -= 28.0 * dt;
      this.position.addScaledVector(this.velocity, dt);
      const horizSpeed = Math.hypot(this.velocity.x, this.velocity.z) || 1;
      this.pitch = THREE.MathUtils.lerp(this.pitch, Math.atan2(this.velocity.y, horizSpeed), dt * 6.0);
      this.targetPitch = this.pitch;
    } else {
      this.pitch = THREE.MathUtils.lerp(this.pitch, this.targetPitch, dt * 8.0);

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

    // Articulated Swimming Animation
    const swimFreq = 4.6 + (this.currentSpeed / this.baseSpeed) * 5.4;
    this.swimCycle += dt * swimFreq;

    const swayAmp = this.isBoosting ? 0.35 : 0.24;
    this.bodyGroup.rotation.y = Math.sin(this.swimCycle) * 0.06;

    for (let i = 0; i < this.tailSegments.length; i++) {
      const phase = this.swimCycle - (i + 1) * 0.85;
      this.tailSegments[i].rotation.y = Math.sin(phase) * swayAmp * (1 + i * 0.18);
    }

    if (this.pectoralLeft && this.pectoralRight) {
      const finTilt = Math.sin(this.swimCycle * 0.5) * 0.08 - this.pitch * 0.25;
      this.pectoralLeft.rotation.z = finTilt;
      this.pectoralRight.rotation.z = -finTilt;
    }

    const targetJawOpen = this.lungeTimer > 0.12 ? 0.72 : (this.isFrenzy ? 0.26 : 0.06);
    this.jawOpenAmount = THREE.MathUtils.lerp(this.jawOpenAmount, targetJawOpen, dt * 18.0);
    if (this.jawPivot) {
      this.jawPivot.rotation.x = -this.jawOpenAmount;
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
    this.hp = state.hp || 100;
    this.maxHp = state.maxHp || 100;
    this.isBoosting = Boolean(state.isBoosting);
    this.isFrenzy = Boolean(state.isFrenzy);
    this.isLunging = Boolean(state.isLunging);
    this.swimCycle = Math.random() * 10;

    this._build(this.skinKey);
  }

  _build(skinKey) {
    this.skinKey = skinKey;
    if (this.root) this.scene.remove(this.root);
    const parts = createArticulatedSharkMesh(skinKey);
    this.root = parts.root;
    this.bodyGroup = parts.bodyGroup;
    this.jawPivot = parts.jawPivot;
    this.tailSegments = parts.tailSegments;
    this.root.position.copy(this.position);
    this.root.scale.setScalar(this.scale);
    this.scene.add(this.root);
  }

  syncState(state) {
    this.name = state.name || this.name;
    if (state.skin && state.skin !== this.skinKey) {
      this._build(state.skin);
    }
    this.targetPos.set(state.x, state.y, state.z);
    this.targetYaw = state.yaw;
    this.targetPitch = state.pitch;
    this.targetScale = state.scale || 1.0;
    this.level = state.level || 1;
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
    this.swimCycle += dt * (this.isBoosting ? 11.0 : 7.2);
    const sway = this.isBoosting ? 0.34 : 0.24;
    this.bodyGroup.rotation.y = Math.sin(this.swimCycle) * 0.06;
    for (let i = 0; i < this.tailSegments.length; i++) {
      this.tailSegments[i].rotation.y = Math.sin(this.swimCycle - (i + 1) * 0.85) * sway * (1 + i * 0.18);
    }

    if (this.jawPivot) {
      this.jawPivot.rotation.x = this.isLunging ? -0.65 : -0.08;
    }
  }

  dispose() {
    if (this.root) this.scene.remove(this.root);
  }
}
