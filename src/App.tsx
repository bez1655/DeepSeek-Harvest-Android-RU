/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  TabType,
  ServerStatus,
  LogEntry,
  PluginItem,
  EnvConfig,
  BackupItem,
  DeviceInfo,
  ConfirmRequest
} from './types';
import {
  initialDeviceInfo,
  initialEnvConfig,
  initialPlugins,
  initialBackups,
  initialLogs
} from './data/initialData';
import { Header } from './components/Header';
import { LaunchTab } from './components/Tabs/LaunchTab';
import { TerminalTab } from './components/Tabs/TerminalTab';
import { MarketTab } from './components/Tabs/MarketTab';
import { SettingsTab } from './components/Tabs/SettingsTab';
import { DiagnosticsTab } from './components/Tabs/DiagnosticsTab';
import { ConfirmDialogModal } from './components/Modals/ConfirmDialogModal';
import { BackupModal } from './components/Modals/BackupModal';
import {
  Server,
  Terminal,
  Store,
  Settings,
  ShieldCheck,
  ExternalLink,
  Bot,
  X
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('launch');
  const [serverStatus, setServerStatus] = useState<ServerStatus>('running');
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>(initialDeviceInfo);
  const [envConfig, setEnvConfig] = useState<EnvConfig>(initialEnvConfig);
  const [plugins, setPlugins] = useState<PluginItem[]>(initialPlugins);
  const [backups, setBackups] = useState<BackupItem[]>(initialBackups);
  const [logs, setLogs] = useState<LogEntry[]>(initialLogs);
  const [confirmRequest, setConfirmRequest] = useState<ConfirmRequest | null>(null);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [isWebUiViewerOpen, setIsWebUiViewerOpen] = useState(false);

  // Add new log entry helper
  const handleAddLog = (entry: Omit<LogEntry, 'id' | 'timestamp'>) => {
    const time = new Date().toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    const newLog: LogEntry = {
      id: 'log-' + Date.now() + Math.random().toString(36).substring(2, 6),
      timestamp: time,
      level: entry.level,
      message: entry.message,
      source: entry.source
    };
    setLogs((prev) => [...prev, newLog]);
  };

  // Toggle server running state
  const handleToggleServer = () => {
    if (serverStatus === 'running') {
      // Stopping sequence with sentinel file
      setServerStatus('stopped');
      handleAddLog({
        level: 'system',
        message: 'Остановка сервера: создан сигнальный файл /root/.dsha-stopped (哨兵). Процессы PID завершены.',
        source: 'dsh-web'
      });
    } else {
      // Starting sequence
      setServerStatus('starting');
      handleAddLog({
        level: 'system',
        message: 'Запуск веб-сервера DSH: удален .dsha-stopped, запуск node rc.8 на порту 3000...',
        source: 'dsh-web'
      });

      setTimeout(() => {
        setServerStatus('running');
        handleAddLog({
          level: 'info',
          message: 'Сервер @deepseek-ai/dsh успешно запущен на http://127.0.0.1:3000 (PID 19420).',
          source: 'dsh-web'
        });
      }, 1200);
    }
  };

  const handleRestartServer = () => {
    setServerStatus('starting');
    handleAddLog({
      level: 'system',
      message: 'Перезапуск службы DSH: сброс PID 19420 и реинициализация профиля web...',
      source: 'dsh-web'
    });

    setTimeout(() => {
      setServerStatus('running');
      handleAddLog({
        level: 'info',
        message: 'Служба DSH перезапущена и готова к работе.',
        source: 'dsh-web'
      });
    }, 1400);
  };

  // Plugin handlers
  const handleTogglePlugin = (id: string) => {
    setPlugins((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const nextState = !p.isEnabled;
          handleAddLog({
            level: 'info',
            message: `Плагин ${p.name} ${nextState ? 'включен' : 'отключен'}. dsh.profile.bundles обновлен.`,
            source: 'dsh-web'
          });
          return { ...p, isEnabled: nextState };
        }
        return p;
      })
    );
  };

  const handleInstallPlugin = (newPlugin: PluginItem) => {
    setPlugins((prev) => [newPlugin, ...prev]);
    handleAddLog({
      level: 'info',
      message: `Установлен плагин ${newPlugin.displayName} (${newPlugin.name}).`,
      source: 'dsh-web'
    });
  };

  const handleUninstallPlugin = (id: string) => {
    const p = plugins.find((item) => item.id === id);
    if (p) {
      setPlugins((prev) => prev.filter((item) => item.id !== id));
      handleAddLog({
        level: 'warn',
        message: `Плагин ${p.name} удален из dependencies и dsh.profile.bundles.`,
        source: 'dsh-web'
      });
    }
  };

  // Backup handlers
  const handleCreateBackup = (scope: 'full' | 'sessions' | 'plugins') => {
    const timestamp = new Date()
      .toISOString()
      .replace(/[-:]/g, '')
      .replace('T', '-')
      .slice(0, 15);
    const prefix =
      scope === 'full'
        ? 'DSHA-backup'
        : scope === 'sessions'
        ? 'DSHA-sessions'
        : 'DSHA-plugins';
    const filename = `${prefix}-${timestamp}.tar.gz`;

    const newBackup: BackupItem = {
      id: 'bk-' + Date.now(),
      filename,
      scope,
      size: scope === 'full' ? '49.1 МБ' : scope === 'sessions' ? '12.8 МБ' : '35.2 МБ',
      createdAt: new Date().toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      sessionsCount: scope === 'plugins' ? 0 : 38,
      pluginsCount: scope === 'sessions' ? 0 : plugins.filter((p) => p.isInstalled).length,
      manifestVersion: 2
    };

    setBackups((prev) => [newBackup, ...prev]);
    handleAddLog({
      level: 'system',
      message: `Резервная копия v2 создана: ${filename} (scope: ${scope}, манифест v2, .dsha-pub dereferenced).`,
      source: 'dsh-web'
    });
  };

  const handleRestoreBackup = (backup: BackupItem) => {
    handleAddLog({
      level: 'system',
      message: `Восстановление из ${backup.filename}: слияние .dsh, восстановление симлинков в /sdcard/Documents/dshdata, проверка плагинов...`,
      source: 'dsh-web'
    });
    alert(
      `Резервная копия "${backup.filename}" успешно проверена и развернута!\nВсе ${backup.sessionsCount} диалогов и конфигурации синхронизированы.`
    );
  };

  // Danger Guard 3090 Bridge handlers
  const handleApproveCommand = (reqId: string) => {
    handleAddLog({
      level: 'bridge',
      message: `Мост 3090 /confirm: Команда РАЗРЕШЕНА пользователем (Epoch валидирован).`,
      source: '3090-bridge'
    });
    setConfirmRequest(null);
  };

  const handleDenyCommand = (reqId: string) => {
    handleAddLog({
      level: 'warn',
      message: `Мост 3090 /confirm: Команда ОТКЛОНЕНА пользователем или истек таймаут 60с.`,
      source: '3090-bridge'
    });
    setConfirmRequest(null);
  };

  const navItems = [
    { id: 'launch' as TabType, label: 'Запуск', icon: Server },
    { id: 'terminal' as TabType, label: 'Терминал & Мост', icon: Terminal },
    { id: 'market' as TabType, label: 'Маркет плагинов', icon: Store },
    { id: 'settings' as TabType, label: 'Конфигурация', icon: Settings },
    { id: 'diagnostics' as TabType, label: 'Диагностика', icon: ShieldCheck }
  ];

  return (
    <div id="dsha-app-root" className="min-h-screen bg-[#0A0A0B] text-gray-200 flex flex-col font-sans selection:bg-blue-500/30 selection:text-blue-200">
      {/* Top Application Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        serverStatus={serverStatus}
        onToggleServer={handleToggleServer}
        onRestartServer={handleRestartServer}
        deviceInfo={deviceInfo}
        onOpenBackupModal={() => setIsBackupModalOpen(true)}
        onOpenWebUi={() => setIsWebUiViewerOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-8">
        {activeTab === 'launch' && (
          <LaunchTab
            serverStatus={serverStatus}
            onToggleServer={handleToggleServer}
            onRestartServer={handleRestartServer}
            logs={logs}
            onClearLogs={() => setLogs([])}
            onAddLog={handleAddLog}
            deviceInfo={deviceInfo}
            onOpenConfirmModal={(req) => setConfirmRequest(req)}
            onOpenWebUi={() => setIsWebUiViewerOpen(true)}
          />
        )}

        {activeTab === 'terminal' && (
          <TerminalTab
            deviceInfo={deviceInfo}
            onOpenConfirmModal={(req) => setConfirmRequest(req)}
            onAddLog={handleAddLog}
          />
        )}

        {activeTab === 'market' && (
          <MarketTab
            plugins={plugins}
            onTogglePlugin={handleTogglePlugin}
            onInstallPlugin={handleInstallPlugin}
            onUninstallPlugin={handleUninstallPlugin}
            onAddLog={handleAddLog}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsTab
            envConfig={envConfig}
            onSaveEnv={(newCfg) => {
              setEnvConfig(newCfg);
              handleAddLog({
                level: 'info',
                message: `Переменные окружения .env обновлены: модель=${newCfg.model}, температура=${newCfg.temperature}.`,
                source: 'dsh-web'
              });
            }}
            deviceInfo={deviceInfo}
            backups={backups}
            onCreateBackup={handleCreateBackup}
            onRestoreBackup={handleRestoreBackup}
            onOpenBackupModal={() => setIsBackupModalOpen(true)}
          />
        )}

        {activeTab === 'diagnostics' && (
          <DiagnosticsTab
            deviceInfo={deviceInfo}
            onAddLog={handleAddLog}
          />
        )}
      </main>

      {/* Elegant Dark Footer Status Bar */}
      <footer id="dsha-app-footer" className="hidden md:flex h-10 border-t border-white/5 px-6 items-center justify-between text-[11px] text-gray-500 bg-[#0F0F11] mt-auto">
        <div className="flex items-center gap-4">
          <span className="text-gray-400 font-mono">DSHA v2.4 • Ubuntu 24.04 PRoot</span>
          <span className="text-gray-600">/</span>
          <span className="text-gray-400 font-mono">Node {deviceInfo.nodeVersion}</span>
          <span className="text-gray-600">/</span>
          <span className="text-gray-400">Спецификация v2 (.dsha-pub)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${serverStatus === 'running' ? 'bg-green-500 shadow-sm shadow-green-500/50' : serverStatus === 'starting' ? 'bg-yellow-500 animate-pulse' : 'bg-gray-600'}`}></span>
          <span className="text-gray-300 font-medium">
            {serverStatus === 'running' ? 'Подключено к серверу (127.0.0.1:3000)' : serverStatus === 'starting' ? 'Инициализация...' : 'Сервер отключен'}
          </span>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Navigation */}
      <nav id="mobile-bottom-nav" className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0F0F11]/95 backdrop-blur-md border-t border-white/5 px-2 py-1 flex justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center py-1.5 px-2 rounded-lg transition cursor-pointer ${
                isActive ? 'text-blue-400 font-bold bg-white/5' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-blue-400' : 'text-gray-400'}`} />
              <span className="text-[10px] mt-0.5">{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      <ConfirmDialogModal
        request={confirmRequest}
        onApprove={handleApproveCommand}
        onDeny={handleDenyCommand}
      />

      <BackupModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
        onCreateBackup={handleCreateBackup}
      />

      {/* Full-screen Web UI Preview Modal */}
      {isWebUiViewerOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col p-2 sm:p-6 animate-in fade-in">
          <div className="bg-[#0F0F11] border border-white/10 rounded-xl flex-1 flex flex-col overflow-hidden shadow-2xl">
            {/* Modal header bar */}
            <div className="px-5 py-3.5 bg-[#0F0F11] border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-blue-900/30">
                  D
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <span>Веб-интерфейс DeepSeek Harness (Web UI)</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-blue-600/10 text-blue-400 border border-blue-500/20">
                      127.0.0.1:3000
                    </span>
                  </h3>
                  <p className="text-[11px] text-gray-400">
                    Полноэкранный режим • Русский язык • Профиль web
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsWebUiViewerOpen(false)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 transition cursor-pointer"
                  title="Закрыть окно"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Simulated Live Web Interface Body */}
            <div className="flex-1 bg-[#0A0A0B] p-6 flex flex-col justify-between overflow-y-auto">
              <div className="max-w-3xl mx-auto w-full space-y-6">
                <div className="text-center py-8 border-b border-white/5">
                  <div className="w-14 h-14 rounded-xl bg-blue-600 mx-auto flex items-center justify-center shadow-lg shadow-blue-900/30 text-white font-bold text-2xl mb-3">
                    DSH
                  </div>
                  <h2 className="text-lg font-semibold tracking-tight text-white">
                    DeepSeek Harness Web Assistant
                  </h2>
                  <p className="text-xs text-gray-400 mt-1 max-w-md mx-auto">
                    Автономный ИИ-помощник запущен локально на Android через Ubuntu 24.04 PRoot.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-4 rounded-lg bg-white/[0.02] border border-white/5 hover:border-blue-500/30 transition">
                    <span className="text-blue-400 font-semibold block mb-1">
                      📱 Системный мост 3090
                    </span>
                    <p className="text-gray-300">
                      Ассистент может читать буфер обмена, открывать ссылки и запускать установленные приложения.
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-white/[0.02] border border-white/5 hover:border-blue-500/30 transition">
                    <span className="text-blue-300 font-semibold block mb-1">
                      💾 Надежное хранилище
                    </span>
                    <p className="text-gray-300">
                      Все диалоги сохраняются в формате JSONL в папку /sdcard/Documents/dshdata.
                    </p>
                  </div>
                </div>
              </div>

              <div className="max-w-3xl mx-auto w-full pt-4">
                <div className="p-3 bg-[#0F0F11] rounded-lg border border-white/5 flex items-center justify-between text-xs text-gray-400">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    <span>Статус подключения к серверу: 127.0.0.1:3000 (Активно)</span>
                  </div>
                  <button
                    onClick={() => setIsWebUiViewerOpen(false)}
                    className="text-blue-400 font-medium hover:text-blue-300 cursor-pointer"
                  >
                    Вернуться в панель управления
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
