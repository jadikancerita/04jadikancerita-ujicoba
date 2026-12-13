import * as THREE from 'three';

const DURATION = 30, W = 720, H = 1280, D = 2000;
const q = new URLSearchParams(location.search).get('t');
const FIXED = q === null ? null : Math.min(Math.max(Number(q) || 0, 0), 1);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
document.body.appendChild(renderer.domElement);
renderer.domElement.style.margin = '0 auto';
const scene = new THREE.Scene();
scene.background = new THREE.Color('#d4d4d4');
const camera = new THREE.PerspectiveCamera(2 * Math.atan(H / 2 / D) * 180 / Math.PI, W / H, 1, 6000);

// Koordinat = piksel foto referensi. Kedalaman z hanya perkiraan (UNVERIFIED).
let g, order = 0;
function layer(z) {
  g = new THREE.Group();
  g.position.z = z;
  g.scale.set((D - z) / D, (D - z) / D, 1);
  scene.add(g);
}
// Tepi bingkai dilebihkan sedikit supaya tidak bolong saat kamera bergeser
const bx = x => x <= 0 ? -60 : x >= W ? W + 60 : x;
const by = y => y <= 0 ? -60 : y >= H ? H + 60 : y;
function poly(c, pts) {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(bx(x) - W / 2, H / 2 - by(y))));
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s),
    new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, depthTest: false }));
  m.renderOrder = order++;
  g.add(m);
}
const rect = (c, x1, y1, x2, y2) => poly(c, [[x1, y1], [x2, y1], [x2, y2], [x1, y2]]);
function line(c, x1, y1, x2, y2, w) {
  const l = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / l * w / 2, ny = (x2 - x1) / l * w / 2;
  poly(c, [[x1 + nx, y1 + ny], [x2 + nx, y2 + ny], [x2 - nx, y2 - ny], [x1 - nx, y1 - ny]]);
}
function oval(c, cx, cy, rx, ry, rot = 0, n = 28) {
  poly(c, Array.from({ length: n }, (_, i) => {
    const a = i / n * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)];
  }));
}

// Gedung kiri
layer(-500);
rect('#6e6e6e', 136, 425, 240, 505);
poly('#b9b9b9', [[0,70],[62,72],[105,165],[128,220],[136,470],[0,440]]);
poly('#606060', [[0,45],[62,60],[108,160],[64,168],[50,95],[0,75]]);
rect('#555', 79, 305, 99, 342);
line('#444', 0, 220, 232, 393, 2);
line('#4a4a4a', 150, 450, 142, 300, 4);
[[143,310],[150,340],[139,365],[155,385],[146,410]].forEach(([x,y]) => oval('#4a4a4a', x, y, 11, 20));

// Minimarket dan parabola
layer(-300);
line('#555', 325, 385, 335, 415, 6);
oval('#5a5a5a', 314, 380, 22, 38, -0.55);
line('#555', 370, 378, 370, 410, 3);
line('#555', 236, 388, 236, 465, 4);
rect('#adadad', 205, 455, 720, 668);
rect('#c4c4c4', 243, 400, 720, 465);
rect('#636363', 243, 415, 720, 429);
rect('#4c4c4c', 243, 430, 720, 445);
rect('#979797', 243, 446, 720, 460);
rect('#555', 205, 476, 720, 486);
rect('#3f3f3f', 281, 533, 452, 655);
rect('#444', 498, 530, 700, 655);
[310,340,372,406,452,515,552,592,630,668].forEach(x => line('#999', x, 532, x, 655, 3));
line('#999', 281, 562, 452, 562, 2);
line('#999', 498, 558, 700, 558, 2);
[255,468,700].forEach(x => rect('#858585', x, 530, x + 22, 660));
rect('#5c5c5c', 311, 487, 360, 522);
line('#666', 209, 480, 214, 640, 5);

// Detail draf 2 (terlihat di R1)
[[243,292],[358,416],[482,545],[615,665]].forEach(([a,b]) => {
  rect('#777', a, 396, b, 405);
  line('#666', a + 8, 405, a + 8, 415, 3);
  line('#666', b - 8, 405, b - 8, 415, 3);
});
[[345,372],[408,448],[535,590],[628,668]].forEach(([a,b]) => rect('#c8c8c8', a, 537, b, 546));
[[522,545],[562,590],[600,622],[636,658]].forEach(([a,b]) => rect('#a0a0a0', a, 577, b, 614));
[608,630,648].forEach(y => {
  line('#999', 372, y, 450, y, 2);
  for (let x = 378; x < 448; x += 17) rect('#777', x, y - 15, x + 11, y - 2);
});
// Tembok, atap genteng, kios kiri
layer(-200);
poly('#c0c0c0', [[110,494],[205,510],[235,500],[235,665],[150,710],[110,720]]);
rect('#666', 163, 556, 188, 592);
rect('#5e5e5e', 0, 465, 114, 620);
for (let x = 8; x < 114; x += 9) line('#505050', x, 480, x, 600, 2);
poly('#474747', [[0,432],[112,468],[200,498],[200,512],[110,494],[0,468]]);
line('#d0d0d0', 126, 480, 196, 422, 7);
line('#ccc', 127, 478, 132, 600, 4);

