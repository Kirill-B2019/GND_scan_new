<?php

namespace App\Http\Controllers;

use App\Services\GndNodeClient;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Token endpoints.
 *
 *   GET /tokens/{address}/balance/{owner}  → contract-token balance
 *   GET /coins/{symbol}/supply             → native coin supply (with config fallback)
 */
final class TokenController extends Controller
{
    public function __construct(private readonly GndNodeClient $client) {}

    public function balance(string $address, string $owner): JsonResponse
    {
        $env = $this->client->get('token/' . rawurlencode($address) . '/balance/' . rawurlencode($owner));

        return $env['success']
            ? $this->ok($env['data'])
            : $this->error($env['error'] ?? 'Token balance unavailable', 502, $env['code']);
    }

    public function coinSupply(Request $request): JsonResponse
    {
        $symbol = strtoupper((string) $request->route('symbol'));
        $coins = config('gnd.native_coins', []);
        $known = null;
        foreach ($coins as $coin) {
            if ($coin['symbol'] === $symbol) {
                $known = $coin;
                break;
            }
        }
        if (! $known) {
            return $this->error('Unknown symbol: ' . $symbol, 400);
        }

        $env = $this->client->get('coin/' . $symbol . '/supply', [], ttl: 60);
        if ($env['success'] && $env['data']) {
            $data = $env['data'];
            $data['source'] = 'node';
            return $this->ok($data);
        }

        // Fallback to documented configuration.
        return $this->ok([
            'symbol' => $known['symbol'],
            'name' => $known['name'],
            'decimals' => $known['decimals'],
            'total_supply' => $known['total_supply_wei'],
            'circulating_supply' => $known['circulating_supply_wei'],
            'source' => 'config-doc',
        ]);
    }
}
