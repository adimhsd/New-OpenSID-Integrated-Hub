<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Guarded(['id'])]
#[Hidden(['verification_token'])]
class Letter extends Model
{
    public const STATUSES = [
        'diajukan' => 'Diajukan',
        'diverifikasi' => 'Diverifikasi Operator',
        'selesai' => 'Selesai / Terbit',
        'ditolak' => 'Ditolak',
    ];

    protected $appends = ['status_label'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'form_data' => 'array',
            'attachments' => 'array',
            'signer_snapshot' => 'array',
            'verified_at' => 'datetime',
            'issued_at' => 'datetime',
        ];
    }

    public function type(): BelongsTo
    {
        return $this->belongsTo(LetterType::class, 'letter_type_id');
    }

    public function resident(): BelongsTo
    {
        return $this->belongsTo(Resident::class);
    }

    public function signer(): BelongsTo
    {
        return $this->belongsTo(VillageOfficial::class, 'signer_official_id');
    }

    public function processor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'processed_by');
    }

    public function getStatusLabelAttribute(): string
    {
        return self::STATUSES[$this->status] ?? (string) $this->status;
    }
}
