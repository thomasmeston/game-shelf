import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { CART_H } from './cartDimensions';

/** Blank NES cart (no textures) — Printables “Nes Cart” by Ip Khera. */
const MODEL_URL = './models/nes-cart-blank.glb';

export type CartridgeTemplate = {
  root: THREE.Group;
  /** Half-extents after upright orientation + scale. */
  halfSize: THREE.Vector3;
};

let templatePromise: Promise<CartridgeTemplate> | null = null;

const PLASTIC = new THREE.MeshStandardMaterial({
  color: 0xa8a8a8,
  roughness: 0.58,
  metalness: 0.04,
});

/**
 * Load blank NES cart mesh, stand it upright, scale to CART_H, apply gray plastic.
 */
export function loadCartridgeTemplate(): Promise<CartridgeTemplate> {
  if (!templatePromise) {
    templatePromise = (async () => {
      const loader = new GLTFLoader();
      const gltf = await loader.loadAsync(MODEL_URL);
      const source = gltf.scene;

      // Source axes (mm): X=width, Y=thickness, Z=height → stand upright
      source.rotation.x = -Math.PI / 2;
      source.updateMatrixWorld(true);

      const box = new THREE.Box3().setFromObject(source);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      source.position.sub(center);

      const wrapper = new THREE.Group();
      wrapper.name = 'nes-cartridge-template';
      wrapper.add(source);

      const scale = CART_H / Math.max(size.y, 0.001);
      wrapper.scale.setScalar(scale);
      const halfSize = size.clone().multiplyScalar(scale * 0.5);

      wrapper.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.material = PLASTIC.clone();
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });

      return { root: wrapper, halfSize };
    })();
  }
  return templatePromise;
}

export function cloneCartridgeMesh(template: THREE.Group): THREE.Group {
  const clone = template.clone(true);
  clone.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      const cloned = mats.map((m) => m.clone());
      obj.material = Array.isArray(obj.material) ? cloned : cloned[0];
    }
  });
  return clone;
}
