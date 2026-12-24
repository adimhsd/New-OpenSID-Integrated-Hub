<?php

namespace App\Http\Controllers;

use App\Models\Dusun;
use App\Models\Rt;
use App\Models\Rw;
use App\Models\VillageProfile;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(): Response
    {
        $village = VillageProfile::current();
        $siteName = $village->sebutan_desa.' '.$village->nama_desa;

        return Inertia::render('Home', [
            'profile' => $village,
            'stats' => [
                'dusun' => Dusun::query()->count(),
                'rw' => Rw::query()->count(),
                'rt' => Rt::query()->count(),
            ],
            'dusuns' => Dusun::query()
                ->withCount(['rws', 'rts'])
                ->orderBy('urut')
                ->orderBy('nama')
                ->get(['id', 'nama', 'kepala_dusun_nama', 'urut']),
        ])->withViewData([
            'seo' => [
                'title' => $siteName.' — Portal Resmi Pemerintahan & Ekonomi Desa',
                'description' => $village->tentang_desa ?: 'Portal resmi pemerintahan, layanan masyarakat, Pasar UMKM, BUMDes, dan Koperasi Desa Merah Putih '.$siteName,
                'image' => $village->logo_url,
                'url' => route('home'),
                'type' => 'website',
            ],
        ]);
    }
}
