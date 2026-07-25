import * as THREE from 'three';
import type { GameEntry } from '../data/games';

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
): void {
  const words = text.split(/\s+/);
  let line = '';
  let lines = 0;

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
      lines += 1;
      if (lines >= maxLines - 1) break;
    } else {
      line = test;
    }
  }
  if (lines < maxLines && line) {
    ctx.fillText(line, x, y);
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load label art: ${url}`));
    img.src = url;
  });
}

/** Portrait NES front sticker — cover-crops label PNG to 55×90mm aspect. */
export async function loadFrontLabelTexture(game: GameEntry): Promise<THREE.CanvasTexture> {
  const img = await loadImage(game.art.label);
  const canvas = document.createElement('canvas');
  canvas.width = 440;
  canvas.height = 720;
  const ctx = canvas.getContext('2d')!;
  const tw = canvas.width;
  const th = canvas.height;
  const targetRatio = tw / th;
  const imageRatio = img.width / img.height;

  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;
  if (imageRatio > targetRatio) {
    sw = img.height * targetRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / targetRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, tw, th);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Gray NES-style back caution label sized for ~82%×72% of shell face. */
export function createBackLabelTexture(game: GameEntry): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = '#8a8a8a';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#6e6e6e';
  ctx.fillRect(0, 0, w, 48);

  ctx.fillStyle = '#f2f2f2';
  ctx.font = 'bold 18px "IBM Plex Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(game.status === 'live' ? 'REV-A' : 'SOON', 18, 30);

  ctx.textAlign = 'right';
  ctx.font = '14px "IBM Plex Sans", sans-serif';
  ctx.fillText(game.year ? String(game.year) : '——', w - 18, 30);

  ctx.fillStyle = '#d8d8d8';
  roundRect(ctx, 20, 64, w - 40, 140, 4);
  ctx.fill();

  ctx.fillStyle = '#222';
  ctx.textAlign = 'left';
  ctx.font = 'bold 16px "IBM Plex Sans", sans-serif';
  ctx.fillText('CAUTION', 36, 92);

  ctx.font = '14px "IBM Plex Sans", sans-serif';
  wrapText(
    ctx,
    'This Game Pak is for browser play. Do not purchase from strangers on the internet. Store cool and dry.',
    36,
    118,
    w - 72,
    20,
    4,
  );

  ctx.fillStyle = '#747474';
  roundRect(ctx, 20, 220, w - 40, h - 268, 4);
  ctx.fill();

  ctx.fillStyle = '#f5f5f5';
  ctx.font = 'bold 20px "IBM Plex Sans", sans-serif';
  ctx.fillText(game.title, 36, 252);

  ctx.fillStyle = '#e8e8e8';
  ctx.font = '16px "IBM Plex Sans", sans-serif';
  wrapText(ctx, game.blurb, 36, 288, w - 72, 24, 9);

  ctx.fillStyle = '#c8c8c8';
  ctx.font = '13px "IBM Plex Sans", sans-serif';
  ctx.fillText(game.status === 'live' ? 'Insert → PLAY' : 'Coming soon', 36, h - 28);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Top-edge fold strip (7mm band on real carts). */
export function createTopFoldTexture(game: GameEntry): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 80;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#111';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = game.accent;
  ctx.fillRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.fillStyle = '#111';
  ctx.font = 'bold 26px "IBM Plex Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const short =
    game.title.length > 22 ? `${game.title.slice(0, 20).toUpperCase()}…` : game.title.toUpperCase();
  ctx.fillText(short, canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Diagonal semi-transparent "In development" sash for unfinished carts. */
export function createDevBannerTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 440;
  canvas.height = 720;
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate(-Math.PI / 5);
  const bandH = 78;
  ctx.fillStyle = 'rgba(12, 12, 12, 0.62)';
  ctx.fillRect(-w * 0.85, -bandH / 2, w * 1.7, bandH);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.font = 'bold 36px "IBM Plex Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('IN DEVELOPMENT', 0, 1);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
