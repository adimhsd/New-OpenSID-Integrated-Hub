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

    protected $appends = ['logo_url', 'office_photo_url', 'hero_slides_data'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'social_links' => 'array',
            'hero_slides' => 'array',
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

    /**
     * @return Attribute<array<int, array{index: int, image_url: string|null, title: string|null, caption: string|null}>, never>
     */
    protected function heroSlidesData(): Attribute
    {
        return Attribute::get(function () {
            $stored = is_array($this->hero_slides) ? $this->hero_slides : [];
            $disk = Storage::disk('public_uploads');
            $slots = [];

            for ($i = 0; $i < 3; $i++) {
                $slot = is_array($stored[$i] ?? null) ? $stored[$i] : [];
                $path = ! empty($slot['path']) && is_string($slot['path']) ? $slot['path'] : null;
                $slots[] = [
                    'index' => $i,
                    'image_url' => $path ? $disk->url($path) : null,
                    'title' => isset($slot['title']) && $slot['title'] !== '' ? (string) $slot['title'] : null,
                    'caption' => isset($slot['caption']) && $slot['caption'] !== '' ? (string) $slot['caption'] : null,
                ];
            }

            return $slots;
        });
    }

    /**
     * @return list<array{image_url: string, title: string|null, caption: string|null}>
     */
    public function activeHeroSlides(): array
    {
        return collect($this->hero_slides_data)
            ->filter(fn (array $slot) => ! empty($slot['image_url']))
            ->map(fn (array $slot) => [
                'image_url' => (string) $slot['image_url'],
                'title' => $slot['title'],
                'caption' => $slot['caption'],
            ])
            ->values()
            ->all();
    }
}
