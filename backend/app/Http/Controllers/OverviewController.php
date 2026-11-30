<?php

namespace App\Http\Controllers;

use App\Services\GndNodeClient;
use Illuminate\Http\JsonResponse;

/**
 * Aggregated dashboard overview — one round-trip from the frontend.
 *
 * Combines: health + metrics + latest block + recent transactions + mempool.
 * All upstream calls are PUBLIC (no admin / no api-key).
 */
final class OverviewController extends Controller
{
    public function __construct(private readonly GndNodeClient $client) {}

    public function index(): JsonResponse
    {
        $health = $this->client->get('health');
        $metrics = $this->client->get('metrics');
        $latestBlock = $this->client->get('block/latest');
        $recentTxs = $this->client->get('transactions/list', ['limit' => 8, 'offset' => 0]);
        $mempool = $this->client->get('mempool');

        return $this->ok([
            'health' => $health['data'] ?? null,
            'metrics' => $metrics['data'] ?? null,
            'latestBlock' => $latestBlock['data'] ?? null,
            'recentTransactions' => $recentTxs['data']['list'] ?? [],
            'totalTransactions' => $recentTxs['data']['total'] ?? 0,
            'mempool' => $mempool['data'] ?? null,
            'fetchedAt' => now()->toIso8601String(),
        ]);
    }
}
