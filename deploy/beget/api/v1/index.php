<?php
/**
 * GND / ГАНИМЕД node proxy — single-file PHP front controller for shared
 * hosting (Beget). The GND node does NOT send CORS headers, so browser
 * requests must go through this same-origin proxy.
 *
 * Deploy: upload this file + .htaccess to  public_html/api/v1/
 * Frontend: NEXT_PUBLIC_API_BASE=/api/v1  (relative — same origin)
 *
 * SECURITY: only the PUBLIC GET allowlist below is reachable. Admin,
 * key-gated and mutating endpoints are structurally blocked. No auth
 * headers are ever forwarded.
 */

declare(strict_types=1);

const NODE_BASE = 'https://main-node.gnd-net.com/api/v1';
const UPSTREAM_PREFIX = '/api/v1';

/** Public allowlist — upstream paths WITHOUT the /api/v1 prefix. */
const PUBLIC_ALLOW = [
    '#^/health$#', '#^/metrics$#', '#^/metrics/transactions$#', '#^/metrics/fees$#',
    '#^/fees$#', '#^/alerts$#', '#^/block/latest$#', '#^/block/\d+$#',
    '#^/transaction/[a-fA-F0-9]+$#', '#^/transactions$#', '#^/transactions/list$#',
    '#^/mempool$#', '#^/wallet/[^/]+/balance$#', '#^/coin/[^/]+/balance/[^/]+$#',
    '#^/coin/[^/]+/supply$#', '#^/contract/[^/]+$#', '#^/contract/[^/]+/view$#',
    '#^/contract/[^/]+/state$#', '#^/state/account/[^/]+$#',
    '#^/state/account/[^/]+/block/[^/]+$#', '#^/state/contract/[^/]+/storage$#',
    '#^/token/[^/]+/balance/[^/]+$#',
];

/* ---------------- routing ---------------- */

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    http_response_code(405);
    header('Content-Type: application/json');
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
    exit;
}

$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$pos = strpos($uri, UPSTREAM_PREFIX);
$upstream = $pos === false ? '/' : substr($uri, $pos + strlen(UPSTREAM_PREFIX));
$upstream = '/' . ltrim($upstream, '/');
if ($upstream === '/') {
    $upstream = '/health';
}

$allowed = false;
foreach (PUBLIC_ALLOW as $re) {
    if (preg_match($re, $upstream)) { $allowed = true; break; }
}
if (! $allowed || str_starts_with($upstream, '/admin')) {
    http_response_code(404);
    header('Content-Type: application/json');
    echo json_encode(['success' => false, 'error' => 'Endpoint not available in the public explorer: ' . $upstream]);
    exit;
}

$query = $_SERVER['QUERY_STRING'] ?? '';
$url = NODE_BASE . $upstream . ($query !== '' ? '?' . $query : '');

/* ---------------- tiny file cache ---------------- */

function cacheDir(): string
{
    $dir = dirname(__DIR__, 3) . '/cache-gnd'; // <home>/cache-gnd — outside public_html
    if (! is_dir($dir) && ! @mkdir($dir, 0755, true) && ! is_dir($dir)) {
        $dir = sys_get_temp_dir() . '/gnd-cache';
        @mkdir($dir, 0755, true);
    }
    return $dir;
}

function ttlFor(string $path): int
{
    if ($path === '/health' || str_starts_with($path, '/metrics') || $path === '/fees') return 10;
    if ($path === '/mempool' || str_starts_with($path, '/transactions')) return 8;
    if ($path === '/block/latest') return 8;
    if (preg_match('#^/block/\d+$#', $path) || str_starts_with($path, '/transaction/')) return 20;
    if (str_starts_with($path, '/contract/') || str_starts_with($path, '/token/')) return 30;
    if (str_starts_with($path, '/wallet/') || str_starts_with($path, '/coin/') || str_starts_with($path, '/state/')) return 20;
    if ($path === '/alerts') return 30;
    return 15;
}

$cacheFile = cacheDir() . '/' . md5($url) . '.json';
$ttl = ttlFor($upstream);
if (is_file($cacheFile) && (time() - filemtime($cacheFile)) < $ttl) {
    header('Content-Type: application/json; charset=utf-8');
    header('X-GND-Cache: hit');
    readfile($cacheFile);
    exit;
}

/* ---------------- upstream fetch ---------------- */

$ch = curl_init($url);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 12,
    CURLOPT_CONNECTTIMEOUT => 5,
    CURLOPT_HTTPHEADER => ['Accept: application/json'],
    CURLOPT_FOLLOWLOCATION => false,
]);
$body = curl_exec($ch);
$errno = curl_errno($ch);
$status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
curl_close($ch);

if ($body === false || $errno !== 0) {
    $payload = json_encode(['success' => false, 'error' => 'Node unreachable', 'code' => 502]);
    // cache errors briefly to avoid hammering a dead node
    @file_put_contents($cacheFile, $payload, LOCK_EX);
    @touch($cacheFile, time() - $ttl + 60);
    http_response_code(502);
    header('Content-Type: application/json; charset=utf-8');
    echo $payload;
    exit;
}

// Only cache well-formed JSON envelopes.
$decoded = json_decode($body);
$ok = is_object($decoded) && isset($decoded->success) && $decoded->success === true;
if ($ok || $status === 200) {
    @file_put_contents($cacheFile, $body, LOCK_EX);
} else {
    // soft-fail cache for 60s
    @file_put_contents($cacheFile, $body, LOCK_EX);
    @touch($cacheFile, time() - $ttl + 60);
}

http_response_code($status >= 400 ? $status : 200);
header('Content-Type: application/json; charset=utf-8');
header('X-GND-Cache: miss');
echo $body;
