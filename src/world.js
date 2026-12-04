import * as THREE from 'three';
import { tex } from './assets.js';
import { Billboard } from './sprite.js';

export const PLAZA_R = 11;
export const WORLD_R = 23;

/** circle colliders: {x, z, r, h} blocks the pigeon while it is lower than h */
export const colliders = [];
/** points of interest the game logic needs */
export const places = {};
/** tall props that turn see-through when the pigeon is behind them */
export const occluders = [];
export const uniforms = {
  uTime: { value: 0 },
  uSun: { value: new THREE.Color(1.0, 0.93, 0.8) },
  uDapple: { value: 0.55 },
  uShade: { value: 0.55 },
};

const GLSL_NOISE = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
    return v;
  }
`;

function rawTex(t) {
  // the ground shader works in sRGB values and converts once at the end
  const c = t.clone();
  c.colorSpace = THREE.NoColorSpace;
  c.needsUpdate = true;
  return c;
}

function makeGround() {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      ...uniforms,
      tCobble: { value: rawTex(tex['ground-cobble']) },
      tGrass: { value: rawTex(tex['ground-grass']) },
      tDirt: { value: rawTex(tex['ground-dirtpath']) },
      uPlazaR: { value: PLAZA_R },
    },
    vertexShader: /* glsl */ `
      varying vec2 vP;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vP = w.xz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D tCobble, tGrass, tDirt;
      uniform float uTime, uDapple, uShade, uPlazaR;
      uniform vec3 uSun;
      varying vec2 vP;
      ${GLSL_NOISE}

      vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }

      void main() {
        vec2 p = vP;
        float r = length(p);
        float edgeN = fbm(p * 0.6) * 0.9;

        // painted cream cobbles (ground-cobble), with gentle large-scale variation
        vec3 cobble = texture2D(tCobble, p * 0.16).rgb;
        cobble *= 0.9 + 0.16 * fbm(p * 0.35);

        // curb ring around the plaza
        float curb = smoothstep(0.55, 0.0, abs(r - uPlazaR - 0.1));
        vec3 curbCol = vec3(0.93, 0.85, 0.72) * (0.85 + 0.2 * noise(p * 3.0));

        // painted grass (ground-grass, toned down in processing) blended at two scales
        vec3 grass = texture2D(tGrass, p * 0.12).rgb * 0.6 + texture2D(tGrass, p * 0.047 + 0.3).rgb * 0.4;
        grass *= 0.86 + 0.22 * fbm(p * 0.22);

        // dirt paths: north to the post office, and out to the sides
        vec3 dirt = texture2D(tDirt, p * 0.13).rgb * vec3(1.02, 0.96, 0.88);
        float wob = (fbm(p * 0.4) - 0.5) * 1.2;
        float pathN = smoothstep(2.3, 1.7, abs(p.x + wob * 0.6)) * step(p.y, -uPlazaR + 1.0) * step(-26.0, p.y);
        float pathS = smoothstep(2.0, 1.4, abs(p.x - 1.0 + wob)) * step(uPlazaR - 1.0, p.y);
        float pathW = smoothstep(1.9, 1.3, abs(p.y + 2.0 + wob)) * step(p.x, -uPlazaR + 1.0);
        float pathE = smoothstep(1.9, 1.3, abs(p.y - 2.0 + wob)) * step(uPlazaR - 1.0, p.x);
        float path = clamp(pathN + pathS + pathW + pathE, 0.0, 1.0);

        vec3 col = mix(grass, dirt, path);
        float plaza = smoothstep(uPlazaR + 0.15, uPlazaR - 0.15, r + (edgeN - 0.45) * 0.25);
        col = mix(col, cobble, plaza);
        col = mix(col, curbCol, curb * 0.85);

        // dappled sunlight through leaves, slowly drifting
        float d = fbm(p * 0.16 + vec2(uTime * 0.025, uTime * 0.012));
        float leaf = fbm(p * 0.9 + vec2(-uTime * 0.05, uTime * 0.03));
        float pools = smoothstep(0.42, 0.62, d * 0.75 + leaf * 0.35);
        float light = mix(1.0, 0.62 + 0.62 * pools, uDapple);

        // the park edge falls into shade, so the plaza reads as a lit stage
        float shade = smoothstep(uPlazaR + 1.0, uPlazaR + 12.0, r);
        light *= mix(1.0, 0.45, shade * uShade);
        // a little cool tint in shade, warm in light
        vec3 tint = mix(vec3(0.78, 0.86, 1.0), uSun, clamp(light, 0.0, 1.0));

        vec3 outCol = col * light * tint;
        gl_FragColor = vec4(toLinear(outCol), 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(140, 140, 1, 1), mat);
  m.rotation.x = -Math.PI / 2;
  return m;
}

