<?php

namespace App\Http\Controllers;

use App\Services\GndNodeClient;
use Illuminate\Http\JsonResponse;

/**
 * Network metrics — proxies the node's public `/metrics` endpoint and sub-routes.
 */
final class MetricsController extends Controller
{
    public function __construct(private readonly GndNodeClient $client) {}

    public function index(): JsonResponse
    {
        return $this->proxy('metrics');
    }

    public function transactions(): JsonResponse
    {
        return $this->proxy('metrics/transactions');
    }

    public function fees(): JsonResponse
    {
        return $this->proxy('metrics/fees');
    }

    public function alerts(): JsonResponse
    {
        return $this->proxy('alerts');
    }

    private function proxy(string $path): JsonResponse
    {
        $env = $this->client->get($path);

        return $env['success']
            ? $this->ok($env['data'])
            : $this->error($env['error'] ?? 'Metrics unavailable', 502, $env['code']);
    }
}
