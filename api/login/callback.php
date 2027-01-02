<?php
require __DIR__ . '/common.php';

$oauth = $_SESSION['oauth'] ?? null;
$state = $_GET['state'] ?? '';

if ($oauth === null || !is_string($state) || !hash_equals($oauth['state'], $state))
{
    http_response_code(400);
    exit('Invalid or expired login request');
}
unset($_SESSION['oauth']);

// The reason is logged and shown to the user to help find configuration problems
function loginFailed(string $server, string $reason): void
{
    error_log('OAuth login failed on ' . $server . ': ' . $reason);
    // Don't show server file paths to the user
    $reason = preg_replace('/;\s*\[file\].*$/s', '', $reason);
    $_SESSION['loginError'] = substr(preg_replace('/[^\x20-\x7E]+/', ' ', $reason), 0, 200);
}

$code = $_GET['code'] ?? '';
// No code means the authorization was refused or failed
if (is_string($code) && $code !== '')
{
    $step = 'token';
    try
    {
        $provider = createProvider(getServers()[$oauth['server']]);
        $provider->setPkceCode($oauth['pkce']);
        $token = $provider->getAccessToken('authorization_code', ['code' => $code]);
        $step = 'profile';
        $me = $provider->getResourceOwner($token)->toArray();

        if (empty($me['id']) || empty($me['name']))
        {
            // Invision reports API errors with errorCode and errorMessage
            throw new UnexpectedValueException('Unexpected profile response '
                . ($me['errorCode'] ?? '') . ' ' . ($me['errorMessage'] ?? ''));
        }

        session_regenerate_id(true);
        $_SESSION['token'] = $token->jsonSerialize();
        $_SESSION['user'] = [
            'server'    => $oauth['server'],
            'id'        => $me['id'],
            'name'      => $me['name'],
            'avatarUrl' => $me['photoUrl'] ?? null,
        ];
    }
    catch (Exception $e)
    {
        loginFailed($oauth['server'], $step . ': ' . $e->getMessage());
    }
}
else if (($_GET['error'] ?? '') !== 'access_denied')
{
    $error = $_GET['error'] ?? 'no code';
    loginFailed($oauth['server'], 'authorize: ' . (is_string($error) ? $error : 'invalid error'));
}

header('Location: ../../' . $oauth['app'] . '/' . ($oauth['hash'] !== '' ? '#' . $oauth['hash'] : ''));
