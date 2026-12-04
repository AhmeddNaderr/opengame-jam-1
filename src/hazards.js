import * as THREE from 'three';
import { tex } from './assets.js';
import { Billboard, blobShadow } from './sprite.js';
import { dustPuff, spawn, featherBurst } from './fx.js';
import { sfx } from './audio.js';

const v = (x, y, z) => new THREE.Vector3(x, y, z);

/**
 * The cat hides by a bush. When the pigeon is on the ground nearby it winds up and
 * pounces at where the pigeon is. Flying past is safe; that is the lesson.
 */
export class Cat {
  constructor(scene, hide) {
    this.hide = hide.clone();
    this.sprite = new Billboard(tex['char-cat-crouch'], 1.25, { shadow: 0.7 });
    this.sprite.position.copy(hide);
    scene.add(this.sprite);
    this.pos = this.sprite.position;
    this.state = 'hide';
    this.t = 0;
    this.from = new THREE.Vector3();
    this.to = new THREE.Vector3();
    this.alert = new Billboard(makeAlertTex(), 0.8, { shadow: 0 });
    this.alert.visible = false;
    scene.add(this.alert);
    this.enabled = true;
    this.range = 5.2;
  }

  set(name, h, flip = false) {
    if (this.sprite.material.map !== tex[name] || this.sprite.height !== h) this.sprite.setTexture(tex[name], h);
    this.sprite.setFlip(flip);
  }

  forcePounce(pigeon) {
    this.state = 'windup';
    this.t = 0.4;
    this.target = pigeon.pos.clone();
  }

  update(dt, pigeon) {
    this.t -= dt;
    const dx = pigeon.pos.x - this.pos.x, dz = pigeon.pos.z - this.pos.z;
    const dist = Math.hypot(dx, dz);
    const s = this.sprite;
    this.alert.visible = false;

    switch (this.state) {
      case 'hide': {
        this.set('char-cat-crouch', 1.15, dx > 0);
        // tail flick
        s.setSquash(1, 1 + Math.sin(performance.now() / 300) * 0.02);
        const onGround = pigeon.y < 0.6 && pigeon.state !== 'dizzy';
        if (this.enabled && onGround && dist < this.range && pigeon.invuln <= 0) {
          this.state = 'windup';
          this.t = 0.55;
          sfx.meow();
        }
        break;
      }
      case 'windup': {
        this.set('char-cat-crouch', 1.15, dx > 0);
        s.setSquash(1.08 + Math.sin(this.t * 60) * 0.04, 0.88);
        this.alert.visible = true;
        this.alert.position.set(this.pos.x, 1.6 + Math.sin(this.t * 20) * 0.08, this.pos.z);
        if (this.t <= 0) {
          this.state = 'pounce';
          this.t = 0.5;
          this.from.copy(this.pos);
          // aim at where the pigeon will be, a little short so it can be dodged
          this.to.set(pigeon.pos.x + pigeon.vel.x * 0.25, 0, pigeon.pos.z + pigeon.vel.z * 0.25);
          const len = this.to.distanceTo(this.from);
          if (len > 6) this.to.lerpVectors(this.from, this.to, 6 / len);
          dustPuff(this.pos, 6, 1.3);
        }
        break;
      }
      case 'pounce': {
        const k = 1 - Math.max(0, this.t) / 0.5;
        this.pos.lerpVectors(this.from, this.to, k);
        const arc = Math.sin(k * Math.PI) * 1.4;
        s.setLift(arc);
        this.set('char-cat-pounce', 1.4, this.to.x < this.from.x);
        s.shadow.scale.set(1.3 / (1 + arc * 0.3), 0.55 / (1 + arc * 0.3), 1);
        // catch check
        const pd = Math.hypot(pigeon.pos.x - this.pos.x, pigeon.pos.z - this.pos.z);
        if (pd < 1.05 && Math.abs(pigeon.y - arc) < 1.3) {
          if (pigeon.hit(this.pos.x, this.pos.z)) this.onCatch?.();
        }
        if (this.t <= 0) {
          s.setLift(0);
          this.state = 'recover';
          this.t = 1.3;
          dustPuff(this.pos, 6, 1.2);
          sfx.land();
        }
        break;
      }
      case 'recover': {
        this.set('char-cat-front', 1.55);
        if (this.t <= 0) { this.state = 'return'; }
        break;
      }
      case 'return': {
        const rx = this.hide.x - this.pos.x, rz = this.hide.z - this.pos.z;
        const rd = Math.hypot(rx, rz);
        this.set('char-cat-side', 1.3, rx > 0); // side art faces left
        s.setLift(Math.abs(Math.sin(performance.now() / 110)) * 0.08);
        if (rd < 0.1) {
          this.pos.copy(this.hide);
          s.setLift(0);
          this.state = 'hide';
        } else {
          const step = Math.min(rd, 3.0 * dt);
          this.pos.x += (rx / rd) * step;
          this.pos.z += (rz / rd) * step;
        }
        break;
      }
      default: break;
    }
  }
}

