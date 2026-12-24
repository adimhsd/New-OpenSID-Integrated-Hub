<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Household;
use App\Models\Resident;
use App\Models\Rt;
use App\Services\PopulationMutationService;
use App\Support\PopulationLookups;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class HouseholdController extends Controller
{
    public function index(): Response
    {
        $households = Household::query()
            ->with(['kepalaRumahTangga:id,nik,nama', 'rt.rw.dusun', 'members:id,household_id,nik,nama,rtm_hubungan,status_dasar'])
            ->withCount(['livingMembers as living_members_count'])
            ->orderBy('no_rtm')
            ->paginate(12);

        $rtOptions = Rt::query()
            ->with('rw.dusun')
            ->get()
            ->map(fn (Rt $rt) => [
                'id' => $rt->id,
                'label' => trim(($rt->rw?->dusun?->nama ?? '').' / RW '.($rt->rw?->nomor ?? '-').' / RT '.$rt->nomor),
            ])
            ->values();

        return Inertia::render('Admin/Population/Households', [
            'households' => $households,
            'rts' => $rtOptions,
            'candidates' => Resident::query()->alive()->orderBy('nama')->get(['id', 'nik', 'nama', 'household_id']),
            'relations' => PopulationLookups::allForFrontend()['rtm_relations'],
        ]);
    }

    public function store(Request $request, PopulationMutationService $mutation): RedirectResponse
    {
        $validated = $request->validate([
            'no_rtm' => ['required', 'string', 'max:30', 'unique:households,no_rtm'],
            'rt_id' => ['nullable', 'exists:rts,id'],
            'alamat' => ['nullable', 'string', 'max:300'],
            'bdt_number' => ['nullable', 'string', 'max:40'],
            'kepala_rtm_id' => ['nullable', 'exists:residents,id'],
        ]);

        DB::transaction(function () use ($validated, $mutation) {
            $rtm = Household::query()->create([
                'no_rtm' => $validated['no_rtm'],
                'rt_id' => $validated['rt_id'] ?? null,
                'alamat' => $validated['alamat'] ?? null,
                'bdt_number' => $validated['bdt_number'] ?? null,
                'is_active' => true,
            ]);

            if (! empty($validated['kepala_rtm_id'])) {
                $head = Resident::query()->find($validated['kepala_rtm_id']);
                if ($head) {
                    $head->update(['household_id' => $rtm->id, 'rtm_hubungan' => 'kepala_rumah_tangga']);
                    $mutation->syncHouseholdHead($rtm, $head->id);
                }
            }
        });

        return back()->with('success', "Rumah tangga {$validated['no_rtm']} berhasil ditambahkan.");
    }

    public function update(Request $request, Household $household, PopulationMutationService $mutation): RedirectResponse
    {
        $validated = $request->validate([
            'no_rtm' => ['required', 'string', 'max:30', Rule::unique('households', 'no_rtm')->ignore($household->id)],
            'rt_id' => ['nullable', 'exists:rts,id'],
            'alamat' => ['nullable', 'string', 'max:300'],
            'bdt_number' => ['nullable', 'string', 'max:40'],
            'kepala_rtm_id' => ['nullable', 'exists:residents,id'],
        ]);

        $household->update([
            'no_rtm' => $validated['no_rtm'],
            'rt_id' => $validated['rt_id'] ?? null,
            'alamat' => $validated['alamat'] ?? null,
            'bdt_number' => $validated['bdt_number'] ?? null,
        ]);
        $mutation->syncHouseholdHead($household, ! empty($validated['kepala_rtm_id']) ? (int) $validated['kepala_rtm_id'] : null);

        return back()->with('success', "Rumah tangga {$household->no_rtm} berhasil diperbarui.");
    }

    public function addMember(Request $request, Household $household, PopulationMutationService $mutation): RedirectResponse
    {
        $validated = $request->validate([
            'resident_id' => ['required', 'exists:residents,id'],
            'rtm_hubungan' => ['required', Rule::in(array_keys(PopulationLookups::RTM_RELATIONS))],
        ]);

        $resident = Resident::query()->findOrFail($validated['resident_id']);
        $oldId = $resident->household_id;

        $resident->update([
            'household_id' => $household->id,
            'rtm_hubungan' => $validated['rtm_hubungan'],
        ]);

        if ($oldId && $oldId !== $household->id && ($old = Household::query()->find($oldId))) {
            $mutation->syncHouseholdHead($old);
        }
        $mutation->syncHouseholdHead($household, $validated['rtm_hubungan'] === 'kepala_rumah_tangga' ? $resident->id : null);

        return back()->with('success', "{$resident->nama} ditambahkan ke {$household->no_rtm}.");
    }

    public function removeMember(Household $household, Resident $resident, PopulationMutationService $mutation): RedirectResponse
    {
        abort_unless($resident->household_id === $household->id, 404);
        $resident->update(['household_id' => null, 'rtm_hubungan' => null]);
        $mutation->syncHouseholdHead($household);

        return back()->with('success', "{$resident->nama} dilepas dari {$household->no_rtm}.");
    }

    public function destroy(Household $household): RedirectResponse
    {
        Resident::query()->where('household_id', $household->id)->update(['household_id' => null, 'rtm_hubungan' => null]);
        $household->delete();

        return back()->with('success', 'Data rumah tangga berhasil dihapus.');
    }
}
