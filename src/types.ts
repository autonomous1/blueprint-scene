export type Vec3 = [number, number, number];

/**
 * Quarter-turn about +Y, in degrees.
 * @see `transformXz`
 */
export type Yaw = 0 | 90 | 180 | 270;

/**
 * `type` on an asset in `arena.game.json`.
 * @why `kind` on that asset stays `model` or `texture`. This list is not read from an Inkscape label.
 */
export const ASSET_TYPES = [
  "sky",
  "background",
  "floor",
  "building",
  "door",
  "character",
  "ammo",
  "health",
  "crate",
  "weapon",
  "projectile",
  "key",
  "room",
] as const;

export type AssetType = (typeof ASSET_TYPES)[number];

export type Placement = {
  id: string;
  model: string;
  /** Copied from the asset. Omitted when that asset has no type. */
  type?: AssetType;
  position: Vec3;
  yaw: Yaw;
  /** Uniform scale of the stencil. A 2× enlarge in Inkscape is 2. */
  scale: number;
};

export type Obstacle = {
  id: string;
  kind: "aabb";
  min: Vec3;
  max: Vec3;
};

/**
 * Room rectangle from the Inkscape `bounds` layer, in world metres.
 * @when `minY` / `maxY` are set only when the rectangle carries `data-min-y` / `data-max-y`.
 */
export type XzBounds = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY?: number;
  maxY?: number;
};

/**
 * File the manifest points at with `scene.bounds`.
 * @why Vertical span defaults to −2..12.
 */
export type BoundsFile = {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
};

/**
 * A tagged rectangle on the `props` layer.
 * @why Position is the center. `scale` is the uniform SVG scale (1 when the rectangle is not scaled). Neither box is grown by the pawn radius.
 * @post The obstacle is the model bounds when that GLB is loaded, otherwise this rectangle.
 */
export type SceneProp = {
  id: string;
  model: string;
  position: Vec3;
  yaw: Yaw;
  scale: number;
  /** World metres along model +X and model +Z, before yaw. */
  drawnWidth: number;
  drawnDepth: number;
  minY?: number;
  maxY?: number;
};

/** A mark on the `spawn-points` or `player-spawns` layer. */
export type SceneSpawn = {
  id: string;
  position: Vec3;
  yaw: Yaw;
  /**
   * A player pad's faction, from the `team` attribute.
   * @why Player pads only: the `spawn-points` parser ignores the attribute, so
   * an NPC mark never carries a team. Unteamed maps omit it.
   */
  team?: string;
};

export type DoorHinge = "left" | "right";

/**
 * A rectangle on the `doors` layer.
 * @when Before it is pushed onto a wall.
 * @why `center` is the rectangle center. `width` is set only by `data-width`.
 */
export type SceneDoor = {
  id: string;
  /** Asset id from `data-model` or the label `model:<id>`. */
  model: string;
  /**
   * `data-building`. A model id, or one placement id.
   * A model id (any placement uses that model) is shared: every placement of
   * the model gets the opening, and the shared mesh is cut. When the string
   * is both a model id and a placement id, it is the model. The first copy
   * is often named after the model. A one-off on that copy needs a placement
   * id that is not the model string.
   * A placement id that is not a model cuts that instance only. The shared
   * mesh stays whole, so a sibling does not get a hole without a leaf.
   */
  building: string;
  /**
   * Set once `building` is resolved. `model` openings are the same on every
   * placement and go into the shared mesh. `placement` openings cut that one
   * instance's boxes and stay out of the shared mesh.
   */
  bind?: "model" | "placement";
  center: Vec3;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  hinge: DoorHinge;
  width?: number;
  height?: number;
  depth?: number;
  open: boolean;
  /** `data-locked="true"`. The arena starts the leaf shut until `key` is used. */
  locked?: boolean;
  /** Pickup placement id from `data-key`. Read when `locked` is set. */
  key?: string;
};

/**
 * One hinged panel. `size` is `[width, height, depth]` in meters.
 * @why `position` is the hinge on the wall face: the hinge edge of the plan rectangle (left hinge: its local −X end, right hinge: its +X end), pushed onto that face. The arena mounts the GLB origin, which is the hinge, there, so the mesh and the opening start at the drawn rectangle's hinge edge. There is no obstacle.
 * @post The width is `data-width`, else the door GLB's panel width, else the drawn span. The clear opening is not centered on `position`. A left hinge occupies local x 0..width and a right hinge local x −width..0, from y 0 to `size[1]`.
 */
export type DoorPlacement = {
  id: string;
  /** Asset id, the same string a prop writes. Not a default of "door". */
  model: string;
  /** Copied from the asset. Omitted when that asset has no type. */
  type?: AssetType;
  position: Vec3;
  yaw: Yaw;
  hinge: DoorHinge;
  size: Vec3;
  open: boolean;
  /** When true, the arena starts this leaf shut until `key` is used. */
  locked?: boolean;
  /** Pickup placement id that unlocks a locked door. */
  key?: string;
};

export type DoorsFile = {
  formatVersion: 1;
  units: "meters";
  placements: DoorPlacement[];
  obstacles: [];
};

/**
 * File the manifest points at with `scene.spawnPoints` or `scene.playerSpawnPoints`.
 * @post `y` is 0.
 * @why Player pads are the same shape, written to `player-spawns.json`.
 */
export type SpawnPoint = {
  id: string;
  x: number;
  y: number;
  z: number;
  yaw: Yaw;
  /**
   * Player pads only.
   * @why Absent on an unteamed map, so the baked file stays byte-identical.
   */
  team?: string;
};

export type PlacementsFile = {
  formatVersion: 1;
  units: "meters";
  placements: Placement[];
  obstacles: Obstacle[];
};

/**
 * Model-space wall run.
 * @why Y is kept for world obstacles and omitted from the collision file.
 */
export type LocalBox = {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
};

export type CollisionBox = {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
};

export type CollisionFile = {
  id: string;
  origin: Vec3;
  yawConvention: "y-up-90";
  boxes: CollisionBox[];
};

export type PlaceKind = "room" | "hall" | "platform" | "stairs" | "elevator" | "landing";

/**
 * One walkable region.
 * @see `StairsPlace` and `ElevatorPlace` for the fields stairs and elevators add.
 */
export type ScenePlace = {
  id: string;
  kind: PlaceKind;
  building?: string;
  floor?: string;
  /** Walkable elevation in world metres (y). */
  y: number;
  /** World XZ polygon, counter-clockwise. */
  polygon: Array<[number, number]>;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
};

/**
 * A stair run.
 * @why `top` and the landing `y` values are world metres.
 */
export type StairsPlace = ScenePlace & {
  kind: "stairs";
  /** World y of the top of the run. */
  top: number;
  width: number;
  run: number;
  landings: { bottom: Vec3; top: Vec3 };
  /** Place ids. Absent when that end is outside ground or matches no place. */
  joins: { from?: string; to?: string };
};

/**
 * An elevator shaft.
 * @why `stops` and landing `y` values are world metres.
 */
export type ElevatorPlace = ScenePlace & {
  kind: "elevator";
  /** World y, ascending. */
  stops: number[];
  waitS: number;
  speed: number;
  /** One landing per stop. */
  landings: Vec3[];
  /** One place id per stop. Missing when that stop matches no place. */
  joins: Array<string | undefined>;
  /** Room placement that rides with the cab. Absent when no room covers the shaft. */
  room?: string;
};

export type AnyPlace = ScenePlace | StairsPlace | ElevatorPlace;

export type Triangle = [Vec3, Vec3, Vec3];
