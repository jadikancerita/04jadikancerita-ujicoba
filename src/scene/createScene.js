import * as THREE from 'three';
import { pasangKarakter } from '../character/bocah.js';
import { buatLapisan } from '../reconstruction/lapisan.js';

const LEBAR = 540;
const TINGGI = 960;

export function createScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#101018');

  const camera = new THREE.OrthographicCamera(-0.28125, 0.28125, 0.5, -0.5, 0.1, 100);
  camera.position.set(0, 0, 10);

  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false });
  renderer.setPixelRatio(1);
  renderer.setSize(LEBAR, TINGGI, false);
  renderer.domElement.style.imageRendering = 'pixelated';
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.margin = '0 auto';
  container.appendChild(renderer.domElement);

  function resize() {
    const skala = Math.min(window.innerWidth / LEBAR, window.innerHeight / TINGGI);
    renderer.domElement.style.width = `${LEBAR * skala}px`;
    renderer.domElement.style.height = `${TINGGI * skala}px`;
    renderer.render(scene, camera);
  }

  window.addEventListener('resize', resize);
  resize();

  function dispose() {
    window.removeEventListener('resize', resize);
    renderer.setAnimationLoop(null);
    renderer.dispose();
    renderer.domElement.remove();
  }

  const siap = buatLapisan(scene).then(() => renderer.render(scene, camera));

  const bocah = pasangKarakter(scene, camera, renderer);
  bocah.jalan();

  return { scene, camera, renderer, dispose, siap };
}
