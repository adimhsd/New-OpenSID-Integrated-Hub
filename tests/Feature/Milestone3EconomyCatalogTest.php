<?php

namespace Tests\Feature;

use App\Models\BusinessUnit;
use App\Models\Product;
use App\Models\User;
use App\Support\WhatsAppLink;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class Milestone3EconomyCatalogTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public_uploads');
        $this->seed(DatabaseSeeder::class);
    }

    public function test_whatsapp_link_helper_normalizes_numbers_and_formats_rupiah(): void
    {
        $this->assertSame('628123456789', WhatsAppLink::normalizePhone('0812-3456-789'));
        $this->assertSame('628123456789', WhatsAppLink::normalizePhone('+62 812 3456 789'));
        $this->assertSame('Rp25.000', WhatsAppLink::formatRupiah(25000));
    }

    public function test_public_catalogs_isolate_channels_and_render_product_opengraph(): void
    {
        $this->get('/pasar-umkm')->assertOk()->assertSee('Opak Ketan Bakar Khas Babakanmulya', false)->assertDontSee('Paket Sembako Hemat Merah Putih', false);
        $this->get('/bumdes')->assertOk()->assertSee('Beras Organik Babakanmulya 5 Kg', false)->assertDontSee('Opak Ketan Bakar Khas Babakanmulya', false);
        $this->get('/kdmp')->assertOk()->assertSee('Paket Sembako Hemat Merah Putih', false)->assertDontSee('Beras Organik Babakanmulya 5 Kg', false);

        $umkmStore = BusinessUnit::query()->where('slug', 'opak-ketan-ibu-siti')->firstOrFail();
        $this->get("/pasar-umkm/toko/{$umkmStore->slug}")->assertOk()->assertSee('Opak Ketan Ibu Siti', false);

        $kdmpProduct = Product::query()->where('slug', 'paket-sembako-hemat-merah-putih')->firstOrFail();
        $this->get("/kdmp/produk/{$kdmpProduct->slug}")
            ->assertOk()
            ->assertSee('<meta property="og:type" content="product">', false)
            ->assertSee('Paket Sembako Hemat Merah Putih', false);

        // Isolasi kanal: produk KDMP TIDAK boleh diakses melalui prefix BUMDes atau Pasar UMKM
        $this->get("/bumdes/produk/{$kdmpProduct->slug}")->assertNotFound();
        $this->get("/pasar-umkm/produk/{$kdmpProduct->slug}")->assertNotFound();
    }

    public function test_whatsapp_order_redirect_increments_click_count_and_encodes_message(): void
    {
        $product = Product::query()->where('slug', 'opak-ketan-bakar-khas-babakanmulya')->firstOrFail();
        $initial = $product->wa_click_count;

        $response = $this->get("/pesan-wa/{$product->slug}");
        $response->assertRedirect();

        $location = (string) $response->headers->get('Location');
        $this->assertStringStartsWith('https://wa.me/6281200000005?text=', $location);
        $decoded = rawurldecode(explode('?text=', $location)[1] ?? '');
        $this->assertStringContainsString('Pasar UMKM Desa Babakanmulya', $decoded);
        $this->assertStringContainsString('Opak Ketan Bakar Khas Babakanmulya', $decoded);
        $this->assertStringContainsString('Rp25.000', $decoded);

        $this->assertSame($initial + 1, $product->fresh()->wa_click_count);
    }

    public function test_unverified_umkm_and_pending_products_are_hidden_from_public(): void
    {
        $pendingUnit = BusinessUnit::query()->where('verification_status', 'pending')->firstOrFail();
        $this->get("/pasar-umkm/toko/{$pendingUnit->slug}")->assertNotFound();

        $pendingProduct = Product::query()->create([
            'business_unit_id' => $pendingUnit->id,
            'name' => 'Kopi Belum Verifikasi',
            'slug' => 'kopi-belum-verifikasi',
            'price' => 35000,
            'unit' => 'pack',
            'availability_status' => 'available',
            'approval_status' => 'pending',
            'is_active' => true,
        ]);

        $this->get('/pasar-umkm')->assertOk()->assertDontSee('Kopi Belum Verifikasi', false);
        $this->get("/pasar-umkm/produk/{$pendingProduct->slug}")->assertNotFound();
        $this->get("/pesan-wa/{$pendingProduct->slug}")->assertNotFound();
    }

    public function test_self_service_umkm_registration_creates_pending_store_and_logs_in(): void
    {
        $response = $this->post('/pasar-umkm/daftar', [
            'name' => 'Rudi Hartono',
            'email' => 'rudi@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'business_name' => 'Keripik Pisang Kang Rudi',
            'whatsapp_number' => '081355667788',
            'social_media_url' => 'instagram.com/keripikkangrudi',
            'address' => 'RT 003 RW 001 Dusun Pon',
        ]);

        $response->assertRedirect('/pasar-umkm/kelola');
        $this->assertAuthenticated();
        $this->assertDatabaseHas('business_units', [
            'name' => 'Keripik Pisang Kang Rudi',
            'type' => 'umkm',
            'social_media_url' => 'https://instagram.com/keripikkangrudi',
            'verification_status' => 'pending',
        ]);

        $user = User::query()->where('email', 'rudi@example.com')->firstOrFail();
        $this->assertNotEmpty($user->username);

        $unit = BusinessUnit::query()->where('name', 'Keripik Pisang Kang Rudi')->firstOrFail();
        $this->assertSame('Instagram', $unit->social_media_label);

        $this->post('/logout');
        $this->assertGuest();

        $this->post('/login', [
            'login' => 'rudi@example.com',
            'password' => 'password123',
        ])->assertRedirect('/pasar-umkm/kelola');
        $this->assertAuthenticatedAs($user);
    }

    public function test_umkm_social_media_validation_and_profile_update(): void
    {
        $this->post('/pasar-umkm/daftar', [
            'name' => 'Uji XSS',
            'email' => 'ujixss@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'business_name' => 'Toko Tidak Valid',
            'whatsapp_number' => '081355667799',
            'social_media_url' => 'javascript:alert(1)',
        ])->assertSessionHasErrors('social_media_url');

        $pelapak = User::query()->where('username', 'pelapak1')->firstOrFail();
        $store = BusinessUnit::query()->where('owner_user_id', $pelapak->id)->firstOrFail();

        $this->actingAs($pelapak)->post('/pasar-umkm/kelola/profil', [
            'name' => $store->name,
            'whatsapp_number' => $store->whatsapp_number,
            'maps_url' => 'https://evil.example/pin',
        ])->assertSessionHasErrors('maps_url');

        $this->actingAs($pelapak)->post('/pasar-umkm/kelola/profil', [
            'name' => $store->name,
            'whatsapp_number' => $store->whatsapp_number,
            'social_media_url' => 'https://www.tiktok.com/@opakibusiti',
            'maps_url' => 'https://share.google/MbhsPdpW6w9GL9wz2',
        ])->assertSessionHasNoErrors()->assertSessionHas('success');

        $store->refresh();
        $this->assertSame('https://www.tiktok.com/@opakibusiti', $store->social_media_url);
        $this->assertSame('TikTok', $store->social_media_label);
        $this->assertSame('https://share.google/MbhsPdpW6w9GL9wz2', $store->maps_url);
        $this->assertSame('https://share.google/MbhsPdpW6w9GL9wz2', $store->maps_open_url);

        $this->get("/pasar-umkm/toko/{$store->slug}")
            ->assertOk()
            ->assertInertia(fn (\Inertia\Testing\AssertableInertia $page) => $page
                ->component('Public/Catalog/StoreShow')
                ->where('store.social_media_url', 'https://www.tiktok.com/@opakibusiti')
                ->where('store.social_media_label', 'TikTok')
                ->where('store.maps_url', 'https://share.google/MbhsPdpW6w9GL9wz2')
                ->where('store.maps_open_url', 'https://share.google/MbhsPdpW6w9GL9wz2'));
    }

    public function test_workspace_ownership_and_admin_moderation_workflow(): void
    {
        $pelapak = User::query()->where('username', 'pelapak1')->firstOrFail();
        $bumdesProduct = Product::query()->where('slug', 'beras-organik-babakanmulya-5-kg')->firstOrFail();

        // Pelapak UMKM tidak boleh mengakses workspace BUMDes/KDMP, admin moderasi, atau edit produk unit lain
        $this->actingAs($pelapak)->get('/bumdes/kelola')->assertForbidden();
        $this->actingAs($pelapak)->get('/kdmp/kelola')->assertForbidden();
        $this->actingAs($pelapak)->get('/admin/ekonomi/produk')->assertForbidden();
        $this->actingAs($pelapak)->delete("/pasar-umkm/kelola/produk/{$bumdesProduct->id}")->assertForbidden();

        // Pelapak membuat produk baru -> default status `pending`
        $this->actingAs($pelapak)->post('/pasar-umkm/kelola/produk', [
            'name' => 'Opak Pedas Spesial',
            'price' => 28000,
            'unit' => 'bungkus',
            'availability_status' => 'available',
            'is_active' => true,
            'images' => [UploadedFile::fake()->create('opak.jpg', 80, 'image/jpeg')],
        ])->assertSessionHas('success');

        $newProduct = Product::query()->where('name', 'Opak Pedas Spesial')->firstOrFail();
        $this->assertSame('pending', $newProduct->approval_status);
        $this->get("/pasar-umkm/produk/{$newProduct->slug}")->assertNotFound();

        // Admin Desa menyetujui & menandai unggulan -> langsung tayang publik
        $admin = User::query()->where('username', 'admindesa')->firstOrFail();
        $this->actingAs($admin)->put("/admin/ekonomi/produk/{$newProduct->id}/moderasi", [
            'approval_status' => 'approved',
            'is_featured' => true,
        ])->assertSessionHas('success');

        $this->get("/pasar-umkm/produk/{$newProduct->slug}")->assertOk()->assertSee('Opak Pedas Spesial', false);

        // Admin memverifikasi UMKM pending
        $pendingUnit = BusinessUnit::query()->where('slug', 'kopi-lereng-ciremai-kang-asep')->firstOrFail();
        $this->actingAs($admin)->put("/admin/ekonomi/usaha/{$pendingUnit->id}/verifikasi", [
            'verification_status' => 'approved',
        ])->assertSessionHas('success');
        $this->get("/pasar-umkm/toko/{$pendingUnit->slug}")->assertOk();
    }

    public function test_custom_inertia_error_page_renders_for_403_and_404(): void
    {
        $pelapak = User::query()->where('username', 'pelapak1')->firstOrFail();

        $this->actingAs($pelapak)
            ->get('/bumdes/kelola')
            ->assertForbidden()
            ->assertInertia(fn (\Inertia\Testing\AssertableInertia $page) => $page
                ->component('Error')
                ->where('status', 403)
                ->has('village.nama_desa'));

        $this->get('/halaman-tidak-ditemukan-uji')
            ->assertNotFound()
            ->assertInertia(fn (\Inertia\Testing\AssertableInertia $page) => $page
                ->component('Error')
                ->where('status', 404)
                ->has('village.nama_desa'));
    }
}
