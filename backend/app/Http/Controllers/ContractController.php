<?php

namespace App\Http\Controllers;

use App\Services\GndNodeClient;
use Illuminate\Http\JsonResponse;

/**
 * Contract endpoints.
 */
final class ContractController extends Controller
{
    public function __construct(private readonly GndNodeClient $client) {}

    public function show(string $address): JsonResponse
    {
        return $this->proxy('contract/' . rawurlencode($address));
    }

    public function view(string $address): JsonResponse
    {
        return $this->proxy('contract/' . rawurlencode($address) . '/view');
    }

    public function state(string $address): JsonResponse
    {
        return $this->proxy('contract/' . rawurlencode($address) . '/state');
    }

    private function proxy(string $path): JsonResponse
    {
        $env = $this->client->get($path);

        return $env['success']
            ? $this->ok($env['data'])
            : $this->error($env['error'] ?? 'Contract unavailable', 502, $env['code']);
    }
}
