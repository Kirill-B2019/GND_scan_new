<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Cache\Repository as Cache;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\HttpClientException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;

/**
 * GND / ГАНИМЕД node REST client — SERVER SIDE ONLY.
 *
 * SECURITY CONTRACT (critical):
 *   This client NEVER sends `X-Admin-Token` or `X-API-Key` headers.
 *   Only the PUBLIC REST surface of the GND node is reachable through it.
 *   The public allowlist is enforced by the `isPublicPath()` guard — every
 *   request is validated BEFORE the HTTP call is made.
 *
 *   Endpoints excluded by design:
 *     - All `/admin/*` routes (require X-Admin-Token)
 *     - POST /wallet (requires X-API-Key)
 *     - POST /token/deploy (requires X-API-Key)
 *     - POST /token/logo/upload, PATCH /token/logo (require X-API-Key)
 *     - POST /contract (deploy — signature-gated, chain-mutating)
 *     - POST /contract/compile, POST /contract/analyze (mutating)
 *     - POST /token/transfer, /token/approve (state-mutating)
 *     - POST /transaction (state-mutating)
 *     - POST /contract/:address/call, /send (mutating)
 *     - POST /alerts/thresholds (mutating monitoring config)
 */
final class GndNodeClient
{
    public function __construct(
        private readonly Cache $cache,
    ) {}

    /**
     * Perform a GET against the GND node public REST API.
     *
     * @param string   $path  Upstream path WITHOUT the `/api/v1` prefix.
     * @param array    $query Query parameters (already URL-decoded).
     * @param int|null $ttl   Override cache TTL (seconds). Null = route default.
     *
     * @return array{success: bool, data: mixed, error: ?string, code: ?int}
     */
    public function get(string $path, array $query = [], ?int $ttl = null): array
    {
        // 1) Enforce the public allowlist. Reject everything else.
        if (! $this->isPublicPath($path)) {
            return [
                'success' => false,
                'data' => null,
                'error' => 'Endpoint not available in the public explorer: ' . $path,
                'code' => 404,
            ];
        }

        // 2) Defense-in-depth: never allow admin prefixes through.
        if ($this->isAdminPath($path)) {
            return [
                'success' => false,
                'data' => null,
                'error' => 'Admin endpoints are not exposed by the public explorer.',
                'code' => 404,
            ];
        }

        $url = config('gnd.node_base_url') . '/' . ltrim($path, '/');
        $cacheKey = 'gnd:' . $url . '?' . http_build_query($query);
        $effectiveTtl = $ttl ?? $this->ttlFor($path);

        // 3) Cache lookup. Soft failures (errors) are also cached briefly.
        if ($cached = $this->cache->get($cacheKey)) {
            return $cached;
        }

        try {
            /** @var Response $response */
            $response = Http::withHeaders([
                'Accept' => 'application/json',
                // NOTE: NO X-Admin-Token, NO X-API-Key — ever.
            ])
                ->timeout(config('gnd.timeout', 12))
                ->connectTimeout(config('gnd.connect_timeout', 5))
                ->get($url, $query);
        } catch (ConnectionException $e) {
            return $this->wrapError('Node unreachable: ' . $e->getMessage(), 502, $cacheKey, $effectiveTtl);
        } catch (HttpClientException $e) {
            return $this->wrapError('HTTP client error: ' . $e->getMessage(), 502, $cacheKey, $effectiveTtl);
        }

        $body = $response->body();
        if ($body === '') {
            return $this->wrapError('Empty response (HTTP ' . $response->status() . ')', $response->status(), $cacheKey, $effectiveTtl);
        }

        try {
            $decoded = json_decode($body, true, 512, JSON_THROW_ON_ERROR);
        } catch (\JsonException $e) {
            return $this->wrapError('Upstream returned non-JSON (HTTP ' . $response->status() . ')', $response->status(), $cacheKey, $effectiveTtl);
        }

        // Normalize: node returns {success, data, error, code} envelope.
        $success = is_array($decoded) && ($decoded['success'] ?? false) === true;
        $envelope = [
            'success' => $success,
            'data' => is_array($decoded) ? ($decoded['data'] ?? null) : null,
            'error' => is_array($decoded) ? ($decoded['error'] ?? null) : 'Malformed upstream response',
            'code' => is_array($decoded) ? ($decoded['code'] ?? null) : $response->status(),
        ];

        // Only cache successful responses for the full TTL; soft-fail for 60s.
        $this->cache->put($cacheKey, $envelope, $success ? $effectiveTtl : 60);

        return $envelope;
    }

    private function wrapError(string $message, int $code, string $cacheKey, int $ttl): array
    {
        $envelope = ['success' => false, 'data' => null, 'error' => $message, 'code' => $code];
        $this->cache->put($cacheKey, $envelope, min(60, $ttl));
        return $envelope;
    }

    /**
     * Map a route family to a cache TTL (seconds).
     */
    private function ttlFor(string $path): int
    {
        $rules = [
            'health' => 10,
            'metrics' => 10,
            'fees' => 10,
            'mempool' => 8,
            'transactions/list' => 8,
            'transactions' => 8,
            'block/latest' => 8,
            'alerts' => 30,
        ];

        foreach ($rules as $fragment => $ttl) {
            if ($path === $fragment || str_starts_with($path, $fragment)) {
                return config('gnd.cache_ttl.' . str_replace('/', '_', $fragment), $ttl);
            }
        }

        if (preg_match('#^block/\d+$#', $path)) return 20;
        if (str_starts_with($path, 'transaction/')) return 20;
        if (str_starts_with($path, 'contract/')) return 30;
        if (str_starts_with($path, 'token/')) return 30;
        if (str_starts_with($path, 'wallet/')) return 20;
        if (str_starts_with($path, 'coin/')) return 20;
        if (str_starts_with($path, 'state/')) return 20;

        return (int) config('gnd.cache_ttl.default', 15);
    }

    /**
     * Public allowlist — only GET endpoints that need NO authentication.
     * Each rule is a regex tested against the upstream path (no /api/v1 prefix).
     */
    private function isPublicPath(string $path): bool
    {
        $path = '/' . ltrim($path, '/');
        $rules = [
            '/^\/health$/',
            '/^\/metrics$/',
            '/^\/metrics\/transactions$/',
            '/^\/metrics\/fees$/',
            '/^\/fees$/',
            '/^\/alerts$/',
            '/^\/block\/latest$/',
            '/^\/block\/\d+$/',
            '/^\/transaction\/[a-fA-F0-9]+$/',
            '/^\/transactions$/',
            '/^\/transactions\/list$/',
            '/^\/mempool$/',
            '/^\/wallet\/[^\/]+\/balance$/',
            '/^\/coin\/[^\/]+\/balance\/[^\/]+$/',
            '/^\/coin\/[^\/]+\/supply$/',
            '/^\/contract\/[^\/]+$/',
            '/^\/contract\/[^\/]+\/view$/',
            '/^\/contract\/[^\/]+\/state$/',
            '/^\/state\/account\/[^\/]+$/',
            '/^\/state\/account\/[^\/]+\/block\/[^\/]+$/',
            '/^\/state\/contract\/[^\/]+\/storage$/',
            '/^\/token\/[^\/]+\/balance\/[^\/]+$/',
        ];

        foreach ($rules as $rule) {
            if (preg_match($rule, $path)) {
                return true;
            }
        }
        return false;
    }

    private function isAdminPath(string $path): bool
    {
        $path = '/' . ltrim($path, '/');
        return $path === '/admin' || str_starts_with($path, '/admin/');
    }
}
