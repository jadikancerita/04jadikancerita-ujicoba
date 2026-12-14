import * as THREE from 'three';

// Detail draf 2, koordinat 460 x 816 mengikuti 2.jpg
export function buatDetail(scene) {
  let benih = 7;
  const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647;

  function layer(z, gambar) {
    const c = document.createElement('canvas');
    c.width = 270; c.height = 480;
    const g = c.getContext('2d');
    g.scale(270 / 460, 480 / 816);
    const k = (x, y, w, h, warna) => { g.fillStyle = warna; g.fillRect(x, y, w, h); };
    const l = (x1, y1, x2, y2, warna, tebal = 2) => {
      g.strokeStyle = warna; g.lineWidth = tebal;
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    };
    const e = (x, y, rx, ry, sudut, warna) => {
      g.fillStyle = warna; g.beginPath(); g.ellipse(x, y, rx, ry, sudut, 0, 7); g.fill();
    };
    gambar({ g, k, l, e });
    const t = new THREE.CanvasTexture(c);
    t.magFilter = t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.5625, 1),
      new THREE.MeshBasicMaterial({ map: t, transparent: true })
    );
    m.position.z = z;
    scene.add(m);
  }

  // Langit: awan lembut
  layer(0.5, ({ g, k }) => {
    k(0, 0, 460, 816, '#c6c9ca');
    for (let i = 0; i < 70; i++) {
      const x = acak() * 460, y = acak() * 430, r = 30 + acak() * 70;
      const warna = acak() > 0.5 ? '218,220,219' : '180,185,188';
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${warna},0.45)`);
      gr.addColorStop(1, `rgba(${warna},0)`);
      k(x - r, y - r, r * 2, r * 2, gr);
    }
  });

  // Minimarket dan parabola
  layer(2.5, ({ k, l, e }) => {
    l(322, 362, 338, 385, '#55524d', 4);
    e(308, 348, 20, 40, -0.6, '#8f8b83');
    e(311, 346, 14, 32, -0.6, '#6d6961');
    l(312, 346, 345, 340, '#3f3d3a', 2);
    for (let y = 316; y < 342; y += 5) k(434, y, 24, 2, '#5f6365');
    [512, 548, 584].forEach((y) => {
      k(278, y, 80, 3, '#9a9f9f');
      for (let x = 280; x < 355; x += 7)
        k(x, y + 8, 5, 12 + acak() * 14, ['#8c5a4a', '#5a7390', '#b5a470', '#6f8a6a'][x % 4]);
    });
    [285, 345, 405].forEach((x) => k(x, 507, 34, 4, '#e9efe6'));
    for (let y = 576; y < 618; y += 10) k(364, y, 36, 2, '#4a5560');
    k(360, 464, 1, 26, '#777777'); k(358, 461, 90, 30, '#80868a'); k(402, 461, 3, 30, '#b4b6b5');
  });

  // Paving: variasi warna ubin
  layer(3.5, ({ g, k }) => {
    g.beginPath();
    [[0,740],[140,690],[215,636],[460,636],[460,816],[0,816]].forEach(([x,y]) => g.lineTo(x,y));
    g.clip();
    for (let i = 0; i < 700; i++) {
      const y = 636 + acak() * 180, s = 3 + (y - 636) / 18;
      k(acak() * 460, y, s * 1.6, s * 0.7, acak() > 0.5 ? 'rgba(60,58,52,0.28)' : 'rgba(205,202,190,0.22)');
    }
  });

  // Gedung kiri: noda, kusen jendela, genteng
  layer(4.5, ({ k, l }) => {
    for (let i = 0; i < 90; i++) k(acak() * 115, 140 + acak() * 270, 2, 4 + acak() * 22, 'rgba(110,108,98,0.14)');
    k(73, 271, 25, 46, '#8a8d8c'); k(76, 274, 19, 40, '#48545c'); l(85, 274, 85, 314, '#b9bcbb');
    k(72, 317, 28, 4, '#b4b4ac');
    for (let x = 4; x < 190; x += 9) {
      const atas = x < 140 ? 406 + x * 0.28 : 445 + (x - 140) * 0.55;
      l(x, atas, x + 4, atas + (x < 120 ? 44 : 22), '#54403a', 2);
    }
    for (let x = 162; x < 183; x += 6) l(x, 527, x, 561, '#b9bdbc');
  });

  // Gerobak: kaca dan panel stiker
  layer(5.5, ({ k, l, e }) => {
    l(236, 570, 250, 616, 'rgba(230,240,240,0.5)', 3);
    k(229, 629, 26, 34, '#e3dcc0'); e(242, 642, 9, 7, 0, '#4f86a8'); k(232, 653, 20, 5, '#c08a3a');
    k(260, 566, 16, 100, '#3d6f8a'); k(263, 622, 10, 30, '#d9a93a');
    for (let x = 290; x < 318; x += 8) k(x, 578, 5, 14, '#e0d8c8');
    l(286, 636, 286, 650, '#333333', 3); l(320, 636, 320, 650, '#333333', 3);
  });

  // Depan: seng bergelombang dan rangka pagar
  layer(6.5, ({ l }) => {
    for (let x = 4; x < 150; x += 7) l(x, 576 - x * 0.12, x + 8, 589 - x * 0.12, '#47655a', 2);
    for (let x = 2; x < 150; x += 13) l(x + 2, 662, x + 4, 800, '#55565b', 1);
    [700, 780].forEach((y) => { l(0, y, 62, y, '#18181a', 6); l(62, y, 148, y - 20, '#18181a', 6); });
  });
}
