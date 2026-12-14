import * as THREE from 'three';

export const LEBAR_B = 40;
export const TINGGI_B = 64;

// fase 0..1 = satu siklus jalan, menghadap kanan
export function gambarBocah(g, fase = 0, gerak = false) {
  const s = gerak ? Math.sin(fase * Math.PI * 2) : 0;
  const c = gerak ? Math.cos(fase * Math.PI * 2) : 0;
  const n = gerak ? Math.round(Math.abs(s)) : 0;
  const k = (x, y, w, h, warna) => { g.fillStyle = warna; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const kotak = (x, y, w, h, warna) => { k(x - 1, y - 1, w + 2, h + 2, '#3a3834'); k(x, y, w, h, warna); };
  g.clearRect(0, 0, LEBAR_B, TINGGI_B);

  // tangan belakang
  kotak(14 + s * 3, 33 - n, 3, 11, '#b98560');
  // kaki + sandal jepit
  [[-s, Math.max(0, -c)], [s, Math.max(0, c)]].forEach(([ayun, angkat]) => {
    const x = 18 + ayun * 5, y = 60 - angkat * 3;
    kotak(x, y - 8, 3, 8, '#c8936b');
    kotak(x - 1, y, 7, 2, '#3f5f9e');
  });
  // sarung
  kotak(13, 43 - n, 14, 12, '#e9e7df');
  k(19, 44 - n, 1, 11, '#c4c1b6');
  // kaos oversize
  kotak(11, 29 - n, 18, 15, '#f7f6f0');
  k(12, 30 - n, 3, 13, '#d9d7ce');
  // tangan depan
  kotak(21 - s * 3, 33 - n, 4, 6, '#f7f6f0');
  kotak(22 - s * 4, 39 - n, 3, 6, '#c8936b');
  // kepala besar
  kotak(10, 10 - n, 21, 18, '#d29e75');
  k(10, 13 - n, 6, 9, '#2c2522');
  k(14, 19 - n, 3, 4, '#c08a63');
  k(25, 18 - n, 2, 3, '#201c1a');
  k(27, 24 - n, 3, 1, '#8a4f3d');
  // peci putih
  kotak(11, 5 - n, 19, 7, '#fbfaf5');
  k(11, 10 - n, 19, 1, '#cfccc0');
}

export function pasangKarakter(scene, camera, renderer) {
  const c = document.createElement('canvas');
  c.width = LEBAR_B; c.height = TINGGI_B;
  const g = c.getContext('2d');
  gambarBocah(g);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(LEBAR_B / 480, TINGGI_B / 480),
    new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide })
  );
  // x, garis kaki: piksel internal 270 x 480
  const taruh = (x, kaki) => m.position.set((x - 135) / 480, (240 - kaki) / 480 + TINGGI_B / 960, 5);
  taruh(160, 414);
  scene.add(m);

  function jalan() {
    const KIRI = 120, KANAN = 225, CEPAT = 22, SIKLUS = 0.9;
    renderer.setAnimationLoop((ms) => {
      const d = ms / 1000;
      const panjang = KANAN - KIRI;
      const p = (d * CEPAT) % (panjang * 2);
      const maju = p < panjang;
      const fase = Math.floor(((d / SIKLUS) % 1) * 8) / 8;
      gambarBocah(g, fase, true);
      t.needsUpdate = true;
      taruh(Math.round(maju ? KIRI + p : KANAN - (p - panjang)), 414);
      m.scale.x = maju ? 1 : -1;
      renderer.render(scene, camera);
    });
  }

  return { jalan };
}
