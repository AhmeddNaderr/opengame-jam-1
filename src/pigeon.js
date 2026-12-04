import * as THREE from 'three';
import { tex } from './assets.js';
import { Billboard } from './sprite.js';
import { resolveCollisions, colliders } from './world.js';
import { dustPuff, featherBurst } from './fx.js';
import { sfx } from './audio.js';

export const tune = {
  walkSpeed: 4.6,
  airSpeed: 7.0,
  flapPower: 6.4,
  gravity: 16,
  glideFall: 1.3,
  maxHeight: 5.5,
  flapCost: 0.17,
  glideCost: 0.12, // per second
  regen: 0.55, // per second on the ground
  hopRate: 7.5,
};

const HEIGHT = 1.75; // world units, standing

export class Pigeon {
  constructor(scene) {
    this.sprite = new Billboard(tex['char-pigeon-front'], HEIGHT, { shadow: 0.75, anchorY: 0.03 });
    scene.add(this.sprite);
    this.pos = this.sprite.position;
    this.vel = new THREE.Vector3();
    this.y = 0; // height above ground
    this.vy = 0;
    this.stamina = 1;
    this.facing = new THREE.Vector2(0, 1);
    this.hopT = 0;
    this.flapAnim = 0;
    this.state = 'ground'; // ground | air | dizzy | pose
    this.stateT = 0;
    this.poseTex = null;
    this.carrying = null;
    this.invuln = 0;
    this.god = false;
    this.onFloor = true;
  }

  reset(x, z) {
    this.pos.set(x, 0, z);
    this.y = 0; this.vy = 0; this.vel.set(0, 0, 0);
    this.stamina = 1; this.state = 'ground'; this.carrying = null; this.invuln = 0;
    this.facing.set(0, 1);
  }

  get grounded() { return this.onFloor; }

  hit(fromX, fromZ) {
    if (this.invuln > 0 || this.god || this.state === 'dizzy') return false;
    this.state = 'dizzy';
    this.stateT = 1.3;
    this.invuln = 2.6;
    const dx = this.pos.x - fromX, dz = this.pos.z - fromZ;
    const d = Math.hypot(dx, dz) || 1;
    this.vel.set((dx / d) * 6, 0, (dz / d) * 6);
    this.vy = Math.max(this.vy, 4);
    this.sprite.flash = 1;
    featherBurst(new THREE.Vector3(this.pos.x, this.y, this.pos.z), 9, 1.3);
    sfx.hit();
    return true;
  }

  pose(name, time) {
    this.state = 'pose';
    this.stateT = time;
    this.poseTex = tex[name];
  }

  update(dt, input) {
    this.invuln = Math.max(0, this.invuln - dt);
    this.sprite.flash = Math.max(0, this.sprite.flash - dt * 4);
    const spr = this.sprite;

    // ---- movement input ----
    let mx = 0, mz = 0;
    if (this.state === 'ground' || this.state === 'air') {
      mx = input.x; mz = input.z;
    }
    const moving = Math.hypot(mx, mz) > 0.1;
    if (moving) this.facing.set(mx, mz).normalize();

    // ---- flap / glide ----
    if (input.flapPressed && (this.state === 'ground' || this.state === 'air')) {
      if (this.stamina >= tune.flapCost * 0.5) {
        this.stamina = Math.max(0, this.stamina - tune.flapCost);
        const heightFactor = 1 - Math.min(1, this.y / tune.maxHeight);
        this.vy = Math.max(this.vy, 0) * 0.3 + tune.flapPower * (0.35 + 0.65 * heightFactor);
        this.state = 'air';
        this.flapAnim = 0.28;
        spr.setSquash(1.18, 0.82);
        featherBurst(new THREE.Vector3(this.pos.x, this.y, this.pos.z), 2, 0.6);
        if (this.grounded) dustPuff(this.pos, 5, 1.2);
        sfx.flap();
      } else {
        input.staminaEmpty = true;
      }
    }

    const gliding = this.state === 'air' && input.flapHeld && this.vy < 0 && this.stamina > 0;

    // ---- horizontal velocity ----
    const speed = this.state === 'air' ? tune.airSpeed : tune.walkSpeed;
    const accel = this.state === 'air' ? 7 : 18;
    if (this.state === 'dizzy') {
      this.vel.multiplyScalar(Math.max(0, 1 - 4 * dt));
    } else {
      this.vel.x += (mx * speed - this.vel.x) * Math.min(1, accel * dt);
      this.vel.z += (mz * speed - this.vel.z) * Math.min(1, accel * dt);
    }

    // ---- vertical ----
    const floor = this.floorAt(this.pos.x, this.pos.z);
    if (this.y > floor + 0.001 || this.vy > 0) {
      this.vy -= tune.gravity * dt * (gliding ? 0.35 : 1);
      if (gliding) {
        this.vy = Math.max(this.vy, -tune.glideFall);
        this.stamina = Math.max(0, this.stamina - tune.glideCost * dt);
      }
      this.y += this.vy * dt;
      if (this.y > tune.maxHeight) { this.y = tune.maxHeight; this.vy = Math.min(this.vy, 0); }
      if (this.y <= floor) {
        // land (on the ground, or on top of a bench, flower bed or the fountain rim)
        if (this.vy < -3) { dustPuff(new THREE.Vector3(this.pos.x, floor, this.pos.z), 5, 1); sfx.land(); spr.setSquash(1.25, 0.75); }
        this.y = floor;
        this.vy = 0;
      }
    } else {
      this.y = floor;
      this.vy = 0;
    }
    this.onFloor = this.y <= floor + 0.001 && this.vy <= 0;
    if (this.onFloor && this.state === 'air') this.state = 'ground';
    if (!this.onFloor && this.state === 'ground') this.state = 'air';

    this.pos.x += this.vel.x * dt;
    this.pos.z += this.vel.z * dt;
    resolveCollisions(this.pos, 0.45, this.y);

    if (this.grounded && this.state !== 'air') this.stamina = Math.min(1, this.stamina + tune.regen * dt);
    else if (this.state === 'ground') this.stamina = Math.min(1, this.stamina + tune.regen * 0.6 * dt);

    // ---- state timers ----
    if (this.state === 'dizzy' || this.state === 'pose') {
      this.stateT -= dt;
      if (this.stateT <= 0) this.state = this.y > 0.01 ? 'air' : 'ground';
    }

    // ---- animation: pick the painted view, then squash, stretch and hop ----
    this.animate(dt, moving, gliding);
  }

