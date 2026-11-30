<?php

/**
 * CORS configuration for the GND explorer backend.
 *
 * Allows the Next.js frontend origin(s) configured via GND_CORS_ORIGINS.
 * Only GET / OPTIONS are needed — the explorer is strictly read-only.
 */

return [

    'paths' => ['api/*'],

    'allowed_methods' => ['GET', 'OPTIONS'],

    'allowed_origins' => array_values(array_filter(array_map('trim', explode(',', env('GND_CORS_ORIGINS', '*'))))),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['Accept', 'Content-Type', 'X-Requested-With'],

    'exposed_headers' => [],

    'max_age' => 3600,

    'supports_credentials' => false,
];
