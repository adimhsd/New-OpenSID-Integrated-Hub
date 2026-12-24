<?php

namespace App\Models;

use App\Support\GoogleMapsHelper;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

#[Guarded(['id'])]
class BusinessUnit extends Model
{
    public const TYPES = [
        'umkm' => 'Pasar UMKM',
        'bumdes' => 'BUMDes',
        'kdmp' => 'KDMP (Koperasi Desa Merah Putih)',
    ];

    public const VERIFICATION_STATUSES = [
        'pending' => 'Menunggu Verifikasi',
        'approved' => 'Terverifikasi',
        'rejected' => 'Ditolak / Perlu Revisi',
        'suspended' => 'Ditangguhkan',
    ];

    protected $appends = ['logo_url', 'cover_url', 'channel_label', 'status_label', 'public_url', 'social_media_label', 'maps_open_url'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'latitude' => 'float',
            'longitude' => 'float',
            'verified_at' => 'datetime',
            'is_active' => 'boolean',
        ];
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_user_id');
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function dusun(): BelongsTo
    {
        return $this->belongsTo(Dusun::class);
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    public function scopePubliclyActive(Builder $query): Builder
    {
        return $query->where('is_active', true)->where('verification_status', 'approved');
    }

    protected function logoUrl(): Attribute
    {
        return Attribute::get(fn () => $this->logo_path
            ? Storage::disk('public_uploads')->url($this->logo_path)
            : null);
    }

    protected function coverUrl(): Attribute
    {
        return Attribute::get(fn () => $this->cover_path
            ? Storage::disk('public_uploads')->url($this->cover_path)
            : null);
    }

    public function getChannelLabelAttribute(): string
    {
        return self::TYPES[$this->type] ?? (string) $this->type;
    }

    public function getStatusLabelAttribute(): string
    {
        return self::VERIFICATION_STATUSES[$this->verification_status] ?? (string) $this->verification_status;
    }

    public function getPublicUrlAttribute(): string
    {
        return match ($this->type) {
            'bumdes' => '/bumdes',
            'kdmp' => '/kdmp',
            default => "/pasar-umkm/toko/{$this->slug}",
        };
    }

    public static function normalizeSocialMediaUrl(?string $raw): ?string
    {
        $value = trim((string) $raw);
        if ($value === '') {
            return null;
        }

        if (! str_contains($value, '://') && ! preg_match('/^[a-z][a-z0-9+.-]*:/i', $value)) {
            $value = "https://{$value}";
        }

        return $value;
    }

    public function getMapsOpenUrlAttribute(): ?string
    {
        return GoogleMapsHelper::openUrl($this->maps_url, $this->latitude, $this->longitude);
    }

    public function getSocialMediaLabelAttribute(): ?string
    {
        if (blank($this->social_media_url)) {
            return null;
        }

        $host = strtolower((string) parse_url((string) $this->social_media_url, PHP_URL_HOST));
        $host = preg_replace('/^www\./', '', $host) ?? $host;

        return match (true) {
            str_contains($host, 'instagram.com') => 'Instagram',
            str_contains($host, 'tiktok.com') => 'TikTok',
            str_contains($host, 'facebook.com'), str_contains($host, 'fb.com') => 'Facebook',
            str_contains($host, 'youtube.com'), str_contains($host, 'youtu.be') => 'YouTube',
            str_contains($host, 'threads.net'), str_contains($host, 'threads.com') => 'Threads',
            $host === 'x.com', str_contains($host, 'twitter.com') => 'X',
            default => 'Media Sosial',
        };
    }

    public static function uniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name) ?: 'usaha';
        $slug = $base;
        $i = 2;

        while (static::query()
            ->when($ignoreId, fn (Builder $q) => $q->where('id', '!=', $ignoreId))
            ->where('slug', $slug)
            ->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }

        return $slug;
    }

    public static function officialUnit(string $type): self
    {
        $existing = static::query()->where('type', $type)->first();
        if ($existing) {
            return $existing;
        }

        $village = VillageProfile::current();
        $isKdmp = $type === 'kdmp';

        return static::query()->create([
            'type' => $type,
            'name' => $isKdmp
                ? "Koperasi Desa Merah Putih {$village->nama_desa}"
                : "BUMDes {$village->nama_desa}",
            'slug' => self::uniqueSlug($isKdmp ? "kdmp-{$village->nama_desa}" : "bumdes-{$village->nama_desa}"),
            'whatsapp_number' => $village->whatsapp_desa ?: '081200000000',
            'address' => $village->alamat_kantor,
            'verification_status' => 'approved',
            'verified_at' => now(),
            'is_active' => true,
        ]);
    }
}
