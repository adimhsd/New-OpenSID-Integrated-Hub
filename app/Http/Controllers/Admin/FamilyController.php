<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Dusun;
use App\Models\Family;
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

class FamilyController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $dusunId = trim((string) $request->query('dusun_id', ''));
        $status = trim((string) $request->query('status', 'active'));

        $families = Family::query()
            ->with([
                'kepalaKeluarga:id,nik,nama,jenis_kelamin,tanggal_lahir,status_dasar',
                'rt.rw.dusun',
                'members' => fn ($q) => $q->orderBy('tanggal_lahir'),
            ])
            ->withCount(['livingMembers as living_members_count'])
            ->when($status === 'active', fn ($q) => $q->where('is_active', true))
            ->when($status === 'inactive', fn ($q) => $q->where('is_active', false))
            ->when($dusunId !== '' && ctype_digit($dusunId), fn ($q) => $q->whereHas('rt.rw', fn ($rw) => $rw->where('dusun_id', (int) $dusunId)))
            ->when($search !== '', fn ($q) => $q->where(function ($sub) use ($search) {
                $sub->where('no_kk', 'like', "%{$search}%")
                    ->orWhere('alamat', 'like', "%{$search}%")
                    ->orWhereHas('kepalaKeluarga', fn ($r) => $r->where('nama', 'like', "%{$search}%")->orWhere('nik', 'like', "%{$search}%"));
            }))
            ->orderByDesc('is_active')
            ->orderBy('no_kk')
            ->paginate(12)
            ->withQueryString();

        $rtOptions = Rt::query()
            ->with('rw.dusun')
            ->get()
            ->sortBy(fn (Rt $rt) => [$rt->rw?->dusun?->urut ?? 99, $rt->rw?->nomor ?? '', $rt->nomor])
            ->map(fn (Rt $rt) => [
                'id' => $rt->id,
                'label' => trim(($rt->rw?->dusun?->nama ?? '').' / RW '.($rt->rw?->nomor ?? '-').' / RT '.$rt->nomor),
            ])
            ->values();

        return Inertia::render('Admin/Population/Families', [
            'families' => $families,
            'dusuns' => Dusun::query()->orderBy('urut')->orderBy('nama')->get(['id', 'nama']),
            'rts' => $rtOptions,
            'candidates' => Resident::query()->alive()->orderBy('nama')->get(['id', 'nik', 'nama', 'family_id']),
            'socialClasses' => PopulationLookups::SOCIAL_CLASSES,
            'shdkOptions' => PopulationLookups::allForFrontend()['shdk'],
            'filters' => [
                'search' => $search,
                'dusun_id' => $dusunId,
                'status' => $status,
            ],
        ]);
    }

    public function store(Request $request, PopulationMutationService $mutation): RedirectResponse
    {
        $validated = $request->validate([
            'no_kk' => ['required', 'digits:16', 'unique:families,no_kk'],
            'rt_id' => ['nullable', 'exists:rts,id'],
            'alamat' => ['nullable', 'string', 'max:300'],
            'kelas_sosial' => ['nullable', 'string', 'max:40'],
            'kepala_keluarga_id' => ['nullable', 'exists:residents,id'],
        ], [
            'no_kk.required' => 'Nomor KK wajib diisi.',
            'no_kk.digits' => 'Nomor KK harus tepat 16 digit angka.',
            'no_kk.unique' => 'Nomor KK sudah terdaftar.',
        ]);

        DB::transaction(function () use ($validated, $mutation) {
            $family = Family::query()->create([
                'no_kk' => $validated['no_kk'],
                'rt_id' => $validated['rt_id'] ?? null,
                'alamat' => $validated['alamat'] ?? null,
                'kelas_sosial' => $validated['kelas_sosial'] ?? null,
                'is_active' => true,
            ]);

            if (! empty($validated['kepala_keluarga_id'])) {
                $head = Resident::query()->find($validated['kepala_keluarga_id']);
                if ($head && $head->status_dasar === 'hidup') {
                    $oldFamilyId = $head->family_id;
                    $head->update([
                        'family_id' => $family->id,
                        'shdk' => 'kepala_keluarga',
                        'rt_id' => $family->rt_id ?? $head->rt_id,
                        'alamat' => $family->alamat ?? $head->alamat,
                    ]);
                    $mutation->syncFamilyHead($family, $head->id);
                    if ($oldFamilyId && $oldFamilyId !== $family->id && ($old = Family::query()->find($oldFamilyId))) {
                        $mutation->syncFamilyHead($old);
                    }
                }
            }
        });

        return back()->with('success', "Kartu Keluarga {$validated['no_kk']} berhasil ditambahkan.");
    }

    public function update(Request $request, Family $family, PopulationMutationService $mutation): RedirectResponse
    {
        $validated = $request->validate([
            'no_kk' => ['required', 'digits:16', Rule::unique('families', 'no_kk')->ignore($family->id)],
            'rt_id' => ['nullable', 'exists:rts,id'],
            'alamat' => ['nullable', 'string', 'max:300'],
            'kelas_sosial' => ['nullable', 'string', 'max:40'],
            'kepala_keluarga_id' => ['nullable', 'exists:residents,id'],
        ]);

        DB::transaction(function () use ($family, $validated, $mutation) {
            $family->update([
                'no_kk' => $validated['no_kk'],
                'rt_id' => $validated['rt_id'] ?? null,
                'alamat' => $validated['alamat'] ?? null,
                'kelas_sosial' => $validated['kelas_sosial'] ?? null,
            ]);

            if ($family->rt_id || $family->alamat) {
                $family->livingMembers()->update([
                    'rt_id' => $family->rt_id,
                    'alamat' => $family->alamat,
                ]);
            }

            $mutation->syncFamilyHead($family, ! empty($validated['kepala_keluarga_id']) ? (int) $validated['kepala_keluarga_id'] : null);
        });

        return back()->with('success', "Kartu Keluarga {$family->no_kk} berhasil diperbarui.");
    }

    public function addMember(Request $request, Family $family, PopulationMutationService $mutation): RedirectResponse
    {
        $validated = $request->validate([
            'resident_id' => ['required', 'exists:residents,id'],
            'shdk' => ['required', Rule::in(array_keys(PopulationLookups::SHDK))],
        ]);

        $resident = Resident::query()->findOrFail($validated['resident_id']);
        $oldFamilyId = $resident->family_id;

        DB::transaction(function () use ($family, $resident, $validated, $oldFamilyId, $mutation) {
            $resident->update([
                'family_id' => $family->id,
                'no_kk_sebelumnya' => $oldFamilyId && $oldFamilyId !== $family->id
                    ? Family::query()->where('id', $oldFamilyId)->value('no_kk')
                    : $resident->no_kk_sebelumnya,
                'shdk' => $validated['shdk'],
                'rt_id' => $family->rt_id ?? $resident->rt_id,
                'alamat' => $family->alamat ?? $resident->alamat,
            ]);

            if ($oldFamilyId && $oldFamilyId !== $family->id && ($old = Family::query()->find($oldFamilyId))) {
                $mutation->syncFamilyHead($old);
            }

            $preferred = $validated['shdk'] === 'kepala_keluarga' ? $resident->id : null;
            $mutation->syncFamilyHead($family, $preferred);
        });

        return back()->with('success', "{$resident->nama} ditambahkan ke KK {$family->no_kk}.");
    }

    public function removeMember(Family $family, Resident $resident, PopulationMutationService $mutation): RedirectResponse
    {
        abort_unless($resident->family_id === $family->id, 404);

        DB::transaction(function () use ($family, $resident, $mutation) {
            $resident->update([
                'family_id' => null,
                'no_kk_sebelumnya' => $family->no_kk,
                'shdk' => 'lainnya',
            ]);
            $mutation->syncFamilyHead($family);
        });

        return back()->with('success', "{$resident->nama} dilepas dari KK {$family->no_kk}.");
    }

    public function split(Request $request, Family $family, PopulationMutationService $mutation): RedirectResponse
    {
        $validated = $request->validate([
            'no_kk' => ['required', 'digits:16', 'unique:families,no_kk'],
            'member_ids' => ['required', 'array', 'min:1'],
            'member_ids.*' => ['integer', 'exists:residents,id'],
            'kepala_keluarga_id' => ['required', 'integer', 'exists:residents,id'],
            'rt_id' => ['nullable', 'exists:rts,id'],
            'alamat' => ['nullable', 'string', 'max:300'],
            'event_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:500'],
        ], [
            'no_kk.required' => 'Nomor KK baru wajib diisi.',
            'no_kk.digits' => 'Nomor KK baru harus 16 digit angka.',
            'no_kk.unique' => 'Nomor KK baru sudah terdaftar.',
            'member_ids.required' => 'Pilih minimal satu anggota untuk dipecah ke KK baru.',
        ]);

        $newFamily = $mutation->splitFamily($family, $validated, $request->user()->id);

        return back()->with('success', "Pecah KK berhasil! KK baru {$newFamily->no_kk} telah dibuat.");
    }

    public function destroy(Family $family): RedirectResponse
    {
        if ($family->livingMembers()->exists()) {
            return back()->with('error', "KK {$family->no_kk} tidak dapat dihapus karena masih memiliki anggota hidup.");
        }

        $family->delete();

        return back()->with('success', 'Data Kartu Keluarga berhasil dihapus.');
    }
}
