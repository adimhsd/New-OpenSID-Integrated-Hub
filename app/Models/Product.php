<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

#[Guarded(['id'])]
class Product extends Model
{
    public const AVAILABILITY_STATUSES = [
        'available' => 'Tersedia',
        'limited' => 'Stok Terbatas',
        'preorder' => 'Pre-Order',
        'out_of_stock' => 'Stok Habis',
    ];

    public const APPROVAL_STATUSES = [
        'pending' => 'Menunggu Persetujuan',
        'approved' => 'Disetujui',
        'rejected' => 'Perlu Revisi',
    ];

    protected $appends = ['primary_image_url', 'effective_price', 'availability_label', 'approval_label', 'public_url'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'discount_price' => 'integer',
            'stock_qty' => 'integer',
            'is_featured' => 'boolean',
            'is_active' => 'boolean',
            'wa_click_count' => 'integer',
            'views_count' => 'integer',
            'approved_at' => 'datetime',
        ];
    }

    public function businessUnit(): BelongsTo
    {
        return $this->belongsTo(BusinessUnit::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(ProductCategory::class, 'category_id');
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderBy('urut')->orderBy('id');
    }

    public function scopePubliclyVisible(Builder $query): Builder
    {
        return $query->where('products.is_active', true)
            ->where('products.approval_status', 'approved')
            ->whereHas('businessUnit', fn (Builder $q) => $q->publiclyActive());
    }

    public function effectivePrice(): int
    {
        return ($this->discount_price !== null && $this->discount_price > 0 && $this->discount_price < $this->price)
            ? $this->discount_price
            : $this->price;
    }

    public function getEffectivePriceAttribute(): int
    {
        return $this->effectivePrice();
    }

    public function getPrimaryImageUrlAttribute(): ?string
    {
        $first = $this->relationLoaded('images')
            ? $this->images->first()
            : $this->images()->first();

        return $first?->image_url;
    }

    public function getAvailabilityLabelAttribute(): string
    {
        return self::AVAILABILITY_STATUSES[$this->availability_status] ?? (string) $this->availability_status;
    }

    public function getApprovalLabelAttribute(): string
    {
        return self::APPROVAL_STATUSES[$this->approval_status] ?? (string) $this->approval_status;
    }

    public function publicUrl(): string
    {
        $type = $this->relationLoaded('businessUnit')
            ? $this->businessUnit?->type
            : $this->businessUnit()->value('type');

        return match ($type) {
            'bumdes' => "/bumdes/produk/{$this->slug}",
            'kdmp' => "/kdmp/produk/{$this->slug}",
            default => "/pasar-umkm/produk/{$this->slug}",
        };
    }

    public function getPublicUrlAttribute(): string
    {
        return $this->publicUrl();
    }

    public static function uniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name) ?: 'produk';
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
}