// Halaman paving
layer(-150);
rect('#8b8b8b', 0, 662, 720, 880);
for (let y = 690; y < 855; y += 22) line('#818181', 0, y, 720, y, 1.5);
line('#c2c2c2', 315, 682, 232, 762, 5);
line('#c2c2c2', 492, 678, 499, 745, 7);
for (let y = 684; y < 750; y += 11) line('#bbb', 532 + (y - 680) * 0.35, y, 615 + (y - 680) * 0.5, y, 4);

// Kendaraan, gerobak, tempat sampah
layer(-120);
oval('#222', 363, 672, 8, 13);
poly('#3a3a3a', [[349,640],[357,625],[370,628],[375,652],[370,668],[354,668],[350,655]]);
line('#333', 357, 628, 368, 612, 4);
rect('#555', 471, 642, 488, 677);
rect('#9e9e9e', 288, 590, 326, 665);
rect('#444', 292, 598, 320, 630);
line('#333', 286, 589, 330, 589, 6);
[[292,665],[322,665]].forEach(([x,y]) => line('#333', x, y, x, 682, 4));
rect('#777', 225, 585, 285, 700);
rect('#c9c9c9', 232, 598, 262, 650);
rect('#b5b5b5', 230, 657, 280, 695);
poly('#2e2e2e', [[219,576],[232,566],[290,570],[292,590],[224,588]]);
[[237,702],[276,698]].forEach(([x,y]) => oval('#222', x, y, 7, 7));
poly('#e6e6e6', [[720,612],[675,614],[660,630],[648,668],[646,700],[658,718],[662,742],[680,740],[686,728],[720,728]]);
poly('#4a4a4a', [[678,632],[720,630],[720,664],[670,666]]);
rect('#777', 668, 678, 690, 690);
oval('#222', 668, 732, 11, 14);

// Kios beratap dan pagar besi
layer(-60);
rect('#8f8f8f', 12, 612, 138, 690);
rect('#c8c8c8', 82, 640, 136, 668);
poly('#505050', [[0,602],[50,592],[140,590],[165,600],[60,620],[20,610]]);
rect('#2c2c2c', 0, 755, 55, 822);
for (let x = 5; x <= 50; x += 11) line('#222', x, 675, x, 760, 4);
line('#222', 0, 684, 55, 684, 4);
for (let x = 58; x <= 150; x += 8) line('#1c1c1c', x, x < 80 ? 672 : 665, x, 836, 4.5);
[[672,830],[708,800],[735,786]].forEach(([a,b]) => { line('#1c1c1c', 56, a, 150, a - 6, 5); line('#1c1c1c', 56, b, 150, b - 6, 5); });

// Trotoar, kanstin, aspal
layer(0);
rect('#a2a2a2', 0, 855, 720, 934);
for (let y = 868; y < 932; y += 14) line('#959595', 0, y, 720, y, 1.5);
rect('#616161', 0, 965, 720, 1280);
rect('#c9c9c9', 0, 920, 720, 968);
[[0,30],[125,214],[302,391],[481,577],[670,720]].forEach(([a,b]) => rect('#2b2b2b', a, 924, b, 968));

// Tajuk pohon (batang tidak terlihat, tidak digambar)
layer(40);
[[560,130,62],[640,85,85],[700,40,75],[690,185,62],[585,225,78],[540,295,52],[640,285,68],
 [695,335,45],[515,195,36],[598,368,26],[520,365,22],[655,385,18]].forEach(([x,y,r]) => {
  oval('#333', x, y, r, r * 0.85);
  for (let i = 0; i < 9; i++) oval('#333', x + Math.cos(i * 0.7) * r, y + Math.sin(i * 0.7) * r * 0.85, 13, 8, i);
});

function resize() {
  const h = Math.min(innerHeight, innerWidth * H / W);
  renderer.setSize(h * W / H, h);
}
addEventListener('resize', resize);
resize();

// t = 0.5 sejajar dengan foto referensi
renderer.setAnimationLoop(ms => {
  const t = FIXED ?? Math.min(ms / 1000 / DURATION, 1);
  camera.position.set((t - 0.5) * 36, 0, D);
  renderer.render(scene, camera);
});
