import type {
  GameEntry,
  MappingNode,
  MappingProfile,
  MouseConfig,
  PerformanceConfig,
} from '../types/nebula';

export const ASSETS = {
  arena: '/src/assets/images/ff_battle_arena_1798326212496.jpg',
  freeFire: '/src/assets/images/ff_classic_cover_1798326213323.jpg',
  freeFireMax: '/src/assets/images/ff_max_cover_1798326212808.jpg',
  customFps: '/src/assets/images/custom_fps_cover_1798326212000.jpg',
} as const;

export const DEFAULT_PERFORMANCE: PerformanceConfig = {
  targetRefreshHz: 90,
  lowRamMode: true,
  lowLatencyMode: true,
  maxConcurrentPointers: 4,
  gestureDispatchIntervalMs: 12,
  disableOverlayBlur: true,
  autoSuspendInBackground: true,
  compatibilityMode: 'android_12_plus',
};

export const MOUSE_PRESETS: Record<
  string,
  { name: string; description: string; config: Partial<MouseConfig> }
> = {
  balanced: {
    name: 'Balanced',
    description: 'Smooth camera tracking for mid-range and close fights.',
    config: {
      overallSensitivity: 1.15,
      sensitivityX: 1.2,
      sensitivityY: 0.95,
      dpi: 800,
      acceleration: 0.15,
      responseRateHz: 500,
      deadzonePx: 2,
    },
  },
  rush: {
    name: 'Close Rush',
    description: 'Faster horizontal flick response for shotgun and SMG play.',
    config: {
      overallSensitivity: 1.55,
      sensitivityX: 1.65,
      sensitivityY: 1.15,
      dpi: 1200,
      acceleration: 0.35,
      responseRateHz: 1000,
      deadzonePx: 1,
    },
  },
  headshot: {
    name: 'Headshot Lift',
    description: 'Tuned vertical drag lift with steady horizontal damping.',
    config: {
      overallSensitivity: 1.25,
      sensitivityX: 1.05,
      sensitivityY: 1.48,
      dpi: 1000,
      acceleration: 0.22,
      responseRateHz: 500,
      deadzonePx: 2,
    },
  },
  sniper: {
    name: 'Precision Sniper',
    description: 'Low jitter micro-aiming with zero acceleration.',
    config: {
      overallSensitivity: 0.72,
      sensitivityX: 0.75,
      sensitivityY: 0.68,
      dpi: 600,
      acceleration: 0.0,
      responseRateHz: 500,
      deadzonePx: 3,
    },
  },
};

export function createFreeFireNodes(): MappingNode[] {
  return [
    {
      id: 'node-wasd',
      type: 'wasd',
      label: 'Move',
      keyCode: 'WASD',
      x: 16,
      y: 72,
      size: 118,
      opacity: 0.85,
      mode: 'joystick',
      description: 'Directional movement pad mapped to WASD keys',
    },
    {
      id: 'node-camera',
      type: 'camera',
      label: 'Look',
      keyCode: 'MOUSE',
      x: 68,
      y: 44,
      size: 76,
      opacity: 0.75,
      mode: 'swipe',
      description: 'Right-side camera drag anchor for mouse movement',
    },
    {
      id: 'node-fire',
      type: 'fire',
      label: 'Fire',
      keyCode: 'LMB',
      x: 84,
      y: 66,
      size: 68,
      opacity: 0.9,
      mode: 'hold',
      description: 'Primary fire button mapped to left mouse click',
    },
    {
      id: 'node-scope',
      type: 'scope',
      label: 'Scope',
      keyCode: 'RMB',
      x: 92,
      y: 44,
      size: 56,
      opacity: 0.85,
      mode: 'tap',
      description: 'Aim down sights mapped to right mouse button',
    },
    {
      id: 'node-jump',
      type: 'jump',
      label: 'Jump',
      keyCode: 'SPACE',
      x: 92,
      y: 63,
      size: 52,
      opacity: 0.85,
      mode: 'tap',
      description: 'Jump action button',
    },
    {
      id: 'node-crouch',
      type: 'crouch',
      label: 'Crouch',
      keyCode: 'C',
      x: 88,
      y: 83,
      size: 48,
      opacity: 0.8,
      mode: 'tap',
      description: 'Toggle crouch posture',
    },
    {
      id: 'node-prone',
      type: 'prone',
      label: 'Prone',
      keyCode: 'Z',
      x: 78,
      y: 86,
      size: 44,
      opacity: 0.75,
      mode: 'tap',
      description: 'Prone stance shortcut',
    },
    {
      id: 'node-reload',
      type: 'reload',
      label: 'Reload',
      keyCode: 'R',
      x: 74,
      y: 22,
      size: 46,
      opacity: 0.82,
      mode: 'tap',
      description: 'Reload active weapon',
    },
    {
      id: 'node-heal',
      type: 'heal',
      label: 'Medkit',
      keyCode: '4',
      x: 11,
      y: 48,
      size: 46,
      opacity: 0.8,
      mode: 'tap',
      description: 'Quick healing kit shortcut',
    },
    {
      id: 'node-gloo',
      type: 'custom',
      label: 'Wall',
      keyCode: 'Q',
      x: 24,
      y: 84,
      size: 48,
      opacity: 0.85,
      mode: 'tap',
      description: 'Quick gloo wall deploy shortcut',
    },
  ];
}

