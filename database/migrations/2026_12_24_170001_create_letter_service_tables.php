<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('letter_types', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->string('slug', 160)->unique();
            $table->string('classification_code', 20); // kode klasifikasi arsip, mis. 470
            $table->longText('template'); // HTML dengan [kode_isian]
            $table->json('extra_fields')->nullable(); // [{key, label, required}]
            $table->text('requirements')->nullable(); // syarat untuk warga
            $table->boolean('is_mandiri_enabled')->default(true);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('letters', function (Blueprint $table) {
            $table->id();
            $table->foreignId('letter_type_id')->constrained()->restrictOnDelete();
            $table->foreignId('resident_id')->constrained()->restrictOnDelete();
            $table->string('source', 10)->default('admin'); // admin | mandiri
            $table->string('status', 15)->default('diajukan')->index(); // diajukan | diverifikasi | selesai | ditolak
            $table->string('purpose', 300);
            $table->json('form_data')->nullable();
            $table->json('attachments')->nullable(); // path di disk privat 'local'
            $table->unsignedSmallInteger('number_year')->nullable();
            $table->unsignedInteger('number_seq')->nullable();
            $table->string('number', 80)->nullable();
            $table->foreignId('signer_official_id')->nullable()->constrained('village_officials')->nullOnDelete();
            $table->json('signer_snapshot')->nullable(); // nama/jabatan/mode saat terbit, agar PDF tetap konsisten
            $table->string('verification_token', 64)->nullable()->unique();
            $table->timestamp('verified_at')->nullable();
            $table->timestamp('issued_at')->nullable();
            $table->foreignId('processed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('rejection_reason', 300)->nullable();
            $table->timestamps();

            // Penomoran anti-duplikat per tahun
            $table->unique(['number_year', 'number_seq']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('letters');
        Schema::dropIfExists('letter_types');
    }
};
