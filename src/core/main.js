import * as THREE from 'three';

const DURATION = 30;
const q = new URLSearchParams(location.search).get('t');
const FIXED = q === null ? null : Math.min(Math.max(Number(q) || 0, 0), 1);
const renderer = new THREE.WebGLRenderer({ antialias: true });
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdddddd);
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);

// Balok uji untuk L0-L5, bukan objek nyata
[-50, -35, -24, -14, -6, 0].forEach((z, layer) => {
  const shade = 200 - layer * 36;
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(`rgb(${shade},${shade},${shade})`)
  });
  for (let x = -40; x <= 60; x += 7) {
    const h = 7 - layer;
    const box = new THREE.Mesh(new THREE.PlaneGeometry(1.5, h), mat);
    box.position.set(x + layer, h / 2 - 4, z);
    scene.add(box);
  }
});

function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

renderer.setAnimationLoop((ms) => {
  const t = FIXED ?? Math.min(ms / 1000 / DURATION, 1);
  camera.position.set(t * 20, 0, 12);
  renderer.render(scene, camera);
});
