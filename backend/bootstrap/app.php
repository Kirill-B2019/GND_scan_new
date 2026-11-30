<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

/**
 * Laravel bootstrap — modern minimal bootstrap (Laravel 11+ style).
 *
 * The application exposes a CORS-enabled public REST API that proxies the
 * GND / ГАНИМЕД node. It NEVER forwards X-Admin-Token or X-API-Key headers —
 * only the public REST surface of the node is reachable.
 */
return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->statefulApiRoutes();
    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
    })
    ->create();
