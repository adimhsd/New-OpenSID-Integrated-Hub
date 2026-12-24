<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\BusinessUnit;
use App\Models\Family;
use App\Models\Household;
use App\Models\Letter;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\Resident;
use App\Models\ResidentEvent;
use App\Models\Rt;
use App\Models\User;
use App\Models\VillageProfile;
use App\Services\PopulationMutationService;
use App\Support\DemographicStatistics;
use App\Support\MonthlyPopulationReport;
use App\Support\WhatsAppLink;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Assert;
use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;
use Tests\TestCase;

class Milestone7OpenSidValidationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_full_six_role_rbac_matrix_and_mid_session_deactivation(): void
    {
        $super = User::query()->where('username', 'superadmin')->firstOrFail();
        $admin = User::query()->where('username', 'admindesa')->firstOrFail();
        $umkm = User::query()->where('username', 'pelapak1')->firstOrFail();
        $bumdes = User::query()->where('username', 'bumdes')->firstOrFail();
        $kdmp = User::query()->where('username', 'kdmp')->firstOrFail();

        // Guest dialihkan ke login
        foreach (['/admin', '/admin/pengguna', '/pasar-umkm/kelola', '/bumdes/kelola', '/kdmp/kelola'] as $url) {
            $this->get($url)->assertRedirect('/login');
        }

        // Pengelola BUMDes & KDMP terisolasi penuh pada kanalnya masing-masing
        $this->actingAs($bumdes)->get('/bumdes/kelola')->assertOk();
        $this->actingAs($bumdes)->get('/kdmp/kelola')->assertForbidden();
        $this->actingAs($bumdes)->get('/pasar-umkm/kelola')->assertForbidden();
        $this->actingAs($bumdes)->get('/admin')->assertForbidden();

        $this->actingAs($kdmp)->get('/kdmp/kelola')->assertOk();
        $this->actingAs($kdmp)->get('/bumdes/kelola')->assertForbidden();
        $this->actingAs($kdmp)->get('/pasar-umkm/kelola')->assertForbidden();
        $this->actingAs($kdmp)->get('/admin')->assertForbidden();

        // Village admin dapat mengakses admin desa, tetapi tidak boleh mengelola user super admin
        $this->actingAs($admin)->get('/admin')->assertOk();
        $this->actingAs($admin)->get('/admin/pengguna')->assertForbidden();
        $this->actingAs($admin)->post('/admin/pengguna', [
            'name' => 'Unauthorized',
            'username' => 'unauthuser',
            'email' => 'unauth@example.com',
            'role' => UserRole::VILLAGE_ADMIN->value,
            'password' => 'password123',
        ])->assertForbidden();
        $this->actingAs($admin)->delete("/admin/pengguna/{$umkm->id}")->assertForbidden();

        // Super admin punya akses penuh
        $this->actingAs($super)->get('/admin')->assertOk();
        $this->actingAs($super)->get('/admin/pengguna')->assertOk();
        $this->actingAs($super)->get('/pasar-umkm/kelola')->assertOk();
        $this->actingAs($super)->get('/bumdes/kelola')->assertOk();
        $this->actingAs($super)->get('/kdmp/kelola')->assertOk();

        // Nonaktif di tengah sesi -> langsung logout oleh EnsureUserIsActive
        $this->actingAs($bumdes)->get('/bumdes/kelola')->assertOk();
        $bumdes->update(['is_active' => false]);
        $this->actingAs($bumdes->fresh())
            ->get('/bumdes/kelola')
            ->assertRedirect('/login')
            ->assertSessionHasErrors('login');
    }

    public function test_cross_tenant_umkm_and_nested_resource_anti_idor(): void
    {
        $pelapak1 = User::query()->where('username', 'pelapak1')->firstOrFail();
        $pelapak2 = User::query()->create([
            'name' => 'Pemilik Kedua',
            'username' => 'pelapak2',
            'email' => 'pelapak2@example.com',
            'password' => 'password123',
            'is_active' => true,
        ]);
        $pelapak2->syncRoles([UserRole::UMKM_OWNER->value]);

        $unit2 = BusinessUnit::query()->create([
            'owner_user_id' => $pelapak2->id,
            'type' => 'umkm',
            'name' => 'Toko Kedua',
            'slug' => 'toko-kedua',
            'whatsapp_number' => '081299990000',
            'verification_status' => 'approved',
            'is_active' => true,
        ]);
        $product2 = Product::query()->create([
            'business_unit_id' => $unit2->id,
            'name' => 'Produk Rahasia Toko 2',
            'slug' => 'produk-rahasia-toko-2',
            'price' => 15000,
            'unit' => 'pcs',
            'availability_status' => 'available',
            'approval_status' => 'approved',
            'is_active' => true,
        ]);
        $image2 = ProductImage::query()->create([
            'product_id' => $product2->id,
            'image_path' => 'produk/dummy.webp',
            'urut' => 1,
        ]);

        // Pelapak 1 tidak bisa memodifikasi atau menghapus produk/foto Pelapak 2
        $this->actingAs($pelapak1)->post("/pasar-umkm/kelola/produk/{$product2->id}", [
            'name' => 'Dibajak',
            'price' => 1000,
            'unit' => 'pcs',
            'availability_status' => 'available',
        ])->assertForbidden();
        $this->actingAs($pelapak1)->put("/pasar-umkm/kelola/produk/{$product2->id}/ketersediaan", [
            'availability_status' => 'out_of_stock',
        ])->assertForbidden();
        $this->actingAs($pelapak1)->delete("/pasar-umkm/kelola/produk/foto/{$image2->id}")->assertForbidden();
        $this->actingAs($pelapak1)->delete("/pasar-umkm/kelola/produk/{$product2->id}")->assertForbidden();

        // Anti-IDOR nested remove member pada KK & RTM
        $admin = User::query()->where('username', 'admindesa')->firstOrFail();
        $families = Family::query()->has('livingMembers')->take(2)->get();
        $memberFromB = $families[1]->livingMembers()->firstOrFail();
        $this->actingAs($admin)
            ->delete("/admin/kependudukan/keluarga/{$families[0]->id}/anggota/{$memberFromB->id}")
            ->assertNotFound();

        $households = Household::query()->has('livingMembers')->take(2)->get();
        $rtmMemberFromB = $households[1]->livingMembers()->firstOrFail();
        $this->actingAs($admin)
            ->delete("/admin/kependudukan/rumah-tangga/{$households[0]->id}/anggota/{$rtmMemberFromB->id}")
            ->assertNotFound();
    }

    public function test_mutation_state_machine_shdk_succession_rtm_sync_and_invalid_transition_guards(): void
    {
        $service = app(PopulationMutationService::class);
        $admin = User::query()->where('username', 'admindesa')->firstOrFail();
        $rt = Rt::query()->firstOrFail();

        $family = Family::query()->create(['no_kk' => '3208108888880001', 'rt_id' => $rt->id, 'is_active' => true]);
        $rtm = Household::query()->create(['no_rtm' => 'RTM-UJI-001', 'rt_id' => $rt->id, 'is_active' => true]);

        $mk = fn (string $nik, string $nama, string $shdk, string $tgl, string $rtmRel = 'anggota') => Resident::query()->create([
            'nik' => $nik,
            'nama' => $nama,
            'family_id' => $family->id,
            'shdk' => $shdk,
            'household_id' => $rtm->id,
            'rtm_hubungan' => $rtmRel,
            'rt_id' => $rt->id,
            'jenis_kelamin' => $shdk === 'istri' ? 'P' : 'L',
            'tempat_lahir' => 'Kuningan',
            'tanggal_lahir' => $tgl,
            'status_dasar' => 'hidup',
        ]);

        $head = $mk('3208108888880011', 'Ayah Uji', 'kepala_keluarga', '1970-01-01', 'kepala_rumah_tangga');
        $wife = $mk('3208108888880012', 'Ibu Uji', 'istri', '1973-01-01');
        $olderChild = $mk('3208108888880013', 'Anak Sulung', 'anak', '1995-01-01');
        $youngerChild = $mk('3208108888880014', 'Anak Bungsu', 'anak', '2005-01-01');
        $service->syncFamilyHead($family, $head->id);
        $service->syncHouseholdHead($rtm, $head->id);

        // Pulihkan penduduk yang sudah hidup harus ditolak
        $this->actingAs($admin)->post("/admin/kependudukan/mutasi/{$head->id}/pulihkan")
            ->assertSessionHasErrors('resident');

        // 1. Kepala meninggal -> Istri naik menjadi Kepala KK & RTM
        $service->recordStatusMutation($head, 'mati', ['event_date' => '2026-12-01'], $admin->id);
        $this->assertSame($wife->id, $family->fresh()->kepala_keluarga_id);
        $this->assertSame('kepala_keluarga', $wife->fresh()->shdk);
        $this->assertSame($wife->id, $rtm->fresh()->kepala_rtm_id);

        // Mutasi ganda pada penduduk yang sudah mati harus ditolak
        $eventCount = ResidentEvent::query()->where('resident_id', $head->id)->count();
        try {
            $service->recordStatusMutation($head->fresh(), 'pindah', ['event_date' => '2026-12-02'], $admin->id);
            $this->fail('Mutasi ganda seharusnya melempar ValidationException.');
        } catch (ValidationException) {
            $this->assertSame($eventCount, ResidentEvent::query()->where('resident_id', $head->id)->count());
        }

        // 2. Istri pindah -> Anak tertua (1995) naik menjadi Kepala KK
        $service->recordStatusMutation($wife->fresh(), 'pindah', ['event_date' => '2026-12-02'], $admin->id);
        $this->assertSame($olderChild->id, $family->fresh()->kepala_keluarga_id);
        $this->assertSame('kepala_keluarga', $olderChild->fresh()->shdk);

        // 3. Pecah KK dengan anggota sudah mati harus ditolak
        $this->actingAs($admin)->post("/admin/kependudukan/keluarga/{$family->id}/pecah", [
            'no_kk' => '3208108888880002',
            'member_ids' => [$head->id],
            'kepala_keluarga_id' => $head->id,
        ])->assertSessionHasErrors('member_ids');

        // 4. Pecah seluruh anggota hidup -> KK asal otomatis non-aktif
        $service->splitFamily($family->fresh(), [
            'no_kk' => '3208108888880002',
            'member_ids' => [$olderChild->id, $youngerChild->id],
            'kepala_keluarga_id' => $olderChild->id,
        ], $admin->id);
        $this->assertFalse($family->fresh()->is_active);
        $this->assertNull($family->fresh()->kepala_keluarga_id);

        // 5. Impor CSV dengan tanggal lahir rusak tidak boleh membuat error 500
        $csv = implode("\n", [
            'NIK,No_KK,Nama,SHDK,JK,Tempat_Lahir,Tanggal_Lahir,Agama,Pendidikan,Pekerjaan,Status_Kawin,Gol_Darah,Dusun,RW,RT,Alamat',
            '3208101010950077,3208101010250077,Warga Tanggal Rusak,kepala_keluarga,L,Kuningan,BUKAN-TANGGAL,ISLAM,SLTA/SEDERAJAT,WIRASWASTA,KAWIN,O,Dusun Manis,001,001,Blok Uji',
        ]);
        $this->actingAs($admin)
            ->post('/admin/kependudukan/penduduk/impor', ['file' => UploadedFile::fake()->createWithContent('bad-date.csv', $csv)])
            ->assertSessionHas('success');
        $this->assertDatabaseHas('residents', ['nik' => '3208101010950077', 'tanggal_lahir' => '1990-01-01']);
    }

    public function test_umkm_moderation_requeue_official_unit_protection_and_whatsapp_link_formats(): void
    {
        $pelapak = User::query()->where('username', 'pelapak1')->firstOrFail();
        $admin = User::query()->where('username', 'admindesa')->firstOrFail();
        $approvedUmkmProduct = Product::query()
            ->where('approval_status', 'approved')
            ->whereHas('businessUnit', fn ($q) => $q->where('type', 'umkm')->where('owner_user_id', $pelapak->id))
            ->firstOrFail();

        // Update stok/ketersediaan tetap tayang tanpa moderasi ulang
        $this->actingAs($pelapak)->put("/pasar-umkm/kelola/produk/{$approvedUmkmProduct->id}/ketersediaan", [
            'availability_status' => 'limited',
            'stock_qty' => 5,
        ])->assertSessionHas('success');
        $this->assertSame('approved', $approvedUmkmProduct->fresh()->approval_status);

        // Edit detail/harga produk oleh UMKM wajib masuk antrean moderasi ulang
        $this->actingAs($pelapak)->post("/pasar-umkm/kelola/produk/{$approvedUmkmProduct->id}", [
            'name' => $approvedUmkmProduct->name.' Revisi',
            'price' => 99000,
            'unit' => $approvedUmkmProduct->unit,
            'availability_status' => 'available',
            'is_active' => true,
        ])->assertSessionHas('success');
        $this->assertSame('pending', $approvedUmkmProduct->fresh()->approval_status);
        $this->get("/pasar-umkm/produk/{$approvedUmkmProduct->slug}")->assertNotFound();

        // Penangguhan toko menyembunyikan toko & produk lain yang sudah approved
        $unit = $approvedUmkmProduct->businessUnit;
        $approvedUmkmProduct->update(['approval_status' => 'approved']);
        $this->actingAs($admin)->put("/admin/ekonomi/usaha/{$unit->id}/verifikasi", [
            'verification_status' => 'suspended',
            'rejection_reason' => 'Uji penangguhan sementara.',
        ])->assertSessionHas('success');
        $this->get("/pasar-umkm/toko/{$unit->slug}")->assertNotFound();
        $this->get("/pasar-umkm/produk/{$approvedUmkmProduct->slug}")->assertNotFound();
        $this->get("/pesan-wa/{$approvedUmkmProduct->slug}")->assertNotFound();

        // Unit resmi desa (BUMDes / KDMP) tidak bisa ditolak atau ditangguhkan
        foreach (['bumdes', 'kdmp'] as $officialType) {
            $official = BusinessUnit::officialUnit($officialType);
            $this->actingAs($admin)->put("/admin/ekonomi/usaha/{$official->id}/verifikasi", [
                'verification_status' => 'suspended',
                'rejection_reason' => 'Tidak boleh',
            ])->assertSessionHas('error');
            $this->assertSame('approved', $official->fresh()->verification_status);
        }

        // Format link WA lintas 3 kanal & harga diskon
        $village = VillageProfile::current();
        $this->assertSame('6281234567890', WhatsAppLink::normalizePhone('0812-3456-7890'));
        $this->assertSame('6281234567890', WhatsAppLink::normalizePhone('+62 812 3456 7890'));
        $this->assertSame('6281234567890', WhatsAppLink::normalizePhone('81234567890'));

        $unit->update(['verification_status' => 'approved']);
        $approvedUmkmProduct->update(['price' => 30000, 'discount_price' => 22500]);
        $umkmUrl = WhatsAppLink::productOrderUrl($approvedUmkmProduct->fresh('businessUnit'), $village, 'https://desa-babakanmulya.id/pasar-umkm/produk/uji');
        $this->assertStringContainsString('Rp22.500', rawurldecode($umkmUrl));
        $this->assertStringContainsString('Pasar UMKM', rawurldecode($umkmUrl));

        $bumdesProduct = Product::query()->with('businessUnit')->whereHas('businessUnit', fn ($q) => $q->where('type', 'bumdes'))->firstOrFail();
        $this->assertStringContainsString('BUMDes', rawurldecode(WhatsAppLink::productOrderUrl($bumdesProduct, $village, 'https://x.test/b')));

        $kdmpProduct = Product::query()->with('businessUnit')->whereHas('businessUnit', fn ($q) => $q->where('type', 'kdmp'))->firstOrFail();
        $this->assertStringContainsString('Koperasi Desa Merah Putih (KDMP)', rawurldecode(WhatsAppLink::productOrderUrl($kdmpProduct, $village, 'https://x.test/k')));
    }

    public function test_opensid_demographic_statistics_boundaries_and_monthly_population_report_continuity(): void
    {
        Letter::query()->delete();
        ResidentEvent::query()->delete();
        Resident::query()->delete();

        $rt = Rt::query()->firstOrFail();
        $today = Carbon::parse('2026-12-24');
        $base = ['rt_id' => $rt->id, 'tempat_lahir' => 'Kuningan', 'kewarganegaraan' => 'WNI', 'status_dasar' => 'hidup'];

        $r = fn (string $nik, string $jk, string $tgl, array $extra = []) => Resident::query()->create(array_merge($base, [
            'nik' => $nik, 'nama' => "Warga {$nik}", 'jenis_kelamin' => $jk, 'tanggal_lahir' => $tgl, 'status_kawin' => 'BELUM KAWIN',
        ], $extra));

        // Batas umur 0, 4, 5, 16, 17, 74, 75 + WNA + non-hidup
        $r('1000000000000001', 'L', '2026-12-24'); // 0 th
        $r('1000000000000002', 'P', '2022-12-24'); // 4 th
        $r('1000000000000003', 'L', '2021-12-24'); // 5 th
        $r('1000000000000004', 'P', '2010-12-24', ['status_kawin' => 'KAWIN']); // 16 kawin -> Wajib Pilih
        $r('1000000000000005', 'L', '2009-12-24'); // 17 -> Wajib Pilih
        $r('1000000000000006', 'P', '1952-12-24'); // 74
        $r('1000000000000007', 'L', '1951-12-24', ['kewarganegaraan' => 'WNA']); // 75 WNA -> Belum Wajib Pilih
        $dead = $r('1000000000000008', 'L', '1980-01-01', ['status_dasar' => 'mati']);
        $gone = $r('1000000000000009', 'P', '1985-01-01', ['status_dasar' => 'pindah']);
        $lost = $r('1000000000000010', 'L', '1990-01-01', ['status_dasar' => 'hilang']);
        $babyDec = $r('1000000000000011', 'P', '2026-12-10'); // lahir Des
        $arrWnaNov = $r('1000000000000012', 'P', '1992-05-05', ['kewarganegaraan' => 'WNA']); // datang Nov

        $stats = collect(DemographicStatistics::all($today))->keyBy('key');
        $age = collect($stats['umur']['rows'])->keyBy('label');
        $dpt = collect($stats['dpt']['rows'])->keyBy('label');

        $this->assertSame(3, $age['0–4 tahun']['total']); // 0, 4, bayi Dec
        $this->assertSame(1, $age['5–9 tahun']['total']);
        $this->assertSame(2, $age['15–19 tahun']['total']);
        $this->assertSame(1, $age['70–74 tahun']['total']);
        $this->assertSame(1, $age['75 tahun ke atas']['total']);
        $this->assertSame(3, $dpt['Wajib Pilih']['total']); // 16 kawin, 17, 74 (75 WNA & WNA Nov excluded)
        $this->assertSame(6, $dpt['Belum Wajib Pilih']['total']); // 0, 4, 5, 75 WNA, bayi Dec, WNA Nov

        // Peristiwa Nov & Dec untuk uji kesinambungan laporan bulanan
        ResidentEvent::query()->create(['resident_id' => $arrWnaNov->id, 'event_type' => 'masuk', 'new_status' => 'hidup', 'event_date' => '2026-11-12', 'report_date' => '2026-11-12']);
        ResidentEvent::query()->create(['resident_id' => $gone->id, 'event_type' => 'pindah', 'previous_status' => 'hidup', 'new_status' => 'pindah', 'event_date' => '2026-11-20', 'report_date' => '2026-11-20']);
        ResidentEvent::query()->create(['resident_id' => $babyDec->id, 'event_type' => 'lahir', 'new_status' => 'hidup', 'event_date' => '2026-12-10', 'report_date' => '2026-12-10']);
        ResidentEvent::query()->create(['resident_id' => $dead->id, 'event_type' => 'mati', 'previous_status' => 'hidup', 'new_status' => 'mati', 'event_date' => '2026-12-15', 'report_date' => '2026-12-15']);
        ResidentEvent::query()->create(['resident_id' => $lost->id, 'event_type' => 'hilang', 'previous_status' => 'hidup', 'new_status' => 'hilang', 'event_date' => '2026-12-18', 'report_date' => '2026-12-18']);
        // pecah_kk tidak boleh mengubah jumlah penduduk
        ResidentEvent::query()->create(['resident_id' => $babyDec->id, 'event_type' => 'pecah_kk', 'previous_status' => 'hidup', 'new_status' => 'hidup', 'event_date' => '2026-12-19', 'report_date' => '2026-12-19']);

        $nov = collect(MonthlyPopulationReport::forMonth(2026, 11)['rows'])->keyBy('key');
        $dec = collect(MonthlyPopulationReport::forMonth(2026, 12)['rows'])->keyBy('key');

        foreach ([$nov, $dec] as $report) {
            foreach (['wni_l', 'wni_p', 'wna_l', 'wna_p', 'total_l', 'total_p', 'total'] as $col) {
                $expected = $report['awal'][$col] + $report['lahir'][$col] + $report['masuk'][$col]
                    - $report['mati'][$col] - $report['pindah'][$col] - $report['hilang'][$col];
                $this->assertSame($expected, $report['akhir'][$col], "Saldo bulanan tidak cocok pada kolom {$col}");
            }
        }

        // Kesinambungan antarbulan: akhir Nov === awal Des
        $this->assertSame($nov['akhir']['total'], $dec['awal']['total']);
        $this->assertSame($nov['akhir']['wni_l'], $dec['awal']['wni_l']);
        $this->assertSame($nov['akhir']['wna_p'], $dec['awal']['wna_p']);

        // Akhir Des harus sama persis dengan jumlah penduduk hidup riil saat ini
        $this->assertSame(Resident::query()->alive()->count(), $dec['akhir']['total']);

        // Halaman Inertia mutasi mengirim prop laporan bulanan
        $admin = User::query()->where('username', 'admindesa')->firstOrFail();
        $this->actingAs($admin)->get('/admin/kependudukan/mutasi?tahun=2026&bulan=12')
            ->assertOk()
            ->assertInertia(fn (Assert $p) => $p
                ->component('Admin/Population/Mutations')
                ->where('monthlyReport.year', 2026)
                ->where('monthlyReport.month', 12)
                ->has('monthlyReport.rows', 7));
    }

    public function test_ui_ux_accessibility_static_contracts(): void
    {
        $root = base_path('resources/js');
        $iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root));
        $issues = [];

        foreach ($iterator as $file) {
            if (! $file->isFile() || $file->getExtension() !== 'tsx') {
                continue;
            }
            $path = str_replace(base_path().'/', '', $file->getPathname());
            if (in_array($path, [
                'resources/js/components/ui/button.tsx',
                'resources/js/components/ui/input.tsx',
                'resources/js/components/ui/select.tsx',
                'resources/js/components/ui/textarea.tsx',
            ], true)) {
                continue;
            }

            $src = file_get_contents($file->getPathname());
            if ($src === false) {
                continue;
            }

            // 1. Cek emoji pada file UI TSX
            if (preg_match('/[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}]/u', $src)) {
                $issues[] = "EMOJI in {$path}";
            }

            // 2. Cek <img tanpa alt=
            foreach ($this->extractOpeningTags($src, 'img') as [$attrs, $line]) {
                if (! preg_match('/\balt=/', $attrs)) {
                    $issues[] = "MISSING_IMG_ALT {$path}:{$line}";
                }
            }

            // 3. Cek <Input>/<Select>/<Textarea> tanpa id= atau aria-label=
            foreach (['Input', 'Select', 'Textarea'] as $tag) {
                foreach ($this->extractOpeningTags($src, $tag) as [$attrs, $line]) {
                    if (! preg_match('/\b(id|aria-label)=/', $attrs)) {
                        $issues[] = "UNLABELED_{$tag} {$path}:{$line}";
                    }
                }
            }

            // 4. Cek <Button> ikon saja tanpa aria-label=
            foreach ($this->extractOpeningTags($src, 'Button', true) as [$attrs, $line, $inner]) {
                if (str_contains($attrs, 'aria-label=') || str_contains($inner, 'aria-label=') || str_contains($inner, 'dangerouslySetInnerHTML')) {
                    continue;
                }
                $text = trim(preg_replace('/<[^>]+>/', '', $inner) ?? '');
                if ($text === '') {
                    $issues[] = "ICON_BTN_NO_ARIA {$path}:{$line}";
                }
            }
        }

        $this->assertSame([], $issues, implode("\n", $issues));
    }

    /**
     * Parser tag JSX sederhana yang menghormati kedalaman `{...}` dan tanda kutip.
     *
     * @return list<array{0: string, 1: int, 2: string}>
     */
    private function extractOpeningTags(string $src, string $tag, bool $withInner = false): array
    {
        $results = [];
        $len = strlen($src);
        $needle = "<{$tag}";
        $pos = 0;

        while (($idx = strpos($src, $needle, $pos)) !== false) {
            $nextChar = $src[$idx + strlen($needle)] ?? '';
            if ($nextChar !== '' && ! ctype_space($nextChar) && $nextChar !== '>' && $nextChar !== '/') {
                $pos = $idx + strlen($needle);

                continue;
            }

            $j = $idx + strlen($needle);
            $brace = 0;
            $quote = null;
            while ($j < $len) {
                $ch = $src[$j];
                if ($quote !== null) {
                    if ($ch === $quote && $src[$j - 1] !== '\\') {
                        $quote = null;
                    }
                } elseif ($ch === '"' || $ch === "'") {
                    $quote = $ch;
                } elseif ($ch === '{') {
                    $brace++;
                } elseif ($ch === '}') {
                    $brace = max(0, $brace - 1);
                } elseif ($ch === '>' && $brace === 0) {
                    break;
                }
                $j++;
            }

            if ($j >= $len) {
                break;
            }

            $attrs = substr($src, $idx + strlen($needle), $j - ($idx + strlen($needle)));
            $line = substr_count($src, "\n", 0, $idx) + 1;
            $selfClosing = ($src[$j - 1] ?? '') === '/';
            $inner = '';

            if ($withInner && ! $selfClosing) {
                $end = strpos($src, "</{$tag}>", $j + 1);
                if ($end !== false) {
                    $inner = substr($src, $j + 1, $end - ($j + 1));
                    $pos = $end + strlen("</{$tag}>");
                } else {
                    $pos = $j + 1;
                }
            } else {
                $pos = $j + 1;
            }

            if ($withInner && $selfClosing) {
                continue;
            }

            $results[] = [$attrs, $line, $inner];
        }

        return $results;
    }
}
