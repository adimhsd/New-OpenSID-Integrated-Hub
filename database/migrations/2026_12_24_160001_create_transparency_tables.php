<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // APBDes: nominal disimpan sebagai rupiah bulat (bigint) agar bebas galat float
        Schema::create('budget_items', function (Blueprint $table) {
            $table->id();
            $table->unsignedSmallInteger('year')->index();
            $table->string('type', 30)->index(); // pendapatan | belanja | pembiayaan_masuk | pembiayaan_keluar
            $table->string('code', 30)->nullable();
            $table->string('name', 200);
            $table->unsignedBigInteger('budget')->default(0);
            $table->unsignedBigInteger('realization')->default(0);
            $table->timestamps();
        });

        Schema::create('development_projects', function (Blueprint $table) {
            $table->id();
            $table->string('name', 200);
            $table->text('description')->nullable();
            $table->foreignId('dusun_id')->nullable()->constrained('dusuns')->nullOnDelete();
            $table->string('location', 200)->nullable();
            $table->unsignedSmallInteger('year')->index();
            $table->string('budget_source', 60);
            $table->unsignedBigInteger('budget')->default(0);
            $table->string('volume', 100)->nullable();
            $table->string('implementer', 150)->nullable();
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->unsignedTinyInteger('progress')->default(0);
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->boolean('is_published')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('development_project_photos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('development_project_id')->constrained()->cascadeOnDelete();
            $table->string('image_path');
            $table->unsignedTinyInteger('progress')->default(0);
            $table->string('caption', 200)->nullable();
            $table->date('taken_at')->nullable();
            $table->timestamps();
        });

        // Program bantuan: 1 program = 1 sasaran (penduduk | keluarga | rtm | kelompok), mengikuti OpenSID
        Schema::create('aid_programs', function (Blueprint $table) {
            $table->id();
            $table->string('name', 200);
            $table->string('target_type', 20)->index();
            $table->string('source', 60);
            $table->text('description')->nullable();
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('aid_recipients', function (Blueprint $table) {
            $table->id();
            $table->foreignId('aid_program_id')->constrained()->cascadeOnDelete();
            // ID baris di tabel sasaran program (residents/families/households/community_groups)
            $table->unsignedBigInteger('recipient_id')->index();
            $table->string('card_number', 60)->nullable();
            $table->string('notes', 300)->nullable();
            $table->timestamps();
            $table->unique(['aid_program_id', 'recipient_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('aid_recipients');
        Schema::dropIfExists('aid_programs');
        Schema::dropIfExists('development_project_photos');
        Schema::dropIfExists('development_projects');
        Schema::dropIfExists('budget_items');
    }
};
