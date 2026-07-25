/** Target display size for NES carts (scene units). Real Game Pak ~120×133×20mm. */
export const CART_W = 1.2;
export const CART_H = 1.33;
export const CART_D = 0.2;

/** Lower shelf top — kept low so both rows sit near viewport center. */
export const SHELF_TOP_Y = 0.4;

/** Upper shelf top — clearance so lower-row hover lift doesn't clip. */
export const UPPER_SHELF_Y = SHELF_TOP_Y + 1.95;

/** Pegboard wall Z (carts lean back against this). */
export const WALL_Z = -0.42;

/** Lean back toward the wall (radians). */
export const CART_LEAN = 0.14;
