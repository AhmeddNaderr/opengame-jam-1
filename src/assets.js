import * as THREE from 'three';

const BASE = './assets/';

const SPRITES = [
  'char-pigeon-front', 'char-pigeon-back', 'char-pigeon-34', 'char-pigeon-fly-top',
  'char-pigeon-fly-side', 'char-pigeon-glide', 'char-pigeon-deliver',
  'char-pigeon-celebrate', 'char-pigeon-stunned', 'char-pigeon-sad',
  'char-cat-crouch', 'char-cat-side', 'char-cat-front', 'char-cat-pounce', 'char-cat-34',
  'npc-hedgehog', 'npc-rabbit', 'npc-mouse', 'npc-duck', 'npc-badger',
  'prop-mailbox', 'prop-bush', 'prop-flowerbed', 'prop-tree-small', 'prop-tree-big',
  'prop-house-door', 'prop-lamppost', 'prop-bench', 'prop-postoffice',
  'prop-fountain', 'hz-flowerpot', 'hz-thistle', 'pk-letter', 'fx-delivery-burst', 'fx-framing-leaves',
];

const FX = {
  dust: 6, feathers: 8, sparkles: 8, butterflies: 6, leaves: 10,
};

const TEXTURES = ['ground-cobble', 'ground-grass', 'ground-dirtpath', 'ground-water'];

export const tex = {};
export const fx = {};

export async function loadAssets(onProgress) {
  const loader = new THREE.TextureLoader();
  const jobs = [];
  const total = SPRITES.length + TEXTURES.length + Object.values(FX).reduce((a, b) => a + b, 0);
  let done = 0;
  const load = (url, cb) => jobs.push(
    loader.loadAsync(url).then((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      cb(t);
      done += 1;
      onProgress?.(done / total);
    }),
  );

  for (const name of SPRITES) load(`${BASE}sprites/${name}.webp`, (t) => { tex[name] = t; });
  for (const name of TEXTURES) {
    load(`${BASE}textures/${name}.webp`, (t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      tex[name] = t;
    });
  }
  for (const [name, n] of Object.entries(FX)) {
    fx[name] = [];
    for (let i = 0; i < n; i++) load(`${BASE}fx/fx-${name}-${i}.webp`, (t) => { fx[name][i] = t; });
  }
  await Promise.all(jobs);
}
