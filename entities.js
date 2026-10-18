import * as THREE from 'three';
import { WATER_SURFACE_Y, OCEAN_FLOOR_Y } from './shark.js';

export class EcosystemManager {
  constructor(scene) {
    this.scene = scene;
    this.preyList = [];
    this.mines = [];
    this.particles = [];

    this._initSharedAssets();
    this.spawnInitialEcosystem();
  }

  _initSharedAssets() {
    this.fishColors = [0x00f5d4, 0xffbe0b, 0xff5e5b, 0x3a86ff, 0xfb5607, 0x72efdd];
    this.bloodMat = new THREE.MeshBasicMaterial({
      color: 0xd90429,
      transparent: true,
      opacity: 0.88
    });
    this.splashMat = new THREE.MeshBasicMaterial({
      color: 0xdff8ff,
      transparent: true,
      opacity: 0.88
    });
    this.bubbleMat = new THREE.MeshBasicMaterial({
      color: 0xa8f5ff,
      transparent: true,
      opacity: 0.65
    });
    this.particleGeo = new THREE.DodecahedronGeometry(0.28, 0);
    this.bubbleGeo = new THREE.SphereGeometry(0.16, 6, 6);
  }

  spawnInitialEcosystem() {
    this.preyList.forEach((p) => this.scene.remove(p.mesh));
    this.mines.forEach((m) => this.scene.remove(m.mesh));
    this.preyList = [];
    this.mines = [];

    // 1. 52 Tropical Fish
    for (let i = 0; i < 52; i++) this._spawnFish();
    // 2. 14 Sea Turtles
    for (let i = 0; i < 14; i++) this._spawnTurtle();
    // 3. 12 Divers & Surface Swimmers
    for (let i = 0; i < 12; i++) this._spawnDiver(i < 6);
    // 4. 6 Patrol Boats
    for (let i = 0; i < 6; i++) this._spawnBoat();
    // 5. 8 Sky Seagulls
    for (let i = 0; i < 8; i++) this._spawnSeagull();
    // 6. 2 Golden Treasure Submarines (High-value Boss Targets!)
    for (let i = 0; i < 2; i++) this._spawnGoldenSub();
    // 7. 16 Naval Sea Mines
    for (let i = 0; i < 16; i++) this._spawnSeaMine();
  }

  _randomXZ(minDist = 18, maxDist = 175) {
    const angle = Math.random() * Math.PI * 2;
    const r = minDist + Math.random() * (maxDist - minDist);
    return { x: Math.cos(angle) * r, z: Math.sin(angle) * r };
  }

