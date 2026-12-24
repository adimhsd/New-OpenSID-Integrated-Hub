<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Guarded(['id'])]
class LetterType extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'extra_fields' => 'array',
            'is_mandiri_enabled' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function letters(): HasMany
    {
        return $this->hasMany(Letter::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    /**
     * Aturan validasi isian tambahan (form_data.*) sesuai definisi format surat.
     *
     * @return array<string, array<int, string>>
     */
    public function extraFieldRules(): array
    {
        $rules = [];
        foreach ($this->extra_fields ?? [] as $field) {
            $rules['form_data.'.$field['key']] = [! empty($field['required']) ? 'required' : 'nullable', 'string', 'max:300'];
        }

        return $rules;
    }
}
