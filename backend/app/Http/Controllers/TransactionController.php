<?php

namespace App\Http\Controllers;

use App\Services\GndNodeClient;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Transaction endpoints.
 *
 *   GET /transactions                  → mempool snapshot (pending)
 *   GET /transactions/list?limit=&offset=  → paginated history
 *   GET /transactions/{hash}           → single transaction by hash
 *   GET /mempool                       → mempool snapshot (alias)
 */
final class TransactionController extends Controller
{
    public function __construct(private readonly GndNodeClient $client) {}

    public function mempool(): JsonResponse
    {
        $env = $this->client->get('mempool');

        return $env['success']
            ? $this->ok($env['data'])
            : $this->error($env['error'] ?? 'Mempool unavailable', 502, $env['code']);
    }

    public function list(Request $request): JsonResponse
    {
        $limit = (int) $request->query('limit', '20');
        $offset = (int) $request->query('offset', '0');
        $limit = max(1, min(500, $limit));
        $offset = max(0, $offset);

        $env = $this->client->get('transactions/list', [
            'limit' => $limit,
            'offset' => $offset,
        ]);

        return $env['success']
            ? $this->ok($env['data'])
            : $this->error($env['error'] ?? 'Transactions list unavailable', 502, $env['code']);
    }

    public function show(string $hash): JsonResponse
    {
        if (! preg_match('/^[a-fA-F0-9]+$/', $hash) || strlen($hash) > 128) {
            return $this->error('Invalid transaction hash', 400);
        }

        $env = $this->client->get('transaction/' . strtolower($hash));

        return $env['success']
            ? $this->ok($env['data'])
            : $this->error($env['error'] ?? 'Transaction not found', 502, $env['code']);
    }
}
