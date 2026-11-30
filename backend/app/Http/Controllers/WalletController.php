<?php

namespace App\Http\Controllers;

use App\Services\GndNodeClient;
use Illuminate\Http\JsonResponse;

/**
 * Wallet / address endpoints.
 *
 *   GET /wallets/{address}/balance   → all token balances for an address
 */
final class WalletController extends Controller
{
    public function __construct(private readonly GndNodeClient $client) {}

    public function balance(string $address): JsonResponse
    {
        if (strlen($address) < 3) {
            return $this->error('Invalid address', 400);
        }

        $env = $this->client->get('wallet/' . rawurlencode($address) . '/balance');

        return $env['success']
            ? $this->ok($env['data'])
            : $this->error($env['error'] ?? 'Wallet balance unavailable', 502, $env['code']);
    }
}
