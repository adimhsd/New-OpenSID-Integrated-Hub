<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\BusinessUnit;
use App\Models\CitizenComplaint;
use App\Models\Dusun;
use App\Models\Family;
use App\Models\Product;
use App\Models\PublicDocument;
use App\Models\Resident;
use App\Models\Rt;
use App\Models\Rw;
use App\Models\User;
use App\Models\VillageOfficial;
use App\Models\VillageProfile;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $village = VillageProfile::current();

        $roleCounts = collect(UserRole::cases())->map(fn (UserRole $role) => [
            'role' => $role->value,
            'label' => $role->label(),
            'count' => User::role($role->value)->count(),
        ])->all();

        $checklist = [
            ['label' => 'Identitas & Kode Desa', 'done' => filled($village->kode_desa) && filled($village->nama_kepala_desa)],
            ['label' => 'Alamat & Kontak Kantor Desa', 'done' => filled($village->alamat_kantor) && filled($village->whatsapp_desa)],
            ['label' => 'Visi & Misi Desa', 'done' => filled($village->visi) && filled($village->misi)],
            ['label' => 'Logo Resmi Desa', 'done' => filled($village->logo_path)],
            ['label' => 'Struktur Wilayah (Dusun/RW/RT)', 'done' => Dusun::query()->exists() && Rw::query()->exists() && Rt::query()->exists()],
        ];

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'dusun' => Dusun::query()->count(),
                'rw' => Rw::query()->count(),
                'rt' => Rt::query()->count(),
                'users' => User::query()->count(),
                'active_users' => User::query()->where('is_active', true)->count(),
                'officials' => VillageOfficial::query()->active()->count(),
                'articles' => Article::query()->published()->count(),
                'documents' => PublicDocument::query()->where('is_published', true)->where('ppid_category', '!=', 'dikecualikan')->count(),
                'pending_complaints' => CitizenComplaint::query()->whereIn('status', ['waiting', 'processing'])->count(),
                'pending_umkm' => BusinessUnit::query()->where('type', 'umkm')->where('verification_status', 'pending')->count(),
                'pending_products' => Product::query()->where('approval_status', 'pending')->count(),
                'residents' => Resident::query()->alive()->count(),
                'families' => Family::query()->where('is_active', true)->count(),
            ],
            'roleCounts' => $roleCounts,
            'checklist' => $checklist,
        ]);
    }
}
