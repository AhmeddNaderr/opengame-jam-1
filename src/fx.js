import * as THREE from 'three';
import { fx, tex } from './assets.js';

// One shared particle system for ambient life and action feedback.

const MAX = 360;
const pool = [];
let scene;

export function initFx(s) {
  scene = s;
  for (let i = 0; i < MAX; i++) {
    const m = new THREE.SpriteMaterial({ transparent: true, depthWrite: false });
    const sp = new THREE.Sprite(m);
    sp.visible = false;
    sp.userData = { life: 0 };
    scene.add(sp);
    pool.push(sp);
  }
}

function take() {
  for (const p of pool) if (!p.visible) return p;
  return null;
}

/**
 * spawn(opts): map, pos, vel, size, life, gravity, drag, spin, fadeIn, grow, flutter
 */
export function spawn(o) {
  const p = take();
  if (!p) return null;
  const d = p.userData;
  p.material.map = o.map;
  p.material.rotation = o.rot ?? Math.random() * Math.PI * 2;
  p.material.opacity = o.fadeIn ? 0 : (o.opacity ?? 1);
  p.material.blending = o.additive ? THREE.AdditiveBlending : THREE.NormalBlending;
  p.material.needsUpdate = true;
  p.position.copy(o.pos);
  const img = o.map.image;
  d.aspect = img ? img.width / img.height : 1;
  d.size = o.size ?? 0.5;
  d.vel = (o.vel ?? new THREE.Vector3()).clone();
  d.life = d.maxLife = o.life ?? 1;
  d.gravity = o.gravity ?? 0;
  d.drag = o.drag ?? 0;
  d.spin = o.spin ?? 0;
  d.grow = o.grow ?? 0;
  d.opacity = o.opacity ?? 1;
  d.fadeIn = o.fadeIn ?? 0;
  d.flutter = o.flutter ?? 0;
  d.t = Math.random() * 10;
  d.ground = o.ground ?? true;
  p.scale.set(d.size * d.aspect, d.size, 1);
  p.visible = true;
  return p;
}

export function updateFx(dt) {
  for (const p of pool) {
    if (!p.visible) continue;
    const d = p.userData;
    d.life -= dt;
    if (d.life <= 0) { p.visible = false; continue; }
    d.t += dt;
    d.vel.y -= d.gravity * dt;
    d.vel.multiplyScalar(Math.max(0, 1 - d.drag * dt));
    p.position.addScaledVector(d.vel, dt);
    if (d.ground && p.position.y < 0.05) { p.position.y = 0.05; d.vel.set(0, 0, 0); }
    p.material.rotation += d.spin * dt;
    const k = 1 - d.life / d.maxLife; // 0 -> 1
    const s = d.size * (1 + d.grow * k);
    const fl = d.flutter ? 0.35 + 0.65 * Math.abs(Math.sin(d.t * d.flutter)) : 1;
    p.scale.set(s * d.aspect * fl, s, 1);
    let a = d.opacity;
    if (d.fadeIn && k < d.fadeIn) a *= k / d.fadeIn;
    if (k > 0.65) a *= (1 - k) / 0.35;
    p.material.opacity = a;
  }
}

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[(Math.random() * arr.length) | 0];
const v = (x, y, z) => new THREE.Vector3(x, y, z);

export function dustPuff(pos, n = 4, power = 1) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    spawn({
      map: pick(fx.dust), pos: v(pos.x + Math.cos(a) * 0.2, 0.15, pos.z + Math.sin(a) * 0.2),
      vel: v(Math.cos(a) * rnd(0.8, 1.8) * power, rnd(0.2, 0.7), Math.sin(a) * rnd(0.8, 1.8) * power),
      size: rnd(0.35, 0.6) * power, life: rnd(0.4, 0.7), drag: 4, grow: 0.9, opacity: 0.85,
    });
  }
}

