import React, { useState } from 'react';
import {
  Settings as SettingsIcon,
  Key,
  Sliders,
  Save,
  Download,
  UploadCloud,
  FileArchive,
  Eye,
  EyeOff,
  Wifi,
  BatteryCharging,
  CheckCircle2,
  FolderSync,
  AlertCircle,
  FileText
} from 'lucide-react';
import { EnvConfig, DeviceInfo, BackupItem } from '../../types';

interface SettingsTabProps {
  envConfig: EnvConfig;
  onSaveEnv: (newConfig: EnvConfig) => void;
  deviceInfo: DeviceInfo;
  backups: BackupItem[];
  onCreateBackup: (scope: 'full' | 'sessions' | 'plugins') => void;
  onRestoreBackup: (backup: BackupItem) => void;
  onOpenBackupModal: () => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  envConfig,
  onSaveEnv,
  deviceInfo,
  backups,
  onCreateBackup,
  onRestoreBackup,
  onOpenBackupModal
}) => {
  const [formState, setFormState] = useState<EnvConfig>(envConfig);
  const [showApiKey, setShowApiKey] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [selectedBackupScope, setSelectedBackupScope] = useState<'full' | 'sessions' | 'plugins'>('full');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveEnv(formState);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div id="settings-tab-view" className="space-y-6">
      {/* Top Save Confirmation Alert */}
      {savedSuccess && (
        <div className="bg-blue-950/80 border border-blue-500/80 text-blue-200 px-4 py-3 rounded-xl flex items-center justify-between text-xs animate-in fade-in shadow-lg">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-blue-400" />
            <span className="font-medium">
              Конфигурация .env успешно сохранена в ~/deepseek-harness/.env! Сервер применит изменения при следующем запросе.
            </span>
          </div>
          <span className="text-[11px] font-mono text-blue-400">Синхронизировано</span>
        </div>
      )}

      {/* Grid: .env Editor (7 cols) + Backup & ADB Keep-alive (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: .env Configuration Editor (7 cols) */}
        <div className="lg:col-span-7 bg-[#0F0F11] rounded-xl p-5 border border-white/5 shadow-lg">
          <div className="flex items-center justify-between pb-4 border-b border-white/5">
            <div className="flex items-center gap-2.5">
              <Key className="w-5 h-5 text-blue-400" />
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Конфигурация окружения (.env)
                </h2>
                <p className="text-[11px] text-gray-400">
                  Путь к файлу: /root/deepseek-harness/.env
                </p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/5 text-gray-300 border border-white/10">
              UTF-8 • Node.js
            </span>
          </div>

          <form onSubmit={handleSave} className="space-y-4 mt-4 text-xs">
            {/* API Key */}
            <div>
              <label className="block text-gray-300 font-medium mb-1">
                API-ключ DeepSeek (DEEPSEEK_API_KEY):
              </label>
              <div className="relative">
                <input
                  type={showApiKey ? 'text' : 'password'}
                  id="env-api-key"
                  value={formState.apiKey}
                  onChange={(e) => setFormState({ ...formState, apiKey: e.target.value })}
                  placeholder="sk-..."
                  className="w-full bg-[#1A1A1C] border border-white/10 rounded-lg pl-3.5 pr-10 py-2.5 text-gray-100 font-mono text-xs focus:outline-none focus:border-blue-500 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 cursor-pointer"
                >
                  {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <span className="text-[11px] text-gray-500 mt-1 block">
                Ключ сохраняется локально на устройстве и не передается сторонним службам.
              </span>
            </div>

            {/* Model & Base URL */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-gray-300 font-medium mb-1">
                  Модель ИИ (DSH_MODEL):
                </label>
                <select
                  id="env-model-select"
                  value={formState.model}
                  onChange={(e) => setFormState({ ...formState, model: e.target.value })}
                  className="w-full bg-[#1A1A1C] border border-white/10 rounded-lg px-3.5 py-2.5 text-gray-100 text-xs focus:outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value="deepseek-chat">deepseek-chat (V3 - Основная)</option>
                  <option value="deepseek-reasoner">deepseek-reasoner (R1 - Рассуждения)</option>
                  <option value="custom">Пользовательский эндпоинт</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-300 font-medium mb-1">
                  Базовый URL (BASE_URL):
                </label>
                <input
                  type="text"
                  id="env-base-url"
                  value={formState.baseUrl}
                  onChange={(e) => setFormState({ ...formState, baseUrl: e.target.value })}
                  className="w-full bg-[#1A1A1C] border border-white/10 rounded-lg px-3.5 py-2.5 text-gray-100 font-mono text-xs focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Temperature Slider */}
            <div>
              <div className="flex justify-between text-gray-300 mb-1">
                <span className="font-medium">Температура выборки (Креативность):</span>
                <span className="font-mono text-blue-400 font-bold">{formState.temperature}</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="1.5"
                step="0.1"
                id="env-temperature"
                value={formState.temperature}
                onChange={(e) => setFormState({ ...formState, temperature: parseFloat(e.target.value) })}
                className="w-full accent-blue-500 bg-[#1A1A1C] rounded-lg cursor-pointer"
              />
            </div>

            {/* System Prompt */}
            <div>
              <label className="block text-gray-300 font-medium mb-1">
                Системный промпт по умолчанию (на русском):
              </label>
              <textarea
                rows={3}
                id="env-system-prompt"
                value={formState.systemPrompt}
                onChange={(e) => setFormState({ ...formState, systemPrompt: e.target.value })}
                className="w-full bg-[#1A1A1C] border border-white/10 rounded-lg p-3 text-gray-100 text-xs focus:outline-none focus:border-blue-500 leading-relaxed"
              ></textarea>
            </div>

            {/* Workdir & Port */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-gray-300 font-medium mb-1">
                  Рабочая папка (WORKDIR):
                </label>
                <input
                  type="text"
                  value={formState.workdir}
                  onChange={(e) => setFormState({ ...formState, workdir: e.target.value })}
                  className="w-full bg-[#1A1A1C] border border-white/10 rounded-lg px-3.5 py-2 text-gray-100 font-mono text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-medium mb-1">
                  Порт Web UI (PORT):
                </label>
                <input
                  type="number"
                  value={formState.webPort}
                  onChange={(e) => setFormState({ ...formState, webPort: parseInt(e.target.value) || 3000 })}
                  className="w-full bg-[#1A1A1C] border border-white/10 rounded-lg px-3.5 py-2 text-gray-100 font-mono text-xs focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Save Button */}
            <div className="pt-3 border-t border-white/5 flex justify-end">
              <button
                type="submit"
                id="save-env-btn"
                className="px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium flex items-center gap-2 transition shadow-md shadow-blue-900/20 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Сохранить настройки .env</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right: Backup v2 & ADB Keepalive (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Backup v2 Card */}
          <div className="bg-[#0F0F11] rounded-xl p-5 border border-white/5 shadow-lg">
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <div className="flex items-center gap-2">
                <FileArchive className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Резервное копирование v2
                  </h3>
                  <span className="text-[11px] text-gray-400">
                    Каталог: Download/DSHA/
                  </span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-950/60 text-amber-300 border border-amber-800/40">
                Спецификация v2
              </span>
            </div>

            <div className="space-y-3 mt-3.5 text-xs">
              <p className="text-gray-400 text-xs leading-relaxed">
                Формат бэкапа v2 автоматически разыменовывает симлинки из <span className="font-mono text-gray-300">/sdcard/Documents/dshdata</span> в снимок <span className="font-mono text-blue-300">.dsha-pub/</span>, гарантируя сохранность диалогов при миграции на другие телефоны.
              </p>

              {/* Scope Selector */}
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#1A1A1C] rounded-lg border border-white/10">
                {(['full', 'sessions', 'plugins'] as const).map((scope) => (
                  <button
                    key={scope}
                    onClick={() => setSelectedBackupScope(scope)}
                    className={`py-1.5 px-2 rounded-md text-[11px] font-medium transition cursor-pointer ${
                      selectedBackupScope === scope
                        ? 'bg-blue-600 text-white font-semibold'
                        : 'text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    {scope === 'full' ? 'Полный' : scope === 'sessions' ? 'Сессии' : 'Плагины'}
                  </button>
                ))}
              </div>

              <button
                id="create-backup-now-btn"
                onClick={() => onCreateBackup(selectedBackupScope)}
                className="w-full py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-medium flex items-center justify-center gap-2 transition cursor-pointer shadow-md shadow-amber-900/20"
              >
                <Download className="w-4 h-4" />
                <span>Создать архив ({selectedBackupScope})</span>
              </button>

              {/* Backups List */}
              <div className="pt-2">
                <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400 block mb-2">
                  Существующие архивы ({backups.length}):
                </span>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {backups.map((bk) => (
                    <div
                      key={bk.id}
                      className="p-2.5 rounded-lg bg-[#1A1A1C] border border-white/5 flex items-center justify-between text-xs"
                    >
                      <div className="truncate mr-2">
                        <span className="font-mono font-medium text-gray-200 block truncate text-[11px]">
                          {bk.filename}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {bk.createdAt} • {bk.size} • {bk.sessionsCount} диалогов
                        </span>
                      </div>
                      <button
                        onClick={() => onRestoreBackup(bk)}
                        className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-amber-400 text-[11px] font-medium transition cursor-pointer border border-white/10 shrink-0"
                      >
                        Восстановить
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ADB Keep-alive Telemetry Card */}
          <div className="bg-[#0F0F11] rounded-xl p-5 border border-white/5 shadow-lg">
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Wifi className="w-5 h-5 text-blue-400" />
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Беспроводная отладка ADB (Keep-Alive)
                  </h3>
                  <span className="text-[11px] text-gray-400">
                    Служба DeviceBridgeService
                  </span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-600/10 text-blue-400 border border-blue-500/20">
                АКТИВНА
              </span>
            </div>

            <div className="mt-3 space-y-2.5 text-xs text-gray-300">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Текущий порт mDNS:</span>
                <span className="font-mono text-blue-400 font-semibold">:{deviceInfo.adbPort}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">История портов:</span>
                <span className="font-mono text-gray-400 text-[11px]">38459, 41201, 39120, 5555</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Статус Doze / Спящий режим:</span>
                <span className="text-blue-400 font-medium">Игнорировать оптимизацию (OK)</span>
              </div>

              <div className="pt-2 border-t border-white/5">
                <span className="text-[11px] text-gray-400 block leading-relaxed">
                  Многоуровневое удержание соединения: адаптивный зонд 60s, Doze-fallback через AlarmManager, автоматический переподбор портов mDNS.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
