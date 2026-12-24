<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('families', function (Blueprint $table) {
            $table->id();
            $table->string('no_kk', 16)->unique();
            // Indexed unsignedBigInteger tanpa circular FK agar aman untuk SQLite & restore mysqldump cPanel
            $table->unsignedBigInteger('kepala_keluarga_id')->nullable()->index();
            $table->foreignId('rt_id')->nullable()->constrained('rts')->restrictOnDelete();
            $table->string('alamat', 300)->nullable();
            $table->string('kelas_sosial', 40)->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('households', function (Blueprint $table) {
            $table->id();
            $table->string('no_rtm', 30)->unique();
            $table->unsignedBigInteger('kepala_rtm_id')->nullable()->index();
            $table->foreignId('rt_id')->nullable()->constrained('rts')->nullOnDelete();
            $table->string('alamat', 300)->nullable();
            $table->string('bdt_number', 40)->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('residents', function (Blueprint $table) {
            $table->id();
            $table->string('nik', 16)->unique();
            $table->string('nama', 150)->index();
            $table->foreignId('family_id')->nullable()->constrained('families')->nullOnDelete();
            $table->string('no_kk_sebelumnya', 16)->nullable();
            $table->string('shdk', 30)->default('lainnya');
            $table->foreignId('household_id')->nullable()->constrained('households')->nullOnDelete();
            $table->string('rtm_hubungan', 30)->nullable();
            $table->foreignId('rt_id')->nullable()->constrained('rts')->restrictOnDelete();
            $table->string('jenis_kelamin', 1)->index(); // L | P
            $table->string('tempat_lahir', 100);
            $table->date('tanggal_lahir')->index();
            $table->string('agama', 40)->default('ISLAM')->index();
            $table->string('pendidikan', 60)->default('SLTA/SEDERAJAT')->index();
            $table->string('pekerjaan', 80)->default('BELUM/TIDAK BEKERJA')->index();
            $table->string('status_kawin', 30)->default('BELUM KAWIN')->index();
            $table->string('golongan_darah', 15)->default('TIDAK TAHU');
            $table->string('kewarganegaraan', 10)->default('WNI');
            $table->string('nama_ayah', 150)->nullable();
            $table->string('nik_ayah', 16)->nullable();
            $table->string('nama_ibu', 150)->nullable();
            $table->string('nik_ibu', 16)->nullable();
            $table->string('alamat', 300)->nullable();
            $table->string('telepon', 30)->nullable();
            $table->string('email', 120)->nullable();
            $table->string('foto_path')->nullable();
            $table->string('status_penduduk', 20)->default('tetap'); // tetap | tidak_tetap
            $table->string('status_dasar', 20)->default('hidup')->index(); // hidup | mati | pindah | hilang | pergi | tidak_valid
            $table->string('mandiri_pin')->nullable();
            $table->text('catatan')->nullable();
            $table->timestamps();
        });

        Schema::create('community_groups', function (Blueprint $table) {
            $table->id();
            $table->string('nama', 150);
            $table->string('kode', 30)->unique();
            $table->string('kategori', 60);
            $table->foreignId('ketua_resident_id')->nullable()->constrained('residents')->nullOnDelete();
            $table->text('keterangan')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('community_group_members', function (Blueprint $table) {
            $table->id();
            $table->foreignId('community_group_id')->constrained('community_groups')->cascadeOnDelete();
            $table->foreignId('resident_id')->constrained('residents')->cascadeOnDelete();
            $table->string('jabatan', 60)->default('Anggota');
            $table->string('no_anggota', 40)->nullable();
            $table->timestamps();

            $table->unique(['community_group_id', 'resident_id']);
        });

        Schema::create('resident_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('resident_id')->constrained('residents')->cascadeOnDelete();
            $table->foreignId('family_id')->nullable()->constrained('families')->nullOnDelete();
            $table->foreignId('target_family_id')->nullable()->constrained('families')->nullOnDelete();
            $table->string('event_type', 30)->index(); // lahir | masuk | mati | pindah | hilang | pergi | pecah_kk | kembali_hidup
            $table->string('previous_status', 20)->nullable();
            $table->string('new_status', 20);
            $table->date('event_date')->index();
            $table->date('report_date');
            $table->string('destination_address', 300)->nullable();
            $table->string('death_cause', 100)->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('resident_events');
        Schema::dropIfExists('community_group_members');
        Schema::dropIfExists('community_groups');
        Schema::dropIfExists('residents');
        Schema::dropIfExists('households');
        Schema::dropIfExists('families');
    }
};
