<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Guarded(['id'])]
class Family extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public function kepalaKeluarga(): BelongsTo
    {
        return $this->belongsTo(Resident::class, 'kepala_keluarga_id');
    }

    public function members(): HasMany
    {
        return $this->hasMany(Resident::class, 'family_id')->orderBy('tanggal_lahir');
    }

    public function livingMembers(): HasMany
    {
        return $this->hasMany(Resident::class, 'family_id')->where('status_dasar', 'hidup')->orderBy('tanggal_lahir');
    }

    public function rt(): BelongsTo
    {
        return $this->belongsTo(Rt::class);
    }

    public function events(): HasMany
    {
        return $this->hasMany(ResidentEvent::class);
    }
}
