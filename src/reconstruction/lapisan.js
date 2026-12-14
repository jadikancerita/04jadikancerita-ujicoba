import * as THREE from 'three';

// Koordinat garis potong pada ukuran 460 x 816
const MINIMARKET = [[199,447],[232,447],[232,347],[282,347],[281,318],[298,314],[330,345],[336,378],[352,362],[364,342],[430,340],[430,312],[460,312],[460,640],[325,640],[318,650],[283,652],[282,678],[222,678],[204,672],[199,640]];
const JALAN = [[60,816],[150,780],[150,690],[210,640],[460,636],[460,816]];
const KIRI = [[0,14],[55,12],[104,132],[129,188],[122,200],[126,262],[140,268],[158,320],[168,390],[196,383],[232,425],[232,447],[199,447],[199,640],[210,640],[150,690],[150,780],[60,816],[0,816]];

export async function buatLapisan(scene) {
  const foto = new Image();
  foto.src = import.meta.env.BASE_URL + 'assets/references/ujicoba/2.jpg';
  await foto.decode();

  function lapisan(z, gambar) {
    const c = document.createElement('canvas');
    c.width = 270; c.height = 480;
    const g = c.getContext('2d');
    g.scale(270 / 460, 480 / 816);
    gambar(g);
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

  const potong = (titik) => (g) => {
    g.beginPath();
    titik.forEach(([x, y]) => g.lineTo(x, y));
    g.clip();
    g.drawImage(foto, 0, 0, 460, 816);
  };

  return {
    langit: lapisan(0, (g) => {
      const w = g.createLinearGradient(0, 0, 0, 816);
      w.addColorStop(0, '#bfc3c5'); w.addColorStop(0.5, '#d4d6d5');
      g.fillStyle = w; g.fillRect(0, 0, 460, 816);
    }),
    bangunan: lapisan(2, potong(MINIMARKET)),
    jalan: lapisan(1, potong(JALAN)),
    kiri: lapisan(3, potong(KIRI))
  };
}