function prop(scene, name, x, z, height, opts = {}) {
  const b = new Billboard(tex[name], height, opts);
  b.position.set(x, 0, z);
  scene.add(b);
  if (opts.collide) colliders.push({ x: x + (opts.cx || 0), z: z + (opts.cz || 0), r: opts.collide, h: opts.h ?? 99 });
  return b;
}

const RECIPIENT_SPOTS = [[15.5, 2.5], [-16.5, -3.2], [9.0, 6.8], [-7.5, 15.2], [10.5, 14.0]];

export function buildWorld(scene) {
  colliders.length = 0;
  scene.add(makeGround());

  // light for the few real 3D pieces (fountain)
  scene.add(new THREE.HemisphereLight(0xfff1d6, 0x6b7f4a, 1.6));
  const sun = new THREE.DirectionalLight(0xffe2b0, 2.2);
  sun.position.set(-6, 12, 4);
  scene.add(sun);

  const fountain = prop(scene, 'prop-fountain', 0, 0.9, 5.6, { shadow: 0.85, shadowDepth: 3.2, anchorY: 0.05 });
  colliders.push({ x: 0, z: 0, r: 3.3, h: 1.1 }, { x: 0, z: 0, r: 1.4, h: 3.8 });
  places.fountain = fountain;

  // benches around the fountain
  prop(scene, 'prop-bench', -6.4, -5.2, 2.0, { collide: 1.1, h: 0.9, flip: false });
  prop(scene, 'prop-bench', 6.4, -5.2, 2.0, { collide: 1.1, h: 0.9, flip: true });
  prop(scene, 'prop-bench', -6.8, 5.4, 2.0, { collide: 1.1, h: 0.9, flip: true });
  prop(scene, 'prop-bench', 6.8, 5.4, 2.0, { collide: 1.1, h: 0.9 });

  // lamps
  for (const [x, z] of [[-9.2, -1.5], [9.2, -1.5], [-3.6, -9.6], [4.2, -9.6], [-4.5, 9.8], [5.0, 9.8]]) {
    prop(scene, 'prop-lamppost', x, z, 4.4, { collide: 0.3, shadow: 1.2, shadowDepth: 0.5 });
  }

  // flower beds ring the plaza, leaving gaps for the four paths
  const gaps = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2 + 0.16;
    if (gaps.some((g) => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < 0.3)) continue;
    const r = PLAZA_R + 1.3;
    prop(scene, 'prop-flowerbed', Math.cos(a) * r, Math.sin(a) * r, 1.3, { collide: 1.1, h: 0.6, shadow: 0.6, flip: i % 2 === 0 });
  }

  // trees and bushes around the edge
  const rnd = mulberry(7);
  const ring = (n, r0, r1, fn) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd() * 0.25;
      const r = r0 + rnd() * (r1 - r0);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.abs(x) < 3.2 && z < -PLAZA_R) continue; // keep the post office path clear
      if (Math.abs(x - 1) < 2.6 && z > PLAZA_R + 2 && z < 21) continue;
      if (RECIPIENT_SPOTS.some(([rx, rz]) => Math.hypot(x - rx, z - rz) < 4.2)) continue; // keep homes visible
      fn(x, z, i);
    }
  };
  ring(14, 17.5, 21, (x, z, i) => {
    const big = i % 3 !== 2;
    occluders.push(prop(scene, big ? 'prop-tree-big' : 'prop-tree-small', x, z, big ? 6.6 + rnd() * 1.2 : 4.6, {
      collide: 0.7, shadow: 0.9, shadowDepth: 2.2, flip: rnd() > 0.5,
    }));
  });
  ring(22, 25, 30, (x, z) => occluders.push(prop(scene, 'prop-tree-big', x, z, 8 + rnd() * 1.5, { shadow: 0.9, flip: rnd() > 0.5 })));
  ring(16, 14.5, 16.5, (x, z) => {
    if (Math.abs(z + 2) < 2.4 && x < 0) return;
    if (Math.abs(z - 2) < 2.4 && x > 0) return;
    prop(scene, 'prop-bush', x, z, 1.9 + rnd() * 0.6, { collide: 1.0, h: 1.4, shadow: 0.8, flip: rnd() > 0.5 });
  });

  // post office at the top of the north path: where letters come from
  prop(scene, 'prop-postoffice', 0, -21.5, 9, { collide: 4.0, shadow: 0.7, shadowDepth: 3 });
  places.pickup = new THREE.Vector3(0, 0, -16.5);

  // recipients (house door / mailbox + resident)
  places.recipients = [
    { id: 'hedgehog', name: 'Hazel the hedgehog', tex: 'npc-hedgehog', home: 'prop-mailbox', x: 15.5, z: 2.5, hx: 1.4, hz: -0.6 },
    { id: 'rabbit', name: 'Bun the rabbit', tex: 'npc-rabbit', home: 'prop-house-door', x: -16.5, z: -3.2, hx: -1.6, hz: -0.8 },
    { id: 'duck', name: 'Captain Dabble', tex: 'npc-duck', home: null, x: 9.0, z: 6.8, hx: 0, hz: 0 },
    { id: 'mouse', name: 'Pip the mouse', tex: 'npc-mouse', home: 'prop-mailbox', x: -7.5, z: 15.2, hx: -1.4, hz: -0.5 },
    { id: 'badger', name: 'Bramble the badger', tex: 'npc-badger', home: null, x: 10.5, z: 14.0, hx: 0, hz: 0 },
  ];
  for (const r of places.recipients) {
    if (r.home === 'prop-mailbox') prop(scene, 'prop-mailbox', r.x + r.hx, r.z + r.hz, 2.2, { collide: 0.45, shadow: 0.8 });
    if (r.home === 'prop-house-door') prop(scene, 'prop-house-door', r.x + r.hx, r.z + r.hz, 4.4, { collide: 1.4, shadow: 0.9 });
    r.sprite = prop(scene, r.tex, r.x, r.z, 2.0, { collide: 0.55, h: 1.6, shadow: 0.7 });
    r.pos = new THREE.Vector3(r.x, 0, r.z);
  }

  // thistles: static hazards in the grass
  places.thistles = [];
  for (const [x, z] of [[12.5, -7.5], [-12.6, -8.8], [3.6, 15.2], [-4.2, 17.6], [14.2, 9.0], [-14.8, 7.0], [-2.8, -14.2]]) {
    const t = prop(scene, 'hz-thistle', x, z, 1.5, { shadow: 0.6 });
    places.thistles.push(t);
  }

  places.catHide = new THREE.Vector3(-11.2, 0, 8.2);
  return { fountain };
}

export function mulberry(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** push a circle at (x,z) with radius r and height y out of colliders */
export function resolveCollisions(pos, r, y) {
  for (const c of colliders) {
    if (y >= c.h) continue;
    const dx = pos.x - c.x, dz = pos.z - c.z;
    const d = Math.hypot(dx, dz);
    const min = c.r + r;
    if (d < min && d > 1e-4) {
      pos.x = c.x + (dx / d) * min;
      pos.z = c.z + (dz / d) * min;
    }
  }
  const d = Math.hypot(pos.x, pos.z);
  if (d > WORLD_R) { pos.x *= WORLD_R / d; pos.z *= WORLD_R / d; }
}
