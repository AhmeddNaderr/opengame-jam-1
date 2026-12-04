import * as THREE from 'three';
import { loadAssets, tex } from './assets.js';
import { buildWorld, places, uniforms, PLAZA_R, occluders } from './world.js';
import { updateBillboards, look, Billboard } from './sprite.js';
import { initFx, updateFx, initAmbient, updateAmbient, fountainSpray, deliveryBurst, sparkle, dustPuff } from './fx.js';
import { Pigeon } from './pigeon.js';
import { Cat, PotDropper, thistleCheck } from './hazards.js';
import { sfx, unlockAudio } from './audio.js';
import { initOverlays } from './overlays.js';
import { initDevConsole } from './dev.js';

const $ = (id) => document.getElementById(id);

// ---------- renderer, scene, camera ----------
const canvas = $('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x24331d);
scene.fog = new THREE.Fog(0x2b3a22, 42, 70);

const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 200);
export const cam = {
  pitch: 50, distance: 31, follow: 0.08, lead: 1.2, free: false,
  target: new THREE.Vector3(), yawFree: 0,
};

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// ---------- input ----------
const keys = new Set();
const input = { x: 0, z: 0, flapPressed: false, flapHeld: false, staminaEmpty: false };
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  if (!keys.has(e.code) && e.code === 'Space') input.flapPressed = true;
  keys.add(e.code);
  if (e.code === 'Enter' && game.state !== 'play') startGame();
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => keys.clear());

function readInput() {
  let x = 0, z = 0;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
  if (keys.has('KeyW') || keys.has('ArrowUp')) z -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) z += 1;
  const l = Math.hypot(x, z);
  input.x = l ? x / l : 0;
  input.z = l ? z / l : 0;
  input.flapHeld = keys.has('Space');
}

// ---------- game state ----------
const ROUND = 5;
const LETTER_TIME = 32;
export const game = {
  state: 'loading', // loading | title | play | end
  time: 0,
  timeScale: 1,
  delivered: 0,
  stars: [],
  order: [],
  current: null, // recipient for the letter being carried / waiting
  letterTime: LETTER_TIME,
  phase: 'pickup', // pickup | deliver
  hud: true,
};

let pigeon, cat, pots, letterPickup, marker, ring, fountain;

function makeRing() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.strokeStyle = 'rgba(255,240,200,0.95)';
  g.lineWidth = 9;
  g.setLineDash([16, 10]);
  g.beginPath(); g.arc(64, 64, 52, 0, Math.PI * 2); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.04;
  return m;
}

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function startGame() {
  unlockAudio();
  $('title').classList.add('hidden');
  $('end').classList.add('hidden');
  if (game.hud) $('hud').classList.remove('hidden');
  game.state = 'play';
  game.delivered = 0;
  game.stars = [];
  game.order = shuffle([...places.recipients]);
  pigeon.reset(0, PLAZA_R - 3);
  pots.clear();
  pots.enabled = false;
  nextLetter();
  renderStars();
  toast('Fetch the letter from the post office!');
}

function nextLetter() {
  game.current = game.order[game.delivered];
  game.phase = 'pickup';
  game.letterTime = LETTER_TIME;
  letterPickup.visible = true;
  letterPickup.position.copy(places.pickup);
  marker.visible = false;
  ring.position.set(places.pickup.x, 0.04, places.pickup.z);
  $('hud-timer').classList.add('hidden');
  setTask(`Pick up the letter at the <b>post office</b>.`);
}

function pickUp() {
  game.phase = 'deliver';
  letterPickup.visible = false;
  pigeon.carrying = game.current;
  sparkle(pigeon.pos, 10);
  sfx.pickup();
  const r = game.current;
  ring.position.set(r.x, 0.04, r.z + 0.4);
  marker.visible = true;
  $('hud-timer').classList.remove('hidden');
  setTask(`Deliver to <b>${r.name}</b>.`);
  toast(`For ${r.name}!`);
}

function deliver() {
  const r = game.current;
  const left = game.letterTime;
  const stars = left > LETTER_TIME * 0.5 ? 3 : left > LETTER_TIME * 0.22 ? 2 : 1;
  game.stars.push(stars);
  game.delivered += 1;
  pigeon.carrying = null;
  pigeon.pose('char-pigeon-deliver', 0.9);
  deliveryBurst(r.pos);
  r.sprite.bounce = 0.6;
  sfx.deliver();
  toast(['', 'Delivered!', 'Nice delivery!', 'Speedy delivery!'][stars] + ' ' + '★'.repeat(stars));
  renderStars();
  if (game.delivered === 1) pots.enabled = true; // pots start after the first letter
  if (game.delivered >= ROUND) {
    setTimeout(() => endGame(true), 1100);
    game.phase = 'done';
    marker.visible = false;
    $('hud-timer').classList.add('hidden');
  } else {
    nextLetter();
  }
}

