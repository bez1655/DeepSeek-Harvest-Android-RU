import React, { useState } from 'react';
import {
  DownloadCloud,
  FileArchive,
  CheckCircle2,
  X,
  Layers,
  HardDrive,
  Sparkles
} from 'lucide-react';

interface BackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateBackup: (scope: 'full' | 'sessions' | 'plugins') => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({
  isOpen,
  onClose,
  onCreateBackup
}) => {
  if (!isOpen) return null;

  const [scope, setScope] = useState<'full' | 'sessions' | 'plugins'>('full');
  const [isProcessing, setIsProcessing] = useState(false);
  const [doneMessage, setDoneMessage] = useState<string | null>(null);

  const handleCreate = () => {
    setIsProcessing(true);
    setTimeout(() => {
      onCreateBackup(scope);
      setIsProcessing(false);
      setDoneMessage(`Архив DSHA-${scope} успешно создан в Download/DSHA/!`);
      setTimeout(() => {
        setDoneMessage(null);
        onClose();
      }, 1500);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#0F0F11] border border-white/10 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div className="flex items-center gap-2.5">
            <DownloadCloud className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-semibold text-white">
              Создание резервной копии DSHA v2
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-200 text-sm cursor-pointer"
          >
            ✕
          </button>
        </div>

        {doneMessage ? (
          <div className="p-4 bg-blue-950/80 border border-blue-500 rounded-lg text-blue-200 text-xs flex items-center gap-2.5 font-medium animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-blue-400" />
            <span>{doneMessage}</span>
          </div>
        ) : (
          <div className="space-y-4 text-xs">
            <p className="text-gray-300 leading-relaxed">
              Выберите область резервного копирования. Все архивы спецификации v2 содержат манифест <span className="font-mono text-blue-300">.dsha-backup-manifest.json</span> и снимок горячих данных в <span className="font-mono text-amber-300">.dsha-pub/</span>.
            </p>

            <div className="space-y-2">
              <label
                onClick={() => setScope('full')}
                className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer transition ${
                  scope === 'full'
                    ? 'bg-amber-950/20 border-amber-500/80 text-amber-200'
                    : 'bg-[#1A1A1C] border-white/5 text-gray-400 hover:bg-[#1A1A1C]/80'
                }`}
              >
                <div>
                  <span className="font-semibold text-white block">Полный бэкап (DSHA-backup-*)</span>
                  <span className="text-[11px] text-gray-400">
                    Все сессии, плагины, настройки .dsh и переменные .env
                  </span>
                </div>
                <input
                  type="radio"
                  name="scope"
                  checked={scope === 'full'}
                  onChange={() => setScope('full')}
                  className="accent-amber-500"
                />
              </label>

              <label
                onClick={() => setScope('sessions')}
                className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer transition ${
                  scope === 'sessions'
                    ? 'bg-amber-950/20 border-amber-500/80 text-amber-200'
                    : 'bg-[#1A1A1C] border-white/5 text-gray-400 hover:bg-[#1A1A1C]/80'
                }`}
              >
                <div>
                  <span className="font-semibold text-white block">Только сессии (DSHA-sessions-*)</span>
                  <span className="text-[11px] text-gray-400">
                    История диалогов и вложения из /sdcard/Documents/dshdata
                  </span>
                </div>
                <input
                  type="radio"
                  name="scope"
                  checked={scope === 'sessions'}
                  onChange={() => setScope('sessions')}
                  className="accent-amber-500"
                />
              </label>

              <label
                onClick={() => setScope('plugins')}
                className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer transition ${
                  scope === 'plugins'
                    ? 'bg-amber-950/20 border-amber-500/80 text-amber-200'
                    : 'bg-[#1A1A1C] border-white/5 text-gray-400 hover:bg-[#1A1A1C]/80'
                }`}
              >
                <div>
                  <span className="font-semibold text-white block">Только плагины (DSHA-plugins-*)</span>
                  <span className="text-[11px] text-gray-400">
                    Установленные модули и исходники из /root/plugin-src
                  </span>
                </div>
                <input
                  type="radio"
                  name="scope"
                  checked={scope === 'plugins'}
                  onChange={() => setScope('plugins')}
                  className="accent-amber-500"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-white/5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 font-medium cursor-pointer"
              >
                Отмена
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={handleCreate}
                className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold flex items-center gap-2 cursor-pointer shadow-md shadow-amber-900/20"
              >
                {isProcessing ? 'Упаковка архива...' : 'Создать архив'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
