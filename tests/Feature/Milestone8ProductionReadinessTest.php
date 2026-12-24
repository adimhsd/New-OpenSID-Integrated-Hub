<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\ArticleCategory;
use App\Models\BusinessUnit;
use App\Models\LetterType;
use App\Models\ProductCategory;
use App\Models\Resident;
use App\Models\User;
use App\Models\VillageProfile;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\ProductionBootstrapSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class Milestone8ProductionReadinessTest extends TestCase
{
    use RefreshDatabase;

    public function test_production_bootstrap_seeder_is_idempotent_and_creates_zero_fake_residents(): void
    {
        $this->seed(ProductionBootstrapSeeder::class);
        $this->seed(ProductionBootstrapSeeder::class);

        $this->assertSame(count(UserRole::cases()), Role::query()->count());
        $this->assertSame(1, VillageProfile::query()->count());
        $this->assertSame(4, LetterType::query()->count());
        $this->assertGreaterThanOrEqual(4, ArticleCategory::query()->count());
        $this->assertGreaterThanOrEqual(5, ProductCategory::query()->count());
        $this->assertSame(1, BusinessUnit::query()->where('type', 'bumdes')->count());
        $this->assertSame(1, BusinessUnit::query()->where('type', 'kdmp')->count());
        $this->assertSame(1, User::role(UserRole::SUPER_ADMIN->value)->count());
        $this->assertSame(0, Resident::query()->count());
    }

    public function test_multi_village_dynamic_titles_and_zero_hardcoded_babakanmulya_in_ui_or_controllers(): void
    {
        $this->seed(DatabaseSeeder::class);
        $profile = VillageProfile::query()->firstOrFail();
        $profile->update(['nama_desa' => 'Sukamaju']);
        VillageProfile::clearCache();

        foreach ([
            '/',
            '/profil',
            '/berita',
            '/statistik',
            '/apbdes',
            '/pembangunan',
            '/informasi-publik',
            '/pengaduan',
            '/layanan-mandiri',
            '/login',
            '/verifikasi-surat/invalid',
        ] as $url) {
            $this->get($url)->assertOk()->assertSee('Sukamaju', false);
        }

        // Pastikan tidak ada lagi nama desa hardcoded pada controller maupun halaman React
        $hits = [];
        foreach ([base_path('app/Http'), base_path('resources/js')] as $dir) {
            $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir));
            foreach ($it as $file) {
                if (! $file->isFile()) {
                    continue;
                }
                if (! in_array($file->getExtension(), ['php', 'tsx', 'ts'], true)) {
                    continue;
                }
                $content = file_get_contents($file->getPathname());
                if ($content !== false && str_contains($content, 'Babakanmulya')) {
                    $hits[] = str_replace(base_path().'/', '', $file->getPathname());
                }
            }
        }

        $this->assertSame([], $hits, 'Masih ada nama desa hardcoded: '.implode(', ', $hits));
    }

    public function test_production_check_command_and_open_source_cpanel_artifacts_exist(): void
    {
        $this->artisan('desa:check-production')->assertSuccessful();

        foreach ([
            'LICENSE',
            'SECURITY.md',
            'CONTRIBUTING.md',
            '.env.production.example',
            'public/.htaccess',
            'public/uploads/.htaccess',
            'deploy/cpanel/public_html.index.php',
            'deploy/cpanel/backup-desa.sh',
            'scripts/package-cpanel.sh',
            'docs/DEPLOYMENT_CPANEL_CLOUDFLARE.md',
            'docs/images/opensid-integrated-hub.jpg',
            'public/favicon.ico',
            'public/favicon.png',
            'public/apple-touch-icon.png',
            'public/icons/icon-192.png',
            'public/icons/icon-512.png',
            'public/icons/icon-maskable-512.png',
            'public/sw.js',
            'public/offline.html',
        ] as $path) {
            $this->assertFileExists(base_path($path), "Berkas wajib tidak ditemukan: {$path}");
        }

        $this->seed(DatabaseSeeder::class);
        VillageProfile::query()->firstOrFail()->update(['logo_path' => 'desa/custom-logo.webp']);
        VillageProfile::clearCache();

        $this->get('/')
            ->assertOk()
            ->assertSee('<title inertia>OpenSID Integrated Hub | Desa Babakanmulya</title>', false)
            ->assertSee('<link rel="manifest" href="/manifest.json">', false)
            ->assertSee('<meta name="application-name" content="Desa Babakanmulya">', false)
            ->assertSee('favicon.ico', false)
            ->assertSee('<link rel="icon" type="image/png" sizes="64x64" href="'.asset('favicon.png').'">', false)
            ->assertSee('<link rel="apple-touch-icon" sizes="180x180" href="'.asset('apple-touch-icon.png').'">', false)
            ->assertSee('<meta name="apple-mobile-web-app-title" content="Desa Babakanmulya">', false);

        $manifestRes = $this->get('/manifest.json')->assertOk();
        $this->assertStringStartsWith('application/manifest+json', (string) $manifestRes->headers->get('Content-Type'));
        $manifestRes
            ->assertJsonPath('name', 'Desa Babakanmulya')
            ->assertJsonPath('short_name', 'Desa Babakanmulya')
            ->assertJsonPath('display', 'standalone')
            ->assertJsonPath('icons.0.src', '/icons/icon-192.png');

        VillageProfile::query()->firstOrFail()->update(['nama_desa' => 'Sukaraja']);
        VillageProfile::clearCache();

        $this->get('/manifest.json')
            ->assertOk()
            ->assertJsonPath('name', 'Desa Sukaraja')
            ->assertJsonPath('short_name', 'Desa Sukaraja')
            ->assertJsonPath('icons.0.src', '/icons/icon-192.png');
    }
}
