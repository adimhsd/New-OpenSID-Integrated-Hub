<?php

namespace Tests\Feature;

use App\Models\Article;
use App\Models\CitizenComplaint;
use App\Models\PublicDocument;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class Milestone2PortalCmsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public_uploads');
        Storage::fake('local');
        $this->seed(DatabaseSeeder::class);
    }

    public function test_all_public_portal_pages_return_ok(): void
    {
        $routes = ['/', '/profil', '/pemerintahan', '/berita', '/agenda', '/galeri', '/informasi-publik', '/pengaduan'];
        foreach ($routes as $uri) {
            $this->get($uri)->assertOk();
        }
    }

    public function test_profile_page_shares_active_head_official_photo(): void
    {
        $head = \App\Models\VillageOfficial::query()
            ->where('signing_role', 'kades')
            ->firstOrFail();
        $head->update(['photo_path' => 'perangkat/kades-test.webp']);

        $this->get('/profil')
            ->assertOk()
            ->assertInertia(fn (\Inertia\Testing\AssertableInertia $page) => $page
                ->component('Public/Profile')
                ->where('headOfficial.id', $head->id)
                ->where('headOfficial.photo_url', Storage::disk('public_uploads')->url('perangkat/kades-test.webp')));
    }

    public function test_article_detail_renders_opengraph_and_increments_views_while_draft_is_404(): void
    {
        $published = Article::query()->published()->firstOrFail();
        $initialViews = $published->views_count;

        $response = $this->get("/berita/{$published->slug}");
        $response->assertOk();
        $response->assertSee('<meta property="og:type" content="article">', false);
        $response->assertSee(e($published->title), false);
        $this->assertSame($initialViews + 1, $published->fresh()->views_count);

        $draft = Article::query()->create([
            'title' => 'Berita Draft Rahasia',
            'slug' => 'berita-draft-rahasia',
            'content' => 'Konten draft belum terbit.',
            'is_published' => false,
        ]);

        $this->get("/berita/{$draft->slug}")->assertNotFound();
    }

    public function test_ppid_document_access_control_protects_dikecualikan_and_drafts(): void
    {
        $publicDoc = PublicDocument::query()
            ->where('is_published', true)
            ->where('ppid_category', '!=', 'dikecualikan')
            ->firstOrFail();
        $internalDoc = PublicDocument::query()
            ->where('ppid_category', 'dikecualikan')
            ->firstOrFail();

        $this->get('/informasi-publik')
            ->assertOk()
            ->assertSee($publicDoc->title, false)
            ->assertDontSee($internalDoc->title, false);

        $initialDownloads = $publicDoc->downloads_count;
        $this->get("/informasi-publik/{$publicDoc->id}/unduh")->assertOk();
        $this->assertSame($initialDownloads + 1, $publicDoc->fresh()->downloads_count);

        // Guest dan non-admin TIDAK boleh mengunduh dokumen dikecualikan
        $this->get("/informasi-publik/{$internalDoc->id}/unduh")->assertNotFound();

        $umkmOwner = User::query()->where('username', 'pelapak1')->firstOrFail();
        $this->actingAs($umkmOwner)
            ->get("/informasi-publik/{$internalDoc->id}/unduh")
            ->assertNotFound();

        // Admin desa boleh mengunduh dokumen internal
        $admin = User::query()->where('username', 'admindesa')->firstOrFail();
        $this->actingAs($admin)
            ->get("/informasi-publik/{$internalDoc->id}/unduh")
            ->assertOk();
    }

    public function test_citizen_complaint_submission_and_privacy_masking(): void
    {
        $nik = '3208101234567890';
        $phone = '081999888777';

        $response = $this->post('/pengaduan', [
            'reporter_name' => 'Warga Rahasia',
            'reporter_nik' => $nik,
            'reporter_phone' => $phone,
            'is_anonymous' => true,
            'category' => 'Pelayanan Umum',
            'subject' => 'Uji Pengaduan Privasi',
            'message' => 'Ini adalah pesan pengaduan warga minimal lima belas karakter.',
            'location' => 'Dusun Manis',
        ]);

        $complaint = CitizenComplaint::query()->where('subject', 'Uji Pengaduan Privasi')->firstOrFail();
        $response->assertRedirect(route('portal.complaints', ['tiket' => $complaint->ticket_code]));
        $this->assertSame('waiting', $complaint->status);
        $this->assertFalse($complaint->is_public);

        // Tracking publik tidak boleh membocorkan NIK maupun nomor HP
        $trackResponse = $this->get('/pengaduan?tiket='.$complaint->ticket_code);
        $trackResponse->assertOk();
        $trackResponse->assertSee($complaint->ticket_code, false);
        $trackResponse->assertSee('Warga (Anonim)', false);
        $trackResponse->assertDontSee($nik, false);
        $trackResponse->assertDontSee($phone, false);

        // Admin dapat menindaklanjuti & mempublikasikan
        $admin = User::query()->where('username', 'admindesa')->firstOrFail();
        $this->actingAs($admin)
            ->put("/admin/pengaduan/{$complaint->id}", [
                'status' => 'resolved',
                'admin_response' => 'Sudah ditangani oleh perangkat desa.',
                'is_public' => true,
            ])
            ->assertSessionHas('success');

        $complaint->refresh();
        $this->assertSame('resolved', $complaint->status);
        $this->assertTrue($complaint->is_public);

        // Setelah dipublikasikan pun, NIK & HP tetap tidak boleh muncul di halaman publik
        $this->get('/pengaduan')
            ->assertOk()
            ->assertSee('Uji Pengaduan Privasi', false)
            ->assertSee('Warga (Anonim)', false)
            ->assertDontSee($nik, false)
            ->assertDontSee($phone, false);
    }

    public function test_admin_cms_rbac_and_crud_operations(): void
    {
        $umkmOwner = User::query()->where('username', 'pelapak1')->firstOrFail();
        foreach (['/admin/perangkat-desa', '/admin/berita', '/admin/agenda', '/admin/galeri', '/admin/dokumen', '/admin/pengaduan'] as $url) {
            $this->actingAs($umkmOwner)->get($url)->assertForbidden();
        }

        $admin = User::query()->where('username', 'admindesa')->firstOrFail();

        $this->actingAs($admin)->post('/admin/perangkat-desa', [
            'name' => 'Test Perangkat',
            'jabatan' => 'Kasi Kesejahteraan',
            'unit' => 'pemerintah_desa',
            'signing_role' => 'ub',
            'is_active' => true,
        ])->assertSessionHas('success');
        $this->assertDatabaseHas('village_officials', ['name' => 'Test Perangkat']);

        $this->actingAs($admin)->post('/admin/berita', [
            'title' => 'Berita Uji Coba M2',
            'content' => 'Isi berita uji coba yang cukup panjang untuk validasi.',
            'is_published' => true,
            'is_featured' => false,
        ])->assertSessionHas('success');
        $this->assertDatabaseHas('articles', ['slug' => 'berita-uji-coba-m2']);

        $this->actingAs($admin)->post('/admin/agenda', [
            'title' => 'Agenda Uji Coba',
            'start_at' => now()->addDays(3)->format('Y-m-d\TH:i'),
            'is_published' => true,
        ])->assertSessionHas('success');
        $this->assertDatabaseHas('agendas', ['title' => 'Agenda Uji Coba']);

        $this->actingAs($admin)->post('/admin/galeri', [
            'title' => 'Foto Uji Coba',
            'album' => 'Kegiatan',
            'is_published' => true,
            'image' => UploadedFile::fake()->create('kegiatan.jpg', 100, 'image/jpeg'),
        ])->assertSessionHas('success');
        $this->assertDatabaseHas('gallery_items', ['title' => 'Foto Uji Coba']);

        $this->actingAs($admin)->post('/admin/dokumen', [
            'title' => 'Dokumen Uji Coba',
            'ppid_category' => 'berkala',
            'document_type' => 'perdes',
            'year' => (int) now()->year,
            'is_published' => true,
            'file' => UploadedFile::fake()->create('perdes.pdf', 50, 'application/pdf'),
        ])->assertSessionHas('success');
        $this->assertDatabaseHas('public_documents', ['title' => 'Dokumen Uji Coba']);
    }
}
