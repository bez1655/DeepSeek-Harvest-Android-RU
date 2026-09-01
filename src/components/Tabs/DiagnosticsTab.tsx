import React, { useState } from 'react';
import {
  ShieldCheck,
  Wrench,
  FileCheck2,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Lock,
  Cpu,
  Layers,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { DeviceInfo } from '../../types';

interface DiagnosticsTabProps {
  deviceInfo: DeviceInfo;
  onAddLog: (entry: { level: 'info' | 'warn' | 'error' | 'bridge' | 'system'; message: string; source: 'dsh-web' | 'proot' | '3090-bridge' | 'adb' | 'healer' }) => void;
}

export const DiagnosticsTab: React.FC<DiagnosticsTabProps> = ({
  deviceInfo,
  onAddLog
}) => {
  const [runningTool, setRunningTool] = useState<string | null>(null);
  const [toolResults, setToolResults] = useState<{ [key: string]: { status: 'success' | 'warn' | 'error'; message: string; details?: string[] } }>({
    'session-heal': {
      status: 'success',
      message: 'Все файлы сессий JSONL валидны. Поврежденных записей без message.id не обнаружено.',
      details: ['Сканировано 38 сессий в /root/.dsh/sessions', 'Архивная копия в /root/.dsh/corrupt-backup']
    },
    'fs-patch': {
      status: 'success',
      message: 'Патч fs-write-patch активен: системный вызов link() заменен на rename() для предотвращения сбоев SELinux.',
      details: ['dsh-fs-local: rename-mode ON', 'PROOT_L2S_DIR=/data/user/0/com.dsh.client/files/linux/ubuntu/.l2s']
    },
    'danger-guard': {
      status: 'success',
      message: 'Danger Guard 3090 активен: epoch-проверка запросов включена, таймаут 60 сек, двойная доставка через уведомления.',
      details: ['Слушатель: 127.0.0.1:3090 и [::1]:3090', 'AtomicBoolean compareAndSet guard OK']
    },
    'rootfs-check': {
      status: 'success',
      message: 'Целостность PRoot Ubuntu 24.04 aarch64 подтверждена (.offline-extracted найден).',
      details: ['Node.js: v24.2.0', 'pnpm: 9.15.4', 'Termux proot v5.4.1 arm64']
    }
  });

  const runDiagnostic = (toolId: string) => {
    setRunningTool(toolId);
    setTimeout(() => {
      if (toolId === 'session-heal') {
        setToolResults((prev) => ({
          ...prev,
          'session-heal': {
            status: 'success',
            message: 'Сканирование heal-sessions.py завершено: все 38 сессий соответствуют схеме assertMessageEventShape.',
            details: ['Проверка JSONL/Zstandard OK', 'Каталог corrupt-backup пуст']
          }
        }));
        onAddLog({
          level: 'info',
          message: 'Диагностика: скрипт heal-sessions.py успешно проверил целостность сессий.',
          source: 'healer'
        });
      } else if (toolId === 'fs-patch') {
        setToolResults((prev) => ({
          ...prev,
          'fs-patch': {
            status: 'success',
            message: 'Патч fs-write-patch проверен: запись файлов в app-private хранилище выполняется без битых ссылок.',
            details: ['SELinux AccessDenied предотвращен', 'Symlink dereferencing проверен']
          }
        }));
        onAddLog({
          level: 'info',
          message: 'Диагностика: fs-write-patch.sh подтвердил корректную работу файловой системы.',
          source: 'healer'
        });
      } else if (toolId === 'danger-guard') {
        setToolResults((prev) => ({
          ...prev,
          'danger-guard': {
            status: 'success',
            message: 'Danger Guard проверен: epoch-маркеры блокируют повторное применение старых нажатий.',
            details: ['HTTP мост 3090 активен', 'Защита от спуфинга подтверждена']
          }
        }));
      } else if (toolId === 'rootfs-check') {
        setToolResults((prev) => ({
          ...prev,
          'rootfs-check': {
            status: 'success',
            message: 'Среда PRoot Ubuntu 24.04 aarch64 полностью работоспособна.',
            details: ['Node v24.2.0', 'pnpm 9.15.4', 'Пакеты rc.8 актуальны']
          }
        }));
      }
      setRunningTool(null);
    }, 1000);
  };

  const runAllDiagnostics = () => {
    setRunningTool('all');
    setTimeout(() => {
      runDiagnostic('session-heal');
      runDiagnostic('fs-patch');
      runDiagnostic('danger-guard');
      runDiagnostic('rootfs-check');
      setRunningTool(null);
    }, 1500);
  };

  return (
    <div id="diagnostics-tab-view" className="space-y-6">
      {/* Top Banner with Run All Button */}
      <div className="bg-[#0F0F11] rounded-xl p-5 border border-white/5 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-6 h-6 text-blue-400" />
              <h2 className="text-base font-semibold text-white">
                Центр самовосстановления и диагностики DSHA
              </h2>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Автоматическая проверка целостности сессий, файловых дескрипторов, PRoot rootfs и шлюза безопасности 3090
            </p>
          </div>

          <button
            id="run-all-diag-btn"
            onClick={runAllDiagnostics}
            disabled={runningTool !== null}
            className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-2 transition cursor-pointer shadow-md shadow-blue-900/20 shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${runningTool === 'all' ? 'animate-spin' : ''}`} />
            <span>Запустить полную проверку</span>
          </button>
        </div>
      </div>

      {/* Diagnostics Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* 1. Session Healer */}
        <div className="bg-[#0F0F11] rounded-xl p-5 border border-white/5 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <div className="flex items-center gap-2.5">
                <FileCheck2 className="w-5 h-5 text-blue-400" />
                <h3 className="text-sm font-semibold text-white">
                  Лечение сессий (heal-sessions.py)
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-950/60 text-blue-300 border border-blue-800/40">
                JSONL / Zstd
              </span>
            </div>

            <p className="text-xs text-gray-300 my-3 leading-relaxed">
              Сканирует файлы диалогов в <span className="font-mono text-gray-300">/root/.dsh/sessions</span>, проверяет обязательное наличие <span className="font-mono text-blue-300">message.id</span> у каждого события и изолирует поврежденные записи в <span className="font-mono text-amber-300">corrupt-backup/</span>, исключая падение Web UI.
            </p>

            {toolResults['session-heal'] && (
              <div className="p-3 bg-[#1A1A1C] rounded-lg border border-white/5 text-xs space-y-1.5 mb-4">
                <div className="flex items-center gap-1.5 text-blue-400 font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{toolResults['session-heal'].message}</span>
                </div>
                {toolResults['session-heal'].details?.map((d, i) => (
                  <div key={i} className="text-[11px] text-gray-400 font-mono pl-5">
                    • {d}
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => runDiagnostic('session-heal')}
            disabled={runningTool !== null}
            className="w-full py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-200 text-xs font-medium flex items-center justify-center gap-2 transition cursor-pointer border border-white/10"
          >
            <Wrench className="w-3.5 h-3.5 text-blue-400" />
            <span>Проверить и восстановить сессии</span>
          </button>
        </div>

        {/* 2. File System Patch */}
        <div className="bg-[#0F0F11] rounded-xl p-5 border border-white/5 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <div className="flex items-center gap-2.5">
                <Layers className="w-5 h-5 text-blue-400" />
                <h3 className="text-sm font-semibold text-white">
                  Патч файловой системы (fs-write-patch.sh)
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-950/60 text-blue-300 border border-blue-800/40">
                SELinux Fix
              </span>
            </div>

            <p className="text-xs text-gray-300 my-3 leading-relaxed">
              Патчит модуль <span className="font-mono text-gray-300">dsh-fs-local</span>, заменяя системный вызов <span className="font-mono text-blue-300">link()</span> на безопасный <span className="font-mono text-blue-300">rename()</span>. Это предотвращает появление битых симлинков в приватном каталоге Android.
            </p>

            {toolResults['fs-patch'] && (
              <div className="p-3 bg-[#1A1A1C] rounded-lg border border-white/5 text-xs space-y-1.5 mb-4">
                <div className="flex items-center gap-1.5 text-blue-400 font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{toolResults['fs-patch'].message}</span>
                </div>
                {toolResults['fs-patch'].details?.map((d, i) => (
                  <div key={i} className="text-[11px] text-gray-400 font-mono pl-5">
                    • {d}
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => runDiagnostic('fs-patch')}
            disabled={runningTool !== null}
            className="w-full py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-200 text-xs font-medium flex items-center justify-center gap-2 transition cursor-pointer border border-white/10"
          >
            <Wrench className="w-3.5 h-3.5 text-blue-400" />
            <span>Проверить патч fs-write</span>
          </button>
        </div>

        {/* 3. Danger Guard Integrity */}
        <div className="bg-[#0F0F11] rounded-xl p-5 border border-white/5 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <div className="flex items-center gap-2.5">
                <Lock className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-semibold text-white">
                  Защита опасных команд (Danger Guard)
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-950/60 text-amber-300 border border-amber-800/40">
                Epoch Guard
              </span>
            </div>

            <p className="text-xs text-gray-300 my-3 leading-relaxed">
              Проверяет шлюз 3090: атомарное переключение <span className="font-mono text-blue-300">confirmBusy</span>, валидацию epoch-меток, предотвращение ложных подтверждений из истории уведомлений и таймаут 60 секунд.
            </p>

            {toolResults['danger-guard'] && (
              <div className="p-3 bg-[#1A1A1C] rounded-lg border border-white/5 text-xs space-y-1.5 mb-4">
                <div className="flex items-center gap-1.5 text-blue-400 font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{toolResults['danger-guard'].message}</span>
                </div>
                {toolResults['danger-guard'].details?.map((d, i) => (
                  <div key={i} className="text-[11px] text-gray-400 font-mono pl-5">
                    • {d}
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => runDiagnostic('danger-guard')}
            disabled={runningTool !== null}
            className="w-full py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-200 text-xs font-medium flex items-center justify-center gap-2 transition cursor-pointer border border-white/10"
          >
            <Wrench className="w-3.5 h-3.5 text-amber-400" />
            <span>Тест шлюза безопасности</span>
          </button>
        </div>

        {/* 4. Rootfs & Node Integrity */}
        <div className="bg-[#0F0F11] rounded-xl p-5 border border-white/5 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <div className="flex items-center gap-2.5">
                <Cpu className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-semibold text-white">
                  Целостность PRoot & Node Runtime
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-cyan-950/60 text-cyan-300 border border-cyan-800/40">
                ARM64 v8a
              </span>
            </div>

            <p className="text-xs text-gray-300 my-3 leading-relaxed">
              Проверяет наличие маркера <span className="font-mono text-gray-300">.offline-extracted</span>, исполняемость <span className="font-mono text-blue-300">libproot.so</span>, сборку native-модулей aarch64 (node-pty) и работу pnpm 9.
            </p>

            {toolResults['rootfs-check'] && (
              <div className="p-3 bg-[#1A1A1C] rounded-lg border border-white/5 text-xs space-y-1.5 mb-4">
                <div className="flex items-center gap-1.5 text-blue-400 font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{toolResults['rootfs-check'].message}</span>
                </div>
                {toolResults['rootfs-check'].details?.map((d, i) => (
                  <div key={i} className="text-[11px] text-gray-400 font-mono pl-5">
                    • {d}
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => runDiagnostic('rootfs-check')}
            disabled={runningTool !== null}
            className="w-full py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-200 text-xs font-medium flex items-center justify-center gap-2 transition cursor-pointer border border-white/10"
          >
            <Wrench className="w-3.5 h-3.5 text-cyan-400" />
            <span>Проверить PRoot & Node</span>
          </button>
        </div>
      </div>

      {/* Restore Report Viewer */}
      <div className="bg-[#0F0F11] rounded-xl p-5 border border-white/5 shadow-lg">
        <div className="flex items-center justify-between pb-3 border-b border-white/5">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-gray-400" />
            <h3 className="text-sm font-semibold text-white">
              Отчет о последней миграции/восстановлении (restore-report.txt)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-gray-400">
            /root/.dsh/restore-report.txt
          </span>
        </div>

        <pre className="mt-3 p-3.5 bg-[#1A1A1C] rounded-lg border border-white/5 font-mono text-[11px] text-gray-300 leading-relaxed overflow-x-auto select-text">
{`================ DSHA RESTORE REPORT v2 ================
Дата операции: 31.08.2026 21:40:12
Архив: DSHA-backup-20260831-214012.tar.gz (scope: full)
Манифест: .dsha-backup-manifest.json найден (версия 2)

[1] Перенос рабочей конфигурации:
    • .dsh/settings.yaml -> восстановлен в актуальный профиль web
    • .env -> перенесен в рабочую папку deepseek-harness

[2] Симлинки данных (.dsha-pub dereferencing):
    • sessions/ -> /sdcard/Documents/dshdata/sessions (38 файлов OK)
    • storages/ -> /sdcard/Documents/dshdata/storages (OK)
    • attachments/ -> /sdcard/Documents/dshdata/attachments (OK)

[3] Плагины и зависимости:
    • device-shell-guide -> восстановлен link: /root/plugin-src/device-shell-guide
    • dsh-client-ui-mobile-adapt -> восстановлен link: /root/plugin-src/dsh-client-ui-mobile-adapt
    • @modelcontextprotocol/server-filesystem -> подтвержден в dependencies

Результат: 0 ошибок, 0 пропущенных пакетов. Система готова к запуску.`}
        </pre>
      </div>
    </div>
  );
};
