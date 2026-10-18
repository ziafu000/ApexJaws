import * as THREE from 'three';
import { SoundSystem } from './audio.js';
import {
  PlayerShark,
  RemoteShark,
  WATER_SURFACE_Y,
  OCEAN_FLOOR_Y,
  EVOLUTION_STAGES,
  SHARK_SKINS
} from './shark.js';
import { OceanWorld } from './world.js';
import { EcosystemManager } from './entities.js';

const BOT_PROFILES = [
  { id: 'bot_1', name: 'Megalodon_VN', skin: 'megalodon', level: 3, scale: 1.75, baseScore: 1120 },
  { id: 'bot_2', name: 'MechaJaws_07', skin: 'mecha', level: 2, scale: 1.35, baseScore: 640 },
  { id: 'bot_3', name: 'NhámBúaĐôngHải', skin: 'hammerhead', level: 2, scale: 1.35, baseScore: 520 },
  { id: 'bot_4', name: 'YêuTinhĐáyVực', skin: 'goblin', level: 1, scale: 1.05, baseScore: 290 },
  { id: 'bot_5', name: 'HỏaNgụcLeviathan', skin: 'magma', level: 4, scale: 2.15, baseScore: 1680 },
  { id: 'bot_6', name: 'BóngMaHadal', skin: 'abyss', level: 2, scale: 1.38, baseScore: 780 }
];

class SharkSimulatorGame {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.sound = new SoundSystem();

    // Pre-allocated scratch vectors for zero-GC frame updates
    this._tmpVec1 = new THREE.Vector3();
    this._tmpVec2 = new THREE.Vector3();
    this._tmpColor = new THREE.Color();

    // Renderer, Scene, Camera
    this.scene = new THREE.Scene();
    this.fogColorUnderwater = new THREE.Color(0x03223a);
    this.fogColorDeep = new THREE.Color(0x010d1a);
    this.fogColorFrenzy = new THREE.Color(0x380512);
    this.fogColorSky = new THREE.Color(0x5cc8ff);

    this.scene.background = this.fogColorUnderwater.clone();
    this.scene.fog = new THREE.FogExp2(this.fogColorUnderwater, 0.0115);

    this.camera = new THREE.PerspectiveCamera(
      65,
      window.innerWidth / window.innerHeight,
      0.2,
      400
    );

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.container.appendChild(this.renderer.domElement);

    // World, Shark, Ecosystem
    this.world = new OceanWorld(this.scene);
    this.shark = new PlayerShark(this.scene);
    this.ecosystem = new EcosystemManager(this.scene);

    // Player Identity & Multiplayer State
    this.playerId = 'local_' + Math.random().toString(36).slice(2, 7);
    this.playerName = 'CáMập_' + Math.floor(100 + Math.random() * 899);
    this.selectedSkin = 'greatwhite';
    this.previewStageIndex = 0;
    this.hasStartedMatch = false;

    this.ws = null;
    this.wsConnected = false;
    this.netSyncTimer = 0;
    this.leaderboardTimer = 0;

    // Remote Online Players & Arena Bots
    this.remotePlayers = new Map();
    this.arenaBots = new Map();
    this.nameplateEls = new Map();

    // Game State
    this.isRunning = false;
    this.aiDemoMode = false;
    this.aiBreachCooldown = 9.0;
    this.score = 0;
    this.preyCount = 0;
    this.combo = 1.0;
    this.comboTimer = 0;
    this.screenShake = 0;
    this.sonarSweepAngle = 0;
    this.sonarPulseRadius = 0;
    this.wasAirborne = false;
    this.maxAirTimeThisJump = 0;
    this.nearestPrey = null;
    this.wakeTimer = 0;

    // Input State
    this.input = {
      steerMode: 'keyboard',
      forward: 1,
      backward: 0,
      turnLeft: 0,
      turnRight: 0,
      ascend: 0,
      descend: 0,
      boost: false,
      mouseX: 0,
      mouseY: 0,
      joyActive: false,
      joyX: 0,
      joyY: 0
    };
    this.keys = {};

    this._cacheHudElements();
    this.playerNameInput.value = this.playerName;
    this._updateSpeciesDossierUI(this.selectedSkin);
    this._bindEvents();
    this._initArenaBots();
    this._connectMultiplayer();

