// Screen-space layers that make the frame read as a painting:
// dark out-of-focus foliage framing the edges, and paper grain over everything.

export const overlay = { framing: true, grain: 0.55, shafts: true };

export function initOverlays() {
  const framing = document.getElementById('framing');
  const leaves = [
    // [image, left vw, top vh, width vw, flipX, rotate deg, delay]
    // fx-framing-leaves is a strip of blurred leaves for the bottom edge
    ['fx-framing-leaves', -8, 62, 70, false, 0, 0],
    ['fx-framing-leaves', 40, 64, 70, true, 0, 1.4],
    ['prop-bush', -10, 70, 26, false, -6, 0.8],
    ['prop-bush', 86, 66, 26, true, 8, 2.0],
    ['prop-tree-big', -20, -34, 36, false, 165, 0.3],
    ['prop-tree-big', 84, -36, 38, true, 195, 1.1],
  ];
  for (const [img, l, t, w, flip, rot, delay] of leaves) {
    const d = document.createElement('div');
    d.className = 'leaf';
    d.style.backgroundImage = `url(./assets/sprites/${img}.webp)`;
    d.style.left = `${l}vw`;
    d.style.top = `${t}vh`;
    d.style.width = `${w}vw`;
    d.style.height = `${w}vw`;
    d.style.transform = `${flip ? 'scaleX(-1) ' : ''}rotate(${rot}deg)`;
    d.style.animationDelay = `-${delay * 2}s`;
    framing.appendChild(d);
  }

  // paper grain: generated once, tiled
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const id = g.createImageData(256, 256);
  for (let i = 0; i < id.data.length; i += 4) {
    const n = 200 + Math.random() * 55;
    id.data[i] = n; id.data[i + 1] = n * 0.97; id.data[i + 2] = n * 0.9; id.data[i + 3] = 255;
  }
  g.putImageData(id, 0, 0);
  // crayon fibres
  g.globalAlpha = 0.07;
  for (let i = 0; i < 260; i++) {
    g.strokeStyle = Math.random() > 0.5 ? '#6b5236' : '#ffffff';
    g.lineWidth = 0.6 + Math.random();
    g.beginPath();
    const x = Math.random() * 256, y = Math.random() * 256, a = Math.random() * Math.PI;
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * 18, y + Math.sin(a) * 18);
    g.stroke();
  }
  document.getElementById('grain').style.backgroundImage = `url(${c.toDataURL()})`;
  applyOverlay();
}

export function applyOverlay() {
  document.getElementById('framing').style.display = overlay.framing ? '' : 'none';
  document.getElementById('shafts').style.display = overlay.shafts ? '' : 'none';
  document.getElementById('grain').style.opacity = overlay.grain;
}