function makeAlertTex() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 96;
  const g = c.getContext('2d');
  g.fillStyle = '#fff6e6';
  g.strokeStyle = '#d9483b';
  g.lineWidth = 6;
  g.beginPath();
  g.ellipse(32, 44, 26, 40, 0, 0, Math.PI * 2);
  g.fill(); g.stroke();
  g.fillStyle = '#d9483b';
  g.font = '900 60px sans-serif';
  g.textAlign = 'center';
  g.fillText('!', 32, 66);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * Falling flower pots: a warning shadow grows on the ground, then the pot drops.
 */
export class PotDropper {
  constructor(scene) {
    this.scene = scene;
    this.pots = [];
    this.timer = 6;
    this.enabled = false;
    this.interval = [5.5, 9];
  }

  drop(x, z) {
    const warn = blobShadow(1.6, 1.6, 0);
    warn.material = warn.material.clone();
    warn.material.color = new THREE.Color(0.9, 0.2, 0.15);
    warn.position.set(x, 0.03, z);
    this.scene.add(warn);
    const pot = new Billboard(tex['hz-flowerpot'], 1.3, { shadow: 0 });
    pot.position.set(x, 0, z);
    pot.setLift(14);
    this.scene.add(pot);
    this.pots.push({ warn, pot, t: 1.4, x, z, y: 14, vy: 0, smashed: false });
    sfx.warn();
  }

  update(dt, pigeon) {
    if (this.enabled) {
      this.timer -= dt;
      if (this.timer <= 0 && pigeon.state !== 'dizzy') {
        this.timer = this.interval[0] + Math.random() * (this.interval[1] - this.interval[0]);
        const lead = 1.0;
        this.drop(pigeon.pos.x + pigeon.vel.x * lead, pigeon.pos.z + pigeon.vel.z * lead);
      }
    }
    for (const p of this.pots) {
      p.t -= dt;
      if (!p.smashed) {
        const k = 1 - Math.max(0, p.t) / 1.4;
        p.warn.scale.set(0.4 + k * 1.3, 0.4 + k * 1.3, 1);
        p.warn.material.opacity = 0.25 + k * 0.6;
        if (p.t < 0.45) {
          p.vy -= 60 * dt;
          p.y = Math.max(0, p.y + p.vy * dt);
          p.pot.setLift(p.y);
          p.pot.material.map = tex['hz-flowerpot'];
        }
        if (p.y <= 0) {
          p.smashed = true;
          p.t = 0.6;
          this.scene.remove(p.warn);
          p.pot.dispose();
          dustPuff(v(p.x, 0, p.z), 9, 1.6);
          for (let i = 0; i < 6; i++) {
            const a = Math.random() * Math.PI * 2;
            spawn({ map: tex['hz-flowerpot'], pos: v(p.x, 0.3, p.z), vel: v(Math.cos(a) * 3, 3 + Math.random() * 2, Math.sin(a) * 3), size: 0.32, life: 0.7, gravity: 14, spin: 8 });
          }
          sfx.smash();
          const d = Math.hypot(pigeon.pos.x - p.x, pigeon.pos.z - p.z);
          if (d < 1.0 && pigeon.y < 1.4) pigeon.hit(p.x, p.z) && this.onHit?.();
        }
      }
    }
    this.pots = this.pots.filter((p) => !(p.smashed && p.t <= 0));
  }

  clear() {
    for (const p of this.pots) { this.scene.remove(p.warn); p.pot.dispose(); }
    this.pots = [];
  }
}

export function thistleCheck(pigeon, thistles) {
  if (pigeon.y > 0.8) return false;
  for (const t of thistles) {
    if (Math.hypot(pigeon.pos.x - t.position.x, pigeon.pos.z - t.position.z) < 0.75) {
      if (pigeon.hit(t.position.x, t.position.z)) {
        featherBurst(pigeon.pos, 3);
        return true;
      }
    }
  }
  return false;
}
