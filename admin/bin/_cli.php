<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require __DIR__ . '/../src/bootstrap.php';
function out(string $s): void { fwrite(STDOUT, $s . PHP_EOL); }
function fail(string $s): never { fwrite(STDERR, $s . PHP_EOL); exit(1); }
function arg(string $name, ?string $default = null): ?string
{
    foreach ($GLOBALS['argv'] as $a) if (str_starts_with($a, "--$name=")) return substr($a, strlen($name) + 3);
    return $default;
}
