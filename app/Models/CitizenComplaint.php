<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

#[Guarded(['id'])]
class CitizenComplaint extends Model
{
    public const STATUSES = [
        'waiting' => 'Menunggu Diproses',
        'processing' => 'Sedang Diproses',
        'resolved' => 'Selesai Diproses',
        'rejected' => 'Ditolak',
    ];

    public const CATEGORIES = [
        'Pelayanan Umum',
        'Infrastruktur & Jalan',
        'Kebersihan & Lingkungan',
        'Ketertiban & Keamanan',
        'Bantuan Sosial',
        'Lainnya',
    ];

    protected $appends = ['photo_url', 'status_label'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_anonymous' => 'boolean',
            'is_public' => 'boolean',
            'responded_at' => 'datetime',
        ];
    }

    public function responder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'responded_by');
    }

    protected function photoUrl(): Attribute
    {
        return Attribute::get(fn () => $this->photo_path
            ? Storage::disk('public_uploads')->url($this->photo_path)
            : null);
    }

    public function getStatusLabelAttribute(): string
    {
        return self::STATUSES[$this->status] ?? $this->status;
    }

    public static function generateTicketCode(): string
    {
        do {
            $code = 'ADU-'.now()->format('ym').'-'.Str::upper(Str::random(4));
        } while (static::query()->where('ticket_code', $code)->exists());

        return $code;
    }

    /**
     * Format aman untuk publik: TIDAK PERNAH mengekspos NIK atau nomor telepon pelapor.
     *
     * @return array<string, mixed>
     */
    public function toPublicArray(): array
    {
        return [
            'ticket_code' => $this->ticket_code,
            'reporter_name' => $this->is_anonymous ? 'Warga (Anonim)' : $this->reporter_name,
            'category' => $this->category,
            'subject' => $this->subject,
            'message' => $this->message,
            'location' => $this->location,
            'photo_url' => $this->photo_url,
            'status' => $this->status,
            'status_label' => $this->status_label,
            'admin_response' => $this->admin_response,
            'responded_at' => $this->responded_at?->translatedFormat('d M Y, H:i'),
            'created_at' => $this->created_at?->translatedFormat('d M Y, H:i'),
        ];
    }
}
