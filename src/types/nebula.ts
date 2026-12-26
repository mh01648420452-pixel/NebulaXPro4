export type MappingNodeType =
  | 'wasd'
  | 'camera'
  | 'fire'
  | 'scope'
  | 'jump'
  | 'crouch'
  | 'reload'
  | 'prone'
  | 'heal'
  | 'custom';

export interface MappingNode {
  id: string;
  type: MappingNodeType;
  label: string;
  /** Key binding string shown on the node (e.g., "LMB", "RMB", "Space", "R", "WASD") */
  keyCode: string;
  /** Normalized horizontal center position (0 - 100%) on the game canvas */
  x: number;
  /** Normalized vertical center position (0 - 100%) on the game canvas */
  y: number;
  /** Diameter in pixels at 100% scale (typically 40 - 130) */
  size: number;
  /** Opacity from 0.2 to 1.0 */
  opacity: number;
  /** Optional custom hold vs tap gesture mode */
  mode: 'tap' | 'hold' | 'swipe' | 'joystick';
  /** Optional short description */
  description?: string;
}

export interface MouseConfig {
  overallSensitivity: number; // 0.1 - 4.0
  sensitivityX: number; // 0.1 - 4.0
  sensitivityY: number; // 0.1 - 4.0
  dpi: number; // 400 - 3200
  acceleration: number; // 0.0 - 1.5
  responseRateHz: 125 | 250 | 500 | 1000;
  cursorVisible: boolean;
  invertY: boolean;
  deadzonePx: number; // 0 - 12
}

export interface PerformanceConfig {
  targetRefreshHz: 60 | 90 | 120 | 144;
  lowRamMode: boolean; // Tuned for 3GB RAM Android devices
  lowLatencyMode: boolean;
  maxConcurrentPointers: 2 | 4 | 6;
  gestureDispatchIntervalMs: number; // 8 - 32 ms
  disableOverlayBlur: boolean;
  autoSuspendInBackground: boolean;
  compatibilityMode: 'standard' | 'android_12_plus' | 'legacy_api26';
}

export interface MappingProfile {
  id: string;
  name: string;
  gameId: string;
  description: string;
  updatedAt: string;
  mouse: MouseConfig;
  nodes: MappingNode[];
  globalOpacity: number;
  mappingEnabled: boolean;
}

export interface GameEntry {
  id: string;
  name: string;
  packageName: string;
  genre: string;
  coverUrl: string;
  supportedModes: string[];
  activeProfileId: string;
  lastPlayed?: string;
  isBuiltin?: boolean;
  notes?: string;
}

export type AppRoute = 'dashboard' | 'games' | 'editor' | 'mouse' | 'settings' | 'android';

export interface AndroidProjectFile {
  path: string;
  language: 'kotlin' | 'xml' | 'gradle' | 'json' | 'markdown' | 'properties';
  category: 'Core' | 'Services' | 'UI & Layouts' | 'Config' | 'Docs';
  summary: string;
  content: string;
}

export interface NebulaStoreState {
  games: GameEntry[];
  profiles: MappingProfile[];
  selectedGameId: string;
  selectedProfileId: string;
  performance: PerformanceConfig;
  floatingPanelVisible: boolean;
  floatingPanelMinimized: boolean;
}
