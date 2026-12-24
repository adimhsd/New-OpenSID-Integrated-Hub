<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('village_profiles', function (Blueprint $table) {
            $table->id();
            $table->string('nama_desa')->default('Babakanmulya');
            $table->string('kode_desa', 20)->nullable();
            $table->string('kode_pos', 10)->nullable();
            $table->string('sebutan_desa', 30)->default('Desa');
            $table->string('sebutan_kepala_desa', 50)->default('Kepala Desa');
            $table->string('sebutan_wilayah_dusun', 30)->default('Dusun');
            $table->string('nama_kepala_desa')->nullable();
            $table->string('nip_kepala_desa', 30)->nullable();
            $table->string('nama_kecamatan')->default('Jalaksana');
            $table->string('kode_kecamatan', 20)->nullable();
            $table->string('nama_camat')->nullable();
            $table->string('nip_camat', 30)->nullable();
            $table->string('nama_kabupaten')->default('Kuningan');
            $table->string('kode_kabupaten', 20)->nullable();
            $table->string('nama_provinsi')->default('Jawa Barat');
            $table->string('kode_provinsi', 20)->nullable();
            $table->text('alamat_kantor')->nullable();
            $table->string('email_desa')->nullable();
            $table->string('telepon_desa', 30)->nullable();
            $table->string('whatsapp_desa', 30)->nullable();
            $table->string('website_desa')->nullable();
            $table->text('visi')->nullable();
            $table->text('misi')->nullable();
            $table->text('tentang_desa')->nullable();
            $table->string('logo_path')->nullable();
            $table->string('office_photo_path')->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->json('social_links')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('village_profiles');
    }
};
