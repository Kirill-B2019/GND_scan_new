# ГАНИМЕД Explorer (GND_scan_new)

Новый вариант блокчейн-сканера сети **ГАНИМЕД / GND** — гибридная архитектура
**Laravel (backend) + Next.js (frontend)** с асинхронной загрузкой блоков,
транзакций, TPS, валидаторов, комиссий, метрик, графиков и типов транзакций
на основании публичного REST API ноды `https://main-node.gnd-net.com/api/v1`.

> Только публичные REST-эндпоинты. `X-Admin-Token` и `X-API-Key` **никогда**
> не используются — ни на бэкенде, ни на фронтенде.

## Архитектура

```
┌────────────────────┐        ┌──────────────────────┐        ┌─────────────────────────────┐
│  Next.js frontend  │  HTTPS │  Laravel backend     │  HTTPS │  GND node REST API (public) │
│  (Explorer UI)    │ ──────> │  (API proxy + cache) │ ──────> │  https://main-node.gnd-net  │
│  port 3000         │        │  port 8000           │        │  .com/api/v1 (no admin)     │
└────────────────────┘        └──────────────────────┘        └─────────────────────────────┘
```

- **`backend/`** — Laravel 11 (PHP 8.2). Публичный REST-прокси с кэшем.
  Единственный клиент к ноде — `App\Services\GndNodeClient`, который
  проверяет путь по allowlist регулярных выражений ДО HTTP-запроса и
  никогда не добавляет `X-Admin-Token`/`X-API-Key`.

- **`src/`** (корень репо) — Next.js 16 + TypeScript + Tailwind 4 +
  shadcn/ui. SPA с hash-роутингом, polling-хуками с loading-состояниями,
  графиками (recharts), тёмной/светлой темами. API-base конфигурируется
  через `NEXT_PUBLIC_API_BASE` (Laravel в проде, `/api/gnd/*` в sandbox).

## Возможности

- **Асинхронная загрузка** всех экранов с skeleton-загрузкой и индикаторами
- **Дашборд**: hero-статистика, график времени блоков, donut типов
  транзакций, распределение комиссий, последние блоки/транзакции, mempool
- **Блоки**: список с пагинацией + детальная страница (хэш, merkle root,
  газ, валидатор, транзакции в блоке)
- **Транзакции**: список с пагинацией + детальная страница (отправитель,
  получатель, сумма, комиссия, подпись, payload)
- **Адреса**: балансы GND/GANI + контрактные токены + история транзакций
- **Контракты**: метаданные, исходный код, ABI, view/write функции
- **Метрики**: блоки, TPS, валидаторы, время блока, комиссии, сеть,
  производительность, консенсус, алерты
- **Токены**: GND/GANI + экосистема НЕКСУС + стандарт GND-st1
- **Поиск**: блок/транзакция/адрес/контракт с авто-навигацией
- **Тёмная/светлая тема**, полная мобильная адаптивность, sticky-footer

## Запуск (Laravel + Next.js)

### 1. Backend (Laravel)

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan serve --host=0.0.0.0 --port=8000
# API: http://localhost:8000/api/...
```

### 2. Frontend (Next.js)

```bash
# В корне репо
cp .env.local.example .env.local
# Укажите Laravel backend:
#   NEXT_PUBLIC_API_BASE=http://localhost:8000/api
bun install   # или npm install
bun run dev
# UI: http://localhost:3000
```

### 3. Docker (оба сервиса)

```bash
docker compose up --build
# Backend: http://localhost:8000  |  Frontend: http://localhost:3000
```

## Безопасность

**Контракт публичности** — главное требование проекта:

| Слой | Механизм защиты |
|---|---|
| Laravel `GndNodeClient` | allowlist регулярных выражений + блок `/admin` + никогда не отправляет админ-токены |
| Next.js `src/app/api/gnd/*` (sandbox fallback) | тот же allowlist в `route.ts` |
| Фронтенд | только read-only GET-запросы через `src/lib/api.ts` |

Структурно недоступны все `/admin/*` (X-Admin-Token), `POST /wallet` /
`/token/deploy` / `/token/logo*` (X-API-Key), и все state-mutating POST.

## Источники данных

- Нода: `https://main-node.gnd-net.com/api/v1` (публичный REST)
- Документация: `https://github.com/Kirill-B2019/GND_v1/tree/main/docs`
- Маркетинг: `https://nexus-invest.fund/ganimed`
- Старый сканер: `https://scan.gnd-net.com` (этот проект — новый вариант)

## Технологии

- **Backend**: Laravel 11, PHP 8.2, Guzzle HTTP, Laravel Cache
- **Frontend**: Next.js 16, TypeScript 5, Tailwind CSS 4, shadcn/ui,
  recharts, zustand, next-themes, lucide-react
- **Брендинг**: лайм `#C5FF41`, тёмные поверхности `#191919`/`#1E1E1E`/`#2B2C2D`,
  шрифт Manrope, октопод-логотип (NEXUS)

## Структура репозитория

```
/
├── backend/                # Laravel API (PHP)
│   ├── app/Http/Controllers/  # 11 контроллеров
│   ├── app/Services/GndNodeClient.php  # публичный клиент к ноде
│   ├── routes/api.php         # REST маршруты
│   ├── config/gnd.php         # конфиг ноды + нативные токены
│   └── ...
├── src/                    # Next.js frontend
│   ├── app/                   # страницы + sandbox API routes
│   ├── components/gnd/        # UI компоненты + views
│   └── lib/                   # api, format, nav-store, hooks, types
├── docker-compose.yml
├── .env.local.example
└── README.md
```

© НЕКСУС-ИНВЕСТ ФОНД · ГАНИМЕД Explorer
