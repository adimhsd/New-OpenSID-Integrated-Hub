<?php

namespace Tests\Feature;

use App\Models\AidProgram;
use App\Models\BudgetItem;
use App\Models\DevelopmentProject;
use App\Models\Family;
use App\Models\Resident;
use App\Models\User;
use App\Support\DemographicStatistics;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class Milestone5TransparencyTest extends TestCase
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

    public function test_public_transparency_pages_render(): void
    {
        $this->get('/statistik')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Public/Statistics')
            ->has('categories', count(DemographicStatistics::CATEGORIES))
            ->has('aidPrograms', 4));
        $this->get('/apbdes')->assertOk()->assertInertia(fn (Assert $page) => $page->component('Public/Apbdes')->has('items', 11));
        $this->get('/pembangunan')->assertOk()->assertInertia(fn (Assert $page) => $page->component('Public/Development')->has('projects', 3));
    }

    public function test_statistics_only_count_living_residents_and_totals_are_consistent(): void
    {
        $alive = Resident::query()->alive()->count();
        Resident::query()->alive()->first()->update(['status_dasar' => 'mati']);

        foreach (DemographicStatistics::all() as $category) {
            $this->assertSame($alive - 1, array_sum(array_column($category['rows'], 'total')), $category['key']);
        }
    }

    public function test_age_bucket_and_voter_rule_follow_opensid(): void
    {
        \App\Models\Letter::query()->delete();
        Resident::query()->delete();
        $rt = \App\Models\Rt::query()->firstOrFail();
        $base = ['rt_id' => $rt->id, 'tempat_lahir' => 'Kuningan', 'kewarganegaraan' => 'WNI', 'status_dasar' => 'hidup'];
        $today = Carbon::parse('2026-12-24');

        Resident::query()->create($base + ['nik' => '1', 'nama' => 'A', 'jenis_kelamin' => 'L', 'tanggal_lahir' => '2009-12-24', 'status_kawin' => 'BELUM KAWIN']); // tepat 17
        Resident::query()->create($base + ['nik' => '2', 'nama' => 'B', 'jenis_kelamin' => 'P', 'tanggal_lahir' => '2010-01-01', 'status_kawin' => 'KAWIN']); // 16 tapi kawin
        Resident::query()->create($base + ['nik' => '3', 'nama' => 'C', 'jenis_kelamin' => 'P', 'tanggal_lahir' => '2010-01-01', 'status_kawin' => 'BELUM KAWIN']); // 16
        Resident::query()->create(['kewarganegaraan' => 'WNA'] + $base + ['nik' => '4', 'nama' => 'D', 'jenis_kelamin' => 'L', 'tanggal_lahir' => '1940-01-01', 'status_kawin' => 'KAWIN']); // WNA 86

        $stats = collect(DemographicStatistics::all($today))->keyBy('key');
        $dpt = collect($stats['dpt']['rows'])->keyBy('label');
        $age = collect($stats['umur']['rows'])->keyBy('label');

        $this->assertSame(2, $dpt['Wajib Pilih']['total']);
        $this->assertSame(2, $dpt['Belum Wajib Pilih']['total']);
        $this->assertSame(3, $age['15–19 tahun']['total']);
        $this->assertSame(1, $age['75 tahun ke atas']['male']);
    }

    public function test_apbdes_summary_math(): void
    {
        BudgetItem::query()->delete();
        foreach ([['pendapatan', 1000, 800], ['belanja', 900, 600], ['pembiayaan_masuk', 50, 50], ['pembiayaan_keluar', 20, 10]] as [$type, $b, $r]) {
            BudgetItem::query()->create(['year' => 2030, 'type' => $type, 'name' => $type, 'budget' => $b, 'realization' => $r]);
        }

        $s = BudgetItem::summaryFor(2030);
        $this->assertSame(['budget' => 100, 'realization' => 200], $s['surplus']);
        $this->assertSame(['budget' => 30, 'realization' => 40], $s['netto']);
        $this->assertSame(['budget' => 130, 'realization' => 240], $s['silpa']);
    }

    public function test_admin_manages_budget_and_rbac_blocks_others(): void
    {
        $owner = User::query()->where('username', 'pelapak1')->firstOrFail();
        foreach (['/admin/apbdes', '/admin/pembangunan', '/admin/bantuan'] as $url) {
            $this->actingAs($owner)->get($url)->assertForbidden();
        }

        $this->actingAs($this->admin())->post('/admin/apbdes', [
            'year' => 2031, 'type' => 'belanja', 'name' => 'Belanja Uji', 'budget' => 5000, 'realization' => 1000,
        ])->assertSessionHasNoErrors();
        $this->assertDatabaseHas('budget_items', ['year' => 2031, 'name' => 'Belanja Uji', 'budget' => 5000]);

        $this->actingAs($this->admin())->post('/admin/apbdes', [
            'year' => 2031, 'type' => 'invalid', 'name' => 'X', 'budget' => -1, 'realization' => 0,
        ])->assertSessionHasErrors(['type', 'budget']);
    }

    public function test_project_photo_upload_raises_progress_and_draft_is_hidden(): void
    {
        Storage::fake('public_uploads');
        $project = DevelopmentProject::query()->where('progress', '<', 100)->firstOrFail();

        $this->actingAs($this->admin())->post("/admin/pembangunan/{$project->id}/foto", [
            'image' => UploadedFile::fake()->image('progres.jpg'),
            'progress' => 90,
        ])->assertSessionHasNoErrors();

        $this->assertSame(90, $project->fresh()->progress);
        $this->assertCount(1, $project->photos()->get());

        $project->update(['is_published' => false]);
        $this->get('/pembangunan')->assertInertia(fn (Assert $page) => $page->has('projects', 2));
    }

    public function test_aid_recipient_must_match_program_target_and_be_unique(): void
    {
        $program = AidProgram::query()->where('target_type', 'keluarga')->firstOrFail();
        $family = Family::query()->where('is_active', true)->whereNotIn('id', $program->recipients()->pluck('recipient_id'))->firstOrFail();
        $resident = Resident::query()->alive()->firstOrFail();

        // NIK penduduk tidak valid untuk program sasaran keluarga
        $this->actingAs($this->admin())->post("/admin/bantuan/{$program->id}/penerima", ['identifier' => $resident->nik])
            ->assertSessionHasErrors('identifier');

        $this->actingAs($this->admin())->post("/admin/bantuan/{$program->id}/penerima", ['identifier' => $family->no_kk])
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('aid_recipients', ['aid_program_id' => $program->id, 'recipient_id' => $family->id]);

        $this->actingAs($this->admin())->post("/admin/bantuan/{$program->id}/penerima", ['identifier' => $family->no_kk])
            ->assertSessionHasErrors('identifier');

        // Sasaran terkunci setelah ada penerima
        $this->actingAs($this->admin())->put("/admin/bantuan/{$program->id}", [
            'name' => $program->name, 'target_type' => 'penduduk', 'source' => $program->source, 'is_active' => true,
        ])->assertSessionHasErrors('target_type');

        // Penerima dari program lain tidak bisa dihapus lewat URL program ini (anti-IDOR)
        $other = AidProgram::query()->where('id', '!=', $program->id)->firstOrFail();
        $foreign = $other->recipients()->firstOrFail();
        $this->actingAs($this->admin())->delete("/admin/bantuan/{$program->id}/penerima/{$foreign->id}")->assertNotFound();
    }
}
