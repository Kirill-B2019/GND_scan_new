# ГАНИМЕД Explorer — Развёрнутая инструкция по проекту

> **GND_scan_new** — новый вариант блокчейн-сканера сети ГАНИМЕД (GND).
> Гибридная архитектура **Laravel (backend) + Next.js (frontend)** с асинхронной
> загрузкой блоков, транзакций, TPS, валидаторов, комиссий, метрик, графиков
> и типов транзакций на основании публичного REST API ноды.

---

## Оглавление

1. [Обзор проекта](#1-обзор-проекта)
2. [Архитектура](#2-архитектура)
3. [Требования к окружению](#3-требования-к-окружению)
4. [Установка и запуск — Backend (Laravel)](#4-установка-и-запуск--backend-laravel)
5. [Установка и запуск — Frontend (Next.js)](#5-установка-и-запуск--frontend-nextjs)
6. [Запуск через Docker](#6-запуск-через-docker)
7. [Конфигурация](#7-конфигурация)
8. [Модель безопасности](#8-модель-безопасности)
9. [API-эндпоинты — полный справочник](#9-api-эндпоинты--полный-справочник)
10. [Структура репозитория](#10-структура-репозитория)
11. [Экраны фронтенда](#11-экраны-фронтенда)
12. [Дизайн-система](#12-дизайн-система)
13. [Добавление новых функций](#13-добавление-новых-функций)
14. [Деплой в продакшен](#14-деплой-в-продакшен)
15. [Решение проблем](#15-решение-проблем)

---

## 1. Обзор проекта

**ГАНИМЕД Explorer** — обозреватель блокчейна сети ГАНИМЕД (GND), построенный
по гибридной архитектуре Laravel + Next.js. Проект читает данные из публичного
REST API ноды `https://main-node.gnd-net.com/api/v1` и отображает их в
интерактивном веб-интерфейсе.

### Ключевые характеристики

| Параметр | Значение |
|---|---|
| Сеть | ГАНИМЕД (GANIMED), ganimed-testnet |
| Chain ID | 1 |
| Консенсус | PoSA (Proof-of-Stake + Proof-of-Authority, гибридный) |
| Время блока | ~30 секунд |
| Стандарт токенов | GND-st1 (расширенный ERC-20) |
| Виртуальные машины | EVM + WASM + MoveVM |
| Криптография | ГОСТ 34.10/11/12 + secp256k1 |
| Нативные токены | GND (utility, 1 млрд, 18 decimals) + GANI (governance, 100 млн, 6 decimals) |
| Экосистема | НЕКСУС / NEXUS |

### Главный принцип безопасности

**Только публичные REST-эндпоинты.** Проект **никогда** не использует
`X-Admin-Token` или `X-API-Key`. Все административные маршруты (`/admin/*`),
endpoints создания кошельков (`POST /wallet`), деплоя токенов
(`POST /token/deploy`), загрузки логотипов (`POST /token/logo/upload`) и все
state-mutating POST-запросы структурно исключены из прокси-слоя.

---

## 2. Архитектура

```
┌──────────────────────┐         ┌──────────────────────────┐         ┌───────────────────────────────────────┐
│   Next.js Frontend   │  HTTP   │   Laravel Backend        │  HTTP   │   GND Node REST API (public only)    │
│   (Explorer UI)      │────────>│   (API proxy + cache)    │────────>│   https://main-node.gnd-net.com       │
│   port 3000          │         │   port 8000              │         │   /api/v1 (no admin, no api-key)      │
│                      │         │                          │         │                                       │
│  • Dashboard         │         │  • GndNodeClient         │         │  GET /health                          │
│  • Blocks list       │         │    (allowlist + cache)   │         │  GET /metrics                         │
│  • Block detail      │         │  • 11 Controllers        │         │  GET /block/:number                   │
│  • Transactions      │         │  • Laravel Cache (TTL)   │         │  GET /transaction/:hash               │
│  • Tx detail         │         │  • CORS (GET/OPTIONS)    │         │  GET /wallet/:addr/balance            │
│  • Address           │         │                          │         │  GET /contract/:addr                   │
│  • Contract          │         │  Routes: /api/*          │         │  ... (public read-only)              │
│  • Metrics           │         │  Envelope: {success,data}│         │                                       │
│  • Tokens            │         │                          │         │  ✗ /admin/* (X-Admin-Token) — BLOCKED │
│  • Search            │         │                          │         │  ✗ POST /wallet (X-API-Key) — BLOCKED │
│  • Theme toggle      │         │                          │         │  ✗ POST /token/deploy — BLOCKED       │
└──────────────────────┘         └──────────────────────────┘         └───────────────────────────────────────┘
```

### Поток данных

1. **Frontend** (Next.js) делает GET-запросы к **Backend** (Laravel) по пути
   `/api/...` (конфигурируется через `NEXT_PUBLIC_API_BASE`).
2. **Backend** (Laravel) проверяет путь по **allowlist** регулярных выражений
   в `GndNodeClient`, затем проксирует запрос к **GND Node**.
3. **GND Node** возвращает данные в формате `{success, data, error, code}`.
4. **Backend** кэширует ответ (Laravel Cache, TTL 8–30с по типу эндпоинта) и
   возвращает его фронтенду в той же обёртке.
5. **Frontend** отображает данные через polling-хуки (обновление каждые
   10–20с) с skeleton-загрузкой и индикаторами «в реальном времени».

### Fallback-режим (sandbox)

Если `NEXT_PUBLIC_API_BASE` не задан (или указан `/api/gnd`), фронтенд
использует встроенные Next.js API routes (`/api/gnd/*`), которые
реализуют тот же allowlist и тот же кэш. Это позволяет запускать проект
без PHP-бэкенда (standalone режим).

---

## 3. Требования к окружению

### Backend (Laravel)

| Компонент | Версия |
|---|---|
| PHP | 8.2+ |
| Composer | 2.7+ |
| Laravel | 11.x |
| Расширения PHP | pdo, pdo_mysql, zip, pcntl, bcmath, mbstring, json |

### Frontend (Next.js)

| Компонент | Версия |
|---|---|
| Node.js | 22+ (или bun 1.3+) |
| Next.js | 16.x |
| React | 19 |
| TypeScript | 5 |

### Docker (опционально)

| Компонент | Версия |
|---|---|
| Docker | 24+ |
| Docker Compose | v2+ |

---

## 4. Установка и запуск — Backend (Laravel)

```bash
# 1. Перейти в директорию backend
cd backend

# 2. Установить PHP-зависимости
composer install

# 3. Создать .env из шаблона
cp .env.example .env

# 4. Сгенерировать APP_KEY
php artisan key:generate

# 5. Запустить dev-сервер
php artisan serve --host=0.0.0.0 --port=8000
```

После запуска API доступно по адресу: `http://localhost:8000/api/...`

Проверка:
```bash
curl http://localhost:8000/api/health
# → {"success":true,"data":{"status":"ok","version":"1.0.0","chain_id":1,...}}

curl http://localhost:8000/api/admin/keys
# → {"success":false,"error":"Admin endpoints are not exposed by the public explorer."}
```

### Переменные окружения backend (.env)

| Переменная | По умолчанию | Описание |
|---|---|---|
| `APP_NAME` | GND Scan Backend | Название приложения |
| `APP_ENV` | local | Окружение (local/production) |
| `APP_KEY` | (генерируется) | Ключ шифрования Laravel |
| `APP_DEBUG` | true | Режим отладки |
| `APP_TIMEZONE` | Europe/Moscow | Часовой пояс |
| `GND_NODE_BASE_URL` | https://main-node.gnd-net.com/api/v1 | Базовый URL ноды |
| `GND_NODE_TIMEOUT` | 12 | Таймаут HTTP-клиента (сек) |
| `GND_NODE_CONNECT_TIMEOUT` | 5 | Таймаут подключения (сек) |
| `GND_CORS_ORIGINS` | http://localhost:3000 | Разрешённые CORS-origins (через запятую) |
| `CACHE_STORE` | arrcache | Драйвер кэша (array/file/redis) |

---

## 5. Установка и запуск — Frontend (Next.js)

```bash
# 1. В корне репозитория
cp .env.local.example .env.local

# 2. Настроить .env.local — указать URL Laravel backend
#    NEXT_PUBLIC_API_BASE=http://localhost:8000/api

# 3. Установить зависимости
bun install   # или: npm install

# 4. Запустить dev-сервер
bun run dev   # или: npm run dev
```

После запуска UI доступно по адресу: `http://localhost:3000`

### Переменные окружения frontend (.env.local)

| Переменная | По умолчанию | Описание |
|---|---|---|
| `NEXT_PUBLIC_API_BASE` | /api/gnd | Базовый URL API. Укажите `http://localhost:8000/api` для работы с Laravel backend. По умолчанию `/api/gnd` — sandbox-режим (встроенные Next.js routes) |

### Sandbox-режим (без PHP)

Если backend не запущен, оставьте `NEXT_PUBLIC_API_BASE=/api/gnd` (или
удалите переменную). Фронтенд будет использовать встроенные Next.js API
routes, которые напрямую обращаются к ноде с тем же allowlist.

---

## 6. Запуск через Docker

```bash
# Собрать и запустить оба сервиса
docker compose up --build

# Backend  → http://localhost:8000
# Frontend → http://localhost:3000
```

Конфигурация `docker-compose.yml`:
- `backend` — PHP 8.2 CLI, `php artisan serve`, порт 8000
- `frontend` — Node 22, `next start`, порт 3000
- Healthcheck на `/api/health`
- Переменные окружения передаются из compose

---

## 7. Конфигурация

### Кэширование (config/gnd.php)

Каждая группа эндпоинтов имеет свой TTL кэша:

| Группа | TTL (сек) | Причина |
|---|---|---|
| health, metrics, fees | 10 | Часто меняется |
| mempool, transactions | 8 | Очень динамично |
| block/latest | 8 | Новый блок каждые 30с |
| block/{number} | 20 | Иммутабелен |
| transaction/{hash} | 20 | Иммутабелен |
| contract/{address} | 30 | Редко меняется |
| token/{address} | 30 | Редко меняется |
| wallet/{address}/balance | 20 | Умеренно динамично |
| coin/{symbol}/supply | 60 | Очень редко меняется |
| alerts | 30 | Умеренно |
| default | 15 | Fallback |

### Нативные токены (config/gnd.php)

Конфигурация GND и GANI хранится в `config/gnd.php` и используется как
fallback, если эндпоинт ноды `/coin/{symbol}/supply` недоступен (возвращает
404). Данные взяты из официального `config/coins.json` репозитория GND_v1.

---

## 8. Модель безопасности

### Контракт публичности — главное требование проекта

| Слой | Механизм защиты |
|---|---|
| **Laravel `GndNodeClient`** | Allowlist регулярных выражений проверяет путь ДО HTTP-запроса. Блок `/admin` (defense-in-depth). Никогда не добавляет `X-Admin-Token`/`X-API-Key` в заголовки. |
| **Next.js sandbox routes** | Тот же allowlist в `src/app/api/gnd/[...path]/route.ts`. Только GET. Блокировка `/admin`. |
| **Frontend** | Только read-only GET-запросы через `src/lib/api.ts`. Никаких POST/mutating вызовов. |

### Структурно недоступные эндпоинты

Все эти эндпоинты **никогда** не достижимы из обозревателя:

**Требуют `X-Admin-Token`** (все `/admin/*`):
- `/admin/keys` — управление API-ключами
- `/admin/wallets` — управление кошельками
- `/admin/contracts/*` — управление контрактами
- `/admin/tokens/*` — управление токенами
- `/admin/state/contract/:addr/storage` — запись в хранилище
- `/admin/record-transaction` — запись транзакций

**Требуют `X-API-Key`**:
- `POST /wallet` — создание кошелька
- `POST /token/deploy` — деплой токена
- `POST /token/logo/upload` — загрузка логотипа
- `PATCH /token/logo` — установка логотипа

**State-mutating POST (исключены)**:
- `POST /transaction` — отправка транзакции
- `POST /contract` — деплой контракта
- `POST /contract/:addr/call` — вызов контракта
- `POST /contract/:addr/send` — отправка вызова
- `POST /token/transfer` — перевод токена
- `POST /token/approve` — апрув
- `POST /contract/compile` — компиляция
- `POST /contract/analyze` — анализ
- `POST /alerts/thresholds` — настройка алертов

### Проверка

```bash
# Admin endpoint → 404
curl http://localhost:8000/api/admin/keys
# → {"success":false,"error":"Admin endpoints are not exposed by the public explorer."}

# Public endpoint → 200
curl http://localhost:8000/api/health
# → {"success":true,"data":{"status":"ok","version":"1.0.0",...}}
```

---

## 9. API-эндпоинты — полный справочник

Все ответы — единая обёртка:
```json
{ "success": true, "data": { ... } }
{ "success": false, "error": "...", "code": 502 }
```

### Основные

| Метод | Путь | Описание |
|---|---|---|
| GET | `/api/health` | Статус ноды (status, version, chain_id, network_id) |
| GET | `/api/network` | Конфигурация сети + нативные токены (статичные данные из config) |
| GET | `/api/overview` | **Агрегированный дашборд** — один запрос: health + metrics + latestBlock + recentTransactions + mempool |

### Метрики

| Метод | Путь | Описание |
|---|---|---|
| GET | `/api/metrics` | Все метрики (блоки, транзакции, сеть, производительность, консенсус, алерты) |
| GET | `/api/metrics/transactions` | Метрики транзакций (TPS, типы, комиссии, статусы) |
| GET | `/api/metrics/fees` | Метрики комиссий (средняя, мин, макс, распределение) |
| GET | `/api/fees` | Алиас `/metrics/fees` |
| GET | `/api/alerts` | История оповещений |

### Блоки

| Метод | Путь | Параметры | Описание |
|---|---|---|---|
| GET | `/api/blocks/latest` | — | Последний блок |
| GET | `/api/blocks/recent` | `limit` (1-50, по умолч. 20), `offset` (0+) | Агрегированный список: fan-out по `/block/{n}` |
| GET | `/api/blocks/{number}` | `number` — высота блока | Детальная информация о блоке |

### Транзакции

| Метод | Путь | Параметры | Описание |
|---|---|---|---|
| GET | `/api/mempool` | — | Снимок mempool (size + pending_hashes) |
| GET | `/api/transactions/list` | `limit` (1-500), `offset` (0+) | Пагинированная история транзакций |
| GET | `/api/transactions/{hash}` | `hash` — hex хэш | Детальная информация о транзакции |

### Адреса и кошельки

| Метод | Путь | Параметры | Описание |
|---|---|---|---|
| GET | `/api/wallets/{address}/balance` | `address` — GND/GN_/GNDct/GND_GENESIS | Все балансы адреса (нативные + контрактные токены) |

### Контракты

| Метод | Путь | Параметры | Описание |
|---|---|---|---|
| GET | `/api/contracts/{address}` | `address` — GNDct... | Метаданные контракта |
| GET | `/api/contracts/{address}/view` | — | Исходный код + ABI + view/write функции |
| GET | `/api/contracts/{address}/state` | — | Состояние контракта (holders, balances) |

### Токены

| Метод | Путь | Параметры | Описание |
|---|---|---|---|
| GET | `/api/tokens/{address}/balance/{owner}` | `address` — контракт, `owner` — адрес | Баланс контрактного токена |
| GET | `/api/coins/{symbol}/supply` | `symbol` — GND/GANI | Эмиссия нативной монеты (с fallback на config) |

### Поиск

| Метод | Путь | Параметры | Описание |
|---|---|---|---|
| GET | `/api/search` | `q` — запрос | Умный поиск: блок/транзакция/адрес/контракт с авто-навигацией |

---

## 10. Структура репозитория

```
GND_scan_new/
├── backend/                        # Laravel 11 API (PHP 8.2)
│   ├── app/
│   │   ├── Http/Controllers/        # 11 контроллеров
│   │   │   ├── BlockController.php
│   │   │   ├── ContractController.php
│   │   │   ├── Controller.php       # Base (ok/error envelope)
│   │   │   ├── HealthController.php
│   │   │   ├── MetricsController.php
│   │   │   ├── NetworkController.php
│   │   │   ├── OverviewController.php
│   │   │   ├── SearchController.php
│   │   │   ├── TokenController.php
│   │   │   ├── TransactionController.php
│   │   │   └── WalletController.php
│   │   └── Services/
│   │       └── GndNodeClient.php   # Ядро безопасности (allowlist + cache)
│   ├── bootstrap/app.php            # Laravel bootstrap
│   ├── config/
│   │   ├── cors.php                 # CORS (GET/OPTIONS only)
│   │   └── gnd.php                  # Конфиг ноды + нативные токены
│   ├── routes/
│   │   ├── api.php                  # REST маршруты (публичные)
│   │   ├── web.php                  # Корневой info endpoint
│   │   └── console.php
│   ├── public/index.php             # Точка входа
│   ├── artisan                      # CLI
│   ├── composer.json
│   ├── Dockerfile
│   ├── .env.example
│   └── README.md
│
├── src/                             # Next.js 16 frontend (TypeScript)
│   ├── app/
│   │   ├── api/gnd/                 # Sandbox API routes (fallback)
│   │   │   ├── [...path]/route.ts   # Catch-all allowlist proxy
│   │   │   ├── coin-supply/route.ts
│   │   │   ├── network/route.ts
│   │   │   ├── overview/route.ts
│   │   │   ├── recent-blocks/route.ts
│   │   │   └── search/route.ts
│   │   ├── globals.css              # Дизайн-система (лайм #C5FF41)
│   │   ├── layout.tsx               # Root layout (Manrope, тема)
│   │   ├── page.tsx                 # SPA router (hash-based)
│   │   └── api/route.ts
│   ├── components/
│   │   ├── gnd/                     # Кастомные компоненты
│   │   │   ├── views/               # 10 экранов
│   │   │   │   ├── dashboard.tsx
│   │   │   │   ├── blocks.tsx
│   │   │   │   ├── block-detail.tsx
│   │   │   │   ├── transactions.tsx
│   │   │   │   ├── tx-detail.tsx
│   │   │   │   ├── address.tsx
│   │   │   │   ├── contract.tsx
│   │   │   │   ├── metrics.tsx
│   │   │   │   ├── tokens.tsx
│   │   │   │   └── search.tsx
│   │   │   ├── charts.tsx           # recharts (Area, Bar, Pie, Line)
│   │   │   ├── copy-button.tsx
│   │   │   ├── detail-row.tsx
│   │   │   ├── empty-state.tsx
│   │   │   ├── footer.tsx           # Sticky footer
│   │   │   ├── hash-text.tsx        # Hover-to-expand hash
│   │   │   ├── header.tsx           # Sticky header + nav + search
│   │   │   ├── logo.tsx             # Октопод логотип
│   │   │   ├── pagination.tsx
│   │   │   ├── search-bar.tsx       # Autocomplete
│   │   │   ├── skeletons.tsx
│   │   │   ├── stat-card.tsx
│   │   │   ├── status-badge.tsx    # Status + Consensus badges
│   │   │   └── theme-toggle.tsx
│   │   ├── ui/                      # 48 shadcn/ui компонентов
│   │   └── theme-provider.tsx
│   ├── hooks/
│   │   ├── use-mobile.ts
│   │   └── use-toast.ts
│   └── lib/
│       ├── api.ts                   # Клиент API (configurable base)
│       ├── format.ts                # Форматирование (ru-RU)
│       ├── gnd-types.ts             # Типы + NATIVE_COINS + NETWORK_INFO
│       ├── gnd.ts                   # Server-side node client (sandbox)
│       ├── nav-store.ts             # Zustand hash-роутер
│       ├── use-gnd-data.ts          # Polling хуки (useOverview, useBlock, ...)
│       └── utils.ts                 # cn() helper
│
├── public/
│   ├── favicon.svg                  # Октопод (NEXUS)
│   ├── logo.svg
│   └── robots.txt
│
├── docker-compose.yml               # Backend + Frontend
├── Dockerfile.frontend
├── .env.local.example
├── .gitignore
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.mjs
├── eslint.config.mjs
├── components.json                   # shadcn/ui config
├── next.config.ts
├── README.md
└── INSTRUCTIONS.md                   # Этот файл
```

---

## 11. Экраны фронтенда

Фронтенд — SPA с hash-роутингом. URL-адреса:

| URL | Экран | Описание |
|---|---|---|
| `#/` или `#/dashboard` | Dashboard | Hero, 6 KPI-карточек, график времени блоков, donut типов транзакций, распределение комиссий, токены GND/GANI, последние блоки/транзакции, mempool |
| `#/blocks` | Blocks list | Пагинированный список блоков (20/стр) |
| `#/block/{number}` | Block detail | Хэш, merkle root, газ, валидатор, транзакции в блоке |
| `#/transactions` | Transactions list | Пагинированная история транзакций |
| `#/tx/{hash}` | Tx detail | Вкладки: обзор / детали / payload. Отправитель, получатель, сумма, комиссия, подпись |
| `#/address/{address}` | Address | Балансы GND/GANI + контрактные токены + история транзакций |
| `#/contract/{address}` | Contract | Вкладки: обзор / исходный код / ABI / view+write функции |
| `#/metrics` | Metrics | 6 KPI + графики + 6 detail-карточек (блоки, транзакции, сеть, производительность, консенсус, алерты) |
| `#/tokens` | Tokens | GND/GANI карточки + экосистема НЕКСУС + стандарт GND-st1 |
| `#/search?q=...` | Search | Умный поиск с авто-навигацией |

### Асинхронная загрузка

Все экраны используют polling-хуки из `src/lib/use-gnd-data.ts`:

| Хук | Интервал polling | Что загружает |
|---|---|---|
| `useOverview` | 15с | health + metrics + latestBlock + recentTxs + mempool |
| `useMetrics` | 15с | Все метрики |
| `useRecentBlocks` | 20с | Окно блоков (fan-out по высоте) |
| `useTransactionsList` | 20с | Пагинированная история |
| `useMempool` | 10с | Размер mempool + pending hashes |
| `useBlock` | — | Один блок (без polling) |
| `useTransaction` | — | Одна транзакция |
| `useWalletBalance` | — | Балансы адреса |
| `useContract` | — | Метаданные контракта |
| `useContractView` | — | Исходный код + ABI |
| `useCoinSupply` | — | Эмиссия монеты (с fallback) |
| `useSearch` | — | Поиск (без polling) |
| `useNetwork` | — | Статичная конфигурация сети |

Каждый хук возвращает `{ data, loading, error, refresh }` и отображает
skeleton-загрузку во время первого запроса.

---

## 12. Дизайн-система

### Цвета

| Токен | Значение | Использование |
|---|---|---|
| `--lime` | `#C5FF41` | Основной акцент (CTA, ссылки, активные элементы, числа) |
| `--teal` | `#52B8AA` | Консенсус PoA, вторичный акцент |
| `--violet` | `#967DFF` | Консенсус PoS, GANI, третичный акцент |
| `--olive` | `#3B472D` | Тёмные кнопки (light theme) |
| `--background` (dark) | `#0E0E0E` | Фон (ink) |
| `--card` (dark) | `#191919` | Поверхности (charcoal) |
| `--popover` (dark) | `#1E1E1E` | Popovers (surface) |
| `--secondary` (dark) | `#2B2C2D` | Elevated поверхности |
| `--background` (light) | `#ECEEF2` | Фон (mist) |
| `--card` (light) | `#FFFFFF` | Поверхности |

### Типографика

| Элемент | Шрифт | Размер |
|---|---|---|
| Заголовки / body | Manrope (latin + cyrillic) | 400–800 |
| Хэши / числа | JetBrains Mono | 400–700 |
| Базовый размер | — | 14px |
| H1 (hero) | — | 48px (text-5xl) |
| H2 | — | 24px (text-2xl) |

### Компоненты

- **shadcn/ui** (New York style) — 48 компонентов
- **lucide-react** — иконки
- **recharts** — графики (Area, Bar, Pie, Line)
- **zustand** — состояние навигации
- **next-themes** — тёмная/светлая тема
- **Tailwind CSS 4** — стилизация

### Радиусы

| Токен | Значение |
|---|---|
| `--radius` | 12px (rounded-xl) |
| `--radius-sm` | 8px |
| `--radius-md` | 10px |
| `--radius-lg` | 12px |
| `--radius-xl` | 16px |

---

## 13. Добавление новых функций

### Добавить новый публичный эндпоинт

1. **Backend**: добавить маршрут в `backend/routes/api.php`:
   ```php
   Route::get('/new-endpoint', [NewController::class, 'show']);
   ```
2. **Backend**: создать контроллер, использующий `GndNodeClient`:
   ```php
   public function show(): JsonResponse {
       $env = $this->client->get('new/public/path');
       return $env['success'] ? $this->ok($env['data']) : $this->error($env['error'], 502);
   }
   ```
3. **Backend**: добавить путь в allowlist `GndNodeClient::isPublicPath()`:
   ```php
   '/^\/new\/public\/path$/',
   ```
4. **Frontend**: добавить метод в `src/lib/api.ts`:
   ```typescript
   newEndpoint: () => getJson<Envelope<NewType>>(endpoint('/new-endpoint')),
   ```
5. **Frontend**: добавить хук в `src/lib/use-gnd-data.ts`:
   ```typescript
   export function useNewEndpoint() { return useGnd<NewType>(() => api.newEndpoint(), [], { pollMs: 15000 }) }
   ```
6. **Frontend**: использовать хук в компоненте:
   ```typescript
   const { data, loading } = useNewEndpoint()
   ```

### ВАЖНО: что НЕ добавлять

Никогда не добавляйте:
- Эндпоинты с `X-Admin-Token` (любые `/admin/*`)
- Эндпоинты с `X-API-Key` (`/wallet`, `/token/deploy`, `/token/logo*`)
- State-mutating POST-эндпоинты (`/transaction`, `/contract`, `/token/transfer`)
- POST-обработчики в маршрутах (только GET)

---

## 14. Деплой в продакшен

### Backend (Laravel)

```bash
cd backend
composer install --no-dev --optimize-autoloader
php artisan config:cache
php artisan route:cache
# Использовать nginx + php-fpm (не artisan serve в проде)
```

### Frontend (Next.js)

```bash
# Установить NEXT_PUBLIC_API_BASE на production URL
NEXT_PUBLIC_API_BASE=https://api.gnd-net.com/api

next build
next start -p 3000
# Или использовать standalone output
```

### Docker

```bash
docker compose -f docker-compose.yml up -d --build
# Backend: http://localhost:8000
# Frontend: http://localhost:3000
```

### Рекомендуемая production-архитектура

```
Internet → Caddy/Nginx (TLS) → Frontend (Next.js, :3000)
                              → Backend (Laravel + php-fpm, :8000)
                                  → GND Node (https://main-node.gnd-net.com/api/v1)
```

---

## 15. Решение проблем

### Backend не отвечает

```bash
# Проверить health
curl http://localhost:8000/api/health
# Если 500 — проверить .env, APP_KEY, права на storage/
chmod -R 775 storage bootstrap/cache
```

### Frontend не загружает данные

1. Проверить `NEXT_PUBLIC_API_BASE` в `.env.local`
2. Если backend не запущен — оставить `/api/gnd` (sandbox-режим)
3. Проверить CORS: `GND_CORS_ORIGINS` в backend `.env` должен включать origin frontend

### Admin endpoint возвращает 404

Это **ожидаемое поведение**. Все `/admin/*` эндпоинты намеренно заблокированы.
См. раздел [Модель безопасности](#8-модель-безопасности).

### Нода недоступна

Backend кэширует ошибки на 60с и возвращает последний успешный кэш.
Проверьте доступность ноды напрямую:
```bash
curl https://main-node.gnd-net.com/api/v1/health
```

### `/coin/GND/supply` возвращает 404

Это известная проблема ноды. Backend автоматически использует fallback
на документированные значения из `config/gnd.php` (1 млрд GND, 100 млн GANI).
В ответе поле `source` будет `"config-doc"` вместо `"node"`.

---

---

KB @CerberRus — Nexus Invest Team
