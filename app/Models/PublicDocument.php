<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Model;

#[Guarded(['id'])]
class PublicDocument extends Model
{
    public const PPID_CATEGORIES = [
        'berkala' => 'Informasi Berkala',
        'serta_merta' => 'Informasi Serta-merta',
        'setiap_saat' => 'Informasi Setiap Saat',
        'dikecualikan' => 'Informasi Dikecualikan',
    ];

    public const DOCUMENT_TYPES = [
        'perdes' => 'Peraturan Desa (Perdes)',
        'perkades' => 'Peraturan Kepala Desa (Perkades)',
        'sk_kades' => 'SK Kepala Desa',
        'apbdes' => 'Dokumen APBDes',
        'laporan' => 'Laporan / Pengumuman',
        'lainnya' => 'Lainnya',
    ];

    protected $appends = ['ppid_label', 'type_label'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'year' => 'integer',
            'file_size' => 'integer',
            'downloads_count' => 'integer',
            'is_published' => 'boolean',
            'published_at' => 'date',
        ];
    }

    public function isPubliclyAccessible(): bool
    {
        return $this->is_published && $this->ppid_category !== 'dikecualikan';
    }

    public function getPpidLabelAttribute(): string
    {
        return self::PPID_CATEGORIES[$this->ppid_category] ?? $this->ppid_category;
    }

    public function getTypeLabelAttribute(): string
    {
        return self::DOCUMENT_TYPES[$this->document_type] ?? $this->document_type;
    }
}
