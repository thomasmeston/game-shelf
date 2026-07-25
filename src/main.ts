import './styles/app.css';
import { ShelfScene } from './scene/ShelfScene';

const canvas = document.querySelector<HTMLCanvasElement>('#shelf-canvas');
if (!canvas) {
  throw new Error('Missing #shelf-canvas');
}

new ShelfScene(canvas);
