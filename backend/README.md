# GND / ГАНИМЕД scan backend (Laravel 11)

Публичный REST-слой для обозревателя сети ГАНИМЕД. Проксирует только
**публичные** эндпоинты ноды; `X-Admin-Token` и `X-API-Key` **никогда**
не используются.

## Безопасность

`App\Services\GndNodeClient` — единственный клиент к ноде. Он:

1. проверяет путь по **allowlist** регулярных выражений ДО HTTP-запроса;
2. блокирует любой путь с префиксом `/admin` (defense-in-depth);
3. никогда не добавляет `X-Admin-Token` или `X-API-Key` в заголовки;
4. кэширует ответы (Laravel Cache) с per-route TTL.

## Запуск

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan serve --host=0.0.0.0 --port=8000
```

API: `http://localhost:8000/api/...`

## Эндпоинты

| Метод | Путь | Описание |
|---|---|---|
| GET | `/api/health` | Статус ноды |
| GET | `/api/overview` | Агрегированный дашборд |
| GET | `/api/metrics` | Все метрики сети |
| GET | `/api/metrics/transactions` | Метрики транзакций |
| GET | `/api/metrics/fees` | Метрики комиссий |
| GET | `/api/fees` | Алиас `/metrics/fees` |
| GET | `/api/alerts` | История алертов |
| GET | `/api/network` | Конфигурация сети и нативных токенов |
| GET | `/api/blocks/latest` | Последний блок |
| GET | `/api/blocks/recent` | Окно недавних блоков |
| GET | `/api/blocks/{number}` | Блок по высоте |
| GET | `/api/mempool` | Mempool |
| GET | `/api/transactions/list` | История транзакций |
| GET | `/api/transactions/{hash}` | Транзакция по хэшу |
| GET | `/api/wallets/{address}/balance` | Балансы адреса |
| GET | `/api/contracts/{address}` | Метаданные контракта |
| GET | `/api/contracts/{address}/view` | Исходник + ABI |
| GET | `/api/contracts/{address}/state` | Состояние контракта |
| GET | `/api/tokens/{address}/balance/{owner}` | Баланс токена |
| GET | `/api/coins/{symbol}/supply` | Эмиссия нативной монеты |
| GET | `/api/search?q=` | Умный поиск |

Все ответы — единая обёртка `{ success, data?, error?, code? }`.