  /** height of the walkable surface under (x, z): the top of a low collider, else 0 */
  floorAt(x, z) {
    let f = 0;
    for (const c of colliders) {
      if (c.h > 2 || c.h > this.y + 0.25) continue;
      if (Math.hypot(x - c.x, z - c.z) < c.r) f = Math.max(f, c.h);
    }
    return f;
  }

  animate(dt, moving, gliding) {
    const spr = this.sprite;
    const fx = this.facing.x, fz = this.facing.y;
    let t = tex['char-pigeon-front'];
    let flip = false;
    let h = HEIGHT;

    if (this.state === 'dizzy') {
      t = tex['char-pigeon-stunned']; h = HEIGHT * 1.05;
    } else if (this.state === 'pose') {
      t = this.poseTex; h = HEIGHT * 1.1;
    } else if (this.state === 'air') {
      this.flapAnim -= dt;
      const sideways = Math.abs(fx) > Math.abs(fz) * 0.6;
      if (sideways) {
        t = this.flapAnim > 0.14 || (!gliding && this.vy > 0 && Math.sin(performance.now() / 70) > 0)
          ? tex['char-pigeon-fly-side'] : tex['char-pigeon-glide'];
        flip = fx < 0;
        h = HEIGHT * 1.05;
      } else {
        t = tex['char-pigeon-fly-top'];
        h = HEIGHT * 1.0;
        flip = fx < -0.2;
      }
    } else if (fz < -0.6) {
      t = tex['char-pigeon-back'];
      flip = fx < 0;
    } else if (Math.abs(fx) > 0.35) {
      t = tex['char-pigeon-34'];
      flip = fx < 0;
    } else {
      t = tex['char-pigeon-front'];
    }
    if (spr.material.map !== t || spr.height !== h) spr.setTexture(t, h);
    spr.setFlip(flip);

    // hop while walking: little parabola, squash at each landing
    let lift = this.y;
    if (this.state === 'ground' && moving && this.grounded) {
      const prev = this.hopT;
      this.hopT += dt * tune.hopRate;
      const ph = this.hopT % 1;
      lift += Math.sin(ph * Math.PI) * 0.28;
      if (Math.floor(this.hopT) !== Math.floor(prev)) {
        spr.setSquash(1.14, 0.86);
        sfx.hop();
        if (Math.random() < 0.5) dustPuff(this.pos, 1, 0.6);
      }
    } else if (this.state === 'ground') {
      this.hopT = 0;
      // idle breathing
      const b = Math.sin(performance.now() / 420) * 0.025;
      spr.setSquash(spr.squash.x + (1 - b - spr.squash.x) * 0.2, spr.squash.y + (1 + b - spr.squash.y) * 0.2);
    }
    if (this.state === 'air') {
      // gentle bank and bob
      lift += Math.sin(performance.now() / 160) * 0.05;
    }
    // ease squash back to 1
    spr.setSquash(spr.squash.x + (1 - spr.squash.x) * Math.min(1, dt * 10), spr.squash.y + (1 - spr.squash.y) * Math.min(1, dt * 10));
    spr.setLift(lift);

    // shadow shrinks and fades as the pigeon rises, so height always reads
    const s = 1 / (1 + this.y * 0.22);
    spr.shadow.scale.set(spr.width * 0.75 * s, spr.width * 0.34 * s, 1);
    spr.shadow.material.opacity = 0.35 + 0.65 * s;
    spr.shadow.position.y = 0.02 + this.floorAt(this.pos.x, this.pos.z);

    // blink while invulnerable
    spr.plane.visible = this.invuln > 0 && this.state !== 'dizzy' ? Math.floor(this.invuln * 12) % 2 === 0 : true;
  }
}
