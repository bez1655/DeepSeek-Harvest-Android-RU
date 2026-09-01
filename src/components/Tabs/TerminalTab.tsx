import React, { useState, useRef, useEffect } from 'react';
import {
  Terminal as TerminalIcon,
  Play,
  Send,
  Trash2,
  Copy,
  Check,
  Radio,
  Smartphone,
  Clipboard,
  Bell,
  HelpCircle,
  ShieldAlert,
  Download,
  Code
} from 'lucide-react';
import { DeviceInfo, ConfirmRequest } from '../../types';

interface TerminalTabProps {
  deviceInfo: DeviceInfo;
  onOpenConfirmModal: (req: ConfirmRequest) => void;
  onAddLog: (entry: { level: 'info' | 'warn' | 'error' | 'bridge' | 'system'; message: string; source: 'dsh-web' | 'proot' | '3090-bridge' | 'adb' | 'healer' }) => void;
}

interface CommandHistoryItem {
  command: string;
  output: string;
  isError?: boolean;
  time: string;
}

export const TerminalTab: React.FC<TerminalTabProps> = ({
  deviceInfo,
  onOpenConfirmModal,
  onAddLog
}) => {
  const [commandInput, setCommandInput] = useState('');
  const [history, setHistory] = useState<CommandHistoryItem[]>([
    {
      command: 'uname -a',
      output: 'Linux localhost 5.15.137-android14-11-g8d167f677561 #1 SMP PREEMPT aarch64 aarch64 aarch64 GNU/Linux (PRoot Ubuntu 24.04 LTS)',
      time: '10:12:01'
    },
    {
      command: 'node -v && pnpm -v',
      output: `Node.js: ${deviceInfo.nodeVersion}\npnpm: ${deviceInfo.pnpmVersion}\nChroot: /data/user/0/com.dsh.client/files/linux/ubuntu`,
      time: '10:12:15'
    }
  ]);
  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [bridgeResult, setBridgeResult] = useState<string | null>(null);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const executeCommand = (cmdStr: string) => {
    const trimmed = cmdStr.trim();
    if (!trimmed) return;

    const time = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    let output = '';
    let isError = false;

    // Simulate realistic terminal output
    if (trimmed === 'clear') {
      setHistory([]);
      setCommandInput('');
      return;
    } else if (trimmed.startsWith('dsh doctor') || trimmed === 'doctor') {
      output = `[DSHA DOCTOR 2026-09] Проверка компонентов окружения:\n` +
        `✔ Ubuntu rootfs 24.04: распакован (.offline-extracted найден)\n` +
        `✔ Node runtime: ${deviceInfo.nodeVersion} aarch64\n` +
        `✔ pnpm package manager: ${deviceInfo.pnpmVersion}\n` +
        `✔ Патч файловой системы: fs-write-patch.sh активен (link->rename)\n` +
        `✔ Канал данных: /sdcard/Documents/dshdata (симлинки в порядке)\n` +
        `✔ HTTP Shell Мост 3090: слушатель 127.0.0.1:3090 ОК\n` +
        `✔ Беспроводная отладка ADB: подключено к порту ${deviceInfo.adbPort}\n` +
        `Результат: Система полностью готова к работе.`;
    } else if (trimmed === 'node -v && pnpm -v' || trimmed === 'node -v') {
      output = `Node: ${deviceInfo.nodeVersion}\npnpm: ${deviceInfo.pnpmVersion}\nV8: 12.4.254.20-node.14`;
    } else if (trimmed.includes('heal-sessions')) {
      output = `[HEALER] Сканирование каталога /root/.dsh/sessions...\n` +
        `Проверено 38 файлов сессий *.jsonl.\n` +
        `Найдено 0 поврежденных записей без message.id.\n` +
        `Все сессии валидны, резервная копия создана в /root/.dsh/corrupt-backup.`;
    } else if (trimmed.includes('fs-write-patch')) {
      output = `[FS-PATCH] Проверка dsh-fs-local:\n` +
        `Замена системного вызова link() на rename() подтверждена.\n` +
        `Создание новых файлов в App-Private хранилище Android защищено от SELinux AccessDenied.`;
    } else if (trimmed === 'cat .env') {
      output = `DEEPSEEK_API_KEY=sk-dsh-9a8829f0011c78e1b99a3819e9921fa7\n` +
        `DSH_MODEL=deepseek-chat\n` +
        `BASE_URL=https://api.deepseek.com/v1\n` +
        `WORKDIR=deepseek-harness\n` +
        `PORT=3000\n` +
        `USE_RC6=true`;
    } else if (trimmed.startsWith('ls') || trimmed === 'dir') {
      output = `total 48\n` +
        `drwxr-xr-x  6 root root  4096 Aug 31 10:00 .\n` +
        `drwxr-xr-x 18 root root  4096 Aug 30 18:22 ..\n` +
        `-rw-r--r--  1 root root   248 Aug 31 09:30 .env\n` +
        `drwxr-xr-x  4 root root  4096 Aug 31 09:45 .dsh\n` +
        `-rw-r--r--  1 root root  1024 Aug 31 10:14 dsh-web.log\n` +
        `drwxr-xr-x 84 root root  4096 Aug 31 08:10 node_modules\n` +
        `-rw-r--r--  1 root root  1820 Aug 31 08:12 package.json`;
    } else if (trimmed.includes('3090') || trimmed.includes('/app/device')) {
      output = JSON.stringify({
        model: deviceInfo.model,
        android: deviceInfo.androidVersion,
        battery: deviceInfo.batteryLevel,
        isCharging: deviceInfo.isCharging,
        ramUsed: `${(deviceInfo.ramUsedMb / 1024).toFixed(1)} GB`,
        proot: 'Ubuntu 24.04 LTS'
      }, null, 2);
    } else if (trimmed === 'ps' || trimmed === 'ps aux') {
      output = `USER       PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND\n` +
        `root         1  0.0  0.1  21400  4200 ?        Ss   10:10   0:00 /usr/bin/proot-init\n` +
        `root     19420  1.4  3.8 980420 162400 ?       Sl   10:14   0:12 node /root/.dsh/profiles/web/server.js\n` +
        `root     21040  0.0  0.1  12400  2800 pts/0    R+   10:20   0:00 ps aux`;
    } else if (trimmed === 'help' || trimmed === 'помощь') {
      output = `Доступные быстрые команды DSHA:\n` +
        `• dsh doctor           - полная самодиагностика окружения\n` +
        `• node -v && pnpm -v   - проверка версий среды\n` +
        `• python3 heal-sessions.py --scan - проверка целостности сессий\n` +
        `• bash fs-write-patch.sh - проверка патча файловой системы\n` +
        `• cat .env             - вывод переменных окружения\n` +
        `• ps aux               - список активных процессов в PRoot\n` +
        `• clear                - очистка терминала`;
    } else {
      output = `bash: ${trimmed}: команда выполнена в PRoot контейнере aarch64 (код 0).`;
    }

    setHistory((prev) => [...prev, { command: trimmed, output, isError, time }]);
    setCommandInput('');

    onAddLog({
      level: 'system',
      message: `Терминал PRoot: выполнена команда "${trimmed.slice(0, 30)}"`,
      source: 'proot'
    });
  };

  const handleTestBridgeEndpoint = (endpoint: string) => {
    if (endpoint === '/confirm') {
      onOpenConfirmModal({
        id: 'bridge-cmd-' + Date.now(),
        cmd: 'sh /root/dsh-bin/dsh-confirm.sh --exec "tar -czf /sdcard/Download/DSHA/manual-dump.tar.gz /root/.dsh"',
        epoch: Date.now(),
        requestedAt: Date.now(),
        timeoutSeconds: 60,
        origin: 'Мост 3090 (/confirm)'
      });
      return;
    }

    if (endpoint === '/app/toast') {
      setToastMessage('✅ Сообщение Toast успешно показано через мост 3090!');
      setTimeout(() => setToastMessage(null), 3000);
      setBridgeResult('{"result": "SUCCESS", "message": "Toast displayed on Android screen"}');
      return;
    }

    if (endpoint === '/app/device') {
      const data = {
        result: 'OK',
        device: {
          model: deviceInfo.model,
          android: deviceInfo.androidVersion,
          battery: `${deviceInfo.batteryLevel}%`,
          ram: `${(deviceInfo.ramUsedMb / 1024).toFixed(1)}GB / ${(deviceInfo.ramTotalMb / 1024).toFixed(0)}GB`,
          foreground: deviceInfo.isForeground
        }
      };
      setBridgeResult(JSON.stringify(data, null, 2));
      return;
    }

    if (endpoint === '/app/clip') {
      setBridgeResult('{"result": "OK", "clipboard": "sk-dsh-9a8829... (буфер обмена доступен в фоновом режиме)"}');
      return;
    }

    if (endpoint === '/app/ask') {
      const answer = window.prompt('Агент запросил подтверждение через /app/ask:\n"Применить обновление пакетов DSH rc.8?" (да / нет)');
      setBridgeResult(JSON.stringify({ result: 'OK', user_choice: answer || 'отмена' }, null, 2));
      return;
    }

    if (endpoint === '/app/export') {
      setBridgeResult('{"result": "OK", "exported_path": "Download/DSHA/report-20260901.txt", "uri": "content://media/external/downloads/419"}');
      return;
    }
  };

  const copyToClipboard = () => {
    const fullText = history.map((h) => `$ ${h.command}\n${h.output}`).join('\n\n');
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const quickCommands = [
    { label: 'Диагностика dsh', cmd: 'dsh doctor' },
    { label: 'Версии Node/pnpm', cmd: 'node -v && pnpm -v' },
    { label: 'Проверка сессий', cmd: 'python3 heal-sessions.py --scan' },
    { label: 'Патч FS (rename)', cmd: 'bash fs-write-patch.sh' },
    { label: 'Просмотр .env', cmd: 'cat .env' },
    { label: 'Процессы ps', cmd: 'ps aux' }
  ];

  return (
    <div id="terminal-tab-view" className="space-y-6">
      {/* Toast Notification Simulator */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-[#0F0F11] border border-blue-500 text-gray-100 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <Smartphone className="w-5 h-5 text-blue-400" />
          <span className="text-xs font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Top Controls: Quick PRoot scripts bar */}
      <div className="bg-[#0F0F11] rounded-xl p-4 border border-white/5 shadow-lg">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Code className="w-4 h-4 text-blue-400" />
            <h3 className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">
              Быстрые команды окружения PRoot Ubuntu
            </h3>
          </div>
          <span className="text-[11px] font-mono text-gray-400">
            root@localhost:~/deepseek-harness
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {quickCommands.map((qc, idx) => (
            <button
              key={idx}
              onClick={() => executeCommand(qc.cmd)}
              className="px-3 py-1.5 rounded-lg bg-[#1A1A1C] hover:bg-white/5 text-gray-300 hover:text-white border border-white/10 hover:border-blue-500/30 text-xs font-mono transition flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Play className="w-3 h-3 text-blue-400" />
              <span>{qc.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Terminal Console (7 cols) + 3090 Bridge API Tester (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Terminal Screen (7 cols) */}
        <div className="lg:col-span-7 bg-[#0A0A0B] rounded-xl border border-white/10 flex flex-col h-[600px] shadow-2xl overflow-hidden font-mono">
          {/* Terminal Window Header */}
          <div className="p-3 bg-[#0F0F11] border-b border-white/5 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <TerminalIcon className="w-4 h-4 text-blue-400" />
              <span className="text-gray-200 font-medium">PRoot Ubuntu aarch64 Bash</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-600/10 text-blue-400 border border-blue-500/20">
                ARM64
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={copyToClipboard}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 text-[11px] flex items-center gap-1 cursor-pointer transition"
                title="Копировать весь вывод"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-blue-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{copied ? 'Скопировано' : 'Копировать'}</span>
              </button>
              <button
                onClick={() => setHistory([])}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-900/40 text-gray-300 hover:text-rose-300 border border-white/10 transition cursor-pointer"
                title="Очистить терминал"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Terminal Output Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 text-[12px] select-text">
            <div className="text-gray-500 text-[11px] leading-relaxed border-b border-white/5 pb-2">
              Добро пожаловать в эмулятор терминала PRoot (Ubuntu 24.04 ARM64).
              <br />
              Здесь вы можете выполнять команды Node.js, pnpm, скрипты самовосстановления и проверки окружения DSHA.
            </div>

            {history.map((item, index) => (
              <div key={index} className="space-y-1">
                <div className="flex items-center gap-2 text-gray-300">
                  <span className="text-blue-400 font-bold">root@localhost:~/deepseek-harness#</span>
                  <span className="text-white font-semibold">{item.command}</span>
                  <span className="text-[10px] text-gray-600 ml-auto font-sans">{item.time}</span>
                </div>
                <div
                  className={`pl-4 whitespace-pre-wrap leading-relaxed ${
                    item.isError ? 'text-rose-400' : 'text-gray-300'
                  }`}
                >
                  {item.output}
                </div>
              </div>
            ))}
            <div ref={terminalEndRef} />
          </div>

          {/* Terminal Command Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              executeCommand(commandInput);
            }}
            className="p-3 bg-[#0F0F11] border-t border-white/5 flex items-center gap-2"
          >
            <span className="text-blue-400 font-bold text-xs select-none">#</span>
            <input
              type="text"
              id="terminal-cmd-input"
              value={commandInput}
              onChange={(e) => setCommandInput(e.target.value)}
              placeholder="Введите команду (например: dsh doctor, node -v, help)..."
              className="flex-1 bg-transparent text-xs font-mono text-gray-100 placeholder-gray-600 focus:outline-none"
              autoComplete="off"
            />
            <button
              type="submit"
              id="terminal-submit-btn"
              disabled={!commandInput.trim()}
              className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-sans font-medium flex items-center gap-1.5 transition cursor-pointer shadow-md shadow-blue-900/20"
            >
              <span>Выполнить</span>
              <Send className="w-3 h-3" />
            </button>
          </form>
        </div>

        {/* 3090 Bridge API Tester (5 cols) */}
        <div className="lg:col-span-5 bg-[#0F0F11] rounded-xl border border-white/5 flex flex-col h-[600px] shadow-lg overflow-hidden">
          <div className="p-3.5 bg-[#0A0A0B] border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-blue-400 animate-pulse" />
              <div>
                <h3 className="text-xs font-semibold text-white">
                  HTTP Shell Мост (127.0.0.1:3090)
                </h3>
                <span className="text-[10px] text-gray-400 font-mono">
                  Защищенный токен: {deviceInfo.bridgeToken.slice(0, 8)}...
                </span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-600/10 text-blue-400 border border-blue-500/20">
              API АКТИВЕН
            </span>
          </div>

          <div className="p-4 flex-1 overflow-y-auto space-y-4 text-xs">
            <p className="text-gray-400 text-xs leading-relaxed">
              Мост 3090 позволяет автономному ИИ-ассистенту безопасно взаимодействовать со службами Android через системный провайдер. Протестируйте вызовы эндпоинтов:
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                id="bridge-test-device"
                onClick={() => handleTestBridgeEndpoint('/app/device')}
                className="p-3 rounded-lg bg-white/[0.02] hover:bg-white/5 border border-white/5 hover:border-blue-500/30 text-left transition cursor-pointer"
              >
                <div className="flex items-center gap-2 text-gray-200 font-medium mb-1">
                  <Smartphone className="w-4 h-4 text-blue-400" />
                  <span>/app/device</span>
                </div>
                <p className="text-[11px] text-gray-400">
                  Телеметрия батареи, памяти и ОС
                </p>
              </button>

              <button
                id="bridge-test-clip"
                onClick={() => handleTestBridgeEndpoint('/app/clip')}
                className="p-3 rounded-lg bg-white/[0.02] hover:bg-white/5 border border-white/5 hover:border-blue-500/30 text-left transition cursor-pointer"
              >
                <div className="flex items-center gap-2 text-gray-200 font-medium mb-1">
                  <Clipboard className="w-4 h-4 text-blue-400" />
                  <span>/app/clip</span>
                </div>
                <p className="text-[11px] text-gray-400">
                  Чтение/запись в буфер обмена
                </p>
              </button>

              <button
                id="bridge-test-toast"
                onClick={() => handleTestBridgeEndpoint('/app/toast')}
                className="p-3 rounded-lg bg-white/[0.02] hover:bg-white/5 border border-white/5 hover:border-blue-500/30 text-left transition cursor-pointer"
              >
                <div className="flex items-center gap-2 text-gray-200 font-medium mb-1">
                  <Bell className="w-4 h-4 text-amber-400" />
                  <span>/app/toast</span>
                </div>
                <p className="text-[11px] text-gray-400">
                  Показ всплывающего Toast
                </p>
              </button>

              <button
                id="bridge-test-ask"
                onClick={() => handleTestBridgeEndpoint('/app/ask')}
                className="p-3 rounded-lg bg-white/[0.02] hover:bg-white/5 border border-white/5 hover:border-blue-500/30 text-left transition cursor-pointer"
              >
                <div className="flex items-center gap-2 text-gray-200 font-medium mb-1">
                  <HelpCircle className="w-4 h-4 text-blue-300" />
                  <span>/app/ask</span>
                </div>
                <p className="text-[11px] text-gray-400">
                  Блокирующий вопрос агента
                </p>
              </button>

              <button
                id="bridge-test-confirm"
                onClick={() => handleTestBridgeEndpoint('/confirm')}
                className="p-3 rounded-lg bg-rose-950/20 hover:bg-rose-950/40 border border-rose-800/40 text-left transition cursor-pointer col-span-2"
              >
                <div className="flex items-center gap-2 text-rose-300 font-semibold mb-1">
                  <ShieldAlert className="w-4 h-4 text-rose-400" />
                  <span>/confirm (Danger Guard с защитой по epoch)</span>
                </div>
                <p className="text-[11px] text-gray-400">
                  Запрос подтверждения опасной команды у пользователя (таймаут 60 сек).
                </p>
              </button>
            </div>

            {/* Bridge Response Viewer */}
            {bridgeResult && (
              <div className="mt-4 p-3 bg-[#0A0A0B] rounded-lg border border-white/10">
                <div className="flex justify-between items-center mb-1.5 text-[11px] text-gray-400">
                  <span>Ответ моста 3090 (JSON):</span>
                  <button
                    onClick={() => setBridgeResult(null)}
                    className="text-gray-500 hover:text-gray-300 cursor-pointer"
                  >
                    Скрыть
                  </button>
                </div>
                <pre className="font-mono text-[11px] text-blue-300 bg-[#1A1A1C] p-2.5 rounded-md overflow-x-auto border border-white/5">
                  {bridgeResult}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
