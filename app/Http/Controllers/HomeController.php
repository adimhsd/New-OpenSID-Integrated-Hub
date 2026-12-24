<?php

namespace App\Http\Controllers;

use App\Models\Agenda;
use App\Models\Article;
use App\Models\Dusun;
use App\Models\Family;
use App\Models\GalleryItem;
use App\Models\Product;
use App\Models\PublicDocument;
use App\Models\Resident;
use App\Models\Rt;
use App\Models\Rw;
use App\Models\VillageOfficial;
use App\Models\VillageProfile;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(): Response
    {
        $village = VillageProfile::current();
        $siteName = $village->sebutan_desa.' '.$village->nama_desa;

        $latestArticles = Article::query()
            ->published()
            ->with('category:id,name,slug')
            ->orderByDesc('is_featured')
            ->orderByDesc('published_at')
            ->limit(4)
            ->get(['id', 'category_id', 'title', 'slug', 'excerpt', 'cover_path', 'is_featured', 'published_at', 'views_count']);

        $upcomingAgendas = Agenda::query()
            ->published()
            ->where('start_at', '>=', now()->startOfDay())
            ->orderBy('start_at')
            ->limit(3)
            ->get(['id', 'title', 'location', 'organizer', 'start_at', 'end_at']);

        $officials = VillageOfficial::query()
            ->active()
            ->where('unit', 'pemerintah_desa')
            ->orderBy('urut')
            ->orderBy('id')
            ->limit(4)
            ->get(['id', 'name', 'jabatan', 'photo_path']);

        $latestGallery = GalleryItem::query()
            ->published()
            ->orderByDesc('event_date')
            ->orderByDesc('id')
            ->limit(4)
            ->get(['id', 'title', 'album', 'image_path', 'event_date']);

        $featuredProducts = Product::query()
            ->publiclyVisible()
            ->with(['businessUnit:id,name,slug,type,dusun_id', 'businessUnit.dusun:id,nama', 'category:id,name,slug', 'images'])
            ->orderByDesc('is_featured')
            ->orderByDesc('id')
            ->limit(6)
            ->get();

        return Inertia::render('Home', [
            'profile' => $village,
            'stats' => [
                'dusun' => Dusun::query()->count(),
                'rw' => Rw::query()->count(),
                'rt' => Rt::query()->count(),
                'officials' => VillageOfficial::query()->active()->count(),
                'articles' => Article::query()->published()->count(),
                'documents' => PublicDocument::query()->where('is_published', true)->where('ppid_category', '!=', 'dikecualikan')->count(),
                'residents' => Resident::query()->alive()->count(),
                'families' => Family::query()->where('is_active', true)->count(),
            ],
            'dusuns' => Dusun::query()
                ->withCount(['rws', 'rts'])
                ->orderBy('urut')
                ->orderBy('nama')
                ->get(['id', 'nama', 'kepala_dusun_nama', 'urut']),
            'latestArticles' => $latestArticles,
            'upcomingAgendas' => $upcomingAgendas,
            'officials' => $officials,
            'latestGallery' => $latestGallery,
            'featuredProducts' => $featuredProducts,
            'heroSlides' => $village->activeHeroSlides(),
        ])->withViewData([
            'seo' => [
                'title' => config('app.name', 'OpenSID Integrated Hub').' | '.$siteName,
                'description' => $village->tentang_desa ?: 'Portal resmi pemerintahan, layanan masyarakat, Pasar UMKM, BUMDes, dan Koperasi Desa Merah Putih '.$siteName,
                'image' => $village->logo_url,
                'url' => route('home'),
                'type' => 'website',
            ],
        ]);
    }

    public function manifest(): JsonResponse
    {
        $village = VillageProfile::current();
        $siteName = trim($village->sebutan_desa.' '.$village->nama_desa);

        return response()->json([
            'id' => '/',
            'name' => $siteName,
            'short_name' => $siteName,
            'description' => $village->tentang_desa ?: "Portal Pemerintahan {$siteName}, Sistem Informasi Desa (SID), Pasar UMKM, BUMDes, dan Koperasi Desa Merah Putih.",
            'lang' => 'id-ID',
            'start_url' => '/',
            'scope' => '/',
            'display' => 'standalone',
            'orientation' => 'portrait-primary',
            'background_color' => '#FFFFFF',
            'theme_color' => '#1E40AF',
            'icons' => [
                [
                    'src' => '/icons/icon-192.png',
                    'sizes' => '192x192',
                    'type' => 'image/png',
                    'purpose' => 'any',
                ],
                [
                    'src' => '/icons/icon-512.png',
                    'sizes' => '512x512',
                    'type' => 'image/png',
                    'purpose' => 'any',
                ],
                [
                    'src' => '/icons/icon-maskable-512.png',
                    'sizes' => '512x512',
                    'type' => 'image/png',
                    'purpose' => 'maskable',
                ],
            ],
        ], 200, [
            'Content-Type' => 'application/manifest+json; charset=utf-8',
            'Cache-Control' => 'public, max-age=300',
        ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    }
}
