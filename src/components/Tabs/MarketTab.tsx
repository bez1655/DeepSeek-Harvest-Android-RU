import React, { useState } from 'react';
import {
  Store,
  Search,
  Filter,
  Download,
  CheckCircle2,
  ToggleLeft,
  ToggleRight,
  Plus,
  Package,
  Layers,
  Sparkles,
  Shield,
  Trash2,
  Link,
  ExternalLink,
  Code
} from 'lucide-react';
import { PluginItem } from '../../types';

interface MarketTabProps {
  plugins: PluginItem[];
  onTogglePlugin: (id: string) => void;
  onInstallPlugin: (plugin: PluginItem) => void;
  onUninstallPlugin: (id: string) => void;
  onAddLog: (entry: { level: 'info' | 'warn' | 'error' | 'bridge' | 'system'; message: string; source: 'dsh-web' | 'proot' | '3090-bridge' | 'adb' | 'healer' }) => void;
}

export const MarketTab: React.FC<MarketTabProps> = ({
  plugins,
  onTogglePlugin,
  onInstallPlugin,
  onUninstallPlugin,
  onAddLog
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showCustomModal, setShowCustomModal] = useState(false);

  // Custom plugin form
  const [customName, setCustomName] = useState('');
  const [customDisplayName, setCustomDisplayName] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [customSourceType, setCustomSourceType] = useState<'npm' | 'link'>('npm');
  const [customPath, setCustomPath] = useState('');

  const categories = [
    { id: 'all', label: 'Все категории' },
    { id: 'system', label: 'Системные & Мост' },
    { id: 'ai', label: 'ИИ & Голос' },
    { id: 'tool', label: 'Инструменты' },
    { id: 'ui', label: 'Интерфейс' },
    { id: 'integration', label: 'Интеграции' }
  ];

  const filteredPlugins = plugins.filter((plugin) => {
    const matchesCategory = selectedCategory === 'all' || plugin.category === selectedCategory;
    const matchesSearch =
      searchQuery === '' ||
      plugin.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      plugin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      plugin.descriptionRu.toLowerCase().includes(searchQuery.toLowerCase()) ||
      plugin.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleCreateCustomPlugin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;

    const newPlugin: PluginItem = {
      id: 'custom-' + Date.now(),
      name: customName.trim(),
      displayName: customDisplayName.trim() || customName.trim(),
      version: '1.0.0',
      author: 'Пользовательский модуль',
      description: customDesc || 'Пользовательский плагин DSHA',
      descriptionRu: customDesc || 'Пользовательский плагин, добавленный вручную.',
      category: 'tool',
      isBuiltin: false,
      isEnabled: true,
      isInstalled: true,
      sourceType: customSourceType,
      sourcePath: customSourceType === 'link' ? customPath : undefined,
      downloads: 1,
      tags: ['пользовательский', customSourceType]
    };

    onInstallPlugin(newPlugin);
    setShowCustomModal(false);
    setCustomName('');
    setCustomDisplayName('');
    setCustomDesc('');
    setCustomPath('');

    onAddLog({
      level: 'info',
      message: `Установлен плагин ${newPlugin.name} (источник: ${customSourceType}). Зависимости добавлены в package.json и dsh.profile.bundles.`,
      source: 'dsh-web'
    });
  };

  return (
    <div id="market-tab-view" className="space-y-6">
      {/* Top Banner with Search & Add Custom Plugin */}
      <div className="bg-[#0F0F11] rounded-xl p-5 border border-white/5 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Store className="w-5 h-5 text-blue-400" />
              <h2 className="text-base font-semibold tracking-tight text-white">
                Каталог плагинов DSHA (awesome-dsh-plugins)
              </h2>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Управление расширениями, системными интеграциями и инструментами среды DeepSeek Harness
            </p>
          </div>

          <button
            id="open-custom-plugin-modal-btn"
            onClick={() => setShowCustomModal(true)}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2 transition cursor-pointer shadow-md shadow-blue-900/20 shrink-0 self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Установить свой плагин (npm/link)</span>
          </button>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="flex flex-col sm:flex-row items-center gap-3 mt-4 pt-4 border-t border-white/5">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              id="market-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск плагинов по названию, тегам или функционалу на русском..."
              className="w-full bg-[#1A1A1C] border border-white/10 rounded-lg pl-9 pr-4 py-2 text-xs text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto w-full sm:w-auto no-scrollbar pb-1 sm:pb-0">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'bg-[#1A1A1C] text-gray-400 hover:text-gray-200 border border-white/10'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Plugins Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredPlugins.map((plugin) => (
          <div
            key={plugin.id}
            id={`plugin-card-${plugin.id}`}
            className={`rounded-xl border p-5 flex flex-col justify-between transition-all shadow-md ${
              plugin.isEnabled && plugin.isInstalled
                ? 'bg-[#0F0F11] border-white/10'
                : plugin.isInstalled
                ? 'bg-[#0F0F11]/60 border-white/5 opacity-75'
                : 'bg-[#0A0A0B] border-white/5'
            }`}
          >
            <div>
              {/* Header with Badges */}
              <div className="flex items-start justify-between gap-3 mb-2.5">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      plugin.isBuiltin
                        ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                        : 'bg-white/5 text-gray-300 border border-white/10'
                    }`}
                  >
                    {plugin.isBuiltin ? <Shield className="w-5 h-5" /> : <Package className="w-5 h-5" />}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white leading-snug">
                      {plugin.displayName}
                    </h3>
                    <span className="text-[11px] font-mono text-gray-400 block truncate max-w-[180px]">
                      {plugin.name}
                    </span>
                  </div>
                </div>

                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/5 text-gray-300 border border-white/10">
                  v{plugin.version}
                </span>
              </div>

              {/* Russian Description */}
              <p className="text-xs text-gray-300 leading-relaxed my-3 line-clamp-3">
                {plugin.descriptionRu}
              </p>

              {/* Tags & Metadata */}
              <div className="flex flex-wrap gap-1.5 my-3">
                {plugin.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-full text-[10px] bg-[#1A1A1C] text-gray-400 border border-white/10"
                  >
                    #{tag}
                  </span>
                ))}
                {plugin.sourceType === 'link' && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] bg-blue-950/60 text-blue-300 border border-blue-800/40 flex items-center gap-1 font-mono">
                    <Link className="w-2.5 h-2.5" />
                    link:
                  </span>
                )}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-2 mt-2">
              <div className="text-[11px] text-gray-500">
                {plugin.isBuiltin ? 'Встроен в DSHA' : `${plugin.downloads?.toLocaleString()} загрузок`}
              </div>

              <div className="flex items-center gap-2">
                {plugin.isInstalled ? (
                  <>
                    {/* Toggle Button */}
                    <button
                      onClick={() => onTogglePlugin(plugin.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        plugin.isEnabled
                          ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30 hover:bg-blue-600/30'
                          : 'bg-white/5 text-gray-400 hover:text-gray-200 border border-white/10'
                      }`}
                      title={plugin.isEnabled ? 'Отключить плагин' : 'Включить плагин'}
                    >
                      {plugin.isEnabled ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
                          <span>Включен</span>
                        </>
                      ) : (
                        <span>Отключен</span>
                      )}
                    </button>

                    {/* Uninstall button (non-builtin only) */}
                    {!plugin.isBuiltin && (
                      <button
                        onClick={() => onUninstallPlugin(plugin.id)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-950/60 text-gray-400 hover:text-rose-300 transition cursor-pointer border border-white/10"
                        title="Удалить плагин"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    onClick={() => onInstallPlugin({ ...plugin, isInstalled: true, isEnabled: true })}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition shadow-md shadow-blue-900/20 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Установить</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal for adding custom plugin */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0F0F11] border border-white/10 rounded-xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <Package className="w-5 h-5 text-blue-400" />
                <span>Установка пользовательского плагина</span>
              </h3>
              <button
                onClick={() => setShowCustomModal(false)}
                className="text-gray-400 hover:text-gray-200 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCustomPlugin} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-gray-300 font-medium mb-1">
                  Имя пакета (npm или идентификатор):
                </label>
                <input
                  type="text"
                  required
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="например: @deepseek/plugin-custom"
                  className="w-full bg-[#1A1A1C] border border-white/10 rounded-lg px-3.5 py-2 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-medium mb-1">
                  Название на русском:
                </label>
                <input
                  type="text"
                  value={customDisplayName}
                  onChange={(e) => setCustomDisplayName(e.target.value)}
                  placeholder="например: Мой пользовательский инструмент"
                  className="w-full bg-[#1A1A1C] border border-white/10 rounded-lg px-3.5 py-2 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-medium mb-1">
                  Тип источника установки:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCustomSourceType('npm')}
                    className={`p-2.5 rounded-lg border text-center font-medium transition cursor-pointer ${
                      customSourceType === 'npm'
                        ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                        : 'bg-[#1A1A1C] border-white/10 text-gray-400'
                    }`}
                  >
                    📦 Реестр NPM
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomSourceType('link')}
                    className={`p-2.5 rounded-lg border text-center font-medium transition cursor-pointer ${
                      customSourceType === 'link'
                        ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                        : 'bg-[#1A1A1C] border-white/10 text-gray-400'
                    }`}
                  >
                    🔗 Локальный путь (link:)
                  </button>
                </div>
              </div>

              {customSourceType === 'link' && (
                <div>
                  <label className="block text-gray-300 font-medium mb-1">
                    Путь к исходникам в PRoot:
                  </label>
                  <input
                    type="text"
                    required
                    value={customPath}
                    onChange={(e) => setCustomPath(e.target.value)}
                    placeholder="/root/plugin-src/my-plugin"
                    className="w-full bg-[#1A1A1C] border border-white/10 rounded-lg px-3.5 py-2 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              )}

              <div>
                <label className="block text-gray-300 font-medium mb-1">
                  Описание плагина:
                </label>
                <textarea
                  rows={2}
                  value={customDesc}
                  onChange={(e) => setCustomDesc(e.target.value)}
                  placeholder="Опишите функции этого плагина..."
                  className="w-full bg-[#1A1A1C] border border-white/10 rounded-lg px-3.5 py-2 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 font-medium transition cursor-pointer"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium transition shadow-md shadow-blue-900/20 cursor-pointer"
                >
                  Установить в окружение
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
