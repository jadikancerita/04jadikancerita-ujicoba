import * as THREE from 'three';

export const LEBAR_B = 224;
export const TINGGI_B = 368;
let potongan = null;

function isBackgroundCandidate(r, g, b, a, bgR, bgG, bgB) {
  if (a === 0) return true;
  const distBg = Math.max(Math.abs(r - bgR), Math.abs(g - bgG), Math.abs(b - bgB));
  const isNearWhite = Math.min(r, g, b) >= 251;
  return distBg <= 16 || isNearWhite;
}

export const siap = (async () => {
  const img = new Image();
  img.src = import.meta.env.BASE_URL + 'assets/characters/pixelart3.png';
  await img.decode();
  const w = img.width, h = img.height;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, w, h);
  const a = d.data;

  // Deteksi warna latar dari piksel sudut agar latar abu-abu/putih tepi terhapus tanpa memakan isi karakter
  const corners = [
    0,
    (w - 1) * 4,
    ((h - 1) * w) * 4,
    ((h - 1) * w + (w - 1)) * 4,
  ];
  let sumR = 0, sumG = 0, sumB = 0, count = 0;
  for (const idx of corners) {
    if (a[idx + 3] > 0) {
      sumR += a[idx];
      sumG += a[idx + 1];
      sumB += a[idx + 2];
      count++;
    }
  }
  const bgR = count ? Math.round(sumR / count) : 128;
  const bgG = count ? Math.round(sumG / count) : 128;
  const bgB = count ? Math.round(sumB / count) : 128;

  const visited = new Uint8Array(w * h);
  const antre = [];
  const pushIfBg = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const pos = y * w + x;
    if (visited[pos]) return;
    const p = pos * 4;
    if (isBackgroundCandidate(a[p], a[p + 1], a[p + 2], a[p + 3], bgR, bgG, bgB)) {
      visited[pos] = 1;
      a[p + 3] = 0;
      antre.push(x, y);
    }
  };

  for (let x = 0; x < w; x++) {
    pushIfBg(x, 0);
    pushIfBg(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    pushIfBg(0, y);
    pushIfBg(w - 1, y);
  }

  while (antre.length) {
    const y = antre.pop();
    const x = antre.pop();
    pushIfBg(x + 1, y);
    pushIfBg(x - 1, y);
    pushIfBg(x, y + 1);
    pushIfBg(x, y - 1);
  }

  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!a[(y * w + x) * 4 + 3]) continue;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  }

  if (x1 < x0 || y1 < y0) {
    x0 = 0; y0 = 0; x1 = w - 1; y1 = h - 1;
  }

  g.putImageData(d, 0, 0);
  potongan = { c, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
})();

export function gambarBocah(g, fase = 0, gerak = false) {
  g.clearRect(0, 0, LEBAR_B, TINGGI_B);
  if (!potongan) return;
  const p = potongan;
  const s = Math.min((LEBAR_B - 16) / p.w, (TINGGI_B - 12) / p.h);
  const ayun = gerak ? Math.sin(fase * Math.PI * 2) : 0;
  g.save();
  g.imageSmoothingEnabled = false;
  g.translate(LEBAR_B / 2, TINGGI_B - 2 - Math.abs(ayun) * 6);
  g.rotate(ayun * 0.035);
  g.drawImage(p.c, p.x, p.y, p.w, p.h, -p.w * s / 2, -p.h * s, p.w * s, p.h * s);
  g.restore();
}

export function pasangKarakter(scene, camera, renderer) {
  const c = document.createElement('canvas');
  c.width = LEBAR_B; c.height = TINGGI_B;
  const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c);
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  t.magFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  const L = LEBAR_B / 4, T = TINGGI_B / 4;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(L / 480, T / 480),
    new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide })
  );
  const taruh = (x, kaki) => m.position.set((x - 135) / 480, (240 - kaki) / 480 + T / 960, 5);
  taruh(160, 420);
  scene.add(m);
  siap.then(() => { gambarBocah(g); t.needsUpdate = true; renderer.render(scene, camera); });

  function jalan() {
    const KIRI = 120, KANAN = 225, CEPAT = 18, SIKLUS = 0.9;
    renderer.setAnimationLoop((ms) => {
      const d = ms / 1000, panjang = KANAN - KIRI;
      const p = (d * CEPAT) % (panjang * 2);
      const maju = p < panjang;
      gambarBocah(g, (d / SIKLUS) % 1, true);
      t.needsUpdate = true;
      taruh(maju ? KIRI + p : KANAN - (p - panjang), 420);
      m.scale.x = maju ? 1 : -1;
      renderer.render(scene, camera);
    });
  }

  return { jalan };
}
