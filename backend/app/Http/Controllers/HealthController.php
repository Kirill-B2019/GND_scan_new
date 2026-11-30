<?php

namespace App\Http\Controllers;

use App\Services\GndNodeClient;
use Illuminate\Http\JsonResponse;

/**
 * Health check — proxies the node's public `/health` endpoint.
 */
final class HealthController extends Controller
{
    public function __construct(private readonly GndNodeClient $client) {}

    public function show(): JsonResponse
    {
        $env = $this->client->get('health');

        return $env['success']
            ? $this->ok($env['data'])
            : $this->error($env['error'] ?? 'Node unreachable', 502, $env['code']);
    }
}