function lateLetter() {
  // out of time: the letter still has to go, but it only earns one star at most
  game.letterTime = 0;
}

function endGame(won) {
  game.state = 'end';
  $('hud').classList.add('hidden');
  const total = game.stars.reduce((a, b) => a + b, 0);
  $('end-title').textContent = won ? 'All letters delivered!' : 'Out of time';
  $('end-stars').innerHTML = starsHtml(total, ROUND * 3);
  $('end-text').textContent = `${total} of ${ROUND * 3} stars. ${total >= 13 ? 'The park thanks you, courier!' : 'Faster routes earn more stars.'}`;
  $('end').classList.remove('hidden');
  pigeon.pose('char-pigeon-celebrate', 999);
}

function starsHtml(n, max) {
  let s = '';
  for (let i = 0; i < max; i++) s += i < n ? '★' : '<span class="off">★</span>';
  return s;
}
function renderStars() {
  $('hud-delivered').textContent = `${game.delivered} / ${ROUND}`;
  $('hud-stars').innerHTML = game.stars.map((s) => starsHtml(s, 3)).join(' ');
}
function setTask(html) { $('hud-task').innerHTML = html; }
let toastTimer = 0;
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 1600);
}

// ---------- HUD pointer toward the current goal ----------
const tmp = new THREE.Vector3();
function updatePointer() {
  const ptr = $('pointer');
  if (game.state !== 'play' || game.phase === 'done') { ptr.classList.add('hidden'); return; }
  const goal = game.phase === 'pickup' ? places.pickup : game.current.pos;
  tmp.set(goal.x, 2.6, goal.z).project(camera);
  const w = window.innerWidth, h = window.innerHeight;
  let sx = (tmp.x * 0.5 + 0.5) * w, sy = (-tmp.y * 0.5 + 0.5) * h;
  const margin = 60, top = 110;
  const on = sx > margin && sx < w - margin && sy > top && sy < h - margin && tmp.z < 1;
  ptr.classList.toggle('hidden', on);
  if (!on) {
    const cx = w / 2, cy = h / 2;
    const ang = Math.atan2(sy - cy, sx - cx);
    const k = Math.min((w / 2 - margin) / Math.abs(Math.cos(ang) || 1e-3), (h / 2 - margin) / Math.abs(Math.sin(ang) || 1e-3));
    sx = cx + Math.cos(ang) * k;
    sy = Math.max(top, cy + Math.sin(ang) * k);
    ptr.style.left = `${sx}px`;
    ptr.style.top = `${sy}px`;
    ptr.style.setProperty('--angle', `${ang}rad`);
  }
}

// ---------- main loop ----------
let lastNow = performance.now();
let staminaShake = 0;
let lastTick = 0;

