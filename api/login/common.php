<?php
require __DIR__ . '/../vendor/autoload.php';

use League\OAuth2\Client\Provider\GenericProvider;

const APPLICATIONS = ['Conan', 'Batman'];
const SESSION_LIFETIME = 90 * 24 * 3600;
// Outside of the served folder, and not shared with other PHP applications that could purge it
define('SESSION_PATH', dirname(__DIR__, 3) . '/companion-sessions');

if (!is_dir(SESSION_PATH))
{
    mkdir(SESSION_PATH, 0700, true);
}
session_save_path(SESSION_PATH);
ini_set('session.gc_maxlifetime', (string) SESSION_LIFETIME);
ini_set('session.use_strict_mode', '1');
session_name('companion');
session_set_cookie_params([
    'lifetime' => SESSION_LIFETIME,
    'path'     => '/',
    'secure'   => true,
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_start();

function getServers(): array
{
    return require __DIR__ . '/../.env/config.php';
}

function createProvider(array $server): GenericProvider
{
    return new GenericProvider([
        'clientId'                => $server['client_id'],
        'clientSecret'            => $server['client_secret'],
        'redirectUri'             => $server['redirect_uri'],
        'urlAuthorize'            => $server['authorize_url'],
        'urlAccessToken'          => $server['token_url'],
        'urlResourceOwnerDetails' => $server['me_url'],
        'scopes'                  => [$server['scope']],
        'pkceMethod'              => GenericProvider::PKCE_METHOD_S256,
        'timeout'                 => 15,
    ]);
}
