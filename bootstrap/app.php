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
                    $props = ['status' => $status];

                    // Route 404 yang tidak cocok tidak melewati middleware Inertia, jadi isi shared props minimal secara aman.
                    if (! array_key_exists('village', \Inertia\Inertia::getShared())) {
                        $village = \App\Models\VillageProfile::current();
                        $user = $request->hasSession() ? $request->user() : null;
                        $props['appName'] = config('app.name', 'OpenSID Integrated Hub');
                        $props['auth'] = [
                            'user' => $user ? [
                                'id' => $user->id,
                                'name' => $user->name,
                                'username' => $user->username,
                                'email' => $user->email,
                                'phone' => $user->phone,
                                'is_active' => $user->is_active,
                                'roles' => $user->getRoleNames()->values()->all(),
                                'role_label' => $user->primaryRole()?->label() ?? 'Pengguna',
                                'dashboard_url' => $user->dashboardUrl(),
                            ] : null,
                        ];
                        $props['village'] = [
                            'nama_desa' => $village->nama_desa,
                            'sebutan_desa' => $village->sebutan_desa,
                            'sebutan_kepala_desa' => $village->sebutan_kepala_desa,
                            'sebutan_wilayah_dusun' => $village->sebutan_wilayah_dusun,
                            'nama_kecamatan' => $village->nama_kecamatan,
                            'nama_kabupaten' => $village->nama_kabupaten,
                            'nama_provinsi' => $village->nama_provinsi,
                            'alamat_kantor' => $village->alamat_kantor,
                            'email_desa' => $village->email_desa,
                            'telepon_desa' => $village->telepon_desa,
                            'whatsapp_desa' => $village->whatsapp_desa,
                            'logo_url' => $village->logo_url,
                        ];
                        $props['flash'] = ['success' => null, 'error' => null];
                    }

                    return \Inertia\Inertia::render('Error', $props)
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
