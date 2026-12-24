<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name', 90);
            $table->string('slug', 100)->unique();
            $table->unsignedSmallInteger('urut')->default(1);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // Satu tabel terpadu untuk 3 kanal ekonomi: umkm | bumdes | kdmp
        Schema::create('business_units', function (Blueprint $table) {
            $table->id();
            $table->foreignId('owner_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('dusun_id')->nullable()->constrained('dusuns')->nullOnDelete();
            $table->string('type', 20)->index(); // umkm | bumdes | kdmp
            $table->string('name', 150);
            $table->string('slug', 170)->unique();
            $table->string('owner_display_name', 120)->nullable();
            $table->text('description')->nullable();
            $table->string('address', 300)->nullable();
            $table->string('whatsapp_number', 30);
            $table->string('logo_path')->nullable();
            $table->string('cover_path')->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->string('verification_status', 20)->default('pending')->index(); // pending | approved | rejected | suspended
            $table->string('rejection_reason', 400)->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('business_unit_id')->constrained('business_units')->cascadeOnDelete();
            $table->foreignId('category_id')->nullable()->constrained('product_categories')->nullOnDelete();
            $table->string('name', 180);
            $table->string('slug', 200)->unique();
            $table->text('description')->nullable();
            $table->unsignedBigInteger('price');
            $table->unsignedBigInteger('discount_price')->nullable();
            $table->string('unit', 30)->default('pcs');
            $table->unsignedInteger('stock_qty')->nullable();
            $table->string('availability_status', 20)->default('available'); // available | limited | preorder | out_of_stock
            $table->string('approval_status', 20)->default('pending')->index(); // pending | approved | rejected
            $table->string('rejection_reason', 400)->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->boolean('is_featured')->default(false)->index();
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('wa_click_count')->default(0);
            $table->unsignedInteger('views_count')->default(0);
            $table->timestamps();
        });

        Schema::create('product_images', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->string('image_path');
            $table->unsignedSmallInteger('urut')->default(1);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_images');
        Schema::dropIfExists('products');
        Schema::dropIfExists('business_units');
        Schema::dropIfExists('product_categories');
    }
};
