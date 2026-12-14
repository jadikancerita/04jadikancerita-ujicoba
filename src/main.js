import './styles/main.css';
import { createScene } from './scene/createScene.js';

const container = document.querySelector('#scene-container');

if (!container) {
  throw new Error('Scene container tidak ditemukan');
}

const { dispose } = createScene(container);

window.addEventListener('beforeunload', dispose);

console.log('EBVR foundation initialized');

if (new URLSearchParams(location.search).has('validasi')) {
  const adegan = createScene(document.createElement('div'));
  import('./validation/aiVision.js').then(async (m) => { await adegan.siap; m.mulai(adegan); });
}

if (new URLSearchParams(location.search).has('karakter')) {
  import('./validation/aiKarakter.js').then((m) => m.mulai());
}
