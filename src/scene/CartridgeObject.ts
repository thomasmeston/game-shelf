import * as THREE from 'three';
import type { GameEntry } from '../data/games';
import { cloneCartridgeMesh, type CartridgeTemplate } from './loadCartridgeTemplate';
import {
  createBackLabelTexture,
  createDevBannerTexture,
  createTopFoldTexture,
} from './textures';

export { CART_D, CART_H, CART_W } from './cartDimensions';

/**
 * Real NES label / shell ratios (mm):
 * shell 120×133×20, front sticker ~55×90 (+7mm top fold)
 */
const LABEL_W_RATIO = 55 / 120;
const LABEL_H_RATIO = 90 / 133;
const FOLD_MM = 7;
const SHELL_H_MM = 133;
/** Shift cover art so it clears the face ridges. */
const FRONT_LABEL_X = -0.14;

export class CartridgeObject {
  readonly game: GameEntry;
  readonly group: THREE.Group;
  readonly hitMeshes: THREE.Object3D[] = [];

  restPosition = new THREE.Vector3();
  restRotation = new THREE.Euler(0, 0, 0);

  targetPosition = new THREE.Vector3();
  targetRotation = new THREE.Euler();
  targetScale = 1;

  inspectYaw = 0;
  inspectPitch = 0;

  private textures: THREE.Texture[] = [];

  constructor(game: GameEntry, template: CartridgeTemplate, frontMap: THREE.Texture) {
    this.game = game;
    this.group = new THREE.Group();
    this.group.name = `cart-${game.id}`;
    this.group.userData.cartridge = this;

    const mesh = cloneCartridgeMesh(template.root);
    mesh.name = 'nes-blank-mesh';
    this.group.add(mesh);
    mesh.traverse((obj) => {
      if (obj instanceof THREE.Mesh) this.hitMeshes.push(obj);
    });

    const half = template.halfSize;
    const shellW = half.x * 2;
    const shellH = half.y * 2;

    const labelW = shellW * LABEL_W_RATIO;
    const labelH = shellH * LABEL_H_RATIO;
    // Top of visible sticker sits just below the fold band
    const foldH = shellH * (FOLD_MM / SHELL_H_MM);
    const labelY = half.y - foldH - labelH / 2;
    // Mesh front (recess) is on -Z; cover art mounts there. Rest pose yaws 180° to face camera.
    const frontZ = -(half.z + 0.003);
    const backZ = half.z + 0.003;

    const backMap = createBackLabelTexture(game);
    const topMap = createTopFoldTexture(game);
    this.textures.push(frontMap, backMap, topMap);

    const frontLabel = new THREE.Mesh(
      new THREE.PlaneGeometry(labelW, labelH),
      new THREE.MeshStandardMaterial({
        map: frontMap,
        roughness: 0.4,
        metalness: 0,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    );
    frontLabel.position.set(FRONT_LABEL_X, labelY, frontZ);
    frontLabel.rotation.y = Math.PI;
    this.group.add(frontLabel);
    this.hitMeshes.push(frontLabel);

    if (game.inDevelopment) {
      const bannerMap = createDevBannerTexture();
      this.textures.push(bannerMap);
      const banner = new THREE.Mesh(
        new THREE.PlaneGeometry(labelW, labelH),
        new THREE.MeshStandardMaterial({
          map: bannerMap,
          transparent: true,
          depthWrite: false,
          roughness: 0.55,
          metalness: 0,
          polygonOffset: true,
          polygonOffsetFactor: -4,
        }),
      );
      // Slightly in front of the cover art (outward along −Z)
      banner.position.set(FRONT_LABEL_X, labelY, frontZ - 0.004);
      banner.rotation.y = Math.PI;
      this.group.add(banner);
    }

    // Back caution sticker — wide on real carts
    const backW = shellW * 0.82;
    const backH = shellH * 0.72;
    const backLabel = new THREE.Mesh(
      new THREE.PlaneGeometry(backW, backH),
      new THREE.MeshStandardMaterial({
        map: backMap,
        roughness: 0.55,
        metalness: 0,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    );
    backLabel.position.set(0, shellH * 0.02, backZ);
    this.group.add(backLabel);
    this.hitMeshes.push(backLabel);

    // Top fold strip on the front top edge
    const topFold = new THREE.Mesh(
      new THREE.PlaneGeometry(labelW, half.z * 1.6),
      new THREE.MeshStandardMaterial({
        map: topMap,
        roughness: 0.42,
        metalness: 0,
      }),
    );
    topFold.rotation.x = -Math.PI / 2;
    topFold.position.set(FRONT_LABEL_X, half.y + 0.002, -half.z * 0.15);
    this.group.add(topFold);

    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(shellW * 1.12, shellH * 1.08, half.z * 2.6),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    this.group.add(hit);
    this.hitMeshes.push(hit);

    if (game.status === 'soon') {
      this.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const mat of mats) {
            if ('color' in mat && mat.color instanceof THREE.Color) {
              mat.color.multiplyScalar(0.78);
            }
          }
        }
      });
    }

    this.targetScale = 1;
  }

  setRestPose(position: THREE.Vector3, leanX = 0, yawY = 0): void {
    this.restPosition.copy(position);
    this.restRotation.set(leanX, yawY, 0);
    this.targetPosition.copy(position);
    this.targetRotation.copy(this.restRotation);
    this.group.position.copy(position);
    this.group.rotation.copy(this.restRotation);
  }

  setHover(lifted: boolean): void {
    if (lifted) {
      this.targetPosition.set(
        this.restPosition.x,
        this.restPosition.y + 0.28,
        this.restPosition.z + 0.18,
      );
      this.targetScale = 1.03;
      // Un-lean a bit when hovering so the label faces the camera
      this.targetRotation.set(this.restRotation.x * 0.35, this.restRotation.y, 0);
    } else {
      this.targetPosition.copy(this.restPosition);
      this.targetRotation.copy(this.restRotation);
      this.targetScale = 1;
      this.inspectYaw = 0;
      this.inspectPitch = 0;
    }
  }

  setInspect(active: boolean, inspectPos?: THREE.Vector3): void {
    if (active && inspectPos) {
      this.targetPosition.copy(inspectPos);
      this.targetScale = 1.22;
      // Keep yaw so recessed front / cover art face the camera
      this.targetRotation.set(0, Math.PI, 0);
      this.inspectYaw = 0;
      this.inspectPitch = -0.08;
    } else {
      this.setHover(false);
    }
  }

  applyInspectRotation(deltaYaw: number, deltaPitch: number): void {
    this.inspectYaw += deltaYaw;
    this.inspectPitch = THREE.MathUtils.clamp(this.inspectPitch + deltaPitch, -0.85, 0.85);
  }

  update(dt: number): void {
    const k = 1 - Math.exp(-10 * dt);
    this.group.position.lerp(this.targetPosition, k);
    this.group.scale.setScalar(THREE.MathUtils.lerp(this.group.scale.x, this.targetScale, k));

    const desiredY = this.targetRotation.y + this.inspectYaw;
    const desiredX = this.targetRotation.x + this.inspectPitch;
    this.group.rotation.y = THREE.MathUtils.lerp(this.group.rotation.y, desiredY, k);
    this.group.rotation.x = THREE.MathUtils.lerp(this.group.rotation.x, desiredX, k);
    this.group.rotation.z = THREE.MathUtils.lerp(this.group.rotation.z, this.targetRotation.z, k);
  }

  dispose(): void {
    for (const t of this.textures) t.dispose();
  }
}
