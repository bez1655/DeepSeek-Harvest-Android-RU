import { PluginItem, EnvConfig, DeviceInfo, BackupItem, LogEntry } from '../types';

export const initialDeviceInfo: DeviceInfo = {
  model: 'Xiaomi 13 Pro (Snapdragon 8 Gen 2)',
  androidVersion: 'Android 14 (HyperOS / API 34)',
  kernel: 'Linux 5.15.137-android14-11-g8d167f677561 aarch64',
  arch: 'arm64-v8a',
  batteryLevel: 84,
  isCharging: true,
  ramUsedMb: 4180,
  ramTotalMb: 12288,
  storageFreeGb: 142.5,
  storageTotalGb: 256.0,
  isForeground: true,
  prootStatus: 'Ubuntu 24.04 LTS (Noble Numbat) — активен',
  nodeVersion: 'v24.2.0',
  pnpmVersion: '9.15.4',
  bridgeToken: 'dsha_sec_9f7a81b2c4e3',
  adbPort: 38459,
  adbState: 'connected',
};

export const initialEnvConfig: EnvConfig = {
  apiKey: 'sk-dsh-9a8829f0011c78e1b99a3819e9921fa7',
  model: 'deepseek-chat',
  baseUrl: 'https://api.deepseek.com/v1',
  temperature: 0.7,
  systemPrompt: 'Ты полезный ИИ-помощник, запущенный локально на Android-устройстве через DeepSeek Harness (DSHA). Отвечай на русском языке точно, вежливо и информативно.',
  workdir: 'deepseek-harness',
  webPort: 3000,
  useRc6: true,
  keepalivePaused: false,
};

export const initialPlugins: PluginItem[] = [
  {
    id: 'device-shell-guide',
    name: 'device-shell-guide',
    displayName: 'Руководство системного моста Android',
    version: '1.4.2',
    author: 'DeepSeek / DSHA Core',
    description: 'Guides the agent to interact with Android OS via the 3090 HTTP bridge and ADB channel safely.',
    descriptionRu: 'Интеграция с локальным HTTP-мостом 3090: доступ к буферу обмена, запуску приложений, системным уведомлениям и безопасному выполнению команд через диалог подтверждения.',
    category: 'system',
    isBuiltin: true,
    isEnabled: true,
    isInstalled: true,
    sourceType: 'link',
    sourcePath: '/root/plugin-src/device-shell-guide',
    downloads: 14200,
    tags: ['системный', 'мост', '3090', 'встроенный']
  },
  {
    id: 'dsh-client-ui-mobile-adapt',
    name: 'dsh-client-ui-mobile-adapt',
    displayName: 'Адаптер мобильного интерфейса',
    version: '1.2.0',
    author: 'DSHA Community',
    description: 'Custom CSS injections and viewport optimizations for Android WebView navigation.',
    descriptionRu: 'Оптимизация внешнего вида веб-клиента DSH под экраны смартфонов, управление экранной клавиатурой и сенсорными жестами в Android WebView.',
    category: 'ui',
    isBuiltin: true,
    isEnabled: true,
    isInstalled: true,
    sourceType: 'link',
    sourcePath: '/root/plugin-src/dsh-client-ui-mobile-adapt',
    downloads: 12500,
    tags: ['интерфейс', 'мобильный', 'webview']
  },
  {
    id: 'mcp-filesystem-bridge',
    name: '@modelcontextprotocol/server-filesystem',
    displayName: 'Мост файловой системы MCP',
    version: '0.6.1',
    author: 'Anthropic / MCP Org',
    description: 'Direct safe file management inside SDCard Documents and local workspace.',
    descriptionRu: 'Стандартный сервер протокола контекста модели (MCP) для безопасной работы с файлами на SD-карте (/sdcard/Documents/dshdata) и в рабочем каталоге.',
    category: 'tool',
    isBuiltin: false,
    isEnabled: true,
    isInstalled: true,
    sourceType: 'npm',
    downloads: 8940,
    tags: ['mcp', 'файлы', 'документы']
  },
  {
    id: 'voice-whisper-local',
    name: 'dsh-plugin-whisper-tiny',
    displayName: 'Голосовой ввод Whisper (Локальный)',
    version: '0.9.3',
    author: 'NPU Accelerators',
    description: 'On-device speech-to-text inference optimized for Snapdragon / Dimensity NPU.',
    descriptionRu: 'Локальное распознавание русской и английской речи на базе легковесной модели Whisper Tiny прямо на процессоре телефона без отправки аудио в облако.',
    category: 'ai',
    isBuiltin: false,
    isEnabled: false,
    isInstalled: true,
    sourceType: 'npm',
    downloads: 6310,
    tags: ['голос', 'stt', 'npu', 'whisper']
  },
  {
    id: 'deepseek-web-grounding',
    name: 'dsh-search-grounding',
    displayName: 'Веб-поиск и верификация фактов',
    version: '2.1.0',
    author: 'DeepSeek Community',
    description: 'Enables realtime web search queries and citation retrieval for up-to-date answers.',
    descriptionRu: 'Позволяет ассистенту выполнять поисковые запросы в реальном времени, проверять свежие новости и предоставлять ответы с источниками.',
    category: 'integration',
    isBuiltin: false,
    isEnabled: true,
    isInstalled: true,
    sourceType: 'npm',
    downloads: 18900,
    tags: ['поиск', 'интернет', 'факты']
  },
  {
    id: 'git-auto-sync',
    name: 'dsh-plugin-git-sync',
    displayName: 'Синхронизация Git-репозиториев',
    version: '1.0.4',
    author: 'DevTools Lab',
    description: 'Automates pulling and committing workspace notes to GitHub or Gitea.',
    descriptionRu: 'Автоматическое резервное копирование и синхронизация заметок и диалогов с удаленным Git-репозиторием (GitHub, GitLab, Gitea).',
    category: 'tool',
    isBuiltin: false,
    isEnabled: false,
    isInstalled: false,
    sourceType: 'npm',
    downloads: 4120,
    tags: ['git', 'синхронизация', 'github']
  },
  {
    id: 'telegram-bot-gateway',
    name: 'dsh-plugin-telegram-bridge',
    displayName: 'Шлюз Telegram-бота',
    version: '1.3.1',
    author: 'OpenBot Team',
    description: 'Mirror your DSH sessions into a private Telegram bot for mobile access.',
    descriptionRu: 'Трансляция диалогов DeepSeek в персонального Telegram-бота с поддержкой прикрепления фото и голосовых сообщений.',
    category: 'integration',
    isBuiltin: false,
    isEnabled: false,
    isInstalled: false,
    sourceType: 'npm',
    downloads: 7520,
    tags: ['telegram', 'бот', 'мессенджер']
  }
];

