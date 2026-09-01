import React from 'react';
import {
  Server,
  Terminal,
  Store,
  Settings,
  ShieldCheck,
  Play,
  Square,
  RefreshCw,
  ExternalLink,
  Wifi,
  Cpu,
  Radio,
  DownloadCloud
} from 'lucide-react';
import { TabType, ServerStatus, DeviceInfo } from '../types';

interface HeaderProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  serverStatus: ServerStatus;
  onToggleServer: () => void;
  onRestartServer: () => void;
  deviceInfo: DeviceInfo;
  onOpenBackupModal: () => void;
  onOpenWebUi: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  serverStatus,
  onToggleServer,
  onRestartServer,
  deviceInfo,
  onOpenBackupModal,
  onOpenWebUi
}) => {
  const tabs = [
    { id: 'launch' as TabType, label: 'Запуск', icon: Server, badge: serverStatus === 'running' ? 'Порт 3000' : undefined },
    { id: 'terminal' as TabType, label: 'Терминал & Мост', icon: Terminal, badge: '3090' },
    { id: 'market' as TabType, label: 'Маркет плагинов', icon: Store, badge: '7' },
    { id: 'settings' as TabType, label: 'Конфигурация', icon: Settings },
    { id: 'diagnostics' as TabType, label: 'Самодиагностика', icon: ShieldCheck, badge: 'ОК' },
  ];

  return (
    <header id="dsha-app-header" className="sticky top-0 z-40 bg-[#0F0F11]/95 backdrop-blur-md border-b border-white/5">
      {/* Top Banner with Device & Engine Telemetry */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3 border-b border-white/5 text-xs">
        <div className="flex items-center gap-4 flex-wrap">
          {/* Engine badge */}
          <div className="flex items-center gap-2 text-gray-300 font-medium">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
            <span className="text-gray-500">Среда:</span>
            <span className="text-blue-400 font-mono">Ubuntu 24.04 arm64</span>
            <span className="text-gray-600">•</span>
            <span className="text-gray-300 font-mono">Node {deviceInfo.nodeVersion}</span>
          </div>

          {/* 3090 Bridge status */}
          <div className="hidden sm:flex items-center gap-1.5 text-gray-400 bg-white/[0.02] px-2.5 py-0.5 rounded-md border border-white/5">
            <Radio className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
            <span>Мост 3090:</span>
            <span className="text-blue-300 font-mono">127.0.0.1 (X-Token)</span>
          </div>

          {/* ADB status */}
          <div className="hidden md:flex items-center gap-1.5 text-gray-400 bg-white/[0.02] px-2.5 py-0.5 rounded-md border border-white/5">
            <Wifi className="w-3.5 h-3.5 text-blue-400" />
            <span>ADB:</span>
            <span className="text-gray-300 font-mono">Порт :{deviceInfo.adbPort}</span>
          </div>
        </div>

        {/* Quick actions top-right */}
        <div className="flex items-center gap-2">
          <button
            id="header-backup-btn"
            onClick={onOpenBackupModal}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 text-xs transition-colors cursor-pointer"
            title="Создать резервную копию v2"
          >
            <DownloadCloud className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden sm:inline">Бэкап v2</span>
          </button>

          <button
            id="header-webui-btn"
            onClick={onOpenWebUi}
            disabled={serverStatus !== 'running'}
            className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition-all cursor-pointer ${
              serverStatus === 'running'
                ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20'
                : 'bg-white/5 text-gray-500 cursor-not-allowed border border-white/5'
            }`}
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Открыть Web UI</span>
          </button>
        </div>
      </div>

      {/* Main App Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        {/* Brand & Title */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-900/20 text-white font-bold text-base">
            D
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-semibold tracking-tight text-white">
                DeepSeek Harness Android
              </h1>
              <span className="px-2 py-0.5 rounded text-[10px] bg-blue-600/10 text-blue-400 border border-blue-500/20 font-mono">
                rc.8
              </span>
            </div>
            <p className="text-xs text-gray-400 hidden sm:block">
              Автономная среда ИИ-агента • Интерфейс управления на русском
            </p>
          </div>
        </div>

        {/* Server State Switch Controls */}
        <div className="flex items-center gap-2">
          {serverStatus === 'running' ? (
            <>
              <button
                id="server-restart-btn"
                onClick={onRestartServer}
                className="p-2 sm:px-3 sm:py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 flex items-center gap-1.5 text-xs font-medium transition cursor-pointer"
                title="Перезапустить сервер dsh"
              >
                <RefreshCw className="w-3.5 h-3.5 text-blue-400" />
                <span className="hidden sm:inline">Перезапустить</span>
              </button>
              <button
                id="server-stop-btn"
                onClick={onToggleServer}
                className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-medium flex items-center gap-1.5 text-xs transition shadow-md shadow-rose-900/20 cursor-pointer"
              >
                <Square className="w-3 h-3 fill-current" />
                <span>Остановить</span>
              </button>
            </>
          ) : (
            <button
              id="server-start-btn"
              onClick={onToggleServer}
              disabled={serverStatus === 'starting'}
              className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium flex items-center gap-2 text-xs transition shadow-lg shadow-blue-900/20 cursor-pointer disabled:opacity-50"
            >
              {serverStatus === 'starting' ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )}
              <span>{serverStatus === 'starting' ? 'Запуск...' : 'Запустить сервер'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex overflow-x-auto no-scrollbar gap-1 border-t border-white/5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`nav-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors border-b-2 cursor-pointer ${
                isActive
                  ? 'bg-white/5 text-blue-400 border-blue-500'
                  : 'text-gray-400 hover:text-gray-200 border-transparent hover:bg-white/[0.02]'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-gray-400'}`} />
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-normal ${
                    isActive
                      ? 'bg-blue-500/20 text-blue-300'
                      : 'bg-white/5 text-gray-500'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
};
