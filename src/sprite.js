import * as THREE from 'three';

// Painted cut-outs stand in the 3D world as planes that face the camera, anchored at
// their feet. All of them share the camera pitch so the art is never foreshortened.

export const billboards = new Set();
export const look = { pitch: THREE.MathUtils.degToRad(50), tint: new THREE.Color(1, 0.97, 0.9) };

const shadowTex = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(40,28,20,0.62)');
  grad.addColorStop(0.55, 'rgba(40,28,20,0.32)');
  grad.addColorStop(1, 'rgba(40,28,20,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();

export function blobShadow(width, depth = width * 0.45, opacity = 1) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity }),
  );
  m.rotation.x = -Math.PI / 2;
  m.scale.set(width, depth, 1);
  m.position.y = 0.02;
  m.renderOrder = -1;
  return m;
}

/**
 * A billboard sprite. `height` is in world units; width follows the texture aspect.
 * `anchorY` is how far up the image the feet are (0 = bottom edge).
 */
export class Billboard extends THREE.Group {
  constructor(texture, height, { anchorY = 0.02, shadow = 0.8, shadowDepth, flip = false } = {}) {
    super();
    this.material = new THREE.MeshBasicMaterial({
      map: texture, transparent: true, alphaTest: 0.06, color: look.tint.clone(),
    });
    this.plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.material);
    this.tilt = new THREE.Group(); // tilt + squash happen here
    this.tilt.add(this.plane);
    this.add(this.tilt);
    this.baseHeight = height;
    this.anchorY = anchorY;
    this.flip = flip;
    this.squash = new THREE.Vector2(1, 1);
    this.flash = 0;
    this.setTexture(texture);
    if (shadow) {
      this.shadow = blobShadow(this.width * shadow, shadowDepth);
      this.add(this.shadow);
    }
    billboards.add(this);
  }

  setTexture(texture, height = this.baseHeight) {
    const img = texture.image;
    const aspect = img ? img.width / img.height : 1;
    this.material.map = texture;
    this.height = height;
    this.width = height * aspect;
    this.plane.position.y = height * (0.5 - this.anchorY);
    this.applyScale();
  }

  applyScale() {
    this.plane.scale.set(this.width * (this.flip ? -1 : 1) * this.squash.x, this.height * this.squash.y, 1);
    this.plane.position.y = this.height * this.squash.y * (0.5 - this.anchorY);
  }

  setFlip(f) {
    if (f !== this.flip) { this.flip = f; this.applyScale(); }
  }

  setSquash(x, y) {
    this.squash.set(x, y);
    this.applyScale();
  }

  /** lift the sprite off the ground (flying) while its shadow stays on the ground */
  setLift(y) {
    this.tilt.position.y = y;
  }

  dispose() {
    billboards.delete(this);
    this.removeFromParent();
  }
}

const FLASH = new THREE.Color(2.2, 2.2, 2.2);

export function updateBillboards() {
  for (const b of billboards) {
    b.tilt.rotation.x = -look.pitch * 0.85;
    b.material.color.copy(look.tint);
    if (b.flash > 0) b.material.color.lerp(FLASH, Math.min(1, b.flash));
  }
}
