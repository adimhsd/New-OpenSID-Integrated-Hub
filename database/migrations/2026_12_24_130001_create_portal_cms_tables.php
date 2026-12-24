<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('village_officials', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('jabatan', 120);
            $table->string('unit', 30)->default('pemerintah_desa'); // pemerintah_desa | bpd | lpm
            $table->string('nip', 35)->nullable();
            $table->string('niap', 35)->nullable();
            $table->string('pendidikan', 50)->nullable();
            $table->string('telepon', 30)->nullable();
            $table->string('photo_path')->nullable();
            $table->string('signing_role', 20)->default('none'); // kades | sekdes_an | ub | none
            $table->unsignedSmallInteger('urut')->default(1);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('article_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name', 80);
            $table->string('slug', 90)->unique();
            $table->unsignedSmallInteger('urut')->default(1);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('articles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->nullable()->constrained('article_categories')->nullOnDelete();
            $table->foreignId('author_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('title', 200);
            $table->string('slug', 220)->unique();
            $table->string('excerpt', 400)->nullable();
            $table->longText('content');
            $table->string('cover_path')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_published')->default(true);
            $table->timestamp('published_at')->nullable()->index();
            $table->unsignedInteger('views_count')->default(0);
            $table->timestamps();
        });

        Schema::create('agendas', function (Blueprint $table) {
            $table->id();
            $table->string('title', 180);
            $table->text('description')->nullable();
            $table->string('location', 180)->nullable();
            $table->string('organizer', 120)->nullable();
            $table->dateTime('start_at')->index();
            $table->dateTime('end_at')->nullable();
            $table->boolean('is_published')->default(true);
            $table->timestamps();
        });

        Schema::create('gallery_items', function (Blueprint $table) {
            $table->id();
            $table->string('title', 160);
            $table->string('album', 100)->default('Kegiatan Desa');
            $table->string('caption', 400)->nullable();
            $table->string('image_path');
            $table->date('event_date')->nullable();
            $table->unsignedSmallInteger('urut')->default(1);
            $table->boolean('is_published')->default(true);
            $table->timestamps();
        });

        Schema::create('public_documents', function (Blueprint $table) {
            $table->id();
            $table->string('title', 200);
            $table->text('description')->nullable();
            $table->string('ppid_category', 30)->default('berkala'); // berkala | serta_merta | setiap_saat | dikecualikan
            $table->string('document_type', 40)->default('laporan'); // perdes | perkades | sk_kades | apbdes | laporan | lainnya
            $table->string('nomor_dokumen', 80)->nullable();
            $table->unsignedSmallInteger('year');
            $table->string('file_path');
            $table->string('original_name', 200)->nullable();
            $table->unsignedInteger('file_size')->nullable();
            $table->string('file_ext', 15)->nullable();
            $table->unsignedInteger('downloads_count')->default(0);
            $table->boolean('is_published')->default(true);
            $table->date('published_at')->nullable();
            $table->timestamps();
        });

        Schema::create('citizen_complaints', function (Blueprint $table) {
            $table->id();
            $table->string('ticket_code', 20)->unique();
            $table->string('reporter_name', 120);
            $table->string('reporter_nik', 16)->nullable();
            $table->string('reporter_phone', 25);
            $table->boolean('is_anonymous')->default(false);
            $table->string('category', 60)->default('Pelayanan Umum');
            $table->string('subject', 180);
            $table->text('message');
            $table->string('location', 180)->nullable();
            $table->string('photo_path')->nullable();
            $table->string('status', 20)->default('waiting'); // waiting | processing | resolved | rejected
            $table->boolean('is_public')->default(false);
            $table->text('admin_response')->nullable();
            $table->foreignId('responded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('responded_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('citizen_complaints');
        Schema::dropIfExists('public_documents');
        Schema::dropIfExists('gallery_items');
        Schema::dropIfExists('agendas');
        Schema::dropIfExists('articles');
        Schema::dropIfExists('article_categories');
        Schema::dropIfExists('village_officials');
    }
};
