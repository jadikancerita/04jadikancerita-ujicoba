import * as THREE from 'three';

export function createScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#101018');

  const camera = new THREE.OrthographicCamera(
    -0.28125,
    0.28125,
    0.5,
    -0.5,
    0.1,
    100
  );

  camera.position.set(0, 0, 10);

  const renderer = new THREE.WebGLRenderer({
    antialias: false,
    alpha: false
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  function resize() {
    const width = container.clientWidth || 360;
    const height = container.clientHeight || 640;

    renderer.setSize(width, height, false);
    renderer.render(scene, camera);
  }

  window.addEventListener('resize', resize);
  resize();

  function dispose() {
    window.removeEventListener('resize', resize);
    renderer.dispose();
    renderer.domElement.remove();
  }

  return { scene, camera, renderer, dispose };
}
