<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return tap(Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->trustProxies(at: '*');

        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
        ]);

        $middleware->alias([
            'active' => \App\Http\Middleware\EnsureUserIsActive::class,
            'role' => \Spatie\Permission\Middleware\RoleMiddleware::class,
            'permission' => \Spatie\Permission\Middleware\PermissionMiddleware::class,
            'role_or_permission' => \Spatie\Permission\Middleware\RoleOrPermissionMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        $exceptions->respond(function (\Symfony\Component\HttpFoundation\Response $response, \Throwable $e, Request $request) {
            if ($request->is('api/*') || $request->expectsJson()) {
                return $response;
            }

            $status = $response->getStatusCode();

            if ($status === 419) {
                return back()->with('error', 'Sesi formulir telah kedaluwarsa. Silakan muat ulang dan coba lagi.');
            }

            if (
                in_array($status, [403, 404, 500, 503], true)
                && (! app()->environment(['local', 'testing']) || in_array($status, [403, 404], true))
            ) {
                try {
                    return \Inertia\Inertia::render('Error', ['status' => $status])
                        ->toResponse($request)
                        ->setStatusCode($status);
                } catch (\Throwable) {
                    return $response;
                }
            }

            return $response;
        });
    })->create(), function (Application $app): void {
        $customPublic = $_ENV['PUBLIC_HTML_PATH'] ?? $_SERVER['PUBLIC_HTML_PATH'] ?? getenv('PUBLIC_HTML_PATH');
        if (is_string($customPublic) && $customPublic !== '' && is_dir($customPublic)) {
            $app->usePublicPath($customPublic);
        }
    });
