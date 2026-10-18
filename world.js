import * as THREE from 'three';
import { WATER_SURFACE_Y, OCEAN_FLOOR_Y } from './shark.js';

export class OceanWorld {
  constructor(scene) {
    this.scene = scene;
    this.kelpStalks = [];
    this.godRays = [];
    this.jellyfish = [];
    this.time = 0;
    this.causticsUniforms = { uTime: { value: 0 } };

    this._setupLighting();
    this._buildSkyAndIslands();
    this._buildWaterSurface();
    this._buildSeabedWithCaustics();
    this._buildCoralAndRocks();
    this._buildKelpForest();
    this._buildShipwreck();
    this._buildBioluminescentJellies();
    this._buildGodRays();
    this._buildMarineParticles();
  }

  _setupLighting() {
    const ambient = new THREE.AmbientLight(0x226b99, 1.45);
    this.scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0x7aefff, 0x041524, 1.55);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xd4f8ff, 2.4);
    sun.position.set(60, 110, -45);
    this.scene.add(sun);
  }

  _buildSkyAndIslands() {
    // Glowing Sun Disk in the sky for Breach jumps
    const sunGeo = new THREE.SphereGeometry(14, 16, 16);
    const sunMat = new THREE.MeshBasicMaterial({
      color: 0xfff3b0,
      fog: false
    });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.position.set(120, 145, -160);
    this.scene.add(sunMesh);

    // Distant Tropical Islands on the water surface
    const sandMat = new THREE.MeshStandardMaterial({ color: 0xe9c46a, roughness: 0.85 });
    const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x6c462b, roughness: 0.9 });
    const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x2a9d8f, roughness: 0.6 });

    const islandCoords = [
      [135, -125, 22],
      [-145, -110, 18],
      [150, 115, 25]
    ];

    islandCoords.forEach(([ix, iz, rad]) => {
      const islandGroup = new THREE.Group();
      islandGroup.position.set(ix, WATER_SURFACE_Y - 1.2, iz);

      const moundGeo = new THREE.ConeGeometry(rad, 9, 12);
      const mound = new THREE.Mesh(moundGeo, sandMat);
      mound.position.y = 2.5;
      islandGroup.add(mound);

      for (let p = 0; p < 3; p++) {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, 8.5, 6), palmTrunkMat);
        trunk.position.set((p - 1) * 4, 8, (p % 2) * 3);
        trunk.rotation.z = (p - 1) * 0.18;
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6, 0), palmLeafMat);
        crown.scale.set(1.4, 0.5, 1.4);
        crown.position.y = 4.2;
        trunk.add(crown);
        islandGroup.add(trunk);
      }

      this.scene.add(islandGroup);
    });
  }

  _buildWaterSurface() {
    const geo = new THREE.PlaneGeometry(520, 520, 64, 64);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    this.waterBaseY = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      this.waterBaseY[i] = pos.getY(i);
    }

    const mat = new THREE.MeshPhysicalMaterial({
      color: 0x00c3ff,
      emissive: 0x004466,
      emissiveIntensity: 0.45,
      roughness: 0.12,
      metalness: 0.15,
      transparent: true,
      opacity: 0.54,
      side: THREE.DoubleSide
    });

    this.waterMesh = new THREE.Mesh(geo, mat);
    this.waterMesh.position.y = WATER_SURFACE_Y;
    this.scene.add(this.waterMesh);
  }

  _buildSeabedWithCaustics() {
    const geo = new THREE.PlaneGeometry(520, 520, 80, 80);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = [];
    const cSand = new THREE.Color(0x1b526c);
    const cRidge = new THREE.Color(0x2b7a94);
    const cDeep = new THREE.Color(0x081e30);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h =
        Math.sin(x * 0.03) * Math.cos(z * 0.03) * 4.0 +
        Math.sin(x * 0.08 + z * 0.06) * 1.5;
      pos.setY(i, h);

      const t = THREE.MathUtils.clamp((h + 5.5) / 11, 0, 1);
      const col = cDeep.clone().lerp(cSand, t).lerp(cRidge, Math.max(0, t - 0.45) * 2);
      colors.push(col.r, col.g, col.b);
    }

    geo.computeVertexNormals();
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.85,
      metalness: 0.05
    });

    // Inject lightweight procedural GLSL Caustics pattern onto the seabed!
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.causticsUniforms.uTime;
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
          vec2 uv = vWorldPos.xz * 0.11;
          float c1 = sin(uv.x * 3.2 + uTime * 1.8 + cos(uv.y * 2.7 + uTime * 1.4));
          float c2 = cos(uv.y * 3.5 - uTime * 1.5 + sin(uv.x * 2.9 - uTime * 1.9));
          float caustic = pow(max(0.0, (c1 * c2)), 2.0) * 0.38;
          gl_FragColor.rgb += vec3(0.1, 0.78, 0.95) * caustic;
          #include <dithering_fragment>
          `
        );
    };

    const seabed = new THREE.Mesh(geo, mat);
    seabed.position.y = OCEAN_FLOOR_Y;
    this.scene.add(seabed);
  }

  _buildCoralAndRocks() {
    const rockGeo = new THREE.DodecahedronGeometry(1, 1);
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0x16384c,
      roughness: 0.85,
      flatShading: true
    });

    const coralColors = [0xff2a85, 0xff8552, 0x00f5d4, 0xfee440, 0x9b5de5, 0x00bbf9];
    const coralMats = coralColors.map(
      (c) =>
        new THREE.MeshStandardMaterial({
          color: c,
          emissive: c,
          emissiveIntensity: 0.35,
          roughness: 0.45,
          flatShading: true
        })
    );

    const group = new THREE.Group();
    for (let i = 0; i < 105; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 12 + Math.random() * 190;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      const rock = new THREE.Mesh(rockGeo, rockMat);
      const sx = 2.0 + Math.random() * 5.5;
      const sy = 1.5 + Math.random() * 6.5;
      const sz = 2.0 + Math.random() * 5.5;
      rock.scale.set(sx, sy, sz);
      rock.position.set(x, OCEAN_FLOOR_Y + sy * 0.4, z);
      rock.rotation.set(Math.random(), Math.random(), Math.random());
      group.add(rock);

      if (Math.random() < 0.72) {
        const cMat = coralMats[i % coralMats.length];
        const coralGeo =
          i % 2 === 0
            ? new THREE.IcosahedronGeometry(1.15, 0)
            : new THREE.ConeGeometry(0.95, 3.0, 6);
        const coral = new THREE.Mesh(coralGeo, cMat);
        coral.position.set(
          x + (Math.random() - 0.5) * 2,
          OCEAN_FLOOR_Y + sy * 0.75 + 0.8,
          z + (Math.random() - 0.5) * 2
        );
        coral.scale.setScalar(0.85 + Math.random() * 1.45);
        group.add(coral);
      }
    }
    this.scene.add(group);
  }

  _buildBioluminescentJellies() {
    const jellyColors = [0xff007f, 0x00f5d4, 0xc77dff];
    for (let i = 0; i < 16; i++) {
      const col = jellyColors[i % jellyColors.length];
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.75,
        transparent: true,
        opacity: 0.75
      });
      const bellGeo = new THREE.SphereGeometry(0.9, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.65);
      const bell = new THREE.Mesh(bellGeo, mat);
      bell.position.set(
        (Math.random() - 0.5) * 280,
        OCEAN_FLOOR_Y + 8 + Math.random() * 28,
        (Math.random() - 0.5) * 280
      );
      bell.userData.baseY = bell.position.y;
      bell.userData.phase = Math.random() * Math.PI * 2;
      this.scene.add(bell);
      this.jellyfish.push(bell);
    }
  }

  _buildKelpForest() {
    const kelpMat = new THREE.MeshStandardMaterial({
      color: 0x1b9965,
      emissive: 0x073b25,
      emissiveIntensity: 0.3,
      roughness: 0.55
    });
    const segGeo = new THREE.CylinderGeometry(0.18, 0.28, 9.5, 6);
    segGeo.translate(0, 4.75, 0);

    for (let i = 0; i < 70; i++) {
      const x = (Math.random() - 0.5) * 340;
      const z = (Math.random() - 0.5) * 340;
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
      color: 0x4a2f1d,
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
      color: 0x72efdd,
      transparent: true,
      opacity: 0.06,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    for (let i = 0; i < 20; i++) {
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
    const count = 950;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 260;
      positions[i * 3 + 1] = OCEAN_FLOOR_Y + Math.random() * (WATER_SURFACE_Y - OCEAN_FLOOR_Y);
      positions[i * 3 + 2] = (Math.random() - 0.5) * 260;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: 0xa8f5ff,
      size: 0.48,
      transparent: true,
      opacity: 0.6
    });

    this.marineSnow = new THREE.Points(geo, mat);
    this.scene.add(this.marineSnow);
  }

  update(dt, sharkPos) {
    this.time += dt;
    this.causticsUniforms.uTime.value = this.time;

    const pos = this.waterMesh.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const wave =
        Math.sin(x * 0.06 + this.time * 2.1) * 0.48 +
        Math.cos(z * 0.05 + this.time * 1.7) * 0.48;
      pos.setY(i, this.waterBaseY[i] + wave);
    }
    pos.needsUpdate = true;

    for (let i = 0; i < this.kelpStalks.length; i++) {
      const k = this.kelpStalks[i];
      k.rotation.z = Math.sin(this.time * 1.5 + k.userData.phase) * 0.18;
      k.rotation.x = Math.cos(this.time * 1.2 + k.userData.phase) * 0.12;
    }

    for (let i = 0; i < this.jellyfish.length; i++) {
      const j = this.jellyfish[i];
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
      let y = snowPos.getY(i) + dt * 1.3;
      if (y > WATER_SURFACE_Y) y = OCEAN_FLOOR_Y + 1;
      snowPos.setY(i, y);

      let x = snowPos.getX(i);
      let z = snowPos.getZ(i);
      if (x - sharkPos.x > 130) snowPos.setX(i, x - 260);
      else if (sharkPos.x - x > 130) snowPos.setX(i, x + 260);

      if (z - sharkPos.z > 130) snowPos.setZ(i, z - 260);
      else if (sharkPos.z - z > 130) snowPos.setZ(i, z + 260);
    }
    snowPos.needsUpdate = true;
  }
}
