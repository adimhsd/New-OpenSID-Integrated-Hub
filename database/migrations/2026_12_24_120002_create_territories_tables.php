<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Menggantikan tabel datar tweb_wil_clusterdesa di OpenSID dengan hierarki ternormalisasi
        Schema::create('dusuns', function (Blueprint $table) {
            $table->id();
            $table->string('nama', 100)->unique();
            $table->string('kepala_dusun_nama', 120)->nullable();
            $table->unsignedSmallInteger('urut')->default(1);
            $table->text('keterangan')->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->timestamps();
        });

        Schema::create('rws', function (Blueprint $table) {
            $table->id();
            $table->foreignId('dusun_id')->constrained('dusuns')->restrictOnDelete();
            $table->string('nomor', 10);
            $table->string('ketua_rw_nama', 120)->nullable();
            $table->unsignedSmallInteger('urut')->default(1);
            $table->timestamps();

            $table->unique(['dusun_id', 'nomor']);
        });

        Schema::create('rts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rw_id')->constrained('rws')->restrictOnDelete();
            $table->string('nomor', 10);
            $table->string('ketua_rt_nama', 120)->nullable();
            $table->unsignedSmallInteger('urut')->default(1);
            $table->timestamps();

            $table->unique(['rw_id', 'nomor']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rts');
        Schema::dropIfExists('rws');
        Schema::dropIfExists('dusuns');
    }
};