export const INITIAL_PROFILES: MappingProfile[] = [
  {
    id: 'prof-ff-rush',
    name: 'Standard Battle Royale',
    gameId: 'game-freefire',
    description: 'Balanced WASD, mouse look anchor, quick gloo wall, and headshot lift tuning.',
    updatedAt: '2026-12-26',
    mappingEnabled: true,
    globalOpacity: 0.88,
    mouse: {
      overallSensitivity: 1.25,
      sensitivityX: 1.15,
      sensitivityY: 1.42,
      dpi: 900,
      acceleration: 0.18,
      responseRateHz: 500,
      cursorVisible: false,
      invertY: false,
      deadzonePx: 2,
    },
    nodes: createFreeFireNodes(),
  },
  {
    id: 'prof-ff-sniper',
    name: 'Clash Squad Precision',
    gameId: 'game-freefire',
    description: 'Steady horizontal tracking with zero acceleration for marksman weapons.',
    updatedAt: '2026-12-26',
    mappingEnabled: true,
    globalOpacity: 0.8,
    mouse: {
      overallSensitivity: 0.85,
      sensitivityX: 0.88,
      sensitivityY: 0.92,
      dpi: 800,
      acceleration: 0.0,
      responseRateHz: 500,
      cursorVisible: false,
      invertY: false,
      deadzonePx: 3,
    },
    nodes: createFreeFireNodes().map((node) =>
      node.id === 'node-scope' ? { ...node, keyCode: 'RMB', size: 60 } : node
    ),
  },
  {
    id: 'prof-ffmax-main',
    name: 'MAX High Refresh',
    gameId: 'game-freefire-max',
    description: 'Optimized layout for 90Hz/120Hz displays on Free Fire MAX HUD spacing.',
    updatedAt: '2026-12-26',
    mappingEnabled: true,
    globalOpacity: 0.85,
    mouse: {
      overallSensitivity: 1.32,
      sensitivityX: 1.28,
      sensitivityY: 1.46,
      dpi: 1000,
      acceleration: 0.2,
      responseRateHz: 1000,
      cursorVisible: false,
      invertY: false,
      deadzonePx: 1,
    },
    nodes: createFreeFireNodes().map((node) =>
      node.id === 'node-fire'
        ? { ...node, x: 83, y: 69, size: 70 }
        : node.id === 'node-gloo'
          ? { ...node, keyCode: 'E', x: 26, y: 82 }
          : node
    ),
  },
];

export const INITIAL_GAMES: GameEntry[] = [
  {
    id: 'game-freefire',
    name: 'Free Fire',
    packageName: 'com.dts.freefireth',
    genre: 'Battle Royale',
    coverUrl: ASSETS.freeFire,
    supportedModes: ['WASD Move', 'Tap & Hold', 'Swipe Camera'],
    activeProfileId: 'prof-ff-rush',
    lastPlayed: 'Today, 14:20',
    isBuiltin: true,
    notes: 'Verify HUD button alignment in Training Grounds before competitive play.',
  },
  {
    id: 'game-freefire-max',
    name: 'Free Fire MAX',
    packageName: 'com.dts.freefiremax',
    genre: 'Battle Royale',
    coverUrl: ASSETS.freeFireMax,
    supportedModes: ['WASD Move', 'Tap & Hold', 'Swipe Camera'],
    activeProfileId: 'prof-ffmax-main',
    lastPlayed: 'Yesterday, 21:05',
    isBuiltin: true,
    notes: 'Separate profile preserves custom HD HUD scale and crouch/wall shortcuts.',
  },
];

export const QUICK_ADD_TEMPLATES: Array<{
  name: string;
  packageName: string;
  genre: string;
}> = [
  {
    name: 'PUBG Mobile',
    packageName: 'com.tencent.ig',
    genre: 'Battle Royale',
  },
  {
    name: 'Call of Duty: Mobile',
    packageName: 'com.activision.callofduty.shooter',
    genre: 'Tactical Shooter',
  },
  {
    name: 'Blood Strike',
    packageName: 'com.netease.newspike',
    genre: 'FPS Arena',
  },
  {
    name: 'Standoff 2',
    packageName: 'com.axlebolt.standoff2',
    genre: 'Tactical FPS',
  },
];

export const STORAGE_KEY = 'nebulaxpro2_workspace_v1';
