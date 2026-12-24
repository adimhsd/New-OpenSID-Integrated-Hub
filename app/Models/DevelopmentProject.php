<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Guarded(['id'])]
class DevelopmentProject extends Model
{
    public const BUDGET_SOURCES = [
        'Dana Desa (DD)',
        'Alokasi Dana Desa (ADD)',
        'Pendapatan Asli Desa (PADes)',
        'Bantuan Keuangan Provinsi',
        'Bantuan Keuangan Kabupaten',
        'Swadaya Masyarakat',
        'Lainnya',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'year' => 'integer',
            'budget' => 'integer',
            'progress' => 'integer',
            'latitude' => 'float',
            'longitude' => 'float',
            'start_date' => 'date:Y-m-d',
            'end_date' => 'date:Y-m-d',
            'is_published' => 'boolean',
        ];
    }

    public function dusun(): BelongsTo
    {
        return $this->belongsTo(Dusun::class);
    }

    public function photos(): HasMany
    {
        return $this->hasMany(DevelopmentProjectPhoto::class)->orderByDesc('progress')->orderByDesc('id');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_published', true);
    }
}
