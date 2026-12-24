<?php

namespace App\Models;

use App\Support\PopulationLookups;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

#[Guarded(['id'])]
#[Hidden(['mandiri_pin'])]
class Resident extends Model
{
    protected $appends = ['age', 'shdk_label', 'status_dasar_label', 'foto_url', 'wilayah_label'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'tanggal_lahir' => 'date:Y-m-d',
        ];
    }

    public function family(): BelongsTo
    {
        return $this->belongsTo(Family::class);
    }

    public function household(): BelongsTo
    {
        return $this->belongsTo(Household::class);
    }

    public function rt(): BelongsTo
    {
        return $this->belongsTo(Rt::class);
    }

    public function events(): HasMany
    {
        return $this->hasMany(ResidentEvent::class)->orderByDesc('event_date')->orderByDesc('id');
    }

    public function letters(): HasMany
    {
        return $this->hasMany(Letter::class);
    }

    public function groups(): BelongsToMany
    {
        return $this->belongsToMany(CommunityGroup::class, 'community_group_members')
            ->withPivot(['jabatan', 'no_anggota'])
            ->withTimestamps();
    }

    public function scopeAlive(Builder $query): Builder
    {
        return $query->where('status_dasar', 'hidup');
    }

    public function getAgeAttribute(): ?int
    {
        return $this->tanggal_lahir?->age;
    }

    public function getShdkLabelAttribute(): string
    {
        return PopulationLookups::SHDK[$this->shdk] ?? (string) $this->shdk;
    }

    public function getStatusDasarLabelAttribute(): string
    {
        return PopulationLookups::STATUS_DASAR[$this->status_dasar] ?? (string) $this->status_dasar;
    }

    protected function fotoUrl(): Attribute
    {
        return Attribute::get(fn () => $this->foto_path
            ? Storage::disk('public_uploads')->url($this->foto_path)
            : null);
    }

    public function getWilayahLabelAttribute(): ?string
    {
        if (! $this->relationLoaded('rt') || ! $this->rt) {
            return null;
        }
        $rw = $this->rt->relationLoaded('rw') ? $this->rt->rw : null;
        $dusun = ($rw && $rw->relationLoaded('dusun')) ? $rw->dusun : null;

        $parts = array_filter([
            $dusun?->nama,
            $rw ? "RW {$rw->nomor}" : null,
            "RT {$this->rt->nomor}",
        ]);

        return implode(' / ', $parts);
    }
}
