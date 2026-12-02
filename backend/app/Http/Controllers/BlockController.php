<?php

namespace App\Http\Controllers;

use App\Services\GndNodeClient;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Block endpoints.
 *
 *   GET /blocks/latest            → latest block
 *   GET /blocks/{number}          → block by height
 *   GET /blocks/recent?limit=&offset= → aggregated paginated recent blocks
 */
final class BlockController extends Controller
{
    public function __construct(private readonly GndNodeClient $client) {}

    public function latest(): JsonResponse
    {
        $env = $this->client->get('block/latest');

        return $env['success']
            ? $this->ok($env['data'])
            : $this->error($env['error'] ?? 'Latest block unavailable', 502, $env['code']);
    }

    public function show(string $number): JsonResponse
    {
        if (! ctype_digit($number)) {
            return $this->error('Block number must be a positive integer', 400);
        }

        $env = $this->client->get('block/' . $number);

        return $env['success']
            ? $this->ok($env['data'])
            : $this->error($env['error'] ?? 'Block not found', 502, $env['code']);
    }

    public function recent(Request $request): JsonResponse
    {
        $limit = (int) $request->query('limit', '20');
        $offset = (int) $request->query('offset', '0');
        $limit = max(1, min(50, $limit));
        $offset = max(0, $offset);

        $latest = $this->client->get('block/latest');
        if (! $latest['success'] || ! $latest['data']) {
            return $this->error($latest['error'] ?? 'Failed to fetch latest block', 502, $latest['code']);
        }

        $latestHeight = (int) ($latest['data']['Height'] ?? 0);
        $start = $latestHeight - $offset;
        if ($start < 0) {
            return $this->ok(['list' => [], 'total' => $latestHeight + 1, 'latestHeight' => $latestHeight]);
        }
        $end = max(0, $start - $limit + 1);

        $heights = range($start, $end);
        $envs = $this->client->poolGet(
            array_combine(
                array_map(fn ($h) => 'b' . $h, $heights),
                array_map(fn ($h) => ['path' => 'block/' . $h, 'ttl' => 60], $heights),
            )
        );

        $blocks = [];
        foreach ($heights as $h) {
            $env = $envs['b' . $h] ?? null;
            if ($env && $env['success'] && $env['data']) {
                $blocks[] = $env['data'];
            }
        }
        usort($blocks, fn ($a, $b) => $b['Height'] <=> $a['Height']);

        return $this->ok([
            'list' => $blocks,
            'total' => $latestHeight + 1,
            'latestHeight' => $latestHeight,
        ]);
    }
}
