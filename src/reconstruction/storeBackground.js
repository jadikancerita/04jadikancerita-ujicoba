import * as THREE from 'three';

// Koordinat mengikuti referensi 2.jpg pada ukuran 460 x 816
export function buatLatar(scene) {
  function layer(z, gambar) {
    const c = document.createElement('canvas');
    c.width = 270; c.height = 480;
    const g = c.getContext('2d');
    g.scale(270 / 460, 480 / 816);
    const kotak = (x, y, w, h, warna) => { g.fillStyle = warna; g.fillRect(x, y, w, h); };
    const bentuk = (titik, warna) => {
      g.fillStyle = warna; g.beginPath();
      titik.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.fill();
    };
    const garis = (titik, warna, tebal) => {
      g.strokeStyle = warna; g.lineWidth = tebal; g.beginPath();
      titik.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    };
    gambar({ g, kotak, bentuk, garis });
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
    return m;
  }

  // 1. Langit
  layer(0, ({ kotak, bentuk }) => {
    kotak(0, 0, 460, 816, '#c9cccc');
    bentuk([[90,0],[460,0],[460,90],[330,130],[180,80]], '#b9bdbf');
    bentuk([[130,230],[300,190],[460,250],[460,330],[250,320]], '#d8dad8');
  });

  // 2. Pohon dan bukit belakang
  layer(1, ({ g, bentuk }) => {
    bentuk([[125,440],[190,385],[240,445],[240,480],[125,480]], '#6b5a48');
    g.fillStyle = '#566b3c';
    [[136,285,12],[140,320,18],[145,360,22],[138,395,24],[150,420,20],[205,430,18],[222,440,14]]
      .forEach(([x,y,r]) => { g.beginPath(); g.arc(x,y,r,0,7); g.fill(); });
  });

  // 3. Minimarket
  layer(2, ({ g, kotak, bentuk, garis }) => {
    kotak(232, 345, 228, 100, '#b4b6b5');
    kotak(432, 312, 28, 32, '#8d9092');
    g.fillStyle = '#77736c'; g.beginPath(); g.ellipse(310, 350, 20, 40, -0.6, 0, 7); g.fill();
    kotak(238, 380, 222, 65, '#e6e4dc');
    kotak(238, 385, 222, 12, '#c8433a');
    kotak(238, 402, 222, 12, '#3f5f9e');
    kotak(238, 417, 222, 10, '#d9a93a');
    kotak(200, 444, 260, 14, '#6f7072');
    kotak(207, 458, 253, 182, '#a9aaa8');
    kotak(306, 456, 52, 36, '#c9542f');
    kotak(312, 464, 40, 20, '#e8b84a');
    kotak(275, 503, 185, 122, '#394244');
    [296,335,368,404,438].forEach(x => kotak(x, 503, 3, 122, '#8f9698'));
    kotak(250, 500, 26, 135, '#8b7452');
    kotak(448, 500, 12, 135, '#8b7452');
    kotak(362, 570, 40, 50, '#c9d0d8');
    kotak(410, 575, 36, 45, '#2f4f86');
    kotak(332, 598, 30, 22, '#a8323a');
    kotak(245, 622, 215, 14, '#cfccc4');
    garis([[202,640],[202,450],[240,450]], '#d8d6cc', 5);
  });

  // 4. Halaman paving
  layer(3, ({ g, bentuk, garis }) => {
    const area = [[0,740],[140,690],[215,636],[460,636],[460,816],[0,816]];
    bentuk(area, '#8a8880');
    g.save(); g.beginPath();
    area.forEach(([x,y]) => g.lineTo(x,y)); g.clip();
    for (let y = 640, d = 6; y < 816; y += d, d += 1) garis([[0,y],[460,y]], '#74736d', 1);
    for (let x = -600; x < 1060; x += 26) garis([[260 + (x - 260) * 0.4, 636],[x,816]], '#74736d', 1);
    g.restore();
    garis([[325,648],[235,720]], '#c9a43c', 6);
    garis([[215,757],[140,812]], '#b79a55', 12);
  });

  // 5. Bangunan kiri, tembok putih, atap
  layer(4, ({ kotak, bentuk, garis }) => {
    bentuk([[0,30],[52,30],[124,190],[128,450],[0,420]], '#dcdcd6');
    bentuk([[0,14],[55,12],[104,132],[88,138],[46,40],[0,40]], '#5a4640');
    bentuk([[62,130],[84,136],[129,188],[120,193]], '#4d4c4b');
    kotak(75, 273, 21, 42, '#596066');
    garis([[0,190],[115,295],[232,366]], '#444444', 2);
    bentuk([[105,462],[195,478],[212,560],[212,650],[105,700]], '#d5d4cd');
    kotak(158, 527, 25, 34, '#676d6f');
    garis([[105,640],[210,568]], '#8d8c86', 5);
    bentuk([[0,405],[140,445],[195,475],[195,483],[120,465],[0,455]], '#6d5347');
    kotak(0, 455, 108, 125, '#7a604a');
    for (let x = 6; x < 108; x += 9) kotak(x, 456, 2, 122, '#5f4a39');
    kotak(0, 578, 135, 130, '#8d877e');
    garis([[194,394],[122,447],[122,590]], '#d6d3c4', 6);
  });

  // 6. Gerobak dan rak
  layer(5, ({ kotak, bentuk }) => {
    kotak(204, 620, 20, 50, '#4a3f3c');
    kotak(204, 620, 20, 12, '#a8453a');
    kotak(283, 556, 40, 80, '#cfd3d6');
    kotak(287, 563, 32, 34, '#9c3b36');
    bentuk([[281,558],[300,548],[332,556],[332,564]], '#3d6f8a');
    kotak(225, 560, 56, 115, '#4f86a8');
    kotak(232, 568, 30, 52, '#2e3f3c');
    kotak(227, 626, 30, 40, '#d8d2b0');
    bentuk([[211,556],[240,536],[292,545],[281,564],[250,556]], '#3f4245');
  });

  // 7. Kios dan pagar depan
  layer(6, ({ kotak, bentuk, garis }) => {
    kotak(12, 590, 108, 130, '#c4c5bf');
    bentuk([[0,575],[95,558],[162,570],[75,585],[0,590]], '#5d7d6c');
    kotak(68, 583, 6, 130, '#d9d8d0');
    kotak(0, 650, 70, 165, '#2b2b2d');
    kotak(24, 660, 24, 68, '#a83a32');
    bentuk([[55,648],[145,632],[150,780],[60,816]], '#343437');
    for (let x = 0; x < 150; x += 13) garis([[x, x < 60 ? 640 : 652 - (x - 60) * 0.2],[x + 3, 808]], '#18181a', 4);
    garis([[0,655],[56,655],[145,640]], '#18181a', 5);
  });
}