function frame() {
  requestAnimationFrame(frame);
  const now = performance.now();
  const rawDt = Math.min(Math.max((now - lastNow) / 1000, 0), 1 / 20);
  lastNow = now;
  const dt = rawDt * game.timeScale;
  game.time += dt;
  uniforms.uTime.value = game.time;
  readInput();

  if (pigeon) {
    const playing = game.state === 'play';
    if (!playing) { input.x = 0; input.z = 0; input.flapPressed = false; input.flapHeld = false; }
    pigeon.update(dt, input);
    input.flapPressed = false;
    if (input.staminaEmpty) { staminaShake = 0.3; input.staminaEmpty = false; }
    cat.update(dt, pigeon);
    pots.update(dt, pigeon);
    if (playing) {
      thistleCheck(pigeon, places.thistles);
      const r = game.current;
      if (game.phase === 'pickup' && pigeon.pos.distanceTo(places.pickup) < 1.4 && pigeon.y < 2.5) pickUp();
      else if (game.phase === 'deliver' && Math.hypot(pigeon.pos.x - r.x, pigeon.pos.z - r.z) < 1.6 && pigeon.y < 2.5) deliver();
      if (game.phase === 'deliver') {
        const before = game.letterTime;
        game.letterTime = Math.max(0, game.letterTime - dt);
        if (before > 0 && game.letterTime === 0) lateLetter();
        const secs = Math.ceil(game.letterTime);
        $('hud-time').textContent = secs;
        $('hud-timer').classList.toggle('low', game.letterTime < 8);
        if (game.letterTime < 8 && game.letterTime > 0 && Math.ceil(before) !== secs && secs !== lastTick) { sfx.tick(); lastTick = secs; }
      }
    }
    // goal visuals
    letterPickup.setLift(0.6 + Math.sin(game.time * 3) * 0.15);
    if (game.current) {
      marker.position.set(game.current.x, 0, game.current.z);
      marker.setLift(2.4 + Math.sin(game.time * 3.5) * 0.18);
    }
    ring.rotation.z += dt * 0.6;
    ring.scale.setScalar(1 + Math.sin(game.time * 4) * 0.06);
    for (const r of places.recipients) {
      r.sprite.bounce = Math.max(0, (r.sprite.bounce || 0) - dt);
      const b = r.sprite.bounce;
      const idle = Math.sin(game.time * 2 + r.x) * 0.02;
      r.sprite.setSquash(1 - idle + Math.sin(b * 20) * b * 0.25, 1 + idle - Math.sin(b * 20) * b * 0.25);
      r.sprite.setLift(Math.abs(Math.sin(b * 10)) * b * 0.8);
    }

    // trees between the camera and the pigeon fade so it never gets lost
    for (const o of occluders) {
      const dz = o.position.z - pigeon.pos.z;
      const behind = dz > 0.3 && dz < o.height * 0.95 && Math.abs(o.position.x - pigeon.pos.x) < o.width * 0.42;
      const target = behind ? 0.3 : 1;
      o.material.opacity += (target - o.material.opacity) * Math.min(1, rawDt * 8);
    }

    // HUD
    $('stamina-fill').style.width = `${pigeon.stamina * 100}%`;
    staminaShake -= rawDt;
    $('stamina').classList.toggle('empty', staminaShake > 0);
    updatePointer();

    // camera follows with a little lead in the travel direction
    if (!cam.free) {
      tmp.set(pigeon.pos.x + pigeon.vel.x * cam.lead * 0.25, 0, pigeon.pos.z + pigeon.vel.z * cam.lead * 0.25);
      tmp.x = THREE.MathUtils.clamp(tmp.x, -12, 12);
      tmp.z = THREE.MathUtils.clamp(tmp.z, -15, 12);
      cam.target.lerp(tmp, 1 - Math.pow(1 - cam.follow, rawDt * 60));
    }
    updateAmbient(dt, cam.target, game.time);
    fountainSpray(dt, fountainState);
  }

  const p = THREE.MathUtils.degToRad(cam.pitch);
  look.pitch = p;
  camera.position.set(
    cam.target.x + Math.sin(cam.yawFree) * Math.cos(p) * cam.distance,
    cam.target.y + Math.sin(p) * cam.distance,
    cam.target.z + Math.cos(cam.yawFree) * Math.cos(p) * cam.distance,
  );
  camera.lookAt(cam.target);

  updateFx(dt);
  updateBillboards();
  renderer.render(scene, camera);
}
const fountainState = {};

// ---------- boot ----------
async function boot() {
  await loadAssets();
  ({ fountain } = buildWorld(scene));
  initFx(scene);
  pigeon = new Pigeon(scene);
  pigeon.reset(0, PLAZA_R - 3);
  cam.target.copy(pigeon.pos);
  cat = new Cat(scene, places.catHide);
  cat.onCatch = () => {};
  pots = new PotDropper(scene);

  letterPickup = new Billboard(tex['pk-letter'], 0.9, { shadow: 0.6 });
  scene.add(letterPickup);
  marker = new Billboard(tex['pk-letter'], 0.8, { shadow: 0 });
  scene.add(marker);
  ring = makeRing();
  scene.add(ring);

  const flowerSpots = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.4;
    flowerSpots.push(new THREE.Vector3(Math.cos(a) * (PLAZA_R + 1.3), 0, Math.sin(a) * (PLAZA_R + 1.3)));
  }
  initAmbient(flowerSpots);
  initOverlays();
  initDevConsole({ game, cam, pigeon, cat, pots, uniforms, look, scene, renderer, startGame, toast, dustPuff });

  game.state = 'title';
  $('start').addEventListener('click', startGame);
  $('again').addEventListener('click', startGame);
  window.__pigeon = { game, pigeon, cat, pots, cam, places }; // for automated play tests
}

boot();
frame();