export function featherBurst(pos, n = 5, up = 1) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    spawn({
      map: pick(fx.feathers), pos: v(pos.x, pos.y + rnd(0.4, 1.0), pos.z),
      vel: v(Math.cos(a) * rnd(0.6, 2.2), rnd(0.8, 2.4) * up, Math.sin(a) * rnd(0.6, 2.2)),
      size: rnd(0.3, 0.45), life: rnd(1.0, 1.8), gravity: 1.6, drag: 2.2, spin: rnd(-3, 3),
    });
  }
}

export function sparkle(pos, n = 6, spread = 1) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    spawn({
      map: pick(fx.sparkles), pos: v(pos.x + rnd(-0.3, 0.3), pos.y + rnd(0.3, 1.4), pos.z + rnd(-0.3, 0.3)),
      vel: v(Math.cos(a) * rnd(0.5, 1.6) * spread, rnd(0.6, 2.2), Math.sin(a) * rnd(0.5, 1.6) * spread),
      size: rnd(0.35, 0.7), life: rnd(0.5, 0.9), drag: 2.5, spin: rnd(-2, 2), grow: -0.5, additive: true, ground: false,
    });
  }
}

export function deliveryBurst(pos) {
  spawn({
    map: tex['fx-delivery-burst'], pos: v(pos.x, pos.y + 1.4, pos.z), size: 1.2, life: 0.9, grow: 2.6, rot: 0, spin: 0.6, ground: false,
  });
  sparkle(pos, 14, 2);
}

/** cosy ambient life around the camera target: drifting leaves and petals, butterflies */
const butterflies = [];
export function initAmbient(flowerSpots) {
  for (let i = 0; i < 7; i++) {
    const home = flowerSpots[i % flowerSpots.length];
    const p = spawn({ map: fx.butterflies[i % fx.butterflies.length], pos: home.clone().setY(1), size: 0.42, life: 1e9, flutter: 14, rot: 0, ground: false });
    if (p) butterflies.push({ p, home, t: Math.random() * 100, seed: Math.random() * 10 });
  }
}

let leafTimer = 0;
export function updateAmbient(dt, center, time) {
  leafTimer -= dt;
  if (leafTimer <= 0) {
    leafTimer = rnd(0.15, 0.4);
    const leafMaps = fx.leaves.filter((_, i) => i !== 3 && i !== 8);
    spawn({
      map: pick(leafMaps), pos: v(center.x + rnd(-16, 16), rnd(6, 10), center.z + rnd(-14, 10)),
      vel: v(rnd(0.6, 1.4), rnd(-0.9, -0.5), rnd(-0.2, 0.3)), size: rnd(0.22, 0.38), life: rnd(7, 11),
      spin: rnd(-1.5, 1.5), fadeIn: 0.1, flutter: rnd(1.5, 3),
    });
  }
  for (const b of butterflies) {
    b.t += dt;
    const t = b.t * 0.6 + b.seed;
    b.p.position.set(
      b.home.x + Math.sin(t) * 1.6 + Math.sin(t * 2.3) * 0.5,
      1.0 + Math.sin(t * 3.1) * 0.35 + 0.4,
      b.home.z + Math.cos(t * 0.8) * 1.2,
    );
    b.p.userData.life = 1e9;
  }
}

/** fountain spray */
export function fountainSpray(dt, state) {
  state.t = (state.t || 0) - dt;
  if (state.t > 0) return;
  state.t = 0.05;
  const a = Math.random() * Math.PI * 2;
  spawn({
    map: fx.sparkles[(Math.random() * 8) | 0], pos: v(0, 3.9, 0.6),
    vel: v(Math.cos(a) * rnd(0.9, 1.3), rnd(1.0, 1.8), Math.sin(a) * rnd(0.9, 1.3)),
    size: rnd(0.12, 0.22), life: 1.0, gravity: 5, additive: true, opacity: 0.8, ground: false,
  });
}
