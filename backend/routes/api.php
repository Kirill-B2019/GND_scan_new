<?php

/**
 * Public REST API routes for the GND / ГАНИМЕД explorer backend.
 *
 * SECURITY: every route here is a thin proxy over the public REST surface of
 * the GND node. The `GndNodeClient` service enforces a public allowlist and
 * NEVER forwards `X-Admin-Token` or `X-API-Key`. Admin / key-gated routes
 * are structurally unreachable from this API.
 */

use App\Http\Controllers\BlockController;
use App\Http\Controllers\ContractController;
use App\Http\Controllers\HealthController;
use App\Http\Controllers\MetricsController;
use App\Http\Controllers\NetworkController;
use App\Http\Controllers\OverviewController;
use App\Http\Controllers\SearchController;
use App\Http\Controllers\TokenController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\WalletController;
use Illuminate\Support\Facades\Route;

Route::get('/health', [HealthController::class, 'show']);

Route::prefix('metrics')->group(function () {
    Route::get('/', [MetricsController::class, 'index']);
    Route::get('transactions', [MetricsController::class, 'transactions']);
    Route::get('fees', [MetricsController::class, 'fees']);
});
Route::get('/fees', [MetricsController::class, 'fees']);
Route::get('/alerts', [MetricsController::class, 'alerts']);

Route::get('/overview', [OverviewController::class, 'index']);
Route::get('/network', [NetworkController::class, 'show']);

Route::prefix('blocks')->group(function () {
    Route::get('latest', [BlockController::class, 'latest']);
    Route::get('recent', [BlockController::class, 'recent']);
    Route::get('{number}', [BlockController::class, 'show'])->whereNumber('number');
});

Route::prefix('transactions')->group(function () {
    Route::get('list', [TransactionController::class, 'list']);
    Route::get('{hash}', [TransactionController::class, 'show'])->where('hash', '[a-fA-F0-9]+');
});

Route::get('/mempool', [TransactionController::class, 'mempool']);

Route::prefix('wallets')->group(function () {
    Route::get('{address}/balance', [WalletController::class, 'balance']);
});

Route::prefix('contracts')->group(function () {
    Route::get('{address}', [ContractController::class, 'show']);
    Route::get('{address}/view', [ContractController::class, 'view']);
    Route::get('{address}/state', [ContractController::class, 'state']);
});

Route::prefix('tokens')->group(function () {
    Route::get('{address}/balance/{owner}', [TokenController::class, 'balance']);
});

Route::prefix('coins')->group(function () {
    Route::get('{symbol}/supply', [TokenController::class, 'coinSupply'])->where('symbol', '[A-Za-z]+');
});

Route::get('/search', [SearchController::class, 'search']);
