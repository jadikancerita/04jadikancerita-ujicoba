import './styles/main.css';
import { createScene } from './scene/createScene.js';

const container = document.querySelector('#scene-container');

if (!container) {
  throw new Error('Scene container tidak ditemukan');
}

const { dispose } = createScene(container);

window.addEventListener('beforeunload', dispose);

console.log('EBVR foundation initialized');
