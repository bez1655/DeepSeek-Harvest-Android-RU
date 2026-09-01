import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Clock,
  Check,
  X,
  AlertTriangle,
  Copy,
  Terminal,
  Radio
} from 'lucide-react';
import { ConfirmRequest } from '../../types';

interface ConfirmDialogModalProps {
  request: ConfirmRequest | null;
  onApprove: (requestId: string) => void;
  onDeny: (requestId: string) => void;
}

export const ConfirmDialogModal: React.FC<ConfirmDialogModalProps> = ({
  request,
  onApprove,
  onDeny
}) => {
  if (!request) return null;

  const [timeLeft, setTimeLeft] = useState(request.timeoutSeconds);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setTimeLeft(request.timeoutSeconds);
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onDeny(request.id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [request]);

  const copyCommand = () => {
    navigator.clipboard.writeText(request.cmd);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#0F0F11] border-2 border-rose-500/80 rounded-xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
        {/* Header with Danger Badge & Countdown */}
        <div className="flex items-start justify-between gap-3 border-b border-white/5 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-rose-600/20 text-rose-400 border border-rose-500/30 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <span>Запрос подтверждения команды</span>
              </h3>
              <span className="text-xs text-rose-400 font-medium">
                Danger Guard • Мост 3090 (/confirm)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-950/80 border border-rose-800/80 text-rose-300 text-xs font-mono font-semibold shrink-0">
            <Clock className="w-3.5 h-3.5" />
            <span>{timeLeft} с</span>
          </div>
        </div>

        {/* Warning text */}
        <div className="space-y-2 text-xs text-gray-300 leading-relaxed">
          <p>
            Автономный агент DeepSeek запросил выполнение системной команды через локальный HTTP-мост 3090:
          </p>

          {/* Command box */}
          <div className="bg-[#1A1A1C] rounded-lg p-3 border border-white/10 relative font-mono text-xs">
            <div className="flex items-center justify-between text-[10px] text-gray-400 pb-1.5 border-b border-white/5 mb-2">
              <span className="flex items-center gap-1">
                <Terminal className="w-3 h-3 text-blue-400" />
                Команда оболочки (Shell Command)
              </span>
              <button
                onClick={copyCommand}
                className="text-gray-400 hover:text-gray-200 flex items-center gap-1 cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-blue-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Скопировано' : 'Копировать'}</span>
              </button>
            </div>
            <pre className="text-rose-300 whitespace-pre-wrap break-all select-all font-medium">
              {request.cmd}
            </pre>
          </div>

          <div className="flex items-center justify-between text-[11px] text-gray-400 pt-1">
            <span>Источник: {request.origin}</span>
            <span className="font-mono">Epoch: #{request.epoch.toString().slice(-6)}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/5">
          <button
            id="danger-deny-btn"
            onClick={() => onDeny(request.id)}
            className="py-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 font-medium text-xs flex items-center justify-center gap-2 transition cursor-pointer border border-white/10"
          >
            <X className="w-4 h-4" />
            <span>Запретить (Отклонить)</span>
          </button>

          <button
            id="danger-approve-btn"
            onClick={() => onApprove(request.id)}
            className="py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition shadow-md shadow-rose-900/40 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Разрешить выполнение</span>
          </button>
        </div>
      </div>
    </div>
  );
};
