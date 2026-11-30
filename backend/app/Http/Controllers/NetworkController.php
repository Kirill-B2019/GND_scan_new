<?php

namespace App\Http\Controllers;

/**
 * Static network configuration endpoint.
 */
final class NetworkController extends Controller
{
    public function show(): JsonResponse
    {
        return $this->ok([
            'network' => config('gnd.network'),
            'nativeCoins' => config('gnd.native_coins'),
            'nodeBaseUrl' => config('gnd.node_base_url'),
        ]);
    }
}
