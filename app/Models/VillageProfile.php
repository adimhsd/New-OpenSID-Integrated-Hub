<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;

#[Guarded(['id'])]
class VillageProfile extends Model
{
    public const CACHE_KEY = 'village_profile.current';

    protected $appends = ['logo_url', 'office_photo_url'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'social_links' => 'array',
            'latitude' => 'float',
            'longitude' => 'float',
        ];
    }

    public static function current(): self
    {
        // Simpan sebagai array polos agar aman dengan default Laravel 13 cache (serializable_classes=false)
        $attributes = Cache::remember(self::CACHE_KEY, now()->addHours(6), function () {
            $profile = static::query()->first() ?? static::query()->create([
                'nama_desa' => env('VILLAGE_DEFAULT_NAME', 'Babakanmulya'),
                'nama_kecamatan' => 'Jalaksana',
                'nama_kabupaten' => 'Kuningan',
                'nama_provinsi' => 'Jawa Barat',
            ]);

            return $profile->getAttributes();
        });

        return (new static)->newFromBuilder($attributes);
    }

    public static function clearCache(): void
    {
        Cache::forget(self::CACHE_KEY);
    }

    protected function logoUrl(): Attribute
    {
        return Attribute::get(fn () => $this->logo_path
            ? Storage::disk('public_uploads')->url($this->logo_path)
            : null);
    }

    protected function officePhotoUrl(): Attribute
    {
        return Attribute::get(fn () => $this->office_photo_path
            ? Storage::disk('public_uploads')->url($this->office_photo_path)
            : null);
    }
}
