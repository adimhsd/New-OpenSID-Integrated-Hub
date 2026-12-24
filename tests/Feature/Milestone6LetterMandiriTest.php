<?php

namespace Tests\Feature;

use App\Models\Letter;
use App\Models\LetterType;
use App\Models\Resident;
use App\Models\User;
use App\Models\VillageOfficial;
use App\Services\LetterService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class Milestone6LetterMandiriTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    private function admin(): User
    {
        return User::query()->where('username', 'admindesa')->firstOrFail();
    }

    public function test_rbac_blocks_non_admin_from_letter_admin_routes(): void
    {
        $umkmOwner = User::query()->where('username', 'pelapak1')->firstOrFail();

        foreach (['/admin/layanan-surat', '/admin/layanan-surat/format'] as $url) {
            $this->actingAs($umkmOwner)->get($url)->assertForbidden();
        }
    }

    public function test_letter_type_crud_and_delete_protection(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/layanan-surat/format', [
            'name' => 'Surat Keterangan Pindah Uji',
            'classification_code' => '475',
            'template' => '<p>Nama: [nama], Tujuan: [tujuan_pindah]</p>',
            'extra_fields' => [
                ['key' => 'tujuan_pindah', 'label' => 'Alamat Tujuan', 'required' => true],
            ],
            'requirements' => "Fotokopi KTP\nKK",
            'is_mandiri_enabled' => true,
            'is_active' => true,
        ])->assertSessionHasNoErrors();

        $type = LetterType::query()->where('slug', 'surat-keterangan-pindah-uji')->firstOrFail();

        $this->actingAs($admin)->put("/admin/layanan-surat/format/{$type->id}", [
            'name' => 'Surat Keterangan Pindah Revisi',
            'classification_code' => '475',
            'template' => '<p>Nama: [nama]</p>',
            'extra_fields' => [],
            'is_mandiri_enabled' => false,
            'is_active' => true,
        ])->assertSessionHasNoErrors();

        $this->assertDatabaseHas('letter_types', ['id' => $type->id, 'name' => 'Surat Keterangan Pindah Revisi', 'is_mandiri_enabled' => false]);

        $this->actingAs($admin)->delete("/admin/layanan-surat/format/{$type->id}")->assertSessionHas('success');
        $this->assertDatabaseMissing('letter_types', ['id' => $type->id]);

        // Format yang sudah dipakai tidak boleh dihapus
        $usedType = LetterType::query()->whereHas('letters')->firstOrFail();
        $this->actingAs($admin)->delete("/admin/layanan-surat/format/{$usedType->id}")->assertSessionHas('error');
        $this->assertDatabaseHas('letter_types', ['id' => $usedType->id]);
    }

    public function test_mandiri_login_and_update_pin(): void
    {
        $this->get('/layanan-mandiri')->assertOk()->assertInertia(fn (Assert $p) => $p->component('Mandiri/Login'));

        $this->post('/layanan-mandiri/masuk', [
            'nik' => '3208101204780001',
            'pin' => '999999',
        ])->assertSessionHasErrors('nik');

        $this->post('/layanan-mandiri/masuk', [
            'nik' => '3208101204780001',
            'pin' => '123456',
        ])->assertRedirect('/layanan-mandiri');

        $this->get('/layanan-mandiri')->assertOk()->assertInertia(fn (Assert $p) => $p
            ->component('Mandiri/Dashboard')
            ->where('resident.nik', '3208101204780001'));

        $this->put('/layanan-mandiri/pin', [
            'current_pin' => '123456',
            'pin' => '654321',
            'pin_confirmation' => '654321',
        ])->assertSessionHasNoErrors();

        $resident = Resident::query()->where('nik', '3208101204780001')->firstOrFail();
        $this->assertTrue(Hash::check('654321', $resident->mandiri_pin));
    }

    public function test_mandiri_submission_with_extra_fields_and_private_attachment(): void
    {
        Storage::fake('local');

        $this->post('/layanan-mandiri/masuk', [
            'nik' => '3208101204780001',
            'pin' => '123456',
        ])->assertRedirect('/layanan-mandiri');

        $usaha = LetterType::query()->where('slug', 'surat-keterangan-usaha')->firstOrFail();

        $this->post('/layanan-mandiri/surat', [
            'letter_type_id' => $usaha->id,
            'purpose' => 'Pengajuan modal kerja UMKM',
            'form_data' => [
                'nama_usaha' => 'Keripik Mulya',
                'jenis_usaha' => 'Makanan ringan',
                'lokasi_usaha' => 'Dusun Manis',
            ],
            'attachments' => [
                UploadedFile::fake()->create('ktp.pdf', 120, 'application/pdf'),
            ],
        ])->assertSessionHasNoErrors();

        $letter = Letter::query()->where('purpose', 'Pengajuan modal kerja UMKM')->firstOrFail();
        $this->assertSame('mandiri', $letter->source);
        $this->assertSame('diajukan', $letter->status);
        $this->assertSame('Keripik Mulya', $letter->form_data['nama_usaha']);
        $this->assertCount(1, $letter->attachments);
        Storage::disk('local')->assertExists($letter->attachments[0]);

        $this->actingAs($this->admin())
            ->get("/admin/layanan-surat/{$letter->id}/lampiran/0")
            ->assertOk()
            ->assertDownload();
    }

    public function test_admin_verification_issuance_hierarchy_pdf_and_delete_protection(): void
    {
        $admin = $this->admin();
        $resident = Resident::query()->alive()->where('nik', '3208101204780001')->firstOrFail();
        $domisili = LetterType::query()->where('slug', 'surat-keterangan-domisili')->firstOrFail();
        $sekdes = VillageOfficial::query()->where('signing_role', 'sekdes_an')->firstOrFail();
        $ub = VillageOfficial::query()->where('signing_role', 'ub')->firstOrFail();

        $prevSeq = (int) Letter::query()->where('number_year', (int) now()->year)->max('number_seq');

        $first = Letter::query()->create([
            'letter_type_id' => $domisili->id,
            'resident_id' => $resident->id,
            'source' => 'mandiri',
            'status' => 'diajukan',
            'purpose' => 'Surat uji Sekdes',
        ]);

        $this->actingAs($admin)->post("/admin/layanan-surat/{$first->id}/verifikasi")->assertSessionHasNoErrors();
        $this->assertSame('diverifikasi', $first->fresh()->status);

        $this->actingAs($admin)->post("/admin/layanan-surat/{$first->id}/terbitkan", [
            'signer_official_id' => $sekdes->id,
        ])->assertSessionHasNoErrors();

        $first->refresh();
        $this->assertSame('selesai', $first->status);
        $this->assertSame($prevSeq + 1, $first->number_seq);
        $this->assertStringStartsWith('a.n. ', $first->signer_snapshot['lines'][0]);
        $this->assertNotEmpty($first->verification_token);

        $pdfResponse = $this->actingAs($admin)->get("/admin/layanan-surat/{$first->id}/pdf");
        $pdfResponse->assertOk();
        $this->assertStringContainsString('application/pdf', (string) $pdfResponse->headers->get('Content-Type'));
        $this->assertStringStartsWith('%PDF', $pdfResponse->getContent());

        // Surat terbit tidak boleh dihapus
        $this->actingAs($admin)->delete("/admin/layanan-surat/{$first->id}")->assertStatus(422);

        // Uji penandatangan u.b. & penomoran berurutan
        $second = Letter::query()->create([
            'letter_type_id' => $domisili->id,
            'resident_id' => $resident->id,
            'source' => 'admin',
            'status' => 'diverifikasi',
            'purpose' => 'Surat uji UB',
        ]);
        $this->actingAs($admin)->post("/admin/layanan-surat/{$second->id}/terbitkan", [
            'signer_official_id' => $ub->id,
        ])->assertSessionHasNoErrors();

        $second->refresh();
        $this->assertSame($prevSeq + 2, $second->number_seq);
        $this->assertContains('u.b.', $second->signer_snapshot['lines']);
    }

    public function test_public_qr_verification_masks_personal_data(): void
    {
        $issued = Letter::query()->with('resident')->where('status', 'selesai')->firstOrFail();

        $this->get("/verifikasi-surat/{$issued->verification_token}")
            ->assertOk()
            ->assertInertia(fn (Assert $p) => $p
                ->component('Public/LetterVerify')
                ->where('letter.number', $issued->number)
                ->where('letter.name', LetterService::maskName($issued->resident->nama))
                ->where('letter.nik', LetterService::maskNik($issued->resident->nik)));

        $this->get('/verifikasi-surat/token-tidak-ada')
            ->assertOk()
            ->assertInertia(fn (Assert $p) => $p
                ->component('Public/LetterVerify')
                ->where('letter', null));
    }

    public function test_mandiri_pdf_download_prevents_idor_and_draft_access(): void
    {
        $owner = Resident::query()->where('nik', '3208101204780001')->firstOrFail();
        $other = Resident::query()->alive()->where('id', '!=', $owner->id)->firstOrFail();
        $other->forceFill(['mandiri_pin' => Hash::make('222222')])->save();

        $issued = Letter::query()->where('resident_id', $owner->id)->where('status', 'selesai')->firstOrFail();
        $draft = Letter::query()->where('resident_id', $owner->id)->where('status', 'diajukan')->firstOrFail();

        // Pemilik bisa unduh surat terbit, tidak bisa unduh yang belum terbit
        $this->withSession(['mandiri_resident_id' => $owner->id])
            ->get("/layanan-mandiri/surat/{$issued->id}/unduh")
            ->assertOk();
        $this->assertStringContainsString('application/pdf', (string) $this->withSession(['mandiri_resident_id' => $owner->id])->get("/layanan-mandiri/surat/{$issued->id}/unduh")->headers->get('Content-Type'));

        $this->withSession(['mandiri_resident_id' => $owner->id])
            ->get("/layanan-mandiri/surat/{$draft->id}/unduh")
            ->assertNotFound();

        // Warga lain tidak bisa mengunduh surat milik orang lain
        $this->withSession(['mandiri_resident_id' => $other->id])
            ->get("/layanan-mandiri/surat/{$issued->id}/unduh")
            ->assertNotFound();
    }

    public function test_admin_reset_pin_stores_hashed_six_digit_pin(): void
    {
        $resident = Resident::query()->alive()->where('nik', '!=', '3208101204780001')->firstOrFail();
        $this->assertNull($resident->mandiri_pin);

        $response = $this->actingAs($this->admin())->post('/admin/layanan-surat/pin', [
            'nik' => $resident->nik,
        ])->assertSessionHas('success');

        $message = (string) session('success');
        $this->assertMatchesRegularExpression('/\b(\d{6})\b/', $message);
        preg_match('/\b(\d{6})\b/', $message, $matches);

        $resident->refresh();
        $this->assertNotNull($resident->mandiri_pin);
        $this->assertNotSame($matches[1], $resident->mandiri_pin);
        $this->assertTrue(Hash::check($matches[1], $resident->mandiri_pin));
    }
}
