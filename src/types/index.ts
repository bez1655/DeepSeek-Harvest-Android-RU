export type TabType = 'launch' | 'terminal' | 'market' | 'settings' | 'diagnostics';

export type ServerStatus = 'running' | 'stopped' | 'starting' | 'error';

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'bridge' | 'system';
  message: string;
  source: 'dsh-web' | 'proot' | '3090-bridge' | 'adb' | 'healer';
}

export interface PluginItem {
  id: string;
  name: string;
  displayName: string;
  version: string;
  author: string;
  description: string;
  descriptionRu: string;
  category: 'system' | 'ai' | 'tool' | 'ui' | 'integration';
  isBuiltin: boolean;
  isEnabled: boolean;
  isInstalled: boolean;
  sourceType: 'npm' | 'link' | 'file';
  sourcePath?: string;
  downloads?: number;
  tags: string[];
}

export interface EnvConfig {
  apiKey: string;
  model: string;
  baseUrl: string;
  temperature: number;
  systemPrompt: string;
  workdir: string;
  webPort: number;
  useRc6: boolean;
  keepalivePaused: boolean;
}

export interface BackupItem {
  id: string;
  filename: string;
  scope: 'full' | 'sessions' | 'plugins';
  size: string;
  createdAt: string;
  sessionsCount: number;
  pluginsCount: number;
  manifestVersion: number;
}

export interface DeviceInfo {
  model: string;
  androidVersion: string;
  kernel: string;
  arch: string;
  batteryLevel: number;
  isCharging: boolean;
  ramUsedMb: number;
  ramTotalMb: number;
  storageFreeGb: number;
  storageTotalGb: number;
  isForeground: boolean;
  prootStatus: string;
  nodeVersion: string;
  pnpmVersion: string;
  bridgeToken: string;
  adbPort: number;
  adbState: 'connected' | 'reconnecting' | 'disconnected' | 'need_pair';
}

export interface ConfirmRequest {
  id: string;
  cmd: string;
  epoch: number;
  requestedAt: number;
  timeoutSeconds: number;
  origin: string;
}
