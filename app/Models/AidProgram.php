<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Collection;

#[Guarded(['id'])]
class AidProgram extends Model
{
    public const TARGET_TYPES = [
        'penduduk' => 'Penduduk (Perorangan)',
        'keluarga' => 'Keluarga (KK)',
        'rtm' => 'Rumah Tangga (RTM)',
        'kelompok' => 'Kelompok Masyarakat',
    ];

    public const SOURCES = [
        'APBN (Pusat)',
        'APBD Provinsi',
        'APBD Kabupaten',
        'Dana Desa',
        'CSR / Swasta',
        'Lainnya',
    ];

    protected $appends = ['target_label'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'start_date' => 'date:Y-m-d',
            'end_date' => 'date:Y-m-d',
            'is_active' => 'boolean',
        ];
    }

    public function recipients(): HasMany
    {
        return $this->hasMany(AidRecipient::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function getTargetLabelAttribute(): string
    {
        return self::TARGET_TYPES[$this->target_type] ?? (string) $this->target_type;
    }

    /**
     * Cari baris sasaran berdasarkan nomor identitas yang diketik admin (NIK / No. KK / No. RTM / Kode Kelompok).
     */
    public function findTargetByIdentifier(string $identifier): ?Model
    {
        $identifier = trim($identifier);

        return match ($this->target_type) {
            'penduduk' => Resident::query()->alive()->where('nik', $identifier)->first(),
            'keluarga' => Family::query()->where('is_active', true)->where('no_kk', $identifier)->first(),
            'rtm' => Household::query()->where('is_active', true)->where('no_rtm', $identifier)->first(),
            'kelompok' => CommunityGroup::query()->where('is_active', true)->where('kode', $identifier)->first(),
            default => null,
        };
    }

    /**
     * Label tampilan (identitas + nama) untuk sekumpulan recipient_id sesuai sasaran program.
     *
     * @param  array<int, int>  $ids
     * @return Collection<int, array{identifier: string, name: string}>
     */
    public function describeTargets(array $ids): Collection
    {
        $rows = match ($this->target_type) {
            'penduduk' => Resident::query()->whereIn('id', $ids)->get(['id', 'nik', 'nama'])
                ->mapWithKeys(fn ($r) => [$r->id => ['identifier' => $r->nik, 'name' => $r->nama]]),
            'keluarga' => Family::query()->with('kepalaKeluarga:id,nama')->whereIn('id', $ids)->get(['id', 'no_kk', 'kepala_keluarga_id'])
                ->mapWithKeys(fn ($f) => [$f->id => ['identifier' => $f->no_kk, 'name' => $f->kepalaKeluarga?->nama ?? '-']]),
            'rtm' => Household::query()->with('kepalaRumahTangga:id,nama')->whereIn('id', $ids)->get(['id', 'no_rtm', 'kepala_rtm_id'])
                ->mapWithKeys(fn ($h) => [$h->id => ['identifier' => $h->no_rtm, 'name' => $h->kepalaRumahTangga?->nama ?? '-']]),
            'kelompok' => CommunityGroup::query()->whereIn('id', $ids)->get(['id', 'kode', 'nama'])
                ->mapWithKeys(fn ($g) => [$g->id => ['identifier' => $g->kode, 'name' => $g->nama]]),
            default => collect(),
        };

        return $rows;
    }
}
