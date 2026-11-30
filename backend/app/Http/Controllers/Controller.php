<?php

namespace App\Http\Controllers;

use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Foundation\Validation\ValidatesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controller as BaseController;

/**
 * Base API controller. Provides a uniform JSON envelope:
 *   { success: bool, data?: mixed, error?: string, code?: int }
 */
abstract class Controller extends BaseController
{
    use AuthorizesRequests;
    use ValidatesRequests;

    protected function ok($data = null, int $status = 200): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $data,
        ], $status);
    }

    protected function error(string $message, int $status = 502, ?int $code = null): JsonResponse
    {
        return response()->json([
            'success' => false,
            'error' => $message,
            'code' => $code ?? $status,
        ], $status);
    }
}
