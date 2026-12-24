<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\Dusun;
use App\Models\Rt;
use App\Models\Rw;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Milestone1FoundationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_homepage_renders_server_side_opengraph_seo_meta(): void
    {
        $response = $this->get('/');

        $response->assertOk();
        $response->assertSee('<meta property="og:title"', false);
        $response->assertSee('Babakanmulya', false);
    }

    public function test_users_can_login_with_username_or_email_and_redirect_by_role(): void
    {
        $this->post('/login', [
            'login' => 'admindesa',
            'password' => 'password123',
        ])->assertRedirect('/admin');
        $this->assertAuthenticated();
        $this->post('/logout');

        $this->post('/login', [
            'login' => 'umkm@desa-babakanmulya.id',
            'password' => 'password123',
        ])->assertRedirect('/pasar-umkm/kelola');
        $this->post('/logout');

        $this->post('/login', [
            'login' => 'bumdes',
            'password' => 'password123',
        ])->assertRedirect('/bumdes/kelola');
        $this->post('/logout');

        $this->post('/login', [
            'login' => 'kdmp',
            'password' => 'password123',
        ])->assertRedirect('/kdmp/kelola');
    }

    public function test_inactive_user_cannot_login(): void
    {
        $user = User::query()->where('username', 'pelapak1')->firstOrFail();
        $user->update(['is_active' => false]);

        $response = $this->post('/login', [
            'login' => 'pelapak1',
            'password' => 'password123',
        ]);

        $response->assertSessionHasErrors('login');
        $this->assertGuest();
    }

    public function test_rbac_boundaries_isolate_admin_and_economic_workspaces(): void
    {
        $villageAdmin = User::query()->where('username', 'admindesa')->firstOrFail();
        $umkmOwner = User::query()->where('username', 'pelapak1')->firstOrFail();

        $this->actingAs($villageAdmin)
            ->get('/admin/identitas-desa')
            ->assertOk();

        $this->actingAs($villageAdmin)
            ->get('/admin/pengguna')
            ->assertForbidden();

        $this->actingAs($umkmOwner)
            ->get('/pasar-umkm/kelola')
            ->assertOk();

        $this->actingAs($umkmOwner)
            ->get('/admin')
            ->assertForbidden();

        $this->actingAs($umkmOwner)
            ->get('/bumdes/kelola')
            ->assertForbidden();
    }

    public function test_village_admin_can_update_village_profile(): void
    {
        $villageAdmin = User::query()->where('username', 'admindesa')->firstOrFail();

        $this->actingAs($villageAdmin)
            ->post('/admin/identitas-desa', [
                'nama_desa' => 'Babakanmulya',
                'sebutan_desa' => 'Desa',
                'sebutan_kepala_desa' => 'Kepala Desa',
                'sebutan_wilayah_dusun' => 'Dusun',
                'nama_kecamatan' => 'Jalaksana',
                'nama_kabupaten' => 'Kuningan',
                'nama_provinsi' => 'Jawa Barat',
                'nama_kepala_desa' => 'H. Ahmad Suryana S.Pd',
                'email_desa' => 'info@desa-babakanmulya.id',
            ])
            ->assertSessionHas('success');

        $this->assertDatabaseHas('village_profiles', [
            'nama_kepala_desa' => 'H. Ahmad Suryana S.Pd',
            'email_desa' => 'info@desa-babakanmulya.id',
        ]);
    }

    public function test_territory_hierarchy_enforces_uniqueness_and_delete_protection(): void
    {
        $admin = User::query()->where('username', 'admindesa')->firstOrFail();

        $this->actingAs($admin)->post('/admin/wilayah/dusun', [
            'nama' => 'Dusun Kliwon',
            'kepala_dusun_nama' => 'Budi Santoso',
        ])->assertSessionHas('success');

        $dusun = Dusun::query()->where('nama', 'Dusun Kliwon')->firstOrFail();

        $this->actingAs($admin)->post('/admin/wilayah/rw', [
            'dusun_id' => $dusun->id,
            'nomor' => '001',
        ])->assertSessionHas('success');

        // Duplikat RW di dusun yang sama harus ditolak
        $this->actingAs($admin)->post('/admin/wilayah/rw', [
            'dusun_id' => $dusun->id,
            'nomor' => '001',
        ])->assertSessionHasErrors('nomor');

        $rw = Rw::query()->where('dusun_id', $dusun->id)->where('nomor', '001')->firstOrFail();

        $this->actingAs($admin)->post('/admin/wilayah/rt', [
            'rw_id' => $rw->id,
            'nomor' => '001',
        ])->assertSessionHas('success');

        // Dusun yang masih punya RW tidak boleh terhapus
        $this->actingAs($admin)->delete("/admin/wilayah/dusun/{$dusun->id}")
            ->assertSessionHas('error');
        $this->assertDatabaseHas('dusuns', ['id' => $dusun->id]);

        // RW yang masih punya RT tidak boleh terhapus
        $this->actingAs($admin)->delete("/admin/wilayah/rw/{$rw->id}")
            ->assertSessionHas('error');

        $rt = Rt::query()->where('rw_id', $rw->id)->where('nomor', '001')->firstOrFail();
        $this->actingAs($admin)->delete("/admin/wilayah/rt/{$rt->id}")
            ->assertSessionHas('success');
        $this->actingAs($admin)->delete("/admin/wilayah/rw/{$rw->id}")
            ->assertSessionHas('success');
        $this->actingAs($admin)->delete("/admin/wilayah/dusun/{$dusun->id}")
            ->assertSessionHas('success');
    }

    public function test_super_admin_cannot_deactivate_or_delete_self(): void
    {
        $superAdmin = User::query()->where('username', 'superadmin')->firstOrFail();

        $this->actingAs($superAdmin)->put("/admin/pengguna/{$superAdmin->id}", [
            'name' => $superAdmin->name,
            'username' => $superAdmin->username,
            'email' => $superAdmin->email,
            'role' => UserRole::SUPER_ADMIN->value,
            'is_active' => false,
        ])->assertSessionHas('error');

        $this->assertTrue($superAdmin->fresh()->is_active);

        $this->actingAs($superAdmin)->delete("/admin/pengguna/{$superAdmin->id}")
            ->assertSessionHas('error');

        $this->assertDatabaseHas('users', ['id' => $superAdmin->id]);
    }
}
