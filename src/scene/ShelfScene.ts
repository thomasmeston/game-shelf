import * as THREE from 'three';
import { games } from '../data/games';
import { PlayBar } from '../ui/PlayBar';
import { CART_W, CartridgeObject } from './CartridgeObject';
import {
  CART_LEAN,
  SHELF_TOP_Y,
  UPPER_SHELF_Y,
  WALL_Z,
} from './cartDimensions';
import { createLights, createShelfEnvironment } from './createShelf';
import { loadCartridgeTemplate, type CartridgeTemplate } from './loadCartridgeTemplate';
import { loadFrontLabelTexture } from './textures';

const INSPECT_POS = new THREE.Vector3(0, 1.7, 3.2);

export class ShelfScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private cartridges: CartridgeObject[] = [];
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private clock = new THREE.Clock();
  private playBar: PlayBar;

  private hovered: CartridgeObject | null = null;
  private selected: CartridgeObject | null = null;
  private dragging = false;
  private lastPointer = new THREE.Vector2();
  private canvas: HTMLCanvasElement;
  private ready = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    // Camera framing is fixed — move shelves in cartDimensions, not these values
    this.camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 50);
    this.camera.position.set(0, 1.05, 6.8);
    this.camera.lookAt(0, 1.95, WALL_Z);

    createShelfEnvironment(this.scene);
    createLights(this.scene);

    this.playBar = new PlayBar(
      (game) => {
        if (game.url) window.location.href = game.url;
      },
      () => this.deselect(),
    );

    this.bindEvents();
    this.tick();
    void this.loadCartridges();
  }

  private async loadCartridges(): Promise<void> {
    try {
      const template = await loadCartridgeTemplate();
      await this.spawnCartridges(template);
      this.ready = true;
    } catch (err) {
      console.error('Failed to load NES cartridge model', err);
    }
  }

  private async spawnCartridges(template: CartridgeTemplate): Promise<void> {
    const h = template.halfSize.y;
    const d = template.halfSize.z;
    const gap = 0.12;
    const cartPitch = Math.max(CART_W, template.halfSize.x * 2) + gap;
    // Yaw 180° so recessed front (+labels) face the camera; lean tips tops into the wall
    const leanX = CART_LEAN;
    const yawY = Math.PI;

    // Split across two shelves like the reference (3 lower, 2 upper)
    const lower = games.slice(0, 3);
    const upper = games.slice(3);

    const placeRow = async (row: typeof games, shelfY: number): Promise<void> => {
      const totalWidth = row.length * cartPitch - gap;
      const startX = -totalWidth / 2 + cartPitch / 2;
      for (let i = 0; i < row.length; i += 1) {
        const game = row[i];
        const frontMap = await loadFrontLabelTexture(game);
        const cart = new CartridgeObject(game, template, frontMap);
        const x = startX + i * cartPitch;
        // Pivot so bottoms sit on the shelf and tops lean into the pegboard
        const y = shelfY + h * Math.cos(CART_LEAN);
        const z = WALL_Z + d + h * Math.sin(CART_LEAN) + 0.02;
        cart.setRestPose(new THREE.Vector3(x, y, z), leanX, yawY);
        this.scene.add(cart.group);
        this.cartridges.push(cart);
      }
    };

    await placeRow(lower, SHELF_TOP_Y);
    await placeRow(upper, UPPER_SHELF_Y);
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.onResize());

    this.canvas.addEventListener('pointermove', (e) => this.onPointerMove(e));
    this.canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    this.canvas.addEventListener('pointerup', (e) => this.onPointerUp(e));
    this.canvas.addEventListener('pointerleave', () => {
      if (!this.selected) this.setHovered(null);
      this.endDrag();
    });
    this.canvas.addEventListener('pointercancel', () => this.endDrag());

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.deselect();
    });
  }

  private onResize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private setPointerFromEvent(e: PointerEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private pickCartridge(): CartridgeObject | null {
    if (!this.ready) return null;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const meshes = this.cartridges.flatMap((c) => c.hitMeshes);
    const hits = this.raycaster.intersectObjects(meshes, false);
    if (!hits.length) return null;
    let obj: THREE.Object3D | null = hits[0].object;
    while (obj) {
      const cart = obj.userData.cartridge as CartridgeObject | undefined;
      if (cart) return cart;
      obj = obj.parent;
    }
    return null;
  }

  private setHovered(cart: CartridgeObject | null): void {
    if (this.selected) return;
    if (this.hovered === cart) return;

    if (this.hovered) this.hovered.setHover(false);
    this.hovered = cart;
    if (this.hovered) this.hovered.setHover(true);
    this.canvas.classList.toggle('is-hovering', Boolean(cart));
  }

  private select(cart: CartridgeObject): void {
    if (this.selected && this.selected !== cart) {
      this.selected.setInspect(false);
    }
    this.hovered = null;
    this.selected = cart;
    cart.setInspect(true, INSPECT_POS);
    this.playBar.show(cart.game);
    this.canvas.classList.remove('is-hovering');
  }

  private deselect(): void {
    if (!this.selected) return;
    this.selected.setInspect(false);
    this.selected = null;
    this.playBar.hide();
    this.endDrag();
  }

  private onPointerMove(e: PointerEvent): void {
    this.setPointerFromEvent(e);

    if (this.dragging && this.selected) {
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.lastPointer.set(e.clientX, e.clientY);
      this.selected.applyInspectRotation(dx * 0.01, dy * 0.008);
      return;
    }

    if (!this.selected) {
      this.setHovered(this.pickCartridge());
    }
  }

  private onPointerDown(e: PointerEvent): void {
    this.setPointerFromEvent(e);
    const hit = this.pickCartridge();

    if (this.selected) {
      if (hit === this.selected) {
        this.dragging = true;
        this.lastPointer.set(e.clientX, e.clientY);
        this.canvas.classList.add('is-dragging');
        this.canvas.setPointerCapture(e.pointerId);
      } else if (!hit) {
        this.deselect();
      } else {
        this.select(hit);
      }
      return;
    }

    if (hit) {
      this.select(hit);
    }
  }

  private onPointerUp(e: PointerEvent): void {
    if (this.canvas.hasPointerCapture(e.pointerId)) {
      this.canvas.releasePointerCapture(e.pointerId);
    }
    this.endDrag();
  }

  private endDrag(): void {
    this.dragging = false;
    this.canvas.classList.remove('is-dragging');
  }

  private tick = (): void => {
    requestAnimationFrame(this.tick);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    for (const cart of this.cartridges) cart.update(dt);
    this.renderer.render(this.scene, this.camera);
  };
}
