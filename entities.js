import * as THREE from 'three';
import { WATER_SURFACE_Y, OCEAN_FLOOR_Y } from './shark.js';

export class EcosystemManager {
  constructor(scene) {
    this.scene = scene;
    this.preyList = [];
    this.mines = [];

    // Pooled VFX arrays (zero runtime allocations in hot loop)
    this.particlePool = [];
    this.activeParticles = [];
    this.ringPool = [];
    this.activeRings = [];

    this._initSharedAssets();
    this._initVfxPools();
    this.spawnInitialEcosystem();
  }

  _initSharedAssets() {
    this.fishColors = [0x00f5d4, 0xffbe0b, 0xff5e5b, 0x00bbf9, 0xfb5607, 0x38ef7d];
    this.fishMats = this.fishColors.map(
      (color) =>
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.22,
          roughness: 0.28,
          metalness: 0.2
        })
    );

    // Shared geometries for prey (eliminates hundreds of duplicate geometry allocations)
    this.fishBodyGeo = new THREE.ConeGeometry(0.38, 1.35, 8);
    this.fishBodyGeo.rotateX(-Math.PI / 2);
    this.fishBodyGeo.scale(0.65, 1.0, 1.0);

    this.fishTailGeo = new THREE.ConeGeometry(0.32, 0.55, 3);
    this.fishTailGeo.rotateX(Math.PI / 2);
    this.fishTailGeo.scale(0.3, 1.0, 1.0);

    this.squidMantleGeo = new THREE.ConeGeometry(0.42, 1.55, 8);
    this.squidMantleGeo.rotateX(Math.PI / 2);
    this.squidTentacleGeo = new THREE.CylinderGeometry(0.05, 0.015, 0.9, 5);
    this.squidTentacleGeo.rotateX(Math.PI / 2);
    this.squidMat = new THREE.MeshStandardMaterial({
      color: 0xff2a85,
      emissive: 0xff0055,
      emissiveIntensity: 0.48,
      roughness: 0.25
    });

    this.bloodMat = new THREE.MeshBasicMaterial({
      color: 0xe60026,
      transparent: true,
      opacity: 0.88
    });
    this.goreMat = new THREE.MeshBasicMaterial({
      color: 0x8a0018,
      transparent: true,
      opacity: 0.92
    });
    this.splashMat = new THREE.MeshBasicMaterial({
      color: 0xdff8ff,
      transparent: true,
      opacity: 0.88
    });
    this.bubbleMat = new THREE.MeshBasicMaterial({
      color: 0x9ef5ff,
      transparent: true,
      opacity: 0.68
    });
    this.boostFoamMat = new THREE.MeshBasicMaterial({
      color: 0x00f5d4,
      transparent: true,
      opacity: 0.78
    });

    this.particleGeo = new THREE.DodecahedronGeometry(0.28, 0);
    this.bubbleGeo = new THREE.SphereGeometry(0.17, 6, 6);
    this.shockRingGeo = new THREE.RingGeometry(0.65, 1.0, 24);
  }

  _initVfxPools() {
    // 1. Pre-allocate 190 pooled particle meshes
    for (let i = 0; i < 190; i++) {
      const mesh = new THREE.Mesh(this.particleGeo, this.bloodMat);
      mesh.visible = false;
      mesh.matrixAutoUpdate = true;
      this.scene.add(mesh);
      this.particlePool.push({
        mesh,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 1,
        inUse: false
      });
    }

    // 2. Pre-allocate 14 pooled 3D shockwave / breach splash rings
    for (let i = 0; i < 14; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x00f5d4,
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const mesh = new THREE.Mesh(this.shockRingGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.ringPool.push({
        mesh,
        mat,
        life: 0,
        maxLife: 0.6,
        maxScale: 8.0,
        inUse: false
      });
    }
  }

  _acquireParticle() {
    for (let i = 0; i < this.particlePool.length; i++) {
      const p = this.particlePool[i];
      if (!p.inUse) {
        p.inUse = true;
        this.activeParticles.push(p);
        return p;
      }
    }
    return null;
  }

  spawnBloodBurst(position, count = 20, isSplash = false) {
    for (let i = 0; i < count; i++) {
      const pt = this._acquireParticle();
      if (!pt) break;

      pt.mesh.geometry = isSplash && i % 2 === 0 ? this.bubbleGeo : this.particleGeo;
      pt.mesh.material = isSplash
        ? this.splashMat
        : i % 3 === 0
        ? this.goreMat
        : this.bloodMat;

      pt.mesh.position.copy(position);
      const scale = (isSplash ? 0.75 : 0.65) + Math.random() * 1.35;
      pt.mesh.scale.setScalar(scale);
      pt.mesh.visible = true;

      const spread = isSplash ? 16 : 14;
      pt.vel.set(
        (Math.random() - 0.5) * spread,
        (isSplash ? 0.15 : -0.25) + Math.random() * spread * 0.8,
        (Math.random() - 0.5) * spread
      );
      pt.maxLife = 0.72 + Math.random() * 0.45;
      pt.life = pt.maxLife;
    }

    if (isSplash) {
      this.spawnShockwaveRing(position, 0xa8f5ff, 6.5, true);
    } else if (count >= 20) {
      this.spawnShockwaveRing(position, 0xff1e42, 4.8, false);
    }
  }

  spawnWakeBubble(position, scale = 1.0, isFrenzyOrSkill = false) {
    const count = isFrenzyOrSkill ? 2 : 1;
    for (let c = 0; c < count; c++) {
      const pt = this._acquireParticle();
      if (!pt) break;

      pt.mesh.geometry = this.bubbleGeo;
      pt.mesh.material = isFrenzyOrSkill && c === 1 ? this.boostFoamMat : this.bubbleMat;
      pt.mesh.position.set(
        position.x + (Math.random() - 0.5) * 1.3 * scale,
        position.y + (Math.random() - 0.5) * 0.85 * scale,
        position.z + (Math.random() - 0.5) * 1.3 * scale
      );
      pt.mesh.scale.setScalar((0.68 + Math.random() * 1.1) * scale);
      pt.mesh.visible = true;

      pt.vel.set(
        (Math.random() - 0.5) * 2.4,
        2.4 + Math.random() * 2.2,
        (Math.random() - 0.5) * 2.4
      );
      pt.maxLife = 0.45 + Math.random() * 0.35;
      pt.life = pt.maxLife;
    }
  }

  spawnShockwaveRing(position, colorHex = 0x00f5d4, maxScale = 7.0, isHorizontal = false) {
    for (let i = 0; i < this.ringPool.length; i++) {
      const r = this.ringPool[i];
      if (!r.inUse) {
        r.inUse = true;
        r.mat.color.setHex(colorHex);
        r.mat.opacity = 0.82;
        r.mesh.position.copy(position);
        if (isHorizontal) {
          r.mesh.rotation.set(-Math.PI / 2, 0, 0);
        } else {
          r.mesh.rotation.set(Math.random() * 0.5, Math.random() * Math.PI, 0);
        }
        r.mesh.scale.setScalar(0.5);
        r.mesh.visible = true;
        r.maxLife = 0.48;
        r.life = r.maxLife;
        r.maxScale = maxScale;
        this.activeRings.push(r);
        return;
      }
    }
  }

  spawnInitialEcosystem() {
    if (this.preyList.length > 0) {
      // Reuse existing prey meshes in-place!
      for (let i = 0; i < this.preyList.length; i++) {
        this.recyclePrey(this.preyList[i]);
      }
      return;
    }

    // 1. 48 Tropical & Bait Fish
    for (let i = 0; i < 48; i++) this._spawnFish();
    // 2. 12 Bioluminescent Squids (darting mid-depth prey)
    for (let i = 0; i < 12; i++) this._spawnSquid();
    // 3. 14 Sea Turtles
    for (let i = 0; i < 14; i++) this._spawnTurtle();
    // 4. 12 Divers & Surface Swimmers
    for (let i = 0; i < 12; i++) this._spawnDiver(i < 6);
    // 5. 6 Patrol Boats
    for (let i = 0; i < 6; i++) this._spawnBoat();
    // 6. 8 Sky Seagulls
    for (let i = 0; i < 8; i++) this._spawnSeagull();
    // 7. 3 Golden Treasure Submarines (High-value Boss Targets!)
    for (let i = 0; i < 3; i++) this._spawnGoldenSub();
    // 8. 16 Naval Sea Mines
    if (this.mines.length === 0) {
      for (let i = 0; i < 16; i++) this._spawnSeaMine();
    }
  }

  _randomXZ(minDist = 18, maxDist = 175) {
    const angle = Math.random() * Math.PI * 2;
    const r = minDist + Math.random() * (maxDist - minDist);
    return { x: Math.cos(angle) * r, z: Math.sin(angle) * r };
  }

  recyclePrey(prey) {
    const pos = this._randomXZ(24, 172);
    prey.yaw = Math.random() * Math.PI * 2;
    prey.phase = Math.random() * 10;

    if (prey.type === 'boat') {
      prey.mesh.position.set(pos.x, WATER_SURFACE_Y + 0.1, pos.z);
    } else if (prey.type === 'seagull') {
      const y = WATER_SURFACE_Y + 4.5 + Math.random() * 8.0;
      prey.baseY = y;
      prey.mesh.position.set(pos.x, y, pos.z);
    } else if (prey.isSurfaceSwimmer) {
      prey.mesh.position.set(pos.x, WATER_SURFACE_Y - 0.6, pos.z);
    } else if (prey.type === 'sub') {
      prey.mesh.position.set(pos.x, OCEAN_FLOOR_Y + 14 + Math.random() * 20, pos.z);
    } else {
      const y = OCEAN_FLOOR_Y + 4.5 + Math.random() * (WATER_SURFACE_Y - OCEAN_FLOOR_Y - 7.5);
      prey.mesh.position.set(pos.x, y, pos.z);
    }
  }

  _spawnFish() {
    const group = new THREE.Group();
    const mat = this.fishMats[Math.floor(Math.random() * this.fishMats.length)];
    const size = 0.72 + Math.random() * 0.65;

    const body = new THREE.Mesh(this.fishBodyGeo, mat);
    body.scale.setScalar(size);
    group.add(body);

    const tail = new THREE.Mesh(this.fishTailGeo, mat);
    tail.scale.setScalar(size);
    tail.position.z = 0.72 * size;
    group.add(tail);

    const pos = this._randomXZ(10, 165);
    const y = OCEAN_FLOOR_Y + 4 + Math.random() * (WATER_SURFACE_Y - OCEAN_FLOOR_Y - 7);
    group.position.set(pos.x, y, pos.z);

    this.scene.add(group);
    this.preyList.push({
      type: 'fish',
      name: 'Cá Nhiệt Đới',
      mesh: group,
      tail,
      radius: 1.45 * size,
      speed: 6.4 + Math.random() * 3.2,
      yaw: Math.random() * Math.PI * 2,
      pitch: 0,
      phase: Math.random() * 10,
      minStage: 1,
      score: 40,
      hpRestore: 14,
      xp: 20,
      frenzy: 18,
      radarType: 'prey'
    });
  }

  _spawnSquid() {
    const group = new THREE.Group();
    const mantle = new THREE.Mesh(this.squidMantleGeo, this.squidMat);
    group.add(mantle);

    const tentacles = new THREE.Group();
    tentacles.position.z = 0.75;
    for (let t = 0; t < 4; t++) {
      const ten = new THREE.Mesh(this.squidTentacleGeo, this.squidMat);
      ten.position.set((t - 1.5) * 0.14, (t % 2) * 0.1 - 0.05, 0.35);
      tentacles.add(ten);
    }
    group.add(tentacles);

    const pos = this._randomXZ(16, 165);
    const y = OCEAN_FLOOR_Y + 6 + Math.random() * 28;
    group.position.set(pos.x, y, pos.z);

    this.scene.add(group);
    this.preyList.push({
      type: 'squid',
      name: 'Mực Ống Dạ Quang',
      mesh: group,
      tail: tentacles,
      radius: 1.65,
      speed: 7.2 + Math.random() * 2.5,
      yaw: Math.random() * Math.PI * 2,
      pitch: 0,
      phase: Math.random() * 10,
      minStage: 1,
      score: 65,
      hpRestore: 18,
      xp: 28,
      frenzy: 22,
      radarType: 'prey'
    });
  }

  _spawnTurtle() {
    const group = new THREE.Group();
    const shellMat = new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.6 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x74c69d, roughness: 0.65 });

    const shellGeo = new THREE.SphereGeometry(1.1, 12, 10);
    shellGeo.scale(1.0, 0.42, 1.25);
    const shell = new THREE.Mesh(shellGeo, shellMat);
    group.add(shell);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), skinMat);
    head.position.set(0, 0, -1.45);
    group.add(head);

    const flipperGeo = new THREE.BoxGeometry(1.3, 0.08, 0.42);
    const flipL = new THREE.Mesh(flipperGeo, skinMat);
    flipL.position.set(-1.1, -0.05, -0.5);
    const flipR = new THREE.Mesh(flipperGeo, skinMat);
    flipR.position.set(1.1, -0.05, -0.5);
    group.add(flipL, flipR);

    const pos = this._randomXZ(20, 170);
    const y = OCEAN_FLOOR_Y + 6 + Math.random() * 36;
    group.position.set(pos.x, y, pos.z);

    this.scene.add(group);
    this.preyList.push({
      type: 'turtle',
      name: 'Rùa Biển Cổ',
      mesh: group,
      flipL,
      flipR,
      radius: 1.95,
      speed: 4.8,
      yaw: Math.random() * Math.PI * 2,
      pitch: 0,
      phase: Math.random() * 10,
      minStage: 1,
      score: 90,
      hpRestore: 26,
      xp: 36,
      frenzy: 26,
      radarType: 'prey'
    });
  }

  _spawnDiver(isSurfaceSwimmer = false) {
    const group = new THREE.Group();
    const suitColor = isSurfaceSwimmer ? 0xff9f1c : 0x00bbf9;
    const suitMat = new THREE.MeshStandardMaterial({ color: suitColor, roughness: 0.45 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffcba4, roughness: 0.6 });
    const tankMat = new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.5, roughness: 0.3 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.38, 1.25), suitMat);
    group.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), skinMat);
    head.position.set(0, 0.08, -0.82);
    group.add(head);

    if (!isSurfaceSwimmer) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.85, 8), tankMat);
      tank.rotation.x = Math.PI / 2;
      tank.position.set(0, 0.28, -0.05);
      group.add(tank);
    }

    const legGeo = new THREE.BoxGeometry(0.22, 0.2, 0.95);
    const legL = new THREE.Mesh(legGeo, suitMat);
    legL.position.set(-0.22, -0.05, 0.95);
    const legR = new THREE.Mesh(legGeo, suitMat);
    legR.position.set(0.22, -0.05, 0.95);
    group.add(legL, legR);

    const pos = this._randomXZ(22, 160);
    const y = isSurfaceSwimmer
      ? WATER_SURFACE_Y - 0.6
      : OCEAN_FLOOR_Y + 14 + Math.random() * 28;
    group.position.set(pos.x, y, pos.z);

    this.scene.add(group);
    this.preyList.push({
      type: 'human',
      name: isSurfaceSwimmer ? 'Người Bơi Mặt Biển' : 'Thợ Lặn Thám Hiểm',
      mesh: group,
      legL,
      legR,
      isSurfaceSwimmer,
      radius: 2.15,
      speed: 5.6,
      yaw: Math.random() * Math.PI * 2,
      pitch: 0,
      phase: Math.random() * 10,
      minStage: 1,
      score: 170,
      hpRestore: 38,
      xp: 52,
      frenzy: 38,
      radarType: 'human'
    });
  }

  _spawnBoat() {
    const group = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.4 });
    const cabinMat = new THREE.MeshStandardMaterial({ color: 0xf1faee, roughness: 0.3 });

    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.6, 7.2), hullMat);
    group.add(hull);

    const bowGeo = new THREE.ConeGeometry(2.4, 3.2, 4);
    bowGeo.rotateX(-Math.PI / 2);
    bowGeo.rotateZ(Math.PI / 4);
    const bow = new THREE.Mesh(bowGeo, hullMat);
    bow.position.set(0, 0, -4.8);
    group.add(bow);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.5, 2.8), cabinMat);
    cabin.position.set(0, 1.4, 0.4);
    group.add(cabin);

    const pos = this._randomXZ(35, 165);
    group.position.set(pos.x, WATER_SURFACE_Y + 0.1, pos.z);

    this.scene.add(group);
    this.preyList.push({
      type: 'boat',
      name: 'Tàu Tuần Tra Biển',
      mesh: group,
      radius: 4.6,
      speed: 4.1,
      yaw: Math.random() * Math.PI * 2,
      pitch: 0,
      phase: Math.random() * 10,
      minStage: 2,
      score: 420,
      hpRestore: 68,
      xp: 105,
      frenzy: 55,
      radarType: 'human'
    });
  }

  _spawnGoldenSub() {
    const group = new THREE.Group();
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      emissive: 0xff9f1c,
      emissiveIntensity: 0.58,
      metalness: 0.85,
      roughness: 0.18
    });

    const body = new THREE.Mesh(new THREE.CapsuleGeometry(1.5, 4.5, 8, 16), goldMat);
    body.rotation.x = Math.PI / 2;
    group.add(body);

    const tower = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.8, 1.8), goldMat);
    tower.position.set(0, 1.6, -0.4);
    group.add(tower);

    const pos = this._randomXZ(40, 165);
    group.position.set(pos.x, OCEAN_FLOOR_Y + 15 + Math.random() * 18, pos.z);

    this.scene.add(group);
    this.preyList.push({
      type: 'sub',
      name: 'Tàu Ngầm Hoàng Kim',
      mesh: group,
      radius: 4.3,
      speed: 5.8,
      yaw: Math.random() * Math.PI * 2,
      pitch: 0,
      phase: Math.random() * 10,
      minStage: 3,
      score: 700,
      hpRestore: 95,
      xp: 150,
      frenzy: 85,
      radarType: 'human'
    });
  }

  _spawnSeagull() {
    const group = new THREE.Group();
    const birdMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xffaa00 });

    const body = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.2, 6), birdMat);
    body.rotateX(-Math.PI / 2);
    group.add(body);

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 5), beakMat);
    beak.rotateX(-Math.PI / 2);
    beak.position.z = -0.75;
    group.add(beak);

    const wingGeo = new THREE.BoxGeometry(1.4, 0.06, 0.45);
    const wingL = new THREE.Mesh(wingGeo, birdMat);
    wingL.position.set(-0.7, 0.1, 0);
    const wingR = new THREE.Mesh(wingGeo, birdMat);
    wingR.position.set(0.7, 0.1, 0);
    group.add(wingL, wingR);

    const pos = this._randomXZ(15, 135);
    const y = WATER_SURFACE_Y + 4.5 + Math.random() * 8.0;
    group.position.set(pos.x, y, pos.z);

    this.scene.add(group);
    this.preyList.push({
      type: 'seagull',
      name: 'Hải Âu Không Trung',
      mesh: group,
      wingL,
      wingR,
      baseY: y,
      radius: 2.4,
      speed: 8.8,
      yaw: Math.random() * Math.PI * 2,
      pitch: 0,
      phase: Math.random() * 10,
      minStage: 1,
      score: 360,
      hpRestore: 45,
      xp: 75,
      frenzy: 50,
      radarType: 'prey'
    });
  }

  _spawnSeaMine() {
    const group = new THREE.Group();
    const mineMat = new THREE.MeshStandardMaterial({
      color: 0x1c252c,
      metalness: 0.78,
      roughness: 0.32
    });
    const spikeMat = new THREE.MeshStandardMaterial({
      color: 0xff2e63,
      emissive: 0xff0033,
      emissiveIntensity: 0.6
    });

    const sphere = new THREE.Mesh(new THREE.IcosahedronGeometry(1.55, 1), mineMat);
    group.add(sphere);

    const spikeGeo = new THREE.ConeGeometry(0.22, 0.85, 6);
    const dirs = [
      [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
      [0.7, 0.7, 0], [-0.7, 0.7, 0], [0, 0.7, 0.7], [0, 0.7, -0.7]
    ];
    dirs.forEach(([dx, dy, dz]) => {
      const spike = new THREE.Mesh(spikeGeo, spikeMat);
      const v = new THREE.Vector3(dx, dy, dz).normalize();
      spike.position.copy(v).multiplyScalar(1.65);
      spike.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v);
      group.add(spike);
    });

    const pos = this._randomXZ(26, 175);
    const baseY = OCEAN_FLOOR_Y + 10 + Math.random() * 24;
    group.position.set(pos.x, baseY, pos.z);

    const chainHeight = baseY - OCEAN_FLOOR_Y;
    const chainGeo = new THREE.CylinderGeometry(0.08, 0.08, chainHeight, 6);
    const chain = new THREE.Mesh(chainGeo, mineMat);
    chain.position.y = -chainHeight / 2;
    group.add(chain);

    this.scene.add(group);
    this.mines.push({
      mesh: group,
      baseY,
      phase: Math.random() * Math.PI * 2,
      radius: 2.2
    });
  }

  update(dt, shark) {
    const sharkPos = shark.position;
    const animCullDistSq = 140 * 140;

    for (let i = 0; i < this.preyList.length; i++) {
      const p = this.preyList[i];
      p.phase += dt * 7.0;

      const dx = p.mesh.position.x - sharkPos.x;
      const dy = p.mesh.position.y - sharkPos.y;
      const dz = p.mesh.position.z - sharkPos.z;
      const distSq = dx * dx + dy * dy + dz * dz;

      let speedMult = 1.0;

      // Balanced flee behavior: prey reacts within 24m with a fair burst so chases feel exciting
      if (p.type !== 'boat' && p.type !== 'seagull' && p.type !== 'sub' && distSq < 24 * 24) {
        const fleeYaw = Math.atan2(-dx, -dz);
        p.yaw = THREE.MathUtils.lerp(p.yaw, fleeYaw, dt * 4.2);
        speedMult = p.type === 'squid' ? 1.55 : 1.42;
      } else {
        p.yaw += Math.sin(p.phase * 0.25) * 0.45 * dt;
      }

      const moveSpeed = p.speed * speedMult;
      p.mesh.position.x += -Math.sin(p.yaw) * moveSpeed * dt;
      p.mesh.position.z += -Math.cos(p.yaw) * moveSpeed * dt;

      if (p.type === 'boat') {
        p.mesh.position.y = WATER_SURFACE_Y + Math.sin(p.phase * 0.4) * 0.35;
        p.mesh.rotation.z = Math.sin(p.phase * 0.35) * 0.06;
      } else if (p.type === 'seagull') {
        p.mesh.position.y = p.baseY + Math.sin(p.phase * 0.5) * 1.1;
        if (distSq < animCullDistSq && p.wingL && p.wingR) {
          const flap = Math.sin(p.phase * 2.2) * 0.55;
          p.wingL.rotation.z = flap;
          p.wingR.rotation.z = -flap;
        }
      } else if (p.isSurfaceSwimmer) {
        p.mesh.position.y = WATER_SURFACE_Y - 0.65 + Math.sin(p.phase * 0.6) * 0.2;
      } else {
        p.mesh.position.y += Math.sin(p.phase * 0.35) * 1.2 * dt;
        p.mesh.position.y = THREE.MathUtils.clamp(
          p.mesh.position.y,
          OCEAN_FLOOR_Y + 3.5,
          WATER_SURFACE_Y - 2.0
        );
      }

      const rSq = p.mesh.position.x * p.mesh.position.x + p.mesh.position.z * p.mesh.position.z;
      if (rSq > 185 * 185) {
        p.yaw += Math.PI * 0.85;
      }

      p.mesh.rotation.y = p.yaw;

      // Distance-culled limb/fin animations
      if (distSq < animCullDistSq) {
        if (p.tail) p.tail.rotation.y = Math.sin(p.phase * 1.8) * 0.42;
        if (p.flipL && p.flipR) {
          const f = Math.sin(p.phase) * 0.38;
          p.flipL.rotation.z = f;
          p.flipR.rotation.z = -f;
        }
        if (p.legL && p.legR) {
          const k = Math.sin(p.phase * 1.5) * 0.45;
          p.legL.rotation.x = k;
          p.legR.rotation.x = -k;
        }
      }
    }

    for (let i = 0; i < this.mines.length; i++) {
      const m = this.mines[i];
      m.phase += dt * 1.8;
      m.mesh.position.y = m.baseY + Math.sin(m.phase) * 0.65;
      m.mesh.rotation.y += dt * 0.35;
    }

    // Update pooled particles in O(1) swap-pop
    for (let i = this.activeParticles.length - 1; i >= 0; i--) {
      const pt = this.activeParticles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        pt.mesh.visible = false;
        pt.inUse = false;
        const lastIdx = this.activeParticles.length - 1;
        this.activeParticles[i] = this.activeParticles[lastIdx];
        this.activeParticles.pop();
        continue;
      }
      pt.mesh.position.addScaledVector(pt.vel, dt);
      pt.vel.multiplyScalar(0.92);
      pt.mesh.scale.multiplyScalar(0.96);
    }

    // Update pooled shockwave / splash rings
    for (let i = this.activeRings.length - 1; i >= 0; i--) {
      const r = this.activeRings[i];
      r.life -= dt;
      if (r.life <= 0) {
        r.mesh.visible = false;
        r.inUse = false;
        const lastIdx = this.activeRings.length - 1;
        this.activeRings[i] = this.activeRings[lastIdx];
        this.activeRings.pop();
        continue;
      }
      const progress = 1.0 - r.life / r.maxLife;
      const scale = 0.5 + progress * r.maxScale;
      r.mesh.scale.setScalar(scale);
      r.mat.opacity = (1.0 - progress) * 0.78;
    }
  }
}
