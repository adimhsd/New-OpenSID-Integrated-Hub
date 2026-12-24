<?php

namespace App\Services;

use App\Models\Family;
use App\Models\Household;
use App\Models\Resident;
use App\Models\ResidentEvent;
use App\Support\PopulationLookups;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PopulationMutationService
{
    /**
     * Sinkronisasi atomik kepala keluarga berdasarkan anggota hidup tersisa.
     */
    public function syncFamilyHead(Family $family, ?int $preferredHeadId = null): void
    {
        $living = Resident::query()
            ->where('family_id', $family->id)
            ->where('status_dasar', 'hidup')
            ->get();

        if ($living->isEmpty()) {
            $family->update([
                'kepala_keluarga_id' => null,
                'is_active' => false,
            ]);

            return;
        }

        $chosen = null;
        if ($preferredHeadId !== null) {
            $chosen = $living->firstWhere('id', $preferredHeadId);
        }

        if (! $chosen && $family->kepala_keluarga_id) {
            $chosen = $living->firstWhere('id', $family->kepala_keluarga_id);
        }

        if (! $chosen) {
            $chosen = $living->sortBy(fn (Resident $r) => [
                PopulationLookups::shdkPriority($r->shdk),
                $r->tanggal_lahir?->timestamp ?? PHP_INT_MAX,
            ])->first();
        }

        // Pastikan hanya ada satu kepala_keluarga di antara anggota hidup
        Resident::query()
            ->where('family_id', $family->id)
            ->where('status_dasar', 'hidup')
            ->where('id', '!=', $chosen->id)
            ->where('shdk', 'kepala_keluarga')
            ->update(['shdk' => 'famili_lain']);

        if ($chosen->shdk !== 'kepala_keluarga') {
            $chosen->update(['shdk' => 'kepala_keluarga']);
        }

        $family->update([
            'kepala_keluarga_id' => $chosen->id,
            'is_active' => true,
        ]);
    }

    /**
     * Sinkronisasi atomik kepala rumah tangga (RTM).
     */
    public function syncHouseholdHead(Household $household, ?int $preferredHeadId = null): void
    {
        $living = Resident::query()
            ->where('household_id', $household->id)
            ->where('status_dasar', 'hidup')
            ->get();

        if ($living->isEmpty()) {
            $household->update([
                'kepala_rtm_id' => null,
                'is_active' => false,
            ]);

            return;
        }

        $chosen = ($preferredHeadId ? $living->firstWhere('id', $preferredHeadId) : null)
            ?? ($household->kepala_rtm_id ? $living->firstWhere('id', $household->kepala_rtm_id) : null)
            ?? $living->firstWhere('rtm_hubungan', 'kepala_rumah_tangga')
            ?? $living->sortBy(fn (Resident $r) => $r->tanggal_lahir?->timestamp ?? PHP_INT_MAX)->first();

        Resident::query()
            ->where('household_id', $household->id)
            ->where('status_dasar', 'hidup')
            ->where('id', '!=', $chosen->id)
            ->where('rtm_hubungan', 'kepala_rumah_tangga')
            ->update(['rtm_hubungan' => 'anggota']);

        if ($chosen->rtm_hubungan !== 'kepala_rumah_tangga') {
            $chosen->update(['rtm_hubungan' => 'kepala_rumah_tangga']);
        }

        $household->update([
            'kepala_rtm_id' => $chosen->id,
            'is_active' => true,
        ]);
    }

    /**
     * @param  array<string, mixed>  $residentData
     * @param  array<string, mixed>  $eventMeta
     */
    public function recordBirthOrArrival(array $residentData, string $eventType, array $eventMeta, ?int $actorId): Resident
    {
        return DB::transaction(function () use ($residentData, $eventType, $eventMeta, $actorId) {
            $residentData['status_dasar'] = 'hidup';
            $resident = Resident::query()->create($residentData);

            if ($resident->family_id) {
                $family = Family::query()->find($resident->family_id);
                if ($family) {
                    $preferred = $resident->shdk === 'kepala_keluarga' ? $resident->id : null;
                    $this->syncFamilyHead($family, $preferred);
                }
            }

            ResidentEvent::query()->create([
                'resident_id' => $resident->id,
                'family_id' => $resident->family_id,
                'event_type' => $eventType,
                'previous_status' => null,
                'new_status' => 'hidup',
                'event_date' => $eventMeta['event_date'] ?? now()->toDateString(),
                'report_date' => $eventMeta['report_date'] ?? now()->toDateString(),
                'destination_address' => $eventMeta['origin_address'] ?? null,
                'notes' => $eventMeta['notes'] ?? null,
                'recorded_by' => $actorId,
            ]);

            return $resident;
        });
    }

    /**
     * @param  array<string, mixed>  $meta
     */
    public function recordStatusMutation(Resident $resident, string $eventType, array $meta, ?int $actorId): ResidentEvent
    {
        $validStatuses = ['mati', 'pindah', 'hilang', 'pergi'];
        if (! in_array($eventType, $validStatuses, true)) {
            throw ValidationException::withMessages(['event_type' => 'Jenis peristiwa mutasi tidak valid.']);
        }

        if ($resident->status_dasar !== 'hidup') {
            throw ValidationException::withMessages([
                'resident_id' => 'Hanya penduduk berstatus Hidup (Aktif) yang dapat dicatat mutasinya.',
            ]);
        }

        return DB::transaction(function () use ($resident, $eventType, $meta, $actorId) {
            $previousStatus = $resident->status_dasar;
            $resident->update(['status_dasar' => $eventType]);

            $event = ResidentEvent::query()->create([
                'resident_id' => $resident->id,
                'family_id' => $resident->family_id,
                'event_type' => $eventType,
                'previous_status' => $previousStatus,
                'new_status' => $eventType,
                'event_date' => $meta['event_date'] ?? now()->toDateString(),
                'report_date' => $meta['report_date'] ?? now()->toDateString(),
                'destination_address' => $meta['destination_address'] ?? null,
                'death_cause' => $eventType === 'mati' ? ($meta['death_cause'] ?? null) : null,
                'notes' => $meta['notes'] ?? null,
                'recorded_by' => $actorId,
            ]);

            if ($resident->family_id) {
                $family = Family::query()->find($resident->family_id);
                if ($family) {
                    $this->syncFamilyHead($family);
                }
            }

            if ($resident->household_id) {
                $household = Household::query()->find($resident->household_id);
                if ($household) {
                    $this->syncHouseholdHead($household);
                }
            }

            return $event;
        });
    }

    /**
     * @param  array<string, mixed>  $meta
     */
    public function restoreResident(Resident $resident, array $meta, ?int $actorId): ResidentEvent
    {
        if ($resident->status_dasar === 'hidup') {
            throw ValidationException::withMessages([
                'resident' => 'Penduduk ini sudah berstatus Hidup (Aktif).',
            ]);
        }

        return DB::transaction(function () use ($resident, $meta, $actorId) {
            $previousStatus = $resident->status_dasar;
            $resident->update(['status_dasar' => 'hidup']);

            if ($resident->family_id) {
                $family = Family::query()->find($resident->family_id);
                if ($family) {
                    $this->syncFamilyHead($family);
                }
            }

            if ($resident->household_id) {
                $household = Household::query()->find($resident->household_id);
                if ($household) {
                    $this->syncHouseholdHead($household);
                }
            }

            return ResidentEvent::query()->create([
                'resident_id' => $resident->id,
                'family_id' => $resident->family_id,
                'event_type' => 'kembali_hidup',
                'previous_status' => $previousStatus,
                'new_status' => 'hidup',
                'event_date' => $meta['event_date'] ?? now()->toDateString(),
                'report_date' => $meta['report_date'] ?? now()->toDateString(),
                'notes' => $meta['notes'] ?? 'Pemulihan status penduduk kembali aktif.',
                'recorded_by' => $actorId,
            ]);
        });
    }

    /**
     * @param  array{no_kk: string, member_ids: list<int>, kepala_keluarga_id: int, rt_id?: int|null, alamat?: string|null, event_date?: string|null, notes?: string|null}  $payload
     */
    public function splitFamily(Family $sourceFamily, array $payload, ?int $actorId): Family
    {
        $memberIds = array_values(array_unique(array_map('intval', $payload['member_ids'])));
        $newHeadId = (int) $payload['kepala_keluarga_id'];

        if (! in_array($newHeadId, $memberIds, true)) {
            throw ValidationException::withMessages([
                'kepala_keluarga_id' => 'Kepala keluarga baru harus termasuk dalam anggota yang dipindahkan.',
            ]);
        }

        return DB::transaction(function () use ($sourceFamily, $payload, $memberIds, $newHeadId, $actorId) {
            $members = Resident::query()
                ->where('family_id', $sourceFamily->id)
                ->where('status_dasar', 'hidup')
                ->whereIn('id', $memberIds)
                ->get();

            if ($members->count() !== count($memberIds)) {
                throw ValidationException::withMessages([
                    'member_ids' => 'Semua anggota yang dipecah harus merupakan anggota hidup dari KK asal.',
                ]);
            }

            $newRtId = $payload['rt_id'] ?? $sourceFamily->rt_id;
            $newAlamat = $payload['alamat'] ?? $sourceFamily->alamat;

            $newFamily = Family::query()->create([
                'no_kk' => $payload['no_kk'],
                'kepala_keluarga_id' => $newHeadId,
                'rt_id' => $newRtId,
                'alamat' => $newAlamat,
                'kelas_sosial' => $sourceFamily->kelas_sosial,
                'is_active' => true,
            ]);

            foreach ($members as $member) {
                $member->update([
                    'family_id' => $newFamily->id,
                    'no_kk_sebelumnya' => $sourceFamily->no_kk,
                    'shdk' => $member->id === $newHeadId ? 'kepala_keluarga' : $member->shdk,
                    'rt_id' => $newRtId,
                    'alamat' => $newAlamat,
                ]);

                ResidentEvent::query()->create([
                    'resident_id' => $member->id,
                    'family_id' => $sourceFamily->id,
                    'target_family_id' => $newFamily->id,
                    'event_type' => 'pecah_kk',
                    'previous_status' => $member->status_dasar,
                    'new_status' => $member->status_dasar,
                    'event_date' => $payload['event_date'] ?? now()->toDateString(),
                    'report_date' => now()->toDateString(),
                    'notes' => $payload['notes'] ?? "Pecah KK dari {$sourceFamily->no_kk} ke {$newFamily->no_kk}.",
                    'recorded_by' => $actorId,
                ]);
            }

            $this->syncFamilyHead($newFamily, $newHeadId);
            $this->syncFamilyHead($sourceFamily);

            return $newFamily;
        });
    }
}
