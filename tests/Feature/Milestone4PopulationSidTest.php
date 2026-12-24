<?php

namespace Tests\Feature;

use App\Models\Family;
use App\Models\Resident;
use App\Models\Rt;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class Milestone4PopulationSidTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_rbac_blocks_non_admin_from_kependudukan_routes(): void
    {
        $umkmOwner = User::query()->where('username', 'pelapak1')->firstOrFail();

        foreach ([
            '/admin/kependudukan/penduduk',
            '/admin/kependudukan/keluarga',
            '/admin/kependudukan/rumah-tangga',
            '/admin/kependudukan/kelompok',
            '/admin/kependudukan/mutasi',
            '/admin/kependudukan/penduduk/ekspor',
        ] as $url) {
            $this->actingAs($umkmOwner)->get($url)->assertForbidden();
        }
    }

    public function test_rt_deletion_is_blocked_when_family_or_resident_exists(): void
    {
        $admin = User::query()->where('username', 'admindesa')->firstOrFail();
        $occupiedRt = Rt::query()->whereHas('families')->firstOrFail();

        $this->actingAs($admin)
            ->delete("/admin/wilayah/rt/{$occupiedRt->id}")
            ->assertSessionHas('error');

        $this->assertDatabaseHas('rts', ['id' => $occupiedRt->id]);
    }

    public function test_head_of_family_death_promotes_remaining_living_member(): void
    {
        $admin = User::query()->where('username', 'admindesa')->firstOrFail();
        $family = Family::query()->where('no_kk', '3208100101200001')->firstOrFail();
        $head = Resident::query()->findOrFail($family->kepala_keluarga_id);
        $spouse = Resident::query()->where('family_id', $family->id)->where('shdk', 'istri')->firstOrFail();

        $this->actingAs($admin)->post('/admin/kependudukan/mutasi/peristiwa', [
            'resident_id' => $head->id,
            'event_type' => 'mati',
            'event_date' => now()->toDateString(),
            'death_cause' => 'Sakit biasa / tua',
            'notes' => 'Uji sinkronisasi kepala keluarga.',
        ])->assertSessionHas('success');

        $this->assertSame('mati', $head->fresh()->status_dasar);
        $family->refresh();
        $this->assertTrue($family->is_active);
        $this->assertSame($spouse->id, $family->kepala_keluarga_id);
        $this->assertSame('kepala_keluarga', $spouse->fresh()->shdk);
        $this->assertDatabaseHas('resident_events', [
            'resident_id' => $head->id,
            'event_type' => 'mati',
            'new_status' => 'mati',
        ]);
    }

    public function test_sole_member_move_out_deactivates_family_and_restore_reactivates_it(): void
    {
        $admin = User::query()->where('username', 'admindesa')->firstOrFail();
        $rt = Rt::query()->firstOrFail();

        $family = Family::query()->create([
            'no_kk' => '3208109999990001',
            'rt_id' => $rt->id,
            'alamat' => 'Uji Tunggal',
            'is_active' => true,
        ]);

        $sole = Resident::query()->create([
            'nik' => '3208109999990001',
            'nama' => 'Warga Tunggal',
            'family_id' => $family->id,
            'shdk' => 'kepala_keluarga',
            'rt_id' => $rt->id,
            'jenis_kelamin' => 'L',
            'tempat_lahir' => 'Kuningan',
            'tanggal_lahir' => '1992-01-01',
            'status_dasar' => 'hidup',
        ]);
        $family->update(['kepala_keluarga_id' => $sole->id]);

        $this->actingAs($admin)->post('/admin/kependudukan/mutasi/peristiwa', [
            'resident_id' => $sole->id,
            'event_type' => 'pindah',
            'event_date' => now()->toDateString(),
            'destination_address' => 'Bandung',
        ])->assertSessionHas('success');

        $family->refresh();
        $this->assertFalse($family->is_active);
        $this->assertNull($family->kepala_keluarga_id);

        // Pulihkan kembali
        $this->actingAs($admin)->post("/admin/kependudukan/mutasi/{$sole->id}/pulihkan")
            ->assertSessionHas('success');

        $family->refresh();
        $this->assertSame('hidup', $sole->fresh()->status_dasar);
        $this->assertTrue($family->is_active);
        $this->assertSame($sole->id, $family->kepala_keluarga_id);
    }

    public function test_pecah_kk_creates_new_family_tracks_previous_kk_and_logs_event(): void
    {
        $admin = User::query()->where('username', 'admindesa')->firstOrFail();
        $source = Family::query()->where('no_kk', '3208100101200001')->firstOrFail();
        $child = Resident::query()->where('family_id', $source->id)->where('shdk', 'anak')->firstOrFail();

        $this->actingAs($admin)->post("/admin/kependudukan/keluarga/{$source->id}/pecah", [
            'no_kk' => '3208107777770001',
            'member_ids' => [$child->id],
            'kepala_keluarga_id' => $child->id,
            'alamat' => 'Rumah Baru RT 001',
        ])->assertSessionHas('success');

        $newFamily = Family::query()->where('no_kk', '3208107777770001')->firstOrFail();
        $child->refresh();

        $this->assertSame($newFamily->id, $child->family_id);
        $this->assertSame($source->no_kk, $child->no_kk_sebelumnya);
        $this->assertSame('kepala_keluarga', $child->shdk);
        $this->assertSame('hidup', $child->status_dasar);
        $this->assertSame($child->id, $newFamily->kepala_keluarga_id);
        $this->assertTrue($source->fresh()->is_active);
        $this->assertDatabaseHas('resident_events', [
            'resident_id' => $child->id,
            'event_type' => 'pecah_kk',
            'target_family_id' => $newFamily->id,
        ]);
    }

    public function test_birth_recording_and_csv_export_import(): void
    {
        $admin = User::query()->where('username', 'admindesa')->firstOrFail();
        $family = Family::query()->firstOrFail();

        $this->actingAs($admin)->post('/admin/kependudukan/mutasi/penduduk-baru', [
            'event_type' => 'lahir',
            'nik' => '3208102412260099',
            'nama' => 'Bayi Sehat Babakanmulya',
            'family_id' => $family->id,
            'shdk' => 'anak',
            'rt_id' => $family->rt_id,
            'jenis_kelamin' => 'P',
            'tempat_lahir' => 'Kuningan',
            'tanggal_lahir' => now()->toDateString(),
            'agama' => 'ISLAM',
            'pendidikan' => 'TIDAK/BELUM SEKOLAH',
            'pekerjaan' => 'BELUM/TIDAK BEKERJA',
            'status_kawin' => 'BELUM KAWIN',
            'event_date' => now()->toDateString(),
        ])->assertSessionHas('success');

        $this->assertDatabaseHas('residents', ['nik' => '3208102412260099']);
        $this->assertDatabaseHas('resident_events', ['event_type' => 'lahir']);

        // Ekspor CSV
        $export = $this->actingAs($admin)->get('/admin/kependudukan/penduduk/ekspor');
        $export->assertOk();
        $this->assertStringContainsString('Bayi Sehat Babakanmulya', $export->streamedContent());

        // Impor CSV
        $csv = implode("\n", [
            'NIK,No_KK,Nama,SHDK,JK,Tempat_Lahir,Tanggal_Lahir,Agama,Pendidikan,Pekerjaan,Status_Kawin,Gol_Darah,Dusun,RW,RT,Alamat',
            '3208101010950055,3208101010250055,Warga Impor Satu,kepala_keluarga,L,Kuningan,1995-10-10,ISLAM,SLTA/SEDERAJAT,WIRASWASTA,KAWIN,A,Dusun Manis,001,001,Blok Uji Impor',
        ]);
        $file = UploadedFile::fake()->createWithContent('import.csv', $csv);

        $this->actingAs($admin)->post('/admin/kependudukan/penduduk/impor', ['file' => $file])
            ->assertSessionHas('success');

        $this->assertDatabaseHas('residents', ['nik' => '3208101010950055', 'nama' => 'Warga Impor Satu']);
        $this->assertDatabaseHas('families', ['no_kk' => '3208101010250055']);
    }
}
