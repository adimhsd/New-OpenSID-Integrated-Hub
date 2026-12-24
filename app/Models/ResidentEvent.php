<?php

namespace App\Models;

use App\Support\PopulationLookups;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Guarded(['id'])]
class ResidentEvent extends Model
{
    protected $appends = ['event_label'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'event_date' => 'date:Y-m-d',
            'report_date' => 'date:Y-m-d',
        ];
    }

    public function resident(): BelongsTo
    {
        return $this->belongsTo(Resident::class);
    }

    public function family(): BelongsTo
    {
        return $this->belongsTo(Family::class);
    }

    public function targetFamily(): BelongsTo
    {
        return $this->belongsTo(Family::class, 'target_family_id');
    }

    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }

    public function getEventLabelAttribute(): string
    {
        return PopulationLookups::EVENT_TYPES[$this->event_type] ?? (string) $this->event_type;
    }
}
