import * as THREE from 'three';
import { SHELF_TOP_Y, UPPER_SHELF_Y, WALL_Z } from './cartDimensions';

function createPegboardTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f4f4f2';
  ctx.fillRect(0, 0, size, size);

  const step = 28;
  const holeR = 3.2;
  for (let y = step / 2; y < size; y += step) {
    for (let x = step / 2; x < size; x += step) {
      const g = ctx.createRadialGradient(x - 0.6, y - 0.6, 0.2, x, y, holeR);
      g.addColorStop(0, '#3a3a3a');
      g.addColorStop(0.55, '#6a6a6a');
      g.addColorStop(1, '#c8c8c6');
      ctx.beginPath();
      ctx.fillStyle = g;
      ctx.arc(x, y, holeR, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6, 7);
  texture.anisotropy = 8;
  return texture;
}

export function createShelfEnvironment(scene: THREE.Scene): THREE.Group {
  const root = new THREE.Group();
  root.name = 'shelf-environment';

  scene.background = new THREE.Color(0xe8e8e6);
  scene.fog = new THREE.Fog(0xe8e8e6, 16, 32);

  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf5f5f3,
    roughness: 0.55,
    metalness: 0.02,
  });

  const pegTex = createPegboardTexture();
  const pegMat = new THREE.MeshStandardMaterial({
    map: pegTex,
    roughness: 0.7,
    metalness: 0.0,
  });

  // Pegboard wall — tall enough to fill the viewport above and below the shelves
  const wallW = 14;
  const wallH = 8.5;
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(wallW, wallH), pegMat);
  // Bottom well below the floor line so the edge never shows in frame
  wall.position.set(0, wallH * 0.28, WALL_Z);
  wall.receiveShadow = true;
  root.add(wall);

  // Thin white shelf boards (shallow depth like the reference)
  const shelfW = 7.4;
  const shelfDepth = 0.38;
  const shelfThick = 0.05;

  for (const topY of [SHELF_TOP_Y, UPPER_SHELF_Y]) {
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(shelfW, shelfThick, shelfDepth),
      whiteMat,
    );
    board.position.set(0, topY - shelfThick / 2, WALL_Z + shelfDepth / 2 + 0.01);
    board.castShadow = true;
    board.receiveShadow = true;
    root.add(board);

    // Subtle front edge lip
    const edge = new THREE.Mesh(
      new THREE.BoxGeometry(shelfW, shelfThick * 0.9, 0.02),
      whiteMat,
    );
    edge.position.set(0, topY - shelfThick / 2, WALL_Z + shelfDepth + 0.01);
    root.add(edge);
  }

  scene.add(root);
  return root;
}

export function createLights(scene: THREE.Scene): void {
  // Bright, even, diffused — match the clean reference look
  const ambient = new THREE.AmbientLight(0xffffff, 0.72);
  scene.add(ambient);

  const key = new THREE.DirectionalLight(0xffffff, 0.95);
  key.position.set(1.5, SHELF_TOP_Y + 4.5, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 22;
  key.shadow.camera.left = -7;
  key.shadow.camera.right = 7;
  key.shadow.camera.top = 6;
  key.shadow.camera.bottom = -2;
  key.shadow.radius = 3;
  key.shadow.bias = -0.0002;
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xffffff, 0.45);
  fill.position.set(-3.5, SHELF_TOP_Y + 2, 3);
  scene.add(fill);

  const bounce = new THREE.DirectionalLight(0xf0f0ee, 0.35);
  bounce.position.set(0, 1, -2);
  scene.add(bounce);
}
