<?php

use Illuminate\Support\Facades\Route;

/**
 * Web routes — minimal. The explorer is a single-page Next.js app served by
 * the frontend; the backend only exposes the JSON API.
 */
Route::get('/', function () {
    return response()->json([
        'name' => 'GND / ГАНИМЕД scan backend',
        'version' => '1.0.0',
        'api' => 'See /api routes (health, metrics, blocks, transactions, mempool, wallets, contracts, tokens, coins, search, overview, network).',
        'security' => 'Only public node endpoints are proxied. X-Admin-Token and X-API-Key are never used.',
    ]);
});
