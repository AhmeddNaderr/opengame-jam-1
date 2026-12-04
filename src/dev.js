import GUI from 'lil-gui';
import { tune } from './pigeon.js';
import { overlay, applyOverlay } from './overlays.js';
import { audio, setVolume } from './audio.js';

// In-game developer console. Toggle with the ` key (backquote) or F1.

export function initDevConsole(ctx) {
  const { game, cam, pigeon, cat, pots, uniforms, look, renderer, startGame, toast } = ctx;
  const gui = new GUI({ title: 'Pigeon Post dev console ( ` )' });
  gui.hide();

  const play = gui.addFolder('Play');
  play.add(game, 'timeScale', 0, 3, 0.05).name('time scale');
  play.add(pigeon, 'god').name('god mode');
  play.add(cat, 'enabled').name('cat active');
  play.add(cat, 'range', 2, 9, 0.1).name('cat range');
  play.add(pots, 'enabled').name('pots active');
  play.add({ pounce: () => cat.forcePounce(pigeon) }, 'pounce').name('cat: pounce now');
  play.add({ pot: () => pots.drop(pigeon.pos.x, pigeon.pos.z) }, 'pot').name('drop pot on me');
  play.add({ restart: startGame }, 'restart').name('restart round');

  const feel = gui.addFolder('Pigeon feel');
  feel.add(tune, 'walkSpeed', 1, 10, 0.1);
  feel.add(tune, 'airSpeed', 1, 14, 0.1);
  feel.add(tune, 'flapPower', 2, 14, 0.1);
  feel.add(tune, 'gravity', 4, 40, 0.5);
  feel.add(tune, 'glideFall', 0.2, 5, 0.1);
  feel.add(tune, 'flapCost', 0, 0.5, 0.01);
  feel.add(tune, 'regen', 0, 2, 0.05);
  feel.add(tune, 'hopRate', 2, 14, 0.1);
  feel.close();

  const light = gui.addFolder('Light and palette');
  const sun = { color: '#' + uniforms.uSun.value.getHexString(), tint: '#' + look.tint.getHexString() };
  light.addColor(sun, 'color').name('sun colour').onChange((v) => uniforms.uSun.value.set(v));
  light.addColor(sun, 'tint').name('sprite tint').onChange((v) => look.tint.set(v));
  light.add(uniforms.uDapple, 'value', 0, 1, 0.01).name('dappled light');
  light.add(uniforms.uShade, 'value', 0, 1, 0.01).name('edge shade');
  light.add(overlay, 'framing').name('foliage frame').onChange(applyOverlay);
  light.add(overlay, 'shafts').name('sun shafts').onChange(applyOverlay);
  light.add(overlay, 'grain', 0, 1, 0.01).name('paper grain').onChange(applyOverlay);

  const camF = gui.addFolder('Camera');
  camF.add(cam, 'pitch', 20, 89, 0.5);
  camF.add(cam, 'distance', 10, 70, 0.5);
  camF.add(cam, 'follow', 0.01, 1, 0.01);
  camF.add(cam, 'free').name('free camera (IJKL)');
  camF.add(cam, 'yawFree', -Math.PI, Math.PI, 0.01).name('free yaw');
  camF.close();

  const cap = gui.addFolder('Capture');
  cap.add(game, 'hud').name('show HUD').onChange((v) => document.getElementById('hud').classList.toggle('hidden', !v || game.state !== 'play'));
  cap.add({
    shot: () => {
      const a = document.createElement('a');
      a.href = renderer.domElement.toDataURL('image/png');
      a.download = `pigeon-post-${Date.now()}.png`;
      a.click();
      toast('Saved screenshot (3D layer only)');
    },
  }, 'shot').name('save screenshot');
  cap.add(audio, 'volume', 0, 1, 0.01).onChange(setVolume);

  const freeKeys = new Set();
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Backquote' || e.code === 'F1') {
      e.preventDefault();
      gui._hidden ? gui.show() : gui.hide();
    }
    freeKeys.add(e.code);
  });
  window.addEventListener('keyup', (e) => freeKeys.delete(e.code));
  (function freeCam() {
    requestAnimationFrame(freeCam);
    if (!cam.free) return;
    const s = 0.4;
    if (freeKeys.has('KeyJ')) cam.target.x -= s;
    if (freeKeys.has('KeyL')) cam.target.x += s;
    if (freeKeys.has('KeyI')) cam.target.z -= s;
    if (freeKeys.has('KeyK')) cam.target.z += s;
  })();
  return gui;
}