export const initialBackups: BackupItem[] = [
  {
    id: 'bk-01',
    filename: 'DSHA-backup-20260831-214012.tar.gz',
    scope: 'full',
    size: '48.2 МБ',
    createdAt: '31.08.2026, 21:40',
    sessionsCount: 38,
    pluginsCount: 5,
    manifestVersion: 2
  },
  {
    id: 'bk-02',
    filename: 'DSHA-sessions-20260828-141509.tar.gz',
    scope: 'sessions',
    size: '12.4 МБ',
    createdAt: '28.08.2026, 14:15',
    sessionsCount: 32,
    pluginsCount: 0,
    manifestVersion: 2
  },
  {
    id: 'bk-03',
    filename: 'DSHA-plugins-20260820-093044.tar.gz',
    scope: 'plugins',
    size: '34.8 МБ',
    createdAt: '20.08.2026, 09:30',
    sessionsCount: 0,
    pluginsCount: 4,
    manifestVersion: 2
  }
];

export const initialLogs: LogEntry[] = [
  {
    id: 'log-1',
    timestamp: '10:14:02',
    level: 'system',
    message: 'Инициализация окружения PRoot: ядро aarch64, смонтирован Ubuntu rootfs v24.04.',
    source: 'proot'
  },
  {
    id: 'log-2',
    timestamp: '10:14:03',
    level: 'info',
    message: 'Применен патч файловой системы fs-write-patch (использование rename вместо link для SELinux).',
    source: 'healer'
  },
  {
    id: 'log-3',
    timestamp: '10:14:04',
    level: 'bridge',
    message: 'HTTP Shell Мост 3090 успешно запущен на 127.0.0.1:3090 с аутентификацией по токену.',
    source: '3090-bridge'
  },
  {
    id: 'log-4',
    timestamp: '10:14:05',
    level: 'info',
    message: 'Служба ADB keep-alive: mDNS обнаружил порт беспроводной отладки 38459, handshake OK.',
    source: 'adb'
  },
  {
    id: 'log-5',
    timestamp: '10:14:06',
    level: 'info',
    message: 'Запуск @deepseek-ai/dsh (rc.8 prebuilt) на порту 3000... Профиль: web, PID: 19420.',
    source: 'dsh-web'
  },
  {
    id: 'log-6',
    timestamp: '10:14:08',
    level: 'info',
    message: 'Веб-сервер DSH успешно запущен и готов к приему запросов: http://127.0.0.1:3000',
    source: 'dsh-web'
  },
  {
    id: 'log-7',
    timestamp: '10:15:22',
    level: 'bridge',
    message: 'Мост 3090: запрос /app/device обработан успешно (уровень заряда 84%, память 4.1GB/12GB).',
    source: '3090-bridge'
  }
];
