<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Guarded(['id'])]
class CommunityGroup extends Model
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

    public function ketua(): BelongsTo
    {
        return $this->belongsTo(Resident::class, 'ketua_resident_id');
    }

    public function memberRows(): HasMany
    {
        return $this->hasMany(CommunityGroupMember::class);
    }

    public function members(): BelongsToMany
    {
        return $this->belongsToMany(Resident::class, 'community_group_members')
            ->withPivot(['jabatan', 'no_anggota'])
            ->withTimestamps();
    }
}
