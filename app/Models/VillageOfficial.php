<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

#[Guarded(['id'])]
class VillageOfficial extends Model
{
    public const UNITS = [
        'pemerintah_desa' => 'Pemerintah Desa',
        'bpd' => 'BPD',
        'lpm' => 'LPM',
        'karang_taruna' => 'Karang Taruna',
        'pkk' => 'PKK',
    ];

    public const SIGNING_ROLES = [
        'none' => 'Tidak Menandatangani',
        'kades' => 'Kepala Desa (Langsung)',
        'sekdes_an' => 'Sekretaris Desa (a.n.)',
        'ub' => 'Kasi / Kaur (u.b.)',
    ];

    protected $appends = ['photo_url'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'urut' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    protected function photoUrl(): Attribute
    {
        return Attribute::get(fn () => $this->photo_path
            ? Storage::disk('public_uploads')->url($this->photo_path)
            : null);
    }
}