    this.clock = new THREE.Clock();
    this._animate = this._animate.bind(this);
    requestAnimationFrame(this._animate);
  }

  _cacheHudElements() {
    this.hud = document.getElementById('hud');
    this.overlayScreen = document.getElementById('overlay-screen');
    this.btnStart = document.getElementById('btn-start');
    this.btnStartDemo = document.getElementById('btn-start-demo');
    this.modalSubtitle = document.getElementById('modal-subtitle');
    this.gameoverStats = document.getElementById('gameover-stats');
    this.finalScoreEl = document.getElementById('final-score');
    this.finalKillsEl = document.getElementById('final-kills');
    this.finalStageEl = document.getElementById('final-stage');

    this.playerNameInput = document.getElementById('player-name-input');
    this.skinSelector = document.getElementById('skin-selector');
    this.evolutionPreviewSelector = document.getElementById('evolution-preview-selector');
    this.previewStageUnlockEl = document.getElementById('preview-stage-unlock');

    this.speciesTitleTextEl = document.getElementById('species-title-text');
    this.speciesRoleTagEl = document.getElementById('species-role-tag');
    this.valSpeedEl = document.getElementById('val-speed');
    this.valBiteEl = document.getElementById('val-bite');
    this.valArmorEl = document.getElementById('val-armor');
    this.valBoostEl = document.getElementById('val-boost');
    this.statSpeedEl = document.getElementById('stat-speed');
    this.statBiteEl = document.getElementById('stat-bite');
    this.statArmorEl = document.getElementById('stat-armor');
    this.statBoostEl = document.getElementById('stat-boost');
    this.speciesSkillNameEl = document.getElementById('species-skill-name');
    this.speciesSkillDescEl = document.getElementById('species-skill-desc');

    this.onlineStatusPill = document.getElementById('online-status-pill');

    this.stageBadgeEl = document.getElementById('shark-stage-badge');
    this.stageNameEl = document.getElementById('shark-stage-name');
    this.sharkMassEl = document.getElementById('shark-mass');

    this.hpTextEl = document.getElementById('hp-text');
    this.hpFillEl = document.getElementById('hp-fill');
    this.boostTextEl = document.getElementById('boost-text');
    this.boostFillEl = document.getElementById('boost-fill');
    this.skillLabelNameEl = document.getElementById('skill-label-name');
    this.skillTextEl = document.getElementById('skill-text');
    this.skillFillEl = document.getElementById('skill-fill');
    this.xpTextEl = document.getElementById('xp-text');
    this.xpFillEl = document.getElementById('xp-fill');
    this.evolutionUnlockHintEl = document.getElementById('evolution-unlock-hint');

    this.frenzyFillEl = document.getElementById('frenzy-fill');
    this.comboMultEl = document.getElementById('combo-multiplier');
    this.eventBannerEl = document.getElementById('event-banner');
    this.killFeedEl = document.getElementById('kill-feed');
    this.leaderboardListEl = document.getElementById('leaderboard-list');

    this.btnAiDemo = document.getElementById('btn-ai-demo');
    this.btnUseSkill = document.getElementById('btn-use-skill');
    this.btnDemoEvolve = document.getElementById('btn-demo-evolve');
    this.btnDemoFrenzy = document.getElementById('btn-demo-frenzy');
    this.btnDemoBreach = document.getElementById('btn-demo-breach');
    this.btnSonarPing = document.getElementById('btn-sonar-ping');

    this.scoreValueEl = document.getElementById('score-value');
    this.preyCountEl = document.getElementById('prey-count');
    this.depthValueEl = document.getElementById('depth-value');
    this.depthZoneEl = document.getElementById('depth-zone');

    this.btnSteerMode = document.getElementById('btn-steer-mode');
    this.btnAudio = document.getElementById('btn-audio');
    this.crosshairEl = document.getElementById('crosshair');
    this.targetTrackerEl = document.getElementById('target-tracker');
    this.trackerLabelEl = document.getElementById('tracker-label');
    this.popupsContainer = document.getElementById('popups-container');
    this.nameplatesContainer = document.getElementById('nameplates-container');

    this.waterOverlayEl = document.getElementById('water-overlay');
    this.frenzyOverlayEl = document.getElementById('frenzy-overlay');
    this.damageOverlayEl = document.getElementById('damage-overlay');

    this.sonarCanvas = document.getElementById('sonar-canvas');
    this.sonarCtx = this.sonarCanvas.getContext('2d');

    this.joystickZone = document.getElementById('joystick-zone');
    this.joystickKnob = document.getElementById('joystick-knob');
    this.btnTouchBite = document.getElementById('btn-touch-bite');
    this.btnTouchBoost = document.getElementById('btn-touch-boost');
    this.btnTouchSkill = document.getElementById('btn-touch-skill');
  }

  _updateSpeciesDossierUI(skinKey) {
    const skin = SHARK_SKINS[skinKey] || SHARK_SKINS.greatwhite;
    this.speciesTitleTextEl.textContent = `${skin.name} (${skin.speciesTitle})`;
    this.speciesRoleTagEl.textContent = skin.role;

    this.valSpeedEl.textContent = skin.stats.speed;
    this.valBiteEl.textContent = skin.stats.bite;
    this.valArmorEl.textContent = skin.stats.armor;
    this.valBoostEl.textContent = skin.stats.boost;

    this.statSpeedEl.style.width = `${skin.stats.speed}%`;
    this.statBiteEl.style.width = `${skin.stats.bite}%`;
    this.statArmorEl.style.width = `${skin.stats.armor}%`;
    this.statBoostEl.style.width = `${skin.stats.boost}%`;

    this.speciesSkillNameEl.textContent = skin.skillName;
    this.speciesSkillDescEl.textContent = skin.skillDesc;
    this.skillLabelNameEl.textContent = `Tuyệt kỹ [R]: ${skin.skillName}`;
  }

  _bindEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Species selector buttons in Lobby
    this.skinSelector.querySelectorAll('.species-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.skinSelector.querySelectorAll('.species-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedSkin = btn.dataset.skin;
        this.shark.setSkin(this.selectedSkin);
        if (!this.hasStartedMatch) {
          this.shark.setPreviewStage(this.previewStageIndex);
        }
        this._updateSpeciesDossierUI(this.selectedSkin);
      });
    });

    // 3D Evolution Stage Previewer in Lobby
    if (this.evolutionPreviewSelector) {
      this.evolutionPreviewSelector.querySelectorAll('.stage-step-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.evolutionPreviewSelector
            .querySelectorAll('.stage-step-btn')
            .forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          this.previewStageIndex = Number(btn.dataset.stage) || 0;
          this.shark.setPreviewStage(this.previewStageIndex);
          const st = EVOLUTION_STAGES[this.previewStageIndex];
          if (this.previewStageUnlockEl && st) {
            this.previewStageUnlockEl.textContent = st.unlockText;
          }
        });
      });
    }

    this.btnStart.addEventListener('click', () => {
      this._applyLobbyProfile();
      this.sound.init();
      if (!this.hasStartedMatch || this.shark.hp <= 0) {
        this.resetGame();
      }
      this.setAiDemo(false);
      this.startGame();
    });

    this.btnStartDemo.addEventListener('click', () => {
      this._applyLobbyProfile();
      this.sound.init();
      if (!this.hasStartedMatch || this.shark.hp <= 0) {
        this.resetGame();
      }
      this.setAiDemo(true);
      this.startGame();
    });

    this.btnAiDemo.addEventListener('click', () => this.setAiDemo(!this.aiDemoMode));
    this.btnUseSkill.addEventListener('click', () => this.performSpeciesSkill());
    this.btnDemoEvolve.addEventListener('click', () => this.demoInstantEvolve());
    this.btnDemoFrenzy.addEventListener('click', () => this.demoInstantFrenzy());
    this.btnDemoBreach.addEventListener('click', () => this.demoInstantBreach());
    if (this.btnSonarPing) {
      this.btnSonarPing.addEventListener('click', () => this.triggerSonarPulse());
    }

    this.btnSteerMode.addEventListener('click', () => this.toggleSteerMode());
    this.btnAudio.addEventListener('click', () => {
      const on = this.sound.toggle();
      this.btnAudio.textContent = on ? 'Âm thanh: Bật [N]' : 'Âm thanh: Tắt [N]';
    });

    window.addEventListener('keydown', (e) => {
      if (document.activeElement === this.playerNameInput) return;
      const code = e.code;
      this.keys[code] = true;

      if (code === 'KeyT') this.setAiDemo(!this.aiDemoMode);
      if (code === 'KeyR' && this.isRunning) this.performSpeciesSkill();
      if (code === 'KeyG' && this.isRunning) this.demoInstantEvolve();
      if (code === 'KeyB' && this.isRunning) this.demoInstantFrenzy();
      if (code === 'KeyJ' && this.isRunning) this.demoInstantBreach();
      if (code === 'KeyM') this.toggleSteerMode();
      if (code === 'KeyN') {
        const on = this.sound.toggle();
        this.btnAudio.textContent = on ? 'Âm thanh: Bật [N]' : 'Âm thanh: Tắt [N]';
      }
      if (code === 'KeyQ' && this.isRunning) this.triggerSonarPulse();
      if ((code === 'KeyF' || code === 'KeyE') && this.isRunning) this.performLungeBite();
      if ((code === 'KeyP' || code === 'Escape') && this.isRunning) this.pauseGame();

      this._syncKeyboardInput();
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
      this._syncKeyboardInput();
    });

    window.addEventListener('mousemove', (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      this.input.mouseX = Math.abs(nx) < 0.08 ? 0 : nx;
      this.input.mouseY = Math.abs(ny) < 0.08 ? 0 : ny;
    });

    window.addEventListener('mousedown', (e) => {
      if (!this.isRunning) return;
      if (e.target.closest('button') || e.target.closest('.joystick-zone')) return;
      if (e.button === 0) {
        this.performLungeBite();
      } else if (e.button === 2) {
        this.input.boost = true;
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 2) {
        this.input.boost = Boolean(this.keys['ShiftLeft'] || this.keys['ShiftRight']);
      }
    });

    window.addEventListener('contextmenu', (e) => e.preventDefault());

    this._bindTouchControls();
  }

  _bindTouchControls() {
    if (!this.joystickZone) return;
    const handleJoy = (touch) => {
      const rect = this.joystickZone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = rect.width / 2 - 16;
      let dx = touch.clientX - cx;
      let dy = touch.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      this.joystickKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      this.input.joyActive = true;
      this.input.joyX = dx / maxR;
      this.input.joyY = dy / maxR;
    };

    this.joystickZone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      handleJoy(e.touches[0]);
    });
    this.joystickZone.addEventListener('touchmove', (e) => {
      e.preventDefault();
      handleJoy(e.touches[0]);
    });
    const resetJoy = () => {
      this.joystickKnob.style.transform = 'translate(-50%, -50%)';
      this.input.joyActive = false;
      this.input.joyX = 0;
      this.input.joyY = 0;
    };
    this.joystickZone.addEventListener('touchend', resetJoy);
    this.joystickZone.addEventListener('touchcancel', resetJoy);

    this.btnTouchBite.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.performLungeBite();
    });
    this.btnTouchBoost.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.input.boost = true;
    });
    this.btnTouchBoost.addEventListener('touchend', (e) => {
      e.preventDefault();
      this.input.boost = false;
    });
    if (this.btnTouchSkill) {
      this.btnTouchSkill.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.performSpeciesSkill();
      });
    }
  }

  _applyLobbyProfile() {
    const val = this.playerNameInput.value.trim();
    if (val) this.playerName = val.slice(0, 16);
    this.shark.setSkin(this.selectedSkin);
    this._updateSpeciesDossierUI(this.selectedSkin);
  }

  // ==========================================================================
  // MULTIPLAYER WEBSOCKET CLIENT & ARENA BOTS
  // ==========================================================================
  _connectMultiplayer() {
    try {
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${proto}//${window.location.host}`;
      this.ws = new WebSocket(wsUrl);

      this.ws.addEventListener('open', () => {
        this.wsConnected = true;
        this.onlineStatusPill.textContent = 'Trực tuyến';
      });

      this.ws.addEventListener('message', (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg.type === 'welcome') {
            this.playerId = msg.id;
          } else if (msg.type === 'world_state') {
            this._handleWorldState(msg.players);
          } else if (msg.type === 'player_left') {
            this._removeRemotePlayer(msg.id);
          } else if (msg.type === 'pvp_bite') {
            if (msg.targetId === this.playerId && this.isRunning) {
              this.shark.takeDamage(msg.damage);
              this.triggerDamageFlash();
              this.screenShake = 0.5;
              this.spawnScorePopup(
                this.shark.position,
                `Bị ${msg.attackerName} cắn! -${msg.damage} HP`,
                '#ff2a55'
              );
            }
          } else if (msg.type === 'kill_feed') {
            this.addKillFeed(msg.text, msg.color);
          }
        } catch (_) {}
      });

      this.ws.addEventListener('close', () => {
        this.wsConnected = false;
        this.onlineStatusPill.textContent = 'Đang kết nối';
        setTimeout(() => this._connectMultiplayer(), 2500);
      });
    } catch (_) {}
  }

  _handleWorldState(players) {
    const seenIds = new Set();
    for (let i = 0; i < players.length; i++) {
      const p = players[i];
      if (p.id === this.playerId) continue;
      seenIds.add(p.id);

      let remote = this.remotePlayers.get(p.id);
      if (!remote) {
        remote = new RemoteShark(this.scene, p);
        this.remotePlayers.set(p.id, remote);
        this.addKillFeed(`${p.name} vừa tiến vào đại dương!`, '#00f5d4');
      } else {
        remote.syncState(p);
      }
    }

    for (const [id] of this.remotePlayers.entries()) {
      if (!seenIds.has(id)) {
        this._removeRemotePlayer(id);
      }
    }
  }

  _removeRemotePlayer(id) {
    const remote = this.remotePlayers.get(id);
    if (remote) {
      remote.dispose();
      this.remotePlayers.delete(id);
    }
    const np = this.nameplateEls.get(id);
    if (np) {
      np.remove();
      this.nameplateEls.delete(id);
    }
  }

  _sendNetworkState() {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    const stage = EVOLUTION_STAGES[this.shark.stageIndex];
    this.ws.send(
      JSON.stringify({
        type: 'state',
        name: this.playerName,
        skin: this.selectedSkin,
        x: +this.shark.position.x.toFixed(2),
        y: +this.shark.position.y.toFixed(2),
        z: +this.shark.position.z.toFixed(2),
        yaw: +this.shark.yaw.toFixed(3),
        pitch: +this.shark.pitch.toFixed(3),
        scale: +this.shark.scale.toFixed(2),
        level: stage.level,
        score: Math.floor(this.score),
        hp: Math.ceil(this.shark.hp),
        maxHp: this.shark.maxHp,
        isBoosting: this.shark.isBoosting,
        isFrenzy: this.shark.isFrenzy,
        isLunging: this.shark.lungeTimer > 0
      })
    );
  }

  _initArenaBots() {
    BOT_PROFILES.forEach((cfg, idx) => {
      const angle = (idx / BOT_PROFILES.length) * Math.PI * 2;
      const dist = 48 + idx * 16;
      const maxHp = 110 + cfg.level * 45;
      const bot = new RemoteShark(this.scene, {
        id: cfg.id,
        name: cfg.name,
        skin: cfg.skin,
        isBot: true,
        x: Math.cos(angle) * dist,
        y: -4 + (idx % 3) * 6,
        z: Math.sin(angle) * dist,
        yaw: angle,
        pitch: 0,
        scale: cfg.scale,
        level: cfg.level,
        score: cfg.baseScore,
        hp: maxHp,
        maxHp
      });
      bot.aiPhase = Math.random() * 10;
      bot.speed = 11.2 + idx * 0.9;
      this.arenaBots.set(cfg.id, bot);
    });
  }

  _updateArenaBots(dt) {
    for (const [, bot] of this.arenaBots.entries()) {
      bot.aiPhase += dt;
      bot.targetYaw += Math.sin(bot.aiPhase * 0.45) * 0.65 * dt;

      const rSq = bot.targetPos.x * bot.targetPos.x + bot.targetPos.z * bot.targetPos.z;
      if (rSq > 165 * 165) {
        bot.targetYaw = Math.atan2(-bot.targetPos.x, -bot.targetPos.z);
      }

      bot.targetPos.x += -Math.sin(bot.targetYaw) * bot.speed * dt;
      bot.targetPos.z += -Math.cos(bot.targetYaw) * bot.speed * dt;
      bot.targetPos.y = THREE.MathUtils.clamp(
        bot.targetPos.y + Math.sin(bot.aiPhase * 0.7) * 2.5 * dt,
        OCEAN_FLOOR_Y + 6,
        WATER_SURFACE_Y - 3
      );
      bot.score += dt * 4.2;
      bot.update(dt);
    }
  }

  addKillFeed(text, color = '#f5b700') {
    const item = document.createElement('div');
    item.className = 'kf-item';
    item.style.color = color;
    item.textContent = text;
    this.killFeedEl.prepend(item);
    while (this.killFeedEl.children.length > 3) {
      this.killFeedEl.lastChild.remove();
    }
    setTimeout(() => item.remove(), 3500);
  }

  broadcastKillFeed(text, color = '#f5b700') {
    this.addKillFeed(text, color);
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'kill_feed', text, color }));
    }
  }

  _syncKeyboardInput() {
    this.input.forward = 1;
    this.input.turnLeft = this.keys['KeyA'] || this.keys['ArrowLeft'] ? 1 : 0;
    this.input.turnRight = this.keys['KeyD'] || this.keys['ArrowRight'] ? 1 : 0;
    this.input.ascend = this.keys['Space'] || this.keys['KeyW'] || this.keys['ArrowUp'] ? 1 : 0;
    this.input.descend = this.keys['KeyC'] || this.keys['KeyS'] || this.keys['ArrowDown'] ? 1 : 0;
    this.input.boost = Boolean(this.keys['ShiftLeft'] || this.keys['ShiftRight']);
  }

  setAiDemo(enabled) {
    this.aiDemoMode = enabled;
    this.btnAiDemo.textContent = `AI Tự hành: ${enabled ? 'Bật' : 'Tắt'} [T]`;
    this.btnAiDemo.classList.toggle('ai-on', enabled);
    if (enabled) {
      this.showBanner('Chế độ AI tự hành: Cá mập đang tự động săn mồi và kích hoạt kỹ năng!');
    } else if (this.isRunning) {
      this.showBanner('Bạn đang trực tiếp điều khiển cá mập!');
      this._syncKeyboardInput();
    }
  }

  performSpeciesSkill() {
    if (!this.isRunning) return;
    if (!this.shark.triggerActiveSkill()) {
      this.showBanner(
        `Tuyệt kỹ đang hồi chiêu (${this.shark.skillCooldown.toFixed(1)}s)`
      );
      return;
    }

    const skin = this.shark.getSkinConfig();
    this.sound.playSkillActivate(this.shark.skinKey);
    this.screenShake = 0.5;
    this.ecosystem.spawnShockwaveRing(this.shark.position, skin.auraColor, 12.0, false);
    this.showBanner(`Kích hoạt tuyệt kỹ: ${skin.skillName}!`);

    const sharkPos = this.shark.position;

    if (this.shark.skinKey === 'hammerhead') {
      // Bio-electric pulse pulls nearby fish & squid toward the shark and stuns
      let pulled = 0;
      for (let i = 0; i < this.ecosystem.preyList.length; i++) {
        const p = this.ecosystem.preyList[i];
        if (p.minStage <= EVOLUTION_STAGES[this.shark.stageIndex].level) {
          const dist = sharkPos.distanceTo(p.mesh.position);
          if (dist < 36) {
            p.mesh.position.lerp(this.shark.getMouthPosition(), 0.72);
            pulled++;
          }
        }
      }
      if (pulled > 0) {
        this._checkPreyCollisions(true);
      }
    } else if (this.shark.skinKey === 'megalodon') {
      // Primordial roar detonates nearby sea mines safely and adds Frenzy
      this.shark.addFrenzy(35);
      for (let i = 0; i < this.ecosystem.mines.length; i++) {
        const m = this.ecosystem.mines[i];
        if (sharkPos.distanceTo(m.mesh.position) < 32) {
          this.ecosystem.spawnBloodBurst(m.mesh.position, 22, true);
          this.score += 250;
          this.spawnScorePopup(m.mesh.position, '+250 Sóng Âm Phá Thủy Lôi!', '#f5b700');
          const np = this.ecosystem._randomXZ(45, 175);
          m.mesh.position.x = np.x;
          m.mesh.position.z = np.z;
        }
      }
      this._checkPreyCollisions(true);
    } else if (this.shark.skinKey === 'magma') {
      // Hydrothermal nova cooks nearby edible prey within 22m
      this.shark.addFrenzy(40);
      const curLvl = EVOLUTION_STAGES[this.shark.stageIndex].level;
      for (let i = 0; i < this.ecosystem.preyList.length; i++) {
        const p = this.ecosystem.preyList[i];
        if (curLvl >= p.minStage && sharkPos.distanceTo(p.mesh.position) < 22) {
          this._consumePrey(p);
        }
      }
    } else if (this.shark.skinKey === 'goblin') {
      // Slingshot jaw snaps distant target in front
      const nearest = this._findNearestEdiblePrey();
      if (nearest && sharkPos.distanceTo(nearest.mesh.position) < 34) {
        this._steerSharkTowardPoint(nearest.mesh.position, 0.35, 12.0);
        this._consumePrey(nearest);
      }
    } else {
      // Great White / Mecha / Abyss: instant heal + long-reach lunge bite
      this.shark.heal(28);
      this.performLungeBite();
    }
  }

  demoInstantEvolve() {
    if (this.shark.stageIndex < EVOLUTION_STAGES.length - 1) {
      const needed = EVOLUTION_STAGES[this.shark.stageIndex].xpNeeded - this.shark.xp + 5;
      this.shark.addXp(needed);
      const newStage = EVOLUTION_STAGES[this.shark.stageIndex];
      this.sound.playLevelUp();
      this.ecosystem.spawnShockwaveRing(this.shark.position, 0x00f5d4, 10.0, false);
      this.showBanner(`Đột biến cấp ${newStage.level}: ${newStage.name}!`);
      this.broadcastKillFeed(
        `${this.playerName} đã đột biến lên Cấp ${newStage.level} (${newStage.name})!`,
        '#00f5d4'
      );
    } else {
      this.shark.heal(999);
      this.sound.playLevelUp();
      this.showBanner('Đã đạt cấp tiến hóa tối đa: Chúa Tể Đại Dương!');
    }
  }

  demoInstantFrenzy() {
    this.shark.addFrenzy(100);
    this.sound.playFrenzyStart();
    this.showBanner('Cuồng Sát kích hoạt! Nhân đôi điểm thưởng và vô hạn xung kích!');
  }

  demoInstantBreach() {
    this.shark.position.y = WATER_SURFACE_Y - 2.0;
    this.shark.targetPitch = 0.85;
    this.shark.pitch = 0.85;
    this.shark.currentSpeed = 43.0;
    this.shark.triggerLunge();
    this.showBanner('Phi thân vượt sóng (Breach Jump)!');
  }

  toggleSteerMode() {
    this.input.steerMode = this.input.steerMode === 'mouse' ? 'keyboard' : 'mouse';
    this.btnSteerMode.textContent =
      this.input.steerMode === 'mouse' ? 'Lái: Chuột [M]' : 'Lái: Phím [M]';
  }

  startGame() {
    this.hasStartedMatch = true;
    this.isRunning = true;
    this.overlayScreen.classList.add('hidden');
    this.hud.classList.remove('hidden');
  }

  pauseGame() {
    this.isRunning = false;
    this.modalSubtitle.textContent =
      'Tạm dừng chiến dịch. Đổi giống loài cá mập 3D hoặc tiếp tục cuộc đi săn trực tuyến.';
    this.btnStart.querySelector('span').textContent = 'Tiếp Tục Vào Trận';
    this.gameoverStats.classList.add('hidden');
    this.overlayScreen.classList.remove('hidden');
  }

  gameOver() {
    this.isRunning = false;
    this.hasStartedMatch = false;
    const stage = EVOLUTION_STAGES[this.shark.stageIndex];
    this.modalSubtitle.textContent =
      'Cá mập của bạn đã gục ngã giữa đại dương. Chọn lại giống loài và phục thù ngay!';
    this.finalScoreEl.textContent = Math.floor(this.score).toLocaleString('vi-VN');
    this.finalKillsEl.textContent = this.preyCount;
    this.finalStageEl.textContent = `Cấp ${stage.level}`;
    this.gameoverStats.classList.remove('hidden');
    this.btnStart.querySelector('span').textContent = 'Hồi Sinh Phục Thù';
    this.overlayScreen.classList.remove('hidden');
  }

  resetGame() {
    this.score = 0;
    this.preyCount = 0;
    this.combo = 1.0;
    this.comboTimer = 0;

    this.shark.position.set(0, 8, 0);
    this.shark.yaw = 0;
    this.shark.targetYaw = 0;
    this.shark.pitch = 0;
    this.shark.targetPitch = 0;
    this.shark.setPreviewStage(0);
    this.shark.stamina = 100;
    this.shark.xp = 0;
    this.shark.mass = 120;
    this.shark.frenzyMeter = 0;
    this.shark.isFrenzy = false;
    this.shark.skillCooldown = 0;
    this.shark.skillActiveTimer = 0;

    this.ecosystem.spawnInitialEcosystem();
    this.showBanner('Bắt đầu cuộc đi săn đại dương trực tuyến!');
  }

  triggerSonarPulse() {
    this.sonarPulseRadius = 1;
    this.sound.playSonar();
    this.ecosystem.spawnShockwaveRing(this.shark.position, 0x00f5d4, 14.0, true);
    this.showBanner('Radar thủy âm đã phát xung định vị toàn vùng!');
  }

  _findNearestEdiblePrey() {
    const currentLevel = EVOLUTION_STAGES[this.shark.stageIndex].level;
    let best = null;
    let bestDistSq = Infinity;

    for (let i = 0; i < this.ecosystem.preyList.length; i++) {
      const p = this.ecosystem.preyList[i];
      if (currentLevel < p.minStage && !this.shark.isFrenzy) continue;
      if (p.type === 'seagull' && this.shark.position.y < WATER_SURFACE_Y - 7) continue;

      const dSq = this.shark.position.distanceToSquared(p.mesh.position);
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        best = p;
      }
    }
    return best;
  }

  _steerSharkTowardPoint(targetPos, dt, turnRate = 4.5) {
    const dx = targetPos.x - this.shark.position.x;
    const dy = targetPos.y - this.shark.position.y;
    const dz = targetPos.z - this.shark.position.z;
    const horizDist = Math.hypot(dx, dz) || 0.001;

    const desiredYaw = Math.atan2(-dx, -dz);
    let diffYaw = desiredYaw - this.shark.targetYaw;
    diffYaw = Math.atan2(Math.sin(diffYaw), Math.cos(diffYaw));
    this.shark.targetYaw += diffYaw * Math.min(1, dt * turnRate);

    const desiredPitch = THREE.MathUtils.clamp(Math.atan2(dy, horizDist), -1.0, 1.0);
    this.shark.targetPitch = THREE.MathUtils.lerp(
      this.shark.targetPitch,
      desiredPitch,
      Math.min(1, dt * turnRate)
    );
  }

  _updateAiAutopilot(dt) {
    this.aiBreachCooldown -= dt;
    this.shark.hp = Math.max(this.shark.hp, 55);

    if (this.nearestPrey) {
      const targetPos = this.nearestPrey.mesh.position;
      this._steerSharkTowardPoint(targetPos, dt, 5.0);

      const dist = this.shark.position.distanceTo(targetPos);
      this.input.boost = dist > 15 && this.shark.stamina > 25;

      if (dist < 7.2 + this.shark.scale * 1.8) {
        this.performLungeBite();
      }
      if (dist < 18 && this.shark.skillCooldown <= 0) {
        this.performSpeciesSkill();
      }
    }

    const currentLevel = EVOLUTION_STAGES[this.shark.stageIndex].level;
    if (currentLevel < 4 && !this.shark.isFrenzy && !this.shark.isPhaseImmune()) {
      for (let i = 0; i < this.ecosystem.mines.length; i++) {
        const m = this.ecosystem.mines[i];
        if (this.shark.position.distanceTo(m.mesh.position) < 9.5) {
          this.shark.targetYaw += dt * 3.5;
          this.shark.targetPitch = 0.45;
          break;
        }
      }
    }

    if (this.aiBreachCooldown <= 0 && this.shark.position.y > 8) {
      this.aiBreachCooldown = 14.0;
      this.demoInstantBreach();
    }
  }

  performLungeBite() {
    if (!this.shark.triggerLunge()) return;
    this.crosshairEl.classList.add('bite-anim');
    setTimeout(() => this.crosshairEl.classList.remove('bite-anim'), 150);

    const nearest = this._findNearestEdiblePrey();
    if (nearest && this.shark.position.distanceTo(nearest.mesh.position) < 26.0) {
      this._steerSharkTowardPoint(nearest.mesh.position, 0.25, 10.5);
    }

    const hitPrey = this._checkPreyCollisions(true);
    const hitShark = this._checkSharkPvpCollisions(true);
    this.sound.playBite(hitPrey || hitShark, hitShark);
  }

  showBanner(text) {
    this.eventBannerEl.textContent = text;
    this.eventBannerEl.classList.remove('hidden');
    clearTimeout(this._bannerTimeout);
    this._bannerTimeout = setTimeout(() => {
      this.eventBannerEl.classList.add('hidden');
    }, 2600);
  }

  spawnScorePopup(worldPos, label, color = '#f5b700') {
    const projected = this._tmpVec1.copy(worldPos).project(this.camera);
    if (projected.z > 1) return;

    const x = (projected.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-projected.y * 0.5 + 0.5) * window.innerHeight;

    const el = document.createElement('div');
    el.className = 'score-popup';
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.color = color;
    el.textContent = label;

    this.popupsContainer.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  _checkSharkPvpCollisions(isLunge = false) {
    if (!isLunge && !this.shark.isFrenzy && this.shark.skillActiveTimer <= 0) return false;
    const now = performance.now();
    const biteCooldownMs = 450;
    const mouthPos = this.shark.getMouthPosition();
    const skin = this.shark.getSkinConfig();
    const reachMod = skin.reachMod || 1.0;
    const biteDmg = this.shark.getBiteDamage();
    let hitAny = false;

    // 1. Check vs Arena Bots
    for (const [, bot] of this.arenaBots.entries()) {
      if (bot.lastBittenAt && now - bot.lastBittenAt < biteCooldownMs) continue;
      const hitDist = 2.6 * bot.scale + 1.85 * this.shark.scale * reachMod;
      if (mouthPos.distanceToSquared(bot.position) <= hitDist * hitDist) {
        bot.lastBittenAt = now;
        hitAny = true;
        bot.hp -= biteDmg;
        this.ecosystem.spawnBloodBurst(bot.position, 26, false);
        this.screenShake = 0.52;

        if (bot.hp <= 0 || this.shark.isFrenzy) {
          const pts = 340 * bot.level;
          this.score += pts;
          this.preyCount++;
          this.shark.heal(48);
          this.shark.addXp(70);
          this.shark.addFrenzy(45);
          this.spawnScorePopup(bot.position, `+${pts} Hạ Gục ${bot.name}!`, '#00f5d4');
          this.broadcastKillFeed(`${this.playerName} đã nuốt chửng ${bot.name}!`, '#f5b700');

          bot.hp = bot.maxHp;
          const p = this.ecosystem._randomXZ(75, 175);
          bot.targetPos.set(p.x, 0, p.z);
          bot.position.copy(bot.targetPos);
        } else {
          this.score += 95;
          this.shark.heal(14);
          this.shark.addFrenzy(18);
          this.spawnScorePopup(
            bot.position,
            `Cắn ${bot.name}! -${biteDmg} HP (+95)`,
            '#ff2a55'
          );
        }
      }
    }

    // 2. Check vs Online Human Players
    for (const [id, remote] of this.remotePlayers.entries()) {
      if (remote.lastBittenAt && now - remote.lastBittenAt < biteCooldownMs) continue;
      const hitDist = 2.5 * remote.scale + 1.85 * this.shark.scale * reachMod;
      if (mouthPos.distanceToSquared(remote.position) <= hitDist * hitDist) {
        remote.lastBittenAt = now;
        hitAny = true;
        this.ecosystem.spawnBloodBurst(remote.position, 24, false);
        this.screenShake = 0.48;
        this.score += 220;
        this.spawnScorePopup(
          remote.position,
          `Cắn trúng ${remote.name}! -${biteDmg} HP`,
          '#ff2a55'
        );
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
          this.ws.send(
            JSON.stringify({
              type: 'pvp_bite',
              targetId: id,
              damage: biteDmg
            })
          );
        }
      }
    }

    return hitAny;
  }

  _consumePrey(p) {
    this.shark.triggerLunge();
    this.sound.playBite(true, p.type === 'boat' || p.type === 'sub');
    this.screenShake = p.type === 'boat' || p.type === 'sub' ? 0.55 : 0.22;

    this.comboTimer = 4.8;
    const mult = this.combo * (this.shark.isFrenzy ? 2.0 : 1.0);
    const pts = Math.round(p.score * mult);
    this.score += pts;
    this.preyCount++;
    this.combo = Math.min(5.0, +(this.combo + 0.25).toFixed(2));

    this.shark.heal(p.hpRestore);
    const leveledUp = this.shark.addXp(p.xp);
    const triggeredFrenzy = this.shark.addFrenzy(p.frenzy);

    this.ecosystem.spawnBloodBurst(p.mesh.position, p.type === 'boat' ? 32 : 18, false);
    this.spawnScorePopup(
      p.mesh.position,
      `+${pts} ${p.name} (x${mult.toFixed(1)})`,
      this.shark.isFrenzy ? '#ff2a55' : '#f5b700'
    );

    if (p.type === 'sub') {
      this.broadcastKillFeed(
        `${this.playerName} đã nghiền nát Tàu Ngầm Hoàng Kim (+${pts})!`,
        '#f5b700'
      );
    }

    if (leveledUp) {
      const newStage = EVOLUTION_STAGES[this.shark.stageIndex];
      this.sound.playLevelUp();
      this.ecosystem.spawnShockwaveRing(this.shark.position, 0x00f5d4, 10.0, false);
      this.showBanner(`Đột biến cấp ${newStage.level}: ${newStage.name}!`);
      this.broadcastKillFeed(
        `${this.playerName} đã đột biến lên Cấp ${newStage.level} (${newStage.name})!`,
        '#00f5d4'
      );
    } else if (triggeredFrenzy) {
      this.sound.playFrenzyStart();
      this.showBanner('Cuồng Sát kích hoạt! Nhân đôi điểm thưởng và vô hạn xung kích!');
    }

    // Recycle prey in-place (zero GC mesh allocation!)
    this.ecosystem.recyclePrey(p);
  }

  _checkPreyCollisions(isLunge = false) {
    const mouthPos = this.shark.getMouthPosition();
    const currentLevel = EVOLUTION_STAGES[this.shark.stageIndex].level;
    const skin = this.shark.getSkinConfig();
    const baseReach = isLunge ? 3.85 : 1.85;
    const reachBonus = baseReach * (skin.reachMod || 1.0);
    let ateAnything = false;

    for (let i = 0; i < this.ecosystem.preyList.length; i++) {
      const p = this.ecosystem.preyList[i];
      const hitDist = p.radius + this.shark.scale * reachBonus;
      const distSq = mouthPos.distanceToSquared(p.mesh.position);

      if (distSq <= hitDist * hitDist) {
        if (currentLevel < p.minStage && !this.shark.isFrenzy) {
          if (p.type === 'boat' || p.type === 'sub') {
            this.spawnScorePopup(
              p.mesh.position,
              `Cần Cấp ${p.minStage} để phá ${p.name}!`,
              '#f5b700'
            );
          }
          continue;
        }

        ateAnything = true;
        this._consumePrey(p);
      }
    }

    return ateAnything;
  }

  _checkMineCollisions() {
    const sharkPos = this.shark.position;
    const currentLevel = EVOLUTION_STAGES[this.shark.stageIndex].level;

    for (let i = 0; i < this.ecosystem.mines.length; i++) {
      const m = this.ecosystem.mines[i];
      const hitDist = m.radius + 1.3 * this.shark.scale;
      if (sharkPos.distanceToSquared(m.mesh.position) <= hitDist * hitDist) {
        this.sound.playExplosion();
        this.ecosystem.spawnBloodBurst(m.mesh.position, 28, false);
        this.screenShake = 0.72;

        if (currentLevel >= 4 || this.shark.isFrenzy || this.shark.isPhaseImmune()) {
          this.score += 260;
          this.shark.addXp(35);
          this.spawnScorePopup(m.mesh.position, '+260 Nghiền Nát Thủy Lôi!', '#00f5d4');
        } else {
          this.shark.takeDamage(24);
          this.triggerDamageFlash();
          this.spawnScorePopup(m.mesh.position, 'Trúng Thủy Lôi! -24 HP', '#ff2a55');
        }

        const newPos = this.ecosystem._randomXZ(38, 175);
        m.mesh.position.x = newPos.x;
        m.mesh.position.z = newPos.z;
      }
    }
  }

  triggerDamageFlash() {
    this.damageOverlayEl.classList.remove('hidden');
    clearTimeout(this._dmgTimeout);
    this._dmgTimeout = setTimeout(() => {
      this.damageOverlayEl.classList.add('hidden');
    }, 260);
  }

  _updateCamera(dt) {
    const dist = (7.8 + this.shark.scale * 2.35) * (this.shark.isBoosting ? 1.12 : 1.0);
    const height = 2.6 + this.shark.scale * 0.85;

    const backwardX = Math.sin(this.shark.yaw) * Math.cos(this.shark.pitch * 0.5);
    const backwardY = -Math.sin(this.shark.pitch * 0.5);
    const backwardZ = Math.cos(this.shark.yaw) * Math.cos(this.shark.pitch * 0.5);

    this._tmpVec1.set(
      this.shark.position.x + backwardX * dist,
      this.shark.position.y + backwardY * dist + height,
      this.shark.position.z + backwardZ * dist
    );

    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - dt * 1.8);
      this._tmpVec1.x += (Math.random() - 0.5) * this.screenShake * 2.2;
      this._tmpVec1.y += (Math.random() - 0.5) * this.screenShake * 2.2;
    }

    this.camera.position.lerp(this._tmpVec1, dt * 9.0);

    this._tmpVec2.set(
      this.shark.position.x - backwardX * 6.0,
      this.shark.position.y - backwardY * 6.0 + 0.5,
      this.shark.position.z - backwardZ * 6.0
    );
    this.camera.lookAt(this._tmpVec2);

    const targetFov =
      this.shark.skillActiveTimer > 0
        ? 78
        : this.shark.isBoosting
        ? 75
        : this.shark.isFrenzy
        ? 72
        : 65;
    this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, dt * 6.0);
    this.camera.updateProjectionMatrix();

    if (this.camera.position.y > WATER_SURFACE_Y) {
      this.scene.background.lerp(this.fogColorSky, dt * 6.0);
      this.scene.fog.color.copy(this.scene.background);
      this.scene.fog.density = 0.003;
      this.sound.updateAmbience(0, true, this.shark.isFrenzy);
    } else {
      const depthFactor = THREE.MathUtils.clamp(
        (WATER_SURFACE_Y - this.camera.position.y) / (WATER_SURFACE_Y - OCEAN_FLOOR_Y),
        0,
        1
      );
      this._tmpColor.copy(this.fogColorUnderwater).lerp(this.fogColorDeep, depthFactor);
      if (this.shark.isFrenzy) {
        this._tmpColor.lerp(this.fogColorFrenzy, 0.42);
      }
      this.scene.background.lerp(this._tmpColor, dt * 5.0);
      this.scene.fog.color.copy(this.scene.background);
      this.scene.fog.density = 0.0115;
      this.sound.updateAmbience(depthFactor, false, this.shark.isFrenzy);
    }
  }

  _updateFloatingNameplates() {
    const updatePlate = (shark, isHuman) => {
      let el = this.nameplateEls.get(shark.id);
      if (!el) {
        el = document.createElement('div');
        el.className = 'shark-nameplate';
        el.innerHTML = `
          <div class="np-title ${isHuman ? 'is-human' : ''}"></div>
          <div class="np-hp-track"><div class="np-hp-fill"></div></div>
        `;
        this.nameplatesContainer.appendChild(el);
        this.nameplateEls.set(shark.id, el);
      }

      const dist = this.shark.position.distanceTo(shark.position);
      if (dist > 115) {
        el.style.display = 'none';
        return;
      }

      this._tmpVec1.copy(shark.position);
      this._tmpVec1.y += 2.2 * shark.scale;
      this._tmpVec1.project(this.camera);

      if (this._tmpVec1.z > 1) {
        el.style.display = 'none';
        return;
      }

      const x = (this._tmpVec1.x * 0.5 + 0.5) * window.innerWidth;
      const y = (-this._tmpVec1.y * 0.5 + 0.5) * window.innerHeight;

      el.style.display = 'flex';
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;

      const titleEl = el.querySelector('.np-title');
      titleEl.textContent = `${shark.name} • Cấp ${shark.level}`;
      const hpFill = el.querySelector('.np-hp-fill');
      hpFill.style.width = `${Math.max(8, (shark.hp / (shark.maxHp || 100)) * 100)}%`;
    };

    for (const [, remote] of this.remotePlayers.entries()) {
      updatePlate(remote, true);
    }
    for (const [, bot] of this.arenaBots.entries()) {
      updatePlate(bot, false);
    }
  }

  _updateLeaderboard() {
    const entries = [
      {
        id: this.playerId,
        name: `${this.playerName} (Bạn)`,
        score: Math.floor(this.score),
        level: EVOLUTION_STAGES[this.shark.stageIndex].level,
        isMe: true
      }
    ];

    for (const [, remote] of this.remotePlayers.entries()) {
      entries.push({
        id: remote.id,
        name: remote.name,
        score: Math.floor(remote.score),
        level: remote.level,
        isMe: false
      });
    }

    for (const [, bot] of this.arenaBots.entries()) {
      entries.push({
        id: bot.id,
        name: bot.name,
        score: Math.floor(bot.score),
        level: bot.level,
        isMe: false
      });
    }

    entries.sort((a, b) => b.score - a.score);
    const top = entries.slice(0, 6);

    this.leaderboardListEl.innerHTML = top
      .map(
        (e, idx) => `
        <div class="lb-row ${e.isMe ? 'is-me' : ''}">
          <span class="lb-name">#${idx + 1} ${e.name} (C${e.level})</span>
          <span class="lb-score">${e.score.toLocaleString('vi-VN')}</span>
        </div>
      `
      )
      .join('');
  }

  _updateTargetTracker() {
    if (!this.nearestPrey || !this.isRunning) {
      this.targetTrackerEl.classList.add('hidden');
      return;
    }

    const pos = this.nearestPrey.mesh.position;
    const dist = Math.round(this.shark.position.distanceTo(pos));
    this._tmpVec1.copy(pos).project(this.camera);

    if (this._tmpVec1.z > 1) {
      this.targetTrackerEl.classList.add('hidden');
      return;
    }

    const x = THREE.MathUtils.clamp(
      (this._tmpVec1.x * 0.5 + 0.5) * window.innerWidth,
      50,
      window.innerWidth - 50
    );
    const y = THREE.MathUtils.clamp(
      (-this._tmpVec1.y * 0.5 + 0.5) * window.innerHeight,
      50,
      window.innerHeight - 50
    );

    this.targetTrackerEl.classList.remove('hidden');
    this.targetTrackerEl.style.left = `${x}px`;
    this.targetTrackerEl.style.top = `${y}px`;
    this.trackerLabelEl.textContent = `${this.nearestPrey.name} (${dist}m)`;
  }

  _updateHud(dt) {
    const stage = EVOLUTION_STAGES[this.shark.stageIndex];
    this.stageBadgeEl.textContent = `Cấp ${stage.level}`;
    this.stageNameEl.textContent = stage.name;
    this.sharkMassEl.textContent = `${this.shark.mass.toLocaleString('vi-VN')} kg`;

    const hpPct = (this.shark.hp / this.shark.maxHp) * 100;
    this.hpTextEl.textContent = `${Math.ceil(this.shark.hp)} / ${this.shark.maxHp}`;
    this.hpFillEl.style.width = `${hpPct}%`;

    this.boostTextEl.textContent = this.shark.isFrenzy
      ? 'Vô hạn'
      : `${Math.round(this.shark.stamina)}%`;
    this.boostFillEl.style.width = `${this.shark.isFrenzy ? 100 : this.shark.stamina}%`;

    if (this.shark.skillActiveTimer > 0) {
      this.skillTextEl.textContent = `Đang kích hoạt (${this.shark.skillActiveTimer.toFixed(1)}s)`;
      this.skillFillEl.style.width = '100%';
    } else if (this.shark.skillCooldown > 0) {
      const readyPct =
        ((this.shark.skillMaxCooldown - this.shark.skillCooldown) / this.shark.skillMaxCooldown) *
        100;
      this.skillTextEl.textContent = `Hồi ${this.shark.skillCooldown.toFixed(1)}s`;
      this.skillFillEl.style.width = `${readyPct}%`;
    } else {
      this.skillTextEl.textContent = 'Sẵn sàng [R]';
      this.skillFillEl.style.width = '100%';
    }

    if (this.shark.stageIndex < EVOLUTION_STAGES.length - 1) {
      const prevXp =
        this.shark.stageIndex > 0 ? EVOLUTION_STAGES[this.shark.stageIndex - 1].xpNeeded : 0;
      const needed = stage.xpNeeded - prevXp;
      const current = this.shark.xp - prevXp;
      const xpPct = THREE.MathUtils.clamp((current / needed) * 100, 0, 100);
      this.xpTextEl.textContent = `${this.shark.xp} / ${stage.xpNeeded}`;
      this.xpFillEl.style.width = `${xpPct}%`;
      const nextStage = EVOLUTION_STAGES[this.shark.stageIndex + 1];
      if (this.evolutionUnlockHintEl && nextStage) {
        this.evolutionUnlockHintEl.textContent = `Cấp ${nextStage.level}: ${nextStage.unlockText}`;
      }
    } else {
      this.xpTextEl.textContent = 'Cấp tối đa (Chúa Tể)';
      this.xpFillEl.style.width = '100%';
      if (this.evolutionUnlockHintEl) {
        this.evolutionUnlockHintEl.textContent = stage.unlockText;
      }
    }

    this.frenzyFillEl.style.width = `${this.shark.frenzyMeter}%`;
    const activeMult = (this.combo * (this.shark.isFrenzy ? 2 : 1)).toFixed(1);
    this.comboMultEl.textContent = `x${activeMult}`;
    this.frenzyOverlayEl.classList.toggle('hidden', !this.shark.isFrenzy);
    this.frenzyOverlayEl.classList.toggle('active', this.shark.isFrenzy);

    this.scoreValueEl.textContent = Math.floor(this.score).toLocaleString('vi-VN');
    this.preyCountEl.textContent = this.preyCount;

    const depthMeters = WATER_SURFACE_Y - this.shark.position.y;
    if (depthMeters < 0) {
      this.depthValueEl.textContent = `Bay +${Math.abs(depthMeters).toFixed(1)}m`;
      if (this.depthZoneEl) this.depthZoneEl.textContent = 'Không trung (Breach)';
    } else {
      this.depthValueEl.textContent = `${depthMeters.toFixed(1)}m`;
      if (this.depthZoneEl) {
        this.depthZoneEl.textContent =
          depthMeters < 14
            ? 'Tầng nắng mặt biển'
            : depthMeters < 34
            ? 'Tầng chạng vạng'
            : 'Đáy vực thẳm';
      }
    }

    const mouthPos = this.shark.getMouthPosition();
    const nearTarget =
      this.nearestPrey && mouthPos.distanceToSquared(this.nearestPrey.mesh.position) < 24 * 24;
    this.crosshairEl.classList.toggle('target-lock', Boolean(nearTarget));

    this._updateTargetTracker();
    this._updateFloatingNameplates();

    this.leaderboardTimer += dt;
    if (this.leaderboardTimer > 0.35) {
      this.leaderboardTimer = 0;
      this._updateLeaderboard();
    }

    this._renderSonar(dt);
  }

  _renderSonar(dt) {
    const ctx = this.sonarCtx;
    const w = this.sonarCanvas.width;
    const h = this.sonarCanvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const maxRange = 125;

    ctx.clearRect(0, 0, w, h);

    // Range rings
    ctx.strokeStyle = 'rgba(0, 245, 212, 0.22)';
    ctx.lineWidth = 1;
    [24, 46, 68].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Forward field-of-view cone
    ctx.fillStyle = 'rgba(0, 245, 212, 0.07)';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, cx - 4, -Math.PI * 0.72, -Math.PI * 0.28);
    ctx.closePath();
    ctx.fill();

    // Rotating sweep line
    this.sonarSweepAngle = (this.sonarSweepAngle + dt * 2.6) % (Math.PI * 2);
    ctx.strokeStyle = 'rgba(0, 245, 212, 0.65)';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(
      cx + Math.cos(this.sonarSweepAngle) * (cx - 2),
      cy + Math.sin(this.sonarSweepAngle) * (cy - 2)
    );
    ctx.stroke();

    if (this.sonarPulseRadius > 0) {
      this.sonarPulseRadius += dt * 95;
      ctx.strokeStyle = 'rgba(0, 245, 212, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, this.sonarPulseRadius, 0, Math.PI * 2);
      ctx.stroke();
      if (this.sonarPulseRadius > cx) this.sonarPulseRadius = 0;
    }

    const cosY = Math.cos(this.shark.yaw);
    const sinY = Math.sin(this.shark.yaw);

    const drawBlip = (worldPos, color, size = 2.6) => {
      const dx = worldPos.x - this.shark.position.x;
      const dz = worldPos.z - this.shark.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > maxRange) return;

      const rx = dx * cosY - dz * sinY;
      const rz = dx * sinY + dz * cosY;

      const px = cx + (rx / maxRange) * (cx - 6);
      const py = cy + (rz / maxRange) * (cy - 6);

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(px, py, size, 0, Math.PI * 2);
      ctx.fill();
    };

    for (let i = 0; i < this.ecosystem.preyList.length; i++) {
      const p = this.ecosystem.preyList[i];
      if (p.radarType === 'human') drawBlip(p.mesh.position, '#f5b700', 3.4);
      else drawBlip(p.mesh.position, '#00f5d4', 2.3);
    }

    for (const [, remote] of this.remotePlayers.entries()) {
      drawBlip(remote.position, '#00bbf9', 4.0);
    }
    for (const [, bot] of this.arenaBots.entries()) {
      drawBlip(bot.position, '#ff2a55', 3.4);
    }
    for (let i = 0; i < this.ecosystem.mines.length; i++) {
      drawBlip(this.ecosystem.mines[i].mesh.position, '#ff2a55', 2.4);
    }

    // Center player arrow
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 5);
    ctx.lineTo(cx - 4, cy + 4);
    ctx.lineTo(cx + 4, cy + 4);
    ctx.closePath();
    ctx.fill();
  }

  _animate() {
    requestAnimationFrame(this._animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);

    for (const [, remote] of this.remotePlayers.entries()) {
      remote.update(dt);
    }
    this._updateArenaBots(dt);

    if (this.isRunning) {
      if (this.comboTimer > 0) {
        this.comboTimer -= dt;
        if (this.comboTimer <= 0) this.combo = 1.0;
      }

      this.nearestPrey = this._findNearestEdiblePrey();

      // Slipstream pursuit speed bonus when locked onto nearby prey
      const inPursuit =
        this.nearestPrey &&
        this.shark.position.distanceToSquared(this.nearestPrey.mesh.position) < 24 * 24;
      this.shark.pursuitBonus = inPursuit ? 1.12 : 1.0;

      if (this.aiDemoMode && !this.shark.isAirborne) {
        this._updateAiAutopilot(dt);
      }

      this.shark.update(dt, this.input, this.sound);

      // Wake cavitation bubble trail when boosting or in frenzy/skill
      this.wakeTimer += dt;
      if (
        (this.shark.isBoosting || this.shark.isFrenzy || this.shark.skillActiveTimer > 0) &&
        !this.shark.isAirborne &&
        this.wakeTimer > 0.038
      ) {
        this.wakeTimer = 0;
        this.ecosystem.spawnWakeBubble(
          this.shark.position,
          this.shark.scale,
          this.shark.isFrenzy || this.shark.skillActiveTimer > 0
        );
      }

      // Network state broadcast (16Hz)
      this.netSyncTimer += dt;
      if (this.netSyncTimer >= 0.06) {
        this.netSyncTimer = 0;
        this._sendNetworkState();
      }

      if (this.shark.isAirborne) {
        if (!this.wasAirborne) {
          this.ecosystem.spawnBloodBurst(this.shark.position, 24, true);
          this.maxAirTimeThisJump = 0;
        }
        this.maxAirTimeThisJump = Math.max(this.maxAirTimeThisJump, this.shark.airTime);
      } else if (this.wasAirborne) {
        this.ecosystem.spawnBloodBurst(this.shark.position, 28, true);
        if (this.maxAirTimeThisJump >= 0.65) {
          const bonus = Math.round(this.maxAirTimeThisJump * 190);
          this.score += bonus;
          this.shark.addXp(28);
          this.spawnScorePopup(
            this.shark.position,
            `Phi Thân Đại Dương! +${bonus} Điểm`,
            '#00f5d4'
          );
        }
      }
      this.wasAirborne = this.shark.isAirborne;

      this.world.update(dt, this.shark.position);
      this.ecosystem.update(dt, this.shark);

      this._checkPreyCollisions(this.shark.lungeTimer > 0);
      this._checkSharkPvpCollisions(this.shark.lungeTimer > 0);
      this._checkMineCollisions();

      if (this.shark.hp <= 0) {
        this.gameOver();
      }

      this._updateCamera(dt);
      this._updateHud(dt);
    } else {
      // Showcase 3D Shark swimming in the left viewport bay of the Asymmetric Lobby
      const t = performance.now() * 0.00065;
      this.shark.swimCycle += dt * 6.2;
      this.shark.bodyGroup.rotation.y = Math.sin(this.shark.swimCycle) * 0.06;
      for (let i = 0; i < this.shark.tailSegments.length; i++) {
        this.shark.tailSegments[i].rotation.y =
          Math.sin(this.shark.swimCycle - i * 0.8) * 0.24 * (1 + i * 0.15);
      }
      this.world.update(dt, this.shark.position);

      const orbitRadius = 7.2 + this.shark.scale * 1.4;
      this.camera.position.set(
        this.shark.position.x + Math.cos(t) * orbitRadius,
        this.shark.position.y + 1.8 + this.shark.scale * 0.4,
        this.shark.position.z + Math.sin(t) * orbitRadius
      );
      // Offset lookAt slightly so the 3D shark sits cleanly in the left showcase stage
      this._tmpVec1.copy(this.shark.position);
      if (window.innerWidth > 960) {
        this._tmpVec1.x -= Math.sin(t) * 1.8;
        this._tmpVec1.z += Math.cos(t) * 1.8;
      }
      this.camera.lookAt(this._tmpVec1);
    }

    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new SharkSimulatorGame();
});
