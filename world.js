import * as THREE from 'three';
import { WATER_SURFACE_Y, OCEAN_FLOOR_Y } from './shark.js';

export class OceanWorld {
  constructor(scene) {
    this.scene = scene;
    this.kelpStalks = [];
    this.godRays = [];
    this.jellyfish = [];
    this.time = 0;
    this.sharedUniforms = {
      uTime: { value: 0 }
    };

    this._setupLighting();
    this._buildSkyAndIslands();
    this._buildWaterSurface();
    this._buildSeabedWithCaustics();
    this._buildInstancedCoralAndRocks();
    this._buildKelpForest();
    this._buildShipwreck();
    this._buildBioluminescentJellies();
    this._buildGodRays();
    this._buildMarineParticles();
  }

  _setupLighting() {
    const ambient = new THREE.AmbientLight(0x1f6690, 1.48);
    this.scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0x7aefff, 0x031322, 1.62);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xd8f8ff, 2.45);
    sun.position.set(60, 115, -45);
    this.scene.add(sun);
  }

  _buildSkyAndIslands() {
    const sunGeo = new THREE.SphereGeometry(14, 16, 16);
    const sunMat = new THREE.MeshBasicMaterial({
      color: 0xffe89e,
      fog: false
    });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.position.set(120, 145, -160);
    this.scene.add(sunMesh);

    const sandMat = new THREE.MeshStandardMaterial({ color: 0xd9b26f, roughness: 0.85 });
    const basaltMat = new THREE.MeshStandardMaterial({ color: 0x1e3240, roughness: 0.9, flatShading: true });
    const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
    const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x1f8a70, roughness: 0.6 });

    const moundGeo = new THREE.ConeGeometry(1, 9, 12);
    const cliffGeo = new THREE.DodecahedronGeometry(1, 0);
    const trunkGeo = new THREE.CylinderGeometry(0.3, 0.5, 8.5, 6);
    const crownGeo = new THREE.DodecahedronGeometry(2.6, 0);
    crownGeo.scale(1.4, 0.5, 1.4);

    const islandCoords = [
      [135, -125, 22],
      [-145, -110, 18],
      [150, 115, 25],
      [-130, 130, 20]
    ];

    islandCoords.forEach(([ix, iz, rad]) => {
      const islandGroup = new THREE.Group();
      islandGroup.position.set(ix, WATER_SURFACE_Y - 1.2, iz);

      const mound = new THREE.Mesh(moundGeo, sandMat);
      mound.scale.set(rad, 1, rad);
      mound.position.y = 2.5;
      islandGroup.add(mound);

      const cliff = new THREE.Mesh(cliffGeo, basaltMat);
      cliff.scale.set(rad * 0.45, 7.5, rad * 0.42);
      cliff.position.set(rad * 0.2, 4.5, -rad * 0.15);
      islandGroup.add(cliff);

      for (let p = 0; p < 3; p++) {
        const trunk = new THREE.Mesh(trunkGeo, palmTrunkMat);
        trunk.position.set((p - 1) * 4, 8, (p % 2) * 3);
        trunk.rotation.z = (p - 1) * 0.18;
        const crown = new THREE.Mesh(crownGeo, palmLeafMat);
        crown.position.y = 4.2;
        trunk.add(crown);
        islandGroup.add(trunk);
      }

      this.scene.add(islandGroup);
    });
  }

  _buildWaterSurface() {
    // GPU-driven animated ocean wave surface with foam crests (zero CPU per-vertex loop!)
    const geo = new THREE.PlaneGeometry(520, 520, 72, 72);
    geo.rotateX(-Math.PI / 2);

    const mat = new THREE.MeshPhysicalMaterial({
      color: 0x00b8e6,
      emissive: 0x003b5c,
      emissiveIntensity: 0.48,
      roughness: 0.14,
      metalness: 0.18,
      transparent: true,
      opacity: 0.56,
      side: THREE.DoubleSide
    });

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.sharedUniforms.uTime;
      shader.vertexShader =
        'uniform float uTime;\nvarying float vWaveHeight;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
          #include <begin_vertex>
          float w1 = sin(transformed.x * 0.055 + uTime * 2.1) * 0.52;
          float w2 = cos(transformed.z * 0.048 + uTime * 1.7) * 0.48;
          float w3 = sin((transformed.x + transformed.z) * 0.09 - uTime * 2.8) * 0.22;
          float waveH = w1 + w2 + w3;
          transformed.y += waveH;
          vWaveHeight = waveH;
          `
        );
      shader.fragmentShader =
        'varying float vWaveHeight;\n' +
        shader.fragmentShader.replace(
          '#include <dithering_fragment>',
          `
          float foam = smoothstep(0.55, 1.05, vWaveHeight);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.72, 0.98, 1.0), foam * 0.42);
          #include <dithering_fragment>
          `
        );
    };

    this.waterMesh = new THREE.Mesh(geo, mat);
    this.waterMesh.position.y = WATER_SURFACE_Y;
    this.scene.add(this.waterMesh);
  }

  _buildSeabedWithCaustics() {
    const geo = new THREE.PlaneGeometry(520, 520, 84, 84);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = [];
    const cSand = new THREE.Color(0x14455c);
    const cRidge = new THREE.Color(0x1f6e88);
    const cDeep = new THREE.Color(0x051624);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h =
        Math.sin(x * 0.03) * Math.cos(z * 0.03) * 4.2 +
        Math.sin(x * 0.08 + z * 0.06) * 1.6;
      pos.setY(i, h);

      const t = THREE.MathUtils.clamp((h + 5.8) / 11.6, 0, 1);
      const col = cDeep.clone().lerp(cSand, t).lerp(cRidge, Math.max(0, t - 0.45) * 2);
      colors.push(col.r, col.g, col.b);
    }

    geo.computeVertexNormals();
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.84,
      metalness: 0.06
    });

    // Multi-layered GLSL Caustics network on the seabed
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.sharedUniforms.uTime;
      shader.vertexShader =
        'varying vec3 vWorldPos;\n' +
        shader.vertexShader.replace(
          '#include <worldpos_vertex>',
          '#include <worldpos_vertex>\nvWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;'
        );
      shader.fragmentShader =
        'uniform float uTime;\nvarying vec3 vWorldPos;\n' +
        shader.fragmentShader.replace(
          '#include <dithering_fragment>',
          `
          vec2 uv = vWorldPos.xz * 0.105;
          float c1 = sin(uv.x * 3.1 + uTime * 1.7 + cos(uv.y * 2.6 + uTime * 1.3));
          float c2 = cos(uv.y * 3.4 - uTime * 1.4 + sin(uv.x * 2.8 - uTime * 1.8));
          float c3 = sin((uv.x - uv.y) * 4.2 + uTime * 2.2);
          float net = pow(max(0.0, c1 * c2), 2.0) * 0.36 + pow(max(0.0, c2 * c3), 3.0) * 0.22;
          float radialFade = 1.0 - smoothstep(90.0, 240.0, length(vWorldPos.xz));
          gl_FragColor.rgb += vec3(0.06, 0.85, 0.92) * net * radialFade;
          #include <dithering_fragment>
          `
        );
    };

    const seabed = new THREE.Mesh(geo, mat);
    seabed.position.y = OCEAN_FLOOR_Y;
    this.scene.add(seabed);
  }

  _buildInstancedCoralAndRocks() {
    // Hardware-instanced seabed rocks & bioluminescent corals (3 draw calls instead of 180!)
    const rockCount = 110;
    const rockGeo = new THREE.DodecahedronGeometry(1, 1);
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0x133246,
      roughness: 0.86,
      flatShading: true
    });
    const rockInstanced = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);

    const coralCount = 80;
    const coralGeo = new THREE.IcosahedronGeometry(1.15, 0);
    const coralMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x00d4b2,
      emissiveIntensity: 0.28,
      roughness: 0.42,
      flatShading: true
    });
    const coralInstanced = new THREE.InstancedMesh(coralGeo, coralMat, coralCount);

    const coralPalette = [
      new THREE.Color(0x00f5d4),
      new THREE.Color(0xff5e5b),
      new THREE.Color(0xffbe0b),
      new THREE.Color(0x00bbf9),
      new THREE.Color(0xff2a85)
    ];

    const dummy = new THREE.Object3D();
    let cIdx = 0;

    for (let i = 0; i < rockCount; i++) {
      const angle = (i / rockCount) * Math.PI * 2 + Math.random() * 0.3;
      const radius = 14 + Math.random() * 188;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      const sx = 2.0 + Math.random() * 5.2;
      const sy = 1.5 + Math.random() * 6.2;
      const sz = 2.0 + Math.random() * 5.2;

      dummy.position.set(x, OCEAN_FLOOR_Y + sy * 0.38, z);
      dummy.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      rockInstanced.setMatrixAt(i, dummy.matrix);

      if (cIdx < coralCount && Math.random() < 0.78) {
        const cScale = 0.85 + Math.random() * 1.45;
        dummy.position.set(
          x + (Math.random() - 0.5) * 2.2,
          OCEAN_FLOOR_Y + sy * 0.72 + 0.8,
          z + (Math.random() - 0.5) * 2.2
        );
        dummy.rotation.set(Math.random(), Math.random(), Math.random());
        dummy.scale.setScalar(cScale);
        dummy.updateMatrix();
        coralInstanced.setMatrixAt(cIdx, dummy.matrix);
        coralInstanced.setColorAt(cIdx, coralPalette[cIdx % coralPalette.length]);
        cIdx++;
      }
    }

    coralInstanced.count = cIdx;
    rockInstanced.instanceMatrix.needsUpdate = true;
    coralInstanced.instanceMatrix.needsUpdate = true;
    if (coralInstanced.instanceColor) coralInstanced.instanceColor.needsUpdate = true;

    this.scene.add(rockInstanced);
    this.scene.add(coralInstanced);
  }

  _buildBioluminescentJellies() {
    const jellyColors = [0x00f5d4, 0xff2a85, 0x38ef7d, 0x00bbf9];
    const bellGeo = new THREE.SphereGeometry(0.92, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.65);
    const tentacleGeo = new THREE.CylinderGeometry(0.03, 0.01, 1.8, 5);
    tentacleGeo.translate(0, -0.9, 0);

    for (let i = 0; i < 16; i++) {
      const col = jellyColors[i % jellyColors.length];
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.78,
        transparent: true,
        opacity: 0.76
      });

      const group = new THREE.Group();
      const bell = new THREE.Mesh(bellGeo, mat);
      group.add(bell);

      for (let t = 0; t < 3; t++) {
        const tentacle = new THREE.Mesh(tentacleGeo, mat);
        const a = (t / 3) * Math.PI * 2;
        tentacle.position.set(Math.cos(a) * 0.35, -0.1, Math.sin(a) * 0.35);
        group.add(tentacle);
      }

      group.position.set(
        (Math.random() - 0.5) * 270,
        OCEAN_FLOOR_Y + 8 + Math.random() * 28,
        (Math.random() - 0.5) * 270
      );
      group.userData.baseY = group.position.y;
      group.userData.phase = Math.random() * Math.PI * 2;
      this.scene.add(group);
      this.jellyfish.push(group);
    }
  }

  _buildKelpForest() {
    const kelpMat = new THREE.MeshStandardMaterial({
      color: 0x168f5c,
      emissive: 0x063822,
      emissiveIntensity: 0.32,
      roughness: 0.55
    });
    const segGeo = new THREE.CylinderGeometry(0.18, 0.28, 9.5, 6);
    segGeo.translate(0, 4.75, 0);

    for (let i = 0; i < 64; i++) {
      const x = (Math.random() - 0.5) * 330;
      const z = (Math.random() - 0.5) * 330;
      const stalk = new THREE.Mesh(segGeo, kelpMat);
      const scaleY = 0.8 + Math.random() * 1.7;
      stalk.scale.set(1, scaleY, 1);
      stalk.position.set(x, OCEAN_FLOOR_Y - 0.5, z);
      stalk.userData.phase = Math.random() * Math.PI * 2;
      this.scene.add(stalk);
      this.kelpStalks.push(stalk);
    }
  }

  _buildShipwreck() {
    const wreck = new THREE.Group();
    wreck.position.set(45, OCEAN_FLOOR_Y + 2.5, -55);
    wreck.rotation.z = 0.28;
    wreck.rotation.y = 0.6;

    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x422a1a,
      roughness: 0.9
    });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(8, 5, 22), woodMat);
    wreck.add(hull);

    const mastGeo = new THREE.CylinderGeometry(0.35, 0.45, 18, 8);
    const mast1 = new THREE.Mesh(mastGeo, woodMat);
    mast1.position.set(0, 9, -4);
    mast1.rotation.z = -0.2;
    const mast2 = new THREE.Mesh(mastGeo, woodMat);
    mast2.position.set(0, 8, 5);
    mast2.rotation.x = 0.35;
    wreck.add(mast1, mast2);

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      emissive: 0xffae00,
      emissiveIntensity: 0.85,
      metalness: 0.8,
      roughness: 0.2
    });
    const chest = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.7, 1.6), goldMat);
    chest.position.set(-7, -1.2, 2);
    wreck.add(chest);

    this.scene.add(wreck);
  }

  _buildGodRays() {
    const rayGeo = new THREE.ConeGeometry(8.5, 50, 12, 1, true);
    const rayMat = new THREE.MeshBasicMaterial({
      color: 0x64f5e2,
      transparent: true,
      opacity: 0.055,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    for (let i = 0; i < 18; i++) {
      const ray = new THREE.Mesh(rayGeo, rayMat);
      ray.position.set(
        (Math.random() - 0.5) * 260,
        WATER_SURFACE_Y - 18,
        (Math.random() - 0.5) * 260
      );
      ray.rotation.z = 0.18;
      ray.rotation.x = -0.1;
      ray.userData.baseX = ray.position.x;
      ray.userData.phase = Math.random() * Math.PI * 2;
      this.scene.add(ray);
      this.godRays.push(ray);
    }
  }

  _buildMarineParticles() {
    const count = 850;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 250;
      positions[i * 3 + 1] = OCEAN_FLOOR_Y + Math.random() * (WATER_SURFACE_Y - OCEAN_FLOOR_Y);
      positions[i * 3 + 2] = (Math.random() - 0.5) * 250;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: 0x9ef5ff,
      size: 0.46,
      transparent: true,
      opacity: 0.58
    });

    this.marineSnow = new THREE.Points(geo, mat);
    this.scene.add(this.marineSnow);
  }

  update(dt, sharkPos) {
    this.time += dt;
    this.sharedUniforms.uTime.value = this.time;

    const cullDistSq = 135 * 135;

    // Distance-culled kelp animation
    for (let i = 0; i < this.kelpStalks.length; i++) {
      const k = this.kelpStalks[i];
      const dx = k.position.x - sharkPos.x;
      const dz = k.position.z - sharkPos.z;
      if (dx * dx + dz * dz > cullDistSq) continue;
      k.rotation.z = Math.sin(this.time * 1.5 + k.userData.phase) * 0.18;
      k.rotation.x = Math.cos(this.time * 1.2 + k.userData.phase) * 0.12;
    }

    // Distance-culled jellyfish animation
    for (let i = 0; i < this.jellyfish.length; i++) {
      const j = this.jellyfish[i];
      const dx = j.position.x - sharkPos.x;
      const dz = j.position.z - sharkPos.z;
      if (dx * dx + dz * dz > cullDistSq) continue;
      const pulse = Math.sin(this.time * 2.8 + j.userData.phase);
      j.position.y = j.userData.baseY + pulse * 0.9;
      j.scale.set(1.0 + pulse * 0.12, 1.0 - pulse * 0.1, 1.0 + pulse * 0.12);
    }

    for (let i = 0; i < this.godRays.length; i++) {
      const r = this.godRays[i];
      r.position.x = r.userData.baseX + Math.sin(this.time * 0.6 + r.userData.phase) * 3.0;
    }

    const snowPos = this.marineSnow.geometry.attributes.position;
    for (let i = 0; i < snowPos.count; i++) {
      let y = snowPos.getY(i) + dt * 1.25;
      if (y > WATER_SURFACE_Y) y = OCEAN_FLOOR_Y + 1;
      snowPos.setY(i, y);

      const x = snowPos.getX(i);
      const z = snowPos.getZ(i);
      if (x - sharkPos.x > 125) snowPos.setX(i, x - 250);
      else if (sharkPos.x - x > 125) snowPos.setX(i, x + 250);

      if (z - sharkPos.z > 125) snowPos.setZ(i, z - 250);
      else if (sharkPos.z - z > 125) snowPos.setZ(i, z + 250);
    }
    snowPos.needsUpdate = true;
  }
}
