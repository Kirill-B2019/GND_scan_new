<?php

/**
 * GND / ГАНИМЕД node connection configuration.
 *
 * SECURITY CONTRACT:
 *   Only the PUBLIC REST surface of the node is reachable through this backend.
 *   The HTTP client in `GndNodeClient` NEVER sends `X-Admin-Token` or `X-API-Key`
 *   headers. All `/admin/*` routes and key-gated routes (wallet creation,
 *   token deploy, token logo) are structurally unreachable from the explorer.
 */

return [

    // Base URL of the GND node REST API (no trailing slash).
    'node_base_url' => env('GND_NODE_BASE_URL', 'https://main-node.gnd-net.com/api/v1'),

    // HTTP client timeout (seconds).
    'timeout' => (int) env('GND_NODE_TIMEOUT', 12),

    // Connect timeout (seconds).
    'connect_timeout' => (int) env('GND_NODE_CONNECT_TIMEOUT', 5),

    // Default cache TTLs (seconds), keyed by route family.
    'cache_ttl' => [
        'health'      => 10,
        'metrics'     => 10,
        'fees'        => 10,
        'mempool'     => 8,
        'transactions' => 8,
        'transactions_list' => 8,
        'block_latest' => 8,
        'block'       => 20,
        'transaction' => 20,
        'contract'    => 30,
        'token'       => 30,
        'wallet'      => 20,
        'coin'        => 20,
        'state'       => 20,
        'alerts'      => 30,
        'default'     => 15,
    ],

    // Known native coin configuration (from the GND_v1 repo `config/coins.json`).
    // Used as a fallback when the node's `/coin/:symbol/supply` endpoint is unavailable.
    'native_coins' => [
        [
            'symbol' => 'GND',
            'name' => 'Ganymede Coin',
            'decimals' => 18,
            'total_supply_wei' => '1000000000000000000000000000',
            'circulating_supply_wei' => '100000000000000000000000000',
            'total_supply' => 1000000000,
            'circulating_supply' => 100000000,
            'contract_address' => 'GNDct27a7694c5b1e2e4b12f75c07cdc6b1ac',
            'role' => 'Utility (gas, staking, DeFi)',
        ],
        [
            'symbol' => 'GANI',
            'name' => 'Ganymede Governance',
            'decimals' => 6,
            'total_supply_wei' => '100000000000000',
            'circulating_supply_wei' => '20000000000000',
            'total_supply' => 100000000,
            'circulating_supply' => 20000000,
            'contract_address' => 'GNDct0aae549065d0f0b67c101cf0651ffd81',
            'role' => 'Governance (DAO voting)',
        ],
    ],

    // Network identification.
    'network' => [
        'name' => 'ГАНИМЕД',
        'name_en' => 'GANIMED',
        'network_id' => 'ganimed-testnet',
        'chain_id' => 1,
        'consensus' => 'PoSA (PoA + PoS)',
        'block_time' => '30s',
        'standard' => 'GND-st1',
        'vms' => 'EVM + WASM + MoveVM',
        'crypto' => 'GOST 34.10/11/12 + secp256k1',
        'ecosystem' => 'НЕКСУС / NEXUS',
    ],
];
