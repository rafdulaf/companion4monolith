<?php
require __DIR__ . '/common.php';

header('Content-Type: application/json');

// Called at each application start: restarts the lifetime, so the session only expires after inactivity
if (isset($_SESSION['user']))
{
    $cookie = session_get_cookie_params();
    $cookie['expires'] = time() + $cookie['lifetime'];
    unset($cookie['lifetime']);
    setcookie(session_name(), session_id(), $cookie);
}

$response = [
    'user'       => $_SESSION['user'] ?? null,
    'loginError' => $_SESSION['loginError'] ?? false,
];
unset($_SESSION['loginError']);

echo json_encode($response);
