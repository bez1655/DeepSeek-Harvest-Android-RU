import React, { useState, useEffect, useRef } from 'react';
import {
  Server,
  Play,
  Square,
  RefreshCw,
  ExternalLink,
  Terminal,
  Activity,
  Cpu,
  HardDrive,
  Battery,
  Shield,
  Search,
  Trash2,
  Download,
  CheckCircle2,
  AlertTriangle,
  Send,
  Sparkles,
  Bot,
  User
} from 'lucide-react';
import { ServerStatus, LogEntry, DeviceInfo, ConfirmRequest } from '../../types';

interface LaunchTabProps {
  serverStatus: ServerStatus;
  onToggleServer: () => void;
  onRestartServer: () => void;
  logs: LogEntry[];
  onClearLogs: () => void;
  onAddLog: (entry: Omit<LogEntry, 'id' | 'timestamp'>) => void;
  deviceInfo: DeviceInfo;
  onOpenConfirmModal: (req: ConfirmRequest) => void;
  onOpenWebUi: () => void;
}

export const LaunchTab: React.FC<LaunchTabProps> = ({
  serverStatus,
  onToggleServer,
  onRestartServer,
  logs,
  onClearLogs,
  onAddLog,
  deviceInfo,
  onOpenConfirmModal,
  onOpenWebUi
}) => {
  const [logFilter, setLogFilter] = useState<'all' | 'info' | 'warn' | 'error' | 'bridge' | 'system'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);
  const logContainerRef = useRef<HTMLDivElement>(null);

  // Chat Preview state
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string; time: string }>>([
    {
      role: 'assistant',
      text: 'Здравствуйте! Я DeepSeek, ваш автономный ИИ-ассистент, работающий в локальном окружении Ubuntu на вашем Android-устройстве. Чем могу помочь сегодня?',
      time: '10:14'
    }
  ]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Auto-scroll logs
  useEffect(() => {
    if (autoScroll && logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  const filteredLogs = logs.filter((log) => {
    const matchesFilter = logFilter === 'all' || log.level === logFilter;
    const matchesSearch =
      searchQuery === '' ||
      log.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.source.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleSendPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputPrompt.trim() || isGenerating) return;

    const userText = inputPrompt.trim();
    const currentTime = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

    setChatMessages((prev) => [...prev, { role: 'user', text: userText, time: currentTime }]);
    setInputPrompt('');
    setIsGenerating(true);

    onAddLog({
      level: 'info',
      message: `Запрос пользователя принят: "${userText.slice(0, 40)}..."`,
      source: 'dsh-web'
    });

    // Simulate smart Russian response
    setTimeout(() => {
      let responseText = `Готово! Выполняю задачу: "${userText}".\nЛокальная среда DSHA aarch64 активна, сессия синхронизирована с /sdcard/Documents/dshdata.`;
      
      if (userText.toLowerCase().includes('статус') || userText.toLowerCase().includes('система')) {
        responseText = `📊 Системный статус DSHA:\n• Модель процессора: Snapdragon 8 Gen 2\n• Среда: Ubuntu 24.04 PRoot (Node v24.2.0)\n• Память: ${(deviceInfo.ramUsedMb / 1024).toFixed(1)} ГБ / ${(deviceInfo.ramTotalMb / 1024).toFixed(0)} ГБ\n• Токен моста 3090: активен`;
      } else if (userText.toLowerCase().includes('пакет') || userText.toLowerCase().includes('плагин')) {
        responseText = `🧩 Установлено 5 активных плагинов, включая device-shell-guide (мост Android) и dsh-client-ui-mobile-adapt. Вы можете добавить новые модули во вкладке «Маркет плагинов».`;
      } else if (userText.toLowerCase().includes('память') || userText.toLowerCase().includes('бэкап')) {
        responseText = `💾 Все сессии сохраняются в формате JSONL с проверкой message.id. Резервные копии v2 упаковываются с разыменованием симлинков для полной совместимости при миграции на другие устройства.`;
      }

      setChatMessages((prev) => [...prev, { role: 'assistant', text: responseText, time: currentTime }]);
      setIsGenerating(false);

      onAddLog({
        level: 'info',
        message: `Ответ успешно сформирован и передан в Web UI (токены: 142).`,
        source: 'dsh-web'
      });
    }, 1200);
  };

  const handleSimulateDangerCommand = () => {
    onOpenConfirmModal({
      id: 'req-' + Date.now(),
      cmd: 'rm -rf /root/tmp/test-cache && pm grant com.dsh.client android.permission.WRITE_SECURE_SETTINGS',
      epoch: Date.now(),
      requestedAt: Date.now(),
      timeoutSeconds: 60,
      origin: 'HTTP 3090 Bridge (/confirm)'
    });
  };

  const handleExportLogs = () => {
    const text = logs.map((l) => `[${l.timestamp}] [${l.level.toUpperCase()}] [${l.source}] ${l.message}`).join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dsh-web-logs-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div id="launch-tab-view" className="space-y-6">
      {/* Top Section: Server Status Banner & Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main Status & Control Card */}
        <div className="lg:col-span-2 bg-[#0F0F11] rounded-xl p-5 border border-white/5 shadow-lg relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
            <div className="flex items-center gap-3.5">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                  serverStatus === 'running'
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                    : serverStatus === 'starting'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    : 'bg-white/5 text-gray-400 border border-white/10'
                }`}
              >
                <Server className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-semibold tracking-tight text-white">
                    Веб-сервер @deepseek-ai/dsh
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      serverStatus === 'running'
                        ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30'
                        : serverStatus === 'starting'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-white/5 text-gray-400 border border-white/10'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        serverStatus === 'running'
                          ? 'bg-blue-400 animate-ping'
                          : serverStatus === 'starting'
                          ? 'bg-amber-400 animate-pulse'
                          : 'bg-gray-500'
                      }`}
                    ></span>
                    {serverStatus === 'running'
                      ? 'Работает (Порт 3000)'
                      : serverStatus === 'starting'
                      ? 'Запуск процесса...'
                      : 'Остановлен'}
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                  Служба Proot Chroot • Пакет rc.8 prebuilt • Рабочая папка: ~/deepseek-harness
                </p>
              </div>
            </div>

            {/* Power buttons */}
            <div className="flex items-center gap-2">
              {serverStatus === 'running' ? (
                <>
                  <button
                    id="launch-restart-btn"
                    onClick={onRestartServer}
                    className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 flex items-center gap-2 text-xs font-medium transition cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4 text-blue-400" />
                    <span>Перезапустить</span>
                  </button>
                  <button
                    id="launch-stop-btn"
                    onClick={onToggleServer}
                    className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white flex items-center gap-2 text-xs font-medium transition shadow-md shadow-rose-900/20 cursor-pointer"
                  >
                    <Square className="w-4 h-4 fill-current" />
                    <span>Остановить</span>
                  </button>
                </>
              ) : (
                <button
                  id="launch-start-btn"
                  onClick={onToggleServer}
                  disabled={serverStatus === 'starting'}
                  className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-2 text-xs sm:text-sm font-medium transition shadow-lg shadow-blue-900/20 cursor-pointer disabled:opacity-50"
                >
                  {serverStatus === 'starting' ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Play className="w-4 h-4 fill-current" />
                  )}
                  <span>{serverStatus === 'starting' ? 'Инициализация...' : 'Запустить сервер DSH'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Running metadata & Quick Links */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 text-xs">
            <div className="bg-[#1A1A1C] p-3 rounded-lg border border-white/10">
              <span className="text-gray-400 block text-[11px]">Локальный адрес</span>
              <a
                href="#webui"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenWebUi();
                }}
                className="font-mono text-blue-400 hover:underline flex items-center gap-1 mt-1 font-semibold"
              >
                <span>127.0.0.1:3000</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="bg-[#1A1A1C] p-3 rounded-lg border border-white/10">
              <span className="text-gray-400 block text-[11px]">Процесс PID (Node)</span>
              <span className="font-mono text-gray-200 block mt-1 font-semibold">
                {serverStatus === 'running' ? '19420 (dsh-core)' : '—'}
              </span>
            </div>

            <div className="bg-[#1A1A1C] p-3 rounded-lg border border-white/10">
              <span className="text-gray-400 block text-[11px]">Безопасность остановки</span>
              <span className="text-blue-300 block mt-1 font-mono font-medium">
                .dsha-stopped (哨兵)
              </span>
            </div>

            <div className="bg-[#1A1A1C] p-3 rounded-lg border border-white/10">
              <span className="text-gray-400 block text-[11px]">Защита команд 3090</span>
              <button
                id="test-danger-guard-btn"
                onClick={handleSimulateDangerCommand}
                className="text-amber-400 hover:text-amber-300 block mt-1 font-medium underline text-left cursor-pointer"
              >
                Тест Danger Guard
              </button>
            </div>
          </div>
        </div>

        {/* Device Resources & Diagnostics Telemetry */}
        <div className="bg-[#0F0F11] rounded-xl p-5 border border-white/5 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <h3 className="text-[10px] uppercase tracking-wider text-gray-400 font-bold flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-blue-400" />
                <span>Ресурсы смартфона</span>
              </h3>
              <span className="text-[11px] font-mono text-gray-400">
                {deviceInfo.model.split(' ')[0]}
              </span>
            </div>

            <div className="space-y-3.5 mt-3.5 text-xs">
              {/* RAM Meter */}
              <div>
                <div className="flex justify-between text-gray-300 mb-1">
                  <span className="flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-blue-400" />
                    <span>Оперативная память</span>
                  </span>
                  <span className="font-mono text-gray-400">
                    {(deviceInfo.ramUsedMb / 1024).toFixed(1)} ГБ / {(deviceInfo.ramTotalMb / 1024).toFixed(0)} ГБ
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#1A1A1C] rounded-full overflow-hidden border border-white/5">
                  <div
                    className="h-full bg-blue-600 rounded-full"
                    style={{ width: `${(deviceInfo.ramUsedMb / deviceInfo.ramTotalMb) * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Storage Meter */}
              <div>
                <div className="flex justify-between text-gray-300 mb-1">
                  <span className="flex items-center gap-1.5">
                    <HardDrive className="w-3.5 h-3.5 text-blue-400" />
                    <span>Внутреннее хранилище</span>
                  </span>
                  <span className="font-mono text-gray-400">
                    Свободно {deviceInfo.storageFreeGb.toFixed(0)} ГБ
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#1A1A1C] rounded-full overflow-hidden border border-white/5">
                  <div
                    className="h-full bg-blue-500 rounded-full"
                    style={{
                      width: `${((deviceInfo.storageTotalGb - deviceInfo.storageFreeGb) / deviceInfo.storageTotalGb) * 100}%`
                    }}
                  ></div>
                </div>
              </div>

              {/* Battery & KeepAlive Status */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2">
                  <Battery className="w-4 h-4 text-amber-400" />
                  <span className="text-gray-300">Батарея:</span>
                  <span className="font-mono text-amber-300 font-semibold">{deviceInfo.batteryLevel}% (Зарядка)</span>
                </div>
                <span className="px-2 py-0.5 rounded bg-blue-600/10 text-blue-400 border border-blue-500/20 text-[10px] font-semibold">
                  Фоновый сервис ВКЛ
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-gray-400">
            <span>Канал данных: /sdcard/Documents/dshdata</span>
            <span className="text-blue-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Симлинки OK
            </span>
          </div>
        </div>
      </div>

      {/* Middle Section: Split between Interactive Web Preview and Live Logs Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Interactive Web UI Preview & Assistant Chat (5 cols) */}
        <div className="lg:col-span-5 bg-[#0F0F11] rounded-xl border border-white/5 flex flex-col h-[560px] shadow-lg overflow-hidden">
          <div className="p-3.5 bg-[#0A0A0B] border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-green-500/80"></div>
              <span className="text-xs font-semibold text-gray-300 ml-1.5 flex items-center gap-1.5">
                <Bot className="w-3.5 h-3.5 text-blue-400" />
                <span>Предпросмотр чата Web UI</span>
              </span>
            </div>
            <button
              onClick={onOpenWebUi}
              className="text-xs text-gray-400 hover:text-white flex items-center gap-1 hover:underline cursor-pointer"
            >
              <span>Развернуть</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>

          {/* Chat message thread */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 text-xs bg-[#0A0A0B]/40">
            {chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-tr-none shadow-md shadow-blue-900/20'
                      : 'bg-white/[0.04] text-gray-200 border border-white/10 rounded-tl-none'
                  }`}
                >
                  <p>{msg.text}</p>
                  <span
                    className={`block text-[10px] mt-1 text-right ${
                      msg.role === 'user' ? 'text-blue-100/70' : 'text-gray-500'
                    }`}
                  >
                    {msg.time}
                  </span>
                </div>
                {msg.role === 'user' && (
                  <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-gray-300 shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}
            {isGenerating && (
              <div className="flex gap-2.5 items-center text-gray-400 text-xs italic pl-1">
                <Sparkles className="w-4 h-4 text-blue-400 animate-spin" />
                <span>DeepSeek генерирует ответ...</span>
              </div>
            )}
          </div>

          {/* Chat prompt input */}
          <form onSubmit={handleSendPrompt} className="p-3 bg-[#0A0A0B] border-t border-white/5 flex gap-2">
            <input
              type="text"
              id="chat-preview-input"
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              placeholder="Напишите запрос для DeepSeek на русском..."
              className="flex-1 bg-[#1A1A1C] border border-white/10 rounded-lg px-3.5 py-2 text-xs text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
              disabled={serverStatus !== 'running'}
            />
            <button
              type="submit"
              id="chat-send-btn"
              disabled={!inputPrompt.trim() || isGenerating || serverStatus !== 'running'}
              className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center transition cursor-pointer shadow-md shadow-blue-900/20"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {/* Right: Live Log Stream Viewer (7 cols) */}
        <div className="lg:col-span-7 bg-[#0F0F11] rounded-xl border border-white/5 flex flex-col h-[560px] shadow-lg overflow-hidden">
          {/* Log Controls Header */}
          <div className="p-3.5 bg-[#0A0A0B] border-b border-white/5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-blue-400" />
              <span className="text-xs font-semibold text-white">
                Журнал dsh-web.log
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/5 text-gray-400 border border-white/10">
                {filteredLogs.length} событий
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Level Filter Dropdown */}
              <div className="flex rounded-lg bg-[#1A1A1C] p-0.5 border border-white/10 text-xs">
                {(['all', 'info', 'warn', 'error', 'bridge'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    id={`log-filter-${lvl}`}
                    onClick={() => setLogFilter(lvl)}
                    className={`px-2 py-0.5 rounded capitalize text-[11px] font-medium transition cursor-pointer ${
                      logFilter === lvl
                        ? 'bg-blue-600 text-white font-semibold'
                        : 'text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    {lvl === 'all'
                      ? 'Все'
                      : lvl === 'info'
                      ? 'Инфо'
                      : lvl === 'warn'
                      ? 'Внимание'
                      : lvl === 'error'
                      ? 'Ошибки'
                      : 'Мост 3090'}
                  </button>
                ))}
              </div>

              {/* Export & Clear */}
              <button
                onClick={handleExportLogs}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 transition cursor-pointer"
                title="Скачать лог в файл"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={onClearLogs}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-900/40 text-gray-300 hover:text-rose-300 border border-white/10 transition cursor-pointer"
                title="Очистить лог"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Search bar */}
          <div className="px-3.5 py-2 bg-[#0A0A0B]/80 border-b border-white/5 flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-gray-500" />
            <input
              type="text"
              id="log-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск по тексту лога..."
              className="bg-transparent text-xs text-gray-200 placeholder-gray-500 focus:outline-none w-full"
            />
            <label className="flex items-center gap-1 text-[11px] text-gray-400 whitespace-nowrap cursor-pointer">
              <input
                type="checkbox"
                checked={autoScroll}
                onChange={(e) => setAutoScroll(e.target.checked)}
                className="rounded border-white/20 bg-[#1A1A1C] text-blue-600 focus:ring-0"
              />
              <span>Автопрокрутка</span>
            </label>
          </div>

          {/* Log Stream Body */}
          <div
            ref={logContainerRef}
            className="flex-1 p-3.5 overflow-y-auto font-mono text-[11px] bg-[#0A0A0B] space-y-1.5 select-text"
          >
            {filteredLogs.length === 0 ? (
              <div className="h-full flex items-center justify-center text-gray-600 text-xs">
                События по выбранному фильтру не найдены.
              </div>
            ) : (
              filteredLogs.map((log) => {
                let badgeClass = 'text-gray-400 bg-white/5 border-white/10';
                if (log.level === 'info') badgeClass = 'text-blue-400 bg-blue-500/10 border-blue-500/20';
                if (log.level === 'warn') badgeClass = 'text-amber-400 bg-amber-500/10 border-amber-500/20';
                if (log.level === 'error') badgeClass = 'text-rose-400 bg-rose-500/10 border-rose-500/20';
                if (log.level === 'bridge') badgeClass = 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20';
                if (log.level === 'system') badgeClass = 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20';

                return (
                  <div key={log.id} className="flex items-start gap-2 leading-relaxed hover:bg-white/[0.02] p-0.5 rounded">
                    <span className="text-gray-600 shrink-0">[{log.timestamp}]</span>
                    <span
                      className={`px-1.5 py-0.2 rounded border text-[10px] font-semibold shrink-0 uppercase ${badgeClass}`}
                    >
                      {log.level === 'info'
                        ? 'ИНФО'
                        : log.level === 'warn'
                        ? 'ВНИМ'
                        : log.level === 'error'
                        ? 'ОШИБКА'
                        : log.level === 'bridge'
                        ? '3090'
                        : 'СИСТЕМА'}
                    </span>
                    <span className="text-gray-500 text-[10px] shrink-0 font-medium">
                      [{log.source}]
                    </span>
                    <span className="text-gray-300 break-all">{log.message}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
