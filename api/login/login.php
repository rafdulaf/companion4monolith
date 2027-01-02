<?php
require __DIR__ . '/common.php';

$servers = getServers();
$server = $_GET['server'] ?? '';
$app = $_GET['app'] ?? '';
$hash = $_GET['hash'] ?? '';

if (!is_string($server) || !isset($servers[$server]) || !in_array($app, APPLICATIONS, true))
{
    http_response_code(400);
    exit('Bad request');
}

$provider = createProvider($servers[$server]);
$url = $provider->getAuthorizationUrl();

$_SESSION['oauth'] = [
    'server' => $server,
    'app'    => $app,
    // Page of the application to come back to
    'hash'   => is_string($hash) && preg_match('~^[\w\-/.:]{1,200}$~', $hash) ? $hash : '',
    'state'  => $provider->getState(),
    'pkce'   => $provider->getPkceCode(),
];

header('Location: ' . $url);
