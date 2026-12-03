<?php
// Kun lokal utvikling:  php -S localhost:8091 admin/dev-router.php   (fra repo-roten)
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if (preg_match('#^/admin/assets/[\w.-]+$#', $path) && is_file(__DIR__ . substr($path, 6))) return false;
if ($path === '/admin') { header('Location: /admin/'); exit; }
if (!str_starts_with($path, '/admin/')) { http_response_code(404); echo 'Kun /admin kjøres lokalt.'; exit; }
require __DIR__ . '/index.php';