  _spawnFish(nearPos = null) {
    const group = new THREE.Group();
    const color = this.fishColors[Math.floor(Math.random() * this.fishColors.length)];
    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.18,
      roughness: 0.3,
      metalness: 0.2
    });

    const size = 0.68 + Math.random() * 0.65;
    const bodyGeo = new THREE.ConeGeometry(0.38 * size, 1.35 * size, 8);
    bodyGeo.rotateX(-Math.PI / 2);
    bodyGeo.scale(0.65, 1.0, 1.0);
    const body = new THREE.Mesh(bodyGeo, mat);
    group.add(body);

    const tailGeo = new THREE.ConeGeometry(0.32 * size, 0.55 * size, 3);
    tailGeo.rotateX(Math.PI / 2);
    tailGeo.scale(0.3, 1.0, 1.0);
    const tail = new THREE.Mesh(tailGeo, mat);
    tail.position.z = 0.72 * size;
    group.add(tail);

    const pos = nearPos || this._randomXZ(10, 165);
    const y = OCEAN_FLOOR_Y + 4 + Math.random() * (WATER_SURFACE_Y - OCEAN_FLOOR_Y - 7);
    group.position.set(pos.x, y, pos.z);

    this.scene.add(group);
    this.preyList.push({
      type: 'fish',
      name: 'Cá Nhiệt Đới',
      mesh: group,
      tail,
      radius: 1.4 * size,
      speed: 6.5 + Math.random() * 3.5,
      yaw: Math.random() * Math.PI * 2,
      pitch: 0,
      phase: Math.random() * 10,
      minStage: 1,
      score: 35,
      hpRestore: 12,
      xp: 18,
      frenzy: 18,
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
      radius: 1.9,
      speed: 5.0,
      yaw: Math.random() * Math.PI * 2,
      pitch: 0,
      phase: Math.random() * 10,
      minStage: 1,
      score: 80,
      hpRestore: 24,
      xp: 34,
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
      radius: 2.1,
      speed: 5.8,
      yaw: Math.random() * Math.PI * 2,
      pitch: 0,
      phase: Math.random() * 10,
      minStage: 1,
      score: 160,
      hpRestore: 36,
      xp: 50,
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
      radius: 4.5,
      speed: 4.2,
      yaw: Math.random() * Math.PI * 2,
      pitch: 0,
      phase: Math.random() * 10,
      minStage: 2,
      score: 400,
      hpRestore: 65,
      xp: 100,
      frenzy: 55,
      radarType: 'human'
    });
  }

  _spawnGoldenSub() {
    const group = new THREE.Group();
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      emissive: 0xff9f1c,
      emissiveIntensity: 0.55,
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
      name: '👑 Tàu Ngầm Hoàng Kim (SIÊU BOSS)',
      mesh: group,
      radius: 4.2,
      speed: 6.0,
      yaw: Math.random() * Math.PI * 2,
      pitch: 0,
      phase: Math.random() * 10,
      minStage: 2,
      score: 650,
      hpRestore: 90,
      xp: 140,
      frenzy: 80,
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
      name: 'Hải Âu Không Trung (BREACH BONUS!)',
      mesh: group,
      wingL,
      wingR,
      baseY: y,
      radius: 2.3,
      speed: 9.0,
      yaw: Math.random() * Math.PI * 2,
      pitch: 0,
      phase: Math.random() * 10,
      minStage: 1,
      score: 350,
      hpRestore: 45,
      xp: 70,
      frenzy: 50,
      radarType: 'prey'
    });
  }

  _spawnSeaMine() {
    const group = new THREE.Group();
    const mineMat = new THREE.MeshStandardMaterial({
      color: 0x222831,
      metalness: 0.75,
      roughness: 0.35
    });
    const spikeMat = new THREE.MeshStandardMaterial({
      color: 0xff2e63,
      emissive: 0xff0033,
      emissiveIntensity: 0.55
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

  spawnBloodBurst(position, count = 20, isSplash = false) {
    const mat = isSplash ? this.splashMat : this.bloodMat;
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.particleGeo, mat);
      mesh.position.copy(position);
      const scale = 0.6 + Math.random() * 1.3;
      mesh.scale.setScalar(scale);

      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.3) * 14,
        (Math.random() - 0.5) * 14
      );

      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel,
        life: 0.75 + Math.random() * 0.45
      });
    }
  }

  spawnWakeBubble(position, scale = 1.0) {
    if (this.particles.length > 140) return;
    const mesh = new THREE.Mesh(this.bubbleGeo, this.bubbleMat);
    mesh.position.set(
      position.x + (Math.random() - 0.5) * 1.2 * scale,
      position.y + (Math.random() - 0.5) * 0.8 * scale,
      position.z + (Math.random() - 0.5) * 1.2 * scale
    );
    mesh.scale.setScalar((0.7 + Math.random() * 1.1) * scale);
    this.scene.add(mesh);
    this.particles.push({
      mesh,
      vel: new THREE.Vector3((Math.random() - 0.5) * 2, 2.5 + Math.random() * 2, (Math.random() - 0.5) * 2),
      life: 0.45 + Math.random() * 0.35
    });
  }

  respawnPrey(type) {
    if (type === 'fish') this._spawnFish();
    else if (type === 'turtle') this._spawnTurtle();
    else if (type === 'human') this._spawnDiver(Math.random() < 0.5);
    else if (type === 'boat') this._spawnBoat();
    else if (type === 'seagull') this._spawnSeagull();
    else if (type === 'sub') this._spawnGoldenSub();
  }

  update(dt, shark) {
    const sharkPos = shark.position;

    for (let i = 0; i < this.preyList.length; i++) {
      const p = this.preyList[i];
      p.phase += dt * 7.0;

      const dx = p.mesh.position.x - sharkPos.x;
      const dy = p.mesh.position.y - sharkPos.y;
      const dz = p.mesh.position.z - sharkPos.z;
      const distSq = dx * dx + dy * dy + dz * dz;

      let speedMult = 1.0;

      if (p.type !== 'boat' && p.type !== 'seagull' && p.type !== 'sub' && distSq < 28 * 28) {
        const fleeYaw = Math.atan2(-dx, -dz);
        p.yaw = THREE.MathUtils.lerp(p.yaw, fleeYaw, dt * 5.0);
        speedMult = 1.65;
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
        if (p.wingL && p.wingR) {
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

    for (let i = 0; i < this.mines.length; i++) {
      const m = this.mines[i];
      m.phase += dt * 1.8;
      m.mesh.position.y = m.baseY + Math.sin(m.phase) * 0.65;
      m.mesh.rotation.y += dt * 0.35;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.scene.remove(pt.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      pt.mesh.position.addScaledVector(pt.vel, dt);
      pt.vel.multiplyScalar(0.92);
      pt.mesh.scale.multiplyScalar(0.96);
    }
  }
}
