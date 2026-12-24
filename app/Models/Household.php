<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Guarded(['id'])]
class Household extends Model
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

    public function kepalaRumahTangga(): BelongsTo
    {
        return $this->belongsTo(Resident::class, 'kepala_rtm_id');
    }

    public function members(): HasMany
    {
        return $this->hasMany(Resident::class, 'household_id')->orderBy('nama');
    }

    public function livingMembers(): HasMany
    {
        return $this->hasMany(Resident::class, 'household_id')->where('status_dasar', 'hidup')->orderBy('nama');
    }

    public function rt(): BelongsTo
    {
        return $this->belongsTo(Rt::class);
    }
}
