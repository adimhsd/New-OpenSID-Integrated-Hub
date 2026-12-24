<?php

namespace App\Http\Middleware;

use App\Models\VillageProfile;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $village = VillageProfile::current();

        return [
            ...parent::share($request),
            'appName' => config('app.name', 'OpenSID Integrated Hub'),
            'auth' => [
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
            ],
            'village' => [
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
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}
