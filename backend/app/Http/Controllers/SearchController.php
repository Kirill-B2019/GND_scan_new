<?php

namespace App\Http\Controllers;

use App\Services\GndNodeClient;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Smart search across the public GND API.
 *
 * Detects: block number, transaction hash (hex), wallet address (GND/GN_),
 * contract address (GNDct). Uses only PUBLIC endpoints.
 */
final class SearchController extends Controller
{
    public function __construct(private readonly GndNodeClient $client) {}

    public function search(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q', ''));
        if ($q === '') {
            return $this->error('Empty query', 400);
        }

        $lower = strtolower($q);

        // 1) Pure number → block by height
        if (ctype_digit($q) && strlen($q) <= 8) {
            $blk = $this->client->get('block/' . $q);
            if ($blk['success'] && $blk['data']) {
                return $this->ok([
                    'type' => 'block',
                    'query' => $q,
                    'data' => $blk['data'],
                    'view' => ['name' => 'block', 'params' => ['number' => (string) $blk['data']['Height']]],
                ]);
            }
        }

        // 2) Hex hash (64 chars) → transaction
        if (strlen($q) === 64 && ctype_xdigit($q)) {
            $tx = $this->client->get('transaction/' . $lower);
            if ($tx['success'] && $tx['data']) {
                return $this->ok([
                    'type' => 'transaction',
                    'query' => $lower,
                    'data' => $tx['data'],
                    'view' => ['name' => 'tx', 'params' => ['hash' => $tx['data']['hash']]],
                ]);
            }
            return $this->ok([
                'type' => 'notfound', 'query' => $lower, 'data' => null, 'view' => ['name' => 'search'],
            ]);
        }

        // 3) Contract address (GNDct...)
        if (str_starts_with($lower, 'gndct') && strlen($lower) >= 10) {
            $envs = $this->client->poolGet([
                'contract' => ['path' => 'contract/' . rawurlencode($q)],
                'balance' => ['path' => 'wallet/' . rawurlencode($q) . '/balance'],
            ]);
            $contract = $envs['contract'] ?? ['success' => false];
            $balance = $envs['balance'] ?? ['success' => false, 'data' => null];
            if ($contract['success'] && $contract['data']) {
                return $this->ok([
                    'type' => 'contract',
                    'query' => $q,
                    'data' => ['contract' => $contract['data'], 'balance' => $balance['data']],
                    'view' => ['name' => 'contract', 'params' => ['address' => $contract['data']['Address']]],
                ]);
            }
        }

        // 4) Wallet address (GND... / GN_...)
        if ((str_starts_with($lower, 'gnd') || str_starts_with($lower, 'gn_')) && strlen($lower) >= 6) {
            $bal = $this->client->get('wallet/' . rawurlencode($q) . '/balance');
            if ($bal['success'] && $bal['data']) {
                return $this->ok([
                    'type' => 'address',
                    'query' => $q,
                    'data' => $bal['data'],
                    'view' => ['name' => 'address', 'params' => ['address' => $bal['data']['address']]],
                ]);
            }
        }

        // 5) Genesis / system markers
        if ($lower === 'gnd_genesis') {
            $bal = $this->client->get('wallet/GND_GENESIS/balance');
            return $this->ok([
                'type' => 'address',
                'query' => 'GND_GENESIS',
                'data' => $bal['data'] ?? ['address' => 'GND_GENESIS', 'balances' => []],
                'view' => ['name' => 'address', 'params' => ['address' => 'GND_GENESIS']],
            ]);
        }

        return $this->ok([
            'type' => 'notfound', 'query' => $q, 'data' => null, 'view' => ['name' => 'search'],
        ]);
    }
}
