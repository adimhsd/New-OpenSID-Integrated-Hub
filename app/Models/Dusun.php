<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;

#[Fillable(['nama', 'kepala_dusun_nama', 'urut', 'keterangan', 'latitude', 'longitude'])]
class Dusun extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'urut' => 'integer',
            'latitude' => 'float',
            'longitude' => 'float',
        ];
    }

    public function rws(): HasMany
    {
        return $this->hasMany(Rw::class)->orderBy('urut')->orderBy('nomor');
    }

    public function rts(): HasManyThrough
    {
        return $this->hasManyThrough(Rt::class, Rw::class);
    }
}
