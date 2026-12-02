<?php

namespace App\Http\Controllers;

use App\Services\GndNodeClient;
use Illuminate\Http\JsonResponse;

/**
 * Aggregated dashboard overview — one round-trip from the frontend.
 *
 * Combines: health + metrics + latest block + recent transactions + mempool.
 * All upstream calls are PUBLIC (no admin / no api-key) and are fetched
 * in parallel via the HTTP pool.
 */
final class OverviewController extends Controller
{
    public function __construct(private readonly GndNodeClient $client) {}

    public function index(): JsonResponse
    {
        $envs = $this->client->poolGet([
            'health' => ['path' => 'health'],
            'metrics' => ['path' => 'metrics'],
            'latestBlock' => ['path' => 'block/latest'],
            'recentTxs' => ['path' => 'transactions/list', 'query' => ['limit' => 8, 'offset' => 0]],
            'mempool' => ['path' => 'mempool'],
        ]);

        return $this->ok([
            'health' => $envs['health']['data'] ?? null,
            'metrics' => $envs['metrics']['data'] ?? null,
            'latestBlock' => $envs['latestBlock']['data'] ?? null,
            'recentTransactions' => $envs['recentTxs']['data']['list'] ?? [],
            'totalTransactions' => $envs['recentTxs']['data']['total'] ?? 0,
            'mempool' => $envs['mempool']['data'] ?? null,
            'fetchedAt' => now()->toIso8601String(),
        ]);
    }
}
