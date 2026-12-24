<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('village_profiles', function (Blueprint $table) {
            $table->string('office_maps_url', 1000)->nullable()->after('longitude');
            $table->string('area_maps_url', 1000)->nullable()->after('office_maps_url');
            $table->json('hero_slides')->nullable()->after('social_links');
        });
    }

    public function down(): void
    {
        Schema::table('village_profiles', function (Blueprint $table) {
            $table->dropColumn(['office_maps_url', 'area_maps_url', 'hero_slides']);
        });
    }
};
